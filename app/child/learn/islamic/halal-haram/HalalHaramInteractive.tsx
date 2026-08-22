"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Home,
  RefreshCcw,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import { ComboMeter, useJuice } from "@/components/juice";
import {
  HALAL_HARAM_ITEMS,
  masteryKey,
} from "@/lib/learn/islamic/halal-haram";

/**
 * Halal & Haram basics — 12 cards (6 halal + 6 haram) covering
 * everyday food/drink rulings, each with Qur'an or Hadith source.
 * Same flashcard pattern as Hadith / Akhlaq pages.
 */
// Renamed from default export → named HalalHaramInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function HalalHaramInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const item = HALAL_HARAM_ITEMS[idx];
  const isHalal = item.status === "halal";

  // Theme colour drives card strip, status pill, scrollbar — halal
  // = soft green tones, haram = soft red tones.
  const themeColor = isHalal ? "#15803D" : "#DC2626";
  const themeBgTint = isHalal ? "#15803D15" : "#DC262615";

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= HALAL_HARAM_ITEMS.length) return;
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function markLearnt() {
    if (learnt.has(item.number)) return;
    playChime();
    recordCorrect({ color: themeColor });
    const next = new Set(learnt);
    next.add(item.number);
    setLearnt(next);

    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(item.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === HALAL_HARAM_ITEMS.length) {
      finish();
    } else if (idx < HALAL_HARAM_ITEMS.length - 1) {
      setTimeout(() => go(1), 500);
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === HALAL_HARAM_ITEMS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(item.number);

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="حلال اور حرام"
            subtitle={`${idx + 1} / ${HALAL_HARAM_ITEMS.length} · ${learnt.size} ✓`}
            rightSlot={<ComboMeter color={themeColor} />}
          />

          {/* Progress dots — green for halal, red for haram */}
          <div className="mt-3 flex justify-center items-center gap-1.5 flex-wrap">
            {HALAL_HARAM_ITEMS.map((it, i) => {
              const color = it.status === "halal" ? "#15803D" : "#DC2626";
              return (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full transition-all"
                  style={{
                    background:
                      i === idx
                        ? color
                        : learnt.has(it.number)
                          ? color
                          : "rgba(0, 0, 0, 0.12)",
                    opacity: i === idx ? 1 : learnt.has(it.number) ? 0.5 : 1,
                    transform: i === idx ? "scale(1.5)" : "scale(1)",
                  }}
                  aria-hidden
                />
              );
            })}
          </div>
        </div>

        {/* Card */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={item.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: themeColor }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${themeColor} transparent`,
                  ["--scrollbar-thumb"]: themeColor,
                } as React.CSSProperties
              }
            >
              {/* Number chip */}
              <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                  style={{ background: themeBgTint, color: themeColor }}
                >
                                    <span>
                    {item.number} / {HALAL_HARAM_ITEMS.length}
                  </span>
                </div>
              </div>

              {/* HUGE status pill — green tick for halal, red cross
                  for haram. Most-important visual on the card so kids
                  see the verdict instantly. */}
              <div
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-black text-base sm:text-lg uppercase tracking-widest mb-3 shadow-md"
                style={{
                  background: themeColor,
                  color: "white",
                }}
              >
                <span>{isHalal ? "Halal · حلال" : "Haram · حرام"}</span>
              </div>

              {/* Urdu title */}
              <h2
                className="font-urdu font-black mb-1"
                style={{
                  color: themeColor,
                  fontSize: "clamp(1.5rem, 5vh, 2rem)",
                  lineHeight: 1.7,
                  display: "inline-block",
                }}
              >
                {item.titleUrdu}
              </h2>

              {/* English title */}
              <div className="text-base sm:text-lg font-black text-[#3D3548] mb-4">
                {item.titleEnglish}
              </div>

              {/* Urdu reason */}
              <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2">
                <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                  وجہ
                </div>
                <div
                  className="font-urdu text-base text-[#3D3548]"
                  style={{ lineHeight: 1.9, direction: "rtl" }}
                >
                  {item.reasonUrdu}
                </div>
              </div>

              {/* English reason */}
              <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-3">
                <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
                  ENGLISH
                </div>
                <div className="text-sm text-[#3D3548] leading-relaxed">
                  {item.reasonEnglish}
                </div>
              </div>

              {/* Source citation */}
              <div
                className="inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold mb-4 max-w-full"
                style={{
                  background: themeBgTint,
                  color: themeColor,
                  textAlign: "left",
                }}
              >
                                <span className="text-left leading-snug">{item.source}</span>
              </div>

              <button
                onClick={markLearnt}
                disabled={isLearnt}
                className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                  isLearnt
                    ? "bg-green-100 text-green-800 cursor-not-allowed"
                    : "text-white hover:opacity-90"
                }`}
                style={{ background: isLearnt ? undefined : themeColor }}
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
            style={{ background: themeColor }}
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
              You learnt the basics of halal & haram! Always check
              ingredients on packets, and ask an adult when you're not
              sure. اللّٰہ پاکیزہ کھانے سے محبت کرتا ہے۔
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
