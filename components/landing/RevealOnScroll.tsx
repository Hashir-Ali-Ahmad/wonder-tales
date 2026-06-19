"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  /** Stagger delay in ms — applied as transition-delay so siblings can
   *  flow in one after another without a JS animation loop. */
  delay?: number;
  /** Element tag — defaults to <div>. Pass "section" / "article" / etc.
   *  to keep the document outline semantically correct. */
  as?: ElementType;
}

/**
 * Tiny reveal-on-scroll wrapper used across the public landing page.
 * Sets up a single IntersectionObserver per instance; once the element
 * has entered the viewport, it adds `.wt-in` and disconnects — so a
 * fast scroll past doesn't re-trigger a re-animation. Honors
 * `prefers-reduced-motion` automatically because the CSS for `.wt-in`
 * lives in globals.css under the reduced-motion media query (which
 * forces opacity:1 + no transition).
 */
export default function RevealOnScroll({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Skip the observer if the browser already prefers reduced motion —
    // the element should appear immediately at full opacity.
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true);
            obs.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.RefObject<HTMLElement>}
      className={`wt-reveal ${visible ? "wt-in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
