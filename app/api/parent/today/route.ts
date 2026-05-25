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
  //
  // We deliberately SKIP entries whose module is "book", "cartoon", or
  // "story" — those completions are already surfaced as their own feed
  // items (from ReadHistory / WatchHistory / Story above) with the
  // actual title, so re-rendering them here would (a) be a duplicate
  // and (b) leak the raw ObjectId itemId to the parent ("Learned
  // 69e0d094…"). Likewise we filter learning itemIds that LOOK like
  // ObjectIds — defensive against future endpoints that push opaque
  // IDs into learningHistory.
  const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;
  const SKIPPED_MODULES = new Set(["book", "cartoon", "story"]);

  /**
   * Format a mastery key for display. Strips namespace prefixes the
   * engine uses internally ("qaida:ا" → "ا", "asma:5" → name #5) and
   * applies a human label for namespaced entries.
   */
  function formatLearnedTitle(itemId: string, module?: string): string | null {
    // Filter ObjectIds — never show a 24-char hex string to a parent.
    if (OBJECT_ID_RE.test(itemId)) return null;
    // Strip "ns:rest" → "rest"
    const colon = itemId.indexOf(":");
    const glyph = colon >= 0 ? itemId.slice(colon + 1) : itemId;
    // Map known namespaces to a friendlier label.
    const NS_LABEL: Record<string, string> = {
      qaida: "Qaida letter",
      asma: "Asma-ul-Husna",
      wudu: "Wudu step",
      salah: "Salah step",
      recite: "Recitation",
      surah: "Surah",
      iman: "Iman card",
      akhlaq: "Akhlaq card",
      hadith: "Hadith",
      fdn: "Foundation",
      hh: "Halal/Haram card",
      tjwd: "Tajweed rule",
      prophet: "Prophet story",
      read_blend: "Blend & Read word",
      read_build: "Word Builder word",
      read_family: "Word Family",
      read_sentence: "Sentence",
      read_sight: "Sight word",
      pk_flag: "Pakistan flag",
      pk_sym: "National symbol",
      pk_prov: "Province",
      pk_hero: "National hero",
      pk_naghma: "Mili naghma",
      pk_indep: "Independence Day card",
      pk_money: "Currency note",
      pk_city: "Pakistani city",
    };
    const ns = colon >= 0 ? itemId.slice(0, colon) : null;
    if (ns && NS_LABEL[ns]) return `${NS_LABEL[ns]} ${glyph}`;
    // Plain glyphs ("A", "ا", "5") just render as themselves.
    if (glyph.length <= 3) return `Learned ${glyph}`;
    // Fallback — bare module name (we already filtered ObjectIds above).
    return `Learned ${glyph}`;
  }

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
      if (h.module && SKIPPED_MODULES.has(h.module)) continue;
      if (h.module === "quiz") {
        items.push({
          childId: String(kid._id),
          childName: kid.name,
          childAvatar: kid.avatar,
          kind: "quiz-completed",
          title: h.itemId ? `Quiz: ${h.itemId}` : "Quiz completed",
          detail:
            typeof h.accuracy === "number"
              ? `${h.accuracy}% correct`
              : undefined,
          at: new Date(h.completedAt).toISOString(),
        });
      } else if (h.module && h.itemId) {
        const title = formatLearnedTitle(h.itemId, h.module);
        if (!title) continue;
        items.push({
          childId: String(kid._id),
          childName: kid.name,
          childAvatar: kid.avatar,
          kind: "learning",
          title,
          detail: undefined,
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
