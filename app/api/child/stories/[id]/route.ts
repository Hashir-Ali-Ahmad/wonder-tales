import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import Story from "@/models/Story";
import Child from "@/models/Child";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();

    const story = await Story.findById(id);

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    // Children can only read their own stories
    if (
      session.user.role === "child" &&
      story.childId.toString() !== session.user.id
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Parents can only read their own children's stories
    if (session.user.role === "parent") {
      const child = await Child.findOne({
        _id: story.childId,
        parentId: session.user.id,
      });
      if (!child) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    return NextResponse.json(story);
  } catch (error) {
    console.error("Fetch Single Story Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch story" },
      { status: 500 }
    );
  }
}
