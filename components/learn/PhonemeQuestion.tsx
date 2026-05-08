"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, Check, X } from "lucide-react";
import { speak } from "@/lib/speech-utils";
import { playChime, playBoop } from "@/lib/sounds";

export interface PhonemeQuestionData {
  /** Correct letter glyph the kid should pick (e.g. "A" or "k"). */
  answer: string;
  /** Word to play via TTS — the kid identifies its initial sound. */
  exampleWord: string;
  /** 4 letter glyphs (includes the answer) in display order. */
  options: string[];
  /** Per-letter color for the option button — kept consistent with
   *  the alphabet grid the kid is already familiar with. */
  optionColors: Record<string, string>;
}

interface Props {
  question: PhonemeQuestionData;
  /** 1-indexed for display ("Question 3 of 10"). */
  index: number;
  total: number;
  /** Called when the kid commits an answer. `correct` is true on the
   *  FIRST attempt only — subsequent retries return false even if
   *  they then click the right one (so scoring stays honest). */
  onAnswer: (correct: boolean) => void;
}

type OptionState = "idle" | "correct" | "wrong";

/**
 * One round of the phonics game.
 *
 * UX:
 *   1. Mounts → auto-plays "Apple"-style example word once.
 *   2. Kid taps one of 4 letter buttons.
 *   3. Right answer  → green pulse, chime, advance after 600 ms.
 *   4. Wrong answer  → red shake, soft boop, button locks out;
 *                       correct one highlights green; advance after 1.4 s.
 * The "Listen again" button replays the audio without penalty.
 */
export default function PhonemeQuestion({
  question,
  index,
  total,
  onAnswer,
}: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const firstAttemptRef = useRef(true);

  // Auto-play the example word on mount + whenever the question changes.
  // The setTimeout gives the browser a tick to flush layout — without
  // it the speak call sometimes dropped on iOS PWAs because it raced
  // with the panel's mount paint.
  useEffect(() => {
    setPicked(null);
    setRevealed(false);
    firstAttemptRef.current = true;
    const t = setTimeout(() => {
      speak(question.exampleWord, null, "en-US");
    }, 80);
    return () => clearTimeout(t);
  }, [question]);

  function listenAgain() {
    speak(question.exampleWord, null, "en-US");
  }

  function pick(letter: string) {
    // Lock further taps the moment we reveal the answer (after a wrong
    // first guess we still let the kid SEE the right one but no longer
    // accept clicks).
    if (revealed) return;
    setPicked(letter);
    const correct = letter === question.answer;
    if (correct) {
      playChime();
      setRevealed(true);
      // Hold the green pulse so the kid registers success before the
      // page swaps to the next question.
      const wasFirstAttempt = firstAttemptRef.current;
      setTimeout(() => onAnswer(wasFirstAttempt), 700);
    } else {
      playBoop();
      firstAttemptRef.current = false;
      // Show the wrong-state shake briefly, THEN reveal the correct
      // letter (so the kid LEARNS rather than just fails), THEN advance.
      setTimeout(() => setRevealed(true), 350);
      setTimeout(() => onAnswer(false), 1500);
    }
  }

  function stateFor(letter: string): OptionState {
    if (!revealed && picked !== letter) return "idle";
    if (letter === question.answer) return "correct";
    if (letter === picked) return "wrong";
    return "idle";
  }

  return (
    <div
      className="relative max-w-2xl w-full p-3 sm:p-5 rounded-2xl sm:rounded-3xl"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)",
        border: "1px solid rgba(255, 255, 255, 0.7)",
        boxShadow: "0 18px 40px -14px rgba(45, 67, 86, 0.25)",
      }}
    >
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <span className="text-[10px] font-black uppercase tracking-widest text-[#707070] whitespace-nowrap">
          Q {index} of {total}
        </span>
        <div
          className="h-1.5 flex-1 ml-3 rounded-full bg-[#F4ECDA] overflow-hidden"
          aria-hidden
        >
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${(index / total) * 100}%`,
              background:
                "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
            }}
          />
        </div>
      </div>

      {/* Heading + Listen button stay on one row at every breakpoint —
          including phones — so the question card never grows vertically
          enough to push the option grid off the viewport. The heading
          shrinks to text-xs on tiny screens to keep the row from
          wrapping. */}
      <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
        <h2 className="text-xs sm:text-base md:text-lg font-black text-[#3D3548] text-center leading-tight">
          Which letter does it start with?
        </h2>
        <button
          onClick={listenAgain}
          className="inline-flex items-center gap-1 sm:gap-1.5 bg-[#FFD93D] text-[#3D3548] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl font-black text-[11px] sm:text-sm shadow-md active:scale-95 hover:bg-[#F5C84B] transition-colors flex-shrink-0"
          aria-label={`Listen — ${question.exampleWord}`}
        >
          <Volume2 size={14} className="sm:w-4 sm:h-4" />
          <span>Listen</span>
        </button>
      </div>

      {/* 2×2 on phone (bigger tap targets ≈150 px), single row of 4 on
          tablet+ (each ≈140-155 px). The wider aspect-[3/2] on phone
          keeps the 2 rows short enough that the whole card fits in
          100 vh on iPhone SE; tablets get aspect-square. */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {question.options.map((letter) => {
          const st = stateFor(letter);
          const baseColor = question.optionColors[letter] || "#3D3548";
          return (
            <button
              key={letter}
              onClick={() => pick(letter)}
              disabled={revealed}
              className={`relative aspect-[3/2] sm:aspect-square rounded-xl sm:rounded-2xl border-2 bg-white flex items-center justify-center font-black text-4xl sm:text-4xl md:text-5xl active:scale-95 transition-all ${
                st === "correct"
                  ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                  : st === "wrong"
                    ? "border-[#D9536C] shadow-[0_0_0_3px_rgba(217,83,108,0.18)] sticker-shake"
                    : "border-[#E5E5E5] hover:border-[#FFD93D]"
              } ${revealed && st === "idle" ? "opacity-55" : ""}`}
              style={{ color: baseColor }}
              aria-label={`Letter ${letter}`}
              aria-pressed={picked === letter}
            >
              {letter}
              {st === "correct" && (
                <span
                  className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-green-500 flex items-center justify-center text-white shadow"
                  aria-hidden
                >
                  <Check size={12} className="sm:w-3.5 sm:h-3.5" />
                </span>
              )}
              {st === "wrong" && (
                <span
                  className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#D9536C] flex items-center justify-center text-white shadow"
                  aria-hidden
                >
                  <X size={12} className="sm:w-3.5 sm:h-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
