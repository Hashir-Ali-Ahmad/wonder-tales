import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import ReadHistory from "@/models/ReadHistory";
import Book from "@/models/Book";
import Child from "@/models/Child";
import { checkAndAwardBadges } from "@/lib/badges-server";

/**
 * POST /api/child/books/[id]/progress
 * Body: { currentPage: number }
 * Upserts a ReadHistory entry for this child + book.
 * Awards 10 XP on first completion.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: bookId } = await params;
  const body = await req.json().catch(() => null);
  const currentPage = body?.currentPage;

  if (typeof currentPage !== "number" || currentPage < 1) {
    return NextResponse.json({ error: "Invalid page number" }, { status: 400 });
  }

  await dbConnect();

  const book = await Book.findById(bookId);
  if (!book) {
    return NextResponse.json({ error: "Book not found" }, { status: 404 });
  }

  const totalPages = book.pages?.length || 0;
  const isCompleted = currentPage >= totalPages;

  // Upsert: one ReadHistory per child per book.
  const existing = await ReadHistory.findOne({
    childId: session.user.id,
    bookId,
  });

  const wasAlreadyCompleted = existing?.completed === true;

  await ReadHistory.findOneAndUpdate(
    { childId: session.user.id, bookId },
    {
      currentPage,
      completed: isCompleted,
      ...(isCompleted && !wasAlreadyCompleted ? { completedAt: new Date() } : {}),
    },
    { upsert: true, new: true }
  );

  // Award 10 XP on first completion.
  if (isCompleted && !wasAlreadyCompleted) {
    const child = await Child.findById(session.user.id);
    if (child) {
      const newXp = (child.progress?.xp || 0) + 10;
      const newLevel = Math.floor(newXp / 100) + 1;
      await Child.findByIdAndUpdate(session.user.id, {
        $set: { "progress.xp": newXp, "progress.level": newLevel },
        $push: {
          learningHistory: {
            module: "book",
            itemId: bookId,
            score: 10,
            completedAt: new Date(),
          },
        },
      });
      await checkAndAwardBadges(session.user.id);
    }
  }

  return NextResponse.json({
    success: true,
    currentPage,
    completed: isCompleted,
    firstCompletion: isCompleted && !wasAlreadyCompleted,
  });
}
