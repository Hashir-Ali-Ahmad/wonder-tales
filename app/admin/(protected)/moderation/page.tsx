import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Shield, ChevronLeft, ChevronRight } from "lucide-react";
import dbConnect from "@/lib/mongoose";

const PAGE_SIZE = 10;

interface ModerationLog {
  _id: string;
  contentType: string;
  content: string;
  score: number;
  reason: string;
  createdAt: string;
}

type Params = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function ModerationPage({
  searchParams,
}: {
  searchParams: Params;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "admin") redirect("/admin");

  const sp = await searchParams;
  const page = clampPage(sp.page);

  await dbConnect();
  const mongoose = (await import("mongoose")).default;

  let logs: ModerationLog[] = [];
  let total = 0;
  try {
    const db = mongoose.connection.db;
    if (db) {
      total = await db.collection("moderation_logs").countDocuments();
      const raw = await db
        .collection("moderation_logs")
        .find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .toArray();

      logs = raw.map((r) => ({
        _id: String(r._id),
        contentType: String(r.contentType || "unknown"),
        content: String(r.content || "").slice(0, 200),
        score: Number(r.score || 0),
        reason: String(r.reason || ""),
        createdAt: r.createdAt
          ? new Date(r.createdAt as string).toLocaleString()
          : "",
      }));
    }
  } catch {}

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-7 min-w-0">
      {/* Hero */}
      <section
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 text-white shadow-2xl border border-white/10"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #B0334C 0%, #8A3F58 35%, #4D455D 70%, #3D3548 100%)",
        }}
      >
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#E96479]/28 blur-3xl pointer-events-none"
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
              <Shield size={11} className="text-[#E96479]" /> Safety queue
            </p>
            <h1 className="font-black tracking-tight leading-[1.05] text-2xl sm:text-3xl lg:text-4xl">
              Content Moderation
            </h1>
            <p className="mt-3 text-sm sm:text-base font-bold text-white/85 max-w-xl">
              AI-generated content that was flagged and rejected (safety score
              below 8/10).
            </p>
          </div>
          <div className="inline-flex items-center gap-3 bg-white/12 backdrop-blur border border-white/20 rounded-2xl px-4 py-3 shrink-0">
            <span className="w-11 h-11 rounded-xl bg-[#E96479]/30 text-[#FFE5EA] flex items-center justify-center shrink-0">
              <Shield size={20} />
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-white/70">
                Flagged
              </p>
              <p className="font-black text-base sm:text-lg tabular-nums leading-tight">
                {total.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </section>

      {total === 0 ? (
        <div className="wt-admin-card p-8 sm:p-14 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#34D399]/20 text-[#34D399] mb-4 shadow-md">
            <Shield size={28} />
          </div>
          <p className="text-base sm:text-lg font-black text-white">
            No flagged content
          </p>
          <p className="text-sm font-bold text-white/65 mt-1">
            All AI-generated content has passed safety checks.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3 sm:space-y-4">
            {logs.map((log) => {
              const accent =
                log.score <= 3
                  ? "#F87171"
                  : log.score <= 5
                    ? "#FB923C"
                    : "#FBBF24";
              return (
                <div
                  key={log._id}
                  className="wt-admin-card relative overflow-hidden p-4 sm:p-5"
                >
                  <span
                    className="absolute top-0 bottom-0 left-0 w-1"
                    style={{ background: accent }}
                    aria-hidden
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 ml-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap"
                        style={{
                          background: `${accent}25`,
                          color: accent,
                          border: `1px solid ${accent}55`,
                        }}
                      >
                        Score: {log.score}/10
                      </span>
                      <span className="wt-admin-chip">{log.contentType}</span>
                    </div>
                    <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-white/55 whitespace-nowrap">
                      {log.createdAt}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white mb-2 break-words leading-relaxed ml-1">
                    {log.reason}
                  </p>
                  <details className="text-xs text-white/65 ml-1">
                    <summary className="cursor-pointer font-black text-[#FFD93D] hover:text-white py-2 min-h-[36px] inline-flex items-center">
                      Show content preview
                    </summary>
                    <p className="mt-2 p-3 wt-admin-row whitespace-pre-wrap break-words text-white/85 font-medium">
                      {log.content}
                    </p>
                  </details>
                </div>
              );
            })}
          </div>

          <ServerPagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            baseHref="/admin/moderation"
            label="Moderation pagination"
          />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       SERVER PAGINATION                            */
/* ------------------------------------------------------------------ */

function clampPage(raw: string | string[] | undefined): number {
  if (Array.isArray(raw)) raw = raw[0];
  const n = parseInt(String(raw || "1"), 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

function ServerPagination({
  page,
  total,
  pageSize,
  baseHref,
  label,
}: {
  page: number;
  total: number;
  pageSize: number;
  baseHref: string;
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

  const hrefFor = (p: number) => `${baseHref}?page=${p}`;

  return (
    <nav
      aria-label={label}
      className="wt-admin-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 px-4 py-3"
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
