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
  Library,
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
  FOUNDATION_CARDS,
  CATEGORY_LABELS,
  masteryKey,
  type FoundationCard,
} from "@/lib/learn/islamic/foundations";

/**
 * Foundations — 13-card bundle: 4 Angels + 4 Heavenly Books + 5 Daily
 * Prayers (with full Hanafi rakat breakdowns). Same flashcard pattern
 * as Akhlaq & Adab / Iman & Arkan but with a custom Rakat-Table block
 * that only renders for the prayer cards.
 */
// Renamed from default export → named FoundationsInteractive. The
// route-level default export lives in the server-component
// page.tsx which gates on entitlements before rendering this.
export default function FoundationsInteractive() {
  const [idx, setIdx] = useState(0);
  const [learnt, setLearnt] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [done, setDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { recordCorrect } = useJuice();

  const card = FOUNDATION_CARDS[idx];

  function go(delta: number) {
    const next = idx + delta;
    if (next < 0 || next >= FOUNDATION_CARDS.length) return;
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
      body: JSON.stringify({
        glyph: masteryKey(card.number),
        stars: 3,
        score: 100,
      }),
    }).catch(() => {});

    if (next.size === FOUNDATION_CARDS.length) {
      finish();
    } else if (idx < FOUNDATION_CARDS.length - 1) {
      setTimeout(() => go(1), 500);
    }
  }

  function finish() {
    playFanfare();
    setShowConfetti(true);
    setDone(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  const isLast = idx === FOUNDATION_CARDS.length - 1;
  const isFirst = idx === 0;
  const isLearnt = learnt.has(card.number);

  const categoryLabel = CATEGORY_LABELS[card.category];
  const sectionLabel =
    card.category === "angel"
      ? `Angel ${card.indexInCategory} of 4`
      : card.category === "book"
        ? `Book ${card.indexInCategory} of 4`
        : `Prayer ${card.indexInCategory} of 5`;

  return (
    <div className="h-full overflow-hidden bg-[#FFFDD0] p-3 sm:p-5 md:p-8 flex flex-col">
      <div className="max-w-3xl mx-auto w-full flex flex-col flex-1 min-h-0">
        <div className="flex-shrink-0">
          <PageHeader
            backHref="/child/learn/islamic"
            title="بنیادی معلومات"
            subtitle={`${idx + 1} / ${FOUNDATION_CARDS.length} · ${learnt.size} ✓`}
            rightSlot={<ComboMeter color={card.color} />}
          />

          {/* Progress dots — visually grouped 4 + 4 + 5 */}
          <div className="mt-3 flex justify-center items-center gap-1.5 flex-wrap">
            {FOUNDATION_CARDS.map((c, i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background:
                    i === idx
                      ? c.color
                      : learnt.has(c.number)
                        ? c.color
                        : "rgba(0, 0, 0, 0.12)",
                  opacity: i === idx ? 1 : learnt.has(c.number) ? 0.5 : 1,
                  transform: i === idx ? "scale(1.5)" : "scale(1)",
                }}
                aria-hidden
              />
            ))}
          </div>
        </div>

        {/* Card — scroll moved INSIDE the card so the scrollbar
            renders inside the rounded frame instead of in the empty
            space between the card edge and the wrapper. Previously the
            outer `flex-1 overflow-y-auto` put the scrollbar at the
            wrapper's right edge (max-w-3xl = 768px), which was ~96px
            away from the card edge (max-w-xl = 576px). Now the card
            itself is `max-h-full + overflow-hidden + flex-col`, with
            the scroll on the inner content div — the rounded-3xl
            clips the scrollbar visually inside the card. */}
        <div className="flex-1 min-h-0 overflow-hidden py-2 flex items-center justify-center">
          <div
            key={card.number}
            className="w-full max-w-xl max-h-full rounded-3xl bg-white shadow-xl overflow-hidden flex flex-col"
            style={{
              animation: `${direction === "forward" ? "card-slide-in-r" : "card-slide-in-l"} 280ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <div
              className="h-2 sm:h-3 w-full flex-shrink-0"
              style={{ background: card.color }}
              aria-hidden
            />

            <div
              className="flex-1 overflow-y-auto p-5 sm:p-7 text-center themed-scrollbar"
              style={
                {
                  // Standard W3C scrollbar-color (Firefox + Chrome 121+) —
                  // inline so it beats any external !important rule.
                  scrollbarColor: `${card.color} transparent`,
                  // CSS variable for the ::-webkit-scrollbar-thumb fallback
                  // (older Chrome) — picked up by `.themed-scrollbar` rules.
                  ["--scrollbar-thumb"]: card.color,
                } as React.CSSProperties
              }
            >
                {/* Chip row */}
                <div className="flex items-center justify-center gap-2 flex-wrap mb-3">
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest"
                    style={{ background: `${card.color}15`, color: card.color }}
                  >
                                        <span>{sectionLabel}</span>
                  </div>
                  <div
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-[#FFFDD0] text-[#3D3548] border"
                    style={{ borderColor: `${card.color}40` }}
                  >
                    <span>{categoryLabel.english}</span>
                  </div>
                </div>

                {/* Urdu title — text-only Islamic content, no
                    decorative emoji. */}
                <h2
                  className="font-urdu font-black mb-1"
                  style={{
                    color: card.color,
                    fontSize: "clamp(1.75rem, 6vh, 2.5rem)",
                    lineHeight: 1.7,
                    display: "inline-block",
                  }}
                >
                  {card.titleUrdu}
                </h2>

                {/* English title + subtitle */}
                <div className="text-base sm:text-lg font-black text-[#3D3548]">
                  {card.titleEnglish}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#707070] mb-3">
                  {card.subtitleEnglish}
                </div>

                {/* Prayer-specific: time window pill */}
                {card.category === "prayer" && card.timeWindowEnglish && (
                  <div
                    className="inline-flex flex-col gap-0.5 text-center px-3 py-2 rounded-xl mb-3"
                    style={{ background: `${card.color}08` }}
                  >
                    <div className="text-[10px] font-black tracking-widest uppercase text-[#707070]">
                      Time
                    </div>
                    <div
                      className="font-urdu text-sm text-[#3D3548]"
                      style={{ lineHeight: 1.8, direction: "rtl" }}
                    >
                      {card.timeWindowUrdu}
                    </div>
                    <div className="text-xs font-bold text-[#3D3548]">
                      {card.timeWindowEnglish}
                    </div>
                  </div>
                )}

                {/* Prayer-specific: Rakat breakdown table */}
                {card.category === "prayer" && card.rakats && (
                  <RakatTable rakats={card.rakats} color={card.color} />
                )}

                {/* Urdu detail */}
                <div className="text-right bg-[#FFFDD0] rounded-2xl p-3 sm:p-4 mb-2 mt-3">
                  <div className="font-urdu text-[10px] font-black tracking-wide text-[#0F766E] mb-1 text-right">
                    تفصیل
                  </div>
                  <div
                    className="font-urdu text-base text-[#3D3548]"
                    style={{ lineHeight: 1.9, direction: "rtl" }}
                  >
                    {card.detailUrdu}
                  </div>
                </div>

                {/* English detail */}
                <div className="text-left bg-[#F4ECDA]/40 rounded-2xl p-3 sm:p-4 mb-3">
                  <div className="text-[10px] font-black tracking-wide text-[#707070] mb-1">
                    ENGLISH
                  </div>
                  <div className="text-sm text-[#3D3548] leading-relaxed">
                    {card.detailEnglish}
                  </div>
                </div>

                {/* Source citation */}
                <div
                  className="inline-flex items-start gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold mb-4 max-w-full"
                  style={{
                    background: `${card.color}10`,
                    color: card.color,
                    textAlign: "left",
                  }}
                >
                                    <span className="text-left leading-snug">{card.source}</span>
                </div>

                <button
                  onClick={markLearnt}
                  disabled={isLearnt}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-black text-sm sm:text-base shadow-md active:scale-95 transition-all ${
                    isLearnt
                      ? "bg-green-100 text-green-800 cursor-not-allowed"
                      : "text-white hover:opacity-90"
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
            style={{ background: card.color }}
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

/* ─── Rakat breakdown table (prayer cards only) ───────────────── */

function RakatTable({
  rakats,
  color,
}: {
  rakats: NonNullable<FoundationCard["rakats"]>;
  color: string;
}) {
  // Build segments in standard Hanafi recitation order:
  //   1. Sunnah Ghair Muakkadah (before Fard)
  //   2. Sunnah Muakkadah (before Fard)
  //   3. Fard
  //   4. Sunnah Muakkadah (after Fard)
  //   5. Nafl (Mustahab — after Sunnah Muakkadah, before Witr)
  //   6. Witr (Wajib — Isha only)
  //   7. Nafl-after-Witr (Isha only)
  // Empty segments are skipped so each prayer card only shows the
  // segments that apply to it (Fajr = 2 pills, Isha = up to 6).
  type Segment = {
    urdu: string;
    english: string;
    count: number;
    /** "must" = emphasized (sunnah muakkadah / fard / witr) — kid
     *  should always pray these. "optional" = recommended but not
     *  emphasized (sunnah ghair muakkadah / nafl). Visual tone
     *  differs slightly so the kid sees what's required vs extra. */
    emphasis: "must" | "optional";
  };
  const segments: Segment[] = [];
  if (rakats.sunnahGhairBefore) {
    segments.push({
      urdu: "سنّت غیر مؤکّدہ",
      english: "Sunnah (Ghair)",
      count: rakats.sunnahGhairBefore,
      emphasis: "optional",
    });
  }
  if (rakats.sunnahBefore) {
    segments.push({
      urdu: "سنّت مؤکّدہ",
      english: "Sunnah",
      count: rakats.sunnahBefore,
      emphasis: "must",
    });
  }
  segments.push({
    urdu: "فرض",
    english: "Fard",
    count: rakats.fard,
    emphasis: "must",
  });
  if (rakats.sunnahAfter) {
    segments.push({
      urdu: "سنّت مؤکّدہ",
      english: "Sunnah",
      count: rakats.sunnahAfter,
      emphasis: "must",
    });
  }
  if (rakats.nafl) {
    segments.push({
      urdu: "نفل",
      english: "Nafl",
      count: rakats.nafl,
      emphasis: "optional",
    });
  }
  if (rakats.witr) {
    segments.push({
      urdu: "وتر (واجب)",
      english: "Witr",
      count: rakats.witr,
      emphasis: "must",
    });
  }
  if (rakats.naflAfterWitr) {
    segments.push({
      urdu: "نفل",
      english: "Nafl",
      count: rakats.naflAfterWitr,
      emphasis: "optional",
    });
  }

  return (
    <div
      className="rounded-2xl p-3 mb-3"
      style={{
        background: `linear-gradient(135deg, ${color}10 0%, ${color}05 100%)`,
        border: `1.5px solid ${color}30`,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <div
          className="font-urdu text-xs font-black"
          style={{ color, lineHeight: 1.6, display: "inline-block" }}
        >
          رکعات کی تفصیل
        </div>
        <div
          className="text-[10px] font-black uppercase tracking-widest"
          style={{ color }}
        >
          Rakats Breakdown
        </div>
      </div>

      <div className="flex items-stretch justify-center gap-1.5 sm:gap-2 flex-wrap">
        {segments.map((seg, i) => (
          <div
            key={i}
            className="flex flex-col items-center rounded-xl px-2 sm:px-3 py-2 shadow-sm min-w-[58px]"
            style={{
              background: seg.emphasis === "must" ? "white" : "rgba(255,255,255,0.55)",
              // Dashed border for optional segments so they're
              // visually distinct from the emphasized ones.
              border:
                seg.emphasis === "must"
                  ? "1.5px solid transparent"
                  : `1.5px dashed ${color}50`,
            }}
            aria-label={`${seg.count} ${seg.english} (${seg.emphasis === "must" ? "emphasized" : "recommended"})`}
          >
            <div
              className="font-black leading-none"
              style={{ color, fontSize: "clamp(1.4rem, 4vh, 1.9rem)" }}
            >
              {seg.count}
            </div>
            <div className="text-[9px] font-black uppercase tracking-wide text-[#707070] mt-1">
              {seg.english}
            </div>
            <div
              className="font-urdu text-[10px] text-[#707070] text-center"
              style={{ lineHeight: 1.5 }}
            >
              {seg.urdu}
            </div>
          </div>
        ))}
      </div>

      {/* Two totals — what's emphasized (must-pray) vs the full
          Hanafi count including Nafl + Sunnah Ghair Muakkadah. Pakistani
          kids memorise the emphasized count; the full count is what
          they'll see in printed Madrasa tables. */}
      <div className="mt-3 flex items-center justify-center gap-3 text-[11px] font-black flex-wrap">
        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
          style={{ background: `${color}20`, color }}
        >
          <span>Must-pray:</span>
          <span>{rakats.totalEmphasized}</span>
        </div>
        {rakats.totalFull !== rakats.totalEmphasized && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFFDD0] text-[#707070]">
            <span>Full:</span>
            <span>{rakats.totalFull}</span>
          </div>
        )}
      </div>
      <div
        className="mt-1 text-center text-[10px] font-bold opacity-70"
        style={{ color }}
      >
        Solid = emphasized · Dashed = recommended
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
              You learnt all 4 famous Angels, 4 Heavenly Books, and the
              rakats of all 5 daily prayers! Try saying them off the top
              of your head — you've got the foundations now.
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
