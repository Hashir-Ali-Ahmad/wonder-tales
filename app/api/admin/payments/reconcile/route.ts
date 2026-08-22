import { NextResponse } from "next/server";
import Stripe from "stripe";
import type StripeType from "stripe";
import dbConnect from "@/lib/mongoose";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { hasStripe } from "@/lib/env";
import { applyStripeEvent } from "@/lib/payments/webhook-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/payments/reconcile
 *
 * Body: { range: "today" | "7d" | "30d" | "90d" | "all" }
 *
 * Cross-checks Stripe.events.list() against our PaymentEvent
 * collection. Any Stripe event we DON'T have gets re-processed via
 * the standard webhook handler (idempotent — a duplicate event.id
 * would no-op).
 *
 * Used when a webhook was missed (server was down, network flake,
 * signing secret rotated mid-flight). Belt-and-braces of the four-
 * layer webhook confirmation.
 *
 * Stripe API caps event history at 30 days retention, so "all"
 * effectively means "90 days" here.
 */

interface Body {
  range?: string;
}

const RANGE_HOURS: Record<string, number> = {
  today: 24,
  "7d": 7 * 24,
  "30d": 30 * 24,
  "90d": 90 * 24,
  all: 90 * 24,
};

// Only these events cause side effects — we don't reprocess `.created`
// intermediate events which our handler ignores anyway.
const REPLAY_TYPES = new Set([
  "checkout.session.completed",
  "invoice.paid",
  "invoice.payment_succeeded",
  "invoice.payment_failed",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "charge.refunded",
]);

export async function POST(req: Request): Promise<Response> {
  if (!hasStripe()) {
    return NextResponse.json({ ok: false, error: "Stripe not configured" }, { status: 503 });
  }
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }
  const hours = RANGE_HOURS[body.range ?? "30d"] ?? RANGE_HOURS["30d"];
  const since = Math.floor((Date.now() - hours * 60 * 60 * 1000) / 1000);

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  await dbConnect();

  // ---- Stream Stripe events (auto-paginated) ----
  const stripeEvents: StripeType.Event[] = [];
  const iter = stripe.events.list({
    created: { gte: since },
    limit: 100,
    types: [...REPLAY_TYPES],
  });

  try {
    for await (const evt of iter) {
      stripeEvents.push(evt);
      if (stripeEvents.length >= 5000) break; // safety cap
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[payments/reconcile] Stripe list error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to list Stripe events." },
      { status: 502 },
    );
  }

  // ---- Cross-check against DB ----
  const stripeIds = stripeEvents.map((e) => e.id);
  const known = await PaymentEvent.find({ providerEventId: { $in: stripeIds } })
    .select("providerEventId")
    .lean();
  const knownSet = new Set(known.map((k) => k.providerEventId));
  const missing = stripeEvents.filter((e) => !knownSet.has(e.id));

  // ---- Replay missing events through the standard handler ----
  let processed = 0;
  for (const evt of missing) {
    try {
      const result = await applyStripeEvent(evt);
      if (result.action !== "duplicate") processed++;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[payments/reconcile] Failed to replay ${evt.id}:`, err);
    }
  }

  return NextResponse.json({
    ok: true,
    range: body.range ?? "30d",
    scannedStripeEvents: stripeEvents.length,
    missingInDb: missing.length,
    processedNow: processed,
  });
}
