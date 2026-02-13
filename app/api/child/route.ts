import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import bcrypt from "bcryptjs";

export async function GET() {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "parent") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const children = await Child.find({ parentId: (session.user as any).id });
    return NextResponse.json(children);
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching children" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "parent") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, username, password, avatar } = await req.json();

    if (!name || !username || !password) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 },
      );
    }

    // Check if username already exists
    const existingChild = await Child.findOne({ username });
    if (existingChild) {
      return NextResponse.json(
        { message: "Username already taken" },
        { status: 400 },
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const child = await Child.create({
      parentId: (session.user as any).id,
      name,
      username,
      password: hashedPassword,
      avatar,
    });

    return NextResponse.json(child, { status: 201 });
  } catch (error) {
    console.error("Child creation error:", error);
    return NextResponse.json(
      { message: "Error creating child account" },
      { status: 500 },
    );
  }
}
