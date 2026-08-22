import type { Metadata } from "next";
import Link from "next/link";
import { XCircle, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Checkout canceled · WonderTales",
  robots: { index: false, follow: false },
};

/**
 * /parent/billing/cancel
 *
 * The user backed out of the Stripe Checkout flow (or the session
 * timed out). Reassure them nothing was charged, offer the two most
 * likely next steps.
 *
 * No client JS needed here — pure static server-component page.
 */
export default function BillingCancelPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-8">
      <div className="wt-card p-6 sm:p-10 max-w-lg text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-white/10 text-white/70 border border-white/15 flex items-center justify-center mb-4">
          <XCircle size={28} />
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
          Checkout canceled
        </h1>
        <p className="mt-3 text-sm sm:text-base font-bold text-white/80">
          No worries — you weren&apos;t charged. Your account is still on the
          Free plan.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/parent/dashboard"
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white hover:bg-white/20 px-4 py-2 rounded-xl font-black text-sm active:scale-95 transition-all"
          >
            Back to dashboard
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-4 py-2 rounded-xl font-black text-sm active:scale-95 transition-all"
          >
            See plans again <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
