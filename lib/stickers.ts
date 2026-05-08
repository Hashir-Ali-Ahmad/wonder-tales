/**
 * Sticker book data layer.
 *
 * Every glyph the kid can master in v1 (26 uppercase, 26 lowercase, 10
 * digits — 62 total) maps to a sticker. The sticker face is the glyph's
 * `exampleEmoji` (🍎 for "A is for Apple"), the locked state shows the
 * glyph itself behind a frosted overlay.
 *
 * This file is the single source of truth that both the album page and
 * the celebration overlay read from. Pure data so it works in server
 * components without dragging stroke geometry into the client bundle.
 */

import {
  UPPERCASE_LIST,
  LOWERCASE_LIST,
  type LetterPath,
} from "@/lib/learn/letter-paths/english";
import { DIGITS_LIST } from "@/lib/learn/letter-paths/numbers";

export interface StickerMeta {
  glyph: string;
  /** Example emoji used as the sticker face. */
  exampleEmoji?: string;
  /** "A is for Apple" — shown under the sticker on hover/tap. */
  exampleWord?: string;
}

export interface StickerGroup {
  key: "uppercase" | "lowercase" | "numbers";
  title: string;
  subtitle: string;
  /** Each group has its own gradient + tint so the album reads as
   *  three distinct collections rather than 62 identical tiles. */
  gradient: string;
  emoji: string;
  items: StickerMeta[];
}

function toMeta(list: LetterPath[]): StickerMeta[] {
  return list.map((l) => ({
    glyph: l.glyph,
    exampleEmoji: l.exampleEmoji,
    exampleWord: l.exampleWord,
  }));
}

export const STICKER_GROUPS: StickerGroup[] = [
  {
    key: "uppercase",
    title: "Capital Letters",
    subtitle: "A → Z",
    gradient: "linear-gradient(135deg, #FFD93D 0%, #FF9F66 50%, #D9536C 100%)",
    emoji: "🔤",
    items: toMeta(UPPERCASE_LIST),
  },
  {
    key: "lowercase",
    title: "Small Letters",
    subtitle: "a → z",
    gradient: "linear-gradient(135deg, #6BCB77 0%, #4D96FF 50%, #6C5CE7 100%)",
    emoji: "🔡",
    items: toMeta(LOWERCASE_LIST),
  },
  {
    key: "numbers",
    title: "Magic Numbers",
    subtitle: "0 → 9",
    gradient: "linear-gradient(135deg, #34D399 0%, #10B981 50%, #059669 100%)",
    emoji: "🔢",
    items: toMeta(DIGITS_LIST),
  },
];

export const TOTAL_STICKERS = STICKER_GROUPS.reduce(
  (s, g) => s + g.items.length,
  0,
);

/**
 * Helper for the celebration cutscene — caller passes a glyph and gets
 * back the sticker face it landed on, no full-table scan needed.
 */
export function findSticker(glyph: string): StickerMeta | null {
  for (const g of STICKER_GROUPS) {
    const found = g.items.find((s) => s.glyph === glyph);
    if (found) return found;
  }
  return null;
}
