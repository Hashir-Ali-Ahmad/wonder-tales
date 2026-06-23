"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Download, Sparkles, Star, Trophy } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import type { BadgeDefinition } from "@/lib/badges";

interface Props {
  badge: BadgeDefinition;
  kidName: string;
  xp: number;
  level: number;
  issuedDate: string;
  certIndex: number;
  totalCerts: number;
}

/**
 * Print-optimised certificate. Two visual states:
 *   • On screen — wrapped in a slate frame with action toolbar (back,
 *     print, share) so the kid can preview before printing.
 *   • In print — only the certificate sheet renders (`@media print`
 *     hides the toolbar). A4 portrait, gold ornamental border,
 *     bilingual heading, the kid's name in calligraphy-style display
 *     type, badge crest, signature line "Wonder the Owl".
 */
export default function CertificateView({
  badge,
  kidName,
  xp,
  level,
  issuedDate,
  certIndex,
  totalCerts,
}: Props) {
  // Smoothly fade the toolbar away during the print preview so it
  // never flashes on the printed page (belt + braces with @media print).
  useEffect(() => {
    function onBefore() {
      document.body.classList.add("wt-certificate-printing");
    }
    function onAfter() {
      document.body.classList.remove("wt-certificate-printing");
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
    <div className="wt-certificate-screen min-h-[100dvh] bg-gradient-to-br from-[#FFFDD0] via-[#FFF8DC] to-[#FFEFB6] py-8 px-4 sm:py-12 sm:px-8 print:p-0 print:bg-white print:min-h-0">
      {/* === Toolbar (screen-only) === */}
      <div className="wt-cert-toolbar max-w-[840px] mx-auto mb-6 flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/child/achievements"
          className="inline-flex items-center gap-2 bg-white/95 backdrop-blur border border-[#FFD93D] px-4 py-2.5 rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-95 text-[#3D3548] font-black text-sm"
        >
          <ArrowLeft size={16} /> Back to badges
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

      {/* === Certificate sheet ===
          A4 landscape (1.414:1) instead of portrait — denser, no huge
          empty distributed whitespace, and matches the conventional
          award-certificate orientation. */}
      <article
        aria-label={`Certificate of Achievement for ${badge.name}`}
        className="wt-cert-sheet relative mx-auto bg-white text-[#3D3548] shadow-[0_30px_60px_-20px_rgba(45,39,64,0.35)] print:shadow-none overflow-hidden"
        style={{
          width: "min(960px, 100%)",
          aspectRatio: "1.414 / 1",
        }}
      >
        {/* Ornamental outer border — double frame in gold + slate */}
        <div
          aria-hidden
          className="absolute inset-3 sm:inset-4 rounded-2xl pointer-events-none"
          style={{
            border: "3px solid #FFD93D",
            boxShadow:
              "inset 0 0 0 6px #FFFFFF, inset 0 0 0 7px #3D3548, inset 0 0 0 10px #FFFFFF, inset 0 0 0 11px #FFD93D",
          }}
        />

        {/* Four corner ornaments — Pakistani crescent + star + sparkles */}
        <CornerOrnament position="tl" />
        <CornerOrnament position="tr" />
        <CornerOrnament position="bl" />
        <CornerOrnament position="br" />

        {/* Watermark — giant faint owl in the center */}
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]"
        >
          <WonderOwl size={420} mood="celebrating" />
        </div>

        {/* === Content — landscape grid layout === */}
        <div className="relative h-full flex flex-col text-center px-10 sm:px-16 py-6 sm:py-8">
          {/* Header — logo strip + bilingual title */}
          <header className="w-full shrink-0">
            <div className="flex items-center justify-center gap-2.5">
              <span className="w-9 h-9 rounded-2xl border-2 border-[#FFD93D] bg-white shadow flex items-center justify-center">
                <Sparkles size={16} className="text-[#E96479]" />
              </span>
              <div className="text-left">
                <p className="font-black tracking-tight text-base leading-none">
                  WonderTales
                </p>
                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#707070] mt-0.5">
                  Made in Pakistan
                </p>
              </div>
            </div>

            <p className="mt-3 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.4em] text-[#E96479]">
              ★ ★ ★ Certificate of Achievement ★ ★ ★
            </p>
            <p
              className="mt-1.5 text-base sm:text-lg text-[#7C3AED]"
              style={{
                fontFamily: "var(--font-nastaliq), serif",
                lineHeight: 1.7,
                paddingTop: "0.1em",
                paddingBottom: "0.25em",
              }}
              dir="rtl"
              lang="ur"
            >
              سند کامیابی
            </p>
          </header>

          {/* Body — flex-1 absorbs slack; tight stack inside so no big
              empty gaps appear when there's room to spare. */}
          <div className="flex-1 flex flex-col items-center justify-center w-full py-3">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-[#707070]">
              This certifies that
            </p>

            {/* Kid name */}
            <h1
              className="mt-2 sm:mt-3 font-black text-[#3D3548] tracking-tight"
              style={{
                fontSize: "clamp(2rem, 4.5vw, 3.25rem)",
                fontFamily: "var(--font-serif), Georgia, serif",
                lineHeight: 1.1,
                paddingBottom: "0.05em",
                wordBreak: "break-word",
                maxWidth: "100%",
              }}
            >
              {kidName}
            </h1>
            <div className="mt-2 w-28 sm:w-40 h-px bg-gradient-to-r from-transparent via-[#FFD93D] to-transparent" />

            <p className="mt-3 text-[12px] sm:text-sm font-bold text-[#3D3548] max-w-xl leading-relaxed">
              has shown wonderful curiosity and effort and has officially
              earned the
            </p>

            {/* Badge crest + stats in one tight row to use landscape width */}
            <div className="mt-3 flex items-center gap-5 sm:gap-7 flex-wrap justify-center">
              <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-br from-[#FFD93D]/25 via-white to-[#E96479]/20 border-2 border-[#FFD93D] shadow-md">
                <span className="text-2xl sm:text-3xl drop-shadow-sm" aria-hidden>
                  {badge.emoji}
                </span>
                <div className="text-left">
                  <p className="font-black text-sm sm:text-base leading-tight">
                    {badge.name}
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-bold text-[#707070] leading-tight">
                    {badge.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <StatChip
                  icon={<Trophy size={12} />}
                  value={`Lvl ${level}`}
                  label="Level"
                  accent="#FFD93D"
                />
                <StatChip
                  icon={<Star size={12} />}
                  value={String(xp)}
                  label="XP earned"
                  accent="#E96479"
                />
                <StatChip
                  icon={<Sparkles size={12} />}
                  value={`№ ${certIndex}/${totalCerts}`}
                  label="Cert"
                  accent="#7C3AED"
                />
              </div>
            </div>
          </div>

          {/* Signature row */}
          <footer className="w-full grid grid-cols-2 gap-8 sm:gap-12 items-end shrink-0">
            <div className="text-center">
              <div className="h-9 flex items-end justify-center">
                <span
                  className="text-[#E96479]"
                  style={{
                    fontFamily: "var(--font-serif), Georgia, serif",
                    fontSize: "clamp(1.25rem, 2vw, 1.6rem)",
                    fontStyle: "italic",
                    transform: "rotate(-4deg)",
                    display: "inline-block",
                  }}
                >
                  Wonder
                </span>
              </div>
              <div className="border-t border-[#3D3548]/30 mt-1 pt-1">
                <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-[#3D3548]">
                  Wonder the Owl
                </p>
                <p className="text-[8px] sm:text-[9px] font-bold text-[#707070]">
                  Chief Story Officer
                </p>
              </div>
            </div>

            <div className="text-center">
              <div className="h-9 flex items-end justify-center">
                <p className="font-black text-sm sm:text-base text-[#3D3548] tabular-nums">
                  {issuedDate}
                </p>
              </div>
              <div className="border-t border-[#3D3548]/30 mt-1 pt-1">
                <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-[#3D3548]">
                  Date issued
                </p>
                <p className="text-[8px] sm:text-[9px] font-bold text-[#707070]">
                  Karachi · Lahore · Islamabad
                </p>
              </div>
            </div>
          </footer>
        </div>
      </article>

      {/* === Print + screen polish CSS ===
          The kid portal layout wraps every /child route in screen-safety
          chrome (FinishBar, DashboardMenu, BedtimeLock, OfflineBanner,
          etc). For print we hide EVERY descendant of <body> via
          visibility:hidden, then turn visibility back on for the cert
          sheet + descendants only. That's the only reliable way to
          strip layout chrome without restructuring the route tree. */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            overflow: hidden !important;
          }
          /* Hide everything by default … */
          body * {
            visibility: hidden !important;
          }
          /* … then re-show only the cert sheet + its descendants. */
          .wt-cert-sheet,
          .wt-cert-sheet * {
            visibility: visible !important;
          }
          /* Force the cert to fill exactly one A4 landscape page,
             ignoring any screen-sized constraints. Position fixed
             pulls it out of the normal flow so layout chrome above
             it can't push it down. */
          .wt-cert-sheet {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            max-height: none !important;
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

function StatChip({
  icon,
  value,
  label,
  accent,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  accent: string;
}) {
  return (
    <div
      className="rounded-xl px-2.5 py-2 border bg-white/70"
      style={{ borderColor: `${accent}55` }}
    >
      <div
        className="flex items-center justify-center gap-1.5 font-black text-sm sm:text-base"
        style={{ color: accent }}
      >
        {icon}
        <span className="tabular-nums">{value}</span>
      </div>
      <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#707070] mt-0.5">
        {label}
      </p>
    </div>
  );
}

/**
 * Decorative corner flourish — combines a small radial gold gleam, a
 * Pakistani crescent + star (for cultural identity), and a sparkle.
 * Positioned at one of the four certificate corners.
 */
function CornerOrnament({
  position,
}: {
  position: "tl" | "tr" | "bl" | "br";
}) {
  const pos: Record<typeof position, string> = {
    tl: "top-6 left-6 sm:top-8 sm:left-8",
    tr: "top-6 right-6 sm:top-8 sm:right-8",
    bl: "bottom-6 left-6 sm:bottom-8 sm:left-8",
    br: "bottom-6 right-6 sm:bottom-8 sm:right-8",
  };
  return (
    <div
      aria-hidden
      className={`absolute ${pos[position]} w-12 h-12 sm:w-16 sm:h-16 pointer-events-none`}
    >
      {/* Gold gleam */}
      <div
        className="absolute inset-0 rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(255,217,61,0.55) 0%, transparent 70%)",
        }}
      />
      {/* Crescent + star, hand-rolled to keep the cert SSR-light */}
      <svg
        viewBox="0 0 60 60"
        className="absolute inset-0 w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M22 10 a18 18 0 1 0 0 36 a14 14 0 1 1 0 -36 z"
          fill="#5C8A60"
        />
        <path
          d="M40 18 l2.5 5.5 l6 0.5 l-4.5 4 l1.5 6 l-5.5 -3 l-5.5 3 l1.5 -6 l-4.5 -4 l6 -0.5 z"
          fill="#FFD93D"
        />
      </svg>
    </div>
  );
}
