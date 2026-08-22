"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, Home, PieChart, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Fractions drill — v3.5b visual fraction recognition.
 *
 * Three difficulty levels:
 *   - Easy:   halves only (1/2)
 *   - Medium: halves + quarters (1/4, 2/4, 3/4)
 *   - Hard:   thirds, fifths, sixths, eighths
 *
 * Visual: a Pakistani roti (the round flatbread every kid knows from
 * dinner) divided into N equal slices with `filled` slices shaded
 * golden-brown. Kid sees how much of the roti is shaded and picks
 * the matching fraction from 4 options.
 *
 * Distractors include inverted fractions (5/4 instead of 4/5) and
 * shifted numerators/denominators — the realistic kid-mistake set.
 */

type Level = "easy" | "medium" | "hard";
const ROUND_SIZE = 10;

interface Q {
  filled: number;
  total: number;
  options: string[]; // formatted "n/d"
  answer: string;
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function fmt(n: number, d: number) {
  return `${n}/${d}`;
}

function buildQ(level: Level): Q {
  let total: number;
  switch (level) {
    case "easy":
      total = 2;
      break;
    case "medium":
      total = 4;
      break;
    case "hard":
      total = [3, 5, 6, 8][rand(0, 3)];
      break;
  }
  // Filled count: at least 1, at most total (skip zero — boring).
  const filled = rand(1, total);
  const answer = fmt(filled, total);

  const distractors = new Set<string>();
  while (distractors.size < 3) {
    const candidates: string[] = [
      fmt(total, filled),                    // inverted
      fmt(filled + 1, total),                // off-by-one numerator
      fmt(Math.max(1, filled - 1), total),
      fmt(filled, total + 1),                // off-by-one denominator
      fmt(filled, Math.max(filled + 1, total - 1)),
      fmt(rand(1, 8), rand(2, 8)),           // wild card
    ];
    const pick = candidates[rand(0, candidates.length - 1)];
    // Ensure distractor is valid and not duplicate
    if (pick !== answer) {
      const [n, d] = pick.split("/").map(Number);
      if (n >= 1 && d >= 2 && n <= d) distractors.add(pick);
    }
  }

  const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
  return { filled, total, options, answer };
}

function buildRound(level: Level): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => buildQ(level));
}

const LEVEL_LABELS: Record<Level, string> = {
  easy: "Halves",
  medium: "Quarters",
  hard: "Many Pieces",
};
const LEVEL_DESCS: Record<Level, string> = {
  easy: "1/2 of a roti",
  medium: "1/4, 2/4, 3/4",
  hard: "Thirds, fifths, sixths…",
};

// Renamed from default export → named `FractionsInteractive`. The
// route-level default export now lives in the server-component page.tsx
// which gates on entitlements before rendering this inner client tree.
export default function FractionsInteractive() {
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
      speak("How much roti is shaded?", null, "en-US");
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
          type: `fractions_${level}`,
          itemId: `fractions-${level}-round`,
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
            title="Roti Fractions"
            subtitle={
              stage === "picker"
                ? "How much roti is shaded?"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE} · ${LEVEL_LABELS[level]}`
            }
            icon={<PieChart className="text-[#EA580C]" />}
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
    <div className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center" style={{ borderTop: "5px solid #EA580C" }}>
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-3">
        How much roti is shaded?
      </div>

      <div className="flex justify-center mb-5">
        <RotiPie filled={q.filled} total={q.total} />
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
              style={{ color: state === "wrong" ? "#D9536C" : "#EA580C" }}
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
 * Roti pie chart. SVG circle divided into `total` equal sectors,
 * first `filled` shaded with the golden-brown of cooked roti
 * (#D4A574 main, #B8843E ring for crust), rest with the off-white
 * of uncooked dough (#FDF4DC). Visually unmistakable as a Pakistani
 * round flatbread.
 */
function RotiPie({ filled, total }: { filled: number; total: number }) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 95;

  // Each sector spans `sliceAngle` degrees, starting from -90° (top).
  const sliceAngle = 360 / total;
  const at = (angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const sectorPath = (i: number) => {
    const start = i * sliceAngle;
    const end = start + sliceAngle;
    const p1 = at(start);
    const p2 = at(end);
    const largeArc = sliceAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArc} 1 ${p2.x} ${p2.y} Z`;
  };

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      role="img"
      aria-label={`${filled} out of ${total} slices shaded`}
    >
      {/* Outer crust ring */}
      <circle cx={cx} cy={cy} r={r + 8} fill="#A67324" />
      <circle cx={cx} cy={cy} r={r + 5} fill="#B8843E" />

      {/* Sectors */}
      {Array.from({ length: total }).map((_, i) => {
        const isFilled = i < filled;
        return (
          <path
            key={i}
            d={sectorPath(i)}
            fill={isFilled ? "#D4A574" : "#FDF4DC"}
            stroke="#A67324"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        );
      })}

      {/* A few "browned spots" on filled sectors for roti texture.
          Render only on the first filled sector to keep visual
          calm — too many spots reads as noise. */}
      {filled > 0 && total <= 6 && (
        <g aria-hidden>
          {[
            { dx: -20, dy: -25 },
            { dx: 10, dy: -10 },
            { dx: -5, dy: 15 },
          ].map((spot, i) => {
            const angle = (sliceAngle / 2) * (Math.PI / 180) - Math.PI / 2;
            const baseX = cx + (r / 2) * Math.cos(angle);
            const baseY = cy + (r / 2) * Math.sin(angle);
            return (
              <circle
                key={i}
                cx={baseX + spot.dx}
                cy={baseY + spot.dy}
                r={2.5}
                fill="#92400E"
                opacity={0.5}
              />
            );
          })}
        </g>
      )}

      {/* Inner highlight ring to look round + appetising */}
      <circle
        cx={cx}
        cy={cy}
        r={r - 2}
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth={1}
      />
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
            {stars === 3 ? "Roti expert!" : stars === 2 ? "Nice fraction work!" : "Keep slicing!"}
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
              className="w-full inline-flex items-center justify-center gap-2 bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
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
