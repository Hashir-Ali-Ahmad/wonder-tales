"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Target, ArrowRight } from "lucide-react";

/**
 * ParentHeroStickyBar — floating action bar that appears when the
 * parent dashboard's hero section scrolls out of view.
 *
 * Implementation notes (learned the hard way — the previous version
 * caused visible scroll hangs):
 *
 *  1. The parent portal runs Lenis smooth-scroll. Any DOM node that
 *     conditionally mounts / unmounts during scroll invalidates the
 *     cached document height Lenis tracks, which reads as jank.
 *     Solution: the bar is ALWAYS mounted; visibility is a CSS-only
 *     `opacity` + `translateY` swap on a fixed-position element. It
 *     never touches document flow.
 *
 *  2. `position: sticky` inside a scroll container that also uses
 *     Lenis fights the smoothed scroll. `position: fixed` at the
 *     viewport top skips that fight entirely.
 *
 *  3. IntersectionObserver fires on threshold crossings so it never
 *     runs per-frame — but we still keep the callback O(1).
 */
export default function ParentHeroStickyBar() {
  const [visible, setVisible] = useState(false);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const target = document.querySelector<HTMLElement>("[data-parent-hero]");
    if (!target) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        // Defer state flip to the next animation frame so React's
        // commit doesn't compete with the scroll's paint cycle.
        if (rafId.current !== null) cancelAnimationFrame(rafId.current);
        rafId.current = requestAnimationFrame(() => {
          setVisible(!entry.isIntersecting);
        });
      },
      { threshold: 0, rootMargin: "-56px 0px 0px 0px" },
    );
    io.observe(target);
    return () => {
      io.disconnect();
      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed top-3 left-1/2 -translate-x-1/2 z-40 transition-all duration-200 ease-out will-change-transform ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 -translate-y-3 pointer-events-none"
      }`}
      role="region"
      aria-label="Quick parent actions"
    >
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[rgba(45,39,64,0.94)] backdrop-blur-md shadow-xl px-3 py-2 min-w-[280px]">
        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-white/85 truncate">
          Quick actions
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/parent/children"
            className="inline-flex items-center gap-1.5 bg-[#FFD93D] hover:bg-[#FFC107] text-[#2D2740] px-3 py-1.5 rounded-xl font-black text-[11px] active:scale-95 transition-all whitespace-nowrap"
          >
            <Target size={13} />
            Assign
            <ArrowRight size={11} className="hidden sm:inline" />
          </Link>
          <Link
            href="/parent/children"
            className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white hover:bg-white/20 px-3 py-1.5 rounded-xl font-black text-[11px] active:scale-95 transition-all whitespace-nowrap"
          >
            <Plus size={13} />
            Add kid
          </Link>
        </div>
      </div>
    </div>
  );
}
