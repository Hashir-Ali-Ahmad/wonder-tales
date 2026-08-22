import { Users, TrendingUp, Search, DollarSign, ChevronLeft, ChevronRight } from "lucide-react";
import SearchField from "@/components/ui/SearchField";
import Pagination from "@/components/ui/Pagination";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Child from "@/models/Child";
import PaymentEvent from "@/models/PaymentEvent";
import CustomerRow, { type CustomerRowData } from "@/components/admin/CustomerRow";
import { getSystemSettings } from "@/lib/system-settings";

export const dynamic = "force-dynamic";

/**
 * /admin/billing/customers
 *
 * Paying-user table for the admin billing surface. Shows every User
 * whose plan != "free" (including canceled + expired since they were
 * paid at some point).
 *
 * Filters:
 *   • ?plan=  pro-monthly | pro-onetime | pro-canceled | lifetime | (all)
 *   • ?q=     matches email + name (case-insensitive)
 *
 * LTV: aggregated on the fly from PaymentEvent.amountCents for that
 * user. Simple sum — refunds are stored as separate rows, so a full
 * refund makes the row LTV lower by the refunded amount (as expected).
 */

interface SearchParams {
  plan?: string;
  q?: string;
  page?: string;
}

/** Rows per page. Offset pagination (not cursor) because admins filter
 *  by plan and jump around; the paying-user set is bounded. */
const PAGE_SIZE = 25;

const PLAN_OPTIONS = [
  { value: "pro-monthly", label: "Pro Monthly" },
  { value: "pro-onetime", label: "Pro One-Time" },
  { value: "pro-canceled", label: "Pro Canceling" },
  { value: "lifetime", label: "Lifetime" },
];

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const planFilter = params.plan ?? "";
  const query = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);

  await dbConnect();

  // Base filter: any non-free user.
  const filter: Record<string, unknown> = { plan: { $ne: "free" } };
  if (planFilter && PLAN_OPTIONS.some((p) => p.value === planFilter)) {
    filter.plan = planFilter;
  }
  if (query) {
    const rx = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ email: rx }, { name: rx }, { lifetimeOrgName: rx }];
  }

  const [users, totalMatching] = await Promise.all([
    User.find(filter)
      .select(
        "_id email name plan planStatus planStartedAt planExpiresAt stripeCustomerId stripeSubscriptionId lifetimeMaxKids lifetimeOrgName lifetimeOrgType openDisputeCount lastDisputeAt createdAt",
      )
      .sort({ planStartedAt: -1, createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    User.countDocuments(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalMatching / PAGE_SIZE));

  // ---- Enrich with LTV + current kid count in parallel ----
  const userIds = users.map((u) => u._id);

  const [ltvRows, kidCounts, tally] = await Promise.all([
    PaymentEvent.aggregate<{ _id: unknown; ltv: number }>([
      {
        $match: {
          userId: { $in: userIds },
          type: { $in: ["checkout.session.completed", "invoice.paid", "invoice.payment_succeeded"] },
        },
      },
      { $group: { _id: "$userId", ltv: { $sum: { $ifNull: ["$amountCents", 0] } } } },
    ]),
    Child.aggregate<{ _id: unknown; count: number }>([
      { $match: { parentId: { $in: userIds } } },
      { $group: { _id: "$parentId", count: { $sum: 1 } } },
    ]),
    User.aggregate<{ _id: string; count: number }>([
      { $match: { plan: { $ne: "free" } } },
      { $group: { _id: "$plan", count: { $sum: 1 } } },
    ]),
  ]);

  const ltvMap = new Map<string, number>();
  for (const r of ltvRows) ltvMap.set(String(r._id), r.ltv);
  const kidMap = new Map<string, number>();
  for (const r of kidCounts) kidMap.set(String(r._id), r.count);
  const planCounts = new Map<string, number>();
  for (const r of tally) planCounts.set(r._id, r.count);
  const totalPaying = users.length;

  // Kid-cap bounds, so the adjust form can't offer a value the API rejects.
  const settings = await getSystemSettings();

  const rows: CustomerRowData[] = users.map((u) => ({
    id: String(u._id),
    email: u.email,
    name: u.name ?? null,
    plan: u.plan,
    planStatus: u.planStatus,
    planStartedAt: u.planStartedAt?.toISOString() ?? null,
    planExpiresAt: u.planExpiresAt?.toISOString() ?? null,
    stripeCustomerId: u.stripeCustomerId ?? null,
    stripeSubscriptionId: u.stripeSubscriptionId ?? null,
    lifetimeMaxKids: u.lifetimeMaxKids ?? null,
    lifetimeOrgName: u.lifetimeOrgName ?? null,
    lifetimeOrgType: u.lifetimeOrgType ?? null,
    openDisputeCount: u.openDisputeCount ?? 0,
    kidCount: kidMap.get(String(u._id)) ?? 0,
    ltvCents: ltvMap.get(String(u._id)) ?? 0,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 min-w-0 pb-10">
      <header>
        <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1">
          <Users size={12} />
          Paying customers
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
          Customer management
        </h1>
        <p className="mt-1 text-sm font-bold text-white/70">
          Refund, cancel, extend, or adjust caps for every paid account.
        </p>
      </header>

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <SummaryTile
          label="Paying total"
          value={String(totalPaying)}
          icon={<Users size={13} />}
          tone="amber"
        />
        {PLAN_OPTIONS.map((p) => (
          <SummaryTile
            key={p.value}
            label={p.label}
            value={String(planCounts.get(p.value) ?? 0)}
            icon={<TrendingUp size={13} />}
            tone="muted"
          />
        ))}
      </div>

      {/* Filter chips + search */}
      <PlanFilterBar activePlan={planFilter} query={query} />

      {rows.length === 0 ? (
        <div className="wt-card p-8 text-center">
          <p className="text-sm font-bold text-white/75">No matching customers.</p>
          <p className="mt-1 text-xs font-bold text-white/50">
            {query || planFilter
              ? "Try clearing the filter above."
              : "Once someone purchases, they'll appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {rows.map((row) => (
            <CustomerRow
              key={row.id}
              row={row}
              minKids={settings.lifetimeMinKids}
              maxKids={settings.lifetimeMaxKids}
            />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        total={totalMatching}
        pageSize={PAGE_SIZE}
        itemLabel="paying customers"
      />
    </div>
  );
}


/* --------------------------- Summary tile --------------------------- */

function SummaryTile({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone: "amber" | "muted";
}) {
  const ring =
    tone === "amber"
      ? "border-[#FFD93D]/25 bg-[#FFD93D]/10"
      : "border-white/10 bg-white/5";
  return (
    <div className={`rounded-2xl border ${ring} px-3 py-2.5`}>
      <p className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/60">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 text-lg font-black text-white tabular-nums">{value}</p>
    </div>
  );
}

/* --------------------------- Plan filter bar --------------------------- */

function PlanFilterBar({
  activePlan,
  query,
}: {
  activePlan: string;
  query: string;
}) {
  const makeHref = (plan: string | null) => {
    const p = new URLSearchParams();
    if (plan) p.set("plan", plan);
    if (query) p.set("q", query);
    const qs = p.toString();
    return qs ? `?${qs}` : "";
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Plan filter">
        <Chip href={makeHref(null)} active={!activePlan} label="All plans" />
        {PLAN_OPTIONS.map((p) => (
          <Chip key={p.value} href={makeHref(p.value)} active={activePlan === p.value} label={p.label} />
        ))}
      </div>
      <form action="/admin/billing/customers" method="get" className="ml-auto">
        {activePlan ? <input type="hidden" name="plan" value={activePlan} /> : null}
        <SearchField size="sm" defaultValue={query} placeholder="Search email, name, org…" label="Search customers" />
      </form>
    </div>
  );
}

function Chip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <a
      href={`/admin/billing/customers${href}`}
      role="tab"
      aria-selected={active}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
        active
          ? "bg-[#FFD93D] text-[#2D2740] shadow-sm"
          : "bg-white/10 border border-white/20 text-white/90 hover:bg-white/20 hover:border-white/30"
      }`}
    >
      <DollarSign size={11} />
      {label}
    </a>
  );
}
