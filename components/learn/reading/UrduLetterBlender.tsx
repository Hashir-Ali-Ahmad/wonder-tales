"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import type { CSSProperties } from "react";
import { playChime, playClick } from "@/lib/sounds";
import { speak } from "@/lib/speech-utils";

interface Props {
  /** Letters to blend, in reading order (string-index order). For
   *  Urdu this is right-to-left visually when laid out. Each letter
   *  renders in **isolated form** during tap phase. */
  letters: string[];
  /** Connected word — what the browser shapes via Nastaliq GSUB
   *  after the blend animation. */
  word: string;
  /** Theme colour per stage. */
  color: string;
  /** English meaning shown subtly under the word on the success reveal. */
  english?: string;
  /** Fires once the blend animation completes. */
  onBlendComplete?: () => void;
}

type Phase = "tap" | "blending" | "done";

/**
 * Urdu LetterBlender — the "letters change shape when they join"
 * teaching moment.
 *
 * Phase 1 (`tap`): Each letter shows in **isolated form** as a
 * separate tile, laid out RTL. Kid taps each → check appears →
 * tile pulses.
 *
 * Phase 2 (`blending`): Letter tiles slide inward to the centre,
 * scale down, and fade. (No font morph happens at this layer;
 * browser-level OpenType shaping handles per-glyph forms once we
 * render the connected string.)
 *
 * Phase 3 (`done`): A single big tile pops in with the full word
 * (`word` prop) — the browser's font shapes initial / medial /
 * final / isolated forms automatically. TTS speaks the word.
 */
export default function UrduLetterBlender({
  letters,
  word,
  color,
  english,
  onBlendComplete,
}: Props) {
  const [phase, setPhase] = useState<Phase>("tap");
  const [tapped, setTapped] = useState<Set<number>>(new Set());

  const onBlendCompleteRef = useRef(onBlendComplete);
  useEffect(() => {
    onBlendCompleteRef.current = onBlendComplete;
  }, [onBlendComplete]);

  const allTapped = tapped.size === letters.length;

  useEffect(() => {
    if (phase !== "tap" || !allTapped) return;
    const t1 = setTimeout(() => setPhase("blending"), 400);
    return () => clearTimeout(t1);
  }, [phase, allTapped]);

  useEffect(() => {
    if (phase !== "blending") return;
    const t1 = setTimeout(() => {
      playChime();
      speak(word, null, "ur-PK");
    }, 500);
    const t2 = setTimeout(() => {
      setPhase("done");
      onBlendCompleteRef.current?.();
    }, 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, word]);

  function handleTap(i: number) {
    if (phase !== "tap" || tapped.has(i)) return;
    const next = new Set(tapped);
    next.add(i);
    setTapped(next);
    playClick();
  }

  function replay() {
    playChime();
    speak(word, null, "ur-PK");
  }

  // Slide offsets for the blend animation. Layout direction is RTL,
  // so visually letter[0] sits on the right. We slide each toward
  // the centre of the row.
  const offsets = useMemo(() => {
    const centre = (letters.length - 1) / 2;
    // In RTL, increasing array index moves LEFT visually, so the
    // sign convention flips. Sliding to centre means: for letters
    // visually-right-of-centre (low index in RTL), translate LEFT;
    // visually-left-of-centre (high index), translate RIGHT.
    return letters.map((_, i) => (i - centre) * 60);
  }, [letters]);

  return (
    <div className="w-full flex flex-col items-center">
      {phase !== "done" && (
        <div
          className="flex items-center justify-center gap-2 sm:gap-3 md:gap-4 w-full max-w-md transition-opacity duration-300"
          style={{
            opacity: phase === "blending" ? 0.4 : 1,
            direction: "rtl",
          }}
          aria-label="Tap each letter"
        >
          {letters.map((letter, i) => {
            const isTapped = tapped.has(i);
            const tileStyle: CSSProperties = {
              background: isTapped ? color : "white",
              color: isTapped ? "white" : color,
              border: `3px solid ${color}`,
              width: "clamp(64px, 20vw, 110px)",
              height: "clamp(64px, 20vw, 110px)",
              // line-height 1 + paddingTop / paddingBottom centers
              // the glyph with ascender + descender breathing room
              // inside the tile. Letters remain fully visible.
              lineHeight: 1,
              paddingTop: "0.15em",
              paddingBottom: "0.45em",
              overflow: "hidden",
              boxShadow: isTapped
                ? `0 0 24px ${color}80`
                : "0 4px 8px rgba(0,0,0,0.08)",
              transform:
                phase === "blending"
                  ? `translateX(${offsets[i]}px) scale(0.55)`
                  : isTapped
                    ? "scale(1.08)"
                    : "scale(1)",
              // Slightly smaller font so deep-descender letters
              // (ع غ م ن س ش ل ی ے) fit cleanly.
              fontSize: "clamp(1.9rem, 8.5vw, 3.4rem)",
              transition: "all 300ms cubic-bezier(0.22, 1, 0.36, 1)",
            };
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleTap(i)}
                disabled={phase !== "tap"}
                className="relative rounded-2xl sm:rounded-3xl shadow-md flex items-center justify-center font-black select-none font-urdu active:scale-95"
                style={tileStyle}
                aria-pressed={isTapped}
                aria-label={`Letter ${letter}`}
              >
                <span dir="rtl">{letter}</span>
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

      {phase === "tap" && (
        <p
          className="font-urdu text-sm sm:text-base font-bold mt-3 text-center px-4"
          style={{ color, lineHeight: 1.7, direction: "rtl" }}
          aria-live="polite"
        >
          {tapped.size === 0
            ? "ہر حرف پر ٹیپ کریں"
            : tapped.size === letters.length
              ? "اب انہیں جوڑیں..."
              : `${letters.length - tapped.size} اور باقی ہیں`}
        </p>
      )}

      {phase === "done" && (
        <div className="flex flex-col items-center gap-3 animate-[wt-pop-in_500ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
          <div
            className="rounded-2xl sm:rounded-3xl shadow-lg px-6 sm:px-10 py-2 sm:py-4 font-black font-urdu select-none"
            style={{
              background: color,
              color: "white",
              fontSize: "clamp(2rem, 10vw, 4rem)",
              // line-height 1 + paddingTop/Bottom centers the
              // connected word so its tail sits inside the pill.
              lineHeight: 1,
              paddingTop: "0.15em",
              paddingBottom: "0.45em",
              boxShadow: `0 0 32px ${color}60, 0 8px 24px rgba(0,0,0,0.18)`,
              direction: "rtl",
            }}
            aria-label={`The word ${word}`}
          >
            {word}
          </div>
          {english && (
            <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070]">
              {english}
            </div>
          )}
          <button
            type="button"
            onClick={replay}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-black text-xs sm:text-sm shadow active:scale-95 transition-transform"
            style={{ background: "white", color, border: `2px solid ${color}30` }}
            aria-label="Say it again"
          >
            <Volume2 size={14} /> دوبارہ سنیں
          </button>
        </div>
      )}
    </div>
  );
}
