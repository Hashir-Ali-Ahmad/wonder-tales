"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition, useMemo } from "react";
import { Calendar, Search } from "lucide-react";

/**
 * AdminFilterBar — a persistent filter/date-range strip below the
 * admin TopHeader. Sits inside AdminShell so every /admin/* route
 * inherits the same filtering surface (data-dense dashboards should
 * always let the operator narrow the view).
 *
 * State is stored in the URL search params:
 *   ?range=today|7d|30d|all&q=<search>
 * so:
 *   • deep-links share the filtered view
 *   • back/forward preserves filter state
 *   • server components can read searchParams and honour it
 *
 * useTransition wraps navigations so switching ranges keeps the UI
 * responsive while the underlying page re-renders.
 */
const RANGES: Array<{ key: string; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7d" },
  { key: "30d", label: "30d" },
  { key: "all", label: "All" },
];

export default function AdminFilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeRange = params?.get("range") ?? "7d";
  const activeQuery = params?.get("q") ?? "";

  const setParam = useMemo(
    () => (key: string, value: string | null) => {
      const next = new URLSearchParams(params?.toString() ?? "");
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
      const qs = next.toString();
      startTransition(() => {
        router.replace(qs ? `${pathname}?${qs}` : pathname);
      });
    },
    [params, pathname, router],
  );

  return (
    <div
      className="sticky top-14 sm:top-16 z-30 border-b backdrop-blur-md flex items-center gap-2 px-3 sm:px-6 md:px-8 py-2"
      style={{
        backgroundColor: "rgba(45, 39, 64, 0.75)",
        borderColor: "rgba(255, 255, 255, 0.06)",
      }}
      aria-label="Filters"
    >
      <div
        className="hidden sm:inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.22em] text-white/55 pr-2"
        aria-hidden
      >
        <Calendar size={11} />
        Range
      </div>
      <div
        className="flex items-center gap-1 rounded-xl bg-white/5 border border-white/10 p-0.5"
        role="tablist"
        aria-label="Date range"
      >
        {RANGES.map((r) => {
          const active = r.key === activeRange;
          return (
            <button
              key={r.key}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={isPending}
              onClick={() =>
                setParam("range", r.key === "7d" ? null : r.key)
              }
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                active
                  ? "bg-[#B8860B] text-[#2D2740] shadow-sm"
                  : "text-white/75 hover:text-white hover:bg-white/8 active:scale-95"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      <label className="ml-auto relative inline-flex items-center flex-1 sm:flex-none max-w-xs">
        <Search
          size={12}
          className="absolute left-2.5 text-white/50 pointer-events-none"
          aria-hidden
        />
        <input
          type="search"
          defaultValue={activeQuery}
          onChange={(e) => setParam("q", e.target.value.trim() || null)}
          placeholder="Search…"
          aria-label="Search current page"
          className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-[11px] font-bold placeholder:text-white/45 focus:outline-none focus:border-[#FFD93D]/50 focus:bg-white/10 transition-all"
        />
      </label>
    </div>
  );
}
