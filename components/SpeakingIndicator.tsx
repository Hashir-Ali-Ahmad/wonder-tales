"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { subscribeSpeaking } from "@/lib/speech-utils";

/**
 * Pulsing badge that appears in the corner whenever TTS is playing.
 * Three animated bars + a speaker icon make it obvious that audio
 * is happening even before the kid hears anything (network delay
 * on the proxy path can be 1-3 seconds).
 *
 * Mount once near the root of any page that triggers speech — it
 * subscribes to the global speaking state and renders only when active.
 */
export default function SpeakingIndicator({
  position = "bottom-left",
}: {
  position?: "bottom-left" | "bottom-right" | "top-left" | "top-right";
}) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return subscribeSpeaking(setSpeaking);
  }, []);

  if (!speaking) return null;

  const pos = {
    "bottom-left": { left: 16, bottom: 96 },
    "bottom-right": { right: 16, bottom: 96 },
    "top-left": { left: 16, top: 96 },
    "top-right": { right: 16, top: 96 },
  }[position];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Audio is playing"
      className="data-calm-hide"
      data-calm-hide
      style={{
        position: "fixed",
        zIndex: 8500,
        background: "#3D3548",
        color: "#FFD93D",
        borderRadius: "9999px",
        padding: "8px 14px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontWeight: 800,
        fontSize: "12px",
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        ...pos,
      }}
    >
      <Volume2 size={16} />
      <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 2, height: 14 }}>
        <Bar delay="0s" />
        <Bar delay="0.15s" />
        <Bar delay="0.3s" />
      </span>
      <span>Listening</span>
      <style jsx>{`
        @keyframes wt-bar-pulse {
          0%, 100% {
            transform: scaleY(0.4);
          }
          50% {
            transform: scaleY(1);
          }
        }
      `}</style>
    </div>
  );
}

function Bar({ delay }: { delay: string }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: 3,
        height: 14,
        background: "#FFD93D",
        borderRadius: 2,
        transformOrigin: "bottom",
        animation: "wt-bar-pulse 0.9s ease-in-out infinite",
        animationDelay: delay,
      }}
    />
  );
}
