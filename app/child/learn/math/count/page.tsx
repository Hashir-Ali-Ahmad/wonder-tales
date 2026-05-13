"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, Home, RefreshCcw, Sparkles, X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { speak } from "@/lib/speech-utils";
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";

/**
 * Count With Me — number-sense drill for KG.
 *
 * A target count is shown (e.g. "Tap 5 apples"). The kid taps each
 * object on the canvas; tapped objects light up and a running counter
 * speaks the number out loud. When the running count matches the
 * target, success — confetti + auto-advance to next round.
 *
 * Rounds cycle through targets 1..10 with a variety of object emojis
 * (apples, stars, hearts, balloons, fish). 10 rounds = one session.
 */

const OBJECTS = ["🍎", "⭐", "❤️", "🎈", "🐟", "🌻", "🍓", "🦋", "🍪", "🌈"];
const ROUNDS_PER_SESSION = 10;

interface Round {
  target: number;
  emoji: string;
  /** Items rendered on screen — count >= target so kid has to pick the right number. */
  itemCount: number;
}

function buildRound(): Round {
  const target = 1 + Math.floor(Math.random() * 10);
  // Show 2-3 extras so the kid has to count carefully (not just tap all).
  const itemCount = target + 1 + Math.floor(Math.random() * 3);
  const emoji = OBJECTS[Math.floor(Math.random() * OBJECTS.length)];
  return { target, emoji, itemCount: Math.min(13, itemCount) };
}

const NUMBER_NAMES: Record<number, string> = {
  1: "one", 2: "two", 3: "three", 4: "four", 5: "five",
  6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten",
  11: "eleven", 12: "twelve", 13: "thirteen",
};

export default function CountPage() {
  const [round, setRound] = useState<Round>(() => buildRound());
  const [tapped, setTapped] = useState<Set<number>>(new Set());
  const [roundNum, setRoundNum] = useState(1);
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Speak the target on mount of each round.
  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => {
      speak(`Tap ${NUMBER_NAMES[round.target] || round.target} ${round.emoji}`, null, "en-US");
    }, 200);
    return () => clearTimeout(t);
  }, [round, done]);

  function tap(idx: number) {
    if (done) return;
    if (tapped.has(idx)) return;
    const next = new Set(tapped);
    next.add(idx);
    setTapped(next);
    // Speak the new count.
    const count = next.size;
    speak(NUMBER_NAMES[count] || String(count), null, "en-US");
    if (count === round.target) {
      // Success — pulse + chime, advance.
      playChime();
      setTimeout(advance, 900);
    } else if (count > round.target) {
      // Overshoot — reset the round's taps so the kid can recount.
      setTimeout(() => setTapped(new Set()), 600);
    }
  }

  function advance() {
    if (roundNum >= ROUNDS_PER_SESSION) {
      setDone(true);
      playFanfare();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);
      // Log progress
      fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          xp: 25,
          type: "count",
          itemId: "count-session",
        }),
      }).catch(() => {});
      return;
    }
    setRoundNum((n) => n + 1);
    setTapped(new Set());
    setRound(buildRound());
  }

  function restart() {
    setRoundNum(1);
    setTapped(new Set());
    setRound(buildRound());
    setDone(false);
  }

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/math"
            title="Count With Me"
            subtitle={done ? "Session complete!" : `Round ${roundNum} of ${ROUNDS_PER_SESSION}`}
            icon={<span className="text-2xl sm:text-3xl">🔢</span>}
          />

          {/* Progress bar */}
          <div className="mt-4 mb-3 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${(roundNum / ROUNDS_PER_SESSION) * 100}%`,
                background: "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
              }}
            />
          </div>
        </div>

        {/* Target card + grid centred vertically in the remaining
            canvas. Stays mounted even after `done` — the DoneScreen
            is a portal modal overlay. */}
        <div className="flex-1 min-h-0 flex items-center justify-center overflow-y-auto py-2">
          <div className="w-full">
        {!done && (
          <>
            {/* Target card */}
            <div className="rounded-3xl bg-white shadow-md p-4 sm:p-6 text-center mb-4">
              <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-1">
                Tap
              </div>
              <div className="flex items-center justify-center gap-3 sm:gap-4">
                <span className="text-5xl sm:text-6xl md:text-7xl font-black text-[#2563EB]">
                  {round.target}
                </span>
                <span className="text-5xl sm:text-6xl md:text-7xl" aria-hidden>
                  {round.emoji}
                </span>
              </div>
              <div className="mt-2 text-xs sm:text-sm font-bold text-[#707070]">
                Tapped: <span className="text-[#3D3548] font-black">{tapped.size}</span>
              </div>
            </div>

            {/* Object grid */}
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-3 sm:gap-4 px-2">
              {Array.from({ length: round.itemCount }).map((_, i) => {
                const isTapped = tapped.has(i);
                return (
                  <button
                    key={i}
                    onClick={() => tap(i)}
                    className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-4xl sm:text-5xl md:text-6xl active:scale-90 transition-all ${
                      isTapped
                        ? "bg-green-50 border-green-400"
                        : "bg-white border-[#E5E5E5] hover:border-[#FFD93D]"
                    }`}
                  >
                    <span style={{ opacity: isTapped ? 0.4 : 1 }}>{round.emoji}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

          </div>
        </div>

        {done && <DoneScreen onRestart={restart} />}

        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function DoneScreen({ onRestart }: { onRestart: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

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
            <WonderOwl size={104} mood="celebrating" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] mt-1">
            Counting champion!
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#707070]">
            You finished all 10 rounds.
          </p>
          <div className="flex items-center gap-1 mt-1" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={28} />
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
