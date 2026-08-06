"use client";

import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";

interface Props {
  /** Value in 24-hour `HH:MM` (the format `<input type="time">` uses
   *  and what the screen-time API expects). */
  value: string;
  onChange: (v: string) => void;
  /** `admin` switches the trigger to the slate-on-glass admin chrome. */
  variant?: "default" | "admin";
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
  /** Step in minutes between adjacent picker options. Defaults to 1
   *  (00–59) so the parent can land on any exact minute. Pass 5 if
   *  you want a coarser wheel. */
  minuteStep?: number;
}

/* ------------------------------------------------------------------ */
/*                       PURE TIME HELPERS                            */
/* ------------------------------------------------------------------ */

function parse24(v: string): { h: number; m: number } | null {
  if (!/^\d{1,2}:\d{2}$/.test(v)) return null;
  const [hh, mm] = v.split(":").map((n) => parseInt(n, 10));
  if (
    !Number.isFinite(hh) ||
    !Number.isFinite(mm) ||
    hh < 0 ||
    hh > 23 ||
    mm < 0 ||
    mm > 59
  )
    return null;
  return { h: hh, m: mm };
}

function format12(v: string): string {
  const p = parse24(v);
  if (!p) return "—";
  const ampm = p.h >= 12 ? "PM" : "AM";
  const h12 = p.h % 12 === 0 ? 12 : p.h % 12;
  return `${String(h12).padStart(2, "0")}:${String(p.m).padStart(2, "0")} ${ampm}`;
}

function toIso(h: number, m: number): string {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/*                           COMPONENT                                */
/* ------------------------------------------------------------------ */

export default function ThemedTimePicker({
  value,
  onChange,
  variant = "default",
  className = "",
  ariaLabel,
  disabled = false,
  minuteStep = 1,
}: Props) {
  const [open, setOpen] = useState(false);
  const [popupPos, setPopupPos] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const hourScrollRef = useRef<HTMLDivElement | null>(null);
  const minuteScrollRef = useRef<HTMLDivElement | null>(null);

  const parsed = parse24(value) || { h: 0, m: 0 };
  const isPM = parsed.h >= 12;
  const h12 = parsed.h % 12 === 0 ? 12 : parsed.h % 12;
  // Snap minutes to the picker's step so the highlight always lines up
  // with a real row; pass through anything in-between unchanged.
  const m = parsed.m;

  // Outside-click + ESC close.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      const t = e.target as Node | null;
      if (!t) return;
      if (wrapRef.current?.contains(t)) return;
      // Popup is portaled via position: fixed — include it explicitly.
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

  // When the panel opens, snap each column so the currently-selected
  // option is centered. Setting scrollTop directly is more reliable
  // than scrollIntoView() — which can accidentally scroll outer
  // ancestors (the page itself) if the immediate scrollable region
  // is too tight, throwing off our pinned popup.
  useEffect(() => {
    if (!open) return;
    function center(
      container: HTMLDivElement | null,
      selector: string,
    ) {
      if (!container) return;
      const row = container.querySelector<HTMLElement>(selector);
      if (!row) return;
      const top =
        row.offsetTop - container.clientHeight / 2 + row.offsetHeight / 2;
      container.scrollTop = Math.max(0, top);
    }
    requestAnimationFrame(() => {
      center(hourScrollRef.current, `[data-value="${h12}"]`);
      center(minuteScrollRef.current, `[data-value="${m}"]`);
    });
  }, [open, h12, m]);

  // Position the popup as fixed so it escapes any parent overflow clip.
  useEffect(() => {
    if (!open) return;
    function place() {
      const t = triggerRef.current;
      if (!t) return;
      const r = t.getBoundingClientRect();
      const width = 260;
      const estimatedHeight = 280;
      let left = r.left;
      if (left + width > window.innerWidth - 8) {
        left = window.innerWidth - width - 8;
      }
      if (left < 8) left = 8;
      let top = r.bottom + 8;
      if (top + estimatedHeight > window.innerHeight - 8 && r.top > estimatedHeight) {
        top = r.top - estimatedHeight - 8;
      }
      setPopupPos({ top, left, width });
    }
    place();
    // Close on any outer scroll — matches native <input type="time">
    // behavior. Scrolls inside the picker's own hour/minute columns
    // are allowed via a target-contains check so the wheel-scroll
    // gesture on the columns still lands correctly.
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
    // passive + capture — see ThemedSelect for the rationale.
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

  function commit(hour12: number, minute: number, pm: boolean) {
    let h24 = hour12 % 12;
    if (pm) h24 += 12;
    onChange(toIso(h24, minute));
  }

  const hours = Array.from({ length: 12 }, (_, i) => i + 1); // 1..12
  const minutes: number[] = [];
  for (let i = 0; i < 60; i += minuteStep) minutes.push(i);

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
        <span className="flex-1 min-w-0 truncate text-white">
          {parse24(value) ? format12(value) : "—:—"}
        </span>
        <Clock
          size={16}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FFD93D] pointer-events-none"
          aria-hidden
        />
      </button>

      {open && popupPos && (
        <div
          ref={popupRef}
          role="dialog"
          aria-label="Time picker"
          data-lenis-prevent
          className="rounded-2xl shadow-2xl overflow-hidden"
          style={{
            position: "fixed",
            top: popupPos.top,
            left: popupPos.left,
            width: popupPos.width,
            zIndex: 100,
            backgroundColor: "rgba(45, 39, 64, 0.97)",
            backdropFilter: "blur(16px) saturate(150%)",
            WebkitBackdropFilter: "blur(16px) saturate(150%)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <header className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/55">
              Pick a time
            </p>
            <p className="text-sm font-black text-[#FFD93D] tabular-nums">
              {format12(value)}
            </p>
          </header>

          <div className="grid grid-cols-3 gap-1 p-2">
            {/* Hour column */}
            <Column
              scrollRef={hourScrollRef}
              ariaLabel="Hour"
              items={hours}
              active={h12}
              renderLabel={(v) => String(v).padStart(2, "0")}
              onPick={(v) => commit(v, m, isPM)}
            />
            {/* Minute column */}
            <Column
              scrollRef={minuteScrollRef}
              ariaLabel="Minute"
              items={minutes}
              active={m}
              renderLabel={(v) => String(v).padStart(2, "0")}
              onPick={(v) => commit(h12, v, isPM)}
            />
            {/* AM/PM column — short, no scroll needed. */}
            <div className="flex flex-col gap-1 max-h-45">
              {(["AM", "PM"] as const).map((label) => {
                const isActive = (label === "PM") === isPM;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => commit(h12, m, label === "PM")}
                    aria-pressed={isActive}
                    className={`flex-1 rounded-lg text-sm font-black transition-colors ${
                      isActive
                        ? "bg-[#FFD93D] text-[#2D2740] shadow-md"
                        : "bg-white/5 text-white/75 hover:bg-white/10"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="flex items-center justify-end gap-2 px-3 py-2.5 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                onChange(toIso(now.getHours(), now.getMinutes()));
              }}
              className="text-[11px] font-black uppercase tracking-widest text-white/55 hover:text-white transition-colors"
            >
              Now
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] font-black uppercase tracking-widest text-[#FFD93D] hover:text-white transition-colors"
            >
              Done
            </button>
          </footer>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*                       INTERNAL COLUMN                              */
/* ------------------------------------------------------------------ */

function Column({
  scrollRef,
  ariaLabel,
  items,
  active,
  renderLabel,
  onPick,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  ariaLabel: string;
  items: number[];
  active: number;
  renderLabel: (v: number) => string;
  onPick: (v: number) => void;
}) {
  return (
    <div
      ref={scrollRef}
      role="listbox"
      aria-label={ariaLabel}
      data-lenis-prevent
      // Stop the wheel event from bubbling up to the parent layout's
      // Lenis smooth-scroll instance, which would otherwise steal it
      // and scroll the whole dashboard instead of this column.
      onWheel={(e) => e.stopPropagation()}
      className="max-h-45 overflow-y-auto wt-admin-scrollbar space-y-0.5 pr-1 overscroll-contain"
    >
      {items.map((v) => {
        const isActive = v === active;
        return (
          <button
            key={v}
            type="button"
            data-value={v}
            role="option"
            aria-selected={isActive}
            onClick={() => onPick(v)}
            className={`w-full rounded-lg py-1.5 text-sm font-black tabular-nums transition-colors ${
              isActive
                ? "bg-[#FFD93D] text-[#2D2740] shadow-md"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            {renderLabel(v)}
          </button>
        );
      })}
    </div>
  );
}
