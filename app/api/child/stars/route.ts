import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";

/**
 * v6.7 Star Bank — read endpoint.
 *
 * GET /api/child/stars
 *   Returns the logged-in kid's spendable star balance + inventory:
 *     { stars, ownedItems, equippedOwlOutfit, equippedTheme }
 *
 *   Used by:
 *     - <StarHud>           → top-right HUD chip
 *     - /child/shop         → grid render (owned / equipped / locked)
 *     - <OwlCompanion>      → which outfit overlay to draw on the owl
 *     - Dashboard backdrop  → which theme to paint behind tiles
 *
 *   Stars are awarded server-side from /api/child/learn/trace-attempt
 *   on first-time mastery; the client never POSTs star awards (would
 *   open the door to client-side inflation).
 */

interface ProgressBlob {
  stars?: number;
  ownedItems?: string[];
  equippedOwlOutfit?: string;
  equippedTheme?: string;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const child = (await Child.findById(session.user.id)
    .select(
      "progress.stars progress.ownedItems progress.equippedOwlOutfit progress.equippedTheme",
    )
    .lean()) as { progress?: ProgressBlob } | null;

  const p = child?.progress ?? {};

  return NextResponse.json({
    stars: p.stars ?? 0,
    ownedItems: p.ownedItems ?? [],
    equippedOwlOutfit: p.equippedOwlOutfit ?? "",
    equippedTheme: p.equippedTheme ?? "",
  });
}
