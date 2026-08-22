/**
 * Stripe implementation of PaymentProvider.
 *
 * Runs on the server ONLY — imports `stripe` (Node SDK) which requires
 * `runtime = "nodejs"` on any route that touches this module. The
 * Publishable Key is exported separately (see `getPublishableKey()`)
 * for client-side use.
 *
 * All conversions between our shape and Stripe's shape happen here so
 * higher-level code never sees a raw `Stripe.Checkout.Session`.
 */

import Stripe from "stripe";
import type {
  CheckoutInput,
  CheckoutSession,
  CreatePriceInput,
  PaymentProvider,
  RefundInput,
  RefundResult,
} from "./provider";

let _stripe: Stripe | null = null;

function stripe(): Stripe {
  if (_stripe) return _stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set — payments are disabled. Add it to .env.",
    );
  }
  // Pin the API version so newer server-side changes never break us
  // without an explicit bump here.
  _stripe = new Stripe(key, { apiVersion: "2025-01-27.acacia" as Stripe.LatestApiVersion });
  return _stripe;
}

export function getPublishableKey(): string {
  const k = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!k) throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set.");
  return k;
}

export const stripeProvider: PaymentProvider = {
  id: "stripe",

  async createCheckoutSession(input: CheckoutInput): Promise<CheckoutSession> {
    if (!input.providerPriceId && input.amountCents == null) {
      throw new Error(
        "createCheckoutSession: either providerPriceId or amountCents must be set",
      );
    }
    if (input.mode === "subscription" && !input.providerPriceId) {
      throw new Error(
        "createCheckoutSession: subscription mode requires a providerPriceId (no custom pricing on recurring plans)",
      );
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      input.providerPriceId
        ? [{ price: input.providerPriceId, quantity: 1 }]
        : [
            {
              price_data: {
                currency: input.currency.toLowerCase(),
                unit_amount: input.amountCents!,
                product_data: {
                  name: input.metadata?.productName ?? "WonderTales Purchase",
                },
              },
              quantity: 1,
            },
          ];

    const session = await stripe().checkout.sessions.create({
      mode: input.mode,
      line_items: lineItems,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      customer: input.customerId,
      customer_email: input.customerId ? undefined : input.customerEmail,
      metadata: input.metadata,
      // Attach the same metadata to the underlying PaymentIntent for
      // one-time payments — otherwise it's lost after checkout completes
      // and there's no subscription to inspect.
      payment_intent_data:
        input.mode === "payment"
          ? { metadata: input.metadata }
          : undefined,
      // No custom `expires_at`. Stripe hard-caps it at 24h from
      // creation, so it can't express "this quote is good for 14 days"
      // — an earlier attempt at that returned:
      //   "The `expires_at` timestamp must be less than 24 hours from
      //    Checkout Session creation."
      //
      // Long-lived institutional quotes are handled by
      // /institutions/pay/[token] instead: the emailed link lives on our
      // domain, we own the expiry window, and a fresh session is minted
      // at click time — where Stripe's 24h default is more than enough.
    });

    if (!session.url) throw new Error("Stripe returned a session without a URL");
    return { url: session.url, sessionId: session.id };
  },

  verifyWebhook(rawBody: string, signature: string) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
      throw new Error("STRIPE_WEBHOOK_SECRET is not set — cannot verify webhook.");
    }
    const event = stripe().webhooks.constructEvent(rawBody, signature, secret);
    return { id: event.id, type: event.type, data: event.data };
  },

  async refund(input: RefundInput): Promise<RefundResult> {
    const refund = await stripe().refunds.create({
      charge: input.chargeId,
      amount: input.amountCents,
      reason: input.reason,
    });
    return {
      refundId: refund.id,
      refundedAmountCents: refund.amount ?? 0,
    };
  },

  async findLatestRefundableCharge(customerId: string) {
    const charges = await stripe().charges.list({ customer: customerId, limit: 20 });
    const target = charges.data.find(
      (c) => c.status === "succeeded" && c.amount_refunded < c.amount,
    );
    return target ? { chargeId: target.id, amountCents: target.amount } : null;
  },

  async findSubscriptionLatestCharge(subscriptionId: string) {
    // Newest paid invoice for THIS subscription. `invoices.list` returns
    // newest first, so limit:1 is the current period's invoice.
    const invoices = await stripe().invoices.list({
      subscription: subscriptionId,
      status: "paid",
      limit: 1,
    });
    const invoice = invoices.data[0];
    if (!invoice) return null;

    // Stripe's newer API versions moved the charge reference off the
    // flat `invoice.charge` field. The runtime payload still carries it
    // in most versions, so try that first and fall back to walking the
    // PaymentIntent. Same defensive shape as extractInvoiceSubscriptionId.
    const raw = invoice as unknown as {
      charge?: string | { id?: string };
      payment_intent?: string | { id?: string };
    };

    let chargeId: string | null =
      typeof raw.charge === "string" ? raw.charge : (raw.charge?.id ?? null);

    if (!chargeId) {
      const piId =
        typeof raw.payment_intent === "string"
          ? raw.payment_intent
          : (raw.payment_intent?.id ?? null);
      if (piId) {
        const pi = await stripe().paymentIntents.retrieve(piId);
        const latest = pi.latest_charge;
        chargeId = typeof latest === "string" ? latest : (latest?.id ?? null);
      }
    }

    if (!chargeId) return null;

    const charge = await stripe().charges.retrieve(chargeId);
    if (charge.status !== "succeeded") return null;
    if (charge.amount_refunded >= charge.amount) return null;
    return { chargeId: charge.id, amountCents: charge.amount };
  },

  async getChargeCustomerId(chargeId: string) {
    const charge = await stripe().charges.retrieve(chargeId);
    const c = charge.customer;
    return typeof c === "string" ? c : (c?.id ?? null);
  },

  async cancelSubscription(subscriptionId, when) {
    if (when === "now") {
      await stripe().subscriptions.cancel(subscriptionId);
    } else {
      await stripe().subscriptions.update(subscriptionId, {
        cancel_at_period_end: true,
      });
    }
  },

  async createPrice(input: CreatePriceInput) {
    const price = await stripe().prices.create({
      product: input.productId,
      currency: input.currency.toLowerCase(),
      unit_amount: input.amountCents,
      nickname: input.nickname,
      recurring: input.interval ? { interval: input.interval } : undefined,
    });
    return { providerPriceId: price.id };
  },

  async archivePrice(providerPriceId: string) {
    await stripe().prices.update(providerPriceId, { active: false });
  },

  async updateSubscriptionPrice(subscriptionId, newProviderPriceId) {
    const sub = await stripe().subscriptions.retrieve(subscriptionId);
    const itemId = sub.items.data[0]?.id;
    if (!itemId) {
      throw new Error(
        `Subscription ${subscriptionId} has no items — cannot update price`,
      );
    }
    await stripe().subscriptions.update(subscriptionId, {
      items: [{ id: itemId, price: newProviderPriceId }],
      proration_behavior: "none",
      billing_cycle_anchor: "unchanged",
    });
  },

  async ensureCustomer(email: string, name?: string) {
    // Search first — Stripe rate limits customer creation and we don't
    // want to spawn a duplicate customer per re-purchase.
    const existing = await stripe().customers.list({ email, limit: 1 });
    if (existing.data[0]) return { customerId: existing.data[0].id };

    const customer = await stripe().customers.create({ email, name });
    return { customerId: customer.id };
  },

  async createPortalSession(customerId, returnUrl) {
    const portal = await stripe().billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
    return { url: portal.url };
  },
};
