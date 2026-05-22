"use client";

/**
 * OwlCompanion — Wonder the Owl as a persistent pet, not just a
 * done-modal decoration. Sits in the bottom-right corner of every
 * learn-pillar page and reacts to the kid's progress via the
 * JuiceProvider.
 *
 * Behaviours:
 *   • Idle: gentle bob in default mood
 *   • Correct answer (any mood from CELEBRATING_MOODS): pops up,
 *     shows reaction for ~1.6 s, returns to idle
 *   • Wrong answer: "thinking" mood for ~0.9 s (gentle, never
 *     disappointed)
 *   • Tap the owl anywhere: quick wave reaction
 *
 * All juice respects `body.calm-mode` — when set, the owl stops
 * reacting (stays in default pose) so sensory-sensitive kids get a
 * quiet experience.
 */

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { WonderOwl } from "@/components/Mascot";
import type { OwlMood, OwlOutfit } from "@/components/Mascot";
import { useJuice } from "./JuiceProvider";
import { useStarBank } from "@/lib/shop/useStarBank";

const REACTION_MS = 1600;

export default function OwlCompanion() {
  const { owlReaction, combo } = useJuice();
  const { equippedOwlOutfit } = useStarBank();
  const [mood, setMood] = useState<OwlMood>("default");
  const [bumpKey, setBumpKey] = useState(0);

  // Tap-the-owl manual wave.
  function handleTap() {
    setMood("waving");
    setBumpKey((k) => k + 1);
  }

  // Subscribe to provider events. New owlReaction.id → flash that
  // mood for REACTION_MS, then return to default.
  useEffect(() => {
    if (!owlReaction) return;
    setMood(owlReaction.mood);
    setBumpKey((k) => k + 1);
    const t = window.setTimeout(() => setMood("default"), REACTION_MS);
    return () => window.clearTimeout(t);
  }, [owlReaction]);

  // Bump triggers an entrance animation each reaction so the owl
  // "pops" visibly even if the mood happens to be the same as last.
  const wrapStyle: CSSProperties = {
    position: "fixed",
    bottom: "max(12px, env(safe-area-inset-bottom, 12px))",
    right: "max(12px, env(safe-area-inset-right, 12px))",
    zIndex: 80,
    pointerEvents: "auto",
  };

  return (
    <button
      key="owl-companion"
      type="button"
      onClick={handleTap}
      aria-label="Wonder the Owl — tap to wave"
      data-calm-hide
      className="group"
      style={wrapStyle}
    >
      <div
        key={bumpKey}
        className="relative transition-transform duration-300 group-hover:-rotate-3 group-active:scale-95"
        style={{
          animation:
            mood !== "default"
              ? "wt-pop-in 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both"
              : undefined,
          width: "clamp(56px, 12vw, 80px)",
          height: "clamp(56px, 12vw, 80px)",
        }}
      >
        <WonderOwl
          mood={mood}
          size={80}
          outfit={(equippedOwlOutfit as OwlOutfit) || ""}
          className="w-full h-full drop-shadow-lg"
        />
        {/* Combo badge — only shown when combo ≥ 2 so it stays out of
            the way for first-tap interactions. */}
        {combo >= 2 && (
          <span
            className="absolute -top-1 -left-1 inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-black bg-[#FFD93D] text-[#3D3548] shadow"
            style={{ minWidth: 22 }}
            aria-label={`Combo ${combo}`}
          >
            🔥{combo}
          </span>
        )}
      </div>
    </button>
  );
}
