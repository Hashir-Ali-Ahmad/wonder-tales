import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Book from "@/models/Book";
import { fetchAndEncodeCover } from "@/lib/cover-cache";

/**
 * POST /api/admin/books/regenerate-covers
 * Admin batch-backfill for books that don't yet have a cached cover.
 *
 * Pollinations can take 5–30s per generation; running all books in
 * one request would exceed Vercel's serverless timeout. We process a
 * bounded batch (default 6) and return progress so the admin UI can
 * call the endpoint repeatedly until `remaining` hits 0.
 *
 * Body: { batchSize?: number, force?: boolean }
 *   batchSize  How many books to attempt this call (default 6).
 *   force      When true, regenerates even if a cover already exists.
 *              Useful after editing a title/topic.
 */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const batchSize = Math.min(
    Math.max(parseInt(String(body.batchSize ?? 6), 10) || 6, 1),
    20,
  );
  const force = body.force === true;

  await dbConnect();

  const filter = force
    ? {}
    : {
        $or: [
          { coverImgUrl: null },
          { coverImgUrl: "" },
          { coverImgUrl: { $exists: false } },
        ],
      };

  const todo = await Book.find(filter)
    .select("_id title topic language")
    .sort({ createdAt: -1 })
    .limit(batchSize)
    .lean<Array<{ _id: unknown; title: string; topic?: string; language?: string }>>();

  const remaining = await Book.countDocuments(filter);

  const results: Array<{ id: string; title: string; ok: boolean }> = [];
  // Run in parallel — Pollinations doesn't rate-limit per-IP for
  // small bursts and this keeps the per-call response time reasonable.
  await Promise.all(
    todo.map(async (b) => {
      const dataUrl = await fetchAndEncodeCover({
        title: b.title,
        topic: b.topic,
        language: b.language,
      });
      if (dataUrl) {
        await Book.updateOne(
          { _id: b._id },
          { $set: { coverImgUrl: dataUrl } },
        );
        results.push({ id: String(b._id), title: b.title, ok: true });
      } else {
        results.push({ id: String(b._id), title: b.title, ok: false });
      }
    }),
  );

  return NextResponse.json({
    processed: results.length,
    succeeded: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    remaining: Math.max(0, remaining - results.length),
    results,
  });
}
