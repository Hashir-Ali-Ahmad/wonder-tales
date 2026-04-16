import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Cartoon from "@/models/Cartoon";
import WatchHistory from "@/models/WatchHistory";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const language = searchParams.get("language");

  await dbConnect();

  const filter: Record<string, string> = {};
  if (category) filter.category = category;
  if (language) filter.language = language;

  const cartoons = await Cartoon.find(filter).sort({ createdAt: -1 }).lean();

  // Attach watch progress for children.
  if (session.user.role === "child") {
    const watchRecords = await WatchHistory.find({
      childId: session.user.id,
      cartoonId: { $in: cartoons.map((c) => c._id) },
    }).lean();

    const progressMap = new Map(
      watchRecords.map((w) => [String(w.cartoonId), w.completedPercent])
    );

    const enriched = cartoons.map((c) => ({
      ...c,
      watchProgress: progressMap.get(String(c._id)) || 0,
    }));

    return NextResponse.json(enriched);
  }

  return NextResponse.json(cartoons);
}
