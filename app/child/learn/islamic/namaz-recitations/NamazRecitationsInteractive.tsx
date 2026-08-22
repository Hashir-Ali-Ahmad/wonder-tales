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
import {
  NAMAZ_RECITATIONS,
  masteryKey,
} from "@/lib/learn/islamic/namaz-recitations";

/**
 * Namaz Recitations — the words a Pakistani Sunni kid says inside a
 * single rakat, in order. Pairs with the Salah Positions module
 * (which teaches the body postures). Every entry carries its hadith
 * or Qur'an citation so a reviewer (and a parent reading along) can
 * verify authenticity. 13 items in the deck:
 *
 *   1. Sana (Subhanaka)
 *   2. Ta'awwuz (A'udhu billah)
 *   3. Tasmiya (Bismillah)
 *   4. Surah al-Fatiha (fard in every rakat)
 *   5. Surah after Fatiha (Surah al-Ikhlas as the example)
 *   6. Tasbeeh of Ruku
 *   7. Tasmee + Tahmeed (Qaumah)
 *   8. Tasbeeh of Sajda
 *   9. Jalsa dua (between sajdahs)
 *  10. Tashahhud — At-Tahiyyat (full)
 *  11. Durood-e-Ibrahimi (full)
 *  12. Dua after Durood — Rabbi-j'alni (Qur'an 14:40-41)
 *  13. Salam
 */
// Renamed from default export → named NamazRecitationsInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function NamazRecitationsInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const rec = NAMAZ_RECITATIONS[idx];

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= NAMAZ_RECITATIONS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function markLearnt() {
    if (learnt.has(rec.number)) return;
    playChime();
    recordCorrect({ color: rec.color });
    const next = new Set(learnt);
    next.add(rec.number);
    setLearnt(next);

    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(rec.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === NAMAZ_RECITATIONS.length) {
      finish();
    } else if (idx < NAMAZ_RECITATIONS.length - 1) {
      setTimeout(() => go(1), 500);
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === NAMAZ_RECITATIONS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(rec.number);

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="نماز کی دعائیں"
            subtitle={`${idx + 1} / ${NAMAZ_RECITATIONS.length} · ${learnt.size} ✓`}
            rightSlot={<ComboMeter color={rec.color} />}
          />

          {/* Progress dots */}
          <div className="mt-3 flex justify-center gap-1.5 flex-wrap">
            {NAMAZ_RECITATIONS.map((r, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? r.color
                      : learnt.has(r.number)
                        ? r.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(r.number) ? 0.5 : 1,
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
            key={rec.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: rec.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${rec.color} transparent`,
                  ["--scrollbar-thumb"]: rec.color,
                } as React.CSSProperties
              }
            >
                {/* Header chips — position + recitation number */}
                <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                    style={{ background: `${rec.color}15`, color: rec.color }}
                  >
                                        <span>
                      {rec.number} / {NAMAZ_RECITATIONS.length}
                    </span>
                  </div>
                  {/* Position cross-reference — tells the kid WHEN in
                      the rakat this is recited. */}
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-[#FFFDD0] text-[#3D3548] border"
                    style={{ borderColor: `${rec.color}40` }}
                  >
                    In: {rec.position}
                  </div>
                </div>

                {/* Urdu title */}
                <h2
                  className="font-urdu font-black mb-1"
                  style={{
                    color: rec.color,
                    fontSize: "clamp(1.75rem, 6vh, 2.5rem)",
                    lineHeight: 1.7,
                    display: "inline-block",
                  }}
                >
                  {rec.titleUrdu}
                </h2>

                {/* English title + nickname */}
                <div className="text-base sm:text-lg font-black text-[#3D3548] mb-1">
                  {rec.titleEnglish}
                </div>
                <div className="text-xs font-bold text-[#707070] mb-4">
                  ({rec.nickname})
                </div>

                {/* Big Arabic recitation — Amiri Naskh with full
                    tashkeel. Long items (Tashahhud, Durood) wrap to
                    multiple lines; line-height 2.1 gives the tashkeel
                    room to draw between lines. */}
                <div
                  className="font-arabic font-bold text-[#3D3548] mb-4 px-2"
                  style={{
                    fontSize: "clamp(1rem, 2.6vh, 1.5rem)",
                    lineHeight: 2.1,
                    direction: "rtl",
                  }}
                >
                  {rec.arabic}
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
                    {rec.urduMeaning}
                  </div>
                </div>

                {/* Hadith citation — small footer chip so the
                    authenticity is visible to the kid + parent. */}
                <div
                  className="inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold mb-4 max-w-full"
                  style={{
                    background: `${rec.color}10`,
                    color: rec.color,
                    textAlign: "left",
                  }}
                >
                                    <span className="text-left leading-snug">{rec.source}</span>
                </div>

                <button
                  onClick={markLearnt}
                  disabled={isLearnt}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                    isLearnt
                      ? "bg-green-100 text-green-800 cursor-not-allowed"
                      : "text-white hover:opacity-90"
                  }`}
                  style={{ background: isLearnt ? undefined : rec.color }}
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
            aria-label="Previous recitation"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: rec.color }}
          >
            Next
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
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl text-center p-6 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.88) 100%)",
          boxShadow:
            "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center text-[#3D3548] active:scale-95"
        >
          <X size={16} />
        </button>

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
            You learnt all 13 recitations of namaz! Try saying them as you
            pray with mom or dad — that's how every Pakistani Muslim child
            has learnt for centuries.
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
    </div>,
    document.body,
  );
}
