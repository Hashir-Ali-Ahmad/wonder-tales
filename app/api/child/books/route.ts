import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Book from "@/models/Book";
import { ensureCoverFor } from "@/lib/cover-cache";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const language = searchParams.get("language");
  const ageGroup = searchParams.get("ageGroup");
  const topic = searchParams.get("topic");

  await dbConnect();

  const filter: Record<string, string> = {};
  if (language) filter.language = language;
  if (ageGroup) filter.ageGroup = ageGroup;
  if (topic) filter.topic = topic;

  // List view: return metadata only (no full page content).
  const books = await Book.find(filter)
    .select("title author language ageGroup topic coverImgUrl pages")
    .sort({ createdAt: -1 })
    .lean();

  // Progressive self-heal: any book without a cached cover gets a
  // background cover-generation job kicked off here. We cap concurrency
  // at 3 to avoid hammering Pollinations on a fresh install where every
  // book is missing a cover. Subsequent visits to the library will see
  // the covers landing one batch at a time, with no admin action.
  const missingCovers = books.filter((b) => !b.coverImgUrl).slice(0, 3);
  for (const b of missingCovers) {
    ensureCoverFor(String(b._id)).catch(() => {});
  }

  // Add pageCount without sending full text.
  const result = books.map((b) => ({
    _id: b._id,
    title: b.title,
    author: b.author,
    language: b.language,
    ageGroup: b.ageGroup,
    topic: b.topic,
    coverImgUrl: b.coverImgUrl,
    pageCount: (b.pages as unknown[])?.length || 0,
  }));

  return NextResponse.json(result);
}
