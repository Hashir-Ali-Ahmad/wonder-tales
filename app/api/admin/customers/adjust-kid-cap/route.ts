import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Child from "@/models/Child";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { getSystemSettings } from "@/lib/system-settings";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/customers/adjust-kid-cap
 *
 * Body: {
 *   userId: string,
 *   newCap: number,     // 1..LIFETIME_MAX_KIDS
 *   note: string,
 * }
 *
 * Bumps or lowers `lifetimeMaxKids` on a Lifetime user. Used when an
 * institution grows past their original quote or when a licensing
 * negotiation lands at a different cap.
 *
 * Lifetime users only — Pro/Free plans have their cap hard-coded in
 * lib/entitlements.ts.
 *
 * Refuses to lower cap BELOW the current active kid count — that would
 * silently orphan profiles. Admin must delete kids first.
 */

interface Body {
  userId?: string;
  newCap?: number;
  note?: string;
}

// (max cap now lives in AppSettings — see getSystemSettings())

export async function POST(req: Request): Promise<Response> {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (!note) {
    return NextResponse.json({ error: "An audit note is required." }, { status: 400 });
  }
  if (!body.userId || typeof body.userId !== "string") {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }
  await dbConnect();
  const settings = await getSystemSettings();

  const newCap = Number(body.newCap);
  // Same floor as issuing a link — otherwise an admin could grant 8
  // seats then quietly walk the cap down to 1, which is the exact
  // outcome the minimum exists to prevent.
  if (
    !Number.isInteger(newCap) ||
    newCap < settings.lifetimeMinKids ||
    newCap > settings.lifetimeMaxKids
  ) {
    return NextResponse.json(
      {
        error: `newCap must be between ${settings.lifetimeMinKids} and ${settings.lifetimeMaxKids}.`,
      },
      { status: 400 },
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = (await User.findById(body.userId)) as any;
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (user.plan !== "lifetime") {
    return NextResponse.json(
      { error: "Only Lifetime users have an adjustable kid cap." },
      { status: 400 },
    );
  }

  const currentKidCount = await Child.countDocuments({ parentId: user._id });
  if (newCap < currentKidCount) {
    return NextResponse.json(
      {
        error: `Cannot lower cap below current kid count (${currentKidCount}). Delete kid profiles first.`,
        currentKidCount,
      },
      { status: 409 },
    );
  }

  const oldCap: number | null = user.lifetimeMaxKids ?? null;
  user.lifetimeMaxKids = newCap;
  await user.save();

  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.kidcap.${randomUUID()}`,
    type: "admin.adjust_kid_cap",
    userId: user._id,
    actingAdminId: guard.session.user.id,
    note,
    metadata: {
      previousCap: oldCap,
      newCap,
      currentKidCount,
    },
  });

  return NextResponse.json({ ok: true, previousCap: oldCap, newCap });
}
