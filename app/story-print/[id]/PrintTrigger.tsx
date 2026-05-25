"use client";

import { useEffect } from "react";

/**
 * Auto-opens the browser's print dialog 400ms after the print page mounts.
 * That's the moment the user expects when they click "Save as PDF" on the
 * history page — the print preview shows up immediately without an extra click.
 */
export default function PrintTrigger() {
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        window.print();
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, []);
  return null;
}
