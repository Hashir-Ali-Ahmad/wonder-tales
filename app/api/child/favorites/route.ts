import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

type FavType = "books" | "cartoons" | "stories";
const VALID_TYPES: FavType[] = ["books", "cartoons", "stories"];

/**
 * GET  /api/child/favorites — returns { books: [...], cartoons: [...], stories: [...] }
 * POST /api/child/favorites — toggles { type, id } in/out of the list
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await dbConnect();
  const child = await Child.findById(session.user.id).select("favorites").lean();
  const favorites = (child as { favorites?: Record<FavType, string[]> } | null)
    ?.favorites || {
    books: [],
    cartoons: [],
    stories: [],
  };
  return NextResponse.json(favorites);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const type = body?.type as FavType | undefined;
  const id = typeof body?.id === "string" ? body.id : null;
  if (!type || !VALID_TYPES.includes(type) || !id) {
    return NextResponse.json({ error: "type and id required" }, { status: 400 });
  }

  await dbConnect();
  const child = await Child.findById(session.user.id).select("favorites");
  if (!child) {
    return NextResponse.json({ error: "Child not found" }, { status: 404 });
  }

  child.favorites = child.favorites || { books: [], cartoons: [], stories: [] };
  const list: string[] = child.favorites[type] || [];
  const exists = list.includes(id);
  const next = exists ? list.filter((x: string) => x !== id) : [...list, id];
  child.favorites[type] = next;
  await child.save();

  return NextResponse.json({ favorited: !exists, favorites: child.favorites });
}
