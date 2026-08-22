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
  SENTENCES,
  scrambleSentence,
  masteryKey,
} from "@/lib/learn/reading/english/sentences";

// Renamed from default export → named SentenceInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function SentenceInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [doneAll, setDoneAll] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const fetchedOnce = useRef(false);
  const { recordCorrect } = useJuice();

  const card = SENTENCES[idx];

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
          const m = key.match(/^read_sentence:(\d+)$/);
          if (m) next.add(Number(m[1]));
        }
        setLearnt(next);
      })
      .catch(() => {});
  }, []);

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= SENTENCES.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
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

    if (idx < SENTENCES.length - 1) {
      setTimeout(() => go(1), 1500);
    } else {
      const allDone = SENTENCES.every((c) =>
        c.number === card.number ? true : next.has(c.number),
      );
      if (allDone) {
        setShowConfetti(true);
        setDoneAll(true);
        setTimeout(() => setShowConfetti(false), 2000);
      }
    }
  }

  if (!card) return null;

  const isLast = idx === SENTENCES.length - 1;
  const isFirst = idx === 0;
  const totalLearnt = learnt.size;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/reading/english"
            title="Sentence Builder"
            subtitle={`${totalLearnt} / ${SENTENCES.length} ✓ · جملہ بنائیں`}
            rightSlot={<ComboMeter color={card.color} />}
          />

          {/* Progress dots — 40 dots, smaller so they fit */}
          <div className="mt-3 flex justify-center items-center gap-0.5 sm:gap-1 flex-wrap">
            {SENTENCES.map((s, i) => (
              <span
                key={i}
                className="rounded-full transition-all"
                style={{
                  width: 6,
                  height: 6,
                  background:
                    i === idx
                      ? s.color
                      : learnt.has(s.number)
                        ? s.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(s.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.6)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* Main card */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <SentenceCard
            key={card.number}
            card={card}
            isLearnt={learnt.has(card.number)}
            direction={direction}
            onSolved={handleSolved}
          />
        </div>

        {/* Nav row */}
        <div className="flex-shrink-0 flex items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4 w-full max-w-xl mx-auto">
          <button
            onClick={() => go(-1)}
            disabled={isFirst}
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 active:scale-95 hover:shadow-lg flex items-center justify-center"
            aria-label="Previous sentence"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: card.color }}
            aria-label="Next sentence"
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
          Drag the words into the right order to make a sentence.
        </div>

        {doneAll && <DoneScreen onClose={() => setDoneAll(false)} />}
        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function SentenceCard({
  card,
  isLearnt,
  direction,
  onSolved,
}: {
  card: (typeof SENTENCES)[number];
  isLearnt: boolean;
  direction: "forward" | "back";
  onSolved: () => void;
}) {
  // locks: slotIndex → trayItemId
  const [locks, setLocks] = useState<Record<number, string>>({});
  const [solved, setSolved] = useState(false);

  // Deterministic scramble for the tray; each item gets a unique id so
  // duplicate words (e.g. "The" appearing twice) can be dragged
  // independently.
  const scrambled = useMemo(
    () => scrambleSentence(card.words, card.number),
    [card.words, card.number],
  );
  const trayItems = useMemo(
    () => scrambled.map((word, i) => ({ id: `w-${i}`, word })),
    [scrambled],
  );

  function handleDrop(itemId: string, slotId: string, payload: unknown): boolean {
    const word = payload as string;
    const slotIndex = Number(slotId.replace("slot-", ""));
    const correctWord = card.words[slotIndex];
    if (locks[slotIndex] !== undefined) return false;
    if (word !== correctWord) return false;

    // Side effects OUTSIDE the setState updater — Strict Mode would
    // otherwise double-fire the onSolved scheduling.
    const next = { ...locks, [slotIndex]: itemId };
    setLocks(next);

    const allFilled = card.words.every((_, i) => next[i] !== undefined);
    if (allFilled) {
      setTimeout(() => {
        setSolved(true);
        playChime();
        speak(card.words.join(" "), null, "en-US");
        onSolved();
      }, 150);
    }
    return true;
  }

  function replaySentence() {
    playChime();
    speak(card.words.join(" "), null, "en-US");
  }

  const slotsFilled = Object.keys(locks).length;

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
      <div className="flex-1 min-h-0 p-3 sm:p-5 md:p-7 flex flex-col items-center w-full">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex-shrink-0"
          style={{ background: `${card.color}15`, color: card.color }}
        >
          Sentence {card.number} / {SENTENCES.length} · {card.words.length} words
        </div>

        {/* Slot row — wraps to multiple lines for longer sentences */}
        <DragDropProvider onDrop={handleDrop} disabled={solved}>
          <div
            className="mt-3 flex items-center justify-center gap-1.5 sm:gap-2 flex-shrink-0 flex-wrap max-w-full"
            style={{
              animation: solved
                ? "wt-jiggle 600ms ease-out 100ms 1 both"
                : undefined,
            }}
            data-calm-hide
          >
            {card.words.map((correctWord, i) => {
              const slotIndex = i;
              const lockedItemId = locks[slotIndex];
              const lockedItem = trayItems.find((t) => t.id === lockedItemId);
              return (
                <DropZone
                  key={i}
                  id={`slot-${i}`}
                  accept={(p) => p === correctWord}
                  color={card.color}
                  size="pill"
                  filled={Boolean(lockedItemId)}
                >
                  {lockedItem ? lockedItem.word : "·"}
                </DropZone>
              );
            })}
          </div>

          {/* Spacer */}
          <div className="flex-1 min-h-[8px]" aria-hidden />

          {/* Bottom region: tray of scrambled words OR success row */}
          {solved ? (
            <div
              className="w-full flex flex-col items-center gap-2 flex-shrink-0 animate-[wt-pop-in_500ms_cubic-bezier(0.34,1.56,0.64,1)_both]"
              data-calm-hide
            >
              <div
                className="font-urdu text-base sm:text-lg text-[#3D3548] text-center"
                style={{ lineHeight: 1.6 }}
              >
                {card.urdu}
              </div>
              <button
                type="button"
                onClick={replaySentence}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black text-[11px] shadow active:scale-95 transition-transform"
                style={{
                  background: "white",
                  color: card.color,
                  border: `2px solid ${card.color}30`,
                }}
              >
                <Volume2 size={12} /> Read it again
              </button>
              {isLearnt && (
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700">
                  <Check size={12} /> Already learnt
                </span>
              )}
            </div>
          ) : (
            <div
              className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 w-full max-w-md flex-shrink-0"
              style={{
                background: `${card.color}08`,
                border: `2px dashed ${card.color}30`,
                minHeight: 64,
              }}
              aria-label="Word bank"
            >
              {trayItems.map((item) => (
                <Draggable
                  key={item.id}
                  id={item.id}
                  payload={item.word}
                  color={card.color}
                  size="pill"
                >
                  {item.word}
                </Draggable>
              ))}
            </div>
          )}

          {!solved && slotsFilled > 0 && (
            <div className="mt-2 text-[10px] font-black text-[#707070]">
              {slotsFilled} / {card.words.length} words placed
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
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(124,58,237,0.10) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#7C3AED] mt-1">
              Sentence master! 📝
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You built 40 full sentences. Next up: Fill the Blank —
              tricky one-word puzzles inside real sentences.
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
                <RefreshCcw size={16} /> Build again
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
