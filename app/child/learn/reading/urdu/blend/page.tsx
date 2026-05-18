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
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import UrduLetterBlender from "@/components/learn/reading/UrduLetterBlender";
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import {
  URDU_BLEND_WORDS,
  URDU_STAGES,
  urduWordsByStage,
  masteryKey,
  type UrduStage,
} from "@/lib/learn/reading/urdu/blend-words";

export default function UrduBlendPage() {
  const [activeStage, setActiveStage] = useState<UrduStage>(1);
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [doneAll, setDoneAll] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const fetchedOnce = useRef(false);

  const wordsInStage = useMemo(() => urduWordsByStage(activeStage), [activeStage]);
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
          const m = key.match(/^read_blend_ur:(\d+)$/);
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

  function pickStage(s: UrduStage) {
    if (s === activeStage) return;
    setActiveStage(s);
    setIdx(0);
  }

  function markLearnt() {
    if (!card || learnt.has(card.number)) return;
    playChime();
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
      setTimeout(() => go(1), 500);
    } else {
      const allDone = URDU_BLEND_WORDS.every((w) =>
        w.number === card.number ? true : next.has(w.number),
      );
      if (allDone) {
        playFanfare();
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
            backHref="/child/learn/reading/urdu"
            title="جوڑ کر پڑھیں"
            subtitle={`${totalLearnt} / ${URDU_BLEND_WORDS.length} ✓ · Urdu Blend & Read`}
          />

          {/* Stage selector */}
          <div className="mt-2 flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-1 px-1 no-scrollbar">
            {URDU_STAGES.map((s) => {
              const active = s.stage === activeStage;
              const done = urduWordsByStage(s.stage).filter((w) =>
                learnt.has(w.number),
              ).length;
              return (
                <button
                  key={s.stage}
                  type="button"
                  onClick={() => pickStage(s.stage)}
                  className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black text-[11px] sm:text-xs uppercase tracking-wider shadow-sm transition-all active:scale-95"
                  style={{
                    background: active ? s.color : "white",
                    color: active ? "white" : s.color,
                    border: `2px solid ${s.color}`,
                  }}
                  aria-pressed={active}
                >
                  <span className="font-urdu">{s.labelUrdu}</span>
                  <span
                    className="ml-0.5 px-1.5 py-0.5 rounded-full text-[9px]"
                    style={{
                      background: active
                        ? "rgba(255,255,255,0.25)"
                        : `${s.color}15`,
                    }}
                  >
                    {done}/10
                  </span>
                </button>
              );
            })}
          </div>

          {/* Per-stage progress dots */}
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

        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <CardBody
            key={`${activeStage}-${card.number}`}
            card={card}
            isLearnt={isLearnt}
            direction={direction}
            onMarkLearnt={markLearnt}
          />
        </div>

        <div className="flex-shrink-0 flex items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4 w-full max-w-xl mx-auto">
          <button
            onClick={() => go(-1)}
            disabled={isFirst}
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] disabled:opacity-40 active:scale-95 hover:shadow-lg flex items-center justify-center"
            aria-label="Previous"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: card.color }}
            aria-label="Next"
          >
            <span className="font-urdu">اگلا</span> <ArrowRight size={16} />
          </button>
          <Link
            href="/child/learn/reading/urdu"
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] flex items-center justify-center hover:shadow-lg active:scale-95"
            aria-label="Back to Urdu Reading hub"
          >
            <Home size={18} />
          </Link>
        </div>

        <div className="flex-shrink-0 mt-2 text-center text-[10px] sm:text-xs text-[#707070] font-bold px-3 min-h-[20px]">
          {stageLearnt === wordsInStage.length ? (
            <>
              You finished {URDU_STAGES.find((s) => s.stage === activeStage)?.label}! 🎉
            </>
          ) : (
            <>
              <span className="font-urdu">حروف پر ٹیپ کریں — پھر دیکھیں کیسے جڑتے ہیں</span>
            </>
          )}
        </div>

        {doneAll && <DoneScreen onClose={() => setDoneAll(false)} />}
        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

function CardBody({
  card,
  isLearnt,
  direction,
  onMarkLearnt,
}: {
  card: (typeof URDU_BLEND_WORDS)[number];
  isLearnt: boolean;
  direction: "forward" | "back";
  onMarkLearnt: () => void;
}) {
  const [revealed, setRevealed] = useState(false);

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
      <div className="flex-1 min-h-0 p-3 sm:p-5 md:p-7 flex flex-col items-center w-full overflow-hidden">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex-shrink-0"
          style={{ background: `${card.color}15`, color: card.color }}
        >
          Word {card.number} / {URDU_BLEND_WORDS.length}
        </div>

        <div className="w-full flex items-center justify-center my-3 sm:my-4 flex-shrink-0">
          <UrduLetterBlender
            letters={card.letters}
            word={card.word}
            color={card.color}
            english={card.english}
            onBlendComplete={() => setRevealed(true)}
          />
        </div>

        {revealed && (
          <div className="w-full flex flex-col items-center gap-2 mt-2 animate-[wt-pop-in_400ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
            <div
              className="text-6xl sm:text-7xl"
              style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.12))" }}
              aria-hidden
            >
              {card.emoji}
            </div>

            <button
              onClick={onMarkLearnt}
              disabled={isLearnt}
              className={`w-full max-w-sm inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                isLearnt
                  ? "bg-green-100 text-green-800 cursor-not-allowed"
                  : "text-white hover:opacity-90"
              }`}
              style={{ background: isLearnt ? undefined : card.color }}
            >
              {isLearnt ? (
                <>
                  <Check size={16} /> <span className="font-urdu">سیکھ لیا</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />{" "}
                  <span className="font-urdu">میں نے پڑھ لیا!</span>
                </>
              )}
            </button>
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
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(124,58,237,0.10) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-urdu text-[#7C3AED] mt-1">
              تم اُردو پڑھ سکتے ہو!
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You blended all 30 Urdu words. Next up: Word Builder —
              spell Urdu words yourself.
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
                <RefreshCcw size={16} /> Read again
              </button>
              <Link
                href="/child/learn/reading/urdu"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <Home size={16} /> Back to Urdu Reading
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
