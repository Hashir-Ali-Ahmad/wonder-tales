"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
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
import { HERO_CARDS, masteryKey } from "@/lib/learn/pakistan/heroes";

// Route entry moved to page.tsx (server-component gate). This file is
// the client interactive body, rendered only when the entitlement gate
// allows it.
export default function HeroesInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const card = HERO_CARDS[idx];

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= HERO_CARDS.length) return;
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
      body: JSON.stringify({ glyph: masteryKey(card.number), stars: 3, score: 100 }),
    }).catch(() => {});
    if (next.size === HERO_CARDS.length) finish();
    else if (idx < HERO_CARDS.length - 1) setTimeout(() => go(1), 500);
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === HERO_CARDS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(card.number);

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/pakistan"
            title="ہمارے قومی ہیرو"
            subtitle={`${idx + 1} / ${HERO_CARDS.length} · ${learnt.size} ✓`}
            rightSlot={<ComboMeter color={card.color} />}
          />
          <div className="mt-3 flex justify-center items-center gap-1.5 flex-wrap">
            {HERO_CARDS.map((c, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background: i === idx ? c.color : learnt.has(c.number) ? c.color : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(c.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={card.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div className="h-2 sm:h-3 w-full flex-shrink-0" style={{ background: card.color }} aria-hidden />
            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${card.color} transparent`,
                  ["--scrollbar-thumb"]: card.color,
                } as React.CSSProperties
              }
            >
              <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                  style={{ background: `${card.color}15`, color: card.color }}
                >
                  <span>
                    {card.number} / {HERO_CARDS.length}
                  </span>
                </div>
                {card.lifespan && (
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FFFDD0] text-[#3D3548] border" style={{ borderColor: `${card.color}40` }}>
                    {card.lifespan}
                  </div>
                )}
              </div>

              <div className="text-7xl sm:text-8xl mb-3" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.12))" }} aria-hidden>
                {card.emoji}
              </div>

              {/* Urdu name */}
              <h2
                className="font-urdu font-black mb-1"
                style={{
                  color: card.color,
                  fontSize: "clamp(1.5rem, 5vh, 2rem)",
                  lineHeight: 1.7,
                  display: "inline-block",
                }}
              >
                {card.nameUrdu}
              </h2>
              <div className="text-base sm:text-lg font-black text-[#3D3548]">{card.nameEnglish}</div>
              <div className="text-xs font-bold mb-4" style={{ color: card.color }}>
                {card.roleEnglish}
              </div>

              {/* Famous quote (if a hero) */}
              {card.quoteUrdu && card.kind === "hero" && (
                <div
                  className="rounded-2xl p-3 sm:p-4 mb-3"
                  style={{
                    background: `${card.color}10`,
                    border: `1.5px solid ${card.color}30`,
                  }}
                >
                  <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: card.color }}>
                    Famous quote
                  </div>
                  <div className="font-urdu text-base text-[#3D3548] mb-1" style={{ lineHeight: 1.9, direction: "rtl" }}>
                    {card.quoteUrdu}
                  </div>
                  <div className="text-xs italic" style={{ color: card.color }}>
                    {card.quoteEnglish}
                  </div>
                </div>
              )}

              {/* Bachay ki Dua full text */}
              {card.kind === "dua" && card.duaText && (
                <div
                  className="rounded-2xl p-3 sm:p-4 mb-3 text-right"
                  style={{
                    background: `${card.color}08`,
                    border: `1.5px solid ${card.color}30`,
                  }}
                >
                  <div className="font-urdu text-[10px] font-black tracking-wide mb-1 text-right" style={{ color: card.color }}>
                    بچے کی دعا — مکمل
                  </div>
                  <div
                    className="font-urdu text-sm sm:text-base text-[#3D3548] whitespace-pre-line"
                    style={{ lineHeight: 2.1, direction: "rtl" }}
                  >
                    {card.duaText}
                  </div>
                </div>
              )}

              <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2">
                <div className="font-urdu text-[10px] font-black tracking-wide mb-1 text-right" style={{ color: card.color }}>
                  تفصیل
                </div>
                <div className="font-urdu text-base text-[#3D3548]" style={{ lineHeight: 1.9, direction: "rtl" }}>
                  {card.detailUrdu}
                </div>
              </div>
              <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-3">
                <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">ENGLISH</div>
                <div className="text-sm text-[#3D3548] leading-relaxed">{card.detailEnglish}</div>
              </div>

              <div
                className="inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold mb-4 max-w-full"
                style={{ background: `${card.color}10`, color: card.color, textAlign: "left" }}
              >
                <BookOpen size={10} className="flex-shrink-0 mt-0.5" />
                <span className="text-left leading-snug">{card.source}</span>
              </div>

              <button
                onClick={markLearnt}
                disabled={isLearnt}
                className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                  isLearnt ? "bg-green-100 text-green-800 cursor-not-allowed" : "text-white hover:opacity-90"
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
            background: "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(30,64,175,0.06) 100%)",
            boxShadow: "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1E40AF] mt-1">Pakistan Zindabad! 🇵🇰</h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You learnt about the heroes who built Pakistan — Quaid-e-Azam and Allama Iqbal — and the Bachay ki Dua
              every Pakistani child has been reciting since 1924.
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
