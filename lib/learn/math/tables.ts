/**
 * Multiplication tables (pahaday) 2-15 — the flagship v3 feature.
 *
 * Each row carries:
 *   - English chant: "two times one is two"   (for English-medium kids)
 *   - Urdu chant:    "دو ایکا دو"             (the way Pakistani schools chant it)
 *
 * The Urdu chant is the AUTHENTIC Pakistani school recitation form —
 * not a literal translation of the English phrase, but the specific
 * rhythmic phrasing kids chant aloud in classroom drill:
 *   2 × 1 = "do ekka do"        (دو ایکا دو)
 *   2 × 2 = "do duna chaar"     (دو دونا چار)
 *   2 × 3 = "do tia chha"       (دو تیا چھ)
 *   2 × 4 = "do chauka aath"    (دو چوکا آٹھ)
 *   2 × 5 = "do panja das"      (دو پنجہ دس)
 *   ...
 *
 * This is what every Pakistani parent of a 6-10 year old recognises
 * instantly. Per profeature.md §0, "they're stuck on tables again" is
 * a top parent worry; the Urdu chant is what they want their kid to
 * actually know. Diacritics (zer/zabar/pesh) are added to the Urdu
 * lines because Google Translate's Urdu TTS otherwise mispronounces
 * the digit names (دو → "du" instead of "do", چار → "char" correctly,
 * etc.) — same pattern we used in v2.5a's example words.
 */

export interface PahadaRow {
  /** Multiplicand of the table this row belongs to (2 for "2 × ?"). */
  table: number;
  /** Multiplier (1..12). */
  factor: number;
  /** Product. */
  product: number;
  /** English chant line — read by TTS in en-US. */
  en: string;
  /** Urdu chant line — read by TTS via /api/tts?lang=ur. */
  ur: string;
}

export interface PahadaTable {
  /** The "table of N" identifier (2..15). */
  n: number;
  /** Display label in English, e.g. "Table of 2". */
  enLabel: string;
  /** Display label in Urdu, e.g. "دو کا پہاڑا". */
  urLabel: string;
  /** Color used on tile + product highlight. */
  color: string;
  /** Emoji that matches the table's "feel" — kids associate each
   *  table with an object so they can pick it visually. */
  emoji: string;
  /** 12 rows: N × 1 through N × 12. */
  rows: PahadaRow[];
}

// ── Authentic Pakistani Urdu chant phrases ──────────────────────
//
// Two key choices to keep the TTS output clean:
//
// 1. Spelled-out multipliers WITHOUT diacritics. Google Translate's
//    Urdu TTS treats explicit zer/zabar/pesh as separate phonemes on
//    the chant words (e.g. "چَوکا" was getting read as "choka", not
//    "chauka" because the zabar mark threw off the vowel inference).
//    Pakistani schools write these in bare consonant-only form
//    anyway, and the TTS picks the right Urdu reading from context.
//
// 2. Products are emitted as Western DIGITS in the chant string, not
//    spelled out in Urdu. Urdu TTS reads "8" cleanly as "aath", but
//    chokes on the spelled form "آٹھ" (do-chashmi he ھ gets dropped —
//    same bug we hit with ننھا in v2 family deck). Using digits also
//    handles compound numbers (16, 56, 78, 108 …) without listing
//    every single one with corrected diacritics.
//
// Multiplier words: the traditional Pakistani school chant terms.
//   1 → ایکا (ekka)
//   2 → دونا (duna)
//   3 → تیا (tia)
//   4 → چوکا (chauka)
//   5 → پنجہ (panja)
//   6 → چھکا (chhakka)
//   7 → ساتا (saata)
//   8 → آٹھا (aatha)
//   9 → نوا (nawa)
//   10 → دس (das)
//   11 → گیارہ (gyara)
//   12 → بارہ (bara)
const URDU_MULTIPLIER_WORD: Record<number, string> = {
  1: "ایکا",
  2: "دونا",
  3: "تیا",
  4: "چوکا",
  5: "پنجہ",
  6: "چھکا",
  7: "ساتا",
  8: "آٹھا",
  9: "نوا",
  10: "دس",
  11: "گیارہ",
  12: "بارہ",
};

// Urdu digit names for the TABLE number side of the chant. Bare form
// (no diacritics) — TTS picks the natural Urdu reading. The number 8
// (آٹھ) is replaced with the Western digit so the do-chashmi he
// pronunciation bug doesn't surface here either.
const URDU_TABLE_NAME: Record<number, string> = {
  2: "دو",
  3: "تین",
  4: "چار",
  5: "پانچ",
  6: "چھ",
  7: "سات",
  8: "8", // آٹھ → digit (TTS reads "8" as "aath" cleanly)
  9: "نو",
  10: "دس",
  11: "گیارہ",
  12: "بارہ",
  13: "تیرہ",
  14: "چودہ",
  15: "پندرہ",
};

const ENGLISH_NUMBER_NAME: Record<number, string> = {
  1: "one",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
  9: "nine",
  10: "ten",
  11: "eleven",
  12: "twelve",
  13: "thirteen",
  14: "fourteen",
  15: "fifteen",
  16: "sixteen",
  17: "seventeen",
  18: "eighteen",
  19: "nineteen",
  20: "twenty",
  21: "twenty one",
  22: "twenty two",
  24: "twenty four",
  25: "twenty five",
  27: "twenty seven",
  28: "twenty eight",
  30: "thirty",
  32: "thirty two",
  33: "thirty three",
  35: "thirty five",
  36: "thirty six",
  40: "forty",
  42: "forty two",
  44: "forty four",
  45: "forty five",
  48: "forty eight",
  49: "forty nine",
  50: "fifty",
  54: "fifty four",
  55: "fifty five",
  56: "fifty six",
  60: "sixty",
  63: "sixty three",
  64: "sixty four",
  65: "sixty five",
  66: "sixty six",
  70: "seventy",
  72: "seventy two",
  77: "seventy seven",
  78: "seventy eight",
  80: "eighty",
  81: "eighty one",
  84: "eighty four",
  88: "eighty eight",
  90: "ninety",
  91: "ninety one",
  96: "ninety six",
  98: "ninety eight",
  99: "ninety nine",
  100: "one hundred",
  105: "one hundred five",
  108: "one hundred eight",
  110: "one hundred ten",
  120: "one hundred twenty",
  121: "one hundred twenty one",
  130: "one hundred thirty",
  132: "one hundred thirty two",
  135: "one hundred thirty five",
  140: "one hundred forty",
  143: "one hundred forty three",
  144: "one hundred forty four",
  150: "one hundred fifty",
  154: "one hundred fifty four",
  156: "one hundred fifty six",
  165: "one hundred sixty five",
  168: "one hundred sixty eight",
  169: "one hundred sixty nine",
  180: "one hundred eighty",
  195: "one hundred ninety five",
  210: "two hundred ten",
  225: "two hundred twenty five",
};

const TABLE_META: Record<number, { color: string; emoji: string }> = {
  2: { color: "#DC2626", emoji: "👫" },
  3: { color: "#EA580C", emoji: "🎯" },
  4: { color: "#CA8A04", emoji: "🍀" },
  5: { color: "#16A34A", emoji: "✋" },
  6: { color: "#0D9488", emoji: "🎲" },
  7: { color: "#0284C7", emoji: "🌈" },
  8: { color: "#2563EB", emoji: "🐙" },
  9: { color: "#7C3AED", emoji: "🐱" },
  10: { color: "#A21CAF", emoji: "🔟" },
  11: { color: "#DB2777", emoji: "⚽" },
  12: { color: "#E11D48", emoji: "🌟" },
  13: { color: "#92400E", emoji: "🎩" },
  14: { color: "#475569", emoji: "🚂" },
  15: { color: "#1F2937", emoji: "🏆" },
};

function buildTable(n: number): PahadaTable {
  const meta = TABLE_META[n];
  const rows: PahadaRow[] = [];
  for (let i = 1; i <= 12; i++) {
    const product = n * i;
    const enWord = ENGLISH_NUMBER_NAME[i] || String(i);
    const enProd = ENGLISH_NUMBER_NAME[product] || String(product);
    const urTable = URDU_TABLE_NAME[n];
    const urMult = URDU_MULTIPLIER_WORD[i];
    rows.push({
      table: n,
      factor: i,
      product,
      // English: "two times one is two"
      en: `${ENGLISH_NUMBER_NAME[n]} times ${enWord} is ${enProd}`,
      // Urdu chant: "<table-name> <multiplier-word> <product-digit>".
      // The product is the Western digit (8, 16, 108…) which Google's
      // Urdu TTS reads correctly as the Urdu number word (aath, sola,
      // ek sau aath). The spelled-out forms had do-chashmi he and
      // shadda issues we'd otherwise have to fix on every entry.
      ur: `${urTable} ${urMult} ${product}`,
    });
  }
  return {
    n,
    enLabel: `Table of ${ENGLISH_NUMBER_NAME[n]}`,
    // Use digit form for label too when n=8 (آٹھ would mispronounce).
    urLabel: `${URDU_TABLE_NAME[n]} کا پہاڑا`,
    color: meta.color,
    emoji: meta.emoji,
    rows,
  };
}

export const PAHADAY: PahadaTable[] = Array.from({ length: 14 }, (_, i) =>
  buildTable(i + 2),
);

export function getPahada(n: number): PahadaTable | undefined {
  return PAHADAY.find((t) => t.n === n);
}
