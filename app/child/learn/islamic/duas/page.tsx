"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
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
import { DUAS, type Dua } from "@/lib/learn/islamic/duas";

/**
 * Daily duas flashcard deck.
 *
 * Each card opens with the "when to say it" moment emoji (🍽️, 🌙,
 * ☀️ etc.) and a moment title — so the kid associates the dua with
 * the everyday action. Arabic text + roman + Urdu + English follow.
 *
 * Mastery: tapping "I learnt this!" on each dua POSTs to the
 * existing progress endpoint with type=`islamic_dua` and the dua id.
 */

export default function DuasPage() {
  const [idx, setIdx] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [learnt, setLearnt] = useState<Set<string>>(new Set());
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const d = DUAS[idx];

  // Audio removed from Islamic module — Google's Urdu TTS reciting
  // sacred Arabic text isn't religiously / linguistically accurate.
  // Re-enable later only with commissioned VO from a qualified
  // reciter (per §15's risk note).

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= DUAS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function markLearnt() {
    if (!d) return;
    playChime();
    recordCorrect({ color: d.color });
    if (!learnt.has(d.id)) {
      const next = new Set(learnt);
      next.add(d.id);
      setLearnt(next);
      fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          xp: 5,
          type: "islamic_dua",
          itemId: `dua:${d.id}`,
        }),
      }).catch(() => {});

      // Auto-advance if there are more duas. On the last dua, fire
      // the celebration screen if all are learnt.
      if (next.size === DUAS.length) {
        finish();
      } else if (idx < DUAS.length - 1) {
        setTimeout(() => go(1), 500);
      }
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  if (!d) return null;

  const isLast = idx === DUAS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(d.id);

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="روزمرہ کی دعائیں"
            subtitle={`${idx + 1} / ${DUAS.length} · ${learnt.size} ✓`}
            rightSlot={<ComboMeter color={d.color} />}
          />

          {/* Progress dots */}
          <div className="mt-3 flex justify-center gap-1 flex-wrap">
            {DUAS.map((dua, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background: i === idx
                    ? "#16A34A"
                    : learnt.has(dua.id)
                      ? "#16A34A"
                      : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(dua.id) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* overflow-x: hidden suppresses the brief horizontal scrollbar
            flash on mobile when card-slide-in-r/l animates the outgoing
            card past the viewport edge. */}
        {/* Scroll moved INSIDE the card so the scrollbar sits inside
            the rounded frame, not in the empty space to the right. */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={d.id}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: d.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${d.color} transparent`,
                  ["--scrollbar-thumb"]: d.color,
                } as React.CSSProperties
              }
            >
                {/* Urdu title — text-only, no decorative moment emoji
                    (Islamic content stays clean — only Salah Positions
                    use illustrations). */}
                <div className="text-center mb-3">
                  <div
                    className="font-urdu font-black inline-block"
                    style={{
                      color: d.color,
                      fontSize: "clamp(1.125rem, 3.5vh, 1.5rem)",
                      lineHeight: 1.7,
                    }}
                  >
                    {d.titleUrdu}
                  </div>
                </div>

                {/* Arabic text */}
                <div
                  className="font-arabic font-bold text-[#3D3548] mb-4"
                  style={{
                    fontSize: "clamp(1.25rem, 4vh, 2rem)",
                    lineHeight: 2,
                    direction: "rtl",
                  }}
                >
                  {d.arabic}
                </div>

                {/* Urdu meaning only — roman pronunciation + English
                    meaning removed for the same reason as the title. */}
                <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-3">
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                    اردو ترجمہ
                  </div>
                  <div
                    className="font-urdu text-base sm:text-lg text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {d.urduMeaning}
                  </div>
                </div>

                <button
                  onClick={markLearnt}
                  disabled={isLearnt}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm shadow-md active:scale-95 transition-all ${
                    isLearnt
                      ? "bg-green-100 text-green-800 cursor-not-allowed"
                      : "text-white hover:opacity-90"
                  }`}
                  style={{ background: isLearnt ? undefined : d.color }}
                >
                  {isLearnt ? (
                    <>
                      <Sparkles size={16} /> Learnt!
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
            style={{ background: d.color }}
          >
            Next dua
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
          border: "1px solid rgba(255, 255, 255, 0.7)",
          boxShadow:
            "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: -12,
            right: -12,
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

        <div className="flex flex-col items-center gap-2">
          <div data-calm-hide className="check-bounce">
            <WonderOwl mood="celebrating" size={104} />
          </div>
          {/* Mashallah in Urdu/Arabic — Islamic content stays in
              native script, no anglicised "Mashallah!" wording. */}
          <h2
            className="font-urdu font-black text-[#3D3548] mt-1"
            style={{ fontSize: "clamp(1.75rem, 5vh, 2.5rem)", lineHeight: 1.7 }}
          >
            ماشاء اللّٰہ
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#707070]">
            You learnt all 12 daily duas. Say them every day!
          </p>
          <div className="flex items-center gap-1 mt-1" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={28} />
            ))}
          </div>
          {/* Buttons stack vertically on every viewport — consistent
              with the Islamic done-modal pattern across the app. */}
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
