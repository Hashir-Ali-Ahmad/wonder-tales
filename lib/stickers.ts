/**
 * Sticker book data layer.
 *
 * Every glyph the kid can master maps to a sticker. The sticker face is
 * the glyph's `exampleEmoji` (🍎 for "A is for Apple"), the locked
 * state shows the glyph itself behind a frosted overlay.
 *
 * As of v2.5a, four groups: Capital (26), Small (26), Numbers (10), and
 * Urdu Letters (12 tracable — expands as v2.5b authors the rest). Total
 * 74 stickers.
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
import { URDU_LIST, type UrduLetter } from "@/lib/learn/letter-paths/urdu";

export interface StickerMeta {
  glyph: string;
  /** Example emoji used as the sticker face. */
  exampleEmoji?: string;
  /** "A is for Apple" — shown under the sticker on hover/tap. */
  exampleWord?: string;
}

export interface StickerGroup {
  key: "uppercase" | "lowercase" | "numbers" | "urdu";
  title: string;
  subtitle: string;
  /** Each group has its own gradient + tint so the album reads as
   *  distinct collections rather than identical tiles. */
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

function urduToMeta(list: UrduLetter[]): StickerMeta[] {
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
  {
    key: "urdu",
    title: "اردو حروف",
    subtitle: "Urdu Letters",
    gradient: "linear-gradient(135deg, #2563EB 0%, #60A5FA 50%, #A78BFA 100%)",
    emoji: "✍️",
    items: urduToMeta(URDU_LIST),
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

/** Lazily-built set of every valid sticker glyph. Used by the filter
 *  helpers so the UI never tries to render a sticker for namespaced
 *  module keys (e.g. `read_blend:24`, `qaida:ا`) that live in the
 *  shared `progress.masteredLetters` array but aren't part of the
 *  Sticker Book collection. */
let VALID_STICKER_SET: Set<string> | null = null;
function getValidStickerSet(): Set<string> {
  if (VALID_STICKER_SET) return VALID_STICKER_SET;
  const set = new Set<string>();
  for (const g of STICKER_GROUPS) {
    for (const s of g.items) set.add(s.glyph);
  }
  VALID_STICKER_SET = set;
  return set;
}

/**
 * True if `glyph` is a sticker-eligible item (single-character glyph
 * matching one of the four sticker groups). Filters out namespaced
 * module keys that share the `progress.masteredLetters` storage.
 */
export function isStickerGlyph(glyph: string): boolean {
  return getValidStickerSet().has(glyph);
}

/**
 * Filter a list of mastered-glyph IDs down to ones that count for the
 * Sticker Book. Preserves the input order (the album reads it as
 * chronological mastery order for the "Recently Earned" row).
 */
export function filterStickerGlyphs(glyphs: string[]): string[] {
  const set = getValidStickerSet();
  return glyphs.filter((g) => set.has(g));
}
