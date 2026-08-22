"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  BookOpen,
  Check,
  Home,
  RefreshCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { URDU_NUMBERS, type UrduNumber } from "@/lib/learn/math/urdu-numbers";

/**
 * Counting in Urdu — v3.5c flagship.
 *
 * Two-stage learn-by-recognition flow, same pattern as v2 vocab:
 *   1. **Learn stage** — 20-tile grid (1..20). Each tile shows the
 *      digit, the Urdu word in Nastaliq, and the romanised name.
 *      Tap a tile → it speaks the Urdu name via the TTS proxy. The
 *      kid plays through the grid until comfortable.
 *   2. **Quiz stage** — 10-question round. Each question plays the
 *      Urdu word audio and the kid picks the matching digit from 4
 *      options. First-attempt scoring, stars at the end.
 *
 * Pakistani kids learn to count in Urdu before English in most homes —
 * profeature.md §5.1 flags this as foundational. Reuses the existing
 * trace-attempt and progress API for mastery.
 */

const ROUND_SIZE = 10;
type Stage = "learn" | "quiz";

interface Q {
  answer: UrduNumber;
  options: number[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRound(): Q[] {
  const subjects = shuffle(URDU_NUMBERS).slice(0, ROUND_SIZE);
  return subjects.map((subject) => {
    const distractorPool = URDU_NUMBERS.filter((u) => u.n !== subject.n);
    const distractors = shuffle(distractorPool).slice(0, 3).map((u) => u.n);
    const options = shuffle([subject.n, ...distractors]);
    return { answer: subject, options };
  });
}

// Renamed from default export → named UrduCountingInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function UrduCountingInteractive() {
  const [stage, setStage] = useState<Stage>("learn");
  const [round, setRound] = useState<Q[]>(() => buildRound());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const firstAttemptRef = useRef(true);

  const q = round[idx];

  // Auto-play current question's audio on mount.
  useEffect(() => {
    if (stage !== "quiz" || done || !q) return;
    setPicked(null);
    setRevealed(false);
    firstAttemptRef.current = true;
    const t = setTimeout(() => {
      speak(q.answer.tts, null, "ur");
    }, 250);
    return () => clearTimeout(t);
  }, [q, done, stage]);

  function speakNumber(num: UrduNumber) {
    speak(num.tts, null, "ur");
  }

  function startQuiz() {
    setRound(buildRound());
    setIdx(0);
    setScore(0);
    setDone(false);
    setStage("quiz");
  }

  function pick(opt: number) {
    if (revealed || !q) return;
    setPicked(opt);
    const correct = opt === q.answer.n;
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
          type: "urdu_counting",
          itemId: "urdu-counting-round",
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
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/math"
            title="اردو میں گنتی"
            subtitle={
              stage === "learn"
                ? "Counting in Urdu — tap any number to hear it"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE}`
            }
            icon={<BookOpen className="text-[#E11D48]" />}
            rightSlot={
              stage === "quiz" ? (
                <button
                  onClick={() => setStage("learn")}
                  className="bg-white text-[#3D3548] px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm hover:shadow-md active:scale-95 inline-flex items-center gap-1"
                >
                  <X size={14} /> Learn again
                </button>
              ) : undefined
            }
          />

          {/* Stage tabs */}
          <div className="mt-3 flex justify-center sm:justify-start">
            <div className="inline-flex items-center gap-1 bg-[#F4ECDA]/70 p-1 rounded-2xl border border-[#F4ECDA] backdrop-blur-sm">
              {(
                [
                  { key: "learn" as const, label: "1. Learn" },
                  { key: "quiz" as const, label: "2. Quiz" },
                ] as const
              ).map(({ key, label }) => {
                const isActive = stage === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      if (key === "quiz" && stage !== "quiz") startQuiz();
                      else setStage(key);
                    }}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-black text-xs sm:text-sm tracking-wide transition-all ${
                      isActive
                        ? "bg-white text-[#3D3548] shadow-sm"
                        : "text-[#707070] hover:bg-white/60"
                    }`}
                    aria-pressed={isActive}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {stage === "quiz" && (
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

        {/* Scroll wrapper. Outer = overflow-y-auto (handles scrolling),
            inner = min-h-full flex items-center justify-center (centres
            content vertically WHEN it fits, otherwise the inner grows
            past min-h-full and scrolls naturally from the top). The
            previous pattern (`flex items-center` directly on the
            overflow container) made flexbox centre overflowing content,
            which pushes the top portion above the scroll origin and
            clips it permanently — kids couldn't scroll up to see the
            first row of tiles. */}
        <div className="flex-1 min-h-0 overflow-y-auto py-2">
          <div className="min-h-full w-full flex items-center justify-center">
            <div className="w-full">
              {stage === "learn" && (
                <LearnGrid onTap={speakNumber} onStartQuiz={startQuiz} />
              )}

              {stage === "quiz" && q && (
                <QuestionCard q={q} picked={picked} revealed={revealed} onPick={pick} />
              )}
            </div>
          </div>
        </div>

        {done && (
          <DoneScreen
            score={score}
            total={round.length}
            onRestart={restart}
            onBackToLearn={() => {
              setDone(false);
              setStage("learn");
            }}
          />
        )}

        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function LearnGrid({
  onTap,
  onStartQuiz,
}: {
  onTap: (n: UrduNumber) => void;
  onStartQuiz: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-5 gap-2 sm:gap-3">
        {URDU_NUMBERS.map((u) => (
          <button
            key={u.n}
            onClick={() => onTap(u)}
            className="aspect-square rounded-2xl bg-white shadow-sm border-2 border-transparent hover:border-[#FFD93D] active:scale-95 transition-all flex flex-col items-center justify-center gap-0.5 p-1"
          >
            <span
              className="text-2xl sm:text-3xl font-black"
              style={{ color: "#E11D48" }}
            >
              {u.n}
            </span>
            <span
              className="font-urdu font-black text-base sm:text-lg leading-tight"
              style={{ color: "#3D3548", lineHeight: 1.4 }}
            >
              {u.urdu}
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold text-[#707070] truncate max-w-full">
              {u.roman}
            </span>
          </button>
        ))}
      </div>
      <button
        onClick={onStartQuiz}
        className="self-center inline-flex items-center justify-center gap-2 bg-[#E11D48] hover:bg-[#BE123C] text-white px-6 py-3 rounded-full font-black text-sm sm:text-base shadow-md active:scale-95"
      >
        <Sparkles size={16} /> Quiz me!
      </button>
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
    <div
      className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center"
      style={{ borderTop: "5px solid #E11D48" }}
    >
      <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-2">
        Which number is this?
      </div>

      <button
        onClick={() => speak(q.answer.tts, null, "ur")}
        className="inline-flex items-center gap-2 bg-[#FFD93D] text-[#3D3548] px-4 py-2 rounded-full font-black text-sm shadow-sm hover:bg-[#F5C84B] active:scale-95 mb-4"
        aria-label="Listen again"
      >
        <Volume2 size={14} /> Listen again
      </button>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {q.options.map((opt) => {
          const isPicked = picked === opt;
          const isAnswer = opt === q.answer.n;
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
              className={`relative aspect-[3/2] sm:aspect-square rounded-2xl border-2 bg-white flex items-center justify-center text-4xl sm:text-5xl md:text-6xl font-black active:scale-95 transition-all ${
                state === "correct"
                  ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                  : state === "wrong"
                    ? "border-[#D9536C] shadow-[0_0_0_3px_rgba(217,83,108,0.18)] sticker-shake"
                    : "border-[#E5E5E5] hover:border-[#FFD93D]"
              } ${revealed && state === "idle" ? "opacity-55" : ""}`}
              style={{ color: state === "wrong" ? "#D9536C" : "#E11D48" }}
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
  onBackToLearn,
}: {
  score: number;
  total: number;
  onRestart: () => void;
  onBackToLearn: () => void;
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
      onClick={onBackToLearn}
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
          onClick={onBackToLearn}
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
            {stars === 3 ? "Urdu counter champion!" : stars === 2 ? "Great counting!" : "Almost there!"}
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
              onClick={onBackToLearn}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#E11D48] hover:bg-[#BE123C] text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              Learn more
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
