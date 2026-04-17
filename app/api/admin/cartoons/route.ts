import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Cartoon from "@/models/Cartoon";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await dbConnect();
  const cartoons = await Cartoon.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json(cartoons);
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { title, category, videoUrl, ageGroup, duration, language } = body;

  if (!title || !videoUrl) {
    return NextResponse.json({ error: "Title and video URL required" }, { status: 400 });
  }

  await dbConnect();
  const cartoon = await Cartoon.create({ title, category, videoUrl, ageGroup, duration, language });
  return NextResponse.json(cartoon, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  await dbConnect();
  await Cartoon.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
