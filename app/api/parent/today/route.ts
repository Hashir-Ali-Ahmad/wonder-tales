import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Book from "@/models/Book";
import Cartoon from "@/models/Cartoon";
import Story from "@/models/Story";
import ReadHistory from "@/models/ReadHistory";
import WatchHistory from "@/models/WatchHistory";

interface ActivityItem {
  childId: string;
  childName: string;
  childAvatar?: string;
  kind: "story-read" | "book-read" | "cartoon-watched" | "quiz-completed" | "learning";
  title: string;
  detail?: string;
  at: string;
}

/**
 * GET /api/parent/today
 * Returns a flat list of today's activity for all of the parent's kids,
 * sorted newest first. Parent dashboard renders this as a glanceable
 * "Today" card without needing to navigate into per-child views.
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role === "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const kids = await Child.find({ parentId: session.user.id })
    .select("_id name avatar learningHistory")
    .lean();
  if (kids.length === 0) return NextResponse.json({ items: [] });

  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const childIds = kids.map((k) => k._id);

  const [reads, watches] = await Promise.all([
    ReadHistory.find({
      childId: { $in: childIds },
      updatedAt: { $gte: start },
    })
      .lean(),
    WatchHistory.find({
      childId: { $in: childIds },
      updatedAt: { $gte: start },
    })
      .lean(),
  ]);

  // Pull referenced book/cartoon titles in one round-trip each.
  const bookIds = reads.map((r) => r.bookId).filter(Boolean);
  const cartoonIds = watches.map((w) => w.cartoonId).filter(Boolean);
  const [books, cartoons] = await Promise.all([
    bookIds.length
      ? Book.find({ _id: { $in: bookIds } }).select("_id title").lean()
      : [],
    cartoonIds.length
      ? Cartoon.find({ _id: { $in: cartoonIds } }).select("_id title").lean()
      : [],
  ]);
  const bookTitle = new Map(books.map((b) => [String(b._id), b.title]));
  const cartoonTitle = new Map(cartoons.map((c) => [String(c._id), c.title]));

  // Stories created today come straight from Story model.
  const stories = await Story.find({
    childId: { $in: childIds },
    createdAt: { $gte: start },
  })
    .select("_id title childId createdAt")
    .lean();

  const kidById = new Map(kids.map((k) => [String(k._id), k]));
  const items: ActivityItem[] = [];

  for (const r of reads) {
    const kid = kidById.get(String(r.childId));
    if (!kid) continue;
    items.push({
      childId: String(kid._id),
      childName: kid.name,
      childAvatar: kid.avatar,
      kind: "book-read",
      title: bookTitle.get(String(r.bookId)) || "a book",
      detail: r.completed ? "Finished reading" : `On page ${r.currentPage}`,
      at: (r.updatedAt as Date).toISOString(),
    });
  }
  for (const w of watches) {
    const kid = kidById.get(String(w.childId));
    if (!kid) continue;
    items.push({
      childId: String(kid._id),
      childName: kid.name,
      childAvatar: kid.avatar,
      kind: "cartoon-watched",
      title: cartoonTitle.get(String(w.cartoonId)) || "a cartoon",
      detail: `${w.completedPercent || 0}% watched`,
      at: (w.updatedAt as Date).toISOString(),
    });
  }
  for (const s of stories) {
    const kid = kidById.get(String(s.childId));
    if (!kid) continue;
    items.push({
      childId: String(kid._id),
      childName: kid.name,
      childAvatar: kid.avatar,
      kind: "story-read",
      title: s.title || "a new story",
      detail: "Created a story",
      at: (s.createdAt as Date).toISOString(),
    });
  }

  // Quiz / learning entries from learningHistory subdocuments.
  for (const kid of kids) {
    const history = (kid.learningHistory || []) as Array<{
      module?: string;
      itemId?: string;
      score?: number;
      accuracy?: number;
      completedAt?: Date;
    }>;
    for (const h of history) {
      if (!h.completedAt || new Date(h.completedAt) < start) continue;
      if (h.module === "quiz") {
        items.push({
          childId: String(kid._id),
          childName: kid.name,
          childAvatar: kid.avatar,
          kind: "quiz-completed",
          title: `Quiz: ${h.itemId || "module"}`,
          detail: typeof h.accuracy === "number" ? `${h.accuracy}% correct` : undefined,
          at: new Date(h.completedAt).toISOString(),
        });
      } else if (h.module && h.itemId) {
        items.push({
          childId: String(kid._id),
          childName: kid.name,
          childAvatar: kid.avatar,
          kind: "learning",
          title: `Learned ${h.itemId}`,
          detail: h.module,
          at: new Date(h.completedAt).toISOString(),
        });
      }
    }
  }

  items.sort((a, b) => (a.at < b.at ? 1 : -1));

  // Per-kid summary counts for the badge row at the top of the card.
  const summaryByChild = new Map<string, {
    childId: string;
    childName: string;
    childAvatar?: string;
    stories: number;
    books: number;
    cartoons: number;
    quizzes: number;
    learning: number;
  }>();
  for (const it of items) {
    const sum = summaryByChild.get(it.childId) || {
      childId: it.childId,
      childName: it.childName,
      childAvatar: it.childAvatar,
      stories: 0,
      books: 0,
      cartoons: 0,
      quizzes: 0,
      learning: 0,
    };
    if (it.kind === "story-read") sum.stories++;
    else if (it.kind === "book-read") sum.books++;
    else if (it.kind === "cartoon-watched") sum.cartoons++;
    else if (it.kind === "quiz-completed") sum.quizzes++;
    else if (it.kind === "learning") sum.learning++;
    summaryByChild.set(it.childId, sum);
  }

  return NextResponse.json({
    items: items.slice(0, 25),
    summary: Array.from(summaryByChild.values()),
  });
}
