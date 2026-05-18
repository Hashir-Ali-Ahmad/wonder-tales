/**
 * Urdu Word Builder — Module 2 of the Urdu Reading Ladder.
 *
 * Picture clue + RTL slot row → kid drags isolated-form Urdu letters
 * into the slots in the right order. The slot row renders right-to-
 * left (slot 0 sits on the right, matching string-index 0 / reading
 * start). When all slots fill correctly, the connected word reveals
 * and the browser shapes the OpenType ligatures automatically.
 *
 * 30 words across 3 stages, mirroring M1's progression so a kid who
 * built recognition in M1 can move directly to active spelling here.
 */

export type UrduStage = 1 | 2 | 3;

export interface UrduBuilderWord {
  number: number;
  /** Connected word string. */
  word: string;
  /** Letters in reading order (string index). */
  letters: string[];
  emoji: string;
  english: string;
  roman: string;
  stage: UrduStage;
  color: string;
}

const COLOR_BY_STAGE: Record<UrduStage, string> = {
  1: "#16A34A",
  2: "#0EA5E9",
  3: "#7C3AED",
};

function build(
  start: number,
  stage: UrduStage,
  rows: Array<[string, string[], string, string, string]>,
): UrduBuilderWord[] {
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

export const URDU_BUILDER_WORDS: UrduBuilderWord[] = [
  // ─── Stage 1 — 2-3 letters ────────────────────────────────────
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
  // ─── Stage 2 — 4 letters common words ────────────────────────
  ...build(11, 2, [
    ["چاند", ["چ", "ا", "ن", "د"], "🌙", "Moon", "chaand"],
    ["سورج", ["س", "و", "ر", "ج"], "☀️", "Sun", "sooraj"],
    ["روٹی", ["ر", "و", "ٹ", "ی"], "🫓", "Roti", "roti"],
    ["پانی", ["پ", "ا", "ن", "ی"], "💧", "Water", "paani"],
    ["دودھ", ["د", "و", "د", "ھ"], "🥛", "Milk", "doodh"],
    ["مرغی", ["م", "ر", "غ", "ی"], "🐔", "Hen", "murghi"],
    ["ہاتھ", ["ہ", "ا", "ت", "ھ"], "🤚", "Hand", "haath"],
    ["پیاز", ["پ", "ی", "ا", "ز"], "🧅", "Onion", "pyaz"],
    ["سیب", ["س", "ی", "ب"], "🍎", "Apple", "saib"],
    ["گائے", ["گ", "ا", "ئ", "ے"], "🐄", "Cow", "gaye"],
  ]),
  // ─── Stage 3 — 4-5 letters / harder ──────────────────────────
  ...build(21, 3, [
    ["پھول", ["پ", "ھ", "و", "ل"], "🌸", "Flower", "phool"],
    ["درخت", ["د", "ر", "خ", "ت"], "🌳", "Tree", "darakht"],
    ["کتاب", ["ک", "ت", "ا", "ب"], "📕", "Book", "kitaab"],
    ["بستر", ["ب", "س", "ت", "ر"], "🛏️", "Bed", "bistar"],
    ["ٹوپی", ["ٹ", "و", "پ", "ی"], "🎩", "Cap", "topi"],
    ["جوتا", ["ج", "و", "ت", "ا"], "👞", "Shoe", "joota"],
    ["پرچم", ["پ", "ر", "چ", "م"], "🚩", "Flag", "parcham"],
    ["آنکھ", ["آ", "ن", "ک", "ھ"], "👁️", "Eye", "aankh"],
    ["گلاب", ["گ", "ل", "ا", "ب"], "🌹", "Rose", "gulaab"],
    ["دروازہ", ["د", "ر", "و", "ا", "ز", "ہ"], "🚪", "Door", "darwaaza"],
  ]),
];

export const URDU_BUILDER_STAGES: Array<{
  stage: UrduStage;
  labelUrdu: string;
  color: string;
}> = [
  { stage: 1, labelUrdu: "آسان", color: COLOR_BY_STAGE[1] },
  { stage: 2, labelUrdu: "درمیانہ", color: COLOR_BY_STAGE[2] },
  { stage: 3, labelUrdu: "مشکل", color: COLOR_BY_STAGE[3] },
];

export function urduBuilderWordsByStage(stage: UrduStage): UrduBuilderWord[] {
  return URDU_BUILDER_WORDS.filter((w) => w.stage === stage);
}

export function masteryKey(n: number): string {
  return `read_build_ur:${n}`;
}

/**
 * Deterministic scramble of an Urdu word's letters for the tray.
 * Uses the same seeded Fisher-Yates as the English builder. Avoids
 * identity scramble (would make puzzle trivial) by swapping first
 * two letters as a safety net.
 */
export function scrambleUrduLetters(
  letters: string[],
  seed: number,
): string[] {
  const arr = [...letters];
  let s = seed * 2654435761;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s ^ (s >>> 15)) * 2246822507;
    s = (s ^ (s >>> 13)) * 3266489917;
    s = s ^ (s >>> 16);
    const j = Math.abs(s) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.join("") === letters.join("") && arr.length >= 2) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}
