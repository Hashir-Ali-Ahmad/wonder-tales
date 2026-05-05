"use client";

import { useEffect, useState } from "react";

export interface ScreenSafety {
  maxSessionMinutes: number;
  cooldownMinutes: number;
  bedtimeStart: string;
  bedtimeEnd: string;
  eyeBreakEnabled: boolean;
  blinkReminderEnabled: boolean;
}

const DEFAULTS: ScreenSafety = {
  maxSessionMinutes: 45,
  cooldownMinutes: 15,
  bedtimeStart: "20:00",
  bedtimeEnd: "07:00",
  eyeBreakEnabled: true,
  blinkReminderEnabled: true,
};

let cached: ScreenSafety | null = null;
let inflight: Promise<ScreenSafety> | null = null;

async function fetchOnce(): Promise<ScreenSafety> {
  if (cached) return cached;
  if (inflight) return inflight;
  inflight = fetch("/api/child/screen-safety", { credentials: "include" })
    .then((r) => (r.ok ? r.json() : DEFAULTS))
    .then((data) => {
      cached = { ...DEFAULTS, ...data };
      return cached;
    })
    .catch(() => DEFAULTS);
  return inflight;
}

export function useScreenSafety(): ScreenSafety {
  const [cfg, setCfg] = useState<ScreenSafety>(DEFAULTS);
  useEffect(() => {
    let mounted = true;
    fetchOnce().then((c) => {
      if (mounted) setCfg(c);
    });
    return () => {
      mounted = false;
    };
  }, []);
  return cfg;
}
