"use client";

import { useEffect, useState } from "react";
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
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import { FLAG_CARDS, masteryKey, type FlagCard } from "@/lib/learn/pakistan/flag";

/**
 * Pakistan Flag module — 5-card walkthrough of the flag, what each
 * element means, and when it was adopted. Each card includes the
 * inline SVG flag with the focused element highlighted in its proper
 * colour while the rest is desaturated, so the kid sees exactly which
 * part the card is describing.
 */
export default function FlagPage() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const card = FLAG_CARDS[idx];

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= FLAG_CARDS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function markLearnt() {
    if (learnt.has(card.number)) return;
    playChime();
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

    if (next.size === FLAG_CARDS.length) {
      finish();
    } else if (idx < FLAG_CARDS.length - 1) {
      setTimeout(() => go(1), 500);
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === FLAG_CARDS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(card.number);

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/pakistan"
            title="پاکستان کا پرچم"
            subtitle={`${idx + 1} / ${FLAG_CARDS.length} · ${learnt.size} ✓`}
            rightSlot={<ComboMeter color={card.color} />}
          />

          {/* Progress dots */}
          <div className="mt-3 flex justify-center items-center gap-1.5 flex-wrap">
            {FLAG_CARDS.map((c, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? c.color
                      : learnt.has(c.number)
                        ? c.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(c.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* Card */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={card.number}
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

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${card.color} transparent`,
                  ["--scrollbar-thumb"]: card.color,
                } as React.CSSProperties
              }
            >
              {/* Number chip */}
              <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                  style={{ background: `${card.color}15`, color: card.color }}
                >
                  <span>{card.number} / {FLAG_CARDS.length}</span>
                </div>
              </div>

              {/* Inline Pakistan flag SVG — focus area renders in
                  proper colour, rest is desaturated so the kid sees
                  which part of the flag this card is describing. */}
              <div className="flex items-center justify-center mb-4">
                <PakistanFlag focus={card.focus} />
              </div>

              {/* Urdu title */}
              <h2
                className="font-urdu font-black mb-1"
                style={{
                  color: card.color,
                  fontSize: "clamp(1.5rem, 5vh, 2.25rem)",
                  lineHeight: 1.7,
                  display: "inline-block",
                }}
              >
                {card.titleUrdu}
              </h2>

              {/* English title */}
              <div className="text-base sm:text-lg font-black text-[#3D3548] mb-1">
                {card.titleEnglish}
              </div>
              <div className="text-xs font-bold text-[#707070] mb-4 px-2">
                {card.summaryEnglish}
              </div>

              {/* Urdu detail */}
              <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2">
                <div className="font-urdu text-[10px] font-black tracking-wide text-[#01411C] mb-1 text-right">
                  تفصیل
                </div>
                <div
                  className="font-urdu text-base text-[#3D3548]"
                  style={{ lineHeight: 1.9, direction: "rtl" }}
                >
                  {card.detailUrdu}
                </div>
              </div>

              {/* English detail */}
              <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-4">
                <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
                  ENGLISH
                </div>
                <div className="text-sm text-[#3D3548] leading-relaxed">
                  {card.detailEnglish}
                </div>
              </div>

              <button
                onClick={markLearnt}
                disabled={isLearnt}
                className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                  isLearnt
                    ? "bg-green-100 text-green-800 cursor-not-allowed"
                    : "text-white hover:opacity-90"
                }`}
                style={{ background: isLearnt ? undefined : card.color }}
              >
                {isLearnt ? (
                  <>
                    <Check size={16} /> Learnt!
                  </>
                ) : (
                  <>
                    <Sparkles size={16} /> I learnt this!
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Nav row */}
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
          >
            Next
            <ArrowRight size={16} />
          </button>
          <Link
            href="/child/learn/pakistan"
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] flex items-center justify-center hover:shadow-lg active:scale-95"
            aria-label="Back to Pakistan section"
          >
            <Home size={18} />
          </Link>
        </div>

        {done && <DoneScreen onClose={() => setDone(false)} />}
        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

/* ─── Pakistan flag SVG with focus highlighting ──────────────── */

function PakistanFlag({ focus }: { focus: FlagCard["focus"] }) {
  // Official Pakistan flag: 3:2 aspect, white hoist stripe = 1/4 of
  // the width (225 of 900), dark green field on the right with a
  // white crescent + 5-pointed star centred in the green.
  const isWhole = focus === "whole";
  const dim = (target: FlagCard["focus"]) =>
    isWhole || focus === target ? 1 : 0.18;

  return (
    <svg
      viewBox="0 0 900 600"
      width="320"
      height="213"
      style={{
        maxWidth: "min(72vw, 320px)",
        height: "auto",
        filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.15))",
      }}
      role="img"
      aria-label="Flag of Pakistan"
    >
      {/* Green field — 3/4 of the flag on the right */}
      <rect
        x="225"
        y="0"
        width="675"
        height="600"
        fill="#01411C"
        opacity={dim("green")}
      />
      {/* Background (so desaturated areas don't show through as black) */}
      {!isWhole && focus !== "green" && (
        <rect
          x="225"
          y="0"
          width="675"
          height="600"
          fill="#01411C"
          opacity={dim("green")}
        />
      )}
      {/* White hoist stripe — 1/4 of the flag */}
      <rect
        x="0"
        y="0"
        width="225"
        height="600"
        fill="#FFFFFF"
        stroke="#D4D4D4"
        strokeWidth="2"
        opacity={dim("white")}
      />
      {/* Crescent — two overlapping circles. The first circle is
          white (the visible crescent surface), the second is green
          (cuts out the inner curve), positioned slightly off-centre
          to give the crescent shape. */}
      <g opacity={dim("crescent")}>
        <circle cx="560" cy="300" r="120" fill="#FFFFFF" />
        <circle cx="595" cy="280" r="115" fill="#01411C" />
      </g>
      {/* 5-pointed star — hand-positioned to sit at the inner tip of
          the crescent, slightly above the horizontal axis (matching
          the official flag specification). */}
      <g opacity={dim("star")}>
        <polygon
          points="690,225 707,277 762,277 718,309 735,361 690,329 645,361 662,309 618,277 673,277"
          fill="#FFFFFF"
        />
      </g>
    </svg>
  );
}

/* ─── Done celebration ─────────────────────────────────────────── */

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
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(1,65,28,0.06) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#01411C] mt-1">
              Pakistan Zindabad! 🇵🇰
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You learnt what every part of the Pakistan flag means.
              Carry the flag with pride — green for our Muslims, white
              for our minorities, crescent for progress, star for
              knowledge.
            </p>
            <div className="flex items-center gap-1 mt-1" aria-hidden>
              {[1, 2, 3].map((s) => (
                <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={28} />
              ))}
            </div>
            <div className="flex flex-col gap-2 mt-5 w-full">
              <button
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <RefreshCcw size={16} /> Review again
              </button>
              <Link
                href="/child/learn/pakistan"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <Home size={16} /> Back to Pakistan
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
