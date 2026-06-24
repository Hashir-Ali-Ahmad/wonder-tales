"use client";

import { useEffect } from "react";

/**
 * Auto-opens the browser's print dialog 400ms after the print page mounts.
 * That's the moment the user expects when they click "Save as PDF" on the
 * history page — the print preview shows up immediately without an extra click.
 *
 * Blurs the currently-focused element first. Without this, the global
 * skip-to-content link (or any other element holding focus from the
 * tab-into-Print flow) keeps its :focus state in the print snapshot
 * and shows up in the saved PDF.
 */
export default function PrintTrigger() {
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const el = document.activeElement as HTMLElement | null;
        if (el && el !== document.body && typeof el.blur === "function") {
          el.blur();
        }
        window.print();
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, []);
  return null;
}
