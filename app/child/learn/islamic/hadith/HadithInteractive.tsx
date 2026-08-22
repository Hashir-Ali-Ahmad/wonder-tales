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
  ScrollText,
  Sparkles,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import {
  HADITH_CARDS,
  CATEGORY_LABELS,
  masteryKey,
} from "@/lib/learn/islamic/hadith";

/**
 * Hadith for Kids — 20-card flashcard deck of authentic short hadith.
 *
 * Every card cites the source: collection + hadith number + narrator
 * (RA) — verifiable against printed Bukhari / Muslim / Tirmidhi / Abu
 * Dawud / Nasai / Ibn Majah. Grade chip (Sahih / Hasan) sits on every
 * card so a reviewer can see the authenticity at a glance.
 *
 * 4 categories × 5 cards each:
 *   Iman (Faith & Worship), Akhlaq (Character), Adab (Daily Life),
 *   Hikmah (Wisdom & Self-conduct).
 */
// Renamed from default export → named HadithInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function HadithInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const hadith = HADITH_CARDS[idx];

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= HADITH_CARDS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function markLearnt() {
    if (learnt.has(hadith.number)) return;
    playChime();
    recordCorrect({ color: hadith.color });
    const next = new Set(learnt);
    next.add(hadith.number);
    setLearnt(next);

    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(hadith.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === HADITH_CARDS.length) {
      finish();
    } else if (idx < HADITH_CARDS.length - 1) {
      setTimeout(() => go(1), 500);
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === HADITH_CARDS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(hadith.number);

  const categoryLabel = CATEGORY_LABELS[hadith.category];

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="بچوں کے لیے احادیث"
            subtitle={`${idx + 1} / ${HADITH_CARDS.length} · ${learnt.size} ✓`}
            rightSlot={<ComboMeter color={hadith.color} />}
          />

          {/* Progress dots */}
          <div className="mt-3 flex justify-center items-center gap-1.5 flex-wrap">
            {HADITH_CARDS.map((h, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? h.color
                      : learnt.has(h.number)
                        ? h.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(h.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* Card */}
        {/* Scroll moved INSIDE the card so the scrollbar sits inside
            the rounded frame, not in the empty space to the right. */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={hadith.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: hadith.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${hadith.color} transparent`,
                  ["--scrollbar-thumb"]: hadith.color,
                } as React.CSSProperties
              }
            >
                {/* Chips row — number, category, authenticity grade */}
                <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                    style={{
                      background: `${hadith.color}15`,
                      color: hadith.color,
                    }}
                  >
                                        <span>Hadith {hadith.number} / {HADITH_CARDS.length}</span>
                  </div>
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-[#FFFDD0] text-[#3D3548] border"
                    style={{ borderColor: `${hadith.color}40` }}
                  >
                    <span>{categoryLabel.english}</span>
                  </div>
                  {/* Authenticity grade chip — Sahih (green) or Hasan
                      (amber). Always visible so the kid + parent can
                      confirm at a glance this is a verified hadith. */}
                  <div
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest"
                    style={{
                      background:
                        hadith.grade === "Sahih"
                          ? "rgba(22, 163, 74, 0.15)"
                          : "rgba(202, 138, 4, 0.15)",
                      color:
                        hadith.grade === "Sahih" ? "#15803D" : "#A16207",
                    }}
                  >
                    <Check size={9} /> {hadith.grade}
                  </div>
                </div>

                {/* English title — Islamic content stays text-only,
                    no decorative emojis (kept for Salah Positions only,
                    which use commissioned PNG illustrations). */}
                <div
                  className="text-base sm:text-lg font-black mb-1"
                  style={{ color: hadith.color }}
                >
                  {hadith.titleEnglish}
                </div>

                {/* Urdu title */}
                <h2
                  className="font-urdu font-black text-[#3D3548] mb-4"
                  style={{
                    fontSize: "clamp(1.15rem, 3.5vh, 1.6rem)",
                    lineHeight: 1.8,
                    display: "inline-block",
                  }}
                >
                  {hadith.titleUrdu}
                </h2>

                {/* Arabic hadith text — full Amiri Naskh with tashkeel */}
                <div
                  className="font-arabic font-bold text-[#3D3548] mb-3 px-2"
                  style={{
                    fontSize: "clamp(1.05rem, 2.8vh, 1.45rem)",
                    lineHeight: 2.1,
                    direction: "rtl",
                  }}
                >
                  {hadith.arabic}
                </div>

                {/* Urdu meaning */}
                <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2">
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                    اردو ترجمہ
                  </div>
                  <div
                    className="font-urdu text-sm sm:text-base text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {hadith.urduMeaning}
                  </div>
                </div>

                {/* English meaning */}
                <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-3">
                  <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
                    ENGLISH
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#3D3548]">
                    {hadith.englishMeaning}
                  </div>
                </div>

                {/* Kid-friendly context — "what does this mean for me" */}
                <div
                  className="text-right rounded-2xl p-3 sm:p-4 mb-3 border-l-4"
                  style={{
                    background: `${hadith.color}08`,
                    borderColor: hadith.color,
                  }}
                >
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#3D3548] mb-1 text-right opacity-70">
                    بچوں کے لیے
                  </div>
                  <div
                    className="font-urdu text-sm text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {hadith.contextUrdu}
                  </div>
                </div>

                {/* Source citation — primary hadith reference */}
                <div
                  className="inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold mb-4 max-w-full"
                  style={{
                    background: `${hadith.color}10`,
                    color: hadith.color,
                    textAlign: "left",
                  }}
                >
                                    <span className="text-left leading-snug">{hadith.source}</span>
                </div>

                <button
                  onClick={markLearnt}
                  disabled={isLearnt}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                    isLearnt
                      ? "bg-green-100 text-green-800 cursor-not-allowed"
                      : "text-white hover:opacity-90"
                  }`}
                  style={{ background: isLearnt ? undefined : hadith.color }}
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
            aria-label="Previous hadith"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: hadith.color }}
          >
            Next hadith
            <ArrowRight size={16} />
          </button>
          <Link
            href="/child/learn/islamic"
            className="w-12 h-12 rounded-full bg-white shadow-md text-[#3D3548] flex items-center justify-center hover:shadow-lg active:scale-95"
            aria-label="Back to Islamic Studies"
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
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.88) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex flex-col items-center gap-2">
            <div data-calm-hide className="check-bounce">
              <WonderOwl mood="celebrating" size={104} />
            </div>
            <h2
              className="font-urdu font-black text-[#3D3548] mt-1"
              style={{ fontSize: "clamp(1.75rem, 5vh, 2.5rem)", lineHeight: 1.7 }}
            >
              ماشاء اللّٰہ
            </h2>
            <p className="text-sm sm:text-base font-bold text-[#707070]">
              You learnt all 20 hadith of our beloved Prophet ﷺ! Try
              practising one new hadith each day — that's how the
              Sahaba (RA) lived.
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
                href="/child/learn/islamic"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#E96479] hover:bg-[#D85368] text-white px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
              >
                <Home size={16} /> Back to Islamic Studies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
