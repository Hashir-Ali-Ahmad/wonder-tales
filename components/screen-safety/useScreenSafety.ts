"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";

export type SoftModeSetting = "auto" | "on" | "off";

export interface ScreenSafety {
  maxSessionMinutes: number;
  cooldownMinutes: number;
  bedtimeStart: string;
  bedtimeEnd: string;
  eyeBreakEnabled: boolean;
  blinkReminderEnabled: boolean;
  calmMode: boolean;
  colorBlindMode: boolean;
  distanceWarningEnabled: boolean;
  softMode: SoftModeSetting;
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
  distanceWarningEnabled: false,
  softMode: "off",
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

async function refreshFromServer(): Promise<ScreenSafety | null> {
  if (typeof window === "undefined") return null;
  try {
    const r = await fetch("/api/child/screen-safety", {
      credentials: "include",
      cache: "no-store",
    });
    if (r.ok) {
      const data = await r.json();
      const merged = { ...DEFAULTS, ...data };
      // Skip the broadcast if nothing actually changed.
      if (JSON.stringify(merged) !== JSON.stringify(current)) {
        current = merged;
        persistLocal();
        broadcast();
      }
      return merged;
    }
  } catch {}
  return null;
}

/**
 * Forced refresh used by safety-critical decisions (session-cap lock,
 * bedtime check) so they always operate on the freshest server value
 * rather than a possibly-stale React closure or local cache.
 */
export async function refreshScreenSafetyNow(): Promise<ScreenSafety> {
  const fresh = await refreshFromServer();
  return fresh ?? current;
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

    // 2. Then refresh from the server.
    await refreshFromServer();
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

    // Live push: when the parent saves new settings, the server emits
    // "settings-changed" to this kid's room. We refresh immediately —
    // no 30s polling delay, no stale cooldown values at lock time.
    // getSocket() is now async (lazy socket.io-client import) so we
    // resolve to the singleton before subscribing.
    let sock: Awaited<ReturnType<typeof getSocket>> | null = null;
    const onSettingsChanged = () => {
      refreshFromServer();
    };
    let subscribed = false;
    void (async () => {
      sock = await getSocket();
      if (!subscribed) {
        sock.on("settings-changed", onSettingsChanged);
        subscribed = true;
      }
    })();

    // Polling fallback in case the socket disconnects. Tightened from
    // 30s → 8s so even without sockets the lag is small.
    const pollId = setInterval(refreshFromServer, 8_000);

    // Also refresh whenever the tab regains focus.
    const onVis = () => {
      if (document.visibilityState === "visible") refreshFromServer();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", refreshFromServer);

    return () => {
      listeners.delete(l);
      subscribed = false;
      sock?.off?.("settings-changed", onSettingsChanged);
      clearInterval(pollId);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", refreshFromServer);
    };
  }, []);

  return current;
}
