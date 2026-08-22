"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Home,
  Pause,
  Play,
  RefreshCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EntranceStagger from "@/components/premium/EntranceStagger";
import { PAHADAY, type PahadaTable } from "@/lib/learn/math/tables";
import { speak, stopSpeaking, getSpeaking, subscribeSpeaking } from "@/lib/speech-utils";
import { playChime, playFanfare, playBoop } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { useSession } from "next-auth/react";
import { emitChildActivity } from "@/lib/socket";

type Stage = "picker" | "learn" | "quiz" | "done";

/**
 * Pahaday memoriser — v3 flagship.
 *
 * Three stages: picker → learn (chant-along) → quiz → done.
 *
 *   - picker: 14 tiles, one per table (2..15). Tap to enter learn mode.
 *   - learn:  rows scroll into a focus card. Tap Play to chant line-by-
 *             line with TTS in the chosen language (Urdu chant by
 *             default — the authentic Pakistani-school rhythm). Pause,
 *             prev/next, language toggle. After all 12 rows, "Quiz me!"
 *             unlocks the quiz mode.
 *   - quiz:   10 randomised questions from the table. Kid taps the
 *             correct product from 4 options. First-try scoring; honest
 *             feedback per v1.5 pattern.
 *   - done:   stars + Play again / Pick another table.
 *
 * Mastery: each completed quiz round logs to `/api/child/progress` with
 * type=`pahada_<n>` so parent dashboard + badge engine pick it up.
 */
/**
 * Wait for a `speak()` call to actually finish playing — by watching
 * the speaking-state pub/sub instead of guessing a duration with
 * setTimeout. Resolves when `getSpeaking()` flips false after first
 * going true. Safety timeout (12s) so a TTS hang doesn't lock the
 * chant loop forever.
 */
function speakAndWait(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    let started = false;
    let unsubscribe: (() => void) | null = null;
    const safety = setTimeout(() => {
      unsubscribe?.();
      resolve();
    }, 12_000);
    unsubscribe = subscribeSpeaking((speaking) => {
      if (speaking) {
        started = true;
      } else if (started) {
        clearTimeout(safety);
        unsubscribe?.();
        resolve();
      }
    });
    speak(text, null, lang);
    // If TTS never starts (network error etc), the subscribeSpeaking
    // callback fires once with `false` synchronously; that's not a
    // "finished" signal so `started` stays false and we wait on the
    // 12s safety. Add a quicker "never-started" fallback at 1.5s.
    setTimeout(() => {
      if (!started && !getSpeaking()) {
        clearTimeout(safety);
        unsubscribe?.();
        resolve();
      }
    }, 1_500);
  });
}

// Renamed from default export → named PahadayInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function PahadayInteractive() {
  const { data: session } = useSession();
  const [stage, setStage] = useState<Stage>("picker");
  const [tableN, setTableN] = useState<number>(2);
  const [rowIdx, setRowIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cancelRef = useRef(false);

  const table: PahadaTable = useMemo(
    () => PAHADAY.find((t) => t.n === tableN) ?? PAHADAY[0],
    [tableN],
  );

  // Stop any TTS in flight when stage / table changes.
  useEffect(() => {
    return () => {
      cancelRef.current = true;
      stopSpeaking();
    };
  }, []);

  function pickTable(n: number) {
    setTableN(n);
    setRowIdx(0);
    setStage("learn");
    if (session?.user) {
      emitChildActivity(
        session.user.parentId || "",
        session.user.name || "Your child",
        "is learning pahaday",
        `Table of ${n}`,
      );
    }
  }

  // Chant-along auto-plays in ENGLISH by default — Pakistani Urdu
  // chant is offered per-row via a separate button (see LearnView's
  // اردو button) so the audio is on-demand, not automatic. Kids want
  // to hear English line-by-line, the Urdu chant is the cultural
  // depth touch they trigger themselves.
  async function chant() {
    if (playing) {
      cancelRef.current = true;
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    cancelRef.current = false;
    for (let i = rowIdx; i < table.rows.length; i++) {
      if (cancelRef.current) break;
      setRowIdx(i);
      // Wait for the actual audio end (via subscribeSpeaking) instead
      // of a setTimeout duration estimate — Urdu TTS over the proxy
      // has variable network latency that made the old fixed-timeout
      // skip past unfinished lines.
      await speakAndWait(table.rows[i].en, "en-US");
      if (cancelRef.current) break;
      // Small breath between lines (matches the cadence of a real
      // class chant: each row → pause → next row).
      await new Promise<void>((resolve) => {
        const t = setTimeout(resolve, 350);
        const i2 = setInterval(() => {
          if (cancelRef.current) {
            clearTimeout(t);
            clearInterval(i2);
            resolve();
          }
        }, 50);
        setTimeout(() => clearInterval(i2), 400);
      });
    }
    setPlaying(false);
  }

  // Play just the current row in Urdu — triggered by the اردو button
  // on the current-row card. Doesn't interfere with the auto-chant
  // loop (which is English-only). Cancels any in-flight audio first.
  function speakUrduRow() {
    cancelRef.current = true;
    stopSpeaking();
    setPlaying(false);
    setTimeout(() => {
      speak(table.rows[rowIdx].ur, null, "ur");
    }, 50);
  }

  function step(delta: number) {
    cancelRef.current = true;
    stopSpeaking();
    setPlaying(false);
    const next = Math.max(0, Math.min(table.rows.length - 1, rowIdx + delta));
    setRowIdx(next);
  }

  function backToPicker() {
    cancelRef.current = true;
    stopSpeaking();
    setPlaying(false);
    setStage("picker");
  }

  // For learn / quiz / done stages, vertically centre the content
  // inside the available canvas (between the page header and the
  // FinishBar shelf). The picker has its own grid layout and reads
  // better top-aligned, so it keeps the standard overflow-y-auto.
  const centred = stage === "learn" || stage === "quiz" || stage === "done";

  return (
    <div
      className={`bg-[#FFFDD0] p-3 sm:p-5 md:p-8 ${
        centred ? "h-full overflow-hidden flex flex-col" : "h-full overflow-y-auto"
      }`}
    >
      <div
        className={`max-w-5xl mx-auto w-full ${
          centred ? "flex flex-col flex-1 min-h-0" : ""
        }`}
      >
        <PageHeader
          backHref={stage === "picker" ? "/child/learn/math" : "/child/learn/math"}
          title={stage === "picker" ? "Pahaday — Pick a Table" : table.enLabel}
          subtitle={
            stage === "picker"
              ? "Multiplication tables 2 to 15, Pakistani school style"
              : stage === "learn"
                ? `${rowIdx + 1} of ${table.rows.length}`
                : ""
          }
          icon={<span className="text-2xl sm:text-3xl">{stage === "picker" ? "✖️" : table.emoji}</span>}
          rightSlot={
            stage !== "picker" ? (
              <button
                onClick={backToPicker}
                className="bg-white text-[#3D3548] px-3 py-1.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm hover:shadow-md active:scale-95 inline-flex items-center gap-1"
              >
                <X size={14} /> Pick another
              </button>
            ) : undefined
          }
        />

        {stage === "picker" && (
          <PickerView onPick={pickTable} />
        )}

        {/* Centred content area for learn / quiz so the focus card +
            controls sit in the middle of the canvas on mobile and
            tablets (was previously top-aligned with empty space below). */}
        {(stage === "learn" || stage === "quiz" || stage === "done") && (
          <div className="flex-1 min-h-0 flex items-center justify-center overflow-y-auto py-2">
            <div className="w-full">
              {stage === "learn" && (
                <LearnView
                  table={table}
                  rowIdx={rowIdx}
                  playing={playing}
                  onPlay={chant}
                  onPrev={() => step(-1)}
                  onNext={() => step(1)}
                  onSpeakUrdu={speakUrduRow}
                  onQuiz={() => {
                    cancelRef.current = true;
                    stopSpeaking();
                    setPlaying(false);
                    setStage("quiz");
                  }}
                />
              )}

              {/* Quiz view stays mounted during "done" too — the
                  DoneView is a portal modal that overlays it.
                  Keeping the quiz screen visible underneath feels
                  coherent ("you just finished THIS round") instead
                  of blanking the page. */}
              {(stage === "quiz" || stage === "done") && (
                <QuizView
                  table={table}
                  onDone={() => setStage("done")}
                  onExit={() => setStage("learn")}
                />
              )}
            </div>
          </div>
        )}

        {stage === "done" && (
          <DoneView
            table={table}
            onAgain={() => setStage("quiz")}
            onPickAnother={() => setStage("picker")}
          />
        )}
      </div>
    </div>
  );
}

// ─── Picker ────────────────────────────────────────────────────────

function PickerView({ onPick }: { onPick: (n: number) => void }) {
  return (
    <EntranceStagger
      className="mt-4 sm:mt-6 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4"
      amount={20}
    >
      {PAHADAY.map((t) => (
        <button
          key={t.n}
          onClick={() => onPick(t.n)}
          className="relative aspect-square rounded-2xl shadow-md flex flex-col items-center justify-center gap-1 text-white p-2 hover:-translate-y-1 active:scale-95 transition-all overflow-hidden"
          style={{ background: t.color }}
        >
          <div className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "14px 14px",
            }}
          />
          <span className="text-2xl sm:text-3xl" aria-hidden>{t.emoji}</span>
          <span className="text-3xl sm:text-4xl font-black drop-shadow-md leading-none">
            {t.n}
          </span>
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest opacity-90">
            Table
          </span>
        </button>
      ))}
    </EntranceStagger>
  );
}

// ─── Learn (chant-along) ───────────────────────────────────────────

function LearnView({
  table,
  rowIdx,
  playing,
  onPlay,
  onPrev,
  onNext,
  onSpeakUrdu,
  onQuiz,
}: {
  table: PahadaTable;
  rowIdx: number;
  playing: boolean;
  onPlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSpeakUrdu: () => void;
  onQuiz: () => void;
}) {
  const row = table.rows[rowIdx];
  return (
    <div className="mt-4 sm:mt-6 flex flex-col items-center">
      {/* Focus card — current row big, large product. English chant
          on top (the auto-played line), Urdu chant below with its own
          tap-to-play button so the kid can hear the Pakistani chant
          on demand. */}
      <div
        className="w-full max-w-xl rounded-3xl bg-white shadow-xl p-5 sm:p-8 text-center"
        style={{ borderTop: `6px solid ${table.color}` }}
      >
        {/* The math sentence */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 mb-3 sm:mb-4">
          <span
            className="text-4xl sm:text-5xl md:text-6xl font-black"
            style={{ color: table.color }}
          >
            {table.n}
          </span>
          <span className="text-3xl sm:text-4xl text-[#A0A0A0] font-black">×</span>
          <span className="text-4xl sm:text-5xl md:text-6xl font-black text-[#3D3548]">
            {row.factor}
          </span>
          <span className="text-3xl sm:text-4xl text-[#A0A0A0] font-black">=</span>
          <span
            className="text-4xl sm:text-5xl md:text-6xl font-black"
            style={{ color: table.color }}
          >
            {row.product}
          </span>
        </div>

        {/* English chant line (auto-played by the Chant-along button) */}
        <div
          className="text-xl sm:text-2xl md:text-3xl font-black text-[#3D3548] my-2"
          style={{ lineHeight: 1.4 }}
        >
          {row.en}
        </div>

        {/* Urdu chant line + per-row "play in Urdu" button. The Urdu
            audio is intentionally NOT in the auto-chant — Pakistani
            chant rhythm differs from English cadence, mixing them
            sounds chaotic. Kid taps the pink اردو pill to hear this
            row in proper Pakistani school rhythm. */}
        <div className="flex items-center justify-center gap-3 mt-3 mb-1 flex-wrap">
          <span
            className="font-urdu text-2xl sm:text-3xl font-black"
            style={{ color: table.color, lineHeight: 1.8, paddingBottom: "0.25rem" }}
          >
            {row.ur}
          </span>
          <button
            onClick={onSpeakUrdu}
            className="inline-flex items-center gap-1.5 bg-[#E96479] hover:bg-[#D85368] text-white px-3 py-1.5 rounded-full font-black text-xs sm:text-sm shadow-sm active:scale-95"
            aria-label="Listen to this line in Urdu"
          >
            <Volume2 size={14} />
            <span
              className="font-urdu text-base"
              style={{ lineHeight: 1.6, display: "inline-block" }}
            >
              اردو
            </span>
          </button>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-1 mt-4 mb-3 flex-wrap">
          {table.rows.map((_, i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full transition-all"
              style={{
                background: i === rowIdx
                  ? table.color
                  : i < rowIdx
                    ? "rgba(0,0,0,0.45)"
                    : "rgba(0,0,0,0.15)",
                transform: i === rowIdx ? "scale(1.5)" : "scale(1)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 mt-5 w-full max-w-xl flex-wrap">
        <button
          onClick={onPrev}
          disabled={rowIdx === 0}
          className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 active:scale-95 hover:shadow-lg flex items-center justify-center"
          aria-label="Previous"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          onClick={onPlay}
          className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider"
          style={{ background: table.color }}
        >
          {playing ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Chant along</>}
        </button>
        <button
          onClick={onNext}
          disabled={rowIdx === table.rows.length - 1}
          className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 active:scale-95 hover:shadow-lg flex items-center justify-center"
          aria-label="Next"
        >
          <ArrowRight size={20} />
        </button>
        {/* Persistent Home shortcut — same pattern as the Kalimas/Duas
            nav rows so the kid can bail back to Math Hub without
            tapping the header. */}
        <Link
          href="/child/learn/math"
          className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] flex items-center justify-center hover:shadow-lg active:scale-95"
          aria-label="Back to Math"
        >
          <Home size={18} />
        </Link>
      </div>

      {/* Quiz CTA — bottom of focus card */}
      <button
        onClick={onQuiz}
        className="mt-4 inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
      >
        <Sparkles size={16} /> Quiz me on this table!
      </button>
    </div>
  );
}

// ─── Quiz ──────────────────────────────────────────────────────────

interface QuizQ {
  table: number;
  factor: number;
  answer: number;
  options: number[];
}

function buildQuiz(table: PahadaTable): QuizQ[] {
  // 10 questions; sample without replacement from the 12 rows.
  const shuffled = [...table.rows].sort(() => Math.random() - 0.5).slice(0, 10);
  return shuffled.map((row) => {
    const answer = row.product;
    // Three plausible distractors — near the correct product so
    // guessing is real work. Pulled from the same table's products
    // (so they "look like multiples of N") plus some offsets.
    const tableProducts = table.rows.map((r) => r.product).filter((p) => p !== answer);
    const distractors = new Set<number>();
    while (distractors.size < 3) {
      const pool: number[] = [
        ...tableProducts,
        answer + table.n,
        answer - table.n,
        answer + 1,
        answer - 1,
      ];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick !== answer && pick > 0) distractors.add(pick);
    }
    const options = [answer, ...distractors];
    options.sort(() => Math.random() - 0.5);
    return { table: table.n, factor: row.factor, answer, options };
  });
}

function QuizView({
  table,
  onDone,
  onExit,
}: {
  table: PahadaTable;
  onDone: () => void;
  onExit: () => void;
}) {
  const [questions] = useState<QuizQ[]>(() => buildQuiz(table));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const firstAttemptRef = useRef(true);
  const loggedRef = useRef(false);

  const q = questions[idx];
  const total = questions.length;

  useEffect(() => {
    setPicked(null);
    setRevealed(false);
    firstAttemptRef.current = true;
  }, [idx]);

  // Log progress + advance to done on completion.
  useEffect(() => {
    if (idx >= total && !loggedRef.current) {
      loggedRef.current = true;
      fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          xp: Math.max(5, score * 5),
          type: "pahada",
          itemId: `pahada:${table.n}`,
        }),
      }).catch(() => {});
      onDone();
    }
  }, [idx, total, score, table.n, onDone]);

  function pick(opt: number) {
    if (revealed || !q) return;
    setPicked(opt);
    const correct = opt === q.answer;
    if (correct) {
      playChime();
      setRevealed(true);
      const wasFirst = firstAttemptRef.current;
      if (wasFirst) setScore((s) => s + 1);
      setTimeout(() => setIdx((i) => i + 1), 700);
    } else {
      playBoop();
      firstAttemptRef.current = false;
      setTimeout(() => setRevealed(true), 350);
      setTimeout(() => setIdx((i) => i + 1), 1500);
    }
  }

  if (!q) return null;

  return (
    <div className="mt-4 flex flex-col items-center">
      <div className="w-full max-w-2xl">
        {/* Progress bar */}
        <div className="flex items-center gap-3 mb-3 sm:mb-4">
          <span className="text-[10px] font-black uppercase tracking-widest text-[#707070]">
            Q {idx + 1} of {total}
          </span>
          <div className="h-1.5 flex-1 rounded-full bg-[#F4ECDA] overflow-hidden">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${((idx + 1) / total) * 100}%`,
                background: table.color,
              }}
            />
          </div>
          <button
            onClick={onExit}
            className="text-[10px] font-bold text-[#707070] hover:text-[#D9536C] flex items-center gap-1"
          >
            <X size={12} /> Exit
          </button>
        </div>

        {/* Question card */}
        <div
          className="rounded-3xl bg-white shadow-lg p-5 sm:p-7 text-center"
          style={{ borderTop: `5px solid ${table.color}` }}
        >
          <div className="text-xs sm:text-sm font-black uppercase tracking-widest text-[#707070] mb-2">
            What is
          </div>
          <div className="flex items-center justify-center gap-3 mb-5">
            <span
              className="text-4xl sm:text-5xl md:text-6xl font-black"
              style={{ color: table.color }}
            >
              {q.table}
            </span>
            <span className="text-3xl sm:text-4xl text-[#A0A0A0] font-black">×</span>
            <span className="text-4xl sm:text-5xl md:text-6xl font-black text-[#3D3548]">
              {q.factor}
            </span>
            <span className="text-3xl sm:text-4xl text-[#A0A0A0] font-black">=</span>
            <span className="text-4xl sm:text-5xl md:text-6xl font-black text-[#A0A0A0]">
              ?
            </span>
          </div>

          {/* Options 2×2 on phone, 1×4 on tablet+ */}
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
                  onClick={() => pick(opt)}
                  disabled={revealed}
                  className={`relative aspect-[3/2] sm:aspect-square rounded-2xl border-2 bg-white flex items-center justify-center text-3xl sm:text-4xl md:text-5xl font-black active:scale-95 transition-all ${
                    state === "correct"
                      ? "border-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.18)]"
                      : state === "wrong"
                        ? "border-[#D9536C] shadow-[0_0_0_3px_rgba(217,83,108,0.18)] sticker-shake"
                        : "border-[#E5E5E5] hover:border-[#FFD93D]"
                  } ${revealed && state === "idle" ? "opacity-55" : ""}`}
                  style={{ color: state === "wrong" ? "#D9536C" : table.color }}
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
      </div>
    </div>
  );
}

// ─── Done ──────────────────────────────────────────────────────────

function DoneView({
  table,
  onAgain,
  onPickAnother,
}: {
  table: PahadaTable;
  onAgain: () => void;
  onPickAnother: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    playFanfare();
    setShowConfetti(true);
    const t = setTimeout(() => setShowConfetti(false), 1800);
    return () => clearTimeout(t);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Round complete"
      onClick={onPickAnother}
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
      <ConfettiBurst trigger={showConfetti} duration={2500} />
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
          onClick={onPickAnother}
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
            Great job!
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#707070]">
            You finished the {table.enLabel.toLowerCase()}!
          </p>
          <div className="flex items-center gap-1 mt-1" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={28} />
            ))}
          </div>
          {/* Buttons stack vertically on every viewport — uniform
              done-modal pattern across the app. */}
          <div className="flex flex-col gap-2 mt-5 w-full">
            <button
              onClick={onAgain}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <RefreshCcw size={14} /> Play again
            </button>
            <button
              onClick={onPickAnother}
              className="w-full inline-flex items-center justify-center gap-2 text-white px-4 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              style={{ background: table.color }}
            >
              Another table <ArrowRight size={14} />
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
