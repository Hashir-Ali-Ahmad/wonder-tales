"use client";

/**
 * MysteryBox — chest that drops when the kid hits a combo milestone
 * (every 10 correct by default). Tapping it opens a reveal modal
 * with a randomly-picked reward: sticker, star coins, owl outfit
 * teaser, or a "good kid" certificate.
 *
 * For v6.6 first cut the rewards are visual only — no economy
 * persistence yet. Star bank wiring lands in v6.7.
 *
 * The chest appears for ~8 s after a milestone; if the kid doesn't
 * tap, it gently dismisses itself (no nag). Calm-mode skips the box
 * entirely.
 */

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Sparkles, X } from "lucide-react";
import { useJuice } from "./JuiceProvider";
import { playFanfare } from "@/lib/sounds";

const REWARDS = [
  { emoji: "✨", label: "Sparkle Boost", color: "#FFD93D" },
  { emoji: "🌟", label: "Gold Star", color: "#F59E0B" },
  { emoji: "🎖️", label: "Good Kid Badge", color: "#16A34A" },
  { emoji: "🦉", label: "Owl Outfit Hint", color: "#7C3AED" },
  { emoji: "📿", label: "Bonus Sticker", color: "#DB2777" },
  { emoji: "🎁", label: "Surprise Gift", color: "#0EA5E9" },
];

export default function MysteryBox() {
  const { mysteryBox } = useJuice();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [opened, setOpened] = useState(false);

  // Show the chest icon when a milestone fires; auto-dismiss after 8s.
  useEffect(() => {
    if (!mysteryBox) return;
    setActiveId(mysteryBox.id);
    setOpened(false);
    const t = window.setTimeout(() => setActiveId(null), 8000);
    return () => window.clearTimeout(t);
  }, [mysteryBox]);

  // Deterministic reward pick per event id so the modal doesn't
  // change between mount and re-render.
  const reward = useMemo(() => {
    if (activeId === null) return null;
    return REWARDS[activeId % REWARDS.length];
  }, [activeId]);

  if (activeId === null || !mysteryBox) return null;

  function handleOpen() {
    if (opened) return;
    setOpened(true);
    playFanfare();
  }

  function handleDismiss() {
    setActiveId(null);
  }

  // Mounted-guard for SSR portals.
  if (typeof document === "undefined") return null;

  return createPortal(
    <div data-calm-hide aria-live="polite">
      {/* The chest icon, floating bottom-left so it doesn't fight the
          owl in the bottom-right. */}
      {!opened && (
        <button
          type="button"
          onClick={handleOpen}
          aria-label="Open the surprise box"
          style={{
            position: "fixed",
            bottom: "max(20px, env(safe-area-inset-bottom, 20px))",
            left: "max(16px, env(safe-area-inset-left, 16px))",
            zIndex: 81,
            background: "transparent",
            border: 0,
            cursor: "pointer",
          }}
        >
          <div
            className="flex items-center justify-center rounded-full shadow-lg"
            style={{
              background: "linear-gradient(135deg, #FFD93D 0%, #F97316 100%)",
              width: "clamp(56px, 12vw, 80px)",
              height: "clamp(56px, 12vw, 80px)",
              fontSize: "clamp(28px, 6vw, 40px)",
              animation:
                "wt-pop-in 480ms cubic-bezier(0.34, 1.56, 0.64, 1) both, wt-bounce 1800ms ease-in-out infinite 600ms",
              boxShadow: "0 0 32px rgba(245, 158, 11, 0.6)",
              // GPU-promote the infinite bounce so it doesn't pin the
              // main thread while the kid is dragging tiles around.
              willChange: "transform",
              transform: "translateZ(0)",
            }}
            aria-hidden
          >
            🎁
          </div>
        </button>
      )}

      {opened && reward && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={handleDismiss}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(45, 53, 78, 0.78)",
            zIndex: 9400,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl text-center p-6 sm:p-8"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,217,61,0.18) 100%)",
              boxShadow:
                "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
              animation:
                "wt-pop-in 480ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
            }}
          >
            <button
              onClick={handleDismiss}
              aria-label="Close"
              style={{
                position: "absolute",
                top: -12,
                right: -12,
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                color: "#3D3548",
              }}
            >
              <X size={18} />
            </button>
            <div
              className="flex items-center justify-center mx-auto rounded-full shadow-lg mb-2"
              style={{
                background: `${reward.color}22`,
                width: "clamp(96px, 24vw, 140px)",
                height: "clamp(96px, 24vw, 140px)",
                fontSize: "clamp(56px, 14vw, 84px)",
                animation:
                  "wt-pop-in 600ms cubic-bezier(0.34, 1.56, 0.64, 1) 100ms both",
              }}
              aria-hidden
            >
              {reward.emoji}
            </div>
            <h3
              className="text-xl sm:text-2xl font-black mt-1"
              style={{ color: reward.color }}
            >
              {reward.label}
            </h3>
            <p className="text-sm font-bold text-[#707070] mt-2 px-2">
              You hit a 10-streak! Keep going — more surprises ahead.
            </p>
            <div className="flex items-center justify-center gap-1 mt-3" aria-hidden>
              {[0, 1, 2].map((i) => (
                <Sparkles
                  key={i}
                  className="text-[#FFD93D]"
                  fill="#FFD93D"
                  size={22}
                />
              ))}
            </div>
            <button
              onClick={handleDismiss}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              Keep going!
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
