"use client";

import { Flame } from "lucide-react";

/**
 * InlineStreakChip — compact daily-streak indicator designed to sit
 * alongside the InlineStarChip in the dashboard meta row.
 *
 * Streak is supplied by the dashboard server component (already
 * computed via `updateStreak()`), so no fetch / hook is needed. Pure
 * display.
 *
 * Hidden when streak is 0 — a "0🔥" chip on a fresh kid would be a
 * confusing badge of nothing. Reappears the moment the kid logs back
 * in for the first time and gets bumped to 1.
 *
 * Layout shares the same `min-width` pattern as InlineStarChip so the
 * meta row holds shape from 1-digit streaks up to 999.
 */
interface Props {
  streak: number;
}

export default function InlineStreakChip({ streak }: Props) {
  if (!streak || streak < 1) return null;
  return (
    <span
      role="status"
      aria-label={`${streak}-day streak`}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#FB923C]"
    >
      <Flame
        size={11}
        fill="#FB923C"
        stroke="#EA580C"
        strokeWidth={2}
        aria-hidden
      />
      <span
        className="font-black text-[10px] text-[#3D3548] tabular-nums text-center"
        style={{ minWidth: "1rem", display: "inline-block" }}
      >
        {streak > 999 ? "999+" : streak}
      </span>
    </span>
  );
}
