import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import Book from "@/models/Book";
import Cartoon from "@/models/Cartoon";
import Story from "@/models/Story";

/**
 * GET /api/child/favorites/hydrated
 * Returns up to 12 of the child's favorited items (books, cartoons, stories)
 * with title + image so the dashboard can render the "My Faves" row.
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await dbConnect();
  const child = await Child.findById(session.user.id).select("favorites").lean();
  const favorites = (child as { favorites?: { books?: string[]; cartoons?: string[]; stories?: string[] } } | null)?.favorites || {};
  const bookIds = (favorites.books || []).slice(-12);
  const cartoonIds = (favorites.cartoons || []).slice(-12);
  const storyIds = (favorites.stories || []).slice(-12);

  const [books, cartoons, stories] = await Promise.all([
    bookIds.length
      ? Book.find({ _id: { $in: bookIds } })
          .select("_id title coverImgUrl topic language")
          .lean()
      : [],
    cartoonIds.length
      ? Cartoon.find({ _id: { $in: cartoonIds } })
          .select("_id title thumbnailUrl category")
          .lean()
      : [],
    storyIds.length
      ? Story.find({ _id: { $in: storyIds } })
          .select("_id title coverImgUrl theme")
          .lean()
      : [],
  ]);

  const items = [
    ...books.map((b) => ({
      type: "books" as const,
      id: String(b._id),
      title: b.title,
      thumbnail: b.coverImgUrl || null,
      tag: b.topic,
      href: `/child/books/${b._id}`,
    })),
    ...cartoons.map((c) => ({
      type: "cartoons" as const,
      id: String(c._id),
      title: c.title,
      thumbnail: c.thumbnailUrl || null,
      tag: c.category,
      href: `/child/cartoons/${c._id}`,
    })),
    ...stories.map((s) => ({
      type: "stories" as const,
      id: String(s._id),
      title: s.title,
      thumbnail: s.coverImgUrl || null,
      tag: s.theme,
      href: `/child/stories/${s._id}`,
    })),
  ];

  return NextResponse.json({ items });
}
