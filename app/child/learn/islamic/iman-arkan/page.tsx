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
import {
  ISLAMIC_TEACHINGS,
  IMAN_E_MUFASSAL,
  masteryKey,
} from "@/lib/learn/islamic/iman-arkan";

/**
 * Iman & Arkan — the foundational creed every Pakistani Sunni kid
 * learns:
 *   • 5 Pillars of Islam (Arkan-e-Islam) — what a Muslim DOES
 *   • 6 Articles of Faith (Iman-e-Mufassal) — what a Muslim BELIEVES
 *
 * Both come from the Hadith of Jibril (Sahih Bukhari 50, Sahih Muslim
 * 8). Flashcard deck pattern matches Kalimas/Duas — prev/next nav,
 * mark-learnt CTA, auto-advance, hub Home button in nav row.
 *
 * After mastering all 11, the kid is shown the **Iman-e-Mufassal**
 * recitation (the standard Pakistani-Madrasa one-sentence Arabic
 * version combining the 6 articles) as the celebration moment.
 */
export default function ImanArkanPage() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const teaching = ISLAMIC_TEACHINGS[idx];

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= ISLAMIC_TEACHINGS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function markLearnt() {
    if (learnt.has(teaching.number)) return;
    playChime();
    const next = new Set(learnt);
    next.add(teaching.number);
    setLearnt(next);

    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(teaching.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === ISLAMIC_TEACHINGS.length) {
      finish();
    } else if (idx < ISLAMIC_TEACHINGS.length - 1) {
      setTimeout(() => go(1), 500);
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === ISLAMIC_TEACHINGS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(teaching.number);

  // Section header — switches as the kid moves from Pillars to Articles.
  const sectionLabel =
    teaching.category === "pillar"
      ? `Pillar ${teaching.indexInCategory} of 5`
      : `Article ${teaching.indexInCategory} of 6`;
  const sectionLabelUrdu =
    teaching.category === "pillar"
      ? `ارکان: ${teaching.indexInCategory} / 5`
      : `ایمان: ${teaching.indexInCategory} / 6`;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="ایمان اور ارکان"
            subtitle={`${idx + 1} / ${ISLAMIC_TEACHINGS.length} · ${learnt.size} ✓`}
            icon={<Sparkles className="text-[#0F766E]" />}
          />

          {/* Progress dots — visually grouped into 5 + 6 */}
          <div className="mt-3 flex justify-center items-center gap-1.5 flex-wrap">
            {ISLAMIC_TEACHINGS.map((t, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? t.color
                      : learnt.has(t.number)
                        ? t.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(t.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
            {/* Tiny divider between Pillars (first 5) and Articles
                (last 6) so the kid sees they're learning two
                separate things. */}
            {idx === 4 || idx === 5 ? null : (
              <span
                className="text-[9px] font-black text-[#A0A0A0] ml-1"
                aria-hidden
              ></span>
            )}
          </div>
        </div>

        {/* Card */}
        {/* Scroll moved INSIDE the card so the scrollbar sits inside
            the rounded frame, not in the empty space to the right. */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={teaching.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: teaching.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${teaching.color} transparent`,
                  ["--scrollbar-thumb"]: teaching.color,
                } as React.CSSProperties
              }
            >
                {/* Category badge — Pillar (red-tinted) vs Article (teal-tinted) */}
                <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                    style={{
                      background: `${teaching.color}15`,
                      color: teaching.color,
                    }}
                  >
                    <Sparkles size={10} />
                    <span>{sectionLabel}</span>
                  </div>
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-[#FFFDD0] text-[#3D3548] border"
                    style={{ borderColor: `${teaching.color}40` }}
                  >
                    <span
                      className="font-urdu"
                      style={{
                        lineHeight: 1.6,
                        display: "inline-block",
                      }}
                    >
                      {sectionLabelUrdu}
                    </span>
                  </div>
                </div>

                {/* Big emoji */}
                <div
                  className="text-6xl sm:text-7xl mb-3"
                  style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.12))" }}
                  aria-hidden
                >
                  {teaching.emoji}
                </div>

                {/* Urdu title */}
                <h2
                  className="font-urdu font-black mb-1"
                  style={{
                    color: teaching.color,
                    fontSize: "clamp(1.75rem, 6vh, 2.5rem)",
                    lineHeight: 1.7,
                    display: "inline-block",
                  }}
                >
                  {teaching.titleUrdu}
                </h2>

                {/* English title */}
                <div className="text-base sm:text-lg font-black text-[#3D3548] mb-3">
                  {teaching.titleEnglish}{" "}
                  <span className="text-xs font-bold text-[#707070]">
                    · {teaching.shortEnglish}
                  </span>
                </div>

                {/* Arabic phrase if present (Shahadah text, etc.) */}
                {teaching.arabicPhrase && (
                  <div
                    className="font-arabic font-bold text-[#3D3548] mb-3 px-2"
                    style={{
                      fontSize: "clamp(1.1rem, 2.8vh, 1.5rem)",
                      lineHeight: 2.1,
                      direction: "rtl",
                    }}
                  >
                    {teaching.arabicPhrase}
                  </div>
                )}

                {/* Urdu explainer */}
                <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2">
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                    {teaching.category === "pillar"
                      ? "کیا کرنا ہے"
                      : "کیا یقین رکھنا ہے"}
                  </div>
                  <div
                    className="font-urdu text-base text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {teaching.howToUrdu}
                  </div>
                </div>

                {/* English explainer */}
                <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-3">
                  <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
                    ENGLISH
                  </div>
                  <div className="text-sm text-[#3D3548] leading-relaxed">
                    {teaching.howToEnglish}
                  </div>
                </div>

                {/* Source citation chip */}
                <div
                  className="inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold mb-4 max-w-full"
                  style={{
                    background: `${teaching.color}10`,
                    color: teaching.color,
                    textAlign: "left",
                  }}
                >
                  <BookOpen size={10} className="flex-shrink-0 mt-0.5" />
                  <span className="text-left leading-snug">{teaching.source}</span>
                </div>

                <button
                  onClick={markLearnt}
                  disabled={isLearnt}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                    isLearnt
                      ? "bg-green-100 text-green-800 cursor-not-allowed"
                      : "text-white hover:opacity-90"
                  }`}
                  style={{ background: isLearnt ? undefined : teaching.color }}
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
            style={{ background: teaching.color }}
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

/* ─── Done celebration — shows the full Iman-e-Mufassal ───────── */

function DoneScreen({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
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
      {/* Three-layer structure: positioning shell holds the sticker
          X at the modal corner, frame clips the scrollbar inside the
          rounded shape, inner handles the scroll. */}
      <div className="relative w-full max-w-lg">
        {/* Sticker-style X — matches the rest of the app's modal
            done-screen close buttons. */}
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
          className="rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.88) 100%)",
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          <div className="flex-1 overflow-y-auto p-5 sm:p-7 text-center flex flex-col items-center gap-2">
          <div data-calm-hide className="check-bounce">
            <WonderOwl mood="celebrating" size={96} />
          </div>
          <h2
            className="font-urdu font-black text-[#3D3548] mt-1"
            style={{ fontSize: "clamp(1.75rem, 5vh, 2.5rem)", lineHeight: 1.7 }}
          >
            ماشاء اللّٰہ
          </h2>
          <p className="text-sm font-bold text-[#707070]">
            You learnt all 5 Pillars + 6 Articles of Faith! Now recite{" "}
            <strong className="text-[#3D3548]">Iman-e-Mufassal</strong> — the
            full Arabic statement of belief:
          </p>

          {/* Iman-e-Mufassal Arabic — Amiri Naskh, full tashkeel */}
          <div
            className="font-arabic font-bold text-[#3D3548] mt-3 mb-3 px-2"
            style={{
              fontSize: "clamp(1.05rem, 2.6vh, 1.4rem)",
              lineHeight: 2.1,
              direction: "rtl",
            }}
          >
            {IMAN_E_MUFASSAL.arabic}
          </div>

          {/* Urdu meaning */}
          <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 w-full">
            <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
              اردو ترجمہ
            </div>
            <div
              className="font-urdu text-sm text-[#3D3548]"
              style={{ lineHeight: 1.9, direction: "rtl" }}
            >
              {IMAN_E_MUFASSAL.urduMeaning}
            </div>
          </div>

          <div className="flex items-center gap-1 mt-3" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles
                key={s}
                className="text-[#FFD93D]"
                fill="#FFD93D"
                size={24}
              />
            ))}
          </div>

          <div className="flex flex-col gap-2 mt-4 w-full">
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
