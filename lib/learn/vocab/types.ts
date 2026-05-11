/**
 * v2 vocabulary catalog — shared types.
 *
 * Each VocabItem is the unit of learning for §3.2 (vocabulary): one
 * word, its emoji, an optional richer image, an example sentence,
 * and a TTS-friendly pronunciation hint. The data lives in static TS
 * files (one per topic) to mirror how letter-paths are organised — DB
 * promotion happens when v2.5 adds Urdu translations + admin editing.
 *
 * Parallel English + Urdu fields are stubbed `ur?` for forward-compat
 * with §11.2's bilingual schema; v2 leaves Urdu blank and v2.5 fills.
 */

export interface VocabItem {
  /** Stable id used for progress logging. e.g. "lion", "mango". Lowercase, ascii-only. */
  id: string;
  /** Display word as it should appear on the card. e.g. "Lion". */
  en: string;
  /** Emoji glyph rendered as the primary visual. Single char preferred. */
  emoji: string;
  /** Color used for the card accent (matches `solid` on dashboard tiles). */
  color: string;
  /** Optional one-sentence example for sentence-completion mode (v2 ships flashcard + match only — sentence stays for v3). */
  sentence?: string;
  /** Optional richer image URL (Pollinations / CDN). Falls back to emoji if absent. */
  imageUrl?: string;
  /** Optional Urdu translation — wired in v2.5 once Urdu pipeline lands. */
  ur?: { word: string; sentence?: string };
}

export type VocabTopicId =
  | "animals"
  | "fruits"
  | "vegetables"
  | "body"
  | "colors"
  | "shapes"
  | "family";

export interface VocabTopic {
  id: VocabTopicId;
  title: string;
  /** Short blurb shown on the Learning Hub tile + topic header. */
  desc: string;
  /** Single emoji used as the topic mascot. */
  icon: string;
  /** Card gradient (matches Learning Hub's bold-gradient vocabulary). */
  gradient: string;
  /** Solid colour (used for "Let's Go" pill text + accents). */
  solid: string;
  items: VocabItem[];
}
