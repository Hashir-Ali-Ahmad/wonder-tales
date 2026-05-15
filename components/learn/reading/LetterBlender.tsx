"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import { playChime, playClick } from "@/lib/sounds";
import { speak } from "@/lib/speech-utils";

interface Props {
  /** Letters to blend, e.g. ["c", "a", "t"]. */
  letters: string[];
  /** The full word for TTS playback, e.g. "cat". */
  word: string;
  /** Theme colour (per vowel group). */
  color: string;
  /** Fires once the blend animation has completed. */
  onBlendComplete?: () => void;
}

type Phase = "tap" | "blending" | "done";

/**
 * Tap-each-letter → blend into word.
 *
 * Phase 1 (`tap`): Letter tiles render in a row. Tap each one and it
 * pulses + speaks its name + earns a check. When the last letter is
 * tapped, the blender auto-advances to `blending`.
 *
 * Phase 2 (`blending`): Letter tiles animate sliding inward toward
 * the centre, scaling down slightly, then **fuse** into a single
 * full-word tile that pops in. TTS speaks the blended word.
 *
 * Phase 3 (`done`): The full word stays on screen with a "say it again"
 * button. `onBlendComplete` fires once on entry so the parent page can
 * reveal the emoji / Urdu translation / "I learnt this" button.
 *
 * Layout is mobile-first responsive — letter tiles flex-shrink down
 * to ~56px on the smallest phones and grow to ~120px on tablets+.
 */
export default function LetterBlender({
  letters,
  word,
  color,
  onBlendComplete,
}: Props) {
  const [phase, setPhase] = useState<Phase>("tap");
  const [tapped, setTapped] = useState<Set<number>>(new Set());

  // Stash callback in a ref so blend-phase timers don't restart when
  // the parent re-renders (which would re-create the callback identity
  // and cancel/re-schedule the 900ms timer mid-animation). Sync via
  // effect (React forbids ref mutation during render).
  const onBlendCompleteRef = useRef(onBlendComplete);
  useEffect(() => {
    onBlendCompleteRef.current = onBlendComplete;
  }, [onBlendComplete]);

  const allTapped = tapped.size === letters.length;

  // Auto-advance into blending phase once every letter has been tapped.
  useEffect(() => {
    if (phase !== "tap" || !allTapped) return;
    const t1 = setTimeout(() => setPhase("blending"), 400);
    return () => clearTimeout(t1);
  }, [phase, allTapped]);

  // Once blending starts, run the timed sequence and then call back.
  // Only `phase` and `word` as deps — `onBlendComplete` lives in a ref
  // so this effect doesn't fire spuriously on parent re-renders.
  useEffect(() => {
    if (phase !== "blending") return;
    // Slight delay so the slide-in animation can complete before we
    // speak the full word — feels coordinated rather than sound-first.
    const t1 = setTimeout(() => {
      playChime();
      speak(word, null, "en-US");
    }, 500);
    const t2 = setTimeout(() => {
      setPhase("done");
      onBlendCompleteRef.current?.();
    }, 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, word]);

  function handleTapLetter(i: number) {
    if (phase !== "tap" || tapped.has(i)) return;
    const next = new Set(tapped);
    next.add(i);
    setTapped(next);
    // UI click only — no phoneme TTS. The kid hears the full blended
    // word once all letters are tapped; speaking individual letters
    // here was confusing kids who expected the whole word.
    playClick();
  }

  function replayWord() {
    playChime();
    speak(word, null, "en-US");
  }

  // Per-letter slide-in animation: as letters fuse, each one translates
  // toward the centre by an amount proportional to its distance from
  // centre. We compute that distance here so the animation feels right
  // for both 3-letter and (future) 4-letter words.
  const letterOffsets = useMemo(() => {
    const centre = (letters.length - 1) / 2;
    return letters.map((_, i) => (centre - i) * 60);
  }, [letters]);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Letter row — visible in tap + blending phases */}
      {phase !== "done" && (
        <div
          className="flex items-center justify-center gap-2 sm:gap-3 md:gap-4 w-full max-w-md transition-opacity duration-300"
          style={{ opacity: phase === "blending" ? 0.4 : 1 }}
          aria-label="Tap each letter to hear its sound"
        >
          {letters.map((letter, i) => {
            const isTapped = tapped.has(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleTapLetter(i)}
                disabled={phase !== "tap"}
                className="relative rounded-2xl sm:rounded-3xl shadow-md flex items-center justify-center font-black uppercase select-none transition-all duration-300 active:scale-95"
                style={{
                  background: isTapped ? color : "white",
                  color: isTapped ? "white" : color,
                  border: `3px solid ${color}`,
                  width: "clamp(60px, 22vw, 110px)",
                  height: "clamp(60px, 22vw, 110px)",
                  fontSize: "clamp(2rem, 9vw, 3.75rem)",
                  lineHeight: 1,
                  transform:
                    phase === "blending"
                      ? `translateX(${letterOffsets[i]}px) scale(0.6)`
                      : isTapped
                        ? "scale(1.08)"
                        : "scale(1)",
                  boxShadow: isTapped
                    ? `0 0 24px ${color}80`
                    : "0 4px 8px rgba(0,0,0,0.08)",
                }}
                aria-pressed={isTapped}
                aria-label={`Letter ${letter.toUpperCase()}`}
              >
                {letter}
                {isTapped && phase === "tap" && (
                  <span
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white shadow flex items-center justify-center"
                    style={{ color }}
                    aria-hidden
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Tap hint */}
      {phase === "tap" && (
        <p
          className="text-xs sm:text-sm font-bold mt-3 text-center px-4"
          style={{ color }}
          aria-live="polite"
        >
          {tapped.size === 0
            ? "Tap each letter →"
            : tapped.size === letters.length
              ? "Now let's blend them..."
              : `${letters.length - tapped.size} more to tap`}
        </p>
      )}

      {/* Full-word reveal — phase: done */}
      {phase === "done" && (
        <div className="flex flex-col items-center gap-3 animate-[wt-pop-in_500ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
          <div
            className="rounded-2xl sm:rounded-3xl shadow-lg px-6 sm:px-10 py-3 sm:py-5 font-black uppercase select-none"
            style={{
              background: color,
              color: "white",
              fontSize: "clamp(2.5rem, 11vw, 4.5rem)",
              lineHeight: 1.1,
              letterSpacing: "0.05em",
              boxShadow: `0 0 32px ${color}60, 0 8px 24px rgba(0,0,0,0.18)`,
            }}
          >
            {word}
          </div>
          <button
            type="button"
            onClick={replayWord}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-black text-xs sm:text-sm shadow active:scale-95 transition-transform"
            style={{ background: "white", color, border: `2px solid ${color}30` }}
          >
            <Volume2 size={14} /> Say it again
          </button>
        </div>
      )}
    </div>
  );
}
