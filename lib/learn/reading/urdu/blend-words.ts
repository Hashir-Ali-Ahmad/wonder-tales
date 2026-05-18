/**
 * Urdu Blend & Read — Module 1 of the Urdu Reading Ladder.
 *
 * Mirror of English M1 but in Urdu Nastaliq. The key pedagogical
 * twist: Urdu letters CHANGE SHAPE when they join — the kid taps each
 * letter in isolation, then watches them morph into the connected
 * word. The browser does all the OpenType GSUB shaping automatically
 * via Noto Nastaliq Urdu's tables; we just render the connected word
 * as a single string and it shapes itself.
 *
 * Word selection: ~30 short (2-4 letter) words a Pakistani kid hears
 * every day at home — ماں / گھر / آم / پانی. Curated to skip rare
 * letters in early stages so the kid sees a high coverage of common
 * forms first.
 *
 * Stage progression (10 words each):
 *   • Stage 1 — 2-3 character words (آم، سر، گھر، ماں)
 *   • Stage 2 — 4 character common words (چاند، پانی، روٹی)
 *   • Stage 3 — 4-5 character / harder words (پھول، کتاب، بستر)
 */

export type UrduStage = 1 | 2 | 3;

export interface UrduBlendWord {
  /** Position 1..30 across the whole deck. */
  number: number;
  /** Connected word as it should render — browser shapes it. */
  word: string;
  /** Letters to tap, in **string-index order** (i.e. reading order
   *  right-to-left when rendered, but `letters[0]` is the first
   *  letter you read). Diacritics like shadda are stripped — kid
   *  taps bare letters; the full word includes the diacritics. */
  letters: string[];
  /** Visual emoji shown after blend. */
  emoji: string;
  /** English meaning. */
  english: string;
  /** Roman transliteration to help non-Urdu readers (parents). */
  roman: string;
  /** Difficulty stage. */
  stage: UrduStage;
  /** Theme colour per stage. */
  color: string;
}

const COLOR_BY_STAGE: Record<UrduStage, string> = {
  1: "#16A34A", // green — easiest
  2: "#0EA5E9", // sky — medium
  3: "#7C3AED", // purple — hardest
};

function build(
  start: number,
  stage: UrduStage,
  rows: Array<[string, string[], string, string, string]>,
): UrduBlendWord[] {
  return rows.map(([word, letters, emoji, english, roman], i) => ({
    number: start + i,
    word,
    letters,
    emoji,
    english,
    roman,
    stage,
    color: COLOR_BY_STAGE[stage],
  }));
}

export const URDU_BLEND_WORDS: UrduBlendWord[] = [
  // ─── Stage 1 — 2-3 character (1..10) ──────────────────────────
  ...build(1, 1, [
    ["آم", ["آ", "م"], "🥭", "Mango", "aam"],
    ["سر", ["س", "ر"], "🧠", "Head", "sar"],
    ["دل", ["د", "ل"], "❤️", "Heart", "dil"],
    ["ماں", ["م", "ا", "ں"], "👩", "Mother", "maa'n"],
    ["باپ", ["ب", "ا", "پ"], "👨", "Father", "baap"],
    ["بہن", ["ب", "ہ", "ن"], "👧", "Sister", "behn"],
    ["گھر", ["گ", "ھ", "ر"], "🏠", "Home", "ghar"],
    ["ناک", ["ن", "ا", "ک"], "👃", "Nose", "naak"],
    ["کان", ["ک", "ا", "ن"], "👂", "Ear", "kaan"],
    ["قلم", ["ق", "ل", "م"], "🖊️", "Pen", "qalam"],
  ]),
  // ─── Stage 2 — 4 character common words (11..20) ─────────────
  ...build(11, 2, [
    ["چاند", ["چ", "ا", "ن", "د"], "🌙", "Moon", "chaand"],
    ["سورج", ["س", "و", "ر", "ج"], "☀️", "Sun", "sooraj"],
    ["روٹی", ["ر", "و", "ٹ", "ی"], "🫓", "Roti", "roti"],
    ["پانی", ["پ", "ا", "ن", "ی"], "💧", "Water", "paani"],
    ["چائے", ["چ", "ا", "ئ", "ے"], "☕", "Tea", "chai"],
    ["دودھ", ["د", "و", "د", "ھ"], "🥛", "Milk", "doodh"],
    ["بلّی", ["ب", "ل", "ی"], "🐱", "Cat", "billi"],
    ["کتّا", ["ک", "ت", "ا"], "🐕", "Dog", "kutta"],
    ["مرغی", ["م", "ر", "غ", "ی"], "🐔", "Hen", "murghi"],
    ["ہاتھ", ["ہ", "ا", "ت", "ھ"], "🤚", "Hand", "haath"],
  ]),
  // ─── Stage 3 — 4-5 character harder words (21..30) ───────────
  ...build(21, 3, [
    ["پھول", ["پ", "ھ", "و", "ل"], "🌸", "Flower", "phool"],
    ["درخت", ["د", "ر", "خ", "ت"], "🌳", "Tree", "darakht"],
    ["کتاب", ["ک", "ت", "ا", "ب"], "📕", "Book", "kitaab"],
    ["بستر", ["ب", "س", "ت", "ر"], "🛏️", "Bed", "bistar"],
    ["ٹوپی", ["ٹ", "و", "پ", "ی"], "🎩", "Cap", "topi"],
    ["جوتا", ["ج", "و", "ت", "ا"], "👞", "Shoe", "joota"],
    ["بیٹا", ["ب", "ی", "ٹ", "ا"], "🧒", "Son", "beta"],
    ["بیٹی", ["ب", "ی", "ٹ", "ی"], "👧", "Daughter", "beti"],
    ["پرچم", ["پ", "ر", "چ", "م"], "🚩", "Flag", "parcham"],
    ["آنکھ", ["آ", "ن", "ک", "ھ"], "👁️", "Eye", "aankh"],
  ]),
];

export const URDU_STAGES: Array<{
  stage: UrduStage;
  label: string;
  labelUrdu: string;
  color: string;
}> = [
  { stage: 1, label: "Stage 1", labelUrdu: "آسان", color: COLOR_BY_STAGE[1] },
  { stage: 2, label: "Stage 2", labelUrdu: "درمیانہ", color: COLOR_BY_STAGE[2] },
  { stage: 3, label: "Stage 3", labelUrdu: "مشکل", color: COLOR_BY_STAGE[3] },
];

export function urduWordsByStage(stage: UrduStage): UrduBlendWord[] {
  return URDU_BLEND_WORDS.filter((w) => w.stage === stage);
}

export function masteryKey(n: number): string {
  return `read_blend_ur:${n}`;
}
