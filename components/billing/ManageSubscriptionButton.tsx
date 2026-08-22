"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2 } from "lucide-react";

/**
 * ManageSubscriptionButton — client-side handler that hits
 * /api/stripe/portal, opens the Stripe-hosted Portal in the same tab
 * (Stripe won't render in an iframe due to X-Frame-Options DENY, and
 * they specifically want same-tab so the user comes back via
 * `return_url` afterwards).
 *
 * States:
 *   • idle  — the button shows the label + external-link icon
 *   • loading — the button shows a spinner + is disabled
 *   • error — shows an inline error message + returns to idle
 *
 * If the API returns `code: "no_customer"` (user has never paid),
 * we redirect them to `redirectTo` (usually /pricing) instead of
 * showing the error — that's the friendlier UX for the "clicked
 * Manage but never subscribed" edge case.
 */

interface Props {
  className?: string;
  label?: string;
}

export default function ManageSubscriptionButton({
  className,
  label = "Manage subscription",
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
        code?: string;
        redirectTo?: string;
      };

      if (!res.ok) {
        if (data.code === "no_customer" && data.redirectTo) {
          router.push(data.redirectTo);
          return;
        }
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      if (data.url) {
        // Same-tab redirect — Stripe Portal comes back via return_url.
        window.location.href = data.url;
      } else {
        setError("Portal is unavailable right now.");
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={
          className ??
          "inline-flex items-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-5 py-2.5 rounded-2xl font-black text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        }
      >
        {loading ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            Opening…
          </>
        ) : (
          <>
            {label}
            <ExternalLink size={14} />
          </>
        )}
      </button>
      {error ? (
        <p className="mt-2 text-xs font-bold text-[#F87171]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
