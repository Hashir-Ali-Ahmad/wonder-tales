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
import { playChime, playClick, playFanfare } from "@/lib/sounds";
import { speak } from "@/lib/speech-utils";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import {
  SIGHT_WORDS,
  masteryKey,
  pickDistractors,
  type SightWord,
} from "@/lib/learn/reading/english/sight-words";

export default function SightWordsPage() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [doneAll, setDoneAll] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const fetchedOnce = useRef(false);
  const { recordCorrect } = useJuice();

  const card = SIGHT_WORDS[idx];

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
          const m = key.match(/^read_sight:(\d+)$/);
          if (m) next.add(Number(m[1]));
        }
        setLearnt(next);
      })
      .catch(() => {});
  }, []);

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= SIGHT_WORDS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function handleCorrect() {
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

    if (idx < SIGHT_WORDS.length - 1) {
      setTimeout(() => go(1), 1500);
    } else {
      const allDone = SIGHT_WORDS.every((w) =>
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

  const isLast = idx === SIGHT_WORDS.length - 1;
  const isFirst = idx === 0;
  const totalLearnt = learnt.size;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/reading/english"
            title="Sight Words"
            subtitle={`${totalLearnt} / ${SIGHT_WORDS.length} ✓ · عام الفاظ`}
            rightSlot={<ComboMeter color={card.color} />}
          />

          {/* Progress dots — 50 across the top */}
          <div className="mt-3 flex justify-center items-center gap-0.5 sm:gap-1 flex-wrap">
            {SIGHT_WORDS.map((w, i) => (
              <span
                key={i}
                className="rounded-full transition-all"
                style={{
                  width: 6,
                  height: 6,
                  background:
                    i === idx
                      ? card.color
                      : learnt.has(w.number)
                        ? card.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(w.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.6)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <SightCard
            key={card.number}
            card={card}
            isLearnt={learnt.has(card.number)}
            direction={direction}
            onCorrect={handleCorrect}
          />
        </div>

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
          Hear the word, then tap the matching one below.
        </div>

        {doneAll && <DoneScreen onClose={() => setDoneAll(false)} />}
        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function SightCard({
  card,
  isLearnt,
  direction,
  onCorrect,
}: {
  card: SightWord;
  isLearnt: boolean;
  direction: "forward" | "back";
  onCorrect: () => void;
}) {
  // Build a stable, deterministic 4-option set: target + 3 distractors,
  // shuffled into a fixed position based on the target's number.
  const options = useMemo(() => {
    const distractors = pickDistractors(card, 3);
    const all = [card, ...distractors];
    // Seeded shuffle of positions.
    let s = card.number * 1597334677;
    for (let i = all.length - 1; i > 0; i--) {
      s = (s ^ (s >>> 15)) * 2246822507;
      s = s ^ (s >>> 16);
      const j = Math.abs(s) % (i + 1);
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  }, [card]);

  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  // Auto-speak the target word once on mount so the kid hears what to
  // look for — the headline pedagogy of M4 is hear → find.
  useEffect(() => {
    const t = setTimeout(() => speak(card.word, null, "en-US"), 300);
    return () => clearTimeout(t);
  }, [card.word]);

  function replayWord() {
    playChime();
    speak(card.word, null, "en-US");
  }

  function handlePick(option: SightWord) {
    if (solved) return;
    if (option.number === card.number) {
      playChime();
      setSolved(true);
      setTimeout(() => onCorrect(), 800);
    } else {
      playClick();
      setWrongPick(option.number);
      setTimeout(() => setWrongPick(null), 600);
    }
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
      <div className="flex-1 min-h-0 p-3 sm:p-5 md:p-7 flex flex-col items-center w-full">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex-shrink-0"
          style={{ background: `${card.color}15`, color: card.color }}
        >
          Word {card.number} / {SIGHT_WORDS.length}
        </div>

        {/* Listen prompt + target word */}
        <button
          type="button"
          onClick={replayWord}
          className="mt-3 flex flex-col items-center gap-1 group flex-shrink-0"
          aria-label={`Listen to the word ${card.word}`}
        >
          <div
            className="flex items-center justify-center rounded-full shadow-md group-active:scale-95 transition-transform"
            style={{
              background: card.color,
              color: "white",
              width: "clamp(56px, 16vw, 88px)",
              height: "clamp(56px, 16vw, 88px)",
              boxShadow: `0 8px 24px ${card.color}40`,
            }}
          >
            <Volume2 size={32} strokeWidth={2.5} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#707070]">
            Tap to hear again
          </span>
        </button>

        {/* Big target word display */}
        <div
          className="mt-3 font-black select-none flex-shrink-0"
          style={{
            color: card.color,
            fontSize: "clamp(2.5rem, 12vw, 4.5rem)",
            lineHeight: 1.1,
            letterSpacing: "0.02em",
          }}
        >
          {card.word}
        </div>

        {/* Spacer */}
        <div className="flex-1 min-h-[8px]" aria-hidden />

        {/* Bottom region: options OR success row */}
        {solved ? (
          <div
            className="w-full flex flex-col items-center gap-2 flex-shrink-0 animate-[wt-pop-in_500ms_cubic-bezier(0.34,1.56,0.64,1)_both]"
            data-calm-hide
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-black text-sm shadow-md" style={{ background: "#16A34A", color: "white" }}>
              <Check size={16} /> Right!
            </div>
            <div
              className="text-center text-sm sm:text-base text-[#3D3548] italic px-3"
              style={{ lineHeight: 1.5 }}
            >
              &ldquo;{card.exampleSentence}&rdquo;
            </div>
            {isLearnt && (
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700">
                <Check size={12} /> Already learnt
              </span>
            )}
          </div>
        ) : (
          <div
            className="grid grid-cols-2 gap-2 sm:gap-3 w-full max-w-md flex-shrink-0"
            aria-label="Pick the matching word"
          >
            {options.map((opt) => {
              const isWrong = wrongPick === opt.number;
              return (
                <button
                  key={opt.number}
                  type="button"
                  onClick={() => handlePick(opt)}
                  className="rounded-2xl py-3 sm:py-4 font-black shadow-sm active:scale-95 transition-all"
                  style={{
                    background: isWrong ? "#FEF3C7" : "white",
                    color: isWrong ? "#A16207" : card.color,
                    border: isWrong
                      ? "3px solid #F59E0B"
                      : `3px solid ${card.color}`,
                    fontSize: "clamp(1.1rem, 5vw, 1.6rem)",
                    animation: isWrong
                      ? "wt-jiggle 400ms ease-out 1 both"
                      : undefined,
                  }}
                  aria-label={opt.word}
                >
                  {opt.word}
                </button>
              );
            })}
          </div>
        )}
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
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(245,158,11,0.10) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#F59E0B] mt-1">
              Eagle eyes! 👀
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You spotted all 50 sight words. These are the joints of
              English — you can now read so much more. Read-Along
              Stories next!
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
                <RefreshCcw size={16} /> Play again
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
