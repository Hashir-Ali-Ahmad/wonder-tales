import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import { getShopItem } from "@/lib/shop/catalog";

/**
 * v6.7 Star Bank — purchase endpoint.
 *
 * POST /api/child/stars/purchase
 *   Body: { itemId: string }
 *
 * Implementation note: we go through `Child.collection.*` (the raw
 * MongoDB driver) rather than the Mongoose model wrapper for the
 * actual write. Reason: in dev with Next.js hot-reload, the Mongoose
 * model can be cached against an older version of the schema; any
 * fields added to the schema after that cache was warmed silently
 * have their writes dropped under `strict: true` (the default). That
 * produced the v6.7 "Buy succeeds, stars don't decrement" bug — the
 * `$inc` and `$addToSet` were no-ops at the DB level even though the
 * filter matched and findOneAndUpdate returned the document. The raw
 * driver doesn't apply Mongoose strict-mode, so the operation lands
 * exactly as written regardless of model-cache state.
 *
 * Atomically:
 *   1. Validates the item exists in the canonical catalog
 *   2. Atomically debits the price ONLY IF stars >= price AND the
 *      item is not already owned (single Mongo conditional update —
 *      no TOCTOU race even with two devices buying at once)
 *   3. Adds the item to the inventory
 *   4. If it's the kid's first outfit/theme of that kind, auto-equips
 *      so the reward is visible immediately
 *
 * Returns the post-purchase state OR a `code` describing why the
 * purchase failed (`unknown_item`, `already_owned`, `insufficient`).
 * The shop UI uses these codes to show the right toast.
 *
 * Anti-cheat: server is authoritative on price + balance. Client can
 * show whatever balance it wants — Mongo will refuse the debit if
 * the real balance is short.
 */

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
  const itemId: string | undefined = body?.itemId;
  if (!itemId || typeof itemId !== "string") {
    return NextResponse.json(
      { error: "itemId required", code: "bad_request" },
      { status: 400 },
    );
  }

  const item = getShopItem(itemId);
  if (!item) {
    return NextResponse.json(
      { error: "Unknown item", code: "unknown_item" },
      { status: 404 },
    );
  }

  await dbConnect();

  // Convert the session string id to an ObjectId — the raw driver
  // doesn't auto-cast strings the way Mongoose does.
  const childId = new mongoose.Types.ObjectId(session.user.id);

  // Atomic debit + grant via the raw driver. Filter requires:
  //   - the kid actually exists
  //   - they don't already own this item
  //   - they have enough stars
  // If any condition fails Mongo returns null and the response
  // surfaces a code the UI can translate into a toast.
  const updateResult = await Child.collection.findOneAndUpdate(
    {
      _id: childId,
      "progress.ownedItems": { $ne: itemId },
      "progress.stars": { $gte: item.price },
    },
    {
      $inc: { "progress.stars": -item.price },
      $addToSet: { "progress.ownedItems": itemId },
    },
    { returnDocument: "after" },
  );

  // Raw driver returns the document directly (or `null` on no-match);
  // some Mongo versions wrap it in `{ value: doc }` — handle both.
  const rawResult = updateResult as unknown as
    | { progress?: ProgressShape; value?: { progress?: ProgressShape } | null }
    | null;
  const updated: { progress?: ProgressShape } | null =
    rawResult && "value" in rawResult
      ? rawResult.value ?? null
      : (rawResult as { progress?: ProgressShape } | null);

  if (!updated) {
    // Distinguish "already owned" from "not enough stars" with a
    // follow-up read — small extra latency but the toast text is much
    // better ("You already have this one!" vs "Earn 30 more stars").
    const after = (await Child.collection.findOne(
      { _id: childId },
      { projection: { "progress.stars": 1, "progress.ownedItems": 1 } },
    )) as { progress?: ProgressShape } | null;
    const owned = after?.progress?.ownedItems ?? [];
    if (owned.includes(itemId)) {
      return NextResponse.json(
        { error: "Already owned", code: "already_owned" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        error: "Not enough stars",
        code: "insufficient",
        stars: after?.progress?.stars ?? 0,
        needed: item.price,
      },
      { status: 402 },
    );
  }

  // Auto-equip when this is the kid's first item of that kind — a
  // newly-bought prayer cap should be wearing itself by the time the
  // shop closes. Subsequent purchases of the same kind go into the
  // wardrobe and require an explicit equip tap.
  const equipped: ProgressShape = updated.progress ?? {};
  const updateEquip: Record<string, unknown> = {};
  if (item.kind === "owl_outfit" && !equipped.equippedOwlOutfit) {
    updateEquip["progress.equippedOwlOutfit"] = item.id;
  }
  if (item.kind === "theme" && !equipped.equippedTheme) {
    updateEquip["progress.equippedTheme"] = item.id;
  }
  if (Object.keys(updateEquip).length) {
    await Child.collection.updateOne({ _id: childId }, { $set: updateEquip });
  }

  // Final read — make sure the client gets the canonical post-write
  // state including any auto-equip we just applied.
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
