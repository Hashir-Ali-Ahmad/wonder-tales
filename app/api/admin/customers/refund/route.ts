import { NextResponse } from "next/server";
import Stripe from "stripe";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { getPaymentProvider, hasStripe } from "@/lib/payments";
import { sendRefundConfirmationEmail } from "@/lib/email";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/customers/refund
 *
 * Body: {
 *   userId: string,
 *   amountCents?: number,            // omit for full refund of latest charge
 *   reason?: "requested_by_customer" | "duplicate" | "fraudulent",
 *   note: string,                    // required — admin audit note
 *   downgradeIfCovered?: boolean,    // default true — if refund covers current period, flip to free
 *   chargeId?: string,               // override: refund this specific charge id (else newest)
 * }
 *
 * Default behavior:
 *   1. Load user + validate has stripeCustomerId
 *   2. If chargeId not provided, list latest charges for this customer
 *      via Stripe and pick the newest paid+non-refunded one
 *   3. Call stripe.refunds.create({ charge, amount, reason })
 *   4. If refund covers full charge amount AND downgradeIfCovered=true,
 *      flip user.plan → free (webhook will also fire charge.refunded
 *      which will confirm; this is a proactive fast-path)
 *   5. PaymentEvent audit row
 *
 * Note: the `charge.refunded` webhook is the AUTHORITATIVE source of
 * truth for downgrade. This route triggers the refund + optimistically
 * updates plan; the webhook then double-confirms.
 */

interface Body {
  userId?: string;
  amountCents?: number;
  reason?: "requested_by_customer" | "duplicate" | "fraudulent";
  note?: string;
  downgradeIfCovered?: boolean;
  chargeId?: string;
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
      { error: "An audit note is required for refunds." },
      { status: 400 },
    );
  }
  if (!body.userId || typeof body.userId !== "string") {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  await dbConnect();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user = (await User.findById(body.userId)) as any;
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (!user.stripeCustomerId) {
    return NextResponse.json(
      { error: "User has no Stripe customer — nothing to refund." },
      { status: 400 },
    );
  }

  // ---- Find the charge to refund ----
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  let chargeId = body.chargeId;
  let chargeAmountCents = 0;

  if (!chargeId) {
    // Shared with the automatic Lifetime-upgrade refund so both agree
    // on what "the latest charge" means.
    const target = await getPaymentProvider().findLatestRefundableCharge(
      user.stripeCustomerId,
    );
    if (!target) {
      return NextResponse.json(
        { error: "No refundable charges found for this customer." },
        { status: 404 },
      );
    }
    chargeId = target.chargeId;
    chargeAmountCents = target.amountCents;
  } else {
    // Verify the charge belongs to this customer (block cross-customer refunds)
    const ch = await stripe.charges.retrieve(chargeId);
    const chCustomer = typeof ch.customer === "string" ? ch.customer : ch.customer?.id;
    if (chCustomer !== user.stripeCustomerId) {
      return NextResponse.json(
        { error: "That charge doesn't belong to this customer." },
        { status: 403 },
      );
    }
    chargeAmountCents = ch.amount;
  }

  // ---- Fire the refund ----
  let refund;
  try {
    refund = await getPaymentProvider().refund({
      chargeId,
      amountCents: body.amountCents,
      reason: body.reason,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[admin/customers/refund] Stripe error:", err);
    return NextResponse.json(
      { error: "Refund failed at Stripe — check dashboard for details." },
      { status: 502 },
    );
  }

  const fullRefund = refund.refundedAmountCents >= chargeAmountCents;
  const shouldDowngrade = fullRefund && (body.downgradeIfCovered ?? true);

  if (shouldDowngrade && user.plan !== "free") {
    user.plan = "free";
    user.planStatus = "expired";
    user.planExpiresAt = null;
    await user.save();
  }

  // ---- Audit ----
  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.refund.${randomUUID()}`,
    type: "admin.refund",
    userId: user._id,
    amountCents: refund.refundedAmountCents,
    currency: undefined,
    actingAdminId: guard.session.user.id,
    note,
    metadata: {
      chargeId,
      refundId: refund.refundId,
      fullRefund,
      downgraded: shouldDowngrade,
      reason: body.reason ?? null,
    },
  });

  // Confirmation email to the customer. Fire-and-forget.
  if (user.email) {
    void sendRefundConfirmationEmail({
      to: user.email,
      refundedAmountLabel: `$${(refund.refundedAmountCents / 100).toFixed(2)}`,
      downgraded: shouldDowngrade,
    });
  }

  return NextResponse.json({
    ok: true,
    refundId: refund.refundId,
    refundedAmountCents: refund.refundedAmountCents,
    downgraded: shouldDowngrade,
  });
}
