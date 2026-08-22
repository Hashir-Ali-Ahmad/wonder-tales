import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import LifetimeRequest from "@/models/LifetimeRequest";
import PaymentEvent from "@/models/PaymentEvent";
import { requireAdmin } from "@/lib/admin-guard";
import { getPaymentProvider, hasStripe } from "@/lib/payments";
import { sendLifetimeApprovedEmail } from "@/lib/email";
import { getSystemSettings } from "@/lib/system-settings";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/lifetime/approve
 *
 * Body: {
 *   requestId: string,
 *   approvedAmountCents: number,       // in cents (USD) or paisas (PKR)
 *   approvedCurrency: "USD" | "PKR",
 *   approvedKidCount: number,          // 1..20
 *   note?: string,                     // internal admin note
 * }
 *
 * Returns: { ok: true, paymentLinkUrl, expiresAt }
 *
 * Flow:
 *   1. Load the LifetimeRequest — must be `status: pending`
 *   2. Server-side floor check on amount + kid count
 *   3. Create Stripe Checkout Session (mode: payment) with:
 *      - Custom `amountCents` (no fixed Price — institutional is one-off)
 *      - metadata: { lifetimeRequestId, approvedKidCount, orgName, orgType }
 *      - 14-day expiry
 *   4. Update the request row: status=approved, save payment link + expiry
 *   5. Audit trail in PaymentEvent
 *
 * The user gets the payment link via email (out of scope here — hook
 * up your transactional email service in Phase 6/production).
 *
 * When they pay, `checkout.session.completed` fires and the webhook
 * handler (lib/payments/webhook-handler.ts) picks up the
 * `lifetimeRequestId` from metadata and links everything.
 */

interface Body {
  requestId?: string;
  approvedAmountCents?: number;
  approvedKidCount?: number;
  note?: string;
}

// All numeric limits below come from AppSettings (admin-editable at
// /admin/billing/settings) via getSystemSettings(). Env vars are only
// the install-time defaults.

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

  const { requestId, approvedAmountCents, approvedKidCount, note } = body;

  if (!requestId || typeof requestId !== "string") {
    return NextResponse.json({ error: "requestId is required" }, { status: 400 });
  }

  // Stripe-only for now → USD only. SafePay integration would add PKR
  // via a second PaymentProvider; the currency field on LifetimeRequest
  // + the Currency type in lib/payments stay ready for that day.
  const approvedCurrency = "USD" as const;
  const settings = await getSystemSettings();
  const minPrice = settings.lifetimeMinPriceUsdCents;

  if (!Number.isInteger(approvedAmountCents) || (approvedAmountCents as number) < minPrice) {
    return NextResponse.json(
      { error: `Minimum amount is ${minPrice} cents ($${(minPrice / 100).toFixed(2)}).` },
      { status: 400 },
    );
  }
  if (
    !Number.isInteger(approvedKidCount) ||
    (approvedKidCount as number) < settings.lifetimeMinKids ||
    (approvedKidCount as number) > settings.lifetimeMaxKids
  ) {
    return NextResponse.json(
      {
        error: `approvedKidCount must be between ${settings.lifetimeMinKids} and ${settings.lifetimeMaxKids}.`,
      },
      { status: 400 },
    );
  }

  await dbConnect();
  const request = await LifetimeRequest.findById(requestId);
  if (!request) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }
  if (request.status !== "pending") {
    return NextResponse.json(
      { error: `Request is currently ${request.status} — cannot approve again.` },
      { status: 409 },
    );
  }

  const origin =
    process.env.NEXTAUTH_URL || `http://localhost:${process.env.PORT || 3000}`;

  // We do NOT create the Stripe Checkout Session here.
  //
  // Stripe caps a session's `expires_at` at 24 hours from creation. An
  // institution's finance cycle is days, not hours, so pre-minting a
  // session at approval time guarantees a dead link before anyone pays.
  //
  // Instead: issue an unguessable token pointing at our own route
  // (/institutions/pay/<token>). That link stays valid for OUR window
  // (settings.lifetimePaymentLinkTtlDays, default 14 days) and mints a
  // fresh Stripe session at click time — where 24h is plenty.
  //
  // Bonus: revoking is now a pure DB flip with no orphaned Stripe
  // objects to clean up, and the emailed URL is on our own domain.
  const paymentToken = randomUUID();
  const paymentLinkUrl = `${origin}/institutions/pay/${paymentToken}`;

  const expiresAt = new Date(
    Date.now() + settings.lifetimePaymentLinkTtlDays * 24 * 60 * 60 * 1000,
  );

  request.status = "approved";
  request.approvedAmountCents = approvedAmountCents;
  request.approvedCurrency = approvedCurrency;
  request.approvedKidCount = approvedKidCount;
  request.paymentToken = paymentToken;
  request.paymentLinkUrl = paymentLinkUrl;
  request.paymentLinkExpiresAt = expiresAt;
  request.reviewedByAdminId = guard.session.user.id;
  request.reviewedAt = new Date();
  if (note) request.reviewNote = String(note).slice(0, 2000);
  await request.save();

  // Audit trail
  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.lifetime.approve.${randomUUID()}`,
    type: "admin.lifetime.approve",
    userId: undefined,
    amountCents: approvedAmountCents,
    currency: approvedCurrency,
    actingAdminId: guard.session.user.id,
    note: note || undefined,
    metadata: {
      requestId: String(request._id),
      contactEmail: request.contactEmail,
      approvedKidCount,
      paymentLinkUrl: paymentLinkUrl,
      expiresAt: expiresAt.toISOString(),
    },
  });

  // Fire-and-forget email to the applicant with the payment link.
  // Never blocks the API response — failures land in server logs.
  const amountLabel = `$${(approvedAmountCents! / 100).toFixed(2)}`;
  void sendLifetimeApprovedEmail({
    to: request.contactEmail,
    contactName: request.contactName,
    organizationName: request.organizationName,
    paymentLinkUrl: paymentLinkUrl,
    paymentLinkExpiresAt: expiresAt,
    amountLabel,
    approvedKidCount: approvedKidCount!,
  });

  return NextResponse.json({
    ok: true,
    paymentLinkUrl: paymentLinkUrl,
    expiresAt: expiresAt.toISOString(),
    requestId: String(request._id),
  });
}
