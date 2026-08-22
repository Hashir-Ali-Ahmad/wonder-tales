import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/customers/extend-expiry
 *
 * Body: {
 *   userId: string,
 *   days: number,           // 1..365 (positive to extend, negative to shorten)
 *   note: string,           // required
 * }
 *
 * Bumps `planExpiresAt` by N days (or subtracts N days if negative).
 * Used for compensation (outage credits, apology comps) or for correcting
 * mis-timed sync from Stripe.
 *
 * Does NOT touch Stripe — this is a local DB-only adjustment. If the
 * user's Stripe subscription later renews, `invoice.paid` will overwrite
 * `planExpiresAt` with the fresh period end. So this is really only
 * meaningful for pro-onetime and canceled subscriptions.
 *
 * Refuses to operate on lifetime users (they have no expiry) or free
 * users (nothing to extend).
 */

interface Body {
  userId?: string;
  days?: number;
  note?: string;
}

const MAX_DAYS = 365;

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
    return NextResponse.json(
      { error: "An audit note is required." },
      { status: 400 },
    );
  }
  if (!body.userId || typeof body.userId !== "string") {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }
  const days = Number(body.days);
  if (!Number.isInteger(days) || Math.abs(days) > MAX_DAYS || days === 0) {
    return NextResponse.json(
      { error: `days must be a non-zero integer between -${MAX_DAYS} and ${MAX_DAYS}.` },
      { status: 400 },
    );
  }

  await dbConnect();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = (await User.findById(body.userId)) as any;
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (user.plan === "free") {
    return NextResponse.json(
      { error: "User is on Free — nothing to extend. Upgrade them first via grant-lifetime." },
      { status: 400 },
    );
  }
  if (user.plan === "lifetime") {
    return NextResponse.json(
      { error: "Lifetime plans have no expiry to extend." },
      { status: 400 },
    );
  }

  const oldExpiry: Date | null = user.planExpiresAt ?? null;
  const base = oldExpiry && oldExpiry.getTime() > Date.now() ? oldExpiry : new Date();
  const newExpiry = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
  user.planExpiresAt = newExpiry;
  // Re-activate if it was expired
  if (user.planStatus === "expired" && newExpiry.getTime() > Date.now()) {
    user.planStatus = "active";
  }
  await user.save();

  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.extend.${randomUUID()}`,
    type: "admin.extend_expiry",
    userId: user._id,
    actingAdminId: guard.session.user.id,
    note,
    metadata: {
      days,
      previousExpiresAt: oldExpiry?.toISOString() ?? null,
      newExpiresAt: newExpiry.toISOString(),
    },
  });

  return NextResponse.json({
    ok: true,
    previousExpiresAt: oldExpiry?.toISOString() ?? null,
    newExpiresAt: newExpiry.toISOString(),
  });
}
