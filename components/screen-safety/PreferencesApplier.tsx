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
  }, [cfg.calmMode, cfg.colorBlindMode]);

  return null;
}
