/**
 * PaymentProvider — the contract every gateway (Stripe, SafePay, …)
 * must implement. Higher-level code (checkout API, webhook handler,
 * admin refund action) depends on this shape, never on the underlying
 * SDK, so swapping providers is a single-file change.
 *
 * See freeVSpro.md §0 for the multi-provider rationale.
 */

export type Currency = "USD" | "PKR";

/**
 * Slug for a discrete plan we sell. Extending this list requires:
 *   1. Adding it to `PricingConfig.PRICING_SKUS`
 *   2. Seeding a row in PricingConfig for the new SKU
 *   3. Updating the checkout API to accept it
 *   4. Updating the entitlement layer if it grants a new capability
 */
export type PlanSku =
  | "pro-monthly-usd"
  | "pro-monthly-pkr"
  | "pro-onetime-usd"
  | "pro-onetime-pkr";

export interface CheckoutInput {
  /** Which plan the user is buying. */
  sku: PlanSku;
  /** Provider-side Price ID for recurring, OR amountCents for one-time
   *  custom pricing (used by institutional Lifetime). Exactly one MUST
   *  be provided. */
  providerPriceId?: string;
  amountCents?: number;
  currency: Currency;

  /** Recurring subscription vs one-time payment. */
  mode: "subscription" | "payment";

  /** Where to send the user after checkout. */
  successUrl: string;
  cancelUrl: string;

  /** Attaches this user to the resulting charge/subscription. Reused
   *  across purchases so the same Stripe Customer keeps invoicing
   *  history. Null on very first purchase — the provider creates it. */
  customerId?: string;
  customerEmail?: string;

  /** Passed through to the provider as metadata. The webhook uses this
   *  to link the checkout back to our User (and, for Lifetime, the
   *  LifetimeRequest doc). */
  metadata?: Record<string, string>;
}

export interface CheckoutSession {
  url: string;
  sessionId: string;
}

export interface RefundInput {
  chargeId: string;
  amountCents?: number;   // partial refund; omit for full
  reason?: "requested_by_customer" | "duplicate" | "fraudulent";
}

export interface RefundResult {
  refundId: string;
  refundedAmountCents: number;
}

export interface CreatePriceInput {
  productId: string;
  currency: Currency;
  amountCents: number;
  interval: "month" | "year" | null;   // null = one-time
  nickname?: string;
}

/**
 * The one and only surface higher-level code touches. Any provider
 * that satisfies this interface is a drop-in replacement.
 */
export interface PaymentProvider {
  readonly id: "stripe" | "safepay";

  createCheckoutSession(input: CheckoutInput): Promise<CheckoutSession>;

  /**
   * Verify a raw webhook body + signature and return the parsed event
   * (or throw on invalid signature). The caller is responsible for
   * idempotency dedupe via `PaymentEvent.providerEventId`.
   */
  verifyWebhook(rawBody: string, signature: string): {
    id: string;
    type: string;
    data: unknown;
  };

  refund(input: RefundInput): Promise<RefundResult>;

  /**
   * Newest succeeded charge for a customer that isn't already fully
   * refunded, or null when there is none. Backs the admin refund tool's
   * "refund their last payment" default.
   *
   * NOT safe for refunding a specific product: a customer with unrelated
   * purchases will have those returned instead. Use
   * `findSubscriptionLatestCharge` when the charge must belong to a
   * particular subscription.
   */
  findLatestRefundableCharge(
    customerId: string,
  ): Promise<{ chargeId: string; amountCents: number } | null>;

  /**
   * The charge behind a subscription's most recent PAID invoice, or null
   * when there is none / it's already fully refunded.
   *
   * Scoped to the subscription on purpose. Refunding "the customer's
   * latest charge" would hit whatever they bought most recently, which
   * on an account with other purchases is the wrong money.
   */
  findSubscriptionLatestCharge(
    subscriptionId: string,
  ): Promise<{ chargeId: string; amountCents: number } | null>;

  /**
   * Customer id behind a charge, or null. Disputes reference only a
   * charge — there is no customer on the Dispute object — so this is
   * how a chargeback gets attributed to an account.
   */
  getChargeCustomerId(chargeId: string): Promise<string | null>;

  cancelSubscription(
    subscriptionId: string,
    when: "now" | "period_end",
  ): Promise<void>;

  /** Create a new Price (Stripe) or equivalent. Used by the admin
   *  pricing tab when repricing an SKU. */
  createPrice(input: CreatePriceInput): Promise<{ providerPriceId: string }>;

  /** Mark a Price as archived (no new checkouts against it). Existing
   *  subscriptions on it keep working until cancel/migration. */
  archivePrice(providerPriceId: string): Promise<void>;

  /** Swap the price on an existing subscription. proration_behavior:none
   *  so we don't charge mid-cycle; billing_cycle_anchor stays put so
   *  their renewal date doesn't move. */
  updateSubscriptionPrice(
    subscriptionId: string,
    newProviderPriceId: string,
  ): Promise<void>;

  /** Ensure a provider-side Customer exists for this user email, and
   *  return its id. Idempotent — safe to call on every checkout. */
  ensureCustomer(email: string, name?: string): Promise<{ customerId: string }>;

  /** Create a Portal session so the user can self-serve manage their
   *  subscription (update card, cancel, view invoices). */
  createPortalSession(customerId: string, returnUrl: string): Promise<{ url: string }>;
}
