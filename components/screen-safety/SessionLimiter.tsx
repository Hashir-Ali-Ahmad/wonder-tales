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
const COOLDOWN_KEY = "wt-session-cooldown-until";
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
  }, []);

  // Tick every 30s while visible — increments active minutes & checks limit.
  useEffect(() => {
    function check() {
      const cooldownUntil = parseInt(localStorage.getItem(COOLDOWN_KEY) || "0", 10);
      if (cooldownUntil && Date.now() < cooldownUntil) {
        setLocked(true);
        setCooldownLeft(Math.max(0, cooldownUntil - Date.now()));
        return;
      } else if (cooldownUntil) {
        localStorage.removeItem(COOLDOWN_KEY);
        localStorage.setItem(ACTIVE_KEY, "0");
      }
      setLocked(false);
    }

    async function tickActive() {
      if (document.visibilityState !== "visible") return;
      // While the lock screen is showing, do NOT accumulate active time.
      // Otherwise tickActive keeps incrementing ACTIVE_KEY and re-fires the
      // cap, extending the cooldown indefinitely.
      const cooldownUntil = parseInt(
        localStorage.getItem(COOLDOWN_KEY) || "0",
        10
      );
      if (cooldownUntil && Date.now() < cooldownUntil) return;

      const cur = parseFloat(localStorage.getItem(ACTIVE_KEY) || "0");
      const next = cur + 0.5; // 30s = 0.5 min
      localStorage.setItem(ACTIVE_KEY, String(next));
      // Bump daily total in lockstep — same delta, but never reset by
      // cooldown so it accurately reflects total minutes today.
      const daily = parseFloat(localStorage.getItem(DAILY_KEY) || "0");
      localStorage.setItem(DAILY_KEY, String(daily + 0.5));
      if (next >= cfg.maxSessionMinutes) {
        // Cap reached. Force a fresh read of the latest config from the
        // server BEFORE computing the cool-down — otherwise a parent
        // change made between polls would lock the kid for the old
        // (stale) cooldown duration.
        const fresh = await refreshScreenSafetyNow();
        const breaks = parseInt(localStorage.getItem(BREAKS_KEY) || "0", 10);
        localStorage.setItem(BREAKS_KEY, String(breaks + 1));
        const until = Date.now() + fresh.cooldownMinutes * 60_000;
        localStorage.setItem(COOLDOWN_KEY, String(until));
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
