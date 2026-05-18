/**
 * Urdu Fill the Blank — Module 6 of the Urdu Reading Ladder.
 *
 * 30 cloze sentences across 2 stages:
 *   • Stage 1 (20 sentences) — 1 blank
 *   • Stage 2 (10 sentences) — 2 blanks
 *
 * Sentence rendered inline with literal text + inline DropZones for
 * blanks (RTL-aware). Kid drags the right Urdu word from the option
 * tray below into each blank. Wrong drops bounce back; correct fills
 * lock green. All blanks filled → sentence jiggles + TTS reads it.
 */

export type UrduBlankStage = 1 | 2;

export type UrduSentencePart = string | { blank: number };

export interface UrduBlankSentence {
  number: number;
  /** Template parts in reading order (RTL — index 0 reads first / is
   *  the RIGHTMOST visual span). Strings are literal text, objects are
   *  drop slots. */
  parts: UrduSentencePart[];
  answers: string[];
  options: string[];
  english: string;
  stage: UrduBlankStage;
  color: string;
}

const COLOR_BY_STAGE: Record<UrduBlankStage, string> = {
  1: "#16A34A",
  2: "#7C3AED",
};

function s1(
  start: number,
  rows: Array<[UrduSentencePart[], string, string[], string]>,
): UrduBlankSentence[] {
  return rows.map(([parts, answer, options, english], i) => ({
    number: start + i,
    parts,
    answers: [answer],
    options,
    english,
    stage: 1,
    color: COLOR_BY_STAGE[1],
  }));
}

function s2(
  start: number,
  rows: Array<[UrduSentencePart[], string[], string[], string]>,
): UrduBlankSentence[] {
  return rows.map(([parts, answers, options, english], i) => ({
    number: start + i,
    parts,
    answers,
    options,
    english,
    stage: 2,
    color: COLOR_BY_STAGE[2],
  }));
}

export const URDU_BLANK_SENTENCES: UrduBlankSentence[] = [
  // ─── Stage 1 — 1 blank — 20 sentences ─────────────────────────
  ...s1(1, [
    [["بلّی چھت پر ", { blank: 0 }, "۔"], "ہے", ["ہے", "تھا", "تھی", "ہیں"], "The cat is on the roof."],
    [["ماں گھر پر ", { blank: 0 }, "۔"], "ہیں", ["ہیں", "ہو", "ہوں", "تھا"], "Mom is at home."],
    [["میں روٹی ", { blank: 0 }, " ہوں۔"], "کھاتا", ["کھاتا", "سوتا", "اڑتا", "بھاگتا"], "I eat roti."],
    [["ابّو چائے ", { blank: 0 }, " ہیں۔"], "پیتے", ["پیتے", "کھاتے", "سوتے", "دوڑتے"], "Dad drinks tea."],
    [["پاکستان ہمارا ", { blank: 0 }, " ہے۔"], "وطن", ["وطن", "گھر", "اسکول", "بازار"], "Pakistan is our homeland."],
    [["ہم ", { blank: 0 }, " سے دعا کرتے ہیں۔"], "اللّٰہ", ["اللّٰہ", "ماں", "ابّو", "دوست"], "We pray to Allah."],
    [["سورج بہت ", { blank: 0 }, " ہے۔"], "گرم", ["گرم", "ٹھنڈا", "نیلا", "بڑا"], "The sun is very hot."],
    [["چاند ", { blank: 0 }, " ہے۔"], "نکلا", ["نکلا", "کھاتا", "سوتا", "آیا"], "The moon has risen."],
    [["پانی ", { blank: 0 }, " ہے۔"], "ٹھنڈا", ["ٹھنڈا", "گرم", "میٹھا", "نیلا"], "The water is cold."],
    [["میری ماں بہت ", { blank: 0 }, "۔"], "اچھی", ["اچھی", "بری", "تیز", "ٹھنڈی"], "My mom is very kind."],
    [["پھول بہت ", { blank: 0 }, " ہوتے ہیں۔"], "خوبصورت", ["خوبصورت", "بیمار", "گرم", "ٹھنڈے"], "Flowers are very beautiful."],
    [["پرندے ", { blank: 0 }, " میں اڑتے ہیں۔"], "آسمان", ["آسمان", "زمین", "سمندر", "گھر"], "Birds fly in the sky."],
    [["اللّٰہ بہت ", { blank: 0 }, " ہے۔"], "مہربان", ["مہربان", "غصیلا", "بھولا", "بھاری"], "Allah is very merciful."],
    [["مرغی ", { blank: 0 }, " دیتی ہے۔"], "انڈے", ["انڈے", "دودھ", "روٹی", "چائے"], "The hen lays eggs."],
    [["میں اسکول ", { blank: 0 }, " ہوں۔"], "جاتا", ["جاتا", "بھاگتا", "سوتا", "کھاتا"], "I go to school."],
    [["ہم پاکستان ", { blank: 0 }, " رہتے ہیں۔"], "میں", ["میں", "پر", "سے", "کا"], "We live in Pakistan."],
    [["قائدِ اعظم ہمارے ", { blank: 0 }, " ہیں۔"], "بانی", ["بانی", "دوست", "بھائی", "استاد"], "Quaid-e-Azam is our founder."],
    [["پرچم سبز اور ", { blank: 0 }, " ہے۔"], "سفید", ["سفید", "نیلا", "سرخ", "پیلا"], "The flag is green and white."],
    [["دودھ ", { blank: 0 }, " ہوتا ہے۔"], "سفید", ["سفید", "سیاہ", "سبز", "نیلا"], "Milk is white."],
    [["ہم نماز ", { blank: 0 }, " ہیں۔"], "پڑھتے", ["پڑھتے", "کھاتے", "سوتے", "بھاگتے"], "We pray namaz."],
  ]),
  // ─── Stage 2 — 2 blanks — 10 sentences ─────────────────────────
  ...s2(21, [
    [
      ["بلّی ", { blank: 0 }, " پر ", { blank: 1 }, "۔"],
      ["چھت", "ہے"],
      ["چھت", "ہے", "گاڑی", "تھا"],
      "The cat is on the roof.",
    ],
    [
      [{ blank: 0 }, " گھر پر ", { blank: 1 }, "۔"],
      ["ماں", "ہیں"],
      ["ماں", "ہیں", "ابّو", "ہو"],
      "Mom is at home.",
    ],
    [
      ["میں ", { blank: 0 }, " ", { blank: 1 }, " ہوں۔"],
      ["روٹی", "کھاتا"],
      ["روٹی", "کھاتا", "چائے", "پیتا"],
      "I eat roti.",
    ],
    [
      [{ blank: 0 }, " بہت ", { blank: 1 }, " ہے۔"],
      ["سورج", "گرم"],
      ["سورج", "گرم", "چاند", "ٹھنڈا"],
      "The sun is very hot.",
    ],
    [
      [{ blank: 0 }, " ہمارا ", { blank: 1 }, " ہے۔"],
      ["پاکستان", "وطن"],
      ["پاکستان", "وطن", "گھر", "اسکول"],
      "Pakistan is our homeland.",
    ],
    [
      ["ہم ", { blank: 0 }, " ", { blank: 1 }, " کرتے ہیں۔"],
      ["اللّٰہ", "سے"],
      ["اللّٰہ", "سے", "ماں", "کو"],
      "We pray to Allah.",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " ہوتے ہیں۔"],
      ["پھول", "خوبصورت"],
      ["پھول", "خوبصورت", "پتھر", "بھاری"],
      "Flowers are beautiful.",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " میں اڑتے ہیں۔"],
      ["پرندے", "آسمان"],
      ["پرندے", "آسمان", "مچھلیاں", "سمندر"],
      "Birds fly in the sky.",
    ],
    [
      ["ہم کھانے سے پہلے ", { blank: 0 }, " ", { blank: 1 }, "۔"],
      ["بسم", "اللّٰہ"],
      ["بسم", "اللّٰہ", "شکر", "ہمد"],
      "Before eating we say Bismillah.",
    ],
    [
      ["میری ", { blank: 0 }, " بہت ", { blank: 1 }, "۔"],
      ["ماں", "اچھی"],
      ["ماں", "اچھی", "ابّو", "تیز"],
      "My mom is very kind.",
    ],
  ]),
];

export const URDU_BLANK_STAGES: Array<{
  stage: UrduBlankStage;
  labelUrdu: string;
  color: string;
}> = [
  { stage: 1, labelUrdu: "ایک خانہ", color: COLOR_BY_STAGE[1] },
  { stage: 2, labelUrdu: "دو خانے", color: COLOR_BY_STAGE[2] },
];

export function urduBlanksByStage(stage: UrduBlankStage): UrduBlankSentence[] {
  return URDU_BLANK_SENTENCES.filter((b) => b.stage === stage);
}

export function masteryKey(n: number): string {
  return `read_blank_ur:${n}`;
}
