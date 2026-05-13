"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, Home, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playChime, playBoop, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Bigger / Smaller — comparison drill.
 *
 * Two numbers appear side by side. Kid taps the bigger one (or the
 * smaller, depending on the prompt). 10 questions per round. Honest
 * first-attempt scoring per the v1.5 pattern.
 */

type Mode = "bigger" | "smaller";
const ROUND_SIZE = 10;

interface Q {
  left: number;
  right: number;
  mode: Mode;
  answer: "left" | "right";
}

function buildQ(): Q {
  // Numbers up to 99 to keep it within KG–Class 1 range.
  let a: number, b: number;
  do {
    a = 1 + Math.floor(Math.random() * 99);
    b = 1 + Math.floor(Math.random() * 99);
  } while (a === b);
  const mode: Mode = Math.random() < 0.5 ? "bigger" : "smaller";
  const answer: "left" | "right" =
    mode === "bigger" ? (a > b ? "left" : "right") : a < b ? "left" : "right";
  return { left: a, right: b, mode, answer };
}

function buildRound(): Q[] {
  return Array.from({ length: ROUND_SIZE }, buildQ);
}

export default function ComparePage() {
  const [round, setRound] = useState<Q[]>(() => buildRound());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<"left" | "right" | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const firstAttemptRef = useRef(true);

  const q = round[idx];

  useEffect(() => {
    if (done || !q) return;
    setPicked(null);
    setRevealed(false);
    firstAttemptRef.current = true;
    const t = setTimeout(() => {
      speak(`Which is ${q.mode}?`, null, "en-US");
    }, 200);
    return () => clearTimeout(t);
  }, [q, done]);

  function pick(side: "left" | "right") {
    if (revealed || !q) return;
    setPicked(side);
    const correct = side === q.answer;
    if (correct) {
      playChime();
      setRevealed(true);
      const wasFirst = firstAttemptRef.current;
      if (wasFirst) setScore((s) => s + 1);
      setTimeout(advance, 700);
    } else {
      playBoop();
      firstAttemptRef.current = false;
      setTimeout(() => setRevealed(true), 350);
      setTimeout(advance, 1500);
    }
  }

  function advance() {
    if (idx + 1 >= round.length) {
      setDone(true);
      playFanfare();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1800);
      fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          xp: Math.max(5, score * 5),
          type: "compare",
          itemId: "compare-round",
        }),
      }).catch(() => {});
    } else {
      setIdx((i) => i + 1);
    }
  }

  function restart() {
    setRound(buildRound());
    setIdx(0);
    setPicked(null);
    setRevealed(false);
    setScore(0);
    setDone(false);
  }

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-2xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/math"
            title="Bigger or Smaller?"
            subtitle={done ? "Round complete!" : `Question ${idx + 1} of ${ROUND_SIZE}`}
            icon={<span className="text-2xl sm:text-3xl">⚖️</span>}
          />

          {/* Progress bar */}
          <div className="mt-4 mb-3 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${((done ? round.length : idx + 1) / round.length) * 100}%`,
                background: "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
              }}
            />
          </div>
        </div>

        {/* Question card centred vertically; stays mounted on done. */}
        <div className="flex-1 min-h-0 flex items-center justify-center overflow-y-auto py-2">
          <div className="w-full">
        {q && (
          <>
            <div className="text-center text-lg sm:text-2xl font-black text-[#3D3548] mb-5">
              Which number is <span className="text-[#15803D]">{q.mode}</span>?
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {(["left", "right"] as const).map((side) => {
                const num = side === "left" ? q.left : q.right;
                const isPicked = picked === side;
                const isAnswer = side === q.answer;
                let state: "idle" | "correct" | "wrong" = "idle";
                if (revealed) {
                  if (isAnswer) state = "correct";
                  else if (isPicked) state = "wrong";
                }
                return (
                  <button
                    key={side}
                    onClick={() => pick(side)}
                    disabled={revealed}
                    className={`relative aspect-square rounded-3xl border-4 bg-white flex items-center justify-center font-black active:scale-95 transition-all overflow-hidden ${
                      state === "correct"
                        ? "border-green-500 shadow-[0_0_0_4px_rgba(34,197,94,0.18)]"
                        : state === "wrong"
                          ? "border-[#D9536C] shadow-[0_0_0_4px_rgba(217,83,108,0.18)] sticker-shake"
                          : "border-[#E5E5E5] hover:border-[#FFD93D]"
                    } ${revealed && state === "idle" ? "opacity-50" : ""}`}
                  >
                    <span
                      className="text-7xl sm:text-8xl md:text-9xl"
                      style={{ color: state === "wrong" ? "#D9536C" : "#15803D" }}
                    >
                      {num}
                    </span>
                    {state === "correct" && (
                      <span className="absolute top-2 right-2 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white shadow">
                        <Check size={18} />
                      </span>
                    )}
                    {state === "wrong" && (
                      <span className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#D9536C] flex items-center justify-center text-white shadow">
                        <X size={18} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

          </div>
        </div>

        {done && (
          <DoneScreen score={score} total={round.length} onRestart={restart} />
        )}

        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function DoneScreen({
  score,
  total,
  onRestart,
}: {
  score: number;
  total: number;
  onRestart: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const pct = Math.round((score / total) * 100);
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
  const mood: "celebrating" | "proud" | "thinking" =
    stars === 3 ? "celebrating" : stars === 2 ? "proud" : "thinking";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Round complete"
      onClick={onRestart}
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
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl text-center p-6 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.88) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.7)",
          boxShadow:
            "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        <button
          onClick={onRestart}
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

        <div className="flex flex-col items-center gap-2">
          <div data-calm-hide className="check-bounce">
            <WonderOwl mood={mood} size={104} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] mt-1">
            {stars === 3 ? "Perfect!" : stars === 2 ? "Great job!" : "Keep going!"}
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#707070]">
            You got {score} of {total} right.
          </p>
          <div className="flex items-center gap-1 mt-1" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles
                key={s}
                className={s <= stars ? "text-[#FFD93D]" : "text-[#E5E5E5]"}
                fill={s <= stars ? "#FFD93D" : "none"}
                size={28}
              />
            ))}
          </div>
          {/* Buttons stack vertically on every viewport — uniform
              done-modal pattern across the app per UX feedback. */}
          <div className="flex flex-col gap-2 mt-5 w-full">
            <button
              onClick={onRestart}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <RefreshCcw size={16} /> Play again
            </button>
            <Link
              href="/child/learn/math"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <Home size={16} /> Back to Math
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
