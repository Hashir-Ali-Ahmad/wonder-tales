"use client";

import { useEffect, useState } from "react";

/**
 * Renders children only after the browser has painted the LCP element
 * and the main thread is idle. Used for landing-hero decoration
 * (AmbientBackground with ~500 animated dots, Twinkles, orbiting
 * badges) that add real style/layout cost but zero value to the LCP.
 *
 * Behaviour:
 *   1. On mount, schedule via `requestIdleCallback` (or fallback to
 *      `setTimeout(0)` if the browser doesn't support it).
 *   2. When the idle callback fires, flip `visible` → true so the
 *      children render.
 *
 * Result: the LCP element (hero headline + buttons) paints first
 * because the decorative subtree isn't in the initial React commit.
 * The decorations swap in ~50-200ms after paint, well before the
 * visitor's eye tracks to that region.
 */
export default function AfterLCPMount({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(() => setVisible(true), {
        timeout: 500,
      });
      return () => {
        const wCancel = window as unknown as {
          cancelIdleCallback?: (id: number) => void;
        };
        wCancel.cancelIdleCallback?.(id);
      };
    }
    // Fallback: after the current task, next microtask, then a short
    // real timeout so we're safely post-LCP even on Safari.
    const t = window.setTimeout(() => setVisible(true), 150);
    return () => window.clearTimeout(t);
  }, [visible]);

  return visible ? <>{children}</> : null;
}
