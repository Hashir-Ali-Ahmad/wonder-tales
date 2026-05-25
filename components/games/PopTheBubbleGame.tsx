"use client";

/**
 * Pop the Bubble — §4.3 mini-game reward (phonics-flavoured letter pop).
 *
 * Game loop:
 *   • App picks a target letter and speaks it via TTS. Big visual card
 *     at the top of the screen shows the letter too (accessibility +
 *     a fallback for the half-second TTS delay).
 *   • Bubbles RISE from the bottom of the play arena. ~45% are the
 *     target letter, the rest are distractors.
 *   • Pop (tap / click) the bubble matching the spoken letter →
 *     +1 round, fanfare, next letter.
 *   • Pop a wrong bubble → combo resets, soft wiggle, no life lost
 *     (kid is exploring — we don't punish that).
 *   • The target letter floats off the top uncaught → -1 life.
 *   • 3 lives total. Complete 8 letters to win.
 *
 * Engine is the mirror of Word Race: ONE RAF loop, ONE setState per
 * frame folding spawn + physics into the same updater so spawns never
 * get clobbered. fallingRef mirrors state eagerly.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  RefreshCcw,
  Home,
  Trophy,
  Volume2,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import { speak } from "@/lib/speech-utils";
import { playChime, playClick, playFanfare } from "@/lib/sounds";

type Phase = "ready" | "playing" | "won" | "lost";

interface Bubble {
  id: number;
  letter: string;
  x: number;   // % of arena width
  y: number;   // % of arena height (starts at 100, rises toward 0)
  vy: number;  // % per second (rising — applied as y -= vy * dt)
  drift: number; // small horizontal sway phase
  hue: string;
}

const ROUNDS_PER_RUN = 8;
const STARTING_LIVES = 3;
const SPAWN_INTERVAL_MS = 850;
const BASE_RISE_SPEED = 22;
const RISE_SPEED_RAMP = 2.5;
const TARGET_SPAWN_CHANCE = 0.45;
const MAX_BUBBLES = 7;
const STARVATION_THRESHOLD = 3;

const LETTER_POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const BUBBLE_HUES = [
  "#0EA5E9",
  "#22C55E",
  "#A855F7",
  "#F97316",
  "#EC4899",
  "#14B8A6",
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

export default function PopTheBubbleGame() {
  const { recordCorrect, recordWrong, resetCombo } = useJuice();

  const [phase, setPhase] = useState<Phase>("ready");
  const [run, setRun] = useState<string[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [roundSplash, setRoundSplash] = useState<string | null>(null);

  const phaseRef = useRef(phase);
  const bubblesRef = useRef(bubbles);
  const targetRef = useRef<string>("");
  const roundIdxRef = useRef(roundIdx);
  const lastSpawnAtRef = useRef(0);
  const sinceTargetRef = useRef(0);
  const nextIdRef = useRef(1);
  const splashLockRef = useRef(false);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { bubblesRef.current = bubbles; }, [bubbles]);
  useEffect(() => { roundIdxRef.current = roundIdx; }, [roundIdx]);
  useEffect(() => { targetRef.current = run[roundIdx] ?? ""; }, [run, roundIdx]);

  // Speak the target letter every time it changes (round advancement)
  // — but skip the initial empty-string state so we don't speak before
  // the kid has hit Start.
  useEffect(() => {
    if (phase !== "playing") return;
    const target = run[roundIdx];
    if (!target) return;
    speak(target).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, roundIdx]);

  const startRun = useCallback(() => {
    // Pick a fresh batch of letters for this run. Bias toward common
    // letters (more A/E/I/O than X/Z) by including each common letter
    // multiple times in the pool.
    const COMMON = "AEIOUBCDFGHLMNPRSTW".split("");
    const RARE = "JKQVXYZ".split("");
    const pool = [...COMMON, ...COMMON, ...RARE];
    const picked = shuffle(pool).slice(0, ROUNDS_PER_RUN);

    setRun(picked);
    setRoundIdx(0);
    setLives(STARTING_LIVES);
    setBubbles([]);
    bubblesRef.current = [];
    setRoundSplash(null);
    splashLockRef.current = false;
    resetCombo();
    nextIdRef.current = 1;
    lastSpawnAtRef.current = 0;
    sinceTargetRef.current = 0;
    setPhase("playing");
  }, [resetCombo]);

  const target = run[roundIdx];

  // RAF loop. Identical structure to Word Race but bubbles RISE.
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dtSec = Math.min((ts - lastTs) / 1000, 0.06);
      lastTs = ts;

      if (splashLockRef.current) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const tgt = targetRef.current;
      if (!tgt) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const current = bubblesRef.current;
      const next: Bubble[] = [];
      let targetMissed = false;

      // 1. Physics — rise + tiny horizontal sway. Drop off the top.
      for (const b of current) {
        const y = b.y - b.vy * dtSec;
        if (y <= -8) {
          if (b.letter === tgt) targetMissed = true;
          continue;
        }
        // Gentle sine wobble in x — purely cosmetic.
        const phase = (ts / 700) + b.drift;
        const xOffset = Math.sin(phase) * 1.4;
        const newX = Math.max(6, Math.min(94, b.x + xOffset * dtSec));
        next.push({ ...b, x: newX, y });
      }

      // 2. Spawn.
      const spawnEvery = Math.max(
        420,
        SPAWN_INTERVAL_MS - roundIdxRef.current * 35,
      );
      if (
        ts - lastSpawnAtRef.current > spawnEvery &&
        next.length < MAX_BUBBLES
      ) {
        const starving = sinceTargetRef.current >= STARVATION_THRESHOLD;
        let letter: string;
        if (starving || Math.random() < TARGET_SPAWN_CHANCE) {
          letter = tgt;
          sinceTargetRef.current = 0;
        } else {
          const distractorPool = LETTER_POOL.filter((c) => c !== tgt);
          letter = pickRandom(distractorPool);
          sinceTargetRef.current += 1;
        }
        const x = 12 + Math.random() * 76;
        const vy = BASE_RISE_SPEED + roundIdxRef.current * RISE_SPEED_RAMP;
        const hue = pickRandom(BUBBLE_HUES);
        const drift = Math.random() * Math.PI * 2;
        next.push({
          id: nextIdRef.current++,
          letter,
          x,
          y: 102,
          vy,
          drift,
          hue,
        });
        lastSpawnAtRef.current = ts;
      }

      bubblesRef.current = next;
      setBubbles(next);

      if (targetMissed) {
        setLives((l) => Math.max(0, l - 1));
        resetCombo();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, resetCombo]);

  useEffect(() => {
    if (phase === "playing" && lives <= 0) setPhase("lost");
  }, [lives, phase]);

  function onPop(target: Bubble) {
    if (phase !== "playing" || splashLockRef.current) return;
    const tgt = targetRef.current;
    if (!tgt) return;

    // Remove bubble immediately — visual feedback.
    const after = bubblesRef.current.filter((b) => b.id !== target.id);
    bubblesRef.current = after;
    setBubbles(after);

    if (target.letter === tgt) {
      playChime();
      recordCorrect({ color: BUBBLE_HUES[0] });
      playFanfare();
      splashLockRef.current = true;
      setRoundSplash(tgt);
      window.setTimeout(() => {
        setRoundSplash(null);
        const nextRound = roundIdxRef.current + 1;
        if (nextRound >= run.length) {
          setPhase("won");
        } else {
          setRoundIdx(nextRound);
          setBubbles([]);
          bubblesRef.current = [];
          sinceTargetRef.current = 0;
          lastSpawnAtRef.current = 0;
        }
        splashLockRef.current = false;
      }, 950);
    } else {
      playClick();
      recordWrong();
      setWrongFlash(true);
      window.setTimeout(() => setWrongFlash(false), 220);
    }
  }

  // Keyboard fallback — press a letter to pop the first matching bubble.
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (k.length !== 1 || k < "A" || k > "Z") return;
      const hit = bubblesRef.current.find((b) => b.letter === k);
      if (hit) onPop(hit);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Replay the current target via TTS (kid missed the audio cue).
  function replayTarget() {
    const t = targetRef.current;
    if (!t) return;
    speak(t).catch(() => {});
  }

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, #DBEAFE 0%, #BAE6FD 35%, #A7F3D0 100%)",
        height: "100dvh",
        width: "100vw",
      }}
    >
      {/* Soft sea-foam motifs in the background */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 80%, rgba(14,165,233,0.18), transparent 45%)," +
            "radial-gradient(circle at 80% 20%, rgba(34,197,94,0.15), transparent 45%)",
        }}
      />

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
            {Math.min(roundIdx + 1, run.length)} / {ROUNDS_PER_RUN}
          </span>
        )}
        <div className="flex-1" />
        <ComboMeter color="#0EA5E9" />
      </div>

      {/* Target letter card with replay button */}
      {phase === "playing" && target && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-20 bg-white/95 backdrop-blur px-4 sm:px-5 py-2.5 sm:py-3 rounded-3xl shadow-lg border-2 border-[#0EA5E9] flex items-center gap-3"
          style={{
            top: "max(52px, calc(env(safe-area-inset-top, 0px) + 52px))",
          }}
        >
          <div className="text-[10px] font-black uppercase tracking-widest text-[#0EA5E9]">
            Find
          </div>
          <span
            className="inline-flex items-center justify-center font-black bg-[#E0F2FE] text-[#0369A1] rounded-2xl"
            style={{
              minWidth: 44,
              height: 50,
              padding: "0 10px",
              fontSize: "clamp(26px, 6vw, 34px)",
              border: "2px dashed #0EA5E9",
            }}
          >
            {target}
          </span>
          <button
            type="button"
            onClick={replayTarget}
            aria-label="Replay sound"
            className="p-1.5 rounded-full bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] shadow active:scale-90 transition-transform"
          >
            <Volume2 size={16} aria-hidden />
          </button>
        </div>
      )}

      {/* Play arena — bubbles rise here from bottom */}
      <div
        className="absolute inset-x-0 overflow-hidden"
        style={{
          top: "clamp(140px, 22vh, 180px)",
          bottom: "max(8px, env(safe-area-inset-bottom, 8px))",
        }}
        aria-label="Play area"
      >
        {/* Soft water-line at the bottom — visual cue that bubbles emerge there */}
        <div
          aria-hidden
          className="absolute left-0 right-0 bottom-0 h-3"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, rgba(14,165,233,0.18) 100%)",
          }}
        />

        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onPop(b);
            }}
            onClick={() => onPop(b)}
            aria-label={`Bubble letter ${b.letter}`}
            className="absolute select-none flex items-center justify-center font-black active:scale-90"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: "clamp(54px, 13vw, 72px)",
              height: "clamp(54px, 13vw, 72px)",
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              // Bubble-y look — pale tinted gradient + soft glow rim
              background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.85) 0%, ${b.hue}99 35%, ${b.hue}44 80%, ${b.hue}11 100%)`,
              color: "#1F2937",
              fontSize: "clamp(22px, 6vw, 30px)",
              boxShadow: `0 4px 14px ${b.hue}55, inset 0 0 8px rgba(255,255,255,0.55), inset -4px -4px 10px ${b.hue}33`,
              border: `2px solid ${b.hue}88`,
              cursor: "pointer",
              padding: 0,
              touchAction: "manipulation",
              zIndex: 25,
              // Glassy highlight via a backdrop blur for that soap-bubble feel
              backdropFilter: "blur(2px)",
            }}
          >
            {b.letter}
          </button>
        ))}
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

      {/* Round-complete splash */}
      {roundSplash && (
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
              border: "4px solid #0EA5E9",
            }}
          >
            <div className="text-5xl sm:text-6xl" aria-hidden>
              🫧
            </div>
            <h3 className="text-3xl sm:text-4xl font-black mt-2 text-[#0369A1]">
              {roundSplash}!
            </h3>
            <p className="font-bold text-[#3D3548] mt-1 text-sm">Nice pop!</p>
          </div>
        </div>
      )}

      {phase === "ready" && <StartScreen onStart={startRun} />}

      {phase === "lost" && (
        <EndScreen
          title="Bubbles burst!"
          subtitle={`You popped ${roundIdx} ${roundIdx === 1 ? "letter" : "letters"} — give it another go.`}
          color="#E11D48"
          accentEmoji="🦉"
          onReplay={startRun}
        />
      )}

      {phase === "won" && (
        <EndScreen
          title="You won!"
          subtitle={`All ${ROUNDS_PER_RUN} letters popped — sharp ears!`}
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
        style={{ border: "4px solid #0EA5E9" }}
      >
        <div className="flex justify-center" aria-hidden>
          <WonderOwl mood="celebrating" size={84} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#3D3548] mt-2">
          Pop the Bubble
        </h1>
        <p className="font-bold text-[#707070] mt-1 text-sm">
          Listen for the letter. Pop the bubble that matches!
        </p>
        <ul className="text-left text-xs sm:text-sm text-[#3D3548] mt-4 space-y-1.5 bg-[#E0F2FE] border border-[#7DD3FC] rounded-2xl p-3 sm:p-4">
          <li>👂 Wonder says the letter — tap 🔊 to hear it again</li>
          <li>🫧 Pop the matching bubble before it floats away</li>
          <li>❤️ 3 lives · ⭐ pop {ROUNDS_PER_RUN} to win</li>
        </ul>
        <button
          type="button"
          onClick={onStart}
          className="mt-5 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-6 py-3 rounded-full font-black text-base shadow-lg active:scale-95 transition-transform"
        >
          Start Popping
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
