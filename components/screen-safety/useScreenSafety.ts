"use client";

import { useEffect, useState } from "react";

export interface ScreenSafety {
  maxSessionMinutes: number;
  cooldownMinutes: number;
  bedtimeStart: string;
  bedtimeEnd: string;
  eyeBreakEnabled: boolean;
  blinkReminderEnabled: boolean;
  calmMode: boolean;
  colorBlindMode: boolean;
}

const DEFAULTS: ScreenSafety = {
  maxSessionMinutes: 45,
  cooldownMinutes: 15,
  bedtimeStart: "20:00",
  bedtimeEnd: "07:00",
  eyeBreakEnabled: true,
  blinkReminderEnabled: true,
  calmMode: false,
  colorBlindMode: false,
};

const LS_KEY = "wt-screen-safety";

// Module-level store so every consumer (CalmModeToggle, PreferencesApplier,
// reader pages, settings forms) sees the same live state.
type Listener = (s: ScreenSafety) => void;
const listeners = new Set<Listener>();
let current: ScreenSafety = DEFAULTS;
let loaded = false;
let loadPromise: Promise<void> | null = null;

function persistLocal() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(current));
  } catch {}
}

function broadcast() {
  listeners.forEach((l) => l(current));
}

async function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    // 1. Hydrate from localStorage instantly so we don't flash defaults.
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        current = { ...DEFAULTS, ...JSON.parse(raw) };
        broadcast();
      }
    } catch {}

    // 2. Then refresh from the server. This wins because the parent may
    //    have changed something since the last visit.
    try {
      const r = await fetch("/api/child/screen-safety", { credentials: "include" });
      if (r.ok) {
        const data = await r.json();
        current = { ...DEFAULTS, ...data };
        persistLocal();
        broadcast();
      }
    } catch {}

    loaded = true;
  })();
  return loadPromise;
}

/** Optimistic local update + server sync (fire-and-forget). */
export function setScreenSafety(patch: Partial<ScreenSafety>) {
  current = { ...current, ...patch };
  persistLocal();
  broadcast();
  // Sync to server in the background — child can PATCH their own
  // sensory prefs, parent uses the dedicated form for everything else.
  fetch("/api/child/screen-safety", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(patch),
  }).catch(() => {});
}

export function useScreenSafety(): ScreenSafety {
  const [, force] = useState(0);

  useEffect(() => {
    ensureLoaded();
    const l: Listener = () => force((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  return current;
}
