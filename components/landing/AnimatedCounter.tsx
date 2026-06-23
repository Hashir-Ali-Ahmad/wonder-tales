"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  /** Final value to count up to. */
  to: number;
  /** Animation duration in ms. */
  duration?: number;
  /** Optional suffix appended after the number (e.g. "+", "%"). */
  suffix?: string;
  /** Optional prefix appended before the number (e.g. "$"). */
  prefix?: string;
  /** Tailwind class for the rendered span. */
  className?: string;
}

/**
 * Counts up from 0 → `to` when the element scrolls into view. Honors
 * `prefers-reduced-motion` (jumps straight to final). Disconnects the
 * observer after first trigger so the count never restarts on scroll.
 *
 * Used for the FYP landing's impact-stats row — judges' eyes track a
 * number ticking up far more than they track a static one.
 */
export default function AnimatedCounter({
  to,
  duration = 1600,
  suffix = "",
  prefix = "",
  className = "",
}: Props) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setValue(to);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const start = performance.now();
          function tick(now: number) {
            const t = Math.min(1, (now - start) / duration);
            // easeOutCubic so the counter decelerates into its final value
            const eased = 1 - Math.pow(1 - t, 3);
            setValue(Math.round(eased * to));
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}
