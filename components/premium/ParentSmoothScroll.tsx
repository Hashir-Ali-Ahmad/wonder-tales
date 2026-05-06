"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Attaches Lenis to the parent portal's <main> scroll container so the
 * dashboard / settings / history feel buttery instead of jerky on a
 * trackpad. Disabled in calm mode and when prefers-reduced-motion is set.
 *
 * Targets `<main>` inside the parent layout (the only element with a
 * native overflow-y-auto in the parent portal).
 */
export default function ParentSmoothScroll() {
  useEffect(() => {
    if (typeof document === "undefined") return;
    const calm = document.body.classList.contains("calm-mode");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || reduced) return;

    const main = document.querySelector("main") as HTMLElement | null;
    if (!main) return;

    const lenis = new Lenis({
      wrapper: main,
      content: main.firstElementChild as HTMLElement,
      duration: 1.2,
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
  }, []);

  return null;
}
