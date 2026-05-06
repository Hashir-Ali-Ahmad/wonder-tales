"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { WonderOwl, type OwlMood } from "@/components/Mascot";

interface Props {
  /** Brand-warm gradient — pass two or three CSS color stops. */
  gradient?: string;
  /** Eyebrow label above the title (uppercase, badge). */
  eyebrow?: string;
  /** Optional eyebrow icon. Defaults to ✨. */
  eyebrowIcon?: ReactNode;
  /** Big title. */
  title: string;
  /** One-line subtitle. */
  subtitle?: string;
  /** Path the back button navigates to. */
  backHref?: string;
  /** Owl mood — defaults to celebrating. Set to "none" to hide. */
  mascot?: OwlMood | "none";
  /** Optional right-side content (filter pills, action buttons, etc.). */
  rightSlot?: ReactNode;
  /** Compact variant — smaller padding for the activity sub-pages. */
  compact?: boolean;
}

/**
 * The signature header for every kid hub page. A wide rounded card with
 * a brand-warm gradient, a sparkle field (calm-hidden), an eyebrow badge,
 * a big title, an optional subtitle, a back button, and Wonder Owl in the
 * right corner. All cohesive, all instantly recognizable.
 */
export default function PremiumHero({
  gradient = "linear-gradient(135deg, #FFD93D 0%, #FF9F66 45%, #E96479 100%)",
  eyebrow,
  eyebrowIcon = <Sparkles size={11} />,
  title,
  subtitle,
  backHref,
  mascot = "celebrating",
  rightSlot,
  compact = false,
}: Props) {
  return (
    <header
      className="relative isolate overflow-hidden rounded-3xl border-2 border-white shadow-xl"
      style={{ background: gradient }}
    >
      {/* Sparkle field — calm-hidden so sensory mode strips it. */}
      <div
        aria-hidden="true"
        data-calm-hide
        className="absolute inset-0 pointer-events-none opacity-65"
        style={{
          background:
            "radial-gradient(2.5px 2.5px at 12% 30%, rgba(255,255,255,0.95), transparent 60%), radial-gradient(2px 2px at 28% 75%, rgba(255,255,255,0.7), transparent 60%), radial-gradient(2.5px 2.5px at 60% 20%, rgba(255,255,255,0.85), transparent 60%), radial-gradient(2px 2px at 78% 60%, rgba(255,255,255,0.7), transparent 60%), radial-gradient(3px 3px at 90% 30%, rgba(255,255,255,0.95), transparent 60%), radial-gradient(2.5px 2.5px at 44% 50%, rgba(255,255,255,0.8), transparent 60%), radial-gradient(2px 2px at 6% 65%, rgba(255,255,255,0.7), transparent 60%)",
        }}
      />

      {/* Soft blob accents — visible even in calm mode for depth */}
      <div
        aria-hidden="true"
        className="absolute -top-20 -right-16 w-72 h-72 rounded-full pointer-events-none opacity-40"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -left-10 w-72 h-72 rounded-full pointer-events-none opacity-35"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 70%)" }}
      />

      <div
        className={`relative flex items-center gap-4 sm:gap-6 ${
          compact ? "p-4 sm:p-5" : "p-5 sm:p-7"
        }`}
      >
        {backHref && (
          <Link
            href={backHref}
            aria-label="Back"
            className="flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/90 hover:bg-white text-[#3D3548] flex items-center justify-center shadow-sm transition-all active:scale-95"
          >
            <ArrowLeft size={20} />
          </Link>
        )}

        <div className="flex-1 min-w-0 text-white">
          {eyebrow && (
            <div className="inline-flex items-center gap-1.5 bg-white/25 backdrop-blur-sm border border-white/40 px-3 py-0.5 rounded-full font-black text-[10px] uppercase tracking-widest mb-1">
              {eyebrowIcon} {eyebrow}
            </div>
          )}
          <h1
            className={`font-black leading-tight ${
              compact
                ? "text-xl sm:text-2xl md:text-3xl"
                : "text-2xl sm:text-3xl md:text-4xl"
            }`}
            style={{ textShadow: "0 2px 6px rgba(0,0,0,0.18)" }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className="text-[11px] sm:text-sm font-bold opacity-95 mt-0.5"
              style={{ textShadow: "0 1px 2px rgba(0,0,0,0.18)" }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}

        {mascot !== "none" && (
          <div
            className="hidden sm:block flex-shrink-0"
            data-calm-hide
            aria-hidden="true"
          >
            <WonderOwl size={compact ? 64 : 84} mood={mascot} />
          </div>
        )}
      </div>
    </header>
  );
}
