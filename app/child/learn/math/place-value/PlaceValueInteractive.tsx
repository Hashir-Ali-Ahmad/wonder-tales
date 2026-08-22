"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Boxes, Check, Home, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Place value drill — visual H/T/O blocks → kid picks the number.
 *
 * Difficulty:
 *   - Easy:   2-digit (tens + ones). Range 11..99.
 *   - Medium: 3-digit (hundreds + tens + ones). Range 100..999.
 *   - Hard:   3-digit including ZERO digits (e.g. 305, 410, 700). The
 *             tricky cases kids get wrong when they "miss" the empty
 *             column.
 *
 * Visual: Pakistani-school MAB-style blocks.
 *   - Ones: single cube
 *   - Tens: vertical bar of 10 cubes
 *   - Hundreds: 10x10 flat square (rendered compact for tile fit)
 *
 * Picker → playing → portal-modal done. Same patterns as Add/Subtract/
 * Money/Clock.
 */

type Level = "easy" | "medium" | "hard";
const ROUND_SIZE = 10;

interface Q {
  hundreds: number;
  tens: number;
  ones: number;
  answer: number;
  options: number[];
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQ(level: Level): Q {
  let h = 0;
  let t: number;
  let o: number;
  if (level === "easy") {
    t = rand(1, 9);
    o = rand(0, 9);
  } else if (level === "medium") {
    h = rand(1, 9);
    t = rand(1, 9);
    o = rand(1, 9);
  } else {
    h = rand(1, 9);
    // Allow zeros — that's the whole point of the hard level.
    // But not all zero (that's just hundreds, ambiguous).
    if (Math.random() < 0.5) {
      t = 0;
      o = rand(0, 9);
    } else {
      t = rand(0, 9);
      o = 0;
    }
  }

  const answer = h * 100 + t * 10 + o;
  const distractors = new Set<number>();
  while (distractors.size < 3) {
    // Plausible kid-mistake distractors:
    const candidates: number[] = [
      // Digits swapped (e.g. 247 → 274)
      h * 100 + o * 10 + t,
      // Off-by-one tens
      h * 100 + (t === 9 ? 8 : t + 1) * 10 + o,
      // Off-by-one hundreds
      (h === 9 ? 8 : h + 1) * 100 + t * 10 + o,
      // Forgot the zero (compresses to fewer digits)
      level === "hard" && t === 0 ? h * 10 + o : -1,
      level === "hard" && o === 0 ? h * 10 + t : -1,
      // Random plausible
      answer + 10,
      Math.max(1, answer - 10),
    ].filter((n) => n > 0 && n !== answer);
    const pick = candidates[rand(0, candidates.length - 1)];
    if (pick && pick !== answer && pick > 0) distractors.add(pick);
  }
  const options = [answer, ...distractors].sort(() => Math.random() - 0.5);
  return { hundreds: h, tens: t, ones: o, answer, options };
}

function buildRound(level: Level): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => buildQ(level));
}

const LEVEL_LABELS: Record<Level, string> = {
  easy: "Two Digits",
  medium: "Three Digits",
  hard: "Tricky Zeros",
};
const LEVEL_DESCS: Record<Level, string> = {
  easy: "Tens + Ones (11-99)",
  medium: "Hundreds + Tens + Ones (100-999)",
  hard: "Numbers with zeros (305, 410…)",
};

// Renamed from default export → named PlaceValueInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function PlaceValueInteractive() {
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
      speak("What number is this?", null, "en-US");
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
          type: `place_value_${level}`,
          itemId: `place-value-${level}-round`,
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
            title="Block Numbers"
            subtitle={
              stage === "picker"
                ? "Count the blocks — find the number"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE} · ${LEVEL_LABELS[level]}`
            }
            icon={<Boxes className="text-[#7C3AED]" />}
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
    <div className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center" style={{ borderTop: "5px solid #7C3AED" }}>
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-3">
        What number is this?
      </div>

      {/* Blocks + place-value labels combined into one row per column
          so each column reads as a single visual unit. Previously the
          labels lived below in a separate row, which doubled the
          vertical height and pushed the option grid off-screen on
          desktop. */}
      <div className="flex items-end justify-center gap-4 sm:gap-6 mb-4">
        {q.hundreds > 0 && (
          <div className="flex flex-col items-center gap-1">
            <BlockColumn kind="hundreds" count={q.hundreds} />
            <div className="text-center mt-1">
              <div className="text-[#7C3AED] text-base sm:text-lg font-black">
                {q.hundreds}
              </div>
              <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#707070]">
                Hundreds
              </div>
            </div>
          </div>
        )}
        {q.tens > 0 && (
          <div className="flex flex-col items-center gap-1">
            <BlockColumn kind="tens" count={q.tens} />
            <div className="text-center mt-1">
              <div className="text-[#7C3AED] text-base sm:text-lg font-black">
                {q.tens}
              </div>
              <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#707070]">
                Tens
              </div>
            </div>
          </div>
        )}
        {q.ones > 0 && (
          <div className="flex flex-col items-center gap-1">
            <BlockColumn kind="ones" count={q.ones} />
            <div className="text-center mt-1">
              <div className="text-[#7C3AED] text-base sm:text-lg font-black">
                {q.ones}
              </div>
              <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#707070]">
                Ones
              </div>
            </div>
          </div>
        )}
        {q.hundreds === 0 && q.tens === 0 && q.ones === 0 && (
          <div className="text-3xl text-[#A0A0A0]">—</div>
        )}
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
              style={{ color: state === "wrong" ? "#D9536C" : "#7C3AED" }}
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
 * MAB block column. Layout choices designed to fit in a single
 * question-card height even at the worst-case (9 hundreds):
 *   - hundreds → 3-wide grid (up to 3 rows tall). 9 hundreds = 3×3 =
 *                ~96 px tall instead of 9 stacked at 324 px tall.
 *   - tens     → row of vertical bars (always ≤ 9, short enough)
 *   - ones     → 5-wide grid (up to 2 rows of 5). 9 ones = 2 rows
 *                instead of a 9-cube vertical column that looked off
 *                next to the squat tens bars.
 * Colours: purple hundreds, blue tens, yellow ones — each column
 * reads as its own place-value identity.
 */
function BlockColumn({
  kind,
  count,
}: {
  kind: "hundreds" | "tens" | "ones";
  count: number;
}) {
  if (kind === "hundreds") {
    return (
      <div className="grid grid-cols-3 gap-1 items-center justify-items-center">
        {Array.from({ length: count }).map((_, i) => (
          <HundredFlat key={i} />
        ))}
      </div>
    );
  }
  if (kind === "tens") {
    return (
      <div className="flex items-end gap-1">
        {Array.from({ length: count }).map((_, i) => (
          <TenBar key={i} />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-5 gap-0.5 items-center justify-items-center">
      {Array.from({ length: count }).map((_, i) => (
        <OneCube key={i} />
      ))}
    </div>
  );
}

function HundredFlat() {
  return (
    <svg viewBox="0 0 40 40" width={28} height={28}>
      <rect x={0} y={0} width={40} height={40} rx={3} fill="#A78BFA" stroke="#7C3AED" strokeWidth={1} />
      {Array.from({ length: 10 }).map((_, r) =>
        Array.from({ length: 10 }).map((_, c) => (
          <rect
            key={`${r}-${c}`}
            x={c * 4}
            y={r * 4}
            width={4}
            height={4}
            fill="none"
            stroke="#7C3AED"
            strokeWidth={0.3}
            opacity={0.45}
          />
        )),
      )}
    </svg>
  );
}

function TenBar() {
  return (
    <svg viewBox="0 0 12 100" width={9} height={70}>
      <rect x={0} y={0} width={12} height={100} rx={2} fill="#60A5FA" stroke="#1D4ED8" strokeWidth={1} />
      {Array.from({ length: 10 }).map((_, i) => (
        <line
          key={i}
          x1={0}
          y1={i * 10}
          x2={12}
          y2={i * 10}
          stroke="#1D4ED8"
          strokeWidth={0.5}
          opacity={0.5}
        />
      ))}
    </svg>
  );
}

function OneCube() {
  return (
    <svg viewBox="0 0 12 12" width={10} height={10}>
      <rect x={0} y={0} width={12} height={12} rx={1.5} fill="#FBBF24" stroke="#B45309" strokeWidth={1} />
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
            {stars === 3 ? "Block builder!" : stars === 2 ? "Nice counting!" : "Stack the blocks again!"}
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
              className="w-full inline-flex items-center justify-center gap-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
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
