"use client";

import { useEffect } from "react";
import { Headphones, Square } from "lucide-react";

/**
 * Listen-only mode — dims the screen and shows only a stop button.
 * Lets the child rest their eyes while audio narration plays.
 *
 * Caller is responsible for actually starting/stopping TTS via the
 * `onStop` callback. The overlay itself just owns the UI.
 */
export default function ListenOnlyOverlay({
  active,
  onStop,
}: {
  active: boolean;
  onStop: () => void;
}) {
  useEffect(() => {
    if (!active) return;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onStop();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [active, onStop]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center p-6 text-center"
      style={{
        zIndex: 9999,
        background: "#1B1438",
      }}
    >
      <div
        className="w-32 h-32 rounded-full flex items-center justify-center mb-8"
        style={{ background: "rgba(245,200,75,0.2)" }}
      >
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center animate-pulse"
          style={{ background: "#F5C84B" }}
        >
          <Headphones size={48} style={{ color: "#3D3548" }} />
        </div>
      </div>
      <h2 className="text-3xl font-black mb-2" style={{ color: "#FFFFFF" }}>
        Listening…
      </h2>
      <p className="font-bold mb-1" style={{ color: "rgba(255,255,255,0.85)" }}>
        Close your eyes and listen.
      </p>
      <p className="text-sm font-bold mb-10" style={{ color: "rgba(255,255,255,0.6)" }}>
        Resting your eyes is good for them!
      </p>
      <button
        onClick={onStop}
        className="flex items-center gap-3 px-8 py-4 rounded-full font-black text-lg shadow-2xl transition-colors active:scale-95"
        style={{ background: "#D9536C", color: "#FFFFFF" }}
      >
        <Square size={20} fill="currentColor" />
        Stop &amp; Show Story
      </button>
    </div>
  );
}
