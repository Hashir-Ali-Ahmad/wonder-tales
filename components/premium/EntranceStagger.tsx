"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Wraps a list / grid and fades each direct child up + in on mount in
 * a quick stagger. Calm-mode + reduced-motion users get an immediate
 * static render — no animation.
 *
 * Use as a wrapper around any flex/grid container.
 */
export default function EntranceStagger({
  children,
  className = "",
  delay = 0,
  selector = ":scope > *",
  amount = 18,
  dir,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  selector?: string;
  /** How far children translate up before settling (px). */
  amount?: number;
  /** Optional `dir` attribute — passed to the inner container so an
   *  Urdu/Arabic grid can flow right-to-left without an extra wrapper. */
  dir?: "ltr" | "rtl";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof document === "undefined") return;
    const calm = document.body.classList.contains("calm-mode");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || reduced) return;

    const items = el.querySelectorAll<HTMLElement>(selector);
    if (items.length === 0) return;

    const tween = gsap.fromTo(
      items,
      { opacity: 0, y: amount },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        ease: "power3.out",
        stagger: 0.06,
        delay,
        clearProps: "transform",
      }
    );
    return () => {
      tween.kill();
    };
  }, [delay, selector, amount]);

  return (
    <div ref={ref} className={className} dir={dir}>
      {children}
    </div>
  );
}
