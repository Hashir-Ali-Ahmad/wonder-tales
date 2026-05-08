"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { X, Sparkles, ArrowRight } from "lucide-react";
import { WonderOwl } from "@/components/Mascot";
import { ConfettiBurst } from "@/components/Celebration";
import { playFanfare } from "@/lib/sounds";

interface Props {
  open: boolean;
  /** "Capital Letters" / "Small Letters" / "Magic Numbers". */
  groupName: string;
  /** 26 or 10 — number of glyphs in the group. */
  count: number;
  noun?: "letter" | "number";
  onClose: () => void;
}

/**
 * Full-screen "you finished a row!" milestone overlay. Fires once the
 * kid masters the LAST glyph in a group (e.g. Z brings Capital Letters
 * to 26/26). Bigger payoff than the per-letter sticker drop-in: full
 * confetti, fanfare audio, Wonder Owl celebrating, and a CTA into the
 * album so the kid sees the freshly-completed row.
 *
 * Mounted via portal at z-9400 so it sits above the trace modal
 * (9000) AND the result overlay (9300) but below the picker (9500).
 */
export default function RowCompleteCelebration({
  open,
  groupName,
  count,
  noun = "letter",
  onClose,
}: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // One-shot fanfare on open (calm-mode silent).
  useEffect(() => {
    if (!open) return;
    if (typeof document === "undefined") return;
    const calm = document.body.classList.contains("calm-mode");
    if (!calm) playFanfare();
  }, [open]);

  if (!open || !mounted) return null;

  const plural = noun === "number" ? "numbers" : "letters";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${groupName} complete`}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(45, 53, 78, 0.78)",
        zIndex: 9400,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <ConfettiBurst trigger duration={4000} />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-md w-full p-6 sm:p-8 rounded-3xl text-center"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.85) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.7)",
          boxShadow:
            "0 28px 70px -14px rgba(45, 67, 86, 0.45), inset 0 1px 0 rgba(255,255,255,0.85)",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white hover:bg-[#FDF9F0] text-[#3D3548] flex items-center justify-center shadow-sm border border-[#E5E5E5]"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center gap-3">
          <div data-calm-hide className="check-bounce">
            <WonderOwl size={88} mood="celebrating" />
          </div>

          <div className="inline-flex items-center gap-1.5 bg-[#FFD93D]/40 border border-[#F5C84B] text-[#3D3548] px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-widest">
            <Sparkles size={10} className="text-[#D9536C]" />
            All done
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-[#3D3548] leading-tight">
            {groupName} complete!
          </h2>
          <p className="text-sm sm:text-base font-bold text-[#707070]">
            You mastered all {count} {plural}. Wonder Owl is so proud!
          </p>

          <div className="flex flex-col sm:flex-row items-stretch gap-2 mt-3 w-full">
            <Link
              href="/child/achievements/stickers"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-2xl font-black text-sm active:scale-95 transition-all"
              style={{
                background:
                  "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
                boxShadow:
                  "0 10px 26px -8px rgba(217,83,108,0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
                textShadow: "0 1px 2px rgba(0,0,0,0.18)",
              }}
            >
              View sticker book <ArrowRight size={16} />
            </Link>
            <button
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 bg-white border-2 border-[#E5E5E5] hover:border-[#3D3548] text-[#3D3548] px-5 py-3 rounded-2xl font-black text-sm active:scale-95 transition-all"
            >
              Keep practising
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
