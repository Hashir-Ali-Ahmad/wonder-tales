"use client";

import { useEffect, useState } from "react";
import { useScreenSafety } from "./useScreenSafety";

/**
 * Blink reminder for reading-heavy pages (stories, books).
 * After 90 seconds of inactivity (no scroll, no click) the user gets a
 * brief animated nudge — kids blink ~50% less while screen-reading,
 * which is a primary cause of dry-eye in children.
 *
 * Mount only on reader pages; auto-dismisses after 4 seconds.
 */
const TRIGGER_MS = 90_000;
const SHOW_MS = 4_000;

export default function BlinkReminder() {
  const cfg = useScreenSafety();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!cfg.blinkReminderEnabled) return;

    let lastActivity = Date.now();
    let timer: ReturnType<typeof setTimeout> | null = null;

    function bump() {
      lastActivity = Date.now();
    }

    function tick() {
      if (document.visibilityState === "visible" && Date.now() - lastActivity >= TRIGGER_MS) {
        setShow(true);
        lastActivity = Date.now();
        setTimeout(() => setShow(false), SHOW_MS);
      }
      timer = setTimeout(tick, 5_000);
    }

    window.addEventListener("scroll", bump, { passive: true });
    window.addEventListener("click", bump);
    window.addEventListener("keydown", bump);
    timer = setTimeout(tick, 5_000);

    return () => {
      window.removeEventListener("scroll", bump);
      window.removeEventListener("click", bump);
      window.removeEventListener("keydown", bump);
      if (timer) clearTimeout(timer);
    };
  }, [cfg.blinkReminderEnabled]);

  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-24 right-6 z-50 bg-[#FFFDD0] border-2 border-[#F5C84B] rounded-2xl shadow-xl px-5 py-3 flex items-center gap-3 animate-in slide-in-from-right duration-500"
    >
      <span className="text-2xl">😉</span>
      <p className="font-bold text-[#3D3548] text-sm">
        Don&apos;t forget to blink!
      </p>
    </div>
  );
}
