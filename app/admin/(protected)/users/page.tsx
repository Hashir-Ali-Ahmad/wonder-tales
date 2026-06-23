import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Baby,
  Crown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Child from "@/models/Child";
import { formatShortDate } from "@/lib/format-date";

const PAGE_SIZE = 10;

type Params = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Params;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") redirect("/admin");

  const sp = await searchParams;
  const parentPage = clampPage(sp.parentPage);
  const childPage = clampPage(sp.childPage);

  await dbConnect();

  // Counts first so we can compute pagination bounds and pass them
  // straight into the meta pills.
  const [parentTotal, childTotal] = await Promise.all([
    User.countDocuments(),
    Child.countDocuments(),
  ]);

  // Paginated slices via .skip + .limit.
  const [parents, children] = await Promise.all([
    User.find()
      .sort({ createdAt: -1 })
      .skip((parentPage - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Child.find()
      .sort({ createdAt: -1 })
      .skip((childPage - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
  ]);

  // Pull child counts only for the parents on this page — cheaper than
  // loading every child everywhere just to display "N kids" badges.
  const visibleParentIds = parents.map((p) => p._id);
  const visibleParentChildren =
    visibleParentIds.length > 0
      ? await Child.find({ parentId: { $in: visibleParentIds } })
          .select("parentId")
          .lean()
      : [];
  const childCountMap = new Map<string, number>();
  for (const c of visibleParentChildren) {
    const pid = String(c.parentId);
    childCountMap.set(pid, (childCountMap.get(pid) || 0) + 1);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      {/* Hero */}
      <section
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 text-white shadow-2xl border border-white/10"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #2D5BB0 0%, #4055A0 35%, #4D455D 70%, #3D3548 100%)",
        }}
      >
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#4D96FF]/28 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FFD93D]/18 blur-3xl pointer-events-none"
          aria-hidden
        />
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(1.5px 1.5px at 18% 30%, white, transparent), radial-gradient(1px 1px at 60% 70%, white, transparent), radial-gradient(2px 2px at 80% 22%, white, transparent), radial-gradient(1px 1px at 30% 80%, white, transparent), radial-gradient(1.5px 1.5px at 90% 60%, white, transparent)",
            backgroundSize: "320px 320px",
          }}
          aria-hidden
        />
        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 bg-white/12 backdrop-blur border border-white/20 rounded-full px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-[0.22em] mb-3">
              <Crown size={11} className="text-[#FFD93D]" /> Internal
            </p>
            <h1 className="font-black tracking-tight leading-[1.05] text-2xl sm:text-3xl lg:text-4xl">
              User Management
            </h1>
            <p className="mt-3 text-sm sm:text-base font-bold text-white/80 max-w-xl">
              {parentTotal.toLocaleString()}{" "}
              {parentTotal === 1 ? "parent" : "parents"} ·{" "}
              {childTotal.toLocaleString()}{" "}
              {childTotal === 1 ? "child" : "children"} registered.
            </p>
          </div>
          <div className="flex gap-2.5 shrink-0">
            <MetaPill
              icon={<Users size={16} />}
              label="Parents"
              value={parentTotal}
              accent="#4D96FF"
            />
            <MetaPill
              icon={<Baby size={16} />}
              label="Children"
              value={childTotal}
              accent="#34D399"
            />
          </div>
        </div>
      </section>

      {/* Parents */}
      <Section
        title="Parents"
        eyebrow="Accounts"
        eyebrowColor="#4D96FF"
        icon={<Users size={18} />}
        total={parentTotal}
      >
        {parents.length === 0 ? (
          <EmptyHint message="No parents on this page." />
        ) : (
          <>
            {/* Mobile cards */}
            <ul className="md:hidden space-y-2.5 p-3">
              {parents.map((p) => (
                <li
                  key={String(p._id)}
                  className="wt-admin-row relative overflow-hidden p-3 flex items-center gap-3 min-w-0"
                >
                  <span
                    className="absolute top-0 bottom-0 left-0 w-1 bg-[#4D96FF]"
                    aria-hidden
                  />
                  <ParentAvatar parent={p} />
                  <div className="flex-1 min-w-0 ml-1">
                    <p className="font-black text-white text-sm truncate">
                      {(p.name as string) || "—"}
                    </p>
                    <p className="text-xs font-bold text-white/60 truncate">
                      {p.email as string}
                    </p>
                    <div className="text-[10px] font-black uppercase tracking-widest mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                      <RoleChip role={p.role as string} />
                      <span className="text-white/55">
                        {childCountMap.get(String(p._id)) || 0} kids
                      </span>
                      {p.createdAt ? (
                        <span className="text-white/55">
                          {formatShortDate(p.createdAt as string | undefined)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Tablet+ table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead className="text-[10px] font-black uppercase tracking-[0.18em] bg-white/5 border-b border-white/10">
                  <tr className="text-white/55">
                    <th className="p-4 text-left">Name</th>
                    <th className="p-4 text-left">Email</th>
                    <th className="p-4 text-left">Role</th>
                    <th className="p-4 text-left">Kids</th>
                    <th className="p-4 text-left">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {parents.map((p) => (
                    <tr
                      key={String(p._id)}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="p-4 font-black text-white">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ParentAvatar parent={p} small />
                          <span className="truncate">
                            {(p.name as string) || "—"}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-white/65 font-medium">
                        <span className="block max-w-xs truncate">
                          {p.email as string}
                        </span>
                      </td>
                      <td className="p-4">
                        <RoleChip role={p.role as string} />
                      </td>
                      <td className="p-4 text-white font-black tabular-nums">
                        {childCountMap.get(String(p._id)) || 0}
                      </td>
                      <td className="p-4 text-white/55 text-xs font-bold whitespace-nowrap">
                        {formatShortDate(p.createdAt as string | undefined)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <ServerPagination
              page={parentPage}
              total={parentTotal}
              pageSize={PAGE_SIZE}
              baseHref="/admin/users"
              paramKey="parentPage"
              preservedParams={{ childPage: String(childPage) }}
              label="Parents pagination"
            />
          </>
        )}
      </Section>

      {/* Children */}
      <Section
        title="Children"
        eyebrow="Profiles"
        eyebrowColor="#34D399"
        icon={<Baby size={18} />}
        total={childTotal}
      >
        {children.length === 0 ? (
          <EmptyHint message="No children on this page." />
        ) : (
          <>
            <ul className="md:hidden space-y-2.5 p-3">
              {children.map((c) => (
                <li
                  key={String(c._id)}
                  className="wt-admin-row relative overflow-hidden p-3 flex items-center gap-3 min-w-0"
                >
                  <span
                    className="absolute top-0 bottom-0 left-0 w-1 bg-[#34D399]"
                    aria-hidden
                  />
                  <span className="text-2xl shrink-0 ml-1 w-10 h-10 rounded-full bg-[#34D399]/15 border-2 border-[#34D399]/40 flex items-center justify-center">
                    {(c.avatar as string) || "👶"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-white text-sm truncate">
                      {c.name as string}
                    </p>
                    <p className="text-xs font-bold text-[#FFD93D] truncate">
                      @{c.username as string}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[10px] uppercase text-white/55 font-black tracking-widest">
                      Lv {(c.progress as any)?.level || 1}
                    </p>
                    <p className="text-xs font-black text-white tabular-nums">
                      {(c.progress as any)?.xp || 0} XP
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead className="text-[10px] font-black uppercase tracking-[0.18em] bg-white/5 border-b border-white/10">
                  <tr className="text-white/55">
                    <th className="p-4 text-left">Name</th>
                    <th className="p-4 text-left">Username</th>
                    <th className="p-4 text-left">Level</th>
                    <th className="p-4 text-left">XP</th>
                    <th className="p-4 text-left">Badges</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {children.map((c) => (
                    <tr
                      key={String(c._id)}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="p-4 font-black text-white">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xl w-8 h-8 rounded-full bg-[#34D399]/15 border-2 border-[#34D399]/40 flex items-center justify-center shrink-0">
                            {(c.avatar as string) || "👶"}
                          </span>
                          <span className="truncate">{c.name as string}</span>
                        </div>
                      </td>
                      <td className="p-4 text-[#FFD93D] font-bold truncate">
                        @{c.username as string}
                      </td>
                      <td className="p-4 text-white font-black tabular-nums">
                        {(c.progress as any)?.level || 1}
                      </td>
                      <td className="p-4 text-white font-black tabular-nums">
                        {((c.progress as any)?.xp || 0).toLocaleString()}
                      </td>
                      <td className="p-4 text-white font-black tabular-nums">
                        {((c.progress as any)?.badges || []).length}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ServerPagination
              page={childPage}
              total={childTotal}
              pageSize={PAGE_SIZE}
              baseHref="/admin/users"
              paramKey="childPage"
              preservedParams={{ parentPage: String(parentPage) }}
              label="Children pagination"
            />
          </>
        )}
      </Section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                          HELPER PIECES                             */
/* ------------------------------------------------------------------ */

function clampPage(raw: string | string[] | undefined): number {
  if (Array.isArray(raw)) raw = raw[0];
  const n = parseInt(String(raw || "1"), 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

function Section({
  title,
  eyebrow,
  eyebrowColor,
  icon,
  total,
  children,
}: {
  title: string;
  eyebrow: string;
  eyebrowColor: string;
  icon: React.ReactNode;
  total: number;
  children: React.ReactNode;
}) {
  return (
    <section>
      <header className="flex items-end justify-between gap-3 mb-3 sm:mb-4">
        <div className="flex items-center gap-3">
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md"
            style={{ background: `${eyebrowColor}25`, color: eyebrowColor }}
          >
            {icon}
          </span>
          <div>
            <p
              className="text-[10px] font-black uppercase tracking-[0.22em]"
              style={{ color: eyebrowColor }}
            >
              {eyebrow}
            </p>
            <h2 className="text-lg sm:text-xl font-black text-white leading-tight">
              {title}
            </h2>
          </div>
        </div>
        <span className="wt-admin-chip">{total.toLocaleString()} total</span>
      </header>
      <div className="wt-admin-card overflow-hidden p-0">{children}</div>
    </section>
  );
}

function ParentAvatar({
  parent,
  small = false,
}: {
  parent: any;
  small?: boolean;
}) {
  const size = small ? "w-8 h-8 text-xs" : "w-10 h-10";
  if (parent.image) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={parent.image as string}
        alt=""
        className={`${size} rounded-full shrink-0 border-2 border-[#4D96FF]/40`}
      />
    );
  }
  return (
    <div
      className={`${size} rounded-full bg-[#4D96FF]/20 text-[#FFD93D] flex items-center justify-center font-black shrink-0 border-2 border-[#4D96FF]/40`}
    >
      {((parent.name as string) || (parent.email as string) || "?")
        .slice(0, 1)
        .toUpperCase()}
    </div>
  );
}

function MetaPill({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 bg-white/12 backdrop-blur border border-white/20 rounded-2xl px-3 py-2">
      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${accent}30`, color: accent }}
      >
        {icon}
      </span>
      <div className="text-white">
        <p className="text-[9px] font-black uppercase tracking-widest text-white/70">
          {label}
        </p>
        <p className="text-base font-black tabular-nums leading-tight">
          {value.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function RoleChip({ role }: { role: string }) {
  const isAdmin = role === "admin";
  const accent = isAdmin ? "#FFD93D" : "#4D96FF";
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap"
      style={{
        background: `${accent}20`,
        color: accent,
        border: `1px solid ${accent}40`,
      }}
    >
      {isAdmin && <Crown size={9} />}
      {role}
    </span>
  );
}

function EmptyHint({ message }: { message: string }) {
  return (
    <p className="text-center text-white/55 font-black text-sm py-10">
      {message}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/*                       SERVER PAGINATION                            */
/* ------------------------------------------------------------------ */

/**
 * Server-rendered pagination strip using <Link> nav (no JS) so it
 * survives Next.js's RSC streaming and keeps the URL the source of
 * truth for the active page.
 */
function ServerPagination({
  page,
  total,
  pageSize,
  baseHref,
  paramKey,
  preservedParams,
  label,
}: {
  page: number;
  total: number;
  pageSize: number;
  baseHref: string;
  paramKey: string;
  preservedParams?: Record<string, string>;
  label: string;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const windowSize = 5;
  let windowStart = Math.max(1, page - Math.floor(windowSize / 2));
  const windowEnd = Math.min(totalPages, windowStart + windowSize - 1);
  windowStart = Math.max(1, windowEnd - windowSize + 1);
  const pages: number[] = [];
  for (let p = windowStart; p <= windowEnd; p++) pages.push(p);

  function hrefFor(p: number): string {
    const params = new URLSearchParams({
      ...(preservedParams || {}),
      [paramKey]: String(p),
    });
    return `${baseHref}?${params.toString()}`;
  }

  return (
    <nav
      aria-label={label}
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 px-4 py-3 border-t border-white/8"
    >
      <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-white/60 tabular-nums">
        Showing{" "}
        <span className="text-white">{start.toLocaleString()}</span>–
        <span className="text-white">{end.toLocaleString()}</span> of{" "}
        <span className="text-white">{total.toLocaleString()}</span>
      </p>
      <div className="flex items-center gap-1.5 self-center sm:self-auto flex-wrap justify-center">
        <PageButton
          href={page > 1 ? hrefFor(page - 1) : undefined}
          aria="Previous page"
        >
          <ChevronLeft size={16} />
        </PageButton>
        {windowStart > 1 && (
          <>
            <PageButton href={hrefFor(1)} aria="Page 1" active={page === 1}>
              1
            </PageButton>
            {windowStart > 2 && (
              <span className="text-white/40 font-black text-xs px-1">…</span>
            )}
          </>
        )}
        {pages.map((p) => (
          <PageButton
            key={p}
            href={hrefFor(p)}
            aria={`Page ${p}`}
            active={p === page}
          >
            {p}
          </PageButton>
        ))}
        {windowEnd < totalPages && (
          <>
            {windowEnd < totalPages - 1 && (
              <span className="text-white/40 font-black text-xs px-1">…</span>
            )}
            <PageButton
              href={hrefFor(totalPages)}
              aria={`Page ${totalPages}`}
              active={page === totalPages}
            >
              {totalPages}
            </PageButton>
          </>
        )}
        <PageButton
          href={page < totalPages ? hrefFor(page + 1) : undefined}
          aria="Next page"
        >
          <ChevronRight size={16} />
        </PageButton>
      </div>
    </nav>
  );
}

function PageButton({
  href,
  active,
  aria,
  children,
}: {
  href?: string;
  active?: boolean;
  aria: string;
  children: React.ReactNode;
}) {
  if (!href) {
    return (
      <span aria-label={aria} className="wt-admin-page-btn opacity-40">
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-label={aria}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : undefined}
      className="wt-admin-page-btn"
    >
      {children}
    </Link>
  );
}
