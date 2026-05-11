/**
 * Urdu Nastaliq letter records — used by the recognition flow on
 * `/child/learn/alphabets/urdu`.
 *
 * v2.5a does NOT ship Urdu tracing. The fundamental blocker: hand-
 * authored centre-lines can't match the Nastaliq calligraphic shapes
 * the browser renders, and runtime font-glyph extraction (opentype.js)
 * returns the unshaped base glyph because OpenType shaping (GSUB) is
 * not applied. Tracing for Urdu requires hand-authored, stroke-order-
 * correct path data from a Pakistani type designer — queued v2.5b per
 * profeature.md §15's risk note.
 *
 * Instead v2.5a ships a "learn the letter" flow: the kid sees the
 * proper Nastaliq letter (rendered by the Noto Nastaliq Urdu webfont,
 * which the browser shapes correctly), hears it spoken, and marks it
 * as learnt. Mastery flows through the existing trace-attempt API by
 * recording a 3-star credit on the "I learnt this!" tap, so the same
 * sticker book / mastery grid / parent dashboard wiring lights up.
 */

export interface UrduLetter {
  /** The character — used as the canonical id in the mastery store. */
  glyph: string;
  /** Romanised name for accessibility / English-medium parents. */
  name: string;
  /** Example word starting with the letter (Nastaliq). */
  exampleWord: string;
  /** Emoji that matches the example word for the sticker. */
  exampleEmoji: string;
  /** Color used for the letter on the grid tile. Picked from the
   *  curated v1 list with WCAG contrast bumps applied. */
  color: string;
}

// Diacritical marks (zer/zabar/pesh) are applied to the example words
// here EVEN THOUGH everyday Pakistani Urdu writing omits them. Reason:
// Google Translate's Urdu TTS guesses the vowel after each consonant
// from context, and frequently gets it wrong on common words — most
// notably تتلی, which it reads as "tatli" (zabar default) instead of
// the correct "titli" (zer). Marking the first consonant of each word
// with an explicit zer (ِ U+0650), zabar (َ U+064E), or pesh (ُ U+064F)
// forces the right pronunciation. Marks are invisible to the kid
// (Nastaliq rendering shows the same letters) but the TTS proxy
// passes them through to Google so the audio comes out right.
export const URDU_LIST: UrduLetter[] = [
  { glyph: "ا", name: "Alif", exampleWord: "اَنار", exampleEmoji: "🍎", color: "#DC2626" },
  { glyph: "ب", name: "Be", exampleWord: "بَکری", exampleEmoji: "🐐", color: "#2563EB" },
  { glyph: "پ", name: "Pe", exampleWord: "پُھول", exampleEmoji: "🌸", color: "#16A34A" },
  { glyph: "ت", name: "Te", exampleWord: "تِتلی", exampleEmoji: "🦋", color: "#CA8A04" },
  { glyph: "ٹ", name: "Tte", exampleWord: "ٹَماٹر", exampleEmoji: "🍅", color: "#7C3AED" },
  { glyph: "ث", name: "Se", exampleWord: "ثَمر", exampleEmoji: "🌾", color: "#DB2777" },
  { glyph: "ج", name: "Jeem", exampleWord: "جَہاز", exampleEmoji: "✈️", color: "#0D9488" },
  { glyph: "چ", name: "Che", exampleWord: "چِڑیا", exampleEmoji: "🐦", color: "#E11D48" },
  { glyph: "ح", name: "He (badi)", exampleWord: "حَلوہ", exampleEmoji: "🍮", color: "#0284C7" },
  { glyph: "خ", name: "Khe", exampleWord: "خَرگوش", exampleEmoji: "🐰", color: "#B45309" },
  { glyph: "د", name: "Daal", exampleWord: "دَرخت", exampleEmoji: "🌳", color: "#65A30D" },
  { glyph: "ڈ", name: "Ddaal", exampleWord: "ڈَول", exampleEmoji: "🪣", color: "#EA580C" },
  { glyph: "ذ", name: "Zaal", exampleWord: "ذَخیرہ", exampleEmoji: "📦", color: "#92400E" },
  { glyph: "ر", name: "Re", exampleWord: "ریل", exampleEmoji: "🚂", color: "#059669" },
  { glyph: "ڑ", name: "Rre", exampleWord: "پَہاڑ", exampleEmoji: "⛰️", color: "#EA580C" },
  { glyph: "ز", name: "Ze", exampleWord: "زَرافہ", exampleEmoji: "🦒", color: "#2563EB" },
  { glyph: "ژ", name: "Zhe", exampleWord: "ژالہ", exampleEmoji: "🌨️", color: "#7E22CE" },
  { glyph: "س", name: "Seen", exampleWord: "سیب", exampleEmoji: "🍏", color: "#DC2626" },
  { glyph: "ش", name: "Sheen", exampleWord: "شیر", exampleEmoji: "🦁", color: "#CA8A04" },
  { glyph: "ص", name: "Suad", exampleWord: "صَندوق", exampleEmoji: "🧰", color: "#C2410C" },
  { glyph: "ض", name: "Zuad", exampleWord: "ضِیافت", exampleEmoji: "🍽️", color: "#0F766E" },
  { glyph: "ط", name: "Toe", exampleWord: "طوطا", exampleEmoji: "🦜", color: "#4338CA" },
  { glyph: "ظ", name: "Zoe", exampleWord: "ظُروف", exampleEmoji: "🍽️", color: "#475569" },
  { glyph: "ع", name: "Ain", exampleWord: "عَینک", exampleEmoji: "👓", color: "#15803D" },
  { glyph: "غ", name: "Ghain", exampleWord: "غُبارہ", exampleEmoji: "🎈", color: "#C2410C" },
  { glyph: "ف", name: "Fe", exampleWord: "فَوارہ", exampleEmoji: "⛲", color: "#7C3AED" },
  { glyph: "ق", name: "Qaaf", exampleWord: "قَینچی", exampleEmoji: "✂️", color: "#DC2626" },
  { glyph: "ک", name: "Kaaf", exampleWord: "کِتاب", exampleEmoji: "📖", color: "#2563EB" },
  { glyph: "گ", name: "Gaaf", exampleWord: "گائے", exampleEmoji: "🐄", color: "#16A34A" },
  { glyph: "ل", name: "Laam", exampleWord: "لَڑکا", exampleEmoji: "👦", color: "#CA8A04" },
  { glyph: "م", name: "Meem", exampleWord: "مَچھلی", exampleEmoji: "🐟", color: "#7C3AED" },
  { glyph: "ن", name: "Noon", exampleWord: "نَل", exampleEmoji: "🚰", color: "#DB2777" },
  { glyph: "و", name: "Vao", exampleWord: "وَرق", exampleEmoji: "📄", color: "#16A34A" },
  { glyph: "ہ", name: "He (chhoti)", exampleWord: "ہاتھی", exampleEmoji: "🐘", color: "#E11D48" },
  { glyph: "ی", name: "Ye (chhoti)", exampleWord: "یَخ", exampleEmoji: "🧊", color: "#0284C7" },
  { glyph: "ے", name: "Ye (badi)", exampleWord: "چائے", exampleEmoji: "🫖", color: "#CA8A04" },
];

export const URDU_LETTERS: Record<string, UrduLetter> = Object.fromEntries(
  URDU_LIST.map((l) => [l.glyph, l]),
);

export function getUrduLetter(glyph: string): UrduLetter | undefined {
  return URDU_LETTERS[glyph];
}
