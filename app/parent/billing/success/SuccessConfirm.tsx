"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Sparkles, Clock, ArrowRight } from "lucide-react";

/**
 * SuccessConfirm — client-side polling loop that turns the "you paid"
 * moment into a confirmed "your account is upgraded" celebration.
 *
 * Flow:
 *   1. Mount → show "Confirming your payment…" state
 *   2. Poll GET /api/me/plan every 1s
 *   3. When plan flips from `free` → paid → celebrate, then route to
 *      /parent/dashboard after 2s
 *   4. If 15s pass without a flip: show a friendly "webhook delayed"
 *      state with a manual refresh option
 *
 * The webhook is the source of truth. This is only UX polish — the
 * user IS upgraded the moment Stripe fires checkout.session.completed;
 * we're just waiting for that round-trip to complete.
 */

type Phase = "confirming" | "upgraded" | "delayed";

interface PlanResponse {
  plan: "free" | "pro-monthly" | "pro-onetime" | "pro-canceled" | "lifetime";
  planStatus: string;
  planExpiresAt: string | null;
}

const POLL_INTERVAL_MS = 1000;
const POLL_TIMEOUT_MS = 15_000;

export default function SuccessConfirm() {
  const router = useRouter();
  const params = useSearchParams();
  const sessionId = params?.get("session_id") ?? null;

  const [phase, setPhase] = useState<Phase>("confirming");
  const [planSlug, setPlanSlug] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const deadlineRef = useRef<number>(Date.now() + POLL_TIMEOUT_MS);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      if (cancelled) return;

      try {
        const res = await fetch("/api/me/plan", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as PlanResponse;
          if (data.plan !== "free") {
            setPlanSlug(data.plan);
            setPhase("upgraded");
            // Route away after a short celebration
            window.setTimeout(() => {
              if (!cancelled) router.push("/parent/dashboard");
            }, 2200);
            return;
          }
        }
      } catch {
        // Network error — just try again next tick
      }

      if (Date.now() >= deadlineRef.current) {
        setPhase("delayed");
        return;
      }
      timerRef.current = window.setTimeout(poll, POLL_INTERVAL_MS);
    }

    // Start immediately (don't wait for the first tick)
    poll();

    return () => {
      cancelled = true;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [router]);

  if (phase === "upgraded") {
    return (
      <div className="wt-card p-6 sm:p-10 max-w-lg text-center relative overflow-hidden">
        <div
          className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-emerald-400/30 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div className="relative">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
            You&apos;re on {planLabel(planSlug)}!
          </h1>
          <p className="mt-3 text-sm sm:text-base font-bold text-white/80">
            All Pro features are unlocked. Taking you to the dashboard…
          </p>
          <div className="mt-6 h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-400 animate-[wtProgress_2200ms_linear_forwards]" />
          </div>
          <style jsx>{`
            @keyframes wtProgress {
              from { width: 0%; }
              to { width: 100%; }
            }
          `}</style>
        </div>
      </div>
    );
  }

  if (phase === "delayed") {
    return (
      <div className="wt-card p-6 sm:p-10 max-w-lg text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/30 flex items-center justify-center mb-4">
          <Clock size={28} />
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
          Payment received.
        </h1>
        <p className="mt-3 text-sm sm:text-base font-bold text-white/80">
          Your account is being upgraded — this usually takes under a minute.
          If it&apos;s still not active, refresh below or come back in a moment.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-4 py-2 rounded-xl font-black text-sm active:scale-95 transition-all"
          >
            Refresh now
          </button>
          <Link
            href="/parent/dashboard"
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white hover:bg-white/20 px-4 py-2 rounded-xl font-black text-sm active:scale-95 transition-all"
          >
            Back to dashboard <ArrowRight size={13} />
          </Link>
        </div>
        {sessionId ? (
          <p className="mt-6 text-[10px] font-mono text-white/40 truncate">
            Ref: {sessionId}
          </p>
        ) : null}
      </div>
    );
  }

  // phase === "confirming"
  return (
    <div className="wt-card p-6 sm:p-10 max-w-lg text-center">
      <div className="mx-auto w-16 h-16 rounded-2xl bg-[#FFD93D]/20 text-[#FFD93D] border border-[#FFD93D]/30 flex items-center justify-center mb-4">
        <Sparkles size={28} className="animate-pulse" />
      </div>
      <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
        Confirming your payment…
      </h1>
      <p className="mt-3 text-sm sm:text-base font-bold text-white/75">
        Stripe just processed your card. Give us a moment while we activate
        your Pro features.
      </p>
    </div>
  );
}

function planLabel(slug: string | null): string {
  switch (slug) {
    case "pro-monthly":  return "Pro (Monthly)";
    case "pro-onetime":  return "Pro (One Month)";
    case "lifetime":     return "Lifetime";
    default:             return "Pro";
  }
}
