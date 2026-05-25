"use client";

import { useEffect } from "react";
import { useScreenSafety } from "./useScreenSafety";

/**
 * Mounts on the child layout and toggles two body classes:
 *   - `calm-mode`     → low-stimulation; CSS suppresses tilts, sparkles,
 *                       ambient backgrounds, emoji stickers, hover wiggles.
 *   - `color-blind`   → swaps brand CSS variables to a deuteranopia-friendly
 *                       palette; reveals shape badges next to color cues.
 */
export default function PreferencesApplier() {
  const cfg = useScreenSafety();

  useEffect(() => {
    document.body.classList.toggle("calm-mode", cfg.calmMode);
    document.body.classList.toggle("color-blind", cfg.colorBlindMode);
    // Strip on unmount so the kid-portal preferences don't leak into
    // routes outside /child/* (e.g. /welcome, /parent/*). Without
    // this cleanup, navigating away from /child/* leaves the body
    // class on and parent pages render under the calm-mode muted
    // palette or the color-blind tweak — the parent reads it as
    // "a dark overlay is on the page".
    return () => {
      document.body.classList.remove("calm-mode");
      document.body.classList.remove("color-blind");
    };
  }, [cfg.calmMode, cfg.colorBlindMode]);

  return null;
}
