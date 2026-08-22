"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, Home, MoveHorizontal, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Number Line drill — kid finds a number's position.
 *
 * Three levels by range:
 *   - Easy:   0..10 (ticks every 1)
 *   - Medium: 0..20 (ticks every 1)
 *   - Hard:   0..100 (ticks every 5, labels every 10) — kids estimate
 *             between marked ticks
 *
 * UX: a horizontal SVG number line with tick marks and labels. A
 * target arrow points to a position; kid picks the matching number
 * from 4 options. Reverse direction (show number → kid taps the
 * position) is queued for v3.5d if needed.
 */

type Level = "easy" | "medium" | "hard";
const ROUND_SIZE = 10;

interface Q {
  target: number;
  options: number[];
  /** Range max (10 / 20 / 100). */
  range: number;
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQ(level: Level): Q {
  const range = level === "easy" ? 10 : level === "medium" ? 20 : 100;
  let target: number;
  if (level === "hard") {
    // Hard: snap to 5-multiples so the kid is estimating between
    // labelled 10s (10, 20, 30…) — what a Class 2 kid actually
    // practises in school.
    target = rand(1, range / 5) * 5;
  } else {
    target = rand(0, range);
  }
  const distractors = new Set<number>();
  while (distractors.size < 3) {
    const candidates: number[] = [
      target + 1,
      target - 1,
      target + (level === "hard" ? 5 : 2),
      target - (level === "hard" ? 5 : 2),
      target + 10,
      Math.max(0, target - 10),
    ];
    const pick = candidates[rand(0, candidates.length - 1)];
    if (pick !== target && pick >= 0 && pick <= range) distractors.add(pick);
  }
  const options = [target, ...distractors].sort((a, b) => a - b);
  return { target, options, range };
}

function buildRound(level: Level): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => buildQ(level));
}

const LEVEL_LABELS: Record<Level, string> = {
  easy: "0 to 10",
  medium: "0 to 20",
  hard: "0 to 100",
};
const LEVEL_DESCS: Record<Level, string> = {
  easy: "Easy ticks 0..10",
  medium: "All numbers 0..20",
  hard: "Estimate between 0..100",
};

// Renamed from default export → named NumberLineInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function NumberLineInteractive() {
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
      speak("Which number is the arrow pointing to?", null, "en-US");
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
    const correct = opt === q.target;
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
          type: `number_line_${level}`,
          itemId: `number-line-${level}-round`,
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
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/math"
            title="Number Line"
            subtitle={
              stage === "picker"
                ? "Find numbers on the line"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE} · ${LEVEL_LABELS[level]}`
            }
            icon={<MoveHorizontal className="text-[#0EA5E9]" />}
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
              <QuestionCard q={q} picked={picked} revealed={revealed} onPick={pick} />
            )}
          </div>
        </div>

        {done && (
          <DoneScreen
            score={score}
            total={round.length}
            onRestart={restart}
            onChangeLevel={() => {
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
    <div className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center" style={{ borderTop: "5px solid #0EA5E9" }}>
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-3">
        Which number is the arrow pointing to?
      </div>

      <div className="flex justify-center mb-5">
        <NumberLineSvg target={q.target} range={q.range} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {q.options.map((opt) => {
          const isPicked = picked === opt;
          const isAnswer = opt === q.target;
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
              style={{ color: state === "wrong" ? "#D9536C" : "#0EA5E9" }}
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

/**
 * Horizontal SVG number line.
 *   - Tick density adapts to range: every-1 for 0..10/20, every-5
 *     with every-10 labelled for 0..100.
 *   - Big yellow arrow (downward chevron) points to the target,
 *     with a vertical guide line so the kid can read off the tick.
 */
function NumberLineSvg({ target, range }: { target: number; range: number }) {
  const W = 560;
  const H = 110;
  const padX = 30;
  const lineY = 70;
  // Tick density.
  const allTicks: number[] = [];
  const labelEvery = range <= 20 ? 1 : 10;
  const tickEvery = range <= 20 ? 1 : 5;
  for (let i = 0; i <= range; i += tickEvery) allTicks.push(i);

  const xAt = (n: number) => padX + ((W - padX * 2) * n) / range;
  const targetX = xAt(target);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height={H}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`Number line from 0 to ${range} with arrow at ${target}`}
    >
      {/* Main horizontal line */}
      <line
        x1={padX}
        y1={lineY}
        x2={W - padX}
        y2={lineY}
        stroke="#3D3548"
        strokeWidth={3}
        strokeLinecap="round"
      />

      {/* Tick marks */}
      {allTicks.map((n) => {
        const isLabelled = n % labelEvery === 0;
        const x = xAt(n);
        return (
          <g key={n}>
            <line
              x1={x}
              y1={lineY - (isLabelled ? 10 : 6)}
              x2={x}
              y2={lineY + (isLabelled ? 10 : 6)}
              stroke="#3D3548"
              strokeWidth={isLabelled ? 2.5 : 1.5}
              strokeLinecap="round"
            />
            {isLabelled && (
              <text
                x={x}
                y={lineY + 26}
                textAnchor="middle"
                fontSize="14"
                fontWeight="900"
                fill="#3D3548"
              >
                {n}
              </text>
            )}
          </g>
        );
      })}

      {/* Target arrow — yellow chevron pointing down, with a vertical
          guide line for reading off the tick precisely. */}
      <line
        x1={targetX}
        y1={lineY - 30}
        x2={targetX}
        y2={lineY - 6}
        stroke="#E11D48"
        strokeWidth={2}
        strokeDasharray="3 3"
        opacity={0.6}
      />
      <path
        d={`M ${targetX - 10} ${lineY - 38} L ${targetX + 10} ${lineY - 38} L ${targetX} ${lineY - 22} Z`}
        fill="#FFD93D"
        stroke="#E11D48"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <circle cx={targetX} cy={lineY - 31} r={2} fill="#3D3548" />
    </svg>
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
            {stars === 3 ? "Number line expert!" : stars === 2 ? "Great spotting!" : "Try once more!"}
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
              onClick={onChangeLevel}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0EA5E9] hover:bg-[#0284C7] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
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
