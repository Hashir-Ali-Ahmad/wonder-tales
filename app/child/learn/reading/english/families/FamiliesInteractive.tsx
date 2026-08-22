"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Home,
  RefreshCcw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import {
  DragDropProvider,
  Draggable,
  DropZone,
} from "@/components/learn/reading/DragDropArea";
import { playChime, playFanfare } from "@/lib/sounds";
import { speak } from "@/lib/speech-utils";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import {
  RIME_FAMILIES,
  masteryKey,
  type Onset,
  type RimeFamily,
} from "@/lib/learn/reading/english/word-families";

// Renamed from default export → named FamiliesInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function FamiliesInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [doneAll, setDoneAll] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const fetchedOnce = useRef(false);
  const { recordCorrect } = useJuice();

  const family = RIME_FAMILIES[idx];

  useEffect(() => {
    if (fetchedOnce.current) return;
    fetchedOnce.current = true;
    fetch("/api/child/learn/trace-attempt", {
      method: "GET",
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data: { masteredLetters?: string[] }) => {
        const next = new Set<number>();
        for (const key of data.masteredLetters ?? []) {
          const m = key.match(/^read_family:(\d+)$/);
          if (m) next.add(Number(m[1]));
        }
        setLearnt(next);
      })
      .catch(() => {});
  }, []);

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= RIME_FAMILIES.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function handleFamilyMastered() {
    if (!family || learnt.has(family.number)) return;
    playFanfare();
    recordCorrect({ color: family.color });
    const next = new Set(learnt);
    next.add(family.number);
    setLearnt(next);
    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(family.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === RIME_FAMILIES.length) {
      setShowConfetti(true);
      setDoneAll(true);
      setTimeout(() => setShowConfetti(false), 2000);
    }
  }

  if (!family) return null;

  const isLast = idx === RIME_FAMILIES.length - 1;
  const isFirst = idx === 0;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/reading/english"
            title="Word Families"
            subtitle={`${learnt.size} / ${RIME_FAMILIES.length} families ✓ · قافیہ`}
            rightSlot={<ComboMeter color={family.color} />}
          />

          {/* Family progress dots — 15 total */}
          <div className="mt-3 flex justify-center items-center gap-1 flex-wrap">
            {RIME_FAMILIES.map((f, i) => (
              <span
                key={i}
                className="w-2.5 h-2.5 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? f.color
                      : learnt.has(f.number)
                        ? f.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(f.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.4)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* Main card */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <FamilyCard
            key={family.number}
            family={family}
            isLearnt={learnt.has(family.number)}
            direction={direction}
            onMastered={handleFamilyMastered}
          />
        </div>

        {/* Nav row */}
        <div className="flex-shrink-0 flex items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4 w-full max-w-xl mx-auto">
          <button
            onClick={() => go(-1)}
            disabled={isFirst}
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 active:scale-95 hover:shadow-lg flex items-center justify-center"
            aria-label="Previous family"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: family.color }}
            aria-label="Next family"
          >
            Next <ArrowRight size={16} />
          </button>
          <Link
            href="/child/learn/reading/english"
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] flex items-center justify-center hover:shadow-lg active:scale-95"
            aria-label="Back to Reading hub"
          >
            <Home size={18} />
          </Link>
        </div>

        <div className="flex-shrink-0 mt-2 text-center text-[10px] sm:text-xs text-[#707070] font-bold px-3 min-h-[20px]">
          Drag each letter to make a rhyme. All 6 = family mastered!
        </div>

        {doneAll && <DoneScreen onClose={() => setDoneAll(false)} />}
        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function FamilyCard({
  family,
  isLearnt,
  direction,
  onMastered,
}: {
  family: RimeFamily;
  isLearnt: boolean;
  direction: "forward" | "back";
  onMastered: () => void;
}) {
  // Track which onsets have been built so far. Each onset id is its
  // letter — keys are unique within a family.
  const [built, setBuilt] = useState<Onset[]>([]);
  // The most recently built word — used for the big "cat!" reveal.
  const [latest, setLatest] = useState<Onset | null>(null);

  const builtLetters = useMemo(
    () => new Set(built.map((o) => o.letter)),
    [built],
  );

  // DragDropProvider's locked map keeps the slot "filled" once a drop
  // is accepted — but in this module we want the slot to reset after
  // a short reveal so the kid can keep dropping new onsets. We force-
  // remount the provider by bumping `provKey`, which clears its
  // internal locked map.
  const [provKey, setProvKey] = useState(0);

  function handleDrop(itemId: string, slotId: string, payload: unknown): boolean {
    if (slotId !== "onset-slot") return false;
    const letter = payload as string;
    if (builtLetters.has(letter)) return false;
    const onset = family.onsets.find((o) => o.letter === letter);
    if (!onset) return false;

    setLatest(onset);
    const nextBuilt = [...built, onset];
    setBuilt(nextBuilt);
    speak(onset.word, null, "en-US");

    // Auto-clear the slot AND remount the provider after the reveal
    // beat — bundled into one timeout so neither can be cancelled
    // mid-flight (previously these were split across a useEffect
    // whose cleanup killed the provider-remount timer when `latest`
    // went from onset → null, leaving the slot permanently locked
    // and blocking every subsequent drop).
    setTimeout(() => {
      setLatest(null);
      setProvKey((k) => k + 1);
    }, 1400);

    if (nextBuilt.length === family.onsets.length) {
      setTimeout(() => {
        onMastered();
      }, 1500);
    }
    return true;
  }

  function replayLatest() {
    if (!latest) return;
    playChime();
    speak(latest.word, null, "en-US");
  }

  const remaining = family.onsets.filter((o) => !builtLetters.has(o.letter));
  const isComplete = remaining.length === 0;

  return (
    <div
      className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
      style={{
        animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
    >
      <div
        className="h-2 sm:h-3 w-full flex-shrink-0"
        style={{ background: family.color }}
        aria-hidden
      />
      {/* Flex layout (no scroll) — header + builder row at top,
          spacer in the middle, garden + tray pinned at the bottom.
          Same fit-everything-on-one-screen rule as M2. */}
      <div className="flex-1 min-h-0 p-3 sm:p-5 md:p-7 flex flex-col items-center w-full">
        <div className="flex items-center justify-center gap-2 flex-wrap flex-shrink-0">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest"
            style={{ background: `${family.color}15`, color: family.color }}
          >
            Family {family.number} / {RIME_FAMILIES.length}
          </div>
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest"
            style={{ background: `${family.color}10`, color: family.color }}
          >
            {built.length} / {family.onsets.length}
          </div>
        </div>

        <h2
          className="font-black mt-2 flex-shrink-0"
          style={{
            color: family.color,
            fontSize: "clamp(1.25rem, 5.5vw, 2rem)",
            lineHeight: 1.1,
          }}
        >
          The {family.rimeLabel} family
        </h2>

        {/* Word-builder row: [onset slot] + fixed rime */}
        <DragDropProvider key={provKey} onDrop={handleDrop} disabled={isComplete}>
          <div className="flex items-center justify-center gap-2 sm:gap-3 mt-2 flex-shrink-0">
            <DropZone
              id="onset-slot"
              accept={(p) => {
                const letter = p as string;
                return !builtLetters.has(letter);
              }}
              color={family.color}
              size="lg"
              filled={Boolean(latest)}
            >
              {latest ? latest.letter : "?"}
            </DropZone>
            <div
              className="font-black uppercase select-none flex items-center justify-center"
              style={{
                color: family.color,
                fontSize: "clamp(1.75rem, 9vw, 3rem)",
                letterSpacing: "0.02em",
                lineHeight: 1,
              }}
              aria-label={`rime ${family.rime}`}
            >
              {family.rime}
            </div>
          </div>

          {/* Most-recently-built word reveal — compact on mobile so
              it never pushes the tray below the fold. */}
          {latest && (
            <div
              className="flex items-center justify-center gap-2 mt-2 flex-shrink-0 animate-[wt-pop-in_400ms_cubic-bezier(0.34,1.56,0.64,1)_both]"
              data-calm-hide
            >
              <div
                className="rounded-xl px-3 py-1 font-black uppercase select-none shadow"
                style={{
                  background: family.color,
                  color: "white",
                  fontSize: "clamp(1.25rem, 5.5vw, 1.75rem)",
                  lineHeight: 1.1,
                  letterSpacing: "0.05em",
                  boxShadow: `0 0 16px ${family.color}55`,
                  animation: "wt-jiggle 600ms ease-out 100ms 1 both",
                }}
              >
                {latest.word}
              </div>
              <span
                style={{ fontSize: "clamp(2rem, 8vw, 2.75rem)", lineHeight: 1 }}
                aria-hidden
              >
                {latest.emoji}
              </span>
              <button
                type="button"
                onClick={replayLatest}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full font-black shadow active:scale-95"
                style={{
                  background: "white",
                  color: family.color,
                  border: `2px solid ${family.color}30`,
                }}
                aria-label="Say the word again"
              >
                <Volume2 size={14} />
              </button>
            </div>
          )}

          {/* Spacer pushes garden + tray to the bottom */}
          <div className="flex-1 min-h-[6px]" aria-hidden />

          {/* Rhyme garden — collected words so far. Sits just above
              the tray (or replaces it when complete). */}
          {built.length > 0 && !isComplete && (
            <div className="w-full flex-shrink-0 mb-2">
              <div className="flex items-center justify-center gap-1 flex-wrap">
                {built.map((o) => (
                  <span
                    key={o.letter}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-black"
                    style={{
                      background: `${family.color}12`,
                      color: family.color,
                      border: `1px solid ${family.color}30`,
                    }}
                  >
                    <span aria-hidden>{o.emoji}</span>
                    <span>{o.word}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tray — pinned at the bottom of the card. When all rhymes
              are built, replaced with a celebratory full-garden view. */}
          {isComplete ? (
            <div className="w-full flex-shrink-0 flex flex-col items-center gap-2 animate-[wt-pop-in_500ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
              <div className="text-[10px] font-black uppercase tracking-widest text-[#707070]">
                🌸 Rhyme garden complete
              </div>
              <div className="flex items-center justify-center gap-1 flex-wrap">
                {built.map((o) => (
                  <span
                    key={o.letter}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-black"
                    style={{
                      background: family.color,
                      color: "white",
                    }}
                  >
                    <span aria-hidden>{o.emoji}</span>
                    <span>{o.word}</span>
                  </span>
                ))}
              </div>
              {isLearnt && (
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700">
                  <Check size={12} /> Family mastered
                </span>
              )}
            </div>
          ) : (
            <div
              className="flex items-center justify-center gap-1.5 sm:gap-3 flex-wrap rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 w-full max-w-md flex-shrink-0"
              style={{
                background: `${family.color}08`,
                border: `2px dashed ${family.color}30`,
                minHeight: 64,
              }}
              aria-label="Onset letter tray"
            >
              {remaining.map((onset) => (
                <Draggable
                  key={onset.letter}
                  id={`onset-${onset.letter}`}
                  payload={onset.letter}
                  color={family.color}
                  size="md"
                >
                  {onset.letter}
                </Draggable>
              ))}
            </div>
          )}
        </DragDropProvider>
      </div>
    </div>
  );
}

function DoneScreen({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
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
      <div className="relative w-full max-w-md">
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: -12,
            right: -12,
            zIndex: 30,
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
        <div
          onClick={(e) => e.stopPropagation()}
          className="rounded-3xl text-center p-6 sm:p-8"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(22,163,74,0.10) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#16A34A] mt-1">
              Rhyme master! 🎵
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You built 90 rhyming words across 15 word families. Sight
              Words is up next — words you just need to recognise.
            </p>
            <div className="flex items-center gap-1 mt-1" aria-hidden>
              {[1, 2, 3].map((s) => (
                <Sparkles
                  key={s}
                  className="text-[#FFD93D]"
                  fill="#FFD93D"
                  size={28}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2 mt-5 w-full">
              <button
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <RefreshCcw size={16} /> Rhyme again
              </button>
              <Link
                href="/child/learn/reading/english"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <Home size={16} /> Back to Reading
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
