"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Check, RefreshCcw, Sparkles, Volume2, X } from "lucide-react";
import { speak } from "@/lib/speech-utils";
import { playChime, playBoop, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import type { VocabItem } from "@/lib/learn/vocab/types";

interface Props {
  items: VocabItem[];
  themeColor: string;
  hubHref?: string;
  /** Fired once per question with the kid's first-attempt result.
   *  Page uses this to POST progress to /api/child/progress so it
   *  lands in the parent dashboard's "Today" snapshot. */
  onAnswer?: (item: VocabItem, correct: boolean) => void;
}

interface Question {
  answer: VocabItem;
  options: VocabItem[];
}

const ROUND_SIZE = 8;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Build a round of questions. Each subject appears at most once per
 * round (no repeats — that was the confusables bug from v1.5). If the
 * topic has fewer items than ROUND_SIZE, every item gets one question.
 */
function buildRound(items: VocabItem[]): Question[] {
  const subjects = shuffle(items).slice(0, Math.min(ROUND_SIZE, items.length));
  return subjects.map((answer) => {
    const distractorPool = items.filter((i) => i.id !== answer.id);
    const distractors = shuffle(distractorPool).slice(0, 3);
    const options = shuffle([answer, ...distractors]);
    return { answer, options };
  });
}

/**
 * Matching mode for §3.2 vocabulary.
 *
 * Flow per question:
 *   1. TTS plays the target word ("Lion") on mount.
 *   2. Kid sees 4 emoji cards — taps the one that matches.
 *   3. Right (first try) → green ring + chime + advance after 700ms.
 *   4. Wrong → red shake + boop, lock options, reveal correct one,
 *      advance after 1.5s. The kid still SEES the right answer so
 *      they learn from the miss instead of just being failed.
 *
 * Scoring: only first-attempt correctness counts. Per-question result
 * is forwarded to onAnswer so the page can log "vocab:animals:lion"
 * to learningHistory.
 */
export default function VocabMatchGame({
  items,
  themeColor,
  hubHref = "/child/learn",
  onAnswer,
}: Props) {
  const [questions, setQuestions] = useState<Question[]>(() => buildRound(items));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const firstAttemptRef = useRef(true);
  const [showConfetti, setShowConfetti] = useState(false);
  // SSR-safe portal gate — createPortal needs `document` which only
  // exists in the browser. Same pattern as RowCompleteCelebration.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const q = questions[idx];
  const total = questions.length;

  // Auto-play target word on each new question. Mirrors PhonemeQuestion's
  // 80ms tick — without it the speak() races with the question's mount
  // paint on iOS PWAs and silently drops.
  useEffect(() => {
    if (!q || done) return;
    setPicked(null);
    setRevealed(false);
    firstAttemptRef.current = true;
    const t = setTimeout(() => speak(q.answer.en, null, "en-US"), 80);
    return () => clearTimeout(t);
  }, [q, done]);

  // Final fanfare + confetti when round completes. The 700ms gate
  // gives the green ring on the last correct answer time to show
  // before the results screen takes over.
  useEffect(() => {
    if (!done) return;
    playFanfare();
    setShowConfetti(true);
    const t = setTimeout(() => setShowConfetti(false), 1400);
    return () => clearTimeout(t);
  }, [done]);

  function listenAgain() {
    if (q) speak(q.answer.en, null, "en-US");
  }

  function pick(item: VocabItem) {
    if (revealed || !q) return;
    setPicked(item.id);
    const correct = item.id === q.answer.id;
    if (correct) {
      playChime();
      setRevealed(true);
      const wasFirst = firstAttemptRef.current;
      if (wasFirst) setScore((s) => s + 1);
      onAnswer?.(q.answer, wasFirst);
      setTimeout(advance, 700);
    } else {
      playBoop();
      firstAttemptRef.current = false;
      setTimeout(() => setRevealed(true), 350);
      // Log the miss too — onAnswer's `correct` is false. The API
      // route still records this attempt against the item (so the
      // parent sees today's effort) but won't bump mastery.
      setTimeout(() => {
        onAnswer?.(q.answer, false);
        advance();
      }, 1500);
    }
  }

  function advance() {
    if (idx + 1 >= total) {
      setDone(true);
    } else {
      setIdx((i) => i + 1);
    }
  }

  function restart() {
    setQuestions(buildRound(items));
    setIdx(0);
    setScore(0);
    setPicked(null);
    setRevealed(false);
    setDone(false);
  }

  if (!q) return null;

  // Pre-compute result data so it's available for the portal modal —
  // rendered whenever `done` flips true. The question screen stays
  // mounted underneath so the modal feels like an overlay on top of
  // the just-completed round (matches the tracing module's pattern).
  const pct = Math.round((score / total) * 100);
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
  const mood: "celebrating" | "proud" | "thinking" =
    stars === 3 ? "celebrating" : stars === 2 ? "proud" : "thinking";

  // ── Question screen ──────────────────────────────────────────────
  // The question screen stays mounted even after `done` flips so the
  // result modal feels like an overlay on top of the just-completed
  // round (matches the tracing module's TraceLetterModal pattern).
  // Whole question card claims the full slot height. Header + word
  // are flex-shrink-0; the option grid is flex-1 so it absorbs the
  // remaining space (no aspect-square — tiles size to grid cell).
  // Tiles use grid-rows-2 on phone (2×2) and grid-rows-1 on tablet+
  // (1×4 single row) so the deck always fits 100vh between the
  // PageHeader and FinishBar without the FinishBar overlapping cards.
  return (
    <>
    <div
      className="relative max-w-2xl w-full h-full flex flex-col p-3 sm:p-4 rounded-2xl sm:rounded-3xl mx-auto"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)",
        border: "1px solid rgba(255, 255, 255, 0.7)",
        boxShadow: "0 18px 40px -14px rgba(45, 67, 86, 0.25)",
      }}
    >
      <div className="flex-shrink-0 flex items-center justify-between mb-2 sm:mb-3">
        <span className="text-[10px] font-black uppercase tracking-widest text-[#707070] whitespace-nowrap">
          Q {idx + 1} of {total}
        </span>
        <div
          className="h-1.5 flex-1 ml-3 rounded-full bg-[#F4ECDA] overflow-hidden"
          aria-hidden
        >
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${((idx + 1) / total) * 100}%`,
              background: themeColor,
            }}
          />
        </div>
      </div>

      <div className="flex-shrink-0 flex items-center justify-center gap-2 mb-2 sm:mb-3">
        <h2 className="text-xs sm:text-base md:text-lg font-black text-[#3D3548] text-center leading-tight">
          Tap the picture for the word!
        </h2>
        <button
          onClick={listenAgain}
          className="inline-flex items-center gap-1 sm:gap-1.5 bg-[#FFD93D] text-[#3D3548] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl font-black text-[11px] sm:text-sm shadow-md active:scale-95 hover:bg-[#F5C84B] transition-colors flex-shrink-0"
          aria-label={`Listen — ${q.answer.en}`}
        >
          <Volume2 size={14} className="sm:w-4 sm:h-4" />
          <span>Listen</span>
        </button>
      </div>

      {/* The target word is shown in big print under the prompt so
          early readers can match it visually too — multimodal cue. */}
      <div className="flex-shrink-0 text-center mb-2 sm:mb-3">
        <span
          className="font-black"
          style={{
            color: q.answer.color,
            fontSize: "clamp(1.25rem, 3.5vh, 2rem)",
          }}
        >
          {q.answer.en}
        </span>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 sm:grid-cols-4 sm:grid-rows-1 gap-2 sm:gap-3">
        {q.options.map((opt) => {
          const isPicked = picked === opt.id;
          const isAnswer = opt.id === q.answer.id;
          let state: "idle" | "correct" | "wrong" = "idle";
          if (revealed) {
            if (isAnswer) state = "correct";
            else if (isPicked) state = "wrong";
          }
          return (
            <button
              key={opt.id}
              onClick={() => pick(opt)}
              disabled={revealed}
              className={`relative min-h-0 rounded-2xl border-2 bg-white flex flex-col items-center justify-center gap-1 sm:gap-1.5 active:scale-95 transition-all overflow-hidden ${
                state === "correct"
                  ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                  : state === "wrong"
                    ? "border-[#D9536C] shadow-[0_0_0_3px_rgba(217,83,108,0.18)] sticker-shake"
                    : "border-[#E5E5E5] hover:border-[#FFD93D]"
              } ${revealed && state === "idle" ? "opacity-55" : ""}`}
              aria-label={opt.en}
            >
              <div
                className="leading-none select-none"
                style={{ fontSize: "clamp(2rem, 8vh, 4rem)" }}
                aria-hidden
              >
                {opt.emoji}
              </div>
              <div
                className="font-black px-1 leading-tight"
                style={{
                  color: opt.color,
                  fontSize: "clamp(0.65rem, 1.6vh, 0.9rem)",
                }}
              >
                {opt.en}
              </div>

              {state === "correct" && (
                <span
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white shadow"
                  aria-hidden
                >
                  <Check size={14} />
                </span>
              )}
              {state === "wrong" && (
                <span
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#D9536C] flex items-center justify-center text-white shadow"
                  aria-hidden
                >
                  <X size={14} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>

      {/* Round-complete modal — portal'd to document.body so it sits
          above the page chrome (FinishBar shelf is z-20, dock is z-30).
          z-9300 keeps it consistent with the tracing module's result
          overlay. Solid backdrop (rgba 0.78) instead of backdrop-filter
          to avoid the "vibrating line" canvas re-rasterisation issue
          that bit the trace modal — same call as TraceLetterModal. */}
      {done && mounted &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Round complete"
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(45, 53, 78, 0.78)",
              zIndex: 9300,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
            }}
          >
            <ConfettiBurst trigger={showConfetti} duration={2500} />
            <div
              className="relative max-w-md w-full p-6 sm:p-8 rounded-3xl text-center"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.85) 100%)",
                border: "1px solid rgba(255, 255, 255, 0.7)",
                boxShadow:
                  "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
              }}
            >
              <div className="flex flex-col items-center gap-3">
                <div data-calm-hide className="check-bounce">
                  <WonderOwl mood={mood} size={96} />
                </div>

                <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/40 border border-[#F5C84B] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest">
                  <Sparkles size={10} className="text-[#D9536C]" />
                  Round complete
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
                  {stars === 3
                    ? "Perfect!"
                    : stars === 2
                      ? "Great job!"
                      : "Keep going!"}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#707070]">
                  You got {score} of {total} right.
                </p>

                <div className="flex items-center gap-1" aria-hidden>
                  {[1, 2, 3].map((s) => (
                    <Sparkles
                      key={s}
                      className={s <= stars ? "text-[#FFD93D]" : "text-[#E5E5E5]"}
                      fill={s <= stars ? "#FFD93D" : "none"}
                      size={28}
                    />
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch gap-2 mt-3 w-full">
                  <button
                    onClick={restart}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FFD93D] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm active:scale-95 hover:bg-[#F5C84B] transition-colors"
                  >
                    <RefreshCcw size={16} />
                    Play again
                  </button>
                  <Link
                    href={hubHref}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm active:scale-95 transition-all text-white"
                    style={{
                      background: themeColor,
                      boxShadow:
                        "0 10px 26px -8px rgba(217,83,108,0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
                      textShadow: "0 1px 2px rgba(0,0,0,0.18)",
                    }}
                  >
                    Back to Learn
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
