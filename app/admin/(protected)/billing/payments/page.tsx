import { Receipt, DollarSign, RotateCcw, Sparkles, Search, Download, RefreshCw } from "lucide-react";
import SearchField from "@/components/ui/SearchField";
import Pagination from "@/components/ui/Pagination";
import dbConnect from "@/lib/mongoose";
import PaymentEvent from "@/models/PaymentEvent";
import User from "@/models/User";
import PaymentsReconcileButton from "@/components/admin/PaymentsReconcileButton";

export const dynamic = "force-dynamic";

/**
 * /admin/billing/payments
 *
 * Timeline of every PaymentEvent row — every webhook the platform
 * received + every admin action. This is the audit-log surface.
 *
 * Filters (URL-synced for shareable deep links):
 *   ?type=      "webhook" | "admin" | "refund" | (all)
 *   ?range=     today | 7d | 30d | 90d | all (default 30d)
 *   ?q=         matches user email + org name
 *   ?after=     ISO cursor for pagination (older-than)
 *
 * Two actions at top of the page:
 *   • Export CSV — dumps current filter to a downloadable CSV
 *   • Reconcile with Stripe — lists any Stripe events missing from DB
 */

interface SearchParams {
  type?: string;
  range?: string;
  q?: string;
  page?: string;
}

const RANGES: Record<string, number | null> = {
  today: 24,
  "7d": 7 * 24,
  "30d": 30 * 24,
  "90d": 90 * 24,
  all: null,
};

const PAGE_SIZE = 50;

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const typeFilter = params.type ?? "all";
  const rangeKey = params.range && params.range in RANGES ? params.range : "30d";
  const query = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);

  await dbConnect();

  // ---- Build the Mongo filter ----
  const filter: Record<string, unknown> = {};
  const rangeHours = RANGES[rangeKey];
  if (rangeHours) {
    filter.createdAt = {
      $gte: new Date(Date.now() - rangeHours * 60 * 60 * 1000),
    };
  }
  if (typeFilter === "webhook") filter.provider = "stripe";
  if (typeFilter === "admin") filter.provider = "admin";
  if (typeFilter === "refund") filter.type = { $in: ["charge.refunded", "admin.refund"] };

  // For search, we need the user ids matching the email/org text —
  // then filter by userId in PaymentEvent (which is indexed).
  if (query) {
    const rx = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matches = await User.find({
      $or: [{ email: rx }, { name: rx }, { lifetimeOrgName: rx }],
    })
      .select("_id")
      .limit(200)
      .lean();
    filter.userId = { $in: matches.map((m) => m._id) };
    if (matches.length === 0) {
      // Force empty result — search matched no users
      filter.userId = { $in: [] };
    }
  }

  // Offset, not cursor. Cursor paging can't report a total page count,
  // so the shared `n / total` pager (and any "jump to page") is
  // impossible with it. The audit log is bounded and filtered, so the
  // skip cost is irrelevant here.
  const [events, tally, totalMatching] = await Promise.all([
    PaymentEvent.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    PaymentEvent.aggregate<{ _id: string; sum: number; count: number }>([
      { $match: rangeHours ? { createdAt: { $gte: new Date(Date.now() - rangeHours * 60 * 60 * 1000) } } : {} },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$type", "charge.refunded"] },
              "refund",
              { $cond: [{ $eq: ["$provider", "admin"] }, "admin", "webhook"] },
            ],
          },
          sum: { $sum: { $ifNull: ["$amountCents", 0] } },
          count: { $sum: 1 },
        },
      },
    ]),
    PaymentEvent.countDocuments(filter),
  ]);

  const rows = events;
  const totalPages = Math.max(1, Math.ceil(totalMatching / PAGE_SIZE));

  const totals = {
    webhook: tally.find((t) => t._id === "webhook") ?? { sum: 0, count: 0 },
    admin: tally.find((t) => t._id === "admin") ?? { sum: 0, count: 0 },
    refund: tally.find((t) => t._id === "refund") ?? { sum: 0, count: 0 },
  };

  // ---- Batch-load user names for display ----
  const userIds = Array.from(new Set(rows.map((r) => r.userId).filter(Boolean)));
  const users = userIds.length
    ? await User.find({ _id: { $in: userIds } }).select("email name lifetimeOrgName").lean()
    : [];
  const userMap = new Map(users.map((u) => [String(u._id), u]));

  const exportUrl = buildExportUrl({ type: typeFilter, range: rangeKey, q: query });

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 min-w-0 pb-10">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1">
            <Receipt size={12} />
            Payments timeline
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
            All payments &amp; admin actions
          </h1>
          <p className="mt-1 text-sm font-bold text-white/70">
            Every webhook, refund, and admin decision — the platform&apos;s audit log.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white hover:bg-white/20 px-3.5 py-2 rounded-xl font-black text-xs active:scale-95 transition-all whitespace-nowrap"
          >
            <Download size={13} />
            Export CSV
          </a>
          <PaymentsReconcileButton />
        </div>
      </header>

      {/* Summary tiles */}
      <div className="grid grid-cols-3 gap-2.5">
        <SummaryTile label={`Charges (${rangeKey})`} count={totals.webhook.count} amount={totals.webhook.sum} tone="emerald" icon={<DollarSign size={13} />} />
        <SummaryTile label="Refunds" count={totals.refund.count} amount={totals.refund.sum} tone="rose" icon={<RotateCcw size={13} />} />
        <SummaryTile label="Admin actions" count={totals.admin.count} amount={null} tone="amber" icon={<Sparkles size={13} />} />
      </div>

      {/* Filters */}
      <FilterBar activeType={typeFilter} activeRange={rangeKey} query={query} />

      {/* Timeline */}
      {rows.length === 0 ? (
        <div className="wt-card p-8 text-center">
          <p className="text-sm font-bold text-white/75">No events in this window.</p>
          <p className="mt-1 text-xs font-bold text-white/50">
            Try widening the date range or clearing the search.
          </p>
        </div>
      ) : (
        <div className="wt-card overflow-hidden">
          <table className="w-full text-left">
            <thead className="border-b border-white/10">
              <tr>
                <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5">Date</th>
                <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5">Source</th>
                <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5">Event</th>
                <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5">User</th>
                <th className="text-[10px] font-black uppercase tracking-widest text-white/55 px-4 py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const u = r.userId ? userMap.get(String(r.userId)) : null;
                return (
                  <tr key={String(r._id)} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                    <td className="px-4 py-3 text-[11px] font-bold text-white/85 whitespace-nowrap tabular-nums">
                      {formatDateTime(r.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-[11px] font-bold whitespace-nowrap">
                      <SourceBadge provider={r.provider} />
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-white/85 whitespace-nowrap">
                      <span className="font-mono">{r.type}</span>
                      {r.note ? <span className="block text-[10px] font-normal text-white/55 mt-0.5 truncate max-w-xs">{r.note}</span> : null}
                    </td>
                    <td className="px-4 py-3 text-[11px] font-bold text-white/85 truncate max-w-[16ch]">
                      {u ? (u.lifetimeOrgName || u.name || u.email) : <span className="text-white/40">—</span>}
                    </td>
                    <td className="px-4 py-3 text-xs font-black text-white text-right tabular-nums whitespace-nowrap">
                      {r.amountCents != null ? formatAmount(r.amountCents, r.currency) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        total={totalMatching}
        pageSize={PAGE_SIZE}
        itemLabel="events"
      />
    </div>
  );
}

/* --------------------------- Sub-components --------------------------- */

function SummaryTile({
  label,
  count,
  amount,
  tone,
  icon,
}: {
  label: string;
  count: number;
  amount: number | null;
  tone: "emerald" | "rose" | "amber";
  icon: React.ReactNode;
}) {
  const ring =
    tone === "emerald"
      ? "border-emerald-400/25 bg-emerald-500/10"
      : tone === "rose"
        ? "border-[#E96479]/25 bg-[#E96479]/10"
        : "border-[#FFD93D]/25 bg-[#FFD93D]/10";
  return (
    <div className={`rounded-2xl border ${ring} px-3 py-2.5`}>
      <p className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/60">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 text-lg font-black text-white tabular-nums">
        {count}
        {amount != null ? (
          <span className="text-xs font-bold text-white/60 ml-2">
            ${(amount / 100).toFixed(2)}
          </span>
        ) : null}
      </p>
    </div>
  );
}

function SourceBadge({ provider }: { provider: string }) {
  const styles: Record<string, string> = {
    stripe: "bg-emerald-500/15 text-emerald-200 border-emerald-400/25",
    safepay: "bg-blue-500/15 text-blue-200 border-blue-400/25",
    admin: "bg-[#FFD93D]/15 text-[#FFF7D6] border-[#FFD93D]/25",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ${styles[provider] ?? styles.admin}`}>
      {provider}
    </span>
  );
}

function FilterBar({
  activeType,
  activeRange,
  query,
}: {
  activeType: string;
  activeRange: string;
  query: string;
}) {
  const chip = (type: string, range: string, q: string, active: boolean, label: string) => {
    const p = new URLSearchParams();
    if (type !== "all") p.set("type", type);
    if (range !== "30d") p.set("range", range);
    if (q) p.set("q", q);
    const qs = p.toString();
    return (
      <a
        href={`/admin/billing/payments${qs ? "?" + qs : ""}`}
        role="tab"
        aria-selected={active}
        className={active ? CHIP_ACTIVE : CHIP_IDLE}
      >
        {label}
      </a>
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Type filter">
        <span className={GROUP_LABEL}>Type</span>
        {chip("all", activeRange, query, activeType === "all", "All")}
        {chip("webhook", activeRange, query, activeType === "webhook", "Webhooks")}
        {chip("admin", activeRange, query, activeType === "admin", "Admin")}
        {chip("refund", activeRange, query, activeType === "refund", "Refunds")}
      </div>

      {/* Divider so "Range" doesn't read as another Type option. The
          gap-x-5 on the container carries the separation on wrap. */}
      <span className="hidden lg:block h-6 w-px bg-white/15 shrink-0" aria-hidden />

      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Date range filter">
        <span className={GROUP_LABEL}>Range</span>
        {chip(activeType, "today", query, activeRange === "today", "Today")}
        {chip(activeType, "7d", query, activeRange === "7d", "7d")}
        {chip(activeType, "30d", query, activeRange === "30d", "30d")}
        {chip(activeType, "90d", query, activeRange === "90d", "90d")}
        {chip(activeType, "all", query, activeRange === "all", "All time")}
      </div>

      <form action="/admin/billing/payments" method="get" className="ml-auto">
        {activeType !== "all" ? <input type="hidden" name="type" value={activeType} /> : null}
        {activeRange !== "30d" ? <input type="hidden" name="range" value={activeRange} /> : null}
        <SearchField size="sm"
          defaultValue={query}
          placeholder="Search name, email, org…"
          label="Search payments by user"
        />
      </form>
    </div>
  );
}


/* --------------------------- Filter styles ---------------------------
 *
 * Contrast fix: the old bar used text-white/50 labels and
 * bg-white/8 + text-white/75 chips on a #2D2740 surface — roughly
 * 3.9:1, under the 4.5:1 AA floor for small text. Inactive chips read
 * as disabled and the group labels vanished.
 *
 * Now: labels at /70, idle chips at /90 on a stronger fill with a
 * visible border, so an unselected filter still reads as a button.
 */
const GROUP_LABEL =
  "text-[10px] font-black uppercase tracking-[0.18em] text-white/60 mr-1";

const CHIP_BASE =
  "inline-flex items-center px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap";

const CHIP_ACTIVE = `${CHIP_BASE} bg-[#FFD93D] text-[#2D2740] shadow-sm`;

const CHIP_IDLE = `${CHIP_BASE} bg-white/10 border border-white/20 text-white/90 hover:bg-white/20 hover:border-white/30 active:scale-95`;


/* --------------------------- Helpers --------------------------- */

function formatDateTime(d: Date | string): string {
  const dt = new Date(d);
  return `${dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} ${dt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

function formatAmount(cents: number, currency?: string): string {
  const symbol = currency === "PKR" ? "₨" : currency === "USD" ? "$" : "$";
  return `${symbol}${(cents / 100).toFixed(2)}`;
}

function buildExportUrl({ type, range, q }: { type: string; range: string; q: string }): string {
  const p = new URLSearchParams();
  if (type !== "all") p.set("type", type);
  if (range !== "30d") p.set("range", range);
  if (q) p.set("q", q);
  return `/api/admin/payments/export${p.toString() ? "?" + p.toString() : ""}`;
}

