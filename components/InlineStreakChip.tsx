"use client";

import { Flame, Shield } from "lucide-react";

/**
 * InlineStreakChip — compact daily-streak indicator designed to sit
 * alongside the InlineStarChip in the dashboard meta row.
 *
 * Both streak and shield counts come from the dashboard server
 * component (already computed via `updateStreak()`), so no fetch /
 * hook is needed. Pure display.
 *
 * Streak chip is hidden when streak is 0 — a "0🔥" chip on a fresh
 * kid would be a confusing badge of nothing.
 *
 * Shield chip appears only when shields > 0 — they're a banked
 * forgiveness token (1 earned every 7 consecutive days, cap 3) so
 * showing "0🛡️" would invite the question "why is the shield empty?".
 *
 * Both chips share the same `min-width` pattern so the meta row
 * holds shape across digit boundaries.
 */
interface Props {
  streak: number;
  /** Banked forgiveness shields. Default 0 (chip hidden). */
  shields?: number;
}

export default function InlineStreakChip({ streak, shields = 0 }: Props) {
  if ((!streak || streak < 1) && shields < 1) return null;

  return (
    <>
      {streak > 0 && (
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
      )}
      {shields > 0 && (
        <span
          role="status"
          aria-label={`${shields} streak ${shields === 1 ? "shield" : "shields"}`}
          title="Streak shield — saves your streak if you miss a day."
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#3B82F6]"
        >
          <Shield
            size={11}
            fill="#60A5FA"
            stroke="#2563EB"
            strokeWidth={2}
            aria-hidden
          />
          <span
            className="font-black text-[10px] text-[#3D3548] tabular-nums text-center"
            style={{ minWidth: "0.5rem", display: "inline-block" }}
          >
            {shields}
          </span>
        </span>
      )}
    </>
  );
}
