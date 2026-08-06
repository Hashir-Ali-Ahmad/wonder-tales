"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Renders a lightweight placeholder until the wrapper enters (or nears)
 * the viewport, then mounts its children. Used on the marketing
 * landing to keep below-the-fold sections out of the initial DOM and
 * initial React tree — cuts DOM size at first paint, reduces Style &
 * Layout cost on hydration, and defers the JS work of building the
 * subtree until the visitor actually scrolls near it.
 *
 * Unlike RevealOnScroll (which only fades content in and always mounts
 * it), this component's children literally aren't in the DOM until the
 * observer trips. Once mounted, they stay mounted — no unmounting on
 * scroll-away, so state / animations don't reset.
 *
 * `rootMargin: 200px` — start rendering when the placeholder is within
 * 200px of the viewport bottom. Gives layout time to settle so the
 * visitor never sees a blank as they scroll fast.
 *
 * `minHeight` — provided as a hint so the placeholder reserves space
 * and prevents layout shift when the real section replaces it.
 */
interface Props {
  children: React.ReactNode;
  /** Space to reserve while unmounted, e.g. "600px". Avoids CLS. */
  minHeight?: string;
  /** Distance from viewport to trigger mount. Default 200px. */
  rootMargin?: string;
}

export default function DeferredMount({
  children,
  minHeight = "400px",
  rootMargin = "200px",
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const el = ref.current;
    if (!el) return;

    // If IntersectionObserver isn't available (very old browser),
    // mount immediately — no defer, but at least the page works.
    if (typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setMounted(true);
            obs.disconnect();
            break;
          }
        }
      },
      { rootMargin, threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [mounted, rootMargin]);

  return (
    <div ref={ref} style={{ minHeight: mounted ? undefined : minHeight }}>
      {mounted ? children : null}
    </div>
  );
}
