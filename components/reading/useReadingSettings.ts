"use client";

import { useEffect, useState } from "react";

export type FontFamily = "default" | "atkinson" | "opendyslexic";
export type FontSize = "sm" | "md" | "lg" | "xl" | "2xl";

export interface ReadingSettings {
  fontSize: FontSize;
  fontFamily: FontFamily;
  highContrast: boolean;
}

const DEFAULTS: ReadingSettings = {
  fontSize: "lg",
  fontFamily: "default",
  highContrast: false,
};

const KEY = "wt-reading-settings";

// ── Module-level shared store ────────────────────────────────────────
// All `useReadingSettings()` callers subscribe to the SAME state, so
// changes made by ReadingControls show up immediately on the reader
// page. Without this, each component had its own React useState and
// updates were never visible to anyone else.

type Listener = (s: ReadingSettings) => void;
const listeners = new Set<Listener>();
let current: ReadingSettings = DEFAULTS;
let hydrated = false;

function loadFromStorage() {
  if (hydrated || typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      current = { ...DEFAULTS, ...parsed };
    }
  } catch {}
  hydrated = true;
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {}
}

function setSetting<K extends keyof ReadingSettings>(
  key: K,
  value: ReadingSettings[K]
) {
  current = { ...current, [key]: value };
  persist();
  listeners.forEach((l) => l(current));
}

// ── React hook ───────────────────────────────────────────────────────

export function useReadingSettings() {
  const [, forceRender] = useState(0);
  const [isHydrated, setIsHydrated] = useState(hydrated);

  useEffect(() => {
    loadFromStorage();
    setIsHydrated(true);
    forceRender((n) => n + 1);

    const listener: Listener = () => forceRender((n) => n + 1);
    listeners.add(listener);

    // Sync across browser tabs.
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try {
          current = { ...DEFAULTS, ...JSON.parse(e.newValue) };
          forceRender((n) => n + 1);
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return {
    settings: current,
    update: setSetting,
    hydrated: isHydrated,
  };
}

// ── Inline style helper (used by reader pages) ──────────────────────

export function readingStyle(s: ReadingSettings): React.CSSProperties {
  const sizePx: Record<FontSize, number> = {
    sm: 16,
    md: 20,
    lg: 26,
    xl: 34,
    "2xl": 44,
  };
  const lineHeight: Record<FontSize, number> = {
    sm: 1.7,
    md: 1.75,
    lg: 1.8,
    xl: 1.85,
    "2xl": 1.9,
  };
  const fontFamily: Record<FontFamily, string> = {
    default: "",
    atkinson: "'Atkinson Hyperlegible', system-ui, sans-serif",
    opendyslexic: "'OpenDyslexic', 'Comic Sans MS', system-ui, sans-serif",
  };

  const style: React.CSSProperties = {
    fontSize: `${sizePx[s.fontSize]}px`,
    lineHeight: lineHeight[s.fontSize],
  };
  if (fontFamily[s.fontFamily]) style.fontFamily = fontFamily[s.fontFamily];
  if (s.highContrast) {
    style.color = "#0F0A1A";
    style.backgroundColor = "#FFF8DC";
    style.padding = "1.25rem";
    style.borderRadius = "1rem";
    style.fontWeight = 700;
  } else {
    style.color = "#3D3548";
  }
  return style;
}

/** Backwards-compat alias for any legacy imports of readingClasses. */
export function readingClasses(_s: ReadingSettings): string {
  return "";
}
