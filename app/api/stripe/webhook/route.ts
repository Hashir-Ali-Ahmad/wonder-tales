import { NextResponse } from "next/server";
import type Stripe from "stripe";
import dbConnect from "@/lib/mongoose";
import { stripeProvider } from "@/lib/payments/stripe";
import { applyStripeEvent } from "@/lib/payments/webhook-handler";
import { hasStripe } from "@/lib/env";

/**
 * POST /api/stripe/webhook
 *
 * Stripe → us. Signed with STRIPE_WEBHOOK_SECRET. Signature
 * verification is MANDATORY — without it any attacker can grant
 * themselves lifetime by POSTing a forged event.
 *
 * Runtime notes:
 *   - `runtime = "nodejs"` because we use the Node Stripe SDK.
 *   - `dynamic = "force-dynamic"` so this route isn't cached/prerendered.
 *   - We consume the raw body via `req.text()` — the SDK requires it
 *     byte-identical to what Stripe signed.
 *
 * The heavy lifting lives in lib/payments/webhook-handler.ts so it can
 * be unit-tested and replayed by the reconciliation cron.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  // If Stripe isn't configured we can't verify signatures — reject rather
  // than silently accepting unsigned payloads.
  if (!hasStripe()) {
    return NextResponse.json(
      { error: "Webhooks disabled — Stripe not configured on this deployment." },
      { status: 503 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  const rawBody = await req.text();

  // ---- Layer 1: signature verification ----
  let event: Stripe.Event;
  try {
    const verified = stripeProvider.verifyWebhook(rawBody, signature);
    event = { ...verified } as unknown as Stripe.Event;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("[stripe/webhook] invalid signature:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // ---- Layers 2 + 3: idempotency + apply ----
  try {
    await dbConnect();
    const result = await applyStripeEvent(event);
    // eslint-disable-next-line no-console
    console.log(
      `[stripe/webhook] ${event.type} → ${result.action}${result.note ? " · " + result.note : ""}`,
    );
    // Always return 2xx once we've persisted the event — even for
    // "unhandled" event types. Returning 5xx would trigger Stripe's
    // retry storm.
    return NextResponse.json({ received: true, action: result.action });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[stripe/webhook] apply failed:", err);
    // 5xx tells Stripe to retry. Do NOT delete the PaymentEvent — if
    // it was inserted, next retry will see the duplicate and no-op.
    return NextResponse.json(
      { error: "Internal error applying event" },
      { status: 500 },
    );
  }
}
