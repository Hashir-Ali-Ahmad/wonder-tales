"use client";

import { useEffect, useState } from "react";
import { Move } from "lucide-react";
import { useScreenSafety } from "./useScreenSafety";

/**
 * Posture / distance reminder.
 * Opt-in via parent settings. We deliberately do NOT use the webcam
 * by default — that is invasive for kids and triggers permission
 * pop-ups every visit. Instead we issue a friendly "sit back" nudge
 * every 8 minutes of active screen time. AAO suggests a viewing
 * distance of ~50 cm (about an arm's length) for screens.
 */
const NUDGE_EVERY = 8 * 60 * 1000;
const KEY = "wt-distance-last";
const SHOW_MS = 6_000;

export default function DistanceWarning() {
  const cfg = useScreenSafety();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!cfg.distanceWarningEnabled) return;

    function maybe() {
      if (document.visibilityState !== "visible") return;
      const last = parseInt(localStorage.getItem(KEY) || "0", 10);
      const now = Date.now();
      if (!last) {
        localStorage.setItem(KEY, String(now));
        return;
      }
      if (now - last >= NUDGE_EVERY) {
        setShow(true);
        localStorage.setItem(KEY, String(now));
        setTimeout(() => setShow(false), SHOW_MS);
      }
    }

    const id = setInterval(maybe, 30_000);
    maybe();
    return () => clearInterval(id);
  }, [cfg.distanceWarningEnabled]);

  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl px-5 py-3 shadow-xl border-2 animate-in slide-in-from-top duration-500"
      style={{ background: "#FDF9F0", borderColor: "#F5C84B" }}
    >
      <span
        className="w-9 h-9 rounded-full flex items-center justify-center"
        style={{ background: "#F5C84B" }}
      >
        <Move size={18} style={{ color: "#3D3548" }} />
      </span>
      <div>
        <p className="font-black text-sm" style={{ color: "#3D3548" }}>
          Sit back a little! 📏
        </p>
        <p className="text-xs font-bold" style={{ color: "#707070" }}>
          Keep the screen about an arm&apos;s length away.
        </p>
      </div>
    </div>
  );
}
