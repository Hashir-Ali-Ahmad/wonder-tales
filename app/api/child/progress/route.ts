import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

export async function POST(req: Request) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "child") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { xp, type } = await req.json();
    const childId = (session.user as any).id;

    const child = await Child.findById(childId);
    if (!child) {
      return NextResponse.json({ message: "Child not found" }, { status: 404 });
    }

    // Update XP and Level logic
    const currentXp = (child.progress?.xp || 0) + (xp || 5);
    const currentLevel = Math.floor(currentXp / 100) + 1;

    await Child.findByIdAndUpdate(childId, {
      $set: {
        "progress.xp": currentXp,
        "progress.level": currentLevel,
      },
      $push: {
        learningHistory: {
          module: type || "alphabet",
          activity: "clicked_item",
          score: xp || 5,
          timestamp: new Date(),
        },
      },
    });

    return NextResponse.json({
      success: true,
      xp: currentXp,
      level: currentLevel,
    });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json(
      { message: "Error updating progress" },
      { status: 500 },
    );
  }
}
