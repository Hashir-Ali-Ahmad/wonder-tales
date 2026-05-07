import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import WatchHistory from "@/models/WatchHistory";
import Child from "@/models/Child";
import { checkAndAwardBadges } from "@/lib/badges-server";

/**
 * POST /api/child/cartoons/[id]/watch
 * Body: { completedPercent: number }
 * Upserts watch history. Awards 5 XP on first full watch.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: cartoonId } = await params;
  const body = await req.json().catch(() => null);
  const completedPercent = body?.completedPercent;

  if (typeof completedPercent !== "number" || completedPercent < 0 || completedPercent > 100) {
    return NextResponse.json({ error: "Invalid percentage" }, { status: 400 });
  }

  await dbConnect();

  const existing = await WatchHistory.findOne({
    childId: session.user.id,
    cartoonId,
  });

  const wasComplete = existing && existing.completedPercent >= 90;
  const isNowComplete = completedPercent >= 90;

  await WatchHistory.findOneAndUpdate(
    { childId: session.user.id, cartoonId },
    { completedPercent, watchedAt: new Date() },
    { upsert: true, new: true }
  );

  // Award 5 XP on first full watch.
  if (isNowComplete && !wasComplete) {
    const child = await Child.findById(session.user.id);
    if (child) {
      const newXp = (child.progress?.xp || 0) + 5;
      const newLevel = Math.floor(newXp / 100) + 1;
      await Child.findByIdAndUpdate(session.user.id, {
        $set: { "progress.xp": newXp, "progress.level": newLevel },
        $push: {
          learningHistory: {
            module: "cartoon",
            itemId: cartoonId,
            score: 5,
            completedAt: new Date(),
          },
        },
      });
      await checkAndAwardBadges(session.user.id);
    }
  }

  return NextResponse.json({ success: true, completedPercent });
}
