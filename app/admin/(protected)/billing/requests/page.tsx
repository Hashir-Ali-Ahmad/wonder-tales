import { Building2, Clock, CheckCircle2, XCircle, DollarSign, AlertCircle, Search, ChevronLeft, ChevronRight } from "lucide-react";
import SearchField from "@/components/ui/SearchField";
import Pagination from "@/components/ui/Pagination";
import dbConnect from "@/lib/mongoose";
import LifetimeRequest from "@/models/LifetimeRequest";
import LifetimeRequestRow from "@/components/admin/LifetimeRequestRow";
import { getSystemSettings } from "@/lib/system-settings";

export const dynamic = "force-dynamic";

/**
 * /admin/billing/requests
 *
 * Admin queue for institutional Lifetime requests. Loads all requests
 * with default sort (newest pending first), passes each to a client
 * row component that handles the approve/deny/grant actions.
 *
 * Filter state syncs to the URL (?status=…&q=…&page=…) so deep links
 * and browser back/forward preserve what the admin was looking at.
 */

interface SearchParams {
  status?: string;
  q?: string;
  page?: string;
}

const STATUS_ORDER = ["pending", "approved", "paid", "denied", "expired"] as const;
type Status = (typeof STATUS_ORDER)[number];

/** Rows per page. Offset pagination is fine here — the queue is small
 *  and admins jump around by status, unlike the append-only payments
 *  log which uses a cursor. */
const PAGE_SIZE = 25;

export default async function LifetimeRequestsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusFilter = params.status && (STATUS_ORDER as readonly string[]).includes(params.status)
    ? (params.status as Status)
    : null;
  const query = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);

  await dbConnect();

  const filter: Record<string, unknown> = {};
  if (statusFilter) filter.status = statusFilter;
  if (query) {
    const rx = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ organizationName: rx }, { contactEmail: rx }, { contactName: rx }];
  }

  // Fetched alongside the rows so the approve/grant forms enforce the
  // same kid-count floor/ceiling the API will.
  const settings = await getSystemSettings();

  const [requests, tally, totalMatching] = await Promise.all([
    LifetimeRequest.find(filter)
      .sort({ status: 1, createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    LifetimeRequest.aggregate<{ _id: Status; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    LifetimeRequest.countDocuments(filter),
  ]);

  const counts = new Map<Status, number>();
  for (const t of tally) counts.set(t._id, t.count);

  const totalPages = Math.max(1, Math.ceil(totalMatching / PAGE_SIZE));

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 min-w-0 pb-10">
      <header>
        <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD93D] mb-1">
          <Building2 size={12} />
          Lifetime queue
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
          Institutional requests
        </h1>
        <p className="mt-1 text-sm font-bold text-white/70">
          Review, approve, or grant access to schools, madrasas, and family clusters.
        </p>
      </header>

      {/* Status filter chips + search */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusChips activeStatus={statusFilter} counts={counts} query={query} />
        <form
          action="/admin/billing/requests"
          method="get"
          className="ml-auto"
        >
          {statusFilter ? (
            <input type="hidden" name="status" value={statusFilter} />
          ) : null}
          <SearchField size="sm" defaultValue={query} placeholder="Search org, name, email…" label="Search lifetime requests" />
        </form>
      </div>

      {/* Queue table */}
      {requests.length === 0 ? (
        <div className="wt-card p-8 text-center">
          <p className="text-sm font-bold text-white/75">No matching requests.</p>
          <p className="mt-1 text-xs font-bold text-white/50">
            {statusFilter
              ? `No requests with status "${statusFilter}"${query ? ` matching "${query}"` : ""}.`
              : "The queue is empty. New requests submitted at /institutions/apply will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {requests.map((r) => (
            <LifetimeRequestRow
              key={String(r._id)}
              request={{
                id: String(r._id),
                organizationName: r.organizationName,
                orgType: r.orgType,
                contactName: r.contactName,
                contactEmail: r.contactEmail,
                contactPhone: r.contactPhone ?? null,
                requestedKidCount: r.requestedKidCount,
                useCase: r.useCase ?? null,
                websiteOrSocial: r.websiteOrSocial ?? null,
                status: r.status,
                approvedAmountCents: r.approvedAmountCents ?? null,
                approvedCurrency: r.approvedCurrency ?? null,
                approvedKidCount: r.approvedKidCount ?? null,
                paymentLinkUrl: r.paymentLinkUrl ?? null,
                paymentLinkExpiresAt: r.paymentLinkExpiresAt?.toISOString() ?? null,
                denialReason: r.denialReason ?? null,
                reviewNote: r.reviewNote ?? null,
                createdAt: r.createdAt.toISOString(),
              }}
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
        itemLabel="requests"
      />
    </div>
  );
}


/* --------------------------- Status chips --------------------------- */

function StatusChips({
  activeStatus,
  counts,
  query,
}: {
  activeStatus: Status | null;
  counts: Map<Status, number>;
  query: string;
}) {
  const qs = (s: Status | null) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (query) p.set("q", query);
    const str = p.toString();
    return str ? `?${str}` : "";
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Status filter">
      <Chip href={qs(null)} active={!activeStatus} label="All" icon={null} />
      {STATUS_ORDER.map((s) => (
        <Chip
          key={s}
          href={qs(s)}
          active={activeStatus === s}
          label={`${cap(s)} · ${counts.get(s) ?? 0}`}
          icon={<StatusIcon status={s} />}
        />
      ))}
    </div>
  );
}

function Chip({
  href,
  active,
  label,
  icon,
}: {
  href: string;
  active: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <a
      href={`/admin/billing/requests${href}`}
      role="tab"
      aria-selected={active}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
        active
          ? "bg-[#FFD93D] text-[#2D2740] shadow-sm"
          : "bg-white/10 border border-white/20 text-white/90 hover:bg-white/20 hover:border-white/30"
      }`}
    >
      {icon}
      {label}
    </a>
  );
}

function StatusIcon({ status }: { status: Status }): React.ReactNode {
  switch (status) {
    case "pending":  return <Clock size={12} />;
    case "approved": return <DollarSign size={12} />;
    case "paid":     return <CheckCircle2 size={12} />;
    case "denied":   return <XCircle size={12} />;
    case "expired":  return <AlertCircle size={12} />;
  }
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
