import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import type { LearningHistoryEntry } from "@/types/models";
import { checkAndAwardBadges } from "@/lib/badges-server";
import { updateStreak } from "@/lib/streak";

export async function POST(req: Request) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate limit: 30 XP updates per minute (prevents spam-clicking)
  const { limited } = rateLimit(`xp:${getRateLimitKey(req, session.user.id)}`, {
    maxRequests: 30,
    windowMs: 60_000,
  });
  if (limited) {
    return NextResponse.json(
      { error: "Slow down! Take your time to learn each letter." },
      { status: 429 }
    );
  }

  try {
    const { xp, type, itemId } = await req.json();
    const childId = session.user.id;

    const child = await Child.findById(childId);
    if (!child) {
      return NextResponse.json({ error: "Child not found" }, { status: 404 });
    }

    // Deduplicate XP: only award if this specific item hasn't been learned today
    if (itemId && type) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const history = (child.learningHistory || []) as LearningHistoryEntry[];
      const alreadyLearned = history.some(
        (h) =>
          h.module === type &&
          h.itemId === itemId &&
          h.completedAt !== undefined &&
          new Date(h.completedAt) >= today
      );

      if (alreadyLearned) {
        return NextResponse.json({
          success: true,
          xp: child.progress?.xp || 0,
          level: child.progress?.level || 1,
          duplicate: true,
        });
      }
    }

    // Update XP and Level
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
          itemId: itemId || undefined,
          score: xp || 5,
          completedAt: new Date(),
        },
      },
    });

    const [newBadges, streak] = await Promise.all([
      checkAndAwardBadges(childId),
      updateStreak(childId),
    ]);

    return NextResponse.json({
      success: true,
      xp: currentXp,
      level: currentLevel,
      streak: streak.current,
      newBadges: newBadges.map((b) => ({ id: b.id, name: b.name, emoji: b.emoji })),
    });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json(
      { error: "Error updating progress" },
      { status: 500 }
    );
  }
}
