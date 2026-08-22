"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, FastForward, Home, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Skip Counting drill — pattern-completion in 2s, 5s, and 10s.
 *
 * UX: 5-cell strip showing a sequence with ONE missing cell (rendered
 * as a "?"). Kid picks the missing number from 4 options.
 *
 * Three step sizes (one per level):
 *   - 2s:  2, 4, 6, 8, 10…   range 2..40
 *   - 5s:  5, 10, 15, 20…    range 5..100
 *   - 10s: 10, 20, 30, 40…   range 10..100
 *
 * Distractors: the surrounding sequence values (kid swaps adjacent),
 * off-by-step (one step early/late), and off-by-one (single-digit
 * misread). Random missing position 1..4 so it's not always "last".
 */

type Step = 2 | 5 | 10;
const ROUND_SIZE = 10;

interface Q {
  step: Step;
  start: number;
  /** Index 0..4 of the cell that's hidden as "?". */
  missingAt: number;
  /** Full 5-cell sequence values. */
  sequence: number[];
  options: number[];
  answer: number;
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQ(step: Step): Q {
  // Start must be a multiple of step. Range: 5 cells × step <= 100.
  const maxStart = (step === 2 ? 30 : step === 5 ? 75 : 50);
  const start = step * rand(1, maxStart / step);
  const sequence = Array.from({ length: 5 }, (_, i) => start + i * step);
  const missingAt = rand(0, 4);
  const answer = sequence[missingAt];
  const distractors = new Set<number>();
  while (distractors.size < 3) {
    const candidates: number[] = [
      answer + step,            // overshoot by one step
      answer - step,            // undershoot by one step
      answer + 1,
      Math.max(0, answer - 1),
      sequence[(missingAt + 1) % 5], // adjacent value in sequence (very tempting wrong)
      sequence[(missingAt + 4) % 5],
    ];
    const pick = candidates[rand(0, candidates.length - 1)];
    if (pick !== answer && pick > 0) distractors.add(pick);
  }
  const options = [answer, ...distractors].sort((a, b) => a - b);
  return { step, start, missingAt, sequence, options, answer };
}

function buildRound(step: Step): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => buildQ(step));
}

const STEP_LABELS: Record<Step, string> = {
  2: "Twos",
  5: "Fives",
  10: "Tens",
};
const STEP_DESCS: Record<Step, string> = {
  2: "2, 4, 6, 8, 10…",
  5: "5, 10, 15, 20…",
  10: "10, 20, 30, 40…",
};

// Renamed from default export → named SkipCountInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function SkipCountInteractive() {
  const [stage, setStage] = useState<"picker" | "playing">("picker");
  const [step, setStep] = useState<Step>(2);
  const [round, setRound] = useState<Q[]>(() => buildRound(2));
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
      speak(`Counting in ${q.step}s. What's the missing number?`, null, "en-US");
    }, 250);
    return () => clearTimeout(t);
  }, [q, done, stage]);

  function startStep(s: Step) {
    setStep(s);
    setRound(buildRound(s));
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
          type: `skip_count_${step}`,
          itemId: `skip-count-${step}-round`,
        }),
      }).catch(() => {});
    } else {
      setIdx((i) => i + 1);
    }
  }

  function restart() {
    setRound(buildRound(step));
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
            title="Skip Counting"
            subtitle={
              stage === "picker"
                ? "Count in 2s, 5s, or 10s"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE} · ${STEP_LABELS[step]}`
            }
            icon={<FastForward className="text-[#0F766E]" />}
            rightSlot={
              stage === "playing" ? (
                <button
                  onClick={() => setStage("picker")}
                  className="bg-white text-[#3D3548] px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm hover:shadow-md active:scale-95 inline-flex items-center gap-1"
                >
                  <X size={14} /> Change step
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
            {stage === "picker" && <Picker onPick={startStep} />}

            {stage === "playing" && q && (
              <QuestionCard q={q} picked={picked} revealed={revealed} onPick={pick} />
            )}
          </div>
        </div>

        {done && (
          <DoneScreen
            score={score}
            total={round.length}
            onRestart={restart}
            onChangeStep={() => {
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

function Picker({ onPick }: { onPick: (s: Step) => void }) {
  const steps: { key: Step; gradient: string }[] = [
    { key: 2, gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 50%, #BEF264 100%)" },
    { key: 5, gradient: "linear-gradient(135deg, #CA8A04 0%, #FBBF24 50%, #FCD34D 100%)" },
    { key: 10, gradient: "linear-gradient(135deg, #DC2626 0%, #F87171 50%, #FCA5A5 100%)" },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      {steps.map((s) => (
        <button
          key={s.key}
          onClick={() => onPick(s.key)}
          className="text-left rounded-3xl p-5 sm:p-7 shadow-lg text-white hover:-translate-y-1 active:scale-95 transition-all"
          style={{ background: s.gradient }}
        >
          <div className="text-xs font-black uppercase tracking-widest mb-1 opacity-90">Count by</div>
          <div className="text-2xl sm:text-3xl font-black">{STEP_LABELS[s.key]}</div>
          <div className="text-xs sm:text-sm font-bold mt-1 opacity-95">{STEP_DESCS[s.key]}</div>
        </button>
      ))}
    </div>
  );
}

function QuestionCard({
  q,
  picked,
  revealed,
  onPick,
}: {
  q: Q;
  picked: number | null;
  revealed: boolean;
  onPick: (opt: number) => void;
}) {
  return (
    <div className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center" style={{ borderTop: "5px solid #0F766E" }}>
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-1">
        What&apos;s the missing number?
      </div>
      <div className="text-[10px] sm:text-xs font-bold text-[#0F766E] uppercase tracking-widest mb-4">
        Counting in {q.step}s
      </div>

      {/* Sequence strip */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-6 flex-wrap">
        {q.sequence.map((val, i) => {
          const isMissing = i === q.missingAt;
          return (
            <div
              key={i}
              className={`flex flex-col items-center gap-1`}
            >
              <div
                className={`rounded-xl border-2 flex items-center justify-center font-black ${
                  isMissing
                    ? "bg-[#FFD93D]/40 border-[#FFD93D] border-dashed"
                    : "bg-[#0F766E]/10 border-[#0F766E]/40"
                }`}
                style={{
                  width: 56,
                  height: 56,
                  color: isMissing ? "#A16207" : "#0F766E",
                  fontSize: "1.5rem",
                }}
              >
                {isMissing ? "?" : val}
              </div>
              {i < q.sequence.length - 1 && (
                <span className="text-[10px] font-bold text-[#A0A0A0]" aria-hidden>
                  +{q.step}
                </span>
              )}
            </div>
          );
        })}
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
              style={{ color: state === "wrong" ? "#D9536C" : "#0F766E" }}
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

function DoneScreen({
  score,
  total,
  onRestart,
  onChangeStep,
}: {
  score: number;
  total: number;
  onRestart: () => void;
  onChangeStep: () => void;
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
      onClick={onChangeStep}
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
          onClick={onChangeStep}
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
            {stars === 3 ? "Pattern pro!" : stars === 2 ? "Nice counting!" : "Spot the pattern!"}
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
          {/* Column-stacked buttons + shared pink section-escape. */}
          <div className="flex flex-col gap-2 mt-5 w-full">
            <button
              onClick={onRestart}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <RefreshCcw size={14} /> Play again
            </button>
            <button
              onClick={onChangeStep}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0F766E] hover:bg-[#115E59] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              Change step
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
