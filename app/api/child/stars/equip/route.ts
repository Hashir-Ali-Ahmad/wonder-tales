import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { getShopItem } from "@/lib/shop/catalog";

/**
 * v6.7 Star Bank — equip endpoint.
 *
 * POST /api/child/stars/equip
 *   Body: { itemId: string } — equip this item
 *         OR { itemId: "", kind: "owl_outfit" | "theme" } — unequip
 *           (kid wants Wonder back to plain / dashboard back to cream)
 *
 *   Authoritative on ownership: kid can only equip something they
 *   already bought. Lets the shop UI flip "Equip" ↔ "Equipped" without
 *   re-charging stars.
 *
 *   Uses `Child.collection.*` (raw driver) for the write — see the
 *   purchase route for the schema-cache rationale.
 */

type EquipKind = "owl_outfit" | "theme";

interface ProgressShape {
  stars?: number;
  ownedItems?: string[];
  equippedOwlOutfit?: string;
  equippedTheme?: string;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "child") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const itemId: string = typeof body?.itemId === "string" ? body.itemId : "";
  const explicitKind: EquipKind | undefined =
    body?.kind === "owl_outfit" || body?.kind === "theme" ? body.kind : undefined;

  let kind: EquipKind;
  if (itemId === "") {
    if (!explicitKind) {
      return NextResponse.json(
        { error: "kind required when itemId is empty" },
        { status: 400 },
      );
    }
    kind = explicitKind;
  } else {
    const item = getShopItem(itemId);
    if (!item) {
      return NextResponse.json({ error: "Unknown item" }, { status: 404 });
    }
    kind = item.kind;
  }

  const fieldPath =
    kind === "owl_outfit"
      ? "progress.equippedOwlOutfit"
      : "progress.equippedTheme";

  await dbConnect();
  const childId = new mongoose.Types.ObjectId(session.user.id);

  // Equip requires ownership; unequip is always allowed.
  const filter: Record<string, unknown> = { _id: childId };
  if (itemId !== "") {
    filter["progress.ownedItems"] = itemId;
  }

  const writeResult = await Child.collection.updateOne(filter, {
    $set: { [fieldPath]: itemId },
  });

  if (!writeResult.matchedCount) {
    return NextResponse.json(
      { error: "Not owned", code: "not_owned" },
      { status: 403 },
    );
  }

  const after = (await Child.collection.findOne(
    { _id: childId },
    {
      projection: {
        "progress.stars": 1,
        "progress.ownedItems": 1,
        "progress.equippedOwlOutfit": 1,
        "progress.equippedTheme": 1,
      },
    },
  )) as { progress?: ProgressShape } | null;

  const p = after?.progress ?? {};
  return NextResponse.json({
    success: true,
    stars: p.stars ?? 0,
    ownedItems: p.ownedItems ?? [],
    equippedOwlOutfit: p.equippedOwlOutfit ?? "",
    equippedTheme: p.equippedTheme ?? "",
  });
}
