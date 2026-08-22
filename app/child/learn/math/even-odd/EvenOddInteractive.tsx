"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Check, Home, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playBoop, playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Even or Odd — quick identification drill.
 *
 * Flow:
 *   1. intro stage — explainer card with paired-dot vs orphan-dot
 *      visuals so the kid LEARNS the rule before being quizzed.
 *      Earlier shipped without an intro and went straight to "Is N
 *      even or odd?", which assumed the concept was already known —
 *      bad UX for KG / Class 1 first-timers.
 *   2. playing stage — 10 randomised questions (1..99). Numbers ≤ 20
 *      show paired dots so the rule is visible; numbers > 20 force
 *      the kid to apply it (last-digit shortcut).
 *   3. done stage — portal modal with stars, play-again and back-to-
 *      math buttons.
 */

const ROUND_SIZE = 10;
type Stage = "intro" | "playing";

interface Q {
  n: number;
  answer: "even" | "odd";
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildRound(): Q[] {
  return Array.from({ length: ROUND_SIZE }, () => {
    const n = rand(1, 99);
    return { n, answer: (n % 2 === 0 ? "even" : "odd") as "even" | "odd" };
  });
}

// Renamed from default export → named EvenOddInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function EvenOddInteractive() {
  const [stage, setStage] = useState<Stage>("intro");
  const [round, setRound] = useState<Q[]>(() => buildRound());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<"even" | "odd" | null>(null);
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
      speak(`Is ${q.n} even or odd?`, null, "en-US");
    }, 250);
    return () => clearTimeout(t);
  }, [q, done, stage]);

  function startDrill() {
    setStage("playing");
    setRound(buildRound());
    setIdx(0);
    setPicked(null);
    setRevealed(false);
    setScore(0);
    setDone(false);
  }

  function pick(side: "even" | "odd") {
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
          type: "even_odd",
          itemId: "even-odd-round",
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

  const showDots = q && q.n <= 20;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-2xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/math"
            title="Even or Odd?"
            subtitle={
              stage === "intro"
                ? "Let's learn what they mean!"
                : done
                  ? "Round complete!"
                  : `Question ${idx + 1} of ${ROUND_SIZE}`
            }
            icon={<span className="text-2xl sm:text-3xl">🎲</span>}
            rightSlot={
              stage === "playing" && !done ? (
                <button
                  onClick={() => setStage("intro")}
                  className="bg-white text-[#3D3548] px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm hover:shadow-md active:scale-95 inline-flex items-center gap-1"
                >
                  <X size={14} /> Help me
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
            {stage === "intro" && <IntroView onStart={startDrill} />}

            {stage === "playing" && q && (
              <div
                className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center"
                style={{ borderTop: "5px solid #0D9488" }}
              >
                <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-3">
                  Is this number
                </div>

                <div className="flex flex-col items-center gap-3 mb-5">
                  <span className="text-7xl sm:text-8xl md:text-9xl font-black text-[#0D9488]">
                    {q.n}
                  </span>
                  {showDots && (
                    <div
                      className="flex flex-wrap justify-center gap-1 max-w-xs"
                      aria-hidden
                    >
                      {Array.from({ length: q.n }).map((_, i) => {
                        const isPaired = i % 2 === 0 && i + 1 < q.n;
                        const isOrphan = !isPaired && i === q.n - 1;
                        return (
                          <span
                            key={i}
                            className="w-4 h-4 sm:w-5 sm:h-5 rounded-full"
                            style={{
                              background: isOrphan ? "#DC2626" : "#0D9488",
                              opacity: isPaired ? 1 : i % 2 === 1 ? 0.85 : 1,
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {(["even", "odd"] as const).map((side) => {
                    const isPicked = picked === side;
                    const isAnswer = side === q.answer;
                    let state: "idle" | "correct" | "wrong" = "idle";
                    if (revealed) {
                      if (isAnswer) state = "correct";
                      else if (isPicked) state = "wrong";
                    }
                    const color = side === "even" ? "#0D9488" : "#DC2626";
                    return (
                      <button
                        key={side}
                        onClick={() => pick(side)}
                        disabled={revealed}
                        className={`relative aspect-[2/1] sm:aspect-[3/1] rounded-2xl border-4 bg-white flex items-center justify-center text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-wider active:scale-95 transition-all ${
                          state === "correct"
                            ? "border-green-500 shadow-[0_0_0_4px_rgba(34,197,94,0.18)]"
                            : state === "wrong"
                              ? "border-[#D9536C] shadow-[0_0_0_4px_rgba(217,83,108,0.18)] sticker-shake"
                              : "border-[#E5E5E5] hover:border-[#FFD93D]"
                        } ${revealed && state === "idle" ? "opacity-50" : ""}`}
                        style={{ color: state === "wrong" ? "#D9536C" : color }}
                      >
                        {side}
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
              </div>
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

// ─── Intro / Explainer ─────────────────────────────────────────────

function IntroView({ onStart }: { onStart: () => void }) {
  // Examples: small numbers so the dot pattern is unmistakable.
  // Even numbers: 2, 4, 6 — all dots pair up.
  // Odd numbers: 1, 3, 5 — one dot left over (rendered red).
  const evenExamples = [2, 4, 6];
  const oddExamples = [1, 3, 5];

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Two side-by-side rule cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {/* EVEN rule card */}
        <div
          className="rounded-3xl bg-white shadow-lg p-4 sm:p-5 text-center"
          style={{ borderTop: "6px solid #0D9488" }}
        >
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest"
            style={{ background: "rgba(13, 148, 136, 0.15)", color: "#0D9488" }}
          >
            <Sparkles size={10} /> Even
          </div>
          <h3 className="text-lg sm:text-xl font-black text-[#3D3548] mt-2">
            All dots pair up!
          </h3>
          <div className="flex flex-col gap-2 mt-3">
            {evenExamples.map((n) => (
              <ExampleRow key={n} n={n} kind="even" />
            ))}
          </div>
        </div>

        {/* ODD rule card */}
        <div
          className="rounded-3xl bg-white shadow-lg p-4 sm:p-5 text-center"
          style={{ borderTop: "6px solid #DC2626" }}
        >
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest"
            style={{ background: "rgba(220, 38, 38, 0.15)", color: "#DC2626" }}
          >
            <Sparkles size={10} /> Odd
          </div>
          <h3 className="text-lg sm:text-xl font-black text-[#3D3548] mt-2">
            One dot is lonely!
          </h3>
          <div className="flex flex-col gap-2 mt-3">
            {oddExamples.map((n) => (
              <ExampleRow key={n} n={n} kind="odd" />
            ))}
          </div>
        </div>
      </div>

      {/* Trick hint + Start button */}
      <div
        className="rounded-2xl p-4 sm:p-5 text-center"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,217,61,0.25) 0%, rgba(255,159,102,0.25) 100%)",
          border: "1px dashed #FFD93D",
        }}
      >
        <p className="text-xs sm:text-sm font-bold text-[#3D3548]">
          <span className="font-black">Quick trick:</span> look at the LAST digit.{" "}
          <span className="font-black text-[#0D9488]">0 · 2 · 4 · 6 · 8</span> →
          even.{" "}
          <span className="font-black text-[#DC2626]">1 · 3 · 5 · 7 · 9</span> →
          odd.
        </p>
      </div>

      <button
        onClick={onStart}
        className="self-center inline-flex items-center justify-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white px-6 py-3 rounded-full font-black text-sm sm:text-base shadow-md active:scale-95"
      >
        I&apos;m ready! <ArrowRight size={16} />
      </button>
    </div>
  );
}

function ExampleRow({ n, kind }: { n: number; kind: "even" | "odd" }) {
  return (
    <div
      className="flex items-center justify-center gap-2 sm:gap-3 rounded-xl py-1.5 sm:py-2 px-2"
      style={{
        background: kind === "even" ? "rgba(13,148,136,0.06)" : "rgba(220,38,38,0.06)",
      }}
    >
      <span
        className="text-xl sm:text-2xl font-black w-7 text-center"
        style={{ color: kind === "even" ? "#0D9488" : "#DC2626" }}
      >
        {n}
      </span>
      <div className="flex gap-0.5 flex-wrap justify-center" aria-hidden>
        {Array.from({ length: n }).map((_, i) => {
          const isOrphan = kind === "odd" && i === n - 1;
          return (
            <span
              key={i}
              className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full"
              style={{
                background: isOrphan ? "#DC2626" : "#0D9488",
                opacity: isOrphan ? 1 : i % 2 === 1 ? 0.85 : 1,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Done modal ────────────────────────────────────────────────────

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
            {stars === 3
              ? "Even-Odd expert!"
              : stars === 2
                ? "Great work!"
                : "Almost — try once more!"}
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
