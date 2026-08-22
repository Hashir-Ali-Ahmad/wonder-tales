/**
 * Retiring a Pro subscription when an account is promoted to Lifetime.
 *
 * Both Lifetime grant paths (admin grant, and the paid institutional
 * checkout) previously flipped `plan` to "lifetime" and stopped there.
 * The Stripe subscription was left running, so the customer kept being
 * charged every month for something they now owned outright, and the
 * renewal webhooks kept writing Pro-shaped state onto a Lifetime row.
 *
 * This module is the single place that unwinds the subscription, so the
 * two callers can't drift apart.
 */

import { getPaymentProvider } from "@/lib/payments";
import { hasStripe } from "@/lib/env";

/**
 * Below this many unused days we don't bother refunding. Refunding
 * ~40¢ costs more in customer confusion (an unexplained line on their
 * card) and Stripe fees than the goodwill is worth.
 */
export const REFUND_MIN_UNUSED_DAYS = 3;

export interface RetireResult {
  /** True when a live subscription was found and cancelled. */
  cancelled: boolean;
  /** The subscription we acted on, for the audit trail. */
  subscriptionId: string | null;
  /**
   * Days the customer had already paid for but won't use, or null when
   * unknown/not applicable. Drives the refund decision and is recorded
   * either way so an admin can see what happened.
   */
  unusedDays: number | null;
  /** Set when cancellation was attempted but Stripe refused. */
  error: string | null;

  // ---- Refund of the current period ----
  /** Stripe refund id, when we actually refunded. */
  refundId: string | null;
  /** Amount handed back, in cents. */
  refundedAmountCents: number | null;
  /** The charge we refunded. */
  refundedChargeId: string | null;
  /**
   * Why no refund happened, when none did — e.g. "no unused time left".
   * Null when a refund was issued or when there was no subscription.
   */
  refundSkippedReason: string | null;
  /** Set when the refund was attempted but Stripe refused. */
  refundError: string | null;
}

/**
 * Cancel `user`'s Stripe subscription immediately and detach it.
 *
 * Mutates the passed user document but does NOT save — the caller is
 * already saving as part of the grant, and we want one write, not two.
 *
 * Deliberately never throws. A Lifetime grant must not fail because
 * Stripe was unreachable or the subscription was already gone; the
 * entitlement is the thing that matters to the customer, and a stale
 * subscription is recoverable (the webhook guards keep it from
 * corrupting the Lifetime row, and `error` is surfaced to the admin).
 */
export async function retireSubscriptionForLifetime(user: {
  stripeSubscriptionId?: string | null;
  stripeCustomerId?: string | null;
  planExpiresAt?: Date | null;
}): Promise<RetireResult> {
  const subscriptionId = user.stripeSubscriptionId ?? null;

  const none: RetireResult = {
    cancelled: false,
    subscriptionId: null,
    unusedDays: null,
    error: null,
    refundId: null,
    refundedAmountCents: null,
    refundedChargeId: null,
    refundSkippedReason: null,
    refundError: null,
  };

  if (!subscriptionId) return none;

  // How much prepaid time they're walking away from. Computed before we
  // clear the field, and only used for the audit note.
  const unusedDays =
    user.planExpiresAt && user.planExpiresAt.getTime() > Date.now()
      ? Math.ceil(
          (user.planExpiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000),
        )
      : null;

  if (!hasStripe()) {
    // Dev/CI without Stripe keys: detach locally so the data model is
    // still correct, and say plainly that nothing was cancelled upstream.
    user.stripeSubscriptionId = null;
    return {
      ...none,
      subscriptionId,
      unusedDays,
      error: "Stripe not configured — subscription detached locally only",
      refundSkippedReason: "Stripe not configured",
    };
  }

  // Decide whether a refund is even on the table before spending an API
  // call looking for the charge. The unused-time test is free and is the
  // more fundamental reason to skip, so it goes first — otherwise a
  // customer 1 day from renewal gets "no paid invoice found" when the
  // real answer is "there was nothing worth giving back".
  const refundWorthwhile =
    unusedDays !== null && unusedDays >= REFUND_MIN_UNUSED_DAYS;

  // Resolve the charge BEFORE cancelling — a cancelled subscription can
  // still be read, but capturing it first keeps the refund tied to the
  // subscription we are actually retiring rather than to whatever the
  // customer happens to have bought most recently.
  let periodCharge: { chargeId: string; amountCents: number } | null = null;
  if (refundWorthwhile) {
    try {
      periodCharge =
        await getPaymentProvider().findSubscriptionLatestCharge(subscriptionId);
    } catch {
      // Non-fatal: we simply won't refund. Reported via refundSkippedReason.
    }
  }

  let error: string | null = null;
  let cancelled = false;

  try {
    await getPaymentProvider().cancelSubscription(subscriptionId, "now");
    cancelled = true;
  } catch (err: unknown) {
    // `resource_missing` means it's already gone — that's the desired
    // end state, not a failure. Anything else is worth surfacing.
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "resource_missing") {
      cancelled = true;
    } else {
      error = err instanceof Error ? err.message : String(err);
    }
  }

  // Detach regardless. Even if Stripe refused, leaving the id attached
  // is worse: it keeps the dead subscription able to match this user in
  // every webhook lookup.
  user.stripeSubscriptionId = null;

  // ---- Refund the current period ----
  //
  // Full refund of the last charge, not a proration. Proration is more
  // arithmetically correct and worse in practice: "we refunded $4.16 of
  // your $4.99" invites the customer to audit the maths, while "we
  // refunded this month" needs no explanation. The extra ~80c buys more
  // trust than it costs, at the exact moment someone is committing to a
  // large one-time purchase.
  const refund = await refundCurrentPeriod(periodCharge, unusedDays);

  return {
    cancelled,
    subscriptionId,
    unusedDays,
    error,
    ...refund,
  };
}

type RefundOutcome = Pick<
  RetireResult,
  "refundId" | "refundedAmountCents" | "refundedChargeId" | "refundSkippedReason" | "refundError"
>;

/**
 * Refund the customer's most recent subscription charge in full.
 *
 * Never throws — same reasoning as the cancellation above. A failed
 * refund is a support ticket; a failed Lifetime grant is a customer who
 * paid and got nothing.
 */
async function refundCurrentPeriod(
  periodCharge: { chargeId: string; amountCents: number } | null,
  unusedDays: number | null,
): Promise<RefundOutcome> {
  const skip = (reason: string): RefundOutcome => ({
    refundId: null,
    refundedAmountCents: null,
    refundedChargeId: null,
    refundSkippedReason: reason,
    refundError: null,
  });

  // Order matters: report the cheapest, most fundamental reason first so
  // the audit note says something true about *why* nothing was refunded.
  if (unusedDays === null) return skip("no unused time left in the period");
  if (unusedDays < REFUND_MIN_UNUSED_DAYS) {
    return skip(
      `only ${unusedDays} day(s) unused — below the ${REFUND_MIN_UNUSED_DAYS}-day threshold`,
    );
  }
  if (!periodCharge) return skip("no paid invoice found for this subscription");

  try {
    const result = await getPaymentProvider().refund({
      chargeId: periodCharge.chargeId,
      reason: "requested_by_customer",
    });
    return {
      refundId: result.refundId,
      refundedAmountCents: result.refundedAmountCents,
      refundedChargeId: periodCharge.chargeId,
      refundSkippedReason: null,
      refundError: null,
    };
  } catch (err: unknown) {
    return {
      refundId: null,
      refundedAmountCents: null,
      refundedChargeId: null,
      refundSkippedReason: null,
      refundError: err instanceof Error ? err.message : String(err),
    };
  }
}
