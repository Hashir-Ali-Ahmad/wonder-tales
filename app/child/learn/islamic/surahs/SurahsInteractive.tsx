"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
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
  SURAHS,
  masteryKey,
  type Surah,
} from "@/lib/learn/islamic/surahs";

/**
 * Surah Memoriser — the Pakistani-school short surah set every Muslim
 * kid memorises in KG to Class 2. Gallery on the main view, tap a
 * tile to open the full surah ayah-by-ayah in a modal.
 *
 * Mastery is per-surah (the kid taps "I memorised this surah!" after
 * reciting it through). Granular per-ayah mastery is deferred — this
 * v4.7 ship focuses on the recognition-and-memorise loop; per-ayah
 * tracking + listen-repeat audio comes when a qualified reciter VO
 * is commissioned (§15 risk note).
 */
// Renamed from default export → named SurahsInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function SurahsInteractive() {
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Surah | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  useEffect(() => {
    fetch("/api/child/learn/trace-attempt", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setMastered(new Set<string>(data.masteredLetters || [])))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const masteredCount = SURAHS.filter((s) =>
    mastered.has(masteryKey(s.number)),
  ).length;
  const total = SURAHS.length;
  const progress = Math.round((masteredCount / total) * 100);

  function openSurah(s: Surah) {
    setActive(s);
  }

  async function markLearnt() {
    if (!active) return;
    playChime();
    recordCorrect({ color: active.color });
    const key = masteryKey(active.number);
    const wasMastered = mastered.has(key);
    setMastered((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
    fetch("/api/child/learn/trace-attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ glyph: key, stars: 3, score: 100 }),
    }).catch(() => {});

    if (!wasMastered) {
      playFanfare();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1800);
    }

    // Auto-advance to the next un-mastered surah after a short beat.
    setTimeout(() => {
      const currentIdx = SURAHS.findIndex((s) => s.number === active.number);
      for (let i = currentIdx + 1; i < SURAHS.length; i++) {
        if (!mastered.has(masteryKey(SURAHS[i].number))) {
          setActive(SURAHS[i]);
          return;
        }
      }
      setActive(null);
    }, 700);
  }

  if (loading) {
    return (
      <div className="h-full bg-[#FFFDD0] flex items-center justify-center">
        <BookOpen className="text-[#0F766E] animate-pulse" size={48} />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#FFFDD0] p-3 sm:p-5 md:p-8">
      <div className="max-w-5xl mx-auto">
        <PageHeader
          backHref="/child/learn/islamic"
          title="سورتیں یاد کریں"
          subtitle={`${masteredCount}/${total} · ${progress}%${progress === 100 ? " · مکمل" : ""}`}
          rightSlot={<ComboMeter color={active?.color ?? "#0F766E"} />}
        />

        {/* Progress bar */}
        <div className="mt-4 mb-6 h-2 rounded-full bg-[#F4ECDA] overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(90deg, #FFD93D 0%, #FF9F66 50%, #0F766E 100%)",
            }}
          />
        </div>

        {/* Surah gallery — 1 column on phone, 2 on tablet, 2 on desktop
            (tiles are content-rich so we don't want them too small). */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pb-6">
          {SURAHS.map((s) => {
            const isMastered = mastered.has(masteryKey(s.number));
            return (
              <button
                key={s.number}
                onClick={() => openSurah(s)}
                className={`relative overflow-hidden text-left rounded-2xl shadow-sm transition-all hover:-translate-y-1 active:scale-95 ${
                  isMastered
                    ? "border-2 border-green-400"
                    : "border-2 border-transparent"
                }`}
                style={{
                  background: `linear-gradient(135deg, ${s.color}10 0%, ${s.color}05 100%)`,
                }}
              >
                {/* Coloured top strip */}
                <div
                  className="h-1.5"
                  style={{ background: s.color }}
                  aria-hidden
                />

                {isMastered && (
                  <div
                    className="absolute top-2 right-2 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center shadow-sm z-10"
                    aria-label="Memorised"
                  >
                    <Check size={16} className="text-white" />
                  </div>
                )}

                <div className="p-4 sm:p-5">
                  {/* Surah number badge */}
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-2"
                    style={{ background: `${s.color}20`, color: s.color }}
                  >
                    <Sparkles size={9} />
                    <span>Surah #{s.number}</span>
                    <span>·</span>
                    <span>{s.revealed}</span>
                    <span>·</span>
                    <span>{s.ayahCount} ayahs</span>
                  </div>

                  {/* Arabic name */}
                  <div
                    className="font-arabic font-bold mb-1"
                    style={{
                      color: s.color,
                      fontSize: "clamp(1.6rem, 4vw, 2rem)",
                      lineHeight: 1.5,
                      display: "inline-block",
                      paddingTop: "0.3rem",
                      paddingBottom: "0.1rem",
                      overflow: "visible",
                    }}
                  >
                    {s.nameArabic}
                  </div>

                  {/* English name + meaning */}
                  <div className="text-base font-black text-[#3D3548]">
                    {s.nameEnglish}
                  </div>
                  <div className="text-xs font-bold text-[#707070] mb-2">
                    ({s.nameMeaning})
                  </div>

                  {/* Why important — short hook */}
                  <p className="text-[11px] sm:text-xs text-[#4D455D] leading-relaxed pr-8">
                    {s.whyImportant}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <SurahDetailModal
        surah={active}
        mastered={active ? mastered.has(masteryKey(active.number)) : false}
        onClose={() => setActive(null)}
        onLearnt={markLearnt}
      />

      <ConfettiBurst trigger={showConfetti} />
    </div>
  );
}

/* ─── Surah detail modal — ayah-by-ayah display ───────────────── */

function SurahDetailModal({
  surah,
  mastered,
  onClose,
  onLearnt,
}: {
  surah: Surah | null;
  mastered: boolean;
  onClose: () => void;
  onLearnt: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Track if the kid just marked it learnt (prevents the "Already
  // memorised — Next surah" flash during auto-advance window).
  const [justLearnt, setJustLearnt] = useState(false);
  useEffect(() => {
    setJustLearnt(false);
  }, [surah?.number]);

  // Body scroll lock while modal is open.
  useEffect(() => {
    if (!surah) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [surah]);

  function handleLearnt() {
    if (!mastered) setJustLearnt(true);
    onLearnt();
  }

  if (!surah || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Surah ${surah.nameEnglish}`}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.78)",
        zIndex: 9000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      {/* Three-layer structure:
            • Positioning shell (no visual style) — owns the absolute
              X-button position so the button can sit OUTSIDE the
              rounded frame at the corner (sticker style, matching every
              other modal in the app).
            • Visible modal frame — rounded-3xl + overflow-hidden + flex
              column. Clips the scrollbar to the rounded shape.
            • Scrolling inner — flex-1 + overflow-y-auto. Owns the scroll. */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl"
      >
        {/* Sticker-style close button — sits at the top-right corner
            half outside the modal, matching the Kalimas / Duas / Wudu
            / Salah / Namaz-Recitations done-modal pattern. */}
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
          className="rounded-3xl bg-white overflow-hidden flex flex-col max-h-[90vh]"
          style={{
            boxShadow:
              "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          {/* Coloured top strip — flex-shrink-0 so it stays pinned at the
              top of the modal frame and the scrolling content slides
              beneath it. */}
          <div
            className="h-2 sm:h-3 w-full flex-shrink-0"
            style={{ background: surah.color }}
            aria-hidden
          />

          <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {/* Header — surah number + meta */}
          <div className="text-center mb-4">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-2"
              style={{ background: `${surah.color}15`, color: surah.color }}
            >
                            <span>
                Surah {surah.number} · {surah.revealed} · {surah.ayahCount} ayahs
              </span>
            </div>

            {/* Arabic name — big */}
            <div
              className="font-arabic font-bold mb-2"
              style={{
                color: surah.color,
                fontSize: "clamp(2rem, 6vh, 3rem)",
                lineHeight: 1.5,
                display: "inline-block",
                paddingTop: "0.5rem",
                paddingBottom: "0.25rem",
                overflow: "visible",
              }}
            >
              {surah.nameArabic}
            </div>
            <div className="text-base sm:text-lg font-black text-[#3D3548]">
              {surah.nameEnglish}{" "}
              <span className="text-sm font-bold text-[#707070]">
                ({surah.nameMeaning})
              </span>
            </div>

            {mastered && (
              <div className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mt-2">
                <Check size={10} /> Memorised
              </div>
            )}
          </div>

          {/* Ayah-by-ayah block. Each ayah shown with its number in a
              circular badge, then the full Arabic with end-of-ayah
              marker, then a small roman transliteration underneath. */}
          <div className="bg-[#FFFDD0] rounded-2xl p-4 sm:p-5 mb-4">
            <div className="flex flex-col gap-3">
              {surah.ayahs.map((a) => (
                <div key={a.number} className="flex gap-3 items-start">
                  {/* Ayah number badge */}
                  <div
                    className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black text-white shadow-sm mt-1"
                    style={{ background: surah.color }}
                  >
                    {a.number}
                  </div>
                  <div className="flex-1 min-w-0 text-right" dir="rtl">
                    <div
                      className="font-arabic font-bold text-[#3D3548]"
                      style={{
                        fontSize: "clamp(1.15rem, 3vh, 1.6rem)",
                        lineHeight: 2.1,
                      }}
                    >
                      {a.arabic}
                    </div>
                    <div
                      className="text-[11px] font-bold text-[#707070] italic mt-1"
                      dir="ltr"
                    >
                      {a.roman}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Urdu meaning — full surah translation */}
          <div className="text-right bg-[#F4ECDA]/50 rounded-2xl p-3 sm:p-4 mb-3">
            <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
              اردو ترجمہ
            </div>
            <div
              className="font-urdu text-sm sm:text-base text-[#3D3548]"
              style={{ lineHeight: 1.9, direction: "rtl" }}
            >
              {surah.urduMeaning}
            </div>
          </div>

          {/* English meaning */}
          <div className="text-left bg-[#F4ECDA]/30 rounded-2xl p-3 sm:p-4 mb-4">
            <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
              ENGLISH
            </div>
            <div className="text-sm sm:text-base font-bold text-[#3D3548] leading-relaxed">
              {surah.englishMeaning}
            </div>
          </div>

          {/* "Why this surah" callout */}
          <div
            className="rounded-xl p-3 mb-4 text-left flex items-start gap-2"
            style={{ background: `${surah.color}10` }}
          >
            <BookOpen
              size={14}
              className="flex-shrink-0 mt-0.5"
              style={{ color: surah.color }}
            />
            <p
              className="text-[11px] sm:text-xs leading-relaxed font-bold"
              style={{ color: surah.color }}
            >
              {surah.whyImportant}
            </p>
          </div>

          {/* CTA */}
          <button
            onClick={handleLearnt}
            disabled={justLearnt}
            className="w-full inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all"
            style={{
              background: justLearnt
                ? "#16A34A"
                : mastered
                  ? "#E96479"
                  : surah.color,
            }}
          >
            {justLearnt ? (
              <>
                <Check size={16} /> Memorised!
              </>
            ) : mastered ? (
              <>
                <ArrowRight size={16} /> Next surah
              </>
            ) : (
              <>
                <Check size={16} /> I memorised this surah!
              </>
            )}
          </button>
        </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
