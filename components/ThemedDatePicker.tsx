"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

interface Props {
  /** Value in `YYYY-MM-DD` (the same format `<input type="date">` uses
   *  and what the API expects). Empty string === no date. */
  value: string;
  onChange: (v: string) => void;
  /** Earliest selectable date in YYYY-MM-DD. */
  min?: string;
  /** Latest selectable date in YYYY-MM-DD. */
  max?: string;
  placeholder?: string;
  /** Show the Clear action button at the bottom of the popover. */
  clearable?: boolean;
  /** `admin` switches the trigger to the slate-on-glass admin chrome. */
  variant?: "default" | "admin";
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/* ------------------------------------------------------------------ */
/*                       PURE DATE HELPERS                            */
/* ------------------------------------------------------------------ */

function parseISO(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const [y, m, d] = v.split("-").map((n) => parseInt(n, 10));
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplay(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/* ------------------------------------------------------------------ */
/*                           COMPONENT                                */
/* ------------------------------------------------------------------ */

export default function ThemedDatePicker({
  value,
  onChange,
  min,
  max,
  placeholder = "Pick a date",
  clearable = true,
  variant = "default",
  className = "",
  ariaLabel,
  disabled = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const initial = parseISO(value) || new Date();
  const [viewYear, setViewYear] = useState<number>(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initial.getMonth());
  // Fixed-position popup coords — computed from the trigger's bounding
  // rect so the calendar escapes any parent's `overflow: hidden` clip.
  const [popupPos, setPopupPos] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);

  const selected = parseISO(value);
  const minDate = min ? parseISO(min) : null;
  const maxDate = max ? parseISO(max) : null;

  // Whenever the panel opens, recalibrate the calendar view to the
  // selected date (or today if no value is set).
  useEffect(() => {
    if (!open) return;
    const target = parseISO(value) || new Date();
    setViewYear(target.getFullYear());
    setViewMonth(target.getMonth());
  }, [open, value]);

  // Outside-click + ESC close.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      const t = e.target as Node | null;
      if (!t) return;
      if (wrapRef.current?.contains(t)) return;
      // The popup lives outside wrapRef (it's portaled to body via
      // position: fixed) so include it explicitly.
      if (popupRef.current?.contains(t)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Compute fixed-position coords for the popup so it escapes any
  // parent's `overflow: hidden`. Recompute on open, scroll, and resize.
  useEffect(() => {
    if (!open) return;
    function place() {
      const t = triggerRef.current;
      if (!t) return;
      const r = t.getBoundingClientRect();
      const popupWidth = Math.min(320, window.innerWidth - 16);
      const triggerWidth = r.width;
      const desiredWidth = Math.max(popupWidth, triggerWidth);
      let left = r.left;
      // Keep on-screen horizontally.
      if (left + desiredWidth > window.innerWidth - 8) {
        left = window.innerWidth - desiredWidth - 8;
      }
      if (left < 8) left = 8;
      // Below the trigger by default; flip above if not enough room.
      const estimatedHeight = 360;
      let top = r.bottom + 8;
      if (top + estimatedHeight > window.innerHeight - 8 && r.top > estimatedHeight) {
        top = r.top - estimatedHeight - 8;
      }
      setPopupPos({ top, left, width: desiredWidth });
    }
    place();
    // Close on outer scroll — matches native date-input behavior and
    // prevents the popup from floating disconnected while the trigger
    // scrolls away. Scrolls inside the popup itself (month grid, footer
    // buttons) are allowed via a target-contains check.
    function onOuterScroll(e: Event) {
      if (popupRef.current && popupRef.current.contains(e.target as Node)) {
        return;
      }
      setOpen(false);
    }
    function onResize() {
      setOpen(false);
    }
    window.addEventListener("resize", onResize);
    // passive + capture — see ThemedSelect for the full rationale.
    // Scroll handler never preventDefaults, so passive:true lets the
    // browser keep scroll on the compositor thread even while this
    // popup is open.
    window.addEventListener("scroll", onOuterScroll, {
      passive: true,
      capture: true,
    });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onOuterScroll, {
        capture: true,
      } as EventListenerOptions);
    };
  }, [open]);

  function nudge(deltaMonths: number) {
    let y = viewYear;
    let m = viewMonth + deltaMonths;
    while (m < 0) {
      m += 12;
      y -= 1;
    }
    while (m > 11) {
      m -= 12;
      y += 1;
    }
    setViewYear(y);
    setViewMonth(m);
  }

  function isDisabledDay(d: Date): boolean {
    // Compare at day precision — both bounds and the candidate are
    // collapsed to midnight so a time-of-day on the candidate (e.g.
    // `new Date()` from the Today button) doesn't push it past a
    // `max` that was parsed as midnight.
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (minDate) {
      const minDay = new Date(
        minDate.getFullYear(),
        minDate.getMonth(),
        minDate.getDate(),
      );
      if (day < minDay) return true;
    }
    if (maxDate) {
      const maxDay = new Date(
        maxDate.getFullYear(),
        maxDate.getMonth(),
        maxDate.getDate(),
      );
      if (day > maxDay) return true;
    }
    return false;
  }

  function pick(d: Date) {
    if (isDisabledDay(d)) return;
    onChange(toISO(d));
    setOpen(false);
    triggerRef.current?.focus();
  }

  // Build the calendar grid — 6 weeks × 7 days. Out-of-month cells
  // are visible but dimmed so the grid never reflows between months.
  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startWeekday = firstOfMonth.getDay(); // 0 = Sun
  const gridStart = new Date(viewYear, viewMonth, 1 - startWeekday);
  const cells: Date[] = [];
  for (let i = 0; i < 42; i++) {
    cells.push(
      new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i),
    );
  }

  const triggerBase = variant === "admin" ? "wt-admin-input" : "wt-input";

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`${triggerBase} flex items-center text-left ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
        style={{ paddingRight: "2.5rem" }}
      >
        <span className="flex-1 min-w-0 truncate">
          {selected ? (
            <span className="text-white">{formatDisplay(selected)}</span>
          ) : (
            <span className="text-white/45 font-medium">{placeholder}</span>
          )}
        </span>
        <Calendar
          size={16}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FFD93D] pointer-events-none"
          aria-hidden
        />
      </button>

      {open && popupPos && (
        <div
          ref={popupRef}
          role="dialog"
          aria-label="Date picker"
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="z-100 rounded-2xl shadow-2xl overflow-hidden"
          style={{
            position: "fixed",
            top: popupPos.top,
            left: popupPos.left,
            width: popupPos.width,
            backgroundColor: "rgba(45, 39, 64, 0.97)",
            backdropFilter: "blur(16px) saturate(150%)",
            WebkitBackdropFilter: "blur(16px) saturate(150%)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          {/* Month nav */}
          <header className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-white/10">
            <button
              type="button"
              onClick={() => nudge(-1)}
              aria-label="Previous month"
              className="wt-admin-page-btn"
            >
              <ChevronLeft size={14} />
            </button>
            <div className="flex-1 text-center">
              <p className="text-sm font-black text-white">
                {MONTHS[viewMonth]}{" "}
                <span className="text-[#FFD93D]">{viewYear}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => nudge(1)}
              aria-label="Next month"
              className="wt-admin-page-btn"
            >
              <ChevronRight size={14} />
            </button>
          </header>

          {/* Weekday header */}
          <div className="grid grid-cols-7 gap-0.5 px-3 pt-3 pb-1">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="text-center text-[10px] font-black uppercase tracking-widest text-white/45 py-1"
              >
                {d.slice(0, 2)}
              </div>
            ))}
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-0.5 px-3 pb-3">
            {cells.map((d) => {
              const inMonth = d.getMonth() === viewMonth;
              const isSelected = selected && isSameDay(d, selected);
              const isToday = isSameDay(d, today);
              const disabledCell = isDisabledDay(d);
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  onClick={() => pick(d)}
                  disabled={disabledCell}
                  aria-label={d.toDateString()}
                  aria-pressed={isSelected || undefined}
                  className={`relative h-9 rounded-lg text-sm font-bold transition-colors ${
                    disabledCell
                      ? "text-white/20 cursor-not-allowed"
                      : isSelected
                        ? "bg-[#FFD93D] text-[#2D2740] shadow-md"
                        : inMonth
                          ? "text-white hover:bg-white/10"
                          : "text-white/30 hover:bg-white/5"
                  }`}
                >
                  {d.getDate()}
                  {isToday && !isSelected && (
                    <span
                      aria-hidden
                      className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#FFD93D]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer actions */}
          <footer className="flex items-center justify-between gap-2 px-3 py-2.5 border-t border-white/10">
            {clearable ? (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-widest text-white/55 hover:text-red-300 transition-colors"
              >
                <X size={12} /> Clear
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => {
                const n = new Date();
                pick(new Date(n.getFullYear(), n.getMonth(), n.getDate()));
              }}
              className="text-[11px] font-black uppercase tracking-widest text-[#FFD93D] hover:text-white transition-colors"
            >
              Today
            </button>
          </footer>
        </div>
      )}
    </div>
  );
}
