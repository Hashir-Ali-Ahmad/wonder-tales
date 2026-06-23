"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  /** 1-based current page. */
  page: number;
  /** Total number of items being paginated. */
  total: number;
  /** Items per page. */
  pageSize: number;
  /** Callback when the user picks a new page. */
  onChange: (page: number) => void;
  /** Optional caller-set label, used for screen readers. */
  label?: string;
}

/**
 * Reusable pagination strip for admin tables / card lists.
 * • Shows up to 5 page-number buttons with sliding window.
 * • Always renders Prev / Next + "showing X-Y of N" summary.
 * • Themed against the dark admin sidebar (uses .wt-admin-page-btn).
 * • Hides itself entirely when there's only one page of results.
 */
export default function AdminPagination({
  page,
  total,
  pageSize,
  onChange,
  label = "Pagination",
}: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  // Build a 5-page sliding window centered on the current page.
  const windowSize = 5;
  let windowStart = Math.max(1, page - Math.floor(windowSize / 2));
  const windowEnd = Math.min(totalPages, windowStart + windowSize - 1);
  windowStart = Math.max(1, windowEnd - windowSize + 1);
  const pages: number[] = [];
  for (let p = windowStart; p <= windowEnd; p++) pages.push(p);

  return (
    <nav
      aria-label={label}
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 px-4 py-3 wt-admin-row"
    >
      <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-white/65 tabular-nums">
        Showing <span className="text-white">{start.toLocaleString()}</span>–
        <span className="text-white">{end.toLocaleString()}</span> of{" "}
        <span className="text-white">{total.toLocaleString()}</span>
      </p>
      <div className="flex items-center gap-1.5 self-center sm:self-auto">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          aria-label="Previous page"
          className="wt-admin-page-btn"
        >
          <ChevronLeft size={16} />
        </button>
        {windowStart > 1 && (
          <>
            <button
              type="button"
              onClick={() => onChange(1)}
              className="wt-admin-page-btn"
              data-active={1 === page}
              aria-label="Page 1"
            >
              1
            </button>
            {windowStart > 2 && (
              <span className="text-white/40 font-black text-xs px-1">
                …
              </span>
            )}
          </>
        )}
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className="wt-admin-page-btn"
            data-active={p === page}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </button>
        ))}
        {windowEnd < totalPages && (
          <>
            {windowEnd < totalPages - 1 && (
              <span className="text-white/40 font-black text-xs px-1">
                …
              </span>
            )}
            <button
              type="button"
              onClick={() => onChange(totalPages)}
              className="wt-admin-page-btn"
              data-active={totalPages === page}
              aria-label={`Page ${totalPages}`}
            >
              {totalPages}
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="wt-admin-page-btn"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
