"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Crown, Sparkles, Users, ArrowRight, AlertTriangle } from "lucide-react";

/**
 * PlanCoverageBanner — answers the question "are my kids on Pro?"
 *
 * The plan lives on the PARENT account, not per-kid: the moment the
 * parent upgrades, every child profile is unlocked at once (entitlement
 * resolution walks child.parentId → User.plan). Nothing in the UI said
 * so, which made people think each kid needed upgrading separately.
 *
 * Renders on /parent/children above the kid grid:
 *   • Paid  → "All 3 kids are on Lifetime · 3 of 10 profiles used"
 *   • Free  → "Free plan · 1 of 1 profile used" + upgrade CTA
 *   • At cap → amber warning + upgrade CTA
 *
 * Reads the existing /api/me/plan endpoint (no new API needed). Renders
 * nothing until loaded so there's no layout flash.
 */

interface PlanResponse {
  plan: "free" | "pro-monthly" | "pro-onetime" | "pro-canceled" | "lifetime";
  planExpiresAt: string | null;
  entitlements: {
    maxChildren: number;
    storiesRemaining: number | "unlimited";
    isActive: boolean;
    isLifetime: boolean;
  };
}

export default function PlanCoverageBanner({ kidCount }: { kidCount: number }) {
  const [data, setData] = useState<PlanResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/me/plan", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) setData(d as PlanResponse);
      })
      .catch(() => {
        /* silent — banner is supplementary, never blocks the page */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) return null;

  const { plan, entitlements: ent } = data;
  const max = ent.maxChildren;
  const atCap = kidCount >= max;
  const paid = ent.isActive;

  const planLabel =
    plan === "lifetime"
      ? "Lifetime"
      : plan === "pro-canceled"
        ? "Pro (ending soon)"
        : plan === "free"
          ? "Free"
          : "Pro";

  // ---- Paid + room to spare: quiet confirmation ----
  if (paid && !atCap) {
    return (
      <Shell tone="paid">
        <span className="inline-flex items-center gap-1.5 shrink-0">
          {ent.isLifetime ? (
            <Crown size={14} className="text-[#FFD93D]" />
          ) : (
            <Sparkles size={14} className="text-[#FFD93D]" />
          )}
          <strong className="text-white">
            {kidCount === 1 ? "Your kid is" : `All ${kidCount} kids are`} on {planLabel}
          </strong>
        </span>
        <span className="text-white/70">
          {kidCount} of {max} profiles used · unlimited stories · all modules unlocked
        </span>
      </Shell>
    );
  }

  // ---- Paid but at the cap: informational, no upsell (they already pay) ----
  if (paid && atCap) {
    return (
      <Shell tone="warn">
        <span className="inline-flex items-center gap-1.5 shrink-0">
          <Users size={14} className="text-amber-300" />
          <strong className="text-white">
            All {max} profiles used on {planLabel}
          </strong>
        </span>
        <span className="text-white/70">
          {ent.isLifetime
            ? "Need more? Contact us to raise your institution's cap."
            : "Remove a profile to add a different kid."}
        </span>
      </Shell>
    );
  }

  // ---- Free at the cap: the real upgrade moment ----
  if (atCap) {
    return (
      <Shell tone="warn" cta>
        <span className="inline-flex items-center gap-1.5 shrink-0">
          <AlertTriangle size={14} className="text-amber-300" />
          <strong className="text-white">
            You&apos;ve used your {max === 1 ? "only" : `${max}`} free profile
            {max === 1 ? "" : "s"}
          </strong>
        </span>
        <span className="text-white/70">
          Pro covers up to 5 kids — every profile unlocks all modules and
          unlimited stories.
        </span>
      </Shell>
    );
  }

  // ---- Free with room: gentle context ----
  return (
    <Shell tone="free" cta>
      <span className="inline-flex items-center gap-1.5 shrink-0">
        <Sparkles size={14} className="text-white/60" />
        <strong className="text-white">Free plan</strong>
      </span>
      <span className="text-white/70">
        {kidCount} of {max} profile{max === 1 ? "" : "s"} used. Upgrade to add
        up to 5 kids — all covered automatically.
      </span>
    </Shell>
  );
}

/* --------------------------- Shell --------------------------- */

function Shell({
  tone,
  cta,
  children,
}: {
  tone: "paid" | "free" | "warn";
  cta?: boolean;
  children: React.ReactNode;
}) {
  const ring =
    tone === "paid"
      ? "border-[#FFD93D]/25 bg-[#FFD93D]/8"
      : tone === "warn"
        ? "border-amber-400/25 bg-amber-500/10"
        : "border-white/12 bg-white/5";

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border px-3.5 py-2.5 text-xs font-bold ${ring}`}
      role="status"
    >
      {children}
      {cta ? (
        <Link
          href="/parent/billing"
          className="ml-auto inline-flex items-center gap-1 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-3 py-1.5 rounded-xl font-black text-[11px] active:scale-95 transition-all whitespace-nowrap"
        >
          See plans <ArrowRight size={12} />
        </Link>
      ) : null}
    </div>
  );
}
