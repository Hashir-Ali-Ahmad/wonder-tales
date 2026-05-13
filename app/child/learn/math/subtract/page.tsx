"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, Home, Minus, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Subtraction drill — companion to Addition.
 *
 * Same three difficulty levels:
 *   - Easy:   1-digit − 1-digit, no borrowing (result ≥ 0).
 *   - Medium: 2-digit − 1-digit, sometimes with borrowing.
 *   - Hard:   2-digit − 2-digit, with borrowing.
 *
 * Mirrors Addition's UX (visual dot clusters on Easy, big digits on
 * Medium / Hard, 4 multiple-choice options, first-attempt scoring,
 * portal modal on round complete). Subtraction is the harder concept
 * for kids ("take away" vs "join together"), so plausible distractors
 * include the addition-result mistake (a+b) to catch that specific
 * confusion.
 */

type Level = "easy" | "medium" | "hard";
const ROUND_SIZE = 10;

interface Q {
  a: number;
  b: number;
  answer: number;
  options: number[];
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQ(level: Level): Q {
  // Ensure a ≥ b so the answer is always non-negative.
  let a: number, b: number;
  switch (level) {
    case "easy":
      a = rand(1, 9);
      b = rand(0, a);
      break;
    case "medium":
      a = rand(10, 99);
      b = rand(1, 9);
      break;
    case "hard":
      a = rand(20, 99);
      b = rand(10, a - 1);
      break;
  }
  const answer = a - b;
  const distractors = new Set<number>();
  while (distractors.size < 3) {
    const candidates = [
      answer + 1,
      answer - 1,
      answer + 10,
      Math.max(0, answer - 10),
      a + b,         // catches kids who add instead of subtract
      Math.max(0, a - b - 2),
      answer + 2,
    ];
    const pick = candidates[rand(0, candidates.length - 1)];
    if (pick !== answer && pick >= 0) distractors.add(pick);
  }
  const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
  return { a, b, answer, options };
}

function buildRound(level: Level): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => buildQ(level));
}

const LEVEL_LABELS: Record<Level, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
const LEVEL_DESCS: Record<Level, string> = {
  easy: "Single-digit − single-digit",
  medium: "Two-digit − single-digit",
  hard: "Two-digit − two-digit",
};

export default function SubtractPage() {
  const [stage, setStage] = useState<"picker" | "playing">("picker");
  const [level, setLevel] = useState<Level>("easy");
  const [round, setRound] = useState<Q[]>(() => buildRound("easy"));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const firstAttemptRef = useRef(true);

  const q = round[idx];

  useEffect(() => {
    if (done || !q || stage !== "playing") return;
    setPicked(null);
    setRevealed(false);
    firstAttemptRef.current = true;
    const t = setTimeout(() => {
      speak(`${q.a} minus ${q.b}`, null, "en-US");
    }, 250);
    return () => clearTimeout(t);
  }, [q, done, stage]);

  function startLevel(l: Level) {
    setLevel(l);
    setRound(buildRound(l));
    setIdx(0);
    setPicked(null);
    setRevealed(false);
    setScore(0);
    setDone(false);
    setStage("playing");
  }

  function pick(opt: number) {
    if (revealed || !q) return;
    setPicked(opt);
    const correct = opt === q.answer;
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
          type: `subtract_${level}`,
          itemId: `subtract-${level}-round`,
        }),
      }).catch(() => {});
    } else {
      setIdx((i) => i + 1);
    }
  }

  function restart() {
    setRound(buildRound(level));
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
            title="Take Away Time"
            subtitle={
              stage === "picker"
                ? "Pick how tricky you want it"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE} · ${LEVEL_LABELS[level]}`
            }
            icon={<Minus className="text-[#A21CAF]" />}
            rightSlot={
              stage === "playing" ? (
                <button
                  onClick={() => setStage("picker")}
                  className="bg-white text-[#3D3548] px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm hover:shadow-md active:scale-95 inline-flex items-center gap-1"
                >
                  <X size={14} /> Change level
                </button>
              ) : undefined
            }
          />

          {stage === "playing" && (
            <div className="mt-4 mb-3 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
              <div
                className="h-full transition-all duration-500"
                style={{
                  width: `${((done ? round.length : idx + 1) / round.length) * 100}%`,
                  background:
                    "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
                }}
              />
            </div>
          )}
        </div>

        <div className="flex-1 min-h-0 flex items-center justify-center overflow-y-auto py-2">
          <div className="w-full">
            {stage === "picker" && <Picker onPick={startLevel} />}

            {stage === "playing" && q && (
              <QuestionCard
                q={q}
                level={level}
                picked={picked}
                revealed={revealed}
                onPick={pick}
              />
            )}
          </div>
        </div>

        {done && (
          <DoneScreen
            score={score}
            total={round.length}
            onRestart={restart}
            onChangeLevel={() => {
              // Reset `done` BEFORE the stage switch — DoneScreen
              // only checks `done`, so otherwise it stays mounted
              // over the picker.
              setDone(false);
              setStage("picker");
            }}
          />
        )}

        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function Picker({ onPick }: { onPick: (l: Level) => void }) {
  const levels: { key: Level; gradient: string }[] = [
    { key: "easy", gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 50%, #BEF264 100%)" },
    { key: "medium", gradient: "linear-gradient(135deg, #CA8A04 0%, #FBBF24 50%, #FCD34D 100%)" },
    { key: "hard", gradient: "linear-gradient(135deg, #DC2626 0%, #F87171 50%, #FCA5A5 100%)" },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      {levels.map((l) => (
        <button
          key={l.key}
          onClick={() => onPick(l.key)}
          className="text-left rounded-3xl p-5 sm:p-7 shadow-lg text-white hover:-translate-y-1 active:scale-95 transition-all"
          style={{ background: l.gradient }}
        >
          <div className="text-xs font-black uppercase tracking-widest mb-1 opacity-90">Level</div>
          <div className="text-2xl sm:text-3xl font-black">{LEVEL_LABELS[l.key]}</div>
          <div className="text-xs sm:text-sm font-bold mt-1 opacity-95">{LEVEL_DESCS[l.key]}</div>
        </button>
      ))}
    </div>
  );
}

function QuestionCard({
  q,
  level,
  picked,
  revealed,
  onPick,
}: {
  q: Q;
  level: Level;
  picked: number | null;
  revealed: boolean;
  onPick: (opt: number) => void;
}) {
  const showDots = level === "easy";

  return (
    <div className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center" style={{ borderTop: "5px solid #A21CAF" }}>
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-3">
        What is
      </div>

      <div className="flex items-center justify-center gap-3 sm:gap-5 mb-4">
        <Operand value={q.a} showDots={showDots} color="#A21CAF" />
        <span className="text-4xl sm:text-5xl text-[#A0A0A0] font-black">−</span>
        <Operand value={q.b} showDots={showDots} color="#A21CAF" struck={showDots} />
        <span className="text-3xl sm:text-4xl text-[#A0A0A0] font-black">=</span>
        <span className="text-5xl sm:text-6xl md:text-7xl font-black text-[#A0A0A0]">?</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {q.options.map((opt) => {
          const isPicked = picked === opt;
          const isAnswer = opt === q.answer;
          let state: "idle" | "correct" | "wrong" = "idle";
          if (revealed) {
            if (isAnswer) state = "correct";
            else if (isPicked) state = "wrong";
          }
          return (
            <button
              key={opt}
              onClick={() => onPick(opt)}
              disabled={revealed}
              className={`relative aspect-[3/2] sm:aspect-square rounded-2xl border-2 bg-white flex items-center justify-center text-3xl sm:text-4xl md:text-5xl font-black active:scale-95 transition-all ${
                state === "correct"
                  ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                  : state === "wrong"
                    ? "border-[#D9536C] shadow-[0_0_0_3px_rgba(217,83,108,0.18)] sticker-shake"
                    : "border-[#E5E5E5] hover:border-[#FFD93D]"
              } ${revealed && state === "idle" ? "opacity-55" : ""}`}
              style={{ color: state === "wrong" ? "#D9536C" : "#A21CAF" }}
            >
              {opt}
              {state === "correct" && (
                <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white shadow">
                  <Check size={14} />
                </span>
              )}
              {state === "wrong" && (
                <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#D9536C] flex items-center justify-center text-white shadow">
                  <X size={14} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Operand({
  value,
  showDots,
  color,
  struck = false,
}: {
  value: number;
  showDots: boolean;
  color: string;
  struck?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-4xl sm:text-5xl md:text-6xl font-black" style={{ color }}>
        {value}
      </span>
      {showDots && value <= 9 && (
        <div className="flex flex-wrap justify-center gap-0.5 max-w-[64px]" aria-hidden>
          {Array.from({ length: value }).map((_, i) => (
            <span
              key={i}
              className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full relative"
              style={{ background: color }}
            >
              {struck && (
                <span
                  className="absolute inset-0 flex items-center justify-center text-[8px] font-black"
                  style={{ color: "white" }}
                >
                  ×
                </span>
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function DoneScreen({
  score,
  total,
  onRestart,
  onChangeLevel,
}: {
  score: number;
  total: number;
  onRestart: () => void;
  onChangeLevel: () => void;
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
      onClick={onChangeLevel}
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
          onClick={onChangeLevel}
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
            {stars === 3
              ? "Take-away ace!"
              : stars === 2
                ? "Nicely done!"
                : "Let's try again!"}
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
          {/* Column-stacked buttons + shared pink section-escape — uniform
              done-modal pattern across the app. */}
          <div className="flex flex-col gap-2 mt-5 w-full">
            <button
              onClick={onRestart}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <RefreshCcw size={14} /> Play again
            </button>
            <button
              onClick={onChangeLevel}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#A21CAF] hover:bg-[#86198F] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              Change level
            </button>
            <Link
              href="/child/learn/math"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <Home size={14} /> Back to Math
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
