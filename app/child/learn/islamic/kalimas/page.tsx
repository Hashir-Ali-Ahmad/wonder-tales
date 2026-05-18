"use client";

import { useEffect, useRef, useState } from "react";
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
import { playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import { KALIMAS, type Kalima } from "@/lib/learn/islamic/kalimas";

/**
 * Six Kalimas flashcard deck.
 *
 * Each card shows the Kalima number + title, the Arabic text in
 * Naskh, the romanised pronunciation, and the Urdu + English
 * meanings. Two Listen buttons: Arabic (recites the Kalima in
 * Arabic-speech form) and Urdu (reads the Urdu meaning).
 *
 * After viewing all 6, the kid taps "I learnt them all!" → records
 * mastery via the existing trace-attempt endpoint for each Kalima.
 */

export default function KalimasPage() {
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(new Set([1]));
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const k = KALIMAS[idx];

  useEffect(() => {
    if (!k) return;
    setSeen((prev) => {
      const next = new Set(prev);
      next.add(k.number);
      return next;
    });
  }, [k]);

  // Audio removed from Islamic module — Google's Urdu TTS reciting
  // sacred Arabic text isn't religiously / linguistically accurate.
  // Re-enable later only with commissioned VO from a qualified
  // reciter (per §15's risk note).

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= KALIMAS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  async function finish() {
    playFanfare();
    recordCorrect({ color: k.color });
    setShowConfetti(true);
    setDone(true);
    // Record mastery for each Kalima as a separate progress event.
    for (const kalima of KALIMAS) {
      fetch("/api/child/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          xp: 10,
          type: "islamic_kalima",
          itemId: `kalima:${kalima.number}`,
        }),
      }).catch(() => {});
    }
    setTimeout(() => setShowConfetti(false), 2000);
  }

  if (!k) return null;

  const isLast = idx === KALIMAS.length - 1;
  const isFirst = idx === 0;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="چھ کلمے"
            subtitle={`${idx + 1} / ${KALIMAS.length}`}
            rightSlot={<ComboMeter color={k.color} />}
          />

          {/* Progress dots */}
          <div className="mt-3 flex justify-center gap-1.5">
            {KALIMAS.map((_, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background: i === idx
                    ? "#1D4ED8"
                    : seen.has(i + 1)
                      ? "rgba(29, 78, 216, 0.4)"
                      : "rgba(0, 0, 0, 0.12)",
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* overflow-x: hidden suppresses the brief horizontal scrollbar
            that flashed on mobile when card-slide-in-r/l animated the
            outgoing card past the viewport edge. `overflow-y-auto`
            implicitly promotes overflow-x to `auto` per CSS spec, so we
            have to pin it back to hidden explicitly. */}
        {/* Scroll moved INSIDE the card so the scrollbar sits inside
            the rounded frame, not in the empty space to the right. */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={k.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: k.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${k.color} transparent`,
                  ["--scrollbar-thumb"]: k.color,
                } as React.CSSProperties
              }
            >
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-3"
                  style={{ background: `${k.color}15`, color: k.color }}
                >
                                    {/* leading-none was clipping the upper marks of
                      نمبر when the chip's rounded background trimmed
                      anything outside its line-box. Switched to a
                      generous line-height + display:inline-block so
                      the Nastaliq glyph bounds stay visible. */}
                  <span
                    className="font-urdu text-sm"
                    style={{ lineHeight: 1.8, display: "inline-block" }}
                  >
                    کلمہ نمبر {k.number}
                  </span>
                </div>

                {/* Urdu title only — English "Kalima Tayyab" label
                    removed. Islamic content reads as native Urdu/
                    Arabic, no anglicised conventions. */}
                <h2
                  className="font-urdu font-black mb-4"
                  style={{
                    color: k.color,
                    fontSize: "clamp(1.5rem, 5vh, 2.25rem)",
                    lineHeight: 1.7,
                  }}
                >
                  {k.titleUrdu}
                </h2>

                {/* Arabic text — large, Naskh, with diacritics */}
                <div
                  className="font-arabic font-bold text-[#3D3548] mb-4"
                  style={{
                    fontSize: "clamp(1.25rem, 4vh, 2rem)",
                    lineHeight: 2,
                    direction: "rtl",
                  }}
                >
                  {k.arabic}
                </div>

                {/* Urdu meaning — the only translation we surface.
                    English roman pronunciation + English Meaning
                    blocks removed for the same reason as the title. */}
                <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-3">
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                    اردو ترجمہ
                  </div>
                  <div
                    className="font-urdu text-base sm:text-lg text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {k.urduMeaning}
                  </div>
                </div>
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
          {isLast ? (
            <button
              onClick={finish}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider"
              style={{ background: k.color }}
            >
              <Sparkles size={16} /> I learnt them all!
            </button>
          ) : (
            <button
              onClick={() => go(1)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider"
              style={{ background: k.color }}
            >
              Next Kalima
              <ArrowRight size={16} />
            </button>
          )}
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
            You finished all six Kalimas.
          </p>
          <div className="flex items-center gap-1 mt-1" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={28} />
            ))}
          </div>
          {/* Buttons stack vertically on every viewport — consistent
              with the Islamic done-modal pattern across the app. The
              section CTA uses the pink theme so it pops against the
              yellow Review pill without echoing the section's blue. */}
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
