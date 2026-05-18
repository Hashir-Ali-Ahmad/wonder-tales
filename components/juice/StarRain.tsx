"use client";

/**
 * StarRain — lightweight gold-star particle burst that fires when
 * the kid hits a combo threshold (every 5 correct by default).
 *
 * Implementation: 12 gold-star spans absolutely positioned at the
 * top of the viewport, each given a random horizontal offset + a
 * CSS `wt-star-fall` keyframe that drops + spins them down. Runs
 * once per JuiceProvider `starRain.id` event, then cleans itself up.
 *
 * Pure CSS — no canvas, no requestAnimationFrame loop, no bundle
 * cost. Honours calm-mode (data-calm-hide attribute) so sensory-
 * sensitive kids don't see the burst.
 */

import { useEffect, useState } from "react";
import { useJuice } from "./JuiceProvider";

const STAR_COUNT = 14;
// Deterministic-ish offsets so the rain LOOKS varied without doing
// Math.random() on every render (which would cause hydration warnings
// in SSR-rendered shells).
const OFFSETS = Array.from({ length: STAR_COUNT }, (_, i) => ({
  left: 4 + ((i * 71) % 92), // 4-96% horizontal
  delay: (i * 37) % 400, // 0-400ms staggered
  duration: 1400 + ((i * 113) % 600), // 1400-2000ms fall
  rotate: -180 + ((i * 53) % 360),
}));

export default function StarRain() {
  const { starRain } = useJuice();
  const [activeId, setActiveId] = useState<number | null>(null);

  useEffect(() => {
    if (!starRain) return;
    setActiveId(starRain.id);
    // Clean up after the longest possible fall (2000 ms + a buffer).
    const t = window.setTimeout(() => setActiveId(null), 2400);
    return () => window.clearTimeout(t);
  }, [starRain]);

  if (activeId === null || !starRain) return null;

  return (
    <div
      data-calm-hide
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 60,
        overflow: "hidden",
      }}
      aria-hidden
    >
      {OFFSETS.map((o, i) => (
        <span
          key={`${activeId}-${i}`}
          style={{
            position: "absolute",
            left: `${o.left}%`,
            top: "-40px",
            fontSize: "clamp(18px, 4vw, 28px)",
            animation: `wt-star-fall ${o.duration}ms cubic-bezier(0.45, 0, 0.55, 1) ${o.delay}ms both`,
            filter: `drop-shadow(0 0 6px ${starRain.color}AA)`,
            ["--wt-rotate" as string]: `${o.rotate}deg`,
            // Promote each star to its own compositor layer so the fall
            // animation runs on the GPU. Without this, on low-end Android
            // the 14 simultaneous translateY animations cause main-thread
            // jank during scroll.
            willChange: "transform, opacity",
            transform: "translateZ(0)",
          }}
        >
          ⭐
        </span>
      ))}
    </div>
  );
}
