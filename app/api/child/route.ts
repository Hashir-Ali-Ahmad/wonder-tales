import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import bcrypt from "bcryptjs";
import { isParentOrAdmin } from "@/lib/auth-helpers";

export async function GET() {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session || !isParentOrAdmin(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // .lean() — returns the raw BSON documents instead of Mongoose
    // Documents. Critical here because dev hot-reload can leave the
    // Mongoose model cached against an older schema; Document
    // accessors then hide fields like `dob` / `lastBirthdayCelebrated`
    // even when they exist in the DB. Lean reads bypass that entirely.
    const children = await Child.find({ parentId: session.user.id }).lean();
    return NextResponse.json(children);
  } catch (error) {
    return NextResponse.json(
      { error: "Error fetching children" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session || !isParentOrAdmin(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, username, password, avatar } = await req.json();

    if (!name || !username || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const existingChild = await Child.findOne({ username });
    if (existingChild) {
      return NextResponse.json(
        { error: "Username already taken" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const child = await Child.create({
      parentId: session.user.id,
      name,
      username,
      password: hashedPassword,
      avatar,
    });

    return NextResponse.json(child, { status: 201 });
  } catch (error) {
    console.error("Child creation error:", error);
    return NextResponse.json(
      { error: "Error creating child account" },
      { status: 500 },
    );
  }
}
