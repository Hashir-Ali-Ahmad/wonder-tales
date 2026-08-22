"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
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
import {
  SALAH_POSITIONS,
  masteryKey,
} from "@/lib/learn/islamic/salah";

/**
 * Salah position cards — flashcard deck walking through the 7 body
 * postures of a single rakat in the Hanafi order: Takbeer → Qiyam →
 * Ruku → Qaumah → Sajda → Tashahhud → Salam.
 *
 * Each card shows the commissioned PNG illustration of the position
 * (in /public/illustrations/salah/), the Arabic phrase recited there
 * with full tashkeel, roman + Urdu + English meanings, and a "how to"
 * instruction block. The kid taps "I learnt this!" → records mastery
 * (`salah:{n}` key) and advances. After all 7 → grand celebration.
 */
// Renamed from default export → named SalahInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function SalahInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const pos = SALAH_POSITIONS[idx];

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= SALAH_POSITIONS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function markLearnt() {
    if (learnt.has(pos.number)) return;
    playChime();
    recordCorrect({ color: pos.color });
    const next = new Set(learnt);
    next.add(pos.number);
    setLearnt(next);

    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(pos.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === SALAH_POSITIONS.length) {
      finish();
    } else if (idx < SALAH_POSITIONS.length - 1) {
      setTimeout(() => go(1), 500);
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === SALAH_POSITIONS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(pos.number);

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="نماز کے ارکان"
            subtitle={`${idx + 1} / ${SALAH_POSITIONS.length} · ${learnt.size} ✓`}
            icon={<span className="text-2xl sm:text-3xl">🕌</span>}
            rightSlot={<ComboMeter color={pos.color} />}
          />

          {/* Progress dots — one per position. */}
          <div className="mt-3 flex justify-center gap-1.5 flex-wrap">
            {SALAH_POSITIONS.map((p, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? p.color
                      : learnt.has(p.number)
                        ? p.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(p.number) ? 0.5 : 1,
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
            key={pos.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: pos.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${pos.color} transparent`,
                  ["--scrollbar-thumb"]: pos.color,
                } as React.CSSProperties
              }
            >
                {/* Position number badge */}
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-3"
                  style={{ background: `${pos.color}15`, color: pos.color }}
                >
                  <Sparkles size={10} />
                  <span>Rakat step {pos.number} of {SALAH_POSITIONS.length}</span>
                </div>

                {/* Illustration — commissioned PNG from
                    /public/illustrations/salah/. Halo wrapper is now
                    `inline-block` (hugs image) instead of fixed-square,
                    so the wide Sajda pose and the tall Takbir/Qiyam
                    poses both render tight against the halo with no
                    awkward empty padding above/below or left/right.
                    Image scales by aspect ratio with max-width and
                    max-height constraints to fit the card. */}
                <div className="flex items-center justify-center mb-3">
                  <div
                    className="relative rounded-full inline-block p-3"
                    style={{
                      background: `radial-gradient(ellipse at center, ${pos.color}1A 0%, ${pos.color}08 45%, transparent 75%)`,
                    }}
                  >
                    <Image
                      src={`/illustrations/salah/${pos.image}`}
                      alt={`Salah position: ${pos.titleEnglish}`}
                      width={500}
                      height={500}
                      priority={idx < 2}
                      className="block object-contain"
                      style={{
                        width: "auto",
                        height: "auto",
                        maxWidth: "min(72vw, 260px)",
                        maxHeight: "min(34vh, 220px)",
                        filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.10))",
                      }}
                    />
                  </div>
                </div>

                {/* Urdu title */}
                <h2
                  className="font-urdu font-black mb-1"
                  style={{
                    color: pos.color,
                    fontSize: "clamp(1.75rem, 6vh, 2.5rem)",
                    lineHeight: 1.7,
                    display: "inline-block",
                  }}
                >
                  {pos.titleUrdu}
                </h2>

                {/* English title */}
                <div className="text-base sm:text-lg font-black text-[#3D3548] mb-3">
                  {pos.titleEnglish}
                </div>

                {/* Arabic phrase recited in this position */}
                <div
                  className="font-arabic font-bold text-[#3D3548] mb-3 px-2"
                  style={{
                    fontSize: "clamp(1rem, 2.6vh, 1.4rem)",
                    lineHeight: 2.1,
                    direction: "rtl",
                  }}
                >
                  {pos.arabicPhrase}
                </div>

                {/* Urdu instruction */}
                <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2">
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                    کیسے کریں
                  </div>
                  <div
                    className="font-urdu text-base text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {pos.howToUrdu}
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
                  style={{ background: isLearnt ? undefined : pos.color }}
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
            aria-label="Previous position"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: pos.color }}
          >
            Next position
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
            You learnt all seven prayer positions. Try saying each one as you
            pray with mom or dad!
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
