"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, Clock, Home, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Clock reading — v3.5b time skill.
 *
 * Three difficulty levels:
 *   - Easy:   whole hours (3:00, 7:00). Minute hand always on 12.
 *   - Medium: half hours (3:30, 7:30). Minute hand on 6.
 *   - Hard:   quarter hours (3:15, 3:30, 3:45). Minute hand on 12 / 3 / 6 / 9.
 *
 * Direction: kid sees an analog clock, picks the matching digital
 * time from 4 options. Reverse direction (digital → analog) is the
 * harder skill; v3.5c can add it once analog→digital lands cleanly.
 *
 * Distractor strategy: pull plausible misreadings — swapped
 * hour/minute hands, ±1 hour off, "looks similar" angles. That's
 * the realistic kid-mistake set.
 */

type Level = "easy" | "medium" | "hard";
const ROUND_SIZE = 10;

interface Q {
  hour: number;     // 1..12
  minute: number;   // 0, 15, 30, 45 depending on level
  options: string[]; // formatted "h:mm" strings
  answer: string;
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function fmt(h: number, m: number) {
  return `${h}:${m.toString().padStart(2, "0")}`;
}

function buildQ(level: Level): Q {
  const hour = rand(1, 12);
  let minute = 0;
  if (level === "medium") minute = 30;
  else if (level === "hard") minute = [0, 15, 30, 45][rand(0, 3)];

  const answer = fmt(hour, minute);
  const distractors = new Set<string>();
  while (distractors.size < 3) {
    const candidates: string[] = [
      // Swapped hour/minute (when minute fits in hour range).
      fmt(((minute / 5) % 12) + 1, hour * 5),
      // Off-by-one hour.
      fmt((hour % 12) + 1, minute),
      fmt(((hour - 2 + 12) % 12) + 1, minute),
      // Different minute on same hour.
      fmt(hour, level === "easy" ? 30 : minute === 0 ? 15 : minute === 30 ? 0 : 45),
      // Random plausible time.
      fmt(rand(1, 12), [0, 15, 30, 45][rand(0, 3)]),
    ];
    const pick = candidates[rand(0, candidates.length - 1)];
    if (pick !== answer) distractors.add(pick);
  }
  const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
  return { hour, minute, options, answer };
}

function buildRound(level: Level): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => buildQ(level));
}

const LEVEL_LABELS: Record<Level, string> = {
  easy: "Whole Hours",
  medium: "Half Hours",
  hard: "Quarter Hours",
};
const LEVEL_DESCS: Record<Level, string> = {
  easy: "3:00, 7:00, 12:00…",
  medium: "3:30, 7:30…",
  hard: "3:15, 3:45, 7:30…",
};

// Renamed from default export → named ClockInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function ClockInteractive() {
  const [stage, setStage] = useState<"picker" | "playing">("picker");
  const [level, setLevel] = useState<Level>("easy");
  const [round, setRound] = useState<Q[]>(() => buildRound("easy"));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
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
      speak("What time is it?", null, "en-US");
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

  function pick(opt: string) {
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
          type: `clock_${level}`,
          itemId: `clock-${level}-round`,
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
            title="Tick Tock Clock"
            subtitle={
              stage === "picker"
                ? "Read the time on the clock"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE} · ${LEVEL_LABELS[level]}`
            }
            icon={<Clock className="text-[#6366F1]" />}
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
  picked: string | null;
  revealed: boolean;
  onPick: (opt: string) => void;
}) {
  return (
    <div className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center" style={{ borderTop: "5px solid #6366F1" }}>
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-3">
        What time is it?
      </div>

      <div className="flex justify-center mb-5">
        <AnalogClock hour={q.hour} minute={q.minute} />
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
              className={`relative aspect-[3/2] sm:aspect-square rounded-2xl border-2 bg-white flex items-center justify-center text-2xl sm:text-3xl md:text-4xl font-black active:scale-95 transition-all ${
                state === "correct"
                  ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                  : state === "wrong"
                    ? "border-[#D9536C] shadow-[0_0_0_3px_rgba(217,83,108,0.18)] sticker-shake"
                    : "border-[#E5E5E5] hover:border-[#FFD93D]"
              } ${revealed && state === "idle" ? "opacity-55" : ""}`}
              style={{ color: state === "wrong" ? "#D9536C" : "#6366F1" }}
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
 * Pure-SVG analog clock face. Hour and minute hands are drawn at
 * the standard angles (12 = up = -90°), with hour-hand offset by
 * the minute hand's progress within the hour so a clock at 3:30
 * shows the hour hand half-way between 3 and 4 — what a real clock
 * does. Kids who memorise the rule "minute past 30 means hour hand
 * is BETWEEN two numbers" need this for the medium / hard rounds.
 */
function AnalogClock({ hour, minute }: { hour: number; minute: number }) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 95;

  // Angles in degrees, 0 = up (12 o'clock).
  const minuteAngle = (minute / 60) * 360;
  const hourAngle = (((hour % 12) + minute / 60) / 12) * 360;

  // Helper: get x,y for a given angle (in deg) at a given radius.
  const at = (angleDeg: number, radius: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  };

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      role="img"
      aria-label={`Clock showing ${hour}:${minute.toString().padStart(2, "0")}`}
    >
      {/* Outer ring */}
      <circle cx={cx} cy={cy} r={r + 8} fill="#F4ECDA" />
      <circle cx={cx} cy={cy} r={r} fill="white" stroke="#6366F1" strokeWidth={4} />

      {/* Tick marks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30;
        const outer = at(angle, r - 4);
        const inner = at(angle, r - 14);
        return (
          <line
            key={i}
            x1={outer.x}
            y1={outer.y}
            x2={inner.x}
            y2={inner.y}
            stroke="#3D3548"
            strokeWidth={3}
            strokeLinecap="round"
          />
        );
      })}

      {/* Hour numbers 1..12 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const num = i + 1;
        const angle = num * 30;
        const pos = at(angle, r - 30);
        return (
          <text
            key={num}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="18"
            fontWeight="900"
            fill="#3D3548"
          >
            {num}
          </text>
        );
      })}

      {/* Hour hand — shorter, thicker */}
      {(() => {
        const tip = at(hourAngle, r - 38);
        return (
          <line
            x1={cx}
            y1={cy}
            x2={tip.x}
            y2={tip.y}
            stroke="#6366F1"
            strokeWidth={7}
            strokeLinecap="round"
          />
        );
      })()}

      {/* Minute hand — longer, thinner */}
      {(() => {
        const tip = at(minuteAngle, r - 14);
        return (
          <line
            x1={cx}
            y1={cy}
            x2={tip.x}
            y2={tip.y}
            stroke="#E11D48"
            strokeWidth={4}
            strokeLinecap="round"
          />
        );
      })()}

      {/* Centre pin */}
      <circle cx={cx} cy={cy} r={6} fill="#3D3548" />
      <circle cx={cx} cy={cy} r={2.5} fill="#FFD93D" />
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
            {stars === 3 ? "Time wizard!" : stars === 2 ? "Great reading!" : "Almost — try once more!"}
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
              className="w-full inline-flex items-center justify-center gap-2 bg-[#6366F1] hover:bg-[#4F46E5] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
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
