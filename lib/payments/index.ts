/**
 * Payment-provider factory. Higher-level code imports from here so
 * swapping providers is a one-place change.
 *
 *   import { getPaymentProvider } from "@/lib/payments";
 *   const provider = getPaymentProvider();
 *   await provider.createCheckoutSession({ … });
 *
 * Today: Stripe only. Wiring for SafePay lands when we add that
 * implementation — the interface (see ./provider.ts) already models
 * both.
 */

import { hasStripe } from "@/lib/env";
import { stripeProvider } from "./stripe";
import type { Currency, PaymentProvider } from "./provider";

/**
 * Pick the provider for a given currency. When SafePay lands, PKR
 * routes to safepayProvider and USD stays on Stripe. Right now
 * everything is Stripe.
 */
export function getPaymentProvider(currency: Currency = "USD"): PaymentProvider {
  // Currency argument reserved for the multi-provider expansion:
  //   if (currency === "PKR" && hasSafepay()) return safepayProvider;
  // For now the compiler-referenced argument prevents lint noise.
  void currency;
  return stripeProvider;
}

export { hasStripe };
export type { PaymentProvider } from "./provider";
export type { Currency, CheckoutInput, CheckoutSession, RefundInput, RefundResult, PlanSku } from "./provider";
