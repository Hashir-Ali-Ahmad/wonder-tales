import { Suspense } from "react";
import type { Metadata } from "next";
import SuccessConfirm from "./SuccessConfirm";

export const metadata: Metadata = {
  title: "Payment received · WonderTales",
  robots: { index: false, follow: false },
};

/**
 * /parent/billing/success
 *
 * Landing page after a successful Stripe Checkout redirect. The
 * heavy-lifting (polling /api/me/plan until the webhook has landed +
 * showing celebration) lives in the client island SuccessConfirm so
 * this file itself is trivially cacheable/prerenderable and the
 * useSearchParams() Suspense boundary is honored.
 */
export default function BillingSuccessPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
      <Suspense fallback={<Fallback />}>
        <SuccessConfirm />
      </Suspense>
    </div>
  );
}

function Fallback() {
  return (
    <div className="wt-card p-8 max-w-lg text-center">
      <p className="text-white/80 font-bold">Loading…</p>
    </div>
  );
}
