"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, Coins, Home, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Pakistani Currency — v3.5 unique-to-Pakistan feature.
 *
 * Per profeature.md §0 ("kids learn money in their own currency") and
 * §5.3, Pakistani families want their children to recognise rupees
 * as soon as they can count. v3.5 ships the recognition + counting
 * drill; multi-bill change-making and word problems with money come
 * in v4 or v5.
 *
 * Two difficulty levels:
 *   - Easy:   one note OR coin, kid picks its value from 4 options
 *             (e.g. ₨ 100 note → options 50 / 100 / 200 / 500)
 *   - Medium: multiple notes / coins shown, kid picks the TOTAL
 *             (e.g. ₨ 100 + ₨ 50 + ₨ 10 = ₨ 160)
 *
 * Visual: notes rendered as colour-keyed pills matching the real-world
 * SBP note colours (₨ 10 green, ₨ 20 orange, ₨ 50 purple, ₨ 100 red,
 * ₨ 500 olive, ₨ 1000 blue, ₨ 5000 yellow). Coins as gold rounds.
 * The colour cues let pre-readers identify denominations before they
 * can read the digits — same way they'd handle a real note at home.
 */

type Level = "easy" | "medium";
const ROUND_SIZE = 10;

interface Denom {
  value: number;
  kind: "note" | "coin";
  /** Real-world note colour for SBP currency. Coins are gold. */
  bg: string;
  /** Text colour on the pill. */
  fg: string;
}

const DENOMS: Denom[] = [
  // Coins (most circulated)
  { value: 1, kind: "coin", bg: "#D4A574", fg: "#3D2817" },
  { value: 2, kind: "coin", bg: "#C99258", fg: "#3D2817" },
  { value: 5, kind: "coin", bg: "#B8843E", fg: "#FFFFFF" },
  { value: 10, kind: "coin", bg: "#A67324", fg: "#FFFFFF" },
  // Notes
  { value: 10, kind: "note", bg: "#16A34A", fg: "#FFFFFF" },
  { value: 20, kind: "note", bg: "#EA580C", fg: "#FFFFFF" },
  { value: 50, kind: "note", bg: "#7C3AED", fg: "#FFFFFF" },
  { value: 100, kind: "note", bg: "#DC2626", fg: "#FFFFFF" },
  { value: 500, kind: "note", bg: "#65A30D", fg: "#FFFFFF" },
  { value: 1000, kind: "note", bg: "#1D4ED8", fg: "#FFFFFF" },
  { value: 5000, kind: "note", bg: "#CA8A04", fg: "#3D3548" },
];

interface Q {
  items: Denom[];
  answer: number;
  options: number[];
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQ(level: Level): Q {
  if (level === "easy") {
    // One single denomination.
    const d = DENOMS[rand(0, DENOMS.length - 1)];
    const items = [d];
    const answer = d.value;
    // Plausible distractors: neighbouring denominations.
    const allValues = Array.from(new Set(DENOMS.map((x) => x.value)));
    const distractors = new Set<number>();
    while (distractors.size < 3) {
      const pick = allValues[rand(0, allValues.length - 1)];
      if (pick !== answer) distractors.add(pick);
    }
    const options = [answer, ...distractors].sort((a, b) => a - b);
    return { items, answer, options };
  }

  // Medium: 2-4 items, total ≤ 1000 (keep it kid-counted-on-fingers).
  const count = rand(2, 4);
  const items: Denom[] = [];
  // Restrict to denominations that don't produce huge totals.
  const smallDenoms = DENOMS.filter((d) => d.value <= 100);
  let total = 0;
  for (let i = 0; i < count; i++) {
    const d = smallDenoms[rand(0, smallDenoms.length - 1)];
    items.push(d);
    total += d.value;
  }
  const answer = total;
  const distractors = new Set<number>();
  while (distractors.size < 3) {
    const candidates = [
      answer + 10,
      Math.max(1, answer - 10),
      answer + 1,
      Math.max(1, answer - 1),
      answer + items[items.length - 1].value,
      Math.max(1, answer - items[0].value),
    ];
    const pick = candidates[rand(0, candidates.length - 1)];
    if (pick !== answer && pick > 0) distractors.add(pick);
  }
  const options = [answer, ...distractors].sort((a, b) => a - b);
  return { items, answer, options };
}

function buildRound(level: Level): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => buildQ(level));
}

const LEVEL_LABELS: Record<Level, string> = {
  easy: "Single Note / Coin",
  medium: "Add It Up",
};
const LEVEL_DESCS: Record<Level, string> = {
  easy: "Identify one note or coin",
  medium: "Count the total of 2-4 notes",
};

// Renamed from default export → named MoneyInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function MoneyInteractive() {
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
      const prompt = level === "easy" ? "How many rupees?" : "What is the total?";
      speak(prompt, null, "en-US");
    }, 250);
    return () => clearTimeout(t);
  }, [q, done, stage, level]);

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
          type: `money_${level}`,
          itemId: `money-${level}-round`,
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
            title="Rupee Magic"
            subtitle={
              stage === "picker"
                ? "Learn Pakistani notes and coins"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE} · ${LEVEL_LABELS[level]}`
            }
            icon={<Coins className="text-[#CA8A04]" />}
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
              // Reset `done` BEFORE switching stage — otherwise the
              // DoneScreen modal (which only checks `done`) stays
              // mounted on top of the picker until the kid taps a
              // new level. Same applies for the X close + backdrop
              // click since they all route through this callback.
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
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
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
  return (
    <div className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center" style={{ borderTop: "5px solid #CA8A04" }}>
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-3">
        {level === "easy" ? "How many rupees?" : "What is the total?"}
      </div>

      {/* The money */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4 flex-wrap">
        {q.items.map((d, i) => (
          <Money key={i} denom={d} />
        ))}
      </div>

      {/* Options */}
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
              className={`relative aspect-[3/2] sm:aspect-square rounded-2xl border-2 bg-white flex items-center justify-center gap-1 font-black active:scale-95 transition-all ${
                state === "correct"
                  ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                  : state === "wrong"
                    ? "border-[#D9536C] shadow-[0_0_0_3px_rgba(217,83,108,0.18)] sticker-shake"
                    : "border-[#E5E5E5] hover:border-[#FFD93D]"
              } ${revealed && state === "idle" ? "opacity-55" : ""}`}
              style={{ color: state === "wrong" ? "#D9536C" : "#CA8A04" }}
            >
              <span className="text-2xl sm:text-3xl">₨</span>
              <span className="text-3xl sm:text-4xl md:text-5xl">{opt}</span>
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

function Money({ denom }: { denom: Denom }) {
  if (denom.kind === "coin") {
    return (
      <div
        className="rounded-full flex items-center justify-center font-black shadow-md"
        style={{
          width: 60,
          height: 60,
          background: `radial-gradient(circle at 35% 30%, ${lighten(denom.bg, 0.2)}, ${denom.bg} 70%)`,
          color: denom.fg,
          border: "2px solid rgba(0,0,0,0.15)",
          boxShadow: "inset 0 2px 4px rgba(255,255,255,0.4), 0 4px 12px rgba(0,0,0,0.18)",
        }}
        aria-label={`${denom.value} rupee coin`}
      >
        <span className="text-base sm:text-lg">₨</span>
        <span className="text-xl sm:text-2xl">{denom.value}</span>
      </div>
    );
  }
  // Note: rectangular pill with band of colour.
  return (
    <div
      className="rounded-xl flex items-center justify-center font-black shadow-md border-2"
      style={{
        width: 100,
        height: 60,
        background: `linear-gradient(135deg, ${lighten(denom.bg, 0.15)} 0%, ${denom.bg} 100%)`,
        color: denom.fg,
        borderColor: "rgba(0,0,0,0.12)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.4), 0 6px 14px rgba(0,0,0,0.2)",
      }}
      aria-label={`${denom.value} rupee note`}
    >
      <span className="text-base sm:text-lg mr-1">₨</span>
      <span className="text-2xl sm:text-3xl">{denom.value}</span>
    </div>
  );
}

// Lighten a hex color by mixing it with white. Used for the coin/note
// highlight gradient so each denomination has a subtle 3D feel.
function lighten(hex: string, amount: number): string {
  const c = hex.replace("#", "");
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const mix = (channel: number) => Math.round(channel + (255 - channel) * amount);
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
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
            {stars === 3 ? "Money master!" : stars === 2 ? "Great counting!" : "Almost there!"}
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
              className="w-full inline-flex items-center justify-center gap-2 bg-[#CA8A04] hover:bg-[#A16207] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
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
