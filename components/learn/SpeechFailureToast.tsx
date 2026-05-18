"use client";

/**
 * SpeechFailureToast — auto-dismissing toast that pops up the first
 * time TTS fails on a page. Tells the kid the sound didn't work and
 * to try again. Without this the kid taps the speaker icon, hears
 * nothing, and thinks the app is broken.
 *
 * Renders nothing by default. Subscribes to `subscribeSpeechFailure`
 * from speech-utils — the failure listener bumps `lastFailure` and
 * we show the toast for ~4 s.
 *
 * Throttled: only one toast every 8 s even if many failures fire.
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Volume2 } from "lucide-react";
import { subscribeSpeechFailure } from "@/lib/speech-utils";

const SHOW_MS = 4000;
const THROTTLE_MS = 8000;

export default function SpeechFailureToast() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let lastShown = 0;
    let timer: number | null = null;
    const unsubscribe = subscribeSpeechFailure((when) => {
      if (when - lastShown < THROTTLE_MS) return;
      lastShown = when;
      setVisible(true);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), SHOW_MS);
    });
    return () => {
      unsubscribe();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  if (!visible || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="alert"
      aria-live="polite"
      style={{
        position: "fixed",
        top: "max(16px, env(safe-area-inset-top, 16px))",
        left: 0,
        right: 0,
        zIndex: 9300,
        display: "flex",
        justifyContent: "center",
        padding: "0 1rem",
        pointerEvents: "none",
      }}
    >
      <div
        className="bg-white rounded-2xl shadow-lg px-4 py-2.5 flex items-center gap-2 max-w-md"
        style={{
          pointerEvents: "auto",
          animation: "wt-pop-in 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
          border: "2px solid #F59E0B",
        }}
      >
        <span
          className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
          style={{ background: "#FEF3C7" }}
          aria-hidden
        >
          <Volume2 size={14} className="text-[#A16207]" />
        </span>
        <div className="text-xs sm:text-sm font-bold text-[#3D3548] leading-tight">
          Sound didn&apos;t play. Tap the speaker again.
        </div>
      </div>
    </div>,
    document.body,
  );
}
