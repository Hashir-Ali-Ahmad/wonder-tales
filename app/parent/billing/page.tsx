import Link from "next/link";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import {
  Crown,
  Sparkles,
  CreditCard,
  Calendar,
  ArrowRight,
  Building2,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import PaymentEvent from "@/models/PaymentEvent";
import { getEntitlements } from "@/lib/entitlements";
import { getSystemSettings } from "@/lib/system-settings";
import ManageSubscriptionButton from "@/components/billing/ManageSubscriptionButton";
import Pagination from "@/components/ui/Pagination";

export const metadata: Metadata = {
  title: "Billing · Parent · WonderTales",
  robots: { index: false, follow: false },
};

/**
 * /parent/billing
 *
 * Central billing surface for the parent. Shows:
 *   • Current plan card (label, expiry, org name for lifetime, kid cap)
 *   • Primary action:
 *       - Free  → "See plans" → /pricing
 *       - Paid  → "Manage subscription" → Stripe Portal
 *       - Lifetime → "Adjust settings" via portal (limited scope)
 *   • Recent payments (last 10) from PaymentEvent — audit trail visible
 *
 * Server-rendered. Portal button + any interactivity live in client
 * islands. Auth is enforced by the /parent layout (redirects to signin).
 */
/** Payment rows per page. Small — this list lives under the plan card
 *  and shouldn't push the page into a long scroll. */
const PAYMENTS_PAGE_SIZE = 8;

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/auth/signin");
  if (session.user.role === "child") redirect("/child/dashboard");

  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  await dbConnect();
  const user = await User.findOne({ email: session.user.email }).select(
    "plan planStatus planExpiresAt planStartedAt stripeCustomerId lifetimeMaxKids lifetimeOrgName lifetimeOrgType storiesUsedThisMonth storiesUsageResetAt lastStoryGeneratedAt",
  );
  if (!user) redirect("/auth/signin");

  const settings = await getSystemSettings();
  const ent = getEntitlements(user, settings);
  const isFree = !ent.isActive;

  // Payment history, paginated. Was capped at 10 with no way to see
  // older rows — a long-running subscriber would silently lose their
  // earliest receipts.
  const paymentFilter = { provider: "stripe", userId: user._id };
  const [payments, totalPayments] = user.stripeCustomerId
    ? await Promise.all([
        PaymentEvent.find(paymentFilter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * PAYMENTS_PAGE_SIZE)
          .limit(PAYMENTS_PAGE_SIZE)
          .lean(),
        PaymentEvent.countDocuments(paymentFilter),
      ])
    : [[], 0];
  const totalPaymentPages = Math.max(
    1,
    Math.ceil(totalPayments / PAYMENTS_PAGE_SIZE),
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      <header>
        <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-2">
          <CreditCard size={12} />
          Plan &amp; billing
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
          Your subscription
        </h1>
        <p className="mt-1 text-sm font-bold text-white/70">
          Manage your plan, update payment details, and view past charges.
        </p>
      </header>

      {/* CURRENT PLAN CARD */}
      <PlanCard user={user} isFree={isFree} planLabel={planLabel(ent.plan)} entitlements={ent} />

      {/* RECENT PAYMENTS */}
      <section>
        <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2 mb-3">
          <Calendar size={16} className="text-[#FFD93D]" />
          Recent payments
        </h2>
        {payments.length === 0 ? (
          <div className="wt-card p-6 sm:p-8 text-center">
            <p className="text-sm font-bold text-white/75">
              No payment history yet.
            </p>
            <p className="mt-1 text-xs font-bold text-white/50">
              Charges and refunds will appear here after your first purchase.
            </p>
          </div>
        ) : (
          <div className="wt-card overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5">Date</th>
                  <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5">Type</th>
                  <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={String(p._id)} className="border-b border-white/5 last:border-0">
                    <td className="px-4 py-3 text-xs font-bold text-white/85 whitespace-nowrap">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-white/75">
                      {formatEventType(p.type)}
                    </td>
                    <td className="px-4 py-3 text-xs font-black text-white text-right tabular-nums whitespace-nowrap">
                      {formatAmount(p.amountCents, p.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPayments > 0 ? (
          <Pagination
            page={page}
            totalPages={totalPaymentPages}
            total={totalPayments}
            pageSize={PAYMENTS_PAGE_SIZE}
            itemLabel="payments"
            className="mt-3"
          />
        ) : null}
      </section>
    </div>
  );
}


/* --------------------------- Plan card --------------------------- */

interface PlanCardProps {
  user: {
    planStartedAt?: Date | null;
    planExpiresAt?: Date | null;
    lifetimeOrgName?: string | null;
    lifetimeOrgType?: string | null;
  };
  isFree: boolean;
  planLabel: string;
  entitlements: ReturnType<typeof getEntitlements>;
}

function PlanCard({ user, isFree, planLabel, entitlements }: PlanCardProps) {
  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl p-6 sm:p-8"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #4A3D6A 0%, #4D455D 55%, #3D3548 100%)",
      }}
    >
      <div
        className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#FFD93D]/25 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#7C3AED]/25 blur-3xl pointer-events-none"
        aria-hidden
      />

      <div className="relative flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
        <div className="min-w-0 flex-1">
          <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD93D]" aria-hidden />
            Current plan
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight flex items-center gap-2 flex-wrap">
            {entitlements.isLifetime ? (
              <Crown size={22} className="text-[#FFD93D]" />
            ) : (
              <Sparkles size={20} className="text-[#FFD93D]" />
            )}
            {planLabel}
          </h2>

          {/* Meta row */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/85 text-[11px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
              <Users size={11} />
              Up to {entitlements.maxChildren} {entitlements.maxChildren === 1 ? "kid" : "kids"}
            </span>
            {entitlements.storiesRemaining === "unlimited" ? (
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-400/25 text-emerald-200 text-[11px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                Unlimited stories
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/25 text-amber-200 text-[11px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                {entitlements.storiesRemaining}/5 stories left
              </span>
            )}
            {entitlements.isLifetime && user.lifetimeOrgName ? (
              <span className="inline-flex items-center gap-1.5 bg-[#FFD93D]/15 border border-[#FFD93D]/30 text-[#FFF7D6] text-[11px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                <Building2 size={11} />
                {user.lifetimeOrgName}
              </span>
            ) : null}
          </div>

          {/* Expiry / start dates */}
          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
            {user.planStartedAt ? (
              <div>
                <dt className="text-[10px] font-black uppercase tracking-widest text-white/50">Started</dt>
                <dd className="text-sm font-bold text-white/90">{formatDate(user.planStartedAt)}</dd>
              </div>
            ) : null}
            {user.planExpiresAt ? (
              <div>
                <dt className="text-[10px] font-black uppercase tracking-widest text-white/50">
                  {entitlements.plan === "pro-canceled" ? "Access ends" : "Renews"}
                </dt>
                <dd className="text-sm font-bold text-white/90">{formatDate(user.planExpiresAt)}</dd>
              </div>
            ) : entitlements.isLifetime ? (
              <div>
                <dt className="text-[10px] font-black uppercase tracking-widest text-white/50">Expires</dt>
                <dd className="text-sm font-bold text-emerald-300">Never — Lifetime access</dd>
              </div>
            ) : null}
          </dl>
        </div>

        {/* Primary action */}
        <div className="shrink-0 flex flex-col gap-2">
          {isFree ? (
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-5 py-2.5 rounded-2xl font-black text-sm shadow-md hover:-translate-y-0.5 active:scale-95 transition-all whitespace-nowrap"
            >
              See plans <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <ManageSubscriptionButton />
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white hover:bg-white/20 px-5 py-2.5 rounded-2xl font-black text-sm active:scale-95 transition-all whitespace-nowrap"
              >
                Change plan
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/* --------------------------- Formatting --------------------------- */

function planLabel(plan: string): string {
  switch (plan) {
    case "free": return "Free";
    case "pro-monthly": return "Pro — Monthly";
    case "pro-onetime": return "Pro — One Month";
    case "pro-canceled": return "Pro — Canceling";
    case "lifetime": return "Lifetime (Institutional)";
    default: return plan;
  }
}

function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatEventType(type: string): string {
  return type
    .replace(/^stripe\./, "")
    .replace(/\./g, " · ")
    .replace(/_/g, " ");
}

function formatAmount(cents?: number, currency?: string): string {
  if (cents == null) return "—";
  const symbol = currency === "PKR" ? "₨" : currency === "USD" ? "$" : (currency ?? "$");
  return `${symbol}${(cents / 100).toFixed(2)}`;
}
