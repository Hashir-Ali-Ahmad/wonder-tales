"use client";

/**
 * ComboMeter — small inline HUD chip that shows the kid's current
 * consecutive-correct streak. Places anywhere a module wants to
 * surface the combo to the kid (typically at the top of the card
 * near the page header).
 *
 * Renders nothing while combo < 2 so first-tap interactions stay
 * uncluttered. From combo 2 onward, shows fire + count, sparkling
 * at thresholds (3 → small sparkle, 5 → gold burst, 10 → fanfare
 * via JuiceProvider mystery box).
 *
 * Calm-mode hides the meter entirely so sensory-sensitive kids
 * don't get a flashing reward.
 */

import { useEffect, useState } from "react";
import { useJuice } from "./JuiceProvider";

interface Props {
  /** Optional theme colour for the meter fill. */
  color?: string;
  /** Hide the meter even when combo is non-zero. Default false. */
  hidden?: boolean;
  /** Layout — `inline` is the default chip; `floating` positions it
   *  at the top-centre of the viewport for fullscreen modules. */
  variant?: "inline" | "floating";
}

export default function ComboMeter({
  color = "#F59E0B",
  hidden,
  variant = "inline",
}: Props) {
  const { combo } = useJuice();
  const [bumpKey, setBumpKey] = useState(0);

  // Bump animation each time combo changes — gives the chip a small
  // pop so kids notice their streak growing.
  useEffect(() => {
    setBumpKey((k) => k + 1);
  }, [combo]);

  if (hidden || combo < 2) return null;

  const milestone = combo >= 10 ? "blazing" : combo >= 5 ? "hot" : "warm";
  const bgColor =
    milestone === "blazing" ? "#E11D48" : milestone === "hot" ? "#F97316" : color;

  const baseStyle =
    variant === "floating"
      ? {
          position: "fixed" as const,
          top: 8,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 70,
        }
      : {};

  return (
    <div
      key={bumpKey}
      data-calm-hide
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-black text-[11px] shadow-md text-white"
      style={{
        background: bgColor,
        animation:
          "wt-pop-in 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
        boxShadow: `0 0 16px ${bgColor}80`,
        ...baseStyle,
      }}
      aria-live="polite"
      aria-label={`Combo ${combo}`}
    >
      <span aria-hidden>🔥</span>
      <span>×{combo}</span>
      {milestone === "blazing" && <span aria-hidden>✨</span>}
    </div>
  );
}
