import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Story from "@/models/Story";
import Child from "@/models/Child";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const childId = searchParams.get("childId");

    if (!childId) {
      return NextResponse.json({ error: "Child ID required" }, { status: 400 });
    }

    // Children can only fetch their own stories
    if (session.user.role === "child" && session.user.id !== childId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await dbConnect();

    // Parents can only fetch stories for their own children
    if (session.user.role === "parent") {
      const child = await Child.findOne({ _id: childId, parentId: session.user.id });
      if (!child) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const stories = await Story.find({ childId }).sort({ createdAt: -1 });

    return NextResponse.json(stories);
  } catch (error) {
    console.error("Fetch Stories Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stories" },
      { status: 500 }
    );
  }
}
