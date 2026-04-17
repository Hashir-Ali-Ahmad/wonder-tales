import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Book from "@/models/Book";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return null;
  }
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await dbConnect();
  const books = await Book.find().sort({ createdAt: -1 }).lean();
  const result = books.map((b) => ({
    ...b,
    pageCount: (b.pages as unknown[])?.length || 0,
  }));
  return NextResponse.json(result);
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { title, author, language, ageGroup, topic, pages } = body;

  if (!title || !pages || !Array.isArray(pages) || pages.length === 0) {
    return NextResponse.json({ error: "Title and pages required" }, { status: 400 });
  }

  await dbConnect();
  const book = await Book.create({ title, author, language, ageGroup, topic, pages });
  return NextResponse.json(book, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  await dbConnect();
  await Book.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
