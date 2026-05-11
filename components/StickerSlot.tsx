"use client";

import { Lock, Sparkles } from "lucide-react";
import type { StickerMeta } from "@/lib/stickers";

interface Props {
  sticker: StickerMeta;
  earned: boolean;
}

/**
 * One sticker slot. Three visual states:
 *   • Earned   — glossy white frame, big emoji, glyph + word, sparkle chip
 *   • Locked   — frosted gray frame, ghosted glyph behind a lock icon
 *
 * Calm-mode strips the bounce + animated chip via `data-calm-hide` on the
 * decorative bits.
 */
// Non-Latin glyphs (Urdu Nastaliq letters) need the Jameel Noori-style
// font stack to render readably. Default system fonts produce skeletal
// shapes that don't look like the workbook letters the kid sees in the
// trace modal. Test by ASCII-range — anything outside A-Z, a-z, 0-9
// gets `font-urdu` applied. Cheap, covers all current + future
// non-Latin glyphs (Arabic letters for v4 will use the same stack).
function glyphFont(glyph: string): string {
  return /^[\x00-\x7F]+$/.test(glyph) ? "" : "font-urdu";
}

export default function StickerSlot({ sticker, earned }: Props) {
  const font = glyphFont(sticker.glyph);
  if (!earned) {
    return (
      <div
        className="relative aspect-square rounded-2xl flex flex-col items-center justify-center p-2 sm:p-3"
        style={{
          background: "rgba(244, 236, 218, 0.45)",
          border: "1px dashed rgba(160, 160, 160, 0.45)",
          boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.5)",
        }}
        aria-label={`Sticker for ${sticker.glyph} — not yet earned`}
      >
        <span
          className={`text-3xl sm:text-4xl font-black opacity-25 select-none ${font}`}
          style={{ color: "#707070" }}
        >
          {sticker.glyph}
        </span>
        <div className="absolute top-1.5 right-1.5 w-6 h-6 bg-gray-400/80 rounded-full flex items-center justify-center shadow-sm">
          <Lock size={12} className="text-white" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative aspect-square rounded-2xl flex flex-col items-center justify-center p-2 sm:p-3 group"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.75) 100%)",
        border: "1px solid rgba(255, 255, 255, 0.7)",
        boxShadow:
          "0 12px 26px -10px rgba(217, 83, 108, 0.30), 0 3px 10px -3px rgba(0, 0, 0, 0.08), inset 0 0 0 1px rgba(255, 217, 61, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
      }}
      aria-label={`${sticker.glyph} ${sticker.exampleWord ? `· ${sticker.exampleWord}` : ""} — earned`}
    >
      <div
        className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 bg-[#FFD93D] text-[#3D3548] px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest"
        data-calm-hide
      >
        <Sparkles size={8} /> Got it
      </div>
      <div
        className="text-4xl sm:text-5xl drop-shadow-md mb-1 group-hover:scale-110 transition-transform"
        data-calm-hide
        aria-hidden
      >
        {sticker.exampleEmoji || sticker.glyph}
      </div>
      <div className={`text-xs sm:text-sm font-black text-[#3D3548] ${font}`}>
        {sticker.glyph}
      </div>
    </div>
  );
}
