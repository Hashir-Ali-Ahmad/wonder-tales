"use client";

/**
 * StageSelector — centered active stage / vowel group with prev/next
 * arrows on either side. Replaces the old horizontally-scrollable
 * chip row that required kids to discover swipe-to-scroll.
 *
 * Used by:
 *   - Reading Ladder English M1 (Blend & Read vowel groups)
 *   - Reading Ladder English M2 / M6 (difficulty stages)
 *   - Reading Ladder Urdu M1 / M2 / M6 (difficulty stages)
 *   - Any other module with a small finite set of "chapters"
 *
 * Design rules:
 *   - Only the ACTIVE option is visible at any time
 *   - Prev/Next arrows cycle through the options
 *   - Arrows disabled at boundaries (no wrap)
 *   - Per-option done/total counter rendered as a pill chip inside
 *     the active button
 *   - Tap target ≥ 44px (kid-finger-friendly)
 *   - Works in both LTR and RTL text directions — when `rtl` is set
 *     the arrows visually flip so "previous" feels natural in Urdu
 *
 * Two-row layout on the smallest phones (label + counter wrap),
 * single-row on tablets+.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export interface StageOption<K extends string | number> {
  /** Unique identifier — used as activeKey + onChange arg. */
  key: K;
  /** Display label (e.g. "Short A", "Stage 2", or Urdu equivalent). */
  label: ReactNode;
  /** Per-option progress count for the inline pill. */
  done: number;
  /** Per-option total for the inline pill. */
  total: number;
  /** Theme colour — drives the active chip background + button outline. */
  color: string;
}

interface Props<K extends string | number> {
  options: StageOption<K>[];
  activeKey: K;
  onChange: (key: K) => void;
  /** Right-to-left reading mode (Urdu). Flips the arrow positions
   *  so "go back" sits on the right and "go forward" on the left. */
  rtl?: boolean;
  /** Optional aria-label for the selector group. */
  ariaLabel?: string;
}

export default function StageSelector<K extends string | number>({
  options,
  activeKey,
  onChange,
  rtl,
  ariaLabel,
}: Props<K>) {
  const activeIndex = options.findIndex((o) => o.key === activeKey);
  // Fall back gracefully if activeKey doesn't match (shouldn't happen).
  const safeIndex = activeIndex === -1 ? 0 : activeIndex;
  const active = options[safeIndex];
  if (!active) return null;

  const canPrev = safeIndex > 0;
  const canNext = safeIndex < options.length - 1;

  function goPrev() {
    if (!canPrev) return;
    onChange(options[safeIndex - 1].key);
  }
  function goNext() {
    if (!canNext) return;
    onChange(options[safeIndex + 1].key);
  }

  // In RTL mode, swap which physical button maps to which logical
  // direction so the kid sees "back" on the right (Urdu reading order).
  const leftButtonGoes = rtl ? goNext : goPrev;
  const rightButtonGoes = rtl ? goPrev : goNext;
  const leftButtonEnabled = rtl ? canNext : canPrev;
  const rightButtonEnabled = rtl ? canPrev : canNext;
  const leftButtonAria = rtl ? "Next" : "Previous";
  const rightButtonAria = rtl ? "Previous" : "Next";

  return (
    <div
      className="flex items-center justify-center gap-2 sm:gap-3 w-full"
      role="group"
      aria-label={ariaLabel ?? "Stage selector"}
    >
      <button
        type="button"
        onClick={leftButtonGoes}
        disabled={!leftButtonEnabled}
        aria-label={leftButtonAria}
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 hover:shadow-lg flex items-center justify-center transition-all flex-shrink-0"
        style={{ border: `2px solid ${active.color}30` }}
      >
        <ChevronLeft size={20} strokeWidth={2.5} />
      </button>

      <div
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-black shadow-md flex-shrink min-w-0 max-w-full"
        style={{
          background: active.color,
          color: "white",
          border: `2px solid ${active.color}`,
        }}
        aria-current="true"
      >
        <span
          className="text-xs sm:text-sm uppercase tracking-wider truncate"
          style={{ minWidth: 0 }}
        >
          {active.label}
        </span>
        <span
          className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.28)" }}
        >
          {active.done}/{active.total}
        </span>
      </div>

      <button
        type="button"
        onClick={rightButtonGoes}
        disabled={!rightButtonEnabled}
        aria-label={rightButtonAria}
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 hover:shadow-lg flex items-center justify-center transition-all flex-shrink-0"
        style={{ border: `2px solid ${active.color}30` }}
      >
        <ChevronRight size={20} strokeWidth={2.5} />
      </button>
    </div>
  );
}
