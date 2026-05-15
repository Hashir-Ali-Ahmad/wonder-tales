/**
 * Word Builder — Module 2 of the English Reading Ladder.
 *
 * 60 words across 3 stages of difficulty:
 *   • Stage 1 — CVC (3 letters)        × 30 words
 *   • Stage 2 — CCVC (4 letters, blend) × 15 words
 *   • Stage 3 — CVCC (4 letters, blend) × 15 words
 *
 * Pattern: kid sees a picture + an empty slot row → drags scrambled
 * letters from the tray into the slots in the correct order. Wrong
 * letter on wrong slot bounces back; correct letter snaps in green.
 *
 * Pakistani-Muslim culturally curated. Each word carries an Urdu
 * translation so the kid sees the bilingual pair on completion.
 */

export type BuilderStage = 1 | 2 | 3;

export interface BuilderWord {
  /** Position 1..60 in the full deck. */
  number: number;
  /** The target word in lowercase. */
  word: string;
  /** The word's letters in correct order. */
  letters: string[];
  /** Visual emoji shown above the slots (the "clue" picture). */
  emoji: string;
  /** Urdu translation. */
  urdu: string;
  /** Difficulty stage 1..3. */
  stage: BuilderStage;
  /** Theme colour per stage. */
  color: string;
}

const COLOR_BY_STAGE: Record<BuilderStage, string> = {
  1: "#16A34A", // green — easiest
  2: "#0EA5E9", // sky — medium
  3: "#7C3AED", // purple — hardest
};

function build(
  start: number,
  stage: BuilderStage,
  entries: Array<[string, string, string]>,
): BuilderWord[] {
  return entries.map(([word, emoji, urdu], i) => ({
    number: start + i,
    word,
    letters: word.split(""),
    emoji,
    urdu,
    stage,
    color: COLOR_BY_STAGE[stage],
  }));
}

export const BUILDER_WORDS: BuilderWord[] = [
  // ─── Stage 1 — CVC (3 letters) — 30 words ─────────────────────────
  ...build(1, 1, [
    ["cat", "🐱", "بلّی"],
    ["hat", "🎩", "ٹوپی"],
    ["bat", "🦇", "چمگادڑ"],
    ["pan", "🍳", "پتیلا"],
    ["fan", "🪭", "پنکھا"],
    ["can", "🥫", "ڈبہ"],
    ["bag", "🛍️", "بیگ"],
    ["jam", "🍯", "جام"],
    ["bed", "🛏️", "بستر"],
    ["hen", "🐔", "مرغی"],
    ["pen", "🖊️", "قلم"],
    ["ten", "🔟", "دس"],
    ["leg", "🦵", "ٹانگ"],
    ["net", "🥅", "جال"],
    ["egg", "🥚", "انڈا"],
    ["pin", "📍", "پن"],
    ["win", "🏆", "جیت"],
    ["lip", "👄", "ہونٹ"],
    ["kid", "🧒", "بچہ"],
    ["six", "6️⃣", "چھ"],
    ["dog", "🐕", "کتّا"],
    ["pot", "🍲", "ہنڈیا"],
    ["box", "📦", "ڈبّہ"],
    ["fox", "🦊", "لومڑی"],
    ["sun", "☀️", "سورج"],
    ["bun", "🥯", "بن"],
    ["cup", "🥤", "پیالہ"],
    ["pup", "🐶", "پلّا"],
    ["bug", "🐛", "کیڑا"],
    ["jug", "🫗", "صراحی"],
  ]),
  // ─── Stage 2 — CCVC (consonant blend at start) — 15 words ─────────
  ...build(31, 2, [
    ["frog", "🐸", "مینڈک"],
    ["stop", "🛑", "رکو"],
    ["drum", "🥁", "ڈھول"],
    ["flag", "🚩", "پرچم"],
    ["plug", "🔌", "پلگ"],
    ["trap", "🪤", "جال"],
    ["swim", "🏊", "تیرنا"],
    ["crab", "🦀", "کیکڑا"],
    ["swan", "🦢", "سرس"],
    ["ship", "🚢", "بحری جہاز"],
    ["plum", "🟣", "آلوبخارا"],
    ["sled", "🛷", "برف گاڑی"],
    ["drop", "💧", "قطرہ"],
    ["spot", "🟫", "نشان"],
    ["grab", "🤲", "پکڑو"],
  ]),
  // ─── Stage 3 — CVCC (consonant blend at end) — 15 words ───────────
  ...build(46, 3, [
    ["jump", "🦘", "چھلانگ"],
    ["lamp", "💡", "بتّی"],
    ["fast", "🏃", "تیز"],
    ["milk", "🥛", "دودھ"],
    ["hand", "🤚", "ہاتھ"],
    ["sand", "🏖️", "ریت"],
    ["lift", "🛗", "لفٹ"],
    ["gift", "🎁", "تحفہ"],
    ["mask", "😷", "ماسک"],
    ["dust", "💨", "گرد"],
    ["nest", "🪺", "گھونسلا"],
    ["tent", "⛺", "خیمہ"],
    ["belt", "👖", "پٹی"],
    ["pond", "🪷", "تالاب"],
    ["list", "📃", "فہرست"],
  ]),
];

export const STAGES: Array<{
  stage: BuilderStage;
  label: string;
  description: string;
  color: string;
}> = [
  {
    stage: 1,
    label: "Stage 1",
    description: "3-letter words",
    color: COLOR_BY_STAGE[1],
  },
  {
    stage: 2,
    label: "Stage 2",
    description: "4-letter blends (st-, fr-, pl-)",
    color: COLOR_BY_STAGE[2],
  },
  {
    stage: 3,
    label: "Stage 3",
    description: "4-letter endings (-mp, -nd, -st)",
    color: COLOR_BY_STAGE[3],
  },
];

export function wordsByStage(stage: BuilderStage): BuilderWord[] {
  return BUILDER_WORDS.filter((w) => w.stage === stage);
}

export function masteryKey(wordNumber: number): string {
  return `read_build:${wordNumber}`;
}

/**
 * Deterministically scramble a word's letters using its number as seed.
 * Same word always scrambles the same way (so refresh doesn't change
 * the puzzle), but each word in the deck gets a different shuffle.
 * Uses a small Fisher-Yates with a seeded RNG.
 *
 * Guarantees the scramble isn't accidentally already-correct (would
 * make the puzzle trivial); if so, swaps the first two letters as a
 * safety net.
 */
export function scrambleLetters(word: string, seed: number): string[] {
  const letters = word.split("");
  const arr = [...letters];
  let s = seed * 2654435761;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s ^ (s >>> 15)) * 2246822507;
    s = (s ^ (s >>> 13)) * 3266489917;
    s = s ^ (s >>> 16);
    const j = Math.abs(s) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Avoid identity scramble.
  if (arr.join("") === word && arr.length >= 2) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}
