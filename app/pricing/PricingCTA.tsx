"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";

/**
 * PricingCTA — auth-aware "Choose plan" button.
 *
 *   • If the user is NOT signed in → route to /auth/signin?callbackUrl=/pricing
 *   • If signed in AND sku === "free" → route to /parent/dashboard
 *   • If signed in AND sku is a Pro sku → POST /api/stripe/checkout,
 *     redirect to the returned Stripe URL
 *
 * Auth state is inferred via a quick /api/me/plan GET; on 401 we know
 * to send them to signin. Keeps the button useful for both logged-out
 * marketing visitors and logged-in users comparing plans.
 */

interface Props {
  sku: "free" | "pro-monthly-usd" | "pro-monthly-pkr" | "pro-onetime-usd" | "pro-onetime-pkr";
  fallbackHref: string;
  fallbackLabel: string;
  buttonClass?: string;
}

export default function PricingCTA({ sku, fallbackHref, fallbackLabel, buttonClass }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleClick() {
    setErr(null);
    setLoading(true);
    try {
      const meRes = await fetch("/api/me/plan", { cache: "no-store" });
      if (meRes.status === 401) {
        router.push("/auth/signin?callbackUrl=/pricing");
        return;
      }

      if (sku === "free") {
        router.push("/parent/dashboard");
        return;
      }

      const checkoutRes = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku }),
      });
      const data = (await checkoutRes.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };
      if (!checkoutRes.ok) {
        setErr(data.error ?? "Couldn't start checkout — please try again.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      } else {
        router.push(fallbackHref);
      }
    } catch {
      router.push(fallbackHref);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
          buttonClass ?? "bg-[#3D3548] text-[#FFD93D] hover:bg-[#2D2740]"
        }`}
      >
        {loading ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            Loading…
          </>
        ) : (
          <>
            {fallbackLabel}
            <ArrowRight size={14} />
          </>
        )}
      </button>
      {err ? (
        <p className="text-[11px] font-bold text-[#E96479] text-center" role="alert">
          {err}
        </p>
      ) : null}
    </div>
  );
}
