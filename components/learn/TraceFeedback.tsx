"use client";

import { useEffect } from "react";
import { Star, RefreshCcw, ArrowRight, Check } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import { ConfettiBurst } from "@/components/Celebration";
import { playChime, playFanfare } from "@/lib/sounds";
import type { TraceScore } from "@/lib/learn/path-matching";

interface Props {
  /** The result from TraceCanvas. null = no attempt yet (panel hidden). */
  result: TraceScore | null;
  /** Letter the kid was tracing — used in the success copy. */
  glyph: string;
  /** Optional example word ("A is for Apple"). */
  exampleWord?: string;
  exampleEmoji?: string;
  onRetry: () => void;
  onNext?: () => void;
  /** True when this is the final glyph in the set — flips the CTA from
   *  "Next Letter" to "Finish" so the kid lands on the completed grid
   *  instead of looping back to the start. */
  isLast?: boolean;
  /** Used in the CTA copy ("Next Letter" vs "Next Number"). */
  noun?: "letter" | "number";
}

/**
 * Feedback panel shown after the kid releases their last stroke. Three-tier
 * star rating, mascot in the matching mood, retry + next buttons. Sound
 * + confetti are calm-mode aware.
 */
export default function TraceFeedback({
  result,
  glyph,
  exampleWord,
  exampleEmoji,
  onRetry,
  onNext,
  isLast = false,
  noun = "letter",
}: Props) {
  // One-shot celebration sound + confetti when result arrives.
  useEffect(() => {
    if (!result) return;
    const calm =
      typeof document !== "undefined" &&
      document.body.classList.contains("calm-mode");
    if (calm) return;
    if (result.stars === 3) playFanfare();
    else if (result.stars >= 1) playChime();
  }, [result]);

  if (!result) return null;

  const calm =
    typeof document !== "undefined" &&
    document.body.classList.contains("calm-mode");

  const headline =
    result.stars === 3
      ? "Perfect!"
      : result.stars === 2
        ? "Great job!"
        : result.stars === 1
          ? "Nice try!"
          : "Let's try again";

  const subline =
    result.stars >= 2
      ? exampleWord
      : "Watch the arrow and follow the dotted path.";

  const mood =
    result.stars === 3
      ? "celebrating"
      : result.stars === 2
        ? "proud"
        : result.stars === 1
          ? "default"
          : "thinking";

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative p-6 sm:p-7 text-center"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.6) 100%)",
        backdropFilter: "blur(18px) saturate(180%)",
        WebkitBackdropFilter: "blur(18px) saturate(180%)",
        border: "1px solid rgba(255, 255, 255, 0.6)",
        borderRadius: "24px",
        boxShadow:
          "0 18px 40px -14px rgba(45, 67, 86, 0.22), 0 4px 14px -4px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.85)",
      }}
    >
      {result.stars === 3 && !calm && <ConfettiBurst trigger={true} />}

      <div className="flex flex-col items-center gap-3">
        <div data-calm-hide className="flex-shrink-0">
          <WonderOwl size={64} mood={mood} />
        </div>

        <h3 className="text-2xl sm:text-3xl font-black text-[#3D3548]">
          {headline}
        </h3>

        {/* Stars */}
        <div className="flex items-center gap-1.5" aria-label={`${result.stars} of 3 stars`}>
          {[1, 2, 3].map((n) => {
            const filled = n <= result.stars;
            return (
              <Star
                key={n}
                size={32}
                strokeWidth={2.5}
                className={
                  filled
                    ? "text-[#FFD93D] drop-shadow-[0_2px_6px_rgba(255,217,61,0.55)]"
                    : "text-[#E5E5E5]"
                }
                fill={filled ? "currentColor" : "none"}
              />
            );
          })}
          {/* Color-blind shape badges so feedback isn't colour-only */}
          <span className="ml-2 text-xs font-black text-[#707070] uppercase tracking-widest">
            {result.stars}/3
          </span>
        </div>

        {/* Sub-line */}
        {subline && (
          <p className="text-sm sm:text-base font-bold text-[#707070] flex items-center gap-2">
            {exampleEmoji && result.stars >= 2 && (
              <span className="text-2xl" aria-hidden="true">
                {exampleEmoji}
              </span>
            )}
            {subline}
          </p>
        )}

        {/* Score detail (small, parent-readable) */}
        <p className="text-[10px] font-bold text-[#A0A0A0] uppercase tracking-widest">
          Letter {glyph} · {result.composite}% accuracy
          {result.passed && <span className="ml-2 text-green-600 inline-flex items-center gap-1"><Check size={11} /> passed</span>}
        </p>

        {/* Action buttons */}
        <div className="flex gap-2 sm:gap-3 mt-2">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 bg-white border-2 border-[#E5E5E5] hover:border-[#3D3548] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm shadow-sm active:scale-95 transition-all"
          >
            <RefreshCcw size={16} /> Try Again
          </button>
          {onNext && result.passed && (
            <button
              onClick={onNext}
              className="inline-flex items-center gap-2 text-white px-5 py-3 rounded-2xl font-black text-sm active:scale-95 transition-all"
              style={{
                background: isLast
                  ? "linear-gradient(135deg, #34D399 0%, #10B981 50%, #059669 100%)"
                  : "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
                boxShadow: isLast
                  ? "0 10px 26px -8px rgba(16, 185, 129, 0.55), inset 0 1px 0 rgba(255,255,255,0.3)"
                  : "0 10px 26px -8px rgba(217, 83, 108, 0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
                textShadow: "0 1px 2px rgba(0,0,0,0.18)",
              }}
            >
              {isLast ? (
                <>
                  <Check size={16} /> Finish
                </>
              ) : (
                <>
                  Next {noun === "number" ? "Number" : "Letter"}{" "}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
