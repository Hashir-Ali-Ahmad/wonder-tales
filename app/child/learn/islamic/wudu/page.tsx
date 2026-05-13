"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Droplets,
  Home,
  Lock,
  RefreshCcw,
  Sparkles,
  X,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { playChime, playFanfare } from "@/lib/sounds";
import { ConfettiBurst } from "@/components/Celebration";
import { WonderOwl } from "@/components/Mascot";
import {
  WUDU_STEPS,
  POST_WUDU_DUA,
  masteryKey,
} from "@/lib/learn/islamic/wudu";

/**
 * Wudu trainer — Hanafi 9-step sequence walked through one card at a
 * time. Steps unlock strictly in order: the kid can't tap step 5 until
 * steps 1-4 are done. After all 9 are done, Wonder Owl appears with
 * the post-wudu dua (authentic — Sahih Muslim 234 + Tirmidhi 55).
 *
 * Each step records a mastery event via the existing trace-attempt
 * endpoint with `wudu:{n}` keys so the parent dashboard sees wudu
 * progress alongside Qaida / Kalimas / Duas / Asma-ul-Husna.
 */
export default function WuduTrainerPage() {
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [showDua, setShowDua] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [direction, setDirection] = useState<"forward" | "back">("forward");

  const step = WUDU_STEPS[idx];
  const isLast = idx === WUDU_STEPS.length - 1;
  const isFirst = idx === 0;
  const stepDone = done.has(step.number);

  function markDone() {
    if (done.has(step.number)) return;
    playChime();
    const next = new Set(done);
    next.add(step.number);
    setDone(next);

    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        glyph: masteryKey(step.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    // Auto-advance to next step after a short beat so the kid sees
    // the green check land before the card slides away.
    if (next.size === WUDU_STEPS.length) {
      // All 9 done — fire the dua + celebration.
      setTimeout(() => {
        playFanfare();
        setShowDua(true);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2200);
      }, 500);
    } else if (idx < WUDU_STEPS.length - 1) {
      setTimeout(() => {
        setDirection("forward");
        setIdx(idx + 1);
      }, 500);
    }
  }

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= WUDU_STEPS.length) return;
    // Only allow forward navigation up to (max-done-step + 1) so the
    // kid can't skip ahead. Backward is always allowed (review).
    if (delta > 0) {
      const maxAllowed = done.size; // max done index + 1
      if (next > maxAllowed) return;
    }
    setDirection(delta > 0 ? "forward" : "back");
    setIdx(next);
  }

  function restart() {
    setDone(new Set());
    setIdx(0);
    setShowDua(false);
  }

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="وضو کا طریقہ"
            subtitle={`${done.size} / ${WUDU_STEPS.length} steps · ${step.fiqhStatus === "fard" ? "Fard step" : "Sunnah step"}`}
            icon={<Droplets className="text-[#0891B2]" />}
          />

          {/* Step progress dots — 9 circles, current/done/locked. */}
          <div className="mt-3 flex justify-center gap-1.5 flex-wrap">
            {WUDU_STEPS.map((s, i) => {
              const isDone = done.has(s.number);
              const isCurrent = i === idx;
              const unlocked = i <= done.size;
              return (
                <button
                  key={s.number}
                  onClick={() => {
                    if (!unlocked) return;
                    setDirection(i > idx ? "forward" : "back");
                    setIdx(i);
                  }}
                  disabled={!unlocked}
                  aria-label={`Step ${i + 1} — ${s.title}`}
                  className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full font-black text-[10px] transition-all flex items-center justify-center ${
                    unlocked ? "active:scale-90" : "opacity-40 cursor-not-allowed"
                  }`}
                  style={{
                    background: isCurrent
                      ? s.color
                      : isDone
                        ? s.color + "22"
                        : "white",
                    color: isCurrent ? "white" : s.color,
                    border: isCurrent
                      ? "2px solid white"
                      : isDone
                        ? `2px solid ${s.color}`
                        : "2px solid rgba(0,0,0,0.08)",
                    transform: isCurrent ? "scale(1.15)" : "scale(1)",
                  }}
                >
                  {isDone && !isCurrent ? <Check size={12} /> : <span>{i + 1}</span>}
                  {!unlocked && (
                    <Lock
                      size={9}
                      className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 text-[#A0A0A0]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step card — scroll moved INSIDE the card so the scrollbar
            sits inside the rounded frame, not in the empty space to
            the right of the card. */}
        <div className="flex-1 min-h-0 overflow-hidden py-3 flex items-center justify-center">
          <div
            key={step.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            {/* Coloured top strip */}
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: step.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  scrollbarColor: `${step.color} transparent`,
                  ["--scrollbar-thumb"]: step.color,
                } as React.CSSProperties
              }
            >
                {/* Step badge */}
                <div
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-3"
                  style={{ background: `${step.color}15`, color: step.color }}
                >
                  <Sparkles size={10} />
                  <span>Step {step.number} of {WUDU_STEPS.length}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[8px] ${
                      step.fiqhStatus === "fard"
                        ? "bg-[#DC2626] text-white"
                        : "bg-[#0F766E]/15 text-[#0F766E]"
                    }`}
                  >
                    {step.fiqhStatus.toUpperCase()}
                  </span>
                </div>

                {/* Water-droplet animated wreath around the emoji.
                    SVG decorative — purely visual, hidden from SR. */}
                <div className="relative inline-block mb-3" aria-hidden>
                  <WaterRipple color={step.color} />
                  <span
                    className="relative text-6xl sm:text-7xl drop-shadow-md"
                    style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.12))" }}
                  >
                    {step.emoji}
                  </span>
                </div>

                {/* Urdu title — Nastaliq */}
                <h2
                  className="font-urdu font-black mb-1"
                  style={{
                    color: step.color,
                    fontSize: "clamp(1.5rem, 5vh, 2.25rem)",
                    lineHeight: 1.7,
                    display: "inline-block",
                  }}
                >
                  {step.titleUrdu}
                </h2>

                {/* English title */}
                <div className="text-base sm:text-lg font-black text-[#3D3548] mb-3">
                  {step.title}{" "}
                  <span className="text-xs font-bold text-[#707070]">
                    · {step.repeat}
                  </span>
                </div>

                {/* Urdu instruction */}
                <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2">
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                    اردو ہدایت
                  </div>
                  <div
                    className="font-urdu text-base sm:text-lg text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {step.instructionUrdu}
                  </div>
                </div>

                {/* English instruction */}
                <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-4">
                  <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
                    ENGLISH
                  </div>
                  <div className="text-sm sm:text-base font-bold text-[#3D3548]">
                    {step.instructionEnglish}
                  </div>
                </div>

                {/* Action button */}
                <button
                  onClick={markDone}
                  disabled={stepDone}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                    stepDone
                      ? "bg-green-100 text-green-800 cursor-not-allowed"
                      : "text-white hover:opacity-90"
                  }`}
                  style={{ background: stepDone ? undefined : step.color }}
                >
                  {stepDone ? (
                    <>
                      <Check size={16} /> Done!
                    </>
                  ) : (
                    <>
                      <Droplets size={16} /> I did this step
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
            aria-label="Previous step"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            disabled={isLast || idx >= done.size}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-full font-black text-sm sm:text-base shadow-lg active:scale-95 text-white uppercase tracking-wider disabled:opacity-40"
            style={{ background: step.color }}
          >
            Next step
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

        {showDua && (
          <PostWuduDuaModal
            onClose={() => setShowDua(false)}
            onRestart={restart}
          />
        )}
        <ConfettiBurst trigger={showConfetti} />
      </div>
    </div>
  );
}

/* ─── Decorative water ripple ──────────────────────────────────── */

function WaterRipple({ color }: { color: string }) {
  // 3 concentric soft droplet rings — subtle motion via existing
  // pulse animation, doesn't strobe (kid-safe).
  return (
    <svg
      width="180"
      height="180"
      viewBox="0 0 180 180"
      className="absolute inset-0 -m-12 pointer-events-none"
      aria-hidden
    >
      <circle
        cx="90"
        cy="90"
        r="85"
        fill="none"
        stroke={color}
        strokeWidth="1"
        opacity="0.18"
      />
      <circle
        cx="90"
        cy="90"
        r="65"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        opacity="0.28"
      />
      <circle
        cx="90"
        cy="90"
        r="48"
        fill={color}
        opacity="0.10"
      />
      {/* 4 tiny droplets at compass points */}
      <ellipse cx="90" cy="10" rx="3" ry="6" fill={color} opacity="0.5" />
      <ellipse cx="170" cy="90" rx="6" ry="3" fill={color} opacity="0.5" />
      <ellipse cx="90" cy="170" rx="3" ry="6" fill={color} opacity="0.5" />
      <ellipse cx="10" cy="90" rx="6" ry="3" fill={color} opacity="0.5" />
    </svg>
  );
}

/* ─── Post-wudu dua celebration modal ──────────────────────────── */

function PostWuduDuaModal({
  onClose,
  onRestart,
}: {
  onClose: () => void;
  onRestart: () => void;
}) {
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
      <div
        className="relative w-full max-w-lg rounded-3xl p-5 sm:p-7"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(8,145,178,0.08) 100%)",
          boxShadow:
            "0 28px 70px -14px rgba(8,145,178, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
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

        <div className="flex flex-col items-center gap-2 text-center">
          <div data-calm-hide className="check-bounce">
            <WonderOwl mood="celebrating" size={88} />
          </div>
          <h2
            className="font-urdu font-black text-[#3D3548] mt-1"
            style={{ fontSize: "clamp(1.75rem, 5vh, 2.5rem)", lineHeight: 1.7 }}
          >
            ماشاء اللّٰہ
          </h2>
          <p className="text-sm font-bold text-[#707070]">
            Now recite this dua after wudu:
          </p>

          {/* Big Arabic dua block — Amiri Naskh, full tashkeel. */}
          <div
            className="font-arabic font-bold text-[#3D3548] mt-2 mb-3 px-2"
            style={{
              fontSize: "clamp(1.1rem, 2.8vh, 1.5rem)",
              lineHeight: 2.1,
              direction: "rtl",
            }}
          >
            {POST_WUDU_DUA.arabic}
          </div>

          {/* Urdu meaning */}
          <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 w-full">
            <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
              اردو معنی
            </div>
            <div
              className="font-urdu text-sm sm:text-base text-[#3D3548]"
              style={{ lineHeight: 1.9, direction: "rtl" }}
            >
              {POST_WUDU_DUA.urduMeaning}
            </div>
          </div>

          <div className="flex items-center gap-1 mt-3" aria-hidden>
            {[1, 2, 3].map((s) => (
              <Sparkles key={s} className="text-[#FFD93D]" fill="#FFD93D" size={24} />
            ))}
          </div>

          {/* Column-stacked buttons + shared pink section-escape. */}
          <div className="flex flex-col gap-2 mt-4 w-full">
            <button
              onClick={onRestart}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FFD93D] hover:bg-[#F5C84B] text-[#3D3548] px-5 py-3 rounded-full font-black text-sm shadow-md active:scale-95"
            >
              <RefreshCcw size={16} /> Practice again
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
