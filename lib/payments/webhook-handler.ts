/**
 * Webhook event → User mutation logic.
 *
 * Kept OUT of the route file so it can be:
 *   1. Unit-tested against fixture events without spinning up a HTTP server
 *   2. Reused by the reconciliation cron (which replays missed events)
 *
 * Every function here is idempotent — applying the same event twice
 * lands the same final state. Combined with the unique index on
 * `PaymentEvent.providerEventId`, we're safe against Stripe's retry
 * behavior even under network flakiness.
 */

import type Stripe from "stripe";
import User from "@/models/User";
import PaymentEvent from "@/models/PaymentEvent";
import LifetimeRequest from "@/models/LifetimeRequest";
import type { Plan } from "@/lib/entitlements";
import { retireSubscriptionForLifetime } from "./lifetime-upgrade";
import { getPaymentProvider } from "./index";
import { sendPaymentActionRequiredEmail } from "@/lib/email";

// ---------- Types ----------

export interface HandlerResult {
  action: "applied" | "duplicate" | "unhandled" | "invalid";
  userId?: string;
  note?: string;
}

// ---------- Helpers ----------

function planFromStripeSession(session: Stripe.Checkout.Session): Plan | null {
  // Lifetime is detected via metadata (institutional flow only).
  if (session.metadata?.lifetimeRequestId) return "lifetime";
  if (session.mode === "subscription") return "pro-monthly";
  if (session.mode === "payment") return "pro-onetime";
  return null;
}

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

/**
 * Lifetime is terminal. Nothing a subscription emits may rewrite it.
 *
 * Every subscription-driven handler below looks its user up by
 * `stripeSubscriptionId` or `stripeCustomerId` — neither of which is
 * cleared by history. So a Lifetime account that once held a Pro sub,
 * or that still has old Pro charges on file, stays reachable by those
 * lookups forever. Without this guard:
 *
 *   • `customer.subscription.deleted` → plan = "free"   (access revoked)
 *   • `charge.refunded` (full)        → plan = "free"   (access revoked)
 *   • `invoice.paid`                  → planExpiresAt overwritten with a
 *                                        date, replacing the `null` that
 *                                        means "never expires"
 *   • `customer.subscription.updated` → plan = "pro-canceled"
 *
 * The grant paths now cancel the subscription up front, so this should
 * rarely fire. It exists for the events already in flight when the
 * upgrade happens, for accounts upgraded before this fix shipped, and
 * for refunds of pre-Lifetime charges — all of which are real.
 *
 * Returns a HandlerResult to short-circuit with, or null to proceed.
 */
function guardLifetime(
  user: { plan?: string | null; id: string },
  event: string,
): HandlerResult | null {
  if (user.plan !== "lifetime") return null;
  return {
    action: "unhandled",
    userId: user.id,
    note: `ignored ${event}: account is lifetime (terminal plan)`,
  };
}

// ---------- Individual event handlers ----------

/**
 * `checkout.session.completed` — first-time link Stripe customer → User.
 * Sets plan + planExpiresAt based on mode.
 *
 * Idempotency: the outer wrapper already dedupes on event.id, but this
 * function is also written to be safe against being called twice — it
 * sets the same fields to the same values.
 */
async function handleCheckoutCompleted(
  session: Stripe.Checkout.Session,
): Promise<HandlerResult> {
  const userIdMeta = session.metadata?.userId;
  const lifetimeRequestId = session.metadata?.lifetimeRequestId;

  // Lifetime path — links the LifetimeRequest, creates/updates user
  if (lifetimeRequestId) {
    const request = await LifetimeRequest.findById(lifetimeRequestId);
    if (!request) {
      return { action: "invalid", note: `lifetimeRequestId ${lifetimeRequestId} not found` };
    }
    if (
      request.status !== "approved" ||
      (request.paymentLinkExpiresAt && request.paymentLinkExpiresAt.getTime() < Date.now())
    ) {
      return { action: "invalid", note: `request ${lifetimeRequestId} not in payable state` };
    }

    // Find or create the user by contact email
    let user = await User.findOne({ email: request.contactEmail });
    if (!user) {
      user = await User.create({
        email: request.contactEmail,
        name: request.contactName,
        role: "parent",
      });
    }
    user.stripeCustomerId =
      (typeof session.customer === "string" ? session.customer : session.customer?.id) ??
      user.stripeCustomerId;

    // If they were paying for Pro, stop that before granting Lifetime —
    // otherwise Stripe keeps billing monthly for something they now own.
    // Clears user.stripeSubscriptionId; saved with everything else below.
    const retired = await retireSubscriptionForLifetime(user);

    user.plan = "lifetime";
    user.planStatus = "active";
    user.planStartedAt = new Date();
    user.planExpiresAt = null;
    user.lifetimeMaxKids = request.approvedKidCount ?? 20;
    user.lifetimeOrgName = request.organizationName;
    user.lifetimeOrgType = request.orgType;
    await user.save();

    if (retired.subscriptionId) {
      await PaymentEvent.create({
        provider: "stripe",
        providerEventId: `lifetime.sub-retired.${session.id}`,
        type: "lifetime.subscription_retired",
        userId: user._id,
        note: retired.error
          ? `Failed to cancel ${retired.subscriptionId}: ${retired.error}`
          : retired.refundedAmountCents
            ? `Cancelled ${retired.subscriptionId} and refunded $${(retired.refundedAmountCents / 100).toFixed(2)} on Lifetime upgrade`
            : `Cancelled ${retired.subscriptionId} on Lifetime upgrade`,
        metadata: {
          subscriptionId: retired.subscriptionId,
          cancelled: retired.cancelled,
          unusedDays: retired.unusedDays,
          error: retired.error,
          refundId: retired.refundId,
          refundedAmountCents: retired.refundedAmountCents,
          refundedChargeId: retired.refundedChargeId,
          refundSkippedReason: retired.refundSkippedReason,
          refundError: retired.refundError,
        },
      }).catch(() => {
        // Audit write must never break the grant. The duplicate-key case
        // is expected on webhook replay and is exactly what we want.
      });
    }

    request.status = "paid";
    request.linkedUserId = user._id;
    request.linkedStripeSessionId = session.id;
    await request.save();

    return { action: "applied", userId: user.id, note: "lifetime activated" };
  }

  // Standard Pro path
  if (!userIdMeta) {
    return { action: "invalid", note: "session has no userId in metadata" };
  }
  const user = await User.findById(userIdMeta);
  if (!user) return { action: "invalid", note: `user ${userIdMeta} not found` };

  const plan = planFromStripeSession(session);
  if (!plan) return { action: "invalid", note: "cannot infer plan from session" };

  const customerId =
    typeof session.customer === "string" ? session.customer : session.customer?.id;
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;

  if (customerId) user.stripeCustomerId = customerId;
  if (subscriptionId) user.stripeSubscriptionId = subscriptionId;
  user.plan = plan;
  user.planStatus = "active";
  user.planStartedAt = new Date();

  if (plan === "pro-monthly") {
    // Renewals bump this from `invoice.paid`; on first checkout we
    // seed it at +31 days to cover the delay between checkout and
    // the first invoice.paid event (usually <1s but not guaranteed).
    user.planExpiresAt = daysFromNow(31);
  } else if (plan === "pro-onetime") {
    user.planExpiresAt = daysFromNow(30);
  } else if (plan === "lifetime") {
    user.planExpiresAt = null;
  }

  await user.save();
  return { action: "applied", userId: user.id, note: `plan=${plan}` };
}

/** `invoice.paid` — recurring renewal succeeded. Bump expiry. */
async function handleInvoicePaid(invoice: Stripe.Invoice): Promise<HandlerResult> {
  // Stripe's TS types recently split subscription info out of the flat
  // `invoice.subscription` field into `parent.subscription_details`. The
  // runtime payload still includes the top-level string for backward
  // compat, but the compile-time type doesn't. Read defensively.
  const subId = extractInvoiceSubscriptionId(invoice);
  if (!subId) return { action: "unhandled", note: "invoice has no subscription (probably one-time)" };

  const user = await User.findOne({ stripeSubscriptionId: subId });
  if (!user) return { action: "invalid", note: `no user with subscription ${subId}` };
  const lifetimeGuard = guardLifetime(user, "invoice.paid");
  if (lifetimeGuard) return lifetimeGuard;

  // Stripe puts the new period end on the invoice's period.end when it's
  // a renewal. Fallback to +31 days.
  const periodEnd = invoice.lines?.data[0]?.period?.end;
  user.planExpiresAt = periodEnd ? new Date(periodEnd * 1000) : daysFromNow(31);
  user.planStatus = "active";
  if (user.plan === "pro-canceled") {
    // User un-cancelled by paying again — flip back to active
    user.plan = "pro-monthly";
  }
  await user.save();
  return { action: "applied", userId: user.id };
}

/** `invoice.payment_failed` — card declined; keep access but mark past_due. */
async function handleInvoicePaymentFailed(
  invoice: Stripe.Invoice,
): Promise<HandlerResult> {
  const subId = extractInvoiceSubscriptionId(invoice);
  if (!subId) return { action: "unhandled" };
  const user = await User.findOne({ stripeSubscriptionId: subId });
  if (!user) return { action: "invalid" };
  const lifetimeGuard = guardLifetime(user, "invoice.payment_failed");
  if (lifetimeGuard) return lifetimeGuard;
  user.planStatus = "past_due";
  await user.save();
  return { action: "applied", userId: user.id };
}

/** `customer.subscription.updated` — sync state; detect scheduled cancel. */
async function handleSubscriptionUpdated(
  sub: Stripe.Subscription,
): Promise<HandlerResult> {
  const user = await User.findOne({ stripeSubscriptionId: sub.id });
  if (!user) return { action: "invalid", note: `no user with subscription ${sub.id}` };
  const lifetimeGuard = guardLifetime(user, "customer.subscription.updated");
  if (lifetimeGuard) return lifetimeGuard;

  if (sub.cancel_at_period_end) {
    user.plan = "pro-canceled";
    // planExpiresAt stays — user keeps access until it hits
  } else if (sub.status === "active" && user.plan === "pro-canceled") {
    // User un-canceled from Stripe Portal
    user.plan = "pro-monthly";
  }
  user.planStatus =
    sub.status === "past_due"
      ? "past_due"
      : sub.status === "canceled"
        ? "canceled"
        : "active";

  // Sync expiry from Stripe's canonical current_period_end. The type
  // was moved off the top-level Subscription in newer Stripe types and
  // now lives on items[0].current_period_end, but the runtime payload
  // still carries both. Read from either.
  const periodEnd = extractSubscriptionPeriodEnd(sub);
  if (periodEnd) {
    user.planExpiresAt = new Date(periodEnd * 1000);
  }
  await user.save();
  return { action: "applied", userId: user.id };
}

function extractSubscriptionPeriodEnd(sub: Stripe.Subscription): number | undefined {
  const raw = sub as unknown as {
    current_period_end?: number;
    items?: { data?: Array<{ current_period_end?: number }> };
  };
  return raw.current_period_end ?? raw.items?.data?.[0]?.current_period_end;
}

/** `customer.subscription.deleted` — downgrade to free. */
async function handleSubscriptionDeleted(
  sub: Stripe.Subscription,
): Promise<HandlerResult> {
  const user = await User.findOne({ stripeSubscriptionId: sub.id });
  if (!user) return { action: "invalid" };
  const lifetimeGuard = guardLifetime(user, "customer.subscription.deleted");
  if (lifetimeGuard) {
    // Still detach the dead subscription so it can never match again,
    // but leave the Lifetime plan fields untouched.
    user.stripeSubscriptionId = undefined;
    await user.save();
    return lifetimeGuard;
  }
  user.plan = "free";
  user.planStatus = "expired";
  user.stripeSubscriptionId = undefined;
  // Keep stripeCustomerId — user may resubscribe later
  await user.save();
  return { action: "applied", userId: user.id };
}

/** `charge.refunded` — revoke access if the refund covers the current period. */
async function handleChargeRefunded(
  charge: Stripe.Charge,
): Promise<HandlerResult> {
  // Match by customer since charges don't directly reference the user
  const customerId = typeof charge.customer === "string" ? charge.customer : charge.customer?.id;
  if (!customerId) return { action: "unhandled" };
  const user = await User.findOne({ stripeCustomerId: customerId });
  if (!user) return { action: "invalid" };
  const lifetimeGuard = guardLifetime(user, "charge.refunded");
  if (lifetimeGuard) return lifetimeGuard;

  const fullRefund = charge.amount_refunded === charge.amount;
  if (fullRefund) {
    user.plan = "free";
    user.planStatus = "expired";
    user.planExpiresAt = null;
  }
  await user.save();
  return { action: "applied", userId: user.id, note: fullRefund ? "full refund → free" : "partial refund" };
}

/**
 * `charge.dispute.created` — a chargeback was opened.
 *
 * Access is deliberately NOT revoked here. A dispute is an accusation,
 * not a verdict: Stripe has provisionally pulled the funds, but the
 * customer may well lose it, and cutting off a paying family the moment
 * their bank raises a query is the wrong default. We flag the account
 * so it surfaces in admin, and wait for `charge.dispute.closed`.
 */
async function handleDisputeCreated(
  dispute: Stripe.Dispute,
): Promise<HandlerResult> {
  const user = await findUserForDispute(dispute);
  if (!user) return { action: "invalid", note: "no user for disputed charge" };

  user.openDisputeCount = (user.openDisputeCount ?? 0) + 1;
  user.lastDisputeAt = new Date();
  await user.save();

  return {
    action: "applied",
    userId: user.id,
    note: `dispute opened (${dispute.reason}) on ${dispute.charge as string}`,
  };
}

/**
 * `charge.dispute.closed` — the bank ruled.
 *
 * Won / warning_closed → clear the flag, nothing else changes.
 * Lost → the money is gone for good, so a non-Lifetime account drops to
 * free, matching what a full refund does.
 *
 * A LOST dispute on a Lifetime account is deliberately left for a human.
 * Lifetime is a large one-time purchase, and the account may have other
 * charges on file — auto-revoking an institution's access on an
 * ambiguous signal is far more damaging than leaving it for review.
 */
async function handleDisputeClosed(
  dispute: Stripe.Dispute,
): Promise<HandlerResult> {
  const user = await findUserForDispute(dispute);
  if (!user) return { action: "invalid", note: "no user for disputed charge" };

  user.openDisputeCount = Math.max(0, (user.openDisputeCount ?? 1) - 1);

  const lost = dispute.status === "lost";
  if (!lost) {
    await user.save();
    return {
      action: "applied",
      userId: user.id,
      note: `dispute closed (${dispute.status}) — access unchanged`,
    };
  }

  if (user.plan === "lifetime") {
    await user.save();
    return {
      action: "applied",
      userId: user.id,
      note: `DISPUTE LOST on a lifetime account — needs admin review, access left intact`,
    };
  }

  user.plan = "free";
  user.planStatus = "expired";
  user.planExpiresAt = null;
  await user.save();
  return {
    action: "applied",
    userId: user.id,
    note: "dispute lost → downgraded to free",
  };
}

/** Disputes carry a charge, not a customer — resolve through the charge. */
async function findUserForDispute(dispute: Stripe.Dispute) {
  const chargeId =
    typeof dispute.charge === "string" ? dispute.charge : dispute.charge?.id;
  if (!chargeId) return null;
  try {
    const customerId = await getPaymentProvider().getChargeCustomerId(chargeId);
    if (!customerId) return null;
    return await User.findOne({ stripeCustomerId: customerId });
  } catch {
    return null;
  }
}

/**
 * `invoice.payment_action_required` — the bank wants 3-D Secure.
 *
 * Nothing has failed yet; Stripe is holding the invoice open while it
 * waits for the customer to authenticate. Without this handler that
 * wait is silent, and the first anyone hears is `invoice.payment_failed`
 * days later — long after a nudge would have saved the subscription.
 */
async function handlePaymentActionRequired(
  invoice: Stripe.Invoice,
): Promise<HandlerResult> {
  const subId = extractInvoiceSubscriptionId(invoice);
  if (!subId) return { action: "unhandled", note: "no subscription on invoice" };

  const user = await User.findOne({ stripeSubscriptionId: subId });
  if (!user) return { action: "invalid", note: `no user with subscription ${subId}` };
  const lifetimeGuard = guardLifetime(user, "invoice.payment_action_required");
  if (lifetimeGuard) return lifetimeGuard;

  // Access is NOT cut — they're still inside the paid period, and the
  // payment may well complete once they tap through their bank's prompt.
  user.planStatus = "action_required";
  await user.save();

  const url =
    (invoice as unknown as { hosted_invoice_url?: string }).hosted_invoice_url ?? null;
  if (user.email && url) {
    void sendPaymentActionRequiredEmail({ to: user.email, invoiceUrl: url });
  }

  return {
    action: "applied",
    userId: user.id,
    note: url ? "3DS required — customer emailed" : "3DS required (no invoice url)",
  };
}

/**
 * `checkout.session.expired` — someone opened checkout and walked away.
 *
 * Recorded, not acted on. Nothing was charged and nothing was granted,
 * so there is no state to unwind; the value is purely that an admin can
 * tell "the school hasn't looked yet" from "they looked and hesitated".
 * The institutional pay route mints a fresh session per click, so an
 * expiry here never invalidates the link we emailed them.
 */
async function handleCheckoutExpired(
  session: Stripe.Checkout.Session,
): Promise<HandlerResult> {
  const lifetimeRequestId = session.metadata?.lifetimeRequestId;
  if (lifetimeRequestId) {
    return {
      action: "applied",
      note: `institutional checkout abandoned for request ${lifetimeRequestId}`,
    };
  }
  const userId = session.metadata?.userId;
  return {
    action: "applied",
    userId: userId ?? undefined,
    note: "checkout abandoned before payment",
  };
}

// ---------- Outer dispatcher ----------

/**
 * Idempotent apply. Records the event in PaymentEvent (unique index
 * on providerEventId dedupes replays) then dispatches to the right
 * handler.
 *
 * Returns `duplicate` if the event id was already processed — caller
 * should still return 200 to Stripe so it stops retrying.
 */
/**
 * Event types we act on. Anything outside this set is acknowledged with
 * a 200 but NOT persisted.
 *
 * Why the filter: `stripe listen` (and a dashboard endpoint subscribed
 * to "all events") forwards everything — `invoice.created`,
 * `payment_intent.created`, `plan.created`, even the `product.created`
 * fired by our own seed script. Storing all of it turned one $4.99
 * subscription into 19 audit rows and buried the events that matter.
 *
 * The audit log should record decisions and money movement, not
 * Stripe's internal bookkeeping chatter.
 */
const HANDLED_EVENTS = new Set<string>([
  "checkout.session.completed",
  "invoice.paid",
  "invoice.payment_succeeded",
  "invoice.payment_failed",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "charge.refunded",
  // Chargebacks — the only money-loss path that used to be invisible.
  "charge.dispute.created",
  "charge.dispute.closed",
  // Bank asked for 3-D Secure; silent until it fails without this.
  "invoice.payment_action_required",
  // Abandoned checkout — recorded for admin visibility only.
  "checkout.session.expired",
]);

export function isHandledEventType(type: string): boolean {
  return HANDLED_EVENTS.has(type);
}

/**
 * Best-effort user resolution BEFORE the audit row is written.
 *
 * This has to happen up front: the LTV column on the Customers tab
 * aggregates PaymentEvent by `userId`, and the Payments tab shows a
 * "User" column. Writing the row without a userId (the original bug)
 * left every Stripe event orphaned — LTV read $0.00 on a customer who
 * had genuinely paid.
 */
async function resolveUserIdForEvent(
  event: Stripe.Event,
): Promise<unknown | undefined> {
  // Stripe's Event.data.object is a huge discriminated union; we only
  // probe a few common fields, so go through `unknown` deliberately.
  const obj = event.data.object as unknown as Record<string, unknown>;

  // 1. Explicit metadata — set by our own checkout route.
  const metaUserId = (obj.metadata as Record<string, string> | undefined)?.userId;
  if (metaUserId) return metaUserId;

  // 2. By subscription (invoice.*, customer.subscription.*)
  const subId =
    event.type.startsWith("customer.subscription")
      ? (obj.id as string | undefined)
      : extractInvoiceSubscriptionId(obj as unknown as Stripe.Invoice);
  if (subId) {
    const u = await User.findOne({ stripeSubscriptionId: subId }).select("_id");
    if (u) return u._id;
  }

  // 3. By customer (charge.refunded, checkout without metadata)
  const cust = obj.customer;
  const custId = typeof cust === "string" ? cust : (cust as { id?: string })?.id;
  if (custId) {
    const u = await User.findOne({ stripeCustomerId: custId }).select("_id");
    if (u) return u._id;
  }

  // 4. Lifetime flow — request holds the link before a user may exist.
  const reqId = (obj.metadata as Record<string, string> | undefined)
    ?.lifetimeRequestId;
  if (reqId) {
    const r = await LifetimeRequest.findById(reqId).select("linkedUserId contactEmail");
    if (r?.linkedUserId) return r.linkedUserId;
    if (r?.contactEmail) {
      const u = await User.findOne({ email: r.contactEmail }).select("_id");
      if (u) return u._id;
    }
  }

  return undefined;
}

export async function applyStripeEvent(event: Stripe.Event): Promise<HandlerResult> {
  // Step 0: ignore Stripe's bookkeeping chatter. Acknowledged with 200
  // so Stripe stops retrying, but nothing is persisted.
  if (!HANDLED_EVENTS.has(event.type)) {
    return { action: "unhandled", note: `${event.type} not persisted (not actionable)` };
  }

  // Step 1: resolve the owning user so the audit row is attributable.
  const userId = await resolveUserIdForEvent(event);

  // Step 2: idempotency insert. If this throws E11000, we've seen this
  // event before → return duplicate and don't re-apply side effects.
  try {
    await PaymentEvent.create({
      provider: "stripe",
      providerEventId: event.id,
      type: event.type,
      userId,
      amountCents: extractAmount(event),
      currency: extractCurrency(event),
      metadata: event.data.object,
    });
  } catch (err: unknown) {
    if (isDuplicateKeyError(err)) {
      return { action: "duplicate", note: `event ${event.id} already processed` };
    }
    throw err;
  }

  // Step 3: dispatch
  let result: HandlerResult;
  switch (event.type) {
    case "checkout.session.completed":
      result = await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    case "invoice.paid":
    case "invoice.payment_succeeded":
      result = await handleInvoicePaid(event.data.object as Stripe.Invoice);
      break;
    case "invoice.payment_failed":
      result = await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
      break;
    case "customer.subscription.updated":
      result = await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
      break;
    case "customer.subscription.deleted":
      result = await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
      break;
    case "charge.dispute.created":
      result = await handleDisputeCreated(event.data.object as Stripe.Dispute);
      break;
    case "charge.dispute.closed":
      result = await handleDisputeClosed(event.data.object as Stripe.Dispute);
      break;
    case "invoice.payment_action_required":
      result = await handlePaymentActionRequired(event.data.object as Stripe.Invoice);
      break;
    case "checkout.session.expired":
      result = await handleCheckoutExpired(event.data.object as Stripe.Checkout.Session);
      break;
    case "charge.refunded":
      result = await handleChargeRefunded(event.data.object as Stripe.Charge);
      break;
    default:
      result = { action: "unhandled", note: `no handler for ${event.type}` };
  }

  // Step 4: backfill the owner if we couldn't know it up front.
  // The institutional Lifetime flow CREATES the user inside the handler
  // (the applicant may never have signed up before paying), so at insert
  // time there was nobody to attribute the row to.
  if (!userId && result.userId) {
    await PaymentEvent.updateOne(
      { providerEventId: event.id },
      { $set: { userId: result.userId } },
    );
  }

  return result;
}

// ---------- Extract helpers ----------

function extractAmount(event: Stripe.Event): number | undefined {
  const obj = event.data.object as { amount?: number; amount_total?: number };
  return obj.amount_total ?? obj.amount;
}

function extractCurrency(event: Stripe.Event): string | undefined {
  const obj = event.data.object as { currency?: string };
  return obj.currency?.toUpperCase();
}

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;
}

/**
 * Pull the subscription id off an invoice regardless of which shape
 * Stripe hands it to us in — the runtime payload includes the flat
 * `subscription` field, but newer TS types moved it into
 * `parent.subscription_details.subscription`.
 */
function extractInvoiceSubscriptionId(invoice: Stripe.Invoice): string | undefined {
  const raw = invoice as unknown as {
    subscription?: string | { id?: string };
    parent?: { subscription_details?: { subscription?: string } };
  };
  if (typeof raw.subscription === "string") return raw.subscription;
  if (raw.subscription?.id) return raw.subscription.id;
  return raw.parent?.subscription_details?.subscription;
}
