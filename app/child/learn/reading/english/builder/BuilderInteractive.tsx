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
import StageSelector from "@/components/learn/reading/StageSelector";
import { useExitGuardLink } from "@/components/learn/ExitGuard";
import {
  BUILDER_WORDS,
  STAGES,
  wordsByStage,
  scrambleLetters,
  masteryKey,
  type BuilderStage,
} from "@/lib/learn/reading/english/word-builder";

// Renamed from default export → named BuilderInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function BuilderInteractive() {
  const [activeStage, setActiveStage] = useState<BuilderStage>(1);
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [doneAll, setDoneAll] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  // Reported by BuilderCard via `onProgressChange` — drives the
  // ExitGuard so a stray Back tap mid-puzzle doesn't lose progress.
  const [hasPartialProgress, setHasPartialProgress] = useState(false);
  const fetchedOnce = useRef(false);
  const { recordCorrect } = useJuice();
  const { onClick: onBackClick, sheet: exitGuardSheet } = useExitGuardLink({
    when: hasPartialProgress,
    exitHref: "/child/learn/reading/english",
  });

  const wordsInStage = useMemo(() => wordsByStage(activeStage), [activeStage]);
  const card = wordsInStage[idx];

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
          const m = key.match(/^read_build:(\d+)$/);
          if (m) next.add(Number(m[1]));
        }
        setLearnt(next);
      })
      .catch(() => {});
  }, []);

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= wordsInStage.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function pickStage(s: BuilderStage) {
    if (s === activeStage) return;
    setActiveStage(s);
    setIdx(0);
  }

  function handleSolved() {
    if (!card || learnt.has(card.number)) return;
    playFanfare();
    recordCorrect({ color: card.color });
    const next = new Set(learnt);
    next.add(card.number);
    setLearnt(next);
    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(card.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (idx < wordsInStage.length - 1) {
      setTimeout(() => go(1), 1100);
    } else {
      const allDone = BUILDER_WORDS.every((w) =>
        w.number === card.number ? true : next.has(w.number),
      );
      if (allDone) {
        setShowConfetti(true);
        setDoneAll(true);
        setTimeout(() => setShowConfetti(false), 2000);
      }
    }
  }

  if (!card) return null;

  const isLast = idx === wordsInStage.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(card.number);
  const stageLearnt = wordsInStage.filter((w) => learnt.has(w.number)).length;
  const totalLearnt = learnt.size;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/reading/english"
            title="Word Builder"
            subtitle={`${totalLearnt} / ${BUILDER_WORDS.length} ✓ · لفظ بنائیں`}
            rightSlot={<ComboMeter color={card.color} />}
            onBackClick={onBackClick}
          />

          {/* Stage selector — centered active + prev/next arrows. */}
          <div className="mt-2">
            <StageSelector
              ariaLabel="Difficulty stage selector"
              activeKey={activeStage}
              onChange={pickStage}
              options={STAGES.map((s) => ({
                key: s.stage,
                label: s.label,
                done: wordsByStage(s.stage).filter((w) => learnt.has(w.number))
                  .length,
                total: wordsByStage(s.stage).length,
                color: s.color,
              }))}
            />
          </div>

          {/* Stage progress dots */}
          <div className="mt-3 flex justify-center items-center gap-1 flex-wrap">
            {wordsInStage.map((w, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? card.color
                      : learnt.has(w.number)
                        ? card.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(w.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* Main card with the building puzzle */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <BuilderCard
            key={`${activeStage}-${card.number}`}
            card={card}
            isLearnt={isLearnt}
            direction={direction}
            onSolved={handleSolved}
            onProgressChange={setHasPartialProgress}
          />
        </div>

        {/* Nav row */}
        <div className="flex-shrink-0 flex items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4 w-full max-w-xl mx-auto">
          <button
            onClick={() => go(-1)}
            disabled={isFirst}
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 active:scale-95 hover:shadow-lg flex items-center justify-center"
            aria-label="Previous word"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: card.color }}
            aria-label="Next word"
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
          {stageLearnt === wordsInStage.length ? (
            <>You finished {STAGES.find((s) => s.stage === activeStage)?.label}! 🎉</>
          ) : (
            <>Drag the letters in the right order to spell the word.</>
          )}
        </div>

        {doneAll && <DoneScreen onClose={() => setDoneAll(false)} />}
        <ConfettiBurst trigger={showConfetti} />
        {exitGuardSheet}
      </div>
    </div>
  );
}

/**
 * Per-word puzzle card. Keyed by word number so React unmounts it on
 * advance — naturally clears the locked-letters state without any
 * setState-in-effect dance.
 */
function BuilderCard({
  card,
  isLearnt,
  direction,
  onSolved,
  onProgressChange,
}: {
  card: (typeof BUILDER_WORDS)[number];
  isLearnt: boolean;
  direction: "forward" | "back";
  onSolved: () => void;
  /** Reports whether the kid has at least one letter placed but
   *  hasn't solved yet — drives the parent's ExitGuard. */
  onProgressChange?: (hasPartial: boolean) => void;
}) {
  // locks[slotId] = itemId
  const [locks, setLocks] = useState<Record<string, string>>({});
  const [solved, setSolved] = useState(false);

  // Sync partial-progress signal up to the parent so ExitGuard knows
  // when to intercept Back. Effect-based to avoid setState-in-render.
  useEffect(() => {
    if (!onProgressChange) return;
    const filledCount = Object.keys(locks).length;
    onProgressChange(filledCount > 0 && !solved);
  }, [locks, solved, onProgressChange]);

  // Deterministic scramble so the same word always looks the same.
  // We give each letter a unique id (letter + position-in-tray) so
  // duplicate letters in a word (e.g. "egg" → e, g, g) can still be
  // dragged independently.
  const scrambled = useMemo(
    () => scrambleLetters(card.word, card.number),
    [card.word, card.number],
  );
  const trayItems = useMemo(
    () => scrambled.map((letter, i) => ({ id: `item-${i}`, letter })),
    [scrambled],
  );

  // Map each letter back to which slot index it should go into. For
  // duplicate letters (egg → e at 0, g at 1, g at 2) we treat the LAST
  // unfilled matching slot as the target — that way a kid dragging the
  // first 'g' fills slot 1, and the second 'g' fills slot 2. Both are
  // semantically interchangeable, so order between them doesn't
  // matter.
  function handleDrop(itemId: string, slotId: string, payload: unknown): boolean {
    const letter = payload as string;
    const targetIndex = Number(slotId.replace("slot-", ""));
    const correctLetter = card.letters[targetIndex];
    const accepted = letter === correctLetter && !locks[slotId];
    if (!accepted) return false;

    // Compute next state synchronously from current closure — drops
    // are user events with full renders between them, so `locks` is
    // never stale at call time. Avoids putting side effects inside
    // a setState updater, which React's dev-mode Strict Mode would
    // otherwise double-fire (causing combo to tick +2 per word).
    const next = { ...locks, [slotId]: itemId };
    setLocks(next);

    const allFilled = card.letters.every(
      (_, i) => next[`slot-${i}`] !== undefined,
    );
    if (allFilled) {
      setTimeout(() => {
        setSolved(true);
        playChime();
        speak(card.word, null, "en-US");
        onSolved();
      }, 100);
    }
    return true;
  }

  function replayWord() {
    playChime();
    speak(card.word, null, "en-US");
  }

  return (
    <div
      className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
      style={{
        animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
    >
      <div
        className="h-2 sm:h-3 w-full flex-shrink-0"
        style={{ background: card.color }}
        aria-hidden
      />
      {/* Card body uses flex layout (NOT overflow-y-auto) so everything
          fits on one screen — kid never has to scroll to reach the
          tray. Picture + slots flex-shrink-0 at top; a flex-1 spacer
          pushes the tray (or success row) to the bottom. */}
      <div className="flex-1 min-h-0 p-3 sm:p-5 md:p-7 flex flex-col items-center w-full">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex-shrink-0"
          style={{ background: `${card.color}15`, color: card.color }}
        >
          Word {card.number} / {BUILDER_WORDS.length}
        </div>

        {/* Picture clue — sized to leave room for slots + tray. */}
        <div
          className="flex-shrink-0 mt-2 mb-2"
          style={{
            fontSize: "clamp(2.75rem, 13vw, 5rem)",
            lineHeight: 1,
            filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.12))",
          }}
          aria-hidden
        >
          {card.emoji}
        </div>

        <DragDropProvider onDrop={handleDrop} disabled={solved}>
          {/* Slot row */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-3 flex-shrink-0 flex-wrap max-w-full">
            {card.letters.map((correctLetter, i) => {
              const slotId = `slot-${i}`;
              const lockedItemId = locks[slotId];
              const lockedItem = trayItems.find((t) => t.id === lockedItemId);
              return (
                <DropZone
                  key={slotId}
                  id={slotId}
                  accept={(p) => p === correctLetter}
                  color={card.color}
                  size="lg"
                  filled={Boolean(lockedItemId)}
                >
                  {lockedItem ? lockedItem.letter : ""}
                </DropZone>
              );
            })}
          </div>

          {/* Flex spacer — keeps tray pinned to the bottom of the card
              regardless of how much vertical space the slot row takes. */}
          <div className="flex-1 min-h-[8px]" aria-hidden />

          {/* Bottom region: shows the tray while solving, or the
              success reveal once all letters are correctly placed.
              Single bottom-pinned region so the kid's drag area is
              always in the same spot on screen. */}
          {solved ? (
            <div
              className="w-full flex flex-col items-center gap-1.5 flex-shrink-0 animate-[wt-pop-in_500ms_cubic-bezier(0.34,1.56,0.64,1)_both]"
              data-calm-hide
            >
              <div
                className="rounded-2xl shadow-lg px-5 sm:px-8 py-2 sm:py-3 font-black uppercase select-none"
                style={{
                  background: card.color,
                  color: "white",
                  fontSize: "clamp(1.5rem, 8vw, 2.5rem)",
                  lineHeight: 1.1,
                  letterSpacing: "0.05em",
                  boxShadow: `0 0 32px ${card.color}60, 0 8px 24px rgba(0,0,0,0.18)`,
                  animation: "wt-jiggle 600ms ease-out 100ms 1 both",
                }}
              >
                {card.word}
              </div>
              <div
                className="font-urdu text-lg sm:text-xl text-[#3D3548] text-center"
                style={{ lineHeight: 1.6 }}
              >
                {card.urdu}
              </div>
              <button
                type="button"
                onClick={replayWord}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black text-[11px] shadow active:scale-95 transition-transform"
                style={{
                  background: "white",
                  color: card.color,
                  border: `2px solid ${card.color}30`,
                }}
              >
                <Volume2 size={12} /> Say it again
              </button>
              {isLearnt && (
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700">
                  <Check size={12} /> Already learnt
                </span>
              )}
            </div>
          ) : (
            <div
              className="flex items-center justify-center gap-1.5 sm:gap-3 flex-wrap rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 w-full max-w-md flex-shrink-0"
              style={{
                background: `${card.color}08`,
                border: `2px dashed ${card.color}30`,
                minHeight: 64,
              }}
              aria-label="Letter tray"
            >
              {trayItems.map((item) => (
                <Draggable
                  key={item.id}
                  id={item.id}
                  payload={item.letter}
                  color={card.color}
                  size="md"
                >
                  {item.letter}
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
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(14,165,233,0.10) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0EA5E9] mt-1">
              Spelling star!
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You spelt all 60 words across 3 stages. Next up: Word
              Families — making rhymes!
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
                <RefreshCcw size={16} /> Spell again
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
