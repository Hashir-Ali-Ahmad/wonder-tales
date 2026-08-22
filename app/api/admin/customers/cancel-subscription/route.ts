import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { getPaymentProvider, hasStripe } from "@/lib/payments";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/customers/cancel-subscription
 *
 * Body: {
 *   userId: string,
 *   when: "now" | "period_end",   // default "period_end"
 *   note: string,                 // required — audit
 * }
 *
 * Fires stripe.subscriptions.cancel() (immediate) OR
 * stripe.subscriptions.update({ cancel_at_period_end: true }).
 *
 * The subsequent Stripe webhook (`customer.subscription.updated` for
 * period-end, `customer.subscription.deleted` for immediate) will fire
 * and the webhook-handler updates the User row canonically. This route
 * doesn't touch the User plan directly — it's a trigger only. That
 * keeps a single source of truth (Stripe → webhook → DB).
 */

interface Body {
  userId?: string;
  when?: "now" | "period_end";
  note?: string;
}

export async function POST(req: Request): Promise<Response> {
  if (!hasStripe()) {
    return NextResponse.json(
      { error: "Payments are not configured on this deployment." },
      { status: 503 },
    );
  }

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
      { error: "An audit note is required for cancellation." },
      { status: 400 },
    );
  }
  if (!body.userId || typeof body.userId !== "string") {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }
  const when: "now" | "period_end" = body.when === "now" ? "now" : "period_end";

  await dbConnect();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = (await User.findById(body.userId)) as any;
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (!user.stripeSubscriptionId) {
    return NextResponse.json(
      { error: "User has no active subscription to cancel." },
      { status: 400 },
    );
  }

  try {
    await getPaymentProvider().cancelSubscription(user.stripeSubscriptionId, when);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[admin/customers/cancel-subscription] Stripe error:", err);
    return NextResponse.json(
      { error: "Cancel failed at Stripe — check dashboard for details." },
      { status: 502 },
    );
  }

  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.cancel.${randomUUID()}`,
    type: "admin.cancel_subscription",
    userId: user._id,
    actingAdminId: guard.session.user.id,
    note,
    metadata: {
      subscriptionId: user.stripeSubscriptionId,
      when,
    },
  });

  return NextResponse.json({
    ok: true,
    subscriptionId: user.stripeSubscriptionId,
    when,
  });
}
