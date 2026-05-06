"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Inertia smooth-scroll for any scroll container. Mount once at the
 * top of a page and pass the scroll element via `target` (defaults to
 * the document). Lenis takes over scroll, applies easing/damping, and
 * cleans up on unmount.
 *
 * Calm mode: detected via body.calm-mode and disables Lenis so the
 * experience stays static & snappy for sensory-sensitive kids.
 */
export default function SmoothScroll({
  target,
  duration = 1.2,
  enabled = true,
}: {
  target?: HTMLElement | null;
  duration?: number;
  enabled?: boolean;
}) {
  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;

    // Honor calm mode + reduced-motion.
    const calm = document.body.classList.contains("calm-mode");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || reduced) return;

    const lenis = new Lenis({
      wrapper: target ?? undefined,
      content: target ? (target.firstElementChild as HTMLElement) : undefined,
      duration,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [target, duration, enabled]);

  return null;
}
