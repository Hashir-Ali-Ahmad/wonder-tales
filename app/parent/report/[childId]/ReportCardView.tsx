"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Printer,
  Download,
  Sparkles,
  Star,
  Trophy,
  Flame,
  Shield,
  BookOpen,
  Hash,
  Languages,
  Activity,
  Award,
} from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import type { BadgeDefinition } from "@/lib/badges";

interface Props {
  kidName: string;
  avatar: string;
  monthLabel: string;
  issuedDate: string;
  xp: number;
  level: number;
  stars: number;
  streakCurrent: number;
  streakLongest: number;
  shields: number;
  englishMastered: number;
  urduMastered: number;
  numbersMastered: number;
  totalMastered: number;
  earnedBadges: BadgeDefinition[];
  totalBadges: number;
  topModules: Array<{ module: string; count: number }>;
}

// Pretty-print module slugs ("alphabets/english" → "English Alphabets").
function moduleLabel(slug: string): string {
  const map: Record<string, string> = {
    "alphabets/english": "English Alphabets",
    "alphabets/urdu": "Urdu Alphabets",
    numbers: "Magic Numbers",
    "colors-shapes": "Colors & Shapes",
    phonics: "Phonics",
    reading: "Reading Ladder",
    vocab: "Vocabulary",
    math: "Math Magic",
    science: "Science",
    pakistan: "Pakistan Studies",
    islamic: "Islamic Studies",
    "case-match": "Case Match",
    confusables: "Confusables",
    "trace-test": "Trace Practice",
    "free-draw": "Drawing Studio",
    stories: "AI Stories",
    quiz: "Quiz Champion",
    games: "Mini Games",
    books: "Books",
    cartoons: "Cartoons",
  };
  if (map[slug]) return map[slug];
  // Fall back to "title case the last segment of a slash-path".
  const last = slug.split("/").pop() || slug;
  return last
    .split(/[-_]/g)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Print-friendly A4 landscape parent report. Two visual states:
 *   • Screen — toolbar above the sheet for back / print / share.
 *   • Print  — body's other descendants hidden via the same
 *     visibility-trick used by the certificate page, so the kid
 *     portal's screen-safety chrome doesn't leak onto the printed
 *     output.
 */
export default function ReportCardView({
  kidName,
  avatar,
  monthLabel,
  issuedDate,
  xp,
  level,
  stars,
  streakCurrent,
  streakLongest,
  shields,
  englishMastered,
  urduMastered,
  numbersMastered,
  totalMastered,
  earnedBadges,
  totalBadges,
  topModules,
}: Props) {
  useEffect(() => {
    function onBefore() {
      document.body.classList.add("wt-report-printing");
    }
    function onAfter() {
      document.body.classList.remove("wt-report-printing");
    }
    window.addEventListener("beforeprint", onBefore);
    window.addEventListener("afterprint", onAfter);
    return () => {
      window.removeEventListener("beforeprint", onBefore);
      window.removeEventListener("afterprint", onAfter);
    };
  }, []);

  function onPrint() {
    window.print();
  }

  return (
    <div className="wt-report-screen min-h-[100dvh] bg-gradient-to-br from-[#FFFDD0] via-[#FFF8DC] to-[#FFEFB6] py-8 px-4 sm:py-12 sm:px-8 print:p-0 print:bg-white print:min-h-0">
      {/* === Toolbar (screen-only) === */}
      <div className="wt-report-toolbar max-w-[820px] mx-auto mb-6 flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/parent/dashboard"
          className="inline-flex items-center gap-2 bg-white/95 backdrop-blur border border-[#FFD93D] px-4 py-2.5 rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-95 text-[#3D3548] font-black text-sm"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-2 bg-gradient-to-br from-[#FFD93D] to-[#F5B800] hover:-translate-y-0.5 active:scale-95 text-[#3D3548] px-5 py-2.5 rounded-2xl font-black text-sm shadow-lg shadow-[#FFD93D]/40 transition-all"
            aria-label="Print or save as PDF"
          >
            <Printer size={16} /> Print
            <span className="hidden sm:inline opacity-70 font-bold">
              / Save as PDF
            </span>
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="hidden sm:inline-flex items-center gap-2 bg-[#3D3548] hover:bg-[#2A2433] text-white px-5 py-2.5 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95"
            aria-label="Download as PDF"
          >
            <Download size={16} /> Download PDF
          </button>
        </div>
      </div>

      {/* === Report sheet — A4 portrait (school-report style).
          On screen we DON'T enforce a strict aspect-ratio: when content
          exceeds 1:1.414 the browser silently grows the box past its
          ratio, but flex children inside still think the ratio is the
          target → they overflow each other. Instead we let the box
          grow vertically with its content. The strict 210×297mm A4
          page is enforced ONLY at print time, so the printed page
          stays exactly one A4 even if the on-screen card is taller. */}
      <article
        aria-label={`Monthly report for ${kidName}`}
        className="wt-report-sheet relative mx-auto bg-white text-[#3D3548] shadow-[0_30px_60px_-20px_rgba(45,39,64,0.35)] print:shadow-none"
        style={{
          width: "min(820px, 100%)",
          minHeight: "min(1160px, calc((min(820px, 100vw) - 0px) * 1.414))",
        }}
      >
        {/* Top accent ribbon — golden brand stripe */}
        <div
          aria-hidden
          className="absolute top-0 left-0 right-0 h-3"
          style={{
            background:
              "linear-gradient(90deg, #FFD93D 0%, #FF8F56 50%, #E96479 100%)",
          }}
        />
        {/* Inner double border */}
        <div
          aria-hidden
          className="absolute inset-4 sm:inset-5 rounded-2xl pointer-events-none"
          style={{
            border: "2px solid #FFD93D",
            boxShadow:
              "inset 0 0 0 4px #FFFFFF, inset 0 0 0 5px #3D3548",
          }}
        />
        {/* Faint owl watermark */}
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-end pointer-events-none opacity-[0.04] pr-12"
        >
          <WonderOwl size={420} mood="reading" />
        </div>

        {/* === Content — single-column portrait flow.
            No `h-full` here: content determines height, the article's
            min-height keeps the sheet looking like a page on screen.
            Sections all natural-sized — no flex-1 squishing. */}
        <div className="relative flex flex-col px-7 sm:px-10 py-6 sm:py-8 gap-4">
          {/* Header */}
          <header className="flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-[#FFD93D]/30 border-2 border-[#FFD93D] flex items-center justify-center text-3xl shadow-md shrink-0">
                {avatar}
              </div>
              <div className="min-w-0">
                <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.28em] text-[#E96479]">
                  Monthly Progress Report
                </p>
                <h1
                  className="font-black text-[#3D3548] tracking-tight leading-tight"
                  style={{
                    fontSize: "clamp(1.5rem, 4vw, 2.25rem)",
                    fontFamily: "var(--font-serif), Georgia, serif",
                  }}
                >
                  {kidName}
                </h1>
                <p
                  className="text-base text-[#7C3AED] font-black -mt-0.5"
                  style={{
                    fontFamily: "var(--font-nastaliq), serif",
                    lineHeight: 1.5,
                  }}
                  dir="rtl"
                  lang="ur"
                >
                  ماہانہ رپورٹ
                </p>
              </div>
            </div>
            <div className="text-right shrink-0 flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl border-2 border-[#FFD93D] bg-white shadow flex items-center justify-center">
                <Sparkles size={14} className="text-[#E96479]" />
              </span>
              <div>
                <p className="font-black tracking-tight text-sm leading-none">
                  WonderTales
                </p>
                <p className="text-[8px] font-black uppercase tracking-[0.25em] text-[#707070] mt-0.5">
                  {monthLabel}
                </p>
              </div>
            </div>
          </header>

          {/* === Top stats row === */}
          <section className="grid grid-cols-4 gap-2 sm:gap-3 shrink-0">
            <BigStat
              icon={<Trophy size={14} />}
              value={String(level)}
              label="Level"
              accent="#FFD93D"
              hint={`${xp} XP`}
            />
            <BigStat
              icon={<Star size={14} fill="#FFD93D" stroke="#F59E0B" />}
              value={String(stars)}
              label="Stars"
              accent="#E96479"
              hint="Shop balance"
            />
            <BigStat
              icon={<Flame size={14} />}
              value={String(streakCurrent)}
              label="Streak"
              accent="#F97316"
              hint={`Top: ${streakLongest}`}
            />
            <BigStat
              icon={<Award size={14} />}
              value={`${earnedBadges.length}/${totalBadges}`}
              label="Badges"
              accent="#7C3AED"
              hint="Milestones"
            />
          </section>

          {/* === Learning mastery === */}
          <section className="shrink-0">
            <SectionTitle icon={<Activity size={12} />}>
              Learning mastery
            </SectionTitle>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              <MasteryChip
                icon={<Languages size={14} />}
                label="English"
                sublabel="A–Z + a–z"
                value={englishMastered}
                total={52}
                accent="#E96479"
              />
              <MasteryChip
                icon={<BookOpen size={14} />}
                label="Urdu"
                sublabel="ا – ے"
                value={urduMastered}
                total={36}
                accent="#7C3AED"
              />
              <MasteryChip
                icon={<Hash size={14} />}
                label="Numbers"
                sublabel="0–9"
                value={numbersMastered}
                total={10}
                accent="#059669"
              />
            </div>
            <p className="mt-1.5 text-[10px] font-bold text-[#707070] leading-snug">
              Total mastered glyphs:{" "}
              <span className="text-[#3D3548] font-black">{totalMastered}</span>{" "}
              · A card counts when {kidName} traces it ≥3 times with a 2-star score.
            </p>
          </section>

          {/* === Most-visited modules === */}
          {topModules.length > 0 && (
            <section className="shrink-0">
              <SectionTitle icon={<Sparkles size={12} />}>
                Most-visited modules this month
              </SectionTitle>
              <ul className="mt-1.5 space-y-1.5">
                {topModules.map((m, i) => {
                  const max = topModules[0]?.count || 1;
                  const pct = Math.round((m.count / max) * 100);
                  return (
                    <li key={m.module} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#FFD93D] text-[#3D3548] font-black text-[10px] inline-flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-black text-xs text-[#3D3548] truncate">
                            {moduleLabel(m.module)}
                          </span>
                          <span className="text-[10px] font-black text-[#707070] tabular-nums shrink-0">
                            {m.count}{" "}
                            {m.count === 1 ? "activity" : "activities"}
                          </span>
                        </div>
                        <div className="mt-0.5 h-1.5 rounded-full bg-[#FFFDD0] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              background:
                                "linear-gradient(90deg, #FFD93D 0%, #FF8F56 100%)",
                            }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* === Badges + Observations side-by-side === */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 shrink-0">
            <div>
              <SectionTitle icon={<Award size={12} />}>
                Badges earned
              </SectionTitle>
              {earnedBadges.length === 0 ? (
                <p className="mt-1.5 text-[10px] font-bold text-[#707070] bg-[#FFFDD0]/60 border border-[#FFD93D]/40 rounded-xl p-2.5 leading-relaxed">
                  No badges yet — encourage {kidName} to try the daily
                  challenge or complete a quiz to unlock their first one!
                </p>
              ) : (
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {earnedBadges.slice(0, 6).map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 border bg-white"
                      style={{ borderColor: "#FFD93D55" }}
                    >
                      <span className="text-base shrink-0" aria-hidden>
                        {b.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="font-black text-[10px] text-[#3D3548] leading-tight truncate">
                          {b.name}
                        </p>
                        <p className="text-[9px] font-bold text-[#707070] leading-tight truncate">
                          {b.description}
                        </p>
                      </div>
                    </div>
                  ))}
                  {earnedBadges.length > 6 && (
                    <div className="col-span-2 text-center text-[9px] font-bold text-[#707070]">
                      +{earnedBadges.length - 6} more on the badges page
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <SectionTitle icon={<Sparkles size={12} />}>
                Parent observations
              </SectionTitle>
              <ul className="mt-1.5 space-y-1.5 text-[10px] font-bold text-[#3D3548] leading-relaxed">
                <ObservationLine
                  ok={streakCurrent >= 3}
                  okText={`Daily-presence streak of ${streakCurrent} days — keep encouraging short, consistent visits.`}
                  notOkText="Streak hasn't started yet. A 5-minute daily visit unlocks the biggest gains."
                />
                <ObservationLine
                  ok={englishMastered + urduMastered >= 5}
                  okText={`${englishMastered + urduMastered} alphabet letters mastered across both scripts.`}
                  notOkText="Alphabets are the strongest entry point — try the Alphabets module together."
                />
                <ObservationLine
                  ok={earnedBadges.length >= 2}
                  okText={`${earnedBadges.length} achievement badges unlocked — every badge is a milestone worth celebrating.`}
                  notOkText="No badges yet. Quizzes and stories trigger the fastest first badges."
                />
              </ul>
            </div>
          </section>

          {/* Footer */}
          <footer className="pt-3 border-t border-[#3D3548]/15 grid grid-cols-2 gap-4 items-end shrink-0">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#3D3548]">
                Wonder the Owl
              </p>
              <p className="text-[9px] font-bold text-[#707070]">
                WonderTales · Made with care in Pakistan
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#3D3548]">
                Report issued
              </p>
              <p className="font-black text-sm text-[#3D3548] tabular-nums">
                {issuedDate}
              </p>
            </div>
          </footer>
        </div>
      </article>

      {/* Helper note below the sheet */}
      <p className="max-w-[1000px] mx-auto mt-5 text-center text-xs sm:text-sm font-bold text-[#707070] print:hidden">
        🖨️ Use <span className="font-black text-[#3D3548]">Print → Save as PDF</span> to email
        this to family or stick it on the fridge.
      </p>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 210mm !important;
            height: 297mm !important;
            overflow: hidden !important;
          }
          body * {
            visibility: hidden !important;
          }
          .wt-report-sheet,
          .wt-report-sheet * {
            visibility: visible !important;
          }
          .wt-report-sheet {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 210mm !important;
            height: 297mm !important;
            aspect-ratio: auto !important;
            box-shadow: none !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.22em] text-[#E96479]">
      {icon}
      {children}
    </p>
  );
}

function BigStat({
  icon,
  value,
  label,
  accent,
  hint,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  accent: string;
  hint?: string;
}) {
  return (
    <div
      className="rounded-xl p-2.5 bg-white border-2 shadow-sm"
      style={{ borderColor: accent }}
    >
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-lg mb-1.5 text-white"
        style={{ background: accent }}
      >
        {icon}
      </span>
      <div
        className="font-black leading-none tabular-nums"
        style={{ fontSize: "clamp(1.1rem, 2.6vw, 1.6rem)", color: accent }}
      >
        {value}
      </div>
      <p className="mt-1 text-[10px] font-black text-[#3D3548] leading-tight">
        {label}
      </p>
      {hint && (
        <p className="text-[9px] font-bold text-[#707070] leading-tight mt-0.5 truncate">
          {hint}
        </p>
      )}
    </div>
  );
}

function MasteryChip({
  icon,
  label,
  sublabel,
  value,
  total,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  value: number;
  total: number;
  accent: string;
}) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div
      className="rounded-xl p-2.5 sm:p-3 bg-white border shadow-sm"
      style={{ borderColor: `${accent}55` }}
    >
      <div className="flex items-center gap-1.5">
        <span
          className="inline-flex items-center justify-center w-6 h-6 rounded-lg text-white"
          style={{ background: accent }}
        >
          {icon}
        </span>
        <p
          className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest"
          style={{ color: accent }}
        >
          {label}
        </p>
      </div>
      <p className="mt-1.5 font-black text-lg sm:text-xl text-[#3D3548] tabular-nums">
        {value}
        <span className="text-xs font-bold text-[#707070]">/{total}</span>
      </p>
      <p className="text-[9px] font-bold text-[#707070] leading-tight">
        {sublabel}
      </p>
      <div className="mt-1.5 h-1.5 rounded-full bg-[#FFFDD0] overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: accent }}
        />
      </div>
    </div>
  );
}

function ObservationLine({
  ok,
  okText,
  notOkText,
}: {
  ok: boolean;
  okText: string;
  notOkText: string;
}) {
  return (
    <li className="flex items-start gap-2">
      <span
        className={`shrink-0 w-4 h-4 rounded-full inline-flex items-center justify-center font-black text-[10px] mt-0.5 ${
          ok ? "bg-emerald-500 text-white" : "bg-amber-400 text-[#3D3548]"
        }`}
      >
        {ok ? "✓" : "!"}
      </span>
      <span>{ok ? okText : notOkText}</span>
    </li>
  );
}
