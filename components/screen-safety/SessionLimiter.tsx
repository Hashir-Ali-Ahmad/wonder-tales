"use client";

import { useEffect, useState } from "react";
import { Coffee } from "lucide-react";
import { useScreenSafety, refreshScreenSafetyNow } from "./useScreenSafety";

/**
 * Session limiter — tracks accumulated active screen time today.
 * When the parent-set max is reached, locks the child portal with a
 * mandatory cool-down period before play resumes.
 *
 * Active time = time the page is visible. Hidden / minimized time is
 * NOT counted. State persists across navigation in localStorage.
 *
 * Aligns with AAP screen-time guidance: ≤1h/day for ages 3-5, ≤2h
 * for 6-8 (the parent picks within these bounds).
 */
const ACTIVE_KEY = "wt-session-active-min";
// Daily total — accumulates across cooldown cycles, only resets at
// midnight. Without this the parent dashboard's Healthy Habits widget
// was forever stuck at the per-session cap (e.g. always 45m) because
// ACTIVE_KEY resets to 0 after every cooldown and the server takes
// max(existing, new) — once 45 was synced, max(45, 0..45) is still 45.
const DAILY_KEY = "wt-session-daily-min";
const ACTIVE_DATE_KEY = "wt-session-date";
// Cool-down START timestamp. We compute the END live as
// `start + cfg.cooldownMinutes`. This makes the cool-down REACTIVE to
// parent setting changes — if the parent shortens cool-down from 15
// min to 1 min while the kid is locked, the lock lifts the moment the
// new (start + 1 min) elapses, instead of holding to a stale end-time
// baked in when the cap originally fired.
const COOLDOWN_START_KEY = "wt-session-cooldown-start";
// Legacy key — used to store the *end* timestamp directly. We migrate
// it to the start-based scheme on mount; remembered here only so we
// can clean it up.
const LEGACY_COOLDOWN_KEY = "wt-session-cooldown-until";
const BREAKS_KEY = "wt-session-breaks";
const LAST_SYNC_KEY = "wt-session-last-sync";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

/** Fire-and-forget upload of today's stats. Server upserts max values. */
async function syncToServer() {
  try {
    // Send the DAILY total, not the session counter — the session
    // counter is reset on every cooldown so it never exceeds the per-
    // session cap, and the server's Math.max upsert would freeze the
    // dashboard at that cap forever.
    const dailyMinutes = parseFloat(localStorage.getItem(DAILY_KEY) || "0");
    const breaksTaken = parseInt(localStorage.getItem(BREAKS_KEY) || "0", 10);
    const eyeBreaksTaken = parseInt(
      localStorage.getItem("wt-eyebreak-count") || "0",
      10
    );
    await fetch("/api/child/session-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        activeMinutes: Math.round(dailyMinutes),
        breaksTaken,
        eyeBreaksTaken,
        sessionsCount: 1,
      }),
    });
    localStorage.setItem(LAST_SYNC_KEY, String(Date.now()));
  } catch {}
}

export default function SessionLimiter() {
  const cfg = useScreenSafety();
  const [locked, setLocked] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  // Reset counter at midnight / on a new day. DAILY_KEY also resets
  // here (and ONLY here) so it represents true cumulative time today.
  useEffect(() => {
    const stored = localStorage.getItem(ACTIVE_DATE_KEY);
    if (stored !== todayStr()) {
      localStorage.setItem(ACTIVE_DATE_KEY, todayStr());
      localStorage.setItem(ACTIVE_KEY, "0");
      localStorage.setItem(DAILY_KEY, "0");
      localStorage.setItem(BREAKS_KEY, "0");
      localStorage.setItem("wt-eyebreak-count", "0");
    }
    // One-shot migration: legacy cool-down key stored an *end* time.
    // The new key stores the *start* so cool-down is reactive to
    // parent setting changes. Drop the legacy entry — kids who happen
    // to be in an active legacy cool-down at deploy time get released
    // (acceptable one-off).
    if (localStorage.getItem(LEGACY_COOLDOWN_KEY)) {
      localStorage.removeItem(LEGACY_COOLDOWN_KEY);
    }
  }, []);

  // Tick every 30s while visible — increments active minutes & checks limit.
  useEffect(() => {
    /** End timestamp = start + current cooldownMinutes. Recomputed on
     *  every check, so any parent setting change is honoured live. */
    function cooldownEnd(): number {
      const start = parseInt(
        localStorage.getItem(COOLDOWN_START_KEY) || "0",
        10
      );
      if (!start) return 0;
      return start + cfg.cooldownMinutes * 60_000;
    }

    function check() {
      const end = cooldownEnd();
      if (end && Date.now() < end) {
        setLocked(true);
        setCooldownLeft(Math.max(0, end - Date.now()));
        return;
      }
      if (end) {
        // Cool-down expired (or got retroactively shortened by a parent
        // setting change). Release the kid and reset the session counter.
        localStorage.removeItem(COOLDOWN_START_KEY);
        localStorage.setItem(ACTIVE_KEY, "0");
      }
      setLocked(false);
    }

    async function tickActive() {
      if (document.visibilityState !== "visible") return;
      // While locked, don't accumulate active time. Otherwise tickActive
      // would keep incrementing ACTIVE_KEY and re-fire the cap, extending
      // the cooldown indefinitely.
      if (Date.now() < cooldownEnd()) return;

      const cur = parseFloat(localStorage.getItem(ACTIVE_KEY) || "0");
      const next = cur + 0.5; // 30s = 0.5 min
      localStorage.setItem(ACTIVE_KEY, String(next));
      // Bump daily total in lockstep — same delta, but never reset by
      // cooldown so it accurately reflects total minutes today.
      const daily = parseFloat(localStorage.getItem(DAILY_KEY) || "0");
      localStorage.setItem(DAILY_KEY, String(daily + 0.5));
      if (next >= cfg.maxSessionMinutes) {
        // Cap reached. Pull the latest config so the BREAK count and any
        // server-side changes are honoured, but cool-down DURATION is
        // now applied dynamically on read — we just record when the
        // cool-down started.
        await refreshScreenSafetyNow();
        const breaks = parseInt(localStorage.getItem(BREAKS_KEY) || "0", 10);
        localStorage.setItem(BREAKS_KEY, String(breaks + 1));
        localStorage.setItem(COOLDOWN_START_KEY, String(Date.now()));
        syncToServer();
        check();
      }
    }

    check();
    const tickId = setInterval(tickActive, 30_000);
    // Cool-down countdown should update every second so the timer ticks
    // smoothly (00:42 → 00:41 → 00:40 …) instead of jumping by 5 seconds.
    const checkId = setInterval(check, 1_000);
    // Periodic upload to the server every 2 minutes so the parent
    // dashboard stays accurate even if the kid never hits the cap.
    const syncId = setInterval(syncToServer, 120_000);
    syncToServer(); // initial upload on mount
    return () => {
      clearInterval(tickId);
      clearInterval(checkId);
      clearInterval(syncId);
    };
  }, [cfg.maxSessionMinutes, cfg.cooldownMinutes]);

  if (!locked) return null;

  const minutes = Math.floor(cooldownLeft / 60_000);
  const seconds = Math.floor((cooldownLeft % 60_000) / 1000);

  return (
    <div className="fixed inset-0 z-[200] bg-[#3D3548] flex items-center justify-center p-6">
      <div className="bg-[#FDF9F0] rounded-[40px] border-4 border-[#F5C84B] shadow-2xl max-w-lg w-full p-10 text-center">
        <div className="text-7xl mb-4">☕</div>
        <h1 className="text-3xl font-black text-[#3D3548] mb-3">
          Time for a break!
        </h1>
        <p className="text-[#3D3548]/80 font-bold mb-6">
          You&apos;ve been playing for {cfg.maxSessionMinutes}{" "}
          {cfg.maxSessionMinutes === 1 ? "minute" : "minutes"}. Let your eyes
          and body rest. Stretch, drink some water, and play outside!
        </p>
        <div className="bg-[#F4ECDA] rounded-2xl py-4 px-6 inline-flex items-center gap-3 mb-6">
          <Coffee size={22} className="text-[#D9536C]" />
          <span className="font-black text-[#D9536C] text-2xl tabular-nums">
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </span>
        </div>
        <p className="text-xs text-[#3D3548]/60 font-bold uppercase tracking-wider">
          Come back when the timer hits zero
        </p>
      </div>
    </div>
  );
}
