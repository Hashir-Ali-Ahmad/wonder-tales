"use client";

/**
 * Word Race — mini-game reward.
 *
 * Game loop:
 *   • Pick 5 random CVC words from the Reading Ladder M1 word list.
 *   • For each word the kid must catch the letters IN ORDER. e.g.
 *     "cat" → first catch a falling C, then A, then T.
 *   • Letters fall from the top of the arena. A mix of the next-needed
 *     letter and distractors spawns at a steady cadence.
 *   • Tap the right letter → caught, advance to next letter of word.
 *   • Tap a wrong letter → combo resets + soft wiggle penalty, no
 *     life lost (kids tap exploratorily; we don't punish that).
 *   • Correct letter falls off the bottom uncaught → -1 life.
 *   • 3 lives total; spell 5 words to win.
 *
 * Animation:
 *   • One requestAnimationFrame loop, ONE setState per frame. Physics
 *     and spawning are folded into the same updater so spawns never get
 *     overwritten by the physics pass. `fallingRef` mirrors the state
 *     eagerly so the next tick reads fresh values without waiting for
 *     React to commit.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, RefreshCcw, Home, Trophy } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import { BLEND_WORDS, type BlendWord } from "@/lib/learn/reading/english/blend-words";
import { playChime, playClick, playFanfare } from "@/lib/sounds";

type Phase = "ready" | "playing" | "won" | "lost";

interface FallingLetter {
  id: number;
  letter: string;
  x: number;  // % of arena width
  y: number;  // % of arena height
  vy: number; // % per second
  hue: string;
}

const WORDS_PER_RUN = 5;
const STARTING_LIVES = 3;
const SPAWN_INTERVAL_MS = 950;
const BASE_FALL_SPEED = 22;
const FALL_SPEED_RAMP = 3;
const CORRECT_SPAWN_CHANCE = 0.45;
const MAX_FALLING = 6;
const STARVATION_THRESHOLD = 3;

const DISTRACTOR_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const BUBBLE_HUES = [
  "#E11D48",
  "#0EA5E9",
  "#16A34A",
  "#F59E0B",
  "#7C3AED",
  "#DB2777",
];

function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function WordRaceGame() {
  const { recordCorrect, recordWrong, resetCombo } = useJuice();

  const [phase, setPhase] = useState<Phase>("ready");
  const [run, setRun] = useState<BlendWord[]>([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [letterIdx, setLetterIdx] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [falling, setFalling] = useState<FallingLetter[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [wordCompleteSplash, setWordCompleteSplash] = useState<BlendWord | null>(null);

  // Refs the RAF loop reads so it doesn't capture stale closures.
  const phaseRef = useRef(phase);
  const fallingRef = useRef(falling);
  const wordRef = useRef<BlendWord | null>(null);
  const letterIdxRef = useRef(letterIdx);
  const wordIdxRef = useRef(wordIdx);
  const lastSpawnAtRef = useRef(0);
  const sinceCorrectRef = useRef(0);
  const nextIdRef = useRef(1);
  const splashLockRef = useRef(false);   // freezes the loop during word-complete splash

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { fallingRef.current = falling; }, [falling]);
  useEffect(() => { letterIdxRef.current = letterIdx; }, [letterIdx]);
  useEffect(() => { wordIdxRef.current = wordIdx; }, [wordIdx]);
  useEffect(() => { wordRef.current = run[wordIdx] ?? null; }, [run, wordIdx]);

  const startRun = useCallback(() => {
    const picked = shuffle(BLEND_WORDS).slice(0, WORDS_PER_RUN);
    setRun(picked);
    setWordIdx(0);
    setLetterIdx(0);
    setLives(STARTING_LIVES);
    setFalling([]);
    fallingRef.current = [];
    setWordCompleteSplash(null);
    splashLockRef.current = false;
    resetCombo();
    nextIdRef.current = 1;
    lastSpawnAtRef.current = 0;
    sinceCorrectRef.current = 0;
    setPhase("playing");
  }, [resetCombo]);

  const currentWord = run[wordIdx];
  const neededLetter = currentWord?.letters[letterIdx]?.toUpperCase() ?? "";

  // The single RAF loop — runs while phase === "playing".
  // Both spawn + physics happen in ONE state update per frame so the
  // spawn never gets clobbered by the physics pass.
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dtSec = Math.min((ts - lastTs) / 1000, 0.06);
      lastTs = ts;

      // Pause physics while the word-complete splash is showing.
      if (splashLockRef.current) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const word = wordRef.current;
      if (!word) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const needed = word.letters[letterIdxRef.current]?.toUpperCase();

      const current = fallingRef.current;
      const next: FallingLetter[] = [];
      let neededMissed = false;

      // 1. Physics — advance each letter, drop those past the ground.
      for (const f of current) {
        const y = f.y + f.vy * dtSec;
        if (y >= 100) {
          if (needed && f.letter === needed) neededMissed = true;
          continue;
        }
        next.push({ ...f, y });
      }

      // 2. Spawn — if cadence elapsed and arena isn't full.
      const spawnEvery = Math.max(
        420,
        SPAWN_INTERVAL_MS - wordIdxRef.current * 60,
      );
      if (
        ts - lastSpawnAtRef.current > spawnEvery &&
        next.length < MAX_FALLING &&
        needed
      ) {
        const starving = sinceCorrectRef.current >= STARVATION_THRESHOLD;
        let letter: string;
        if (starving || Math.random() < CORRECT_SPAWN_CHANCE) {
          letter = needed;
          sinceCorrectRef.current = 0;
        } else {
          const pool = DISTRACTOR_POOL.filter((c) => c !== needed);
          letter = pickRandom(pool);
          sinceCorrectRef.current += 1;
        }
        const x = 10 + Math.random() * 80;
        const vy = BASE_FALL_SPEED + wordIdxRef.current * FALL_SPEED_RAMP;
        const hue = pickRandom(BUBBLE_HUES);
        next.push({
          id: nextIdRef.current++,
          letter,
          x,
          y: 0,
          vy,
          hue,
        });
        lastSpawnAtRef.current = ts;
      }

      // 3. Commit — update the ref eagerly so the next frame sees the
      // new state without waiting for React's re-render.
      fallingRef.current = next;
      setFalling(next);

      if (neededMissed) {
        setLives((l) => Math.max(0, l - 1));
        resetCombo();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, resetCombo]);

  // Watch for game-over.
  useEffect(() => {
    if (phase === "playing" && lives <= 0) {
      setPhase("lost");
    }
  }, [lives, phase]);

  // Tap / click on a bubble.
  function onCatch(target: FallingLetter) {
    if (phase !== "playing" || splashLockRef.current) return;
    const word = wordRef.current;
    if (!word) return;

    const needed = word.letters[letterIdxRef.current]?.toUpperCase();
    // Remove the tapped bubble immediately for visual feedback.
    const after = fallingRef.current.filter((f) => f.id !== target.id);
    fallingRef.current = after;
    setFalling(after);

    if (target.letter === needed) {
      playChime();
      recordCorrect({ color: word.color });
      const newLetterIdx = letterIdxRef.current + 1;
      if (newLetterIdx >= word.letters.length) {
        // Word complete!
        playFanfare();
        splashLockRef.current = true;
        setWordCompleteSplash(word);
        window.setTimeout(() => {
          setWordCompleteSplash(null);
          const nextWordIdx = wordIdxRef.current + 1;
          if (nextWordIdx >= run.length) {
            setPhase("won");
          } else {
            setWordIdx(nextWordIdx);
            setLetterIdx(0);
            setFalling([]);
            fallingRef.current = [];
            sinceCorrectRef.current = 0;
            lastSpawnAtRef.current = 0;
          }
          splashLockRef.current = false;
        }, 1100);
      } else {
        setLetterIdx(newLetterIdx);
        sinceCorrectRef.current = 0;
      }
    } else {
      playClick();
      recordWrong();
      setWrongFlash(true);
      window.setTimeout(() => setWrongFlash(false), 220);
    }
  }

  // Keyboard fallback — pressing A..Z catches the first matching bubble.
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (k.length !== 1 || k < "A" || k > "Z") return;
      const hit = fallingRef.current.find((f) => f.letter === k);
      if (hit) onCatch(hit);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #FEF3C7 0%, #FDE68A 40%, #FCA5A5 100%)",
        // Lock to viewport so the layout never produces a page scrollbar.
        height: "100dvh",
        width: "100vw",
      }}
    >
      {/* Top bar */}
      <div
        className="absolute top-0 left-0 right-0 z-30 flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2"
        style={{ paddingTop: "max(8px, env(safe-area-inset-top, 8px))" }}
      >
        <Link
          href="/child/games"
          aria-label="Back to games"
          className="bg-white/85 backdrop-blur p-2 rounded-full shadow active:scale-95 text-[#3D3548] flex-shrink-0"
        >
          <ArrowLeft size={18} aria-hidden />
        </Link>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 shadow flex-shrink-0">
          {Array.from({ length: STARTING_LIVES }).map((_, i) => (
            <Heart
              key={i}
              size={14}
              fill={i < lives ? "#E11D48" : "transparent"}
              stroke={i < lives ? "#E11D48" : "#9CA3AF"}
              strokeWidth={2.5}
              aria-hidden
            />
          ))}
        </div>
        {phase === "playing" && (
          <span className="px-2.5 py-1 rounded-full bg-white/85 shadow font-black text-xs text-[#3D3548] tabular-nums flex-shrink-0">
            {Math.min(wordIdx + 1, run.length)} / {WORDS_PER_RUN}
          </span>
        )}
        <div className="flex-1" />
        <ComboMeter color="#E11D48" />
      </div>

      {/* Target-word display */}
      {phase === "playing" && currentWord && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-20 bg-white/95 backdrop-blur px-3 sm:px-5 py-2 sm:py-3 rounded-3xl shadow-lg border-2"
          style={{
            top: "max(52px, calc(env(safe-area-inset-top, 0px) + 52px))",
            borderColor: currentWord.color,
          }}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 justify-center" aria-live="polite">
            {currentWord.letters.map((l, i) => {
              const isCaught = i < letterIdx;
              const isNeeded = i === letterIdx;
              return (
                <span
                  key={i}
                  className="inline-flex items-center justify-center font-black rounded-xl"
                  style={{
                    minWidth: 32,
                    height: 40,
                    padding: "0 6px",
                    fontSize: "clamp(20px, 5vw, 28px)",
                    background: isCaught
                      ? `${currentWord.color}22`
                      : isNeeded
                        ? "#FEF9C3"
                        : "#F3F4F6",
                    color: isCaught
                      ? currentWord.color
                      : isNeeded
                        ? "#7C2D12"
                        : "#9CA3AF",
                    border: isNeeded
                      ? `2px dashed ${currentWord.color}`
                      : "2px solid transparent",
                  }}
                >
                  {isCaught ? l.toUpperCase() : isNeeded ? "?" : "•"}
                </span>
              );
            })}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-center text-[#707070] mt-1">
            Catch: <span style={{ color: currentWord.color }}>{neededLetter}</span>
          </p>
        </div>
      )}

      {/* Play arena — falling letters absolute-positioned by %.
          Calculated to fill the viewport between the target-word card
          and the bottom safe-area, so on phones the playable height is
          maximised. */}
      <div
        className="absolute inset-x-0 overflow-hidden"
        style={{
          top: "clamp(140px, 22vh, 180px)",
          bottom: "max(8px, env(safe-area-inset-bottom, 8px))",
        }}
        aria-label="Play area"
      >
        {falling.map((f) => (
          <button
            key={f.id}
            type="button"
            // Use onPointerDown — fires the instant the finger / cursor
            // touches the bubble. `onClick` requires mouseup to be on
            // the SAME element, but the bubble is moving ~150 px/sec
            // so between tap-down and tap-up the bubble slides off the
            // finger and the click never registers. PointerDown side-
            // steps that entirely.
            onPointerDown={(e) => {
              e.preventDefault();
              onCatch(f);
            }}
            // Belt-and-braces: keyboard / accessibility tech still
            // produces a synthetic click — handle it the same way.
            onClick={() => onCatch(f)}
            aria-label={`Letter ${f.letter}`}
            className="absolute select-none flex items-center justify-center font-black active:scale-90"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              width: "clamp(46px, 11vw, 62px)",
              height: "clamp(46px, 11vw, 62px)",
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              background: `radial-gradient(circle at 30% 30%, ${f.hue}EE 0%, ${f.hue}AA 70%, ${f.hue}55 100%)`,
              color: "white",
              fontSize: "clamp(22px, 6vw, 30px)",
              boxShadow: `0 6px 18px ${f.hue}66, inset 0 2px 6px rgba(255,255,255,0.4)`,
              border: "3px solid white",
              cursor: "pointer",
              padding: 0,
              touchAction: "manipulation",
              // Keep bubbles above the wrong-flash overlay + word card,
              // so corner-floating juice elements (owl / mystery box)
              // don't accidentally block taps near the edges.
              zIndex: 25,
            }}
          >
            {f.letter}
          </button>
        ))}
        {/* Ground line — subtle visual cue */}
        <div
          aria-hidden
          className="absolute left-0 right-0 bottom-0 h-1"
          style={{
            background:
              "repeating-linear-gradient(90deg, #D97706 0 12px, transparent 12px 24px)",
            opacity: 0.55,
          }}
        />
      </div>

      {/* Wrong-tap red flash overlay */}
      {wrongFlash && (
        <div
          aria-hidden
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at center, rgba(225,29,72,0.18), transparent 60%)",
          }}
        />
      )}

      {/* Word-complete splash */}
      {wordCompleteSplash && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-40 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.18)" }}
        >
          <div
            className="bg-white rounded-3xl p-5 sm:p-6 shadow-2xl text-center max-w-xs w-full"
            style={{
              animation: "wt-pop-in 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
              border: `4px solid ${wordCompleteSplash.color}`,
            }}
          >
            <div className="text-5xl sm:text-6xl" aria-hidden>
              {wordCompleteSplash.emoji}
            </div>
            <h3
              className="text-2xl sm:text-3xl font-black mt-2"
              style={{ color: wordCompleteSplash.color }}
            >
              {wordCompleteSplash.word.toUpperCase()}!
            </h3>
            <p className="font-urdu text-lg sm:text-xl font-black text-[#3D3548] mt-1">
              {wordCompleteSplash.urdu}
            </p>
          </div>
        </div>
      )}

      {/* Start screen */}
      {phase === "ready" && <StartScreen onStart={startRun} />}

      {/* Lose screen */}
      {phase === "lost" && (
        <EndScreen
          title="So close!"
          subtitle={`You spelled ${wordIdx} ${wordIdx === 1 ? "word" : "words"} — let's try again.`}
          color="#E11D48"
          accentEmoji="🦉"
          onReplay={startRun}
        />
      )}

      {/* Win screen */}
      {phase === "won" && (
        <EndScreen
          title="You won!"
          subtitle={`${WORDS_PER_RUN} words spelled — speed reader!`}
          color="#16A34A"
          accentEmoji="🏆"
          onReplay={startRun}
          showTrophy
        />
      )}
    </div>
  );
}

function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(45,53,78,0.55)" }}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-7 text-center shadow-2xl"
        style={{ border: "4px solid #FFD93D" }}
      >
        <div className="flex justify-center" aria-hidden>
          <WonderOwl mood="celebrating" size={84} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548] mt-2">
          Word Race
        </h1>
        <p className="font-bold text-[#707070] mt-1 text-sm">
          Catch the falling letters in order to spell each word.
        </p>
        <ul className="text-left text-xs sm:text-sm text-[#3D3548] mt-4 space-y-1.5 bg-[#FFFBEB] border border-[#FCD34D] rounded-2xl p-3 sm:p-4">
          <li>📥 Tap the falling letters</li>
          <li>🔤 Catch them in word order — C, then A, then T</li>
          <li>❤️ You have 3 lives, ⭐ spell 5 words to win</li>
        </ul>
        <button
          type="button"
          onClick={onStart}
          className="mt-5 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-6 py-3 rounded-full font-black text-base shadow-lg active:scale-95 transition-transform"
        >
          Start Race
        </button>
      </div>
    </div>
  );
}

function EndScreen({
  title,
  subtitle,
  color,
  accentEmoji,
  onReplay,
  showTrophy,
}: {
  title: string;
  subtitle: string;
  color: string;
  accentEmoji: string;
  onReplay: () => void;
  showTrophy?: boolean;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(45,53,78,0.6)" }}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-7 text-center shadow-2xl"
        style={{ border: `4px solid ${color}` }}
      >
        <div className="text-5xl sm:text-6xl" aria-hidden>
          {accentEmoji}
        </div>
        <h2 className="text-2xl sm:text-3xl font-black mt-2" style={{ color }}>
          {title}
        </h2>
        {showTrophy && (
          <Trophy size={26} className="mx-auto mt-2" style={{ color }} />
        )}
        <p className="font-bold text-[#3D3548] mt-2 text-sm sm:text-base">
          {subtitle}
        </p>
        <div className="flex flex-col sm:flex-row gap-2 mt-5">
          <button
            type="button"
            onClick={onReplay}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-4 py-3 rounded-full font-black text-sm shadow active:scale-95"
          >
            <RefreshCcw size={16} aria-hidden /> Play again
          </button>
          <Link
            href="/child/games"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-4 py-3 rounded-full font-black text-sm shadow active:scale-95"
          >
            <Home size={16} aria-hidden /> Games
          </Link>
        </div>
      </div>
    </div>
  );
}
