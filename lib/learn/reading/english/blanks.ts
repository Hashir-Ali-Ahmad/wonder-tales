/**
 * Fill the Blank — Module 6 of the English Reading Ladder.
 *
 * 60 sentences with 1-3 blanks each, progressing through 3 stages:
 *   • Stage 1 (30 sentences) — 1 blank, focus on verb / noun.
 *   • Stage 2 (20 sentences) — 2 blanks, subject + object or
 *     verb + noun.
 *   • Stage 3 (10 sentences) — 3 blanks, full structure.
 *
 * Pattern: kid sees a sentence rendered inline with empty drop
 * zones where the blanks are, plus a row of word options. Drags
 * the correct word into each blank. Correct fill = green glow +
 * sentence jiggles + TTS reads the completed sentence.
 *
 * Pakistani-Muslim cultural framing: a chunk of sentences mention
 * mom/Allah/Pakistan/Bismillah/Quaid/Surah Fatiha so kids see the
 * world they actually live in.
 */

export type BlankStage = 1 | 2 | 3;

/** A sentence template part. Strings render as literal text; objects
 *  are blanks identified by their index in the `answers` array. */
export type SentencePart = string | { blank: number };

export interface BlankSentence {
  /** Position 1..60 in the deck. */
  number: number;
  /** Template parts in order — interleaved text + blank markers. */
  parts: SentencePart[];
  /** Correct answer for each blank, indexed by blank number. */
  answers: string[];
  /** Word options shown in the tray (includes answers + distractors). */
  options: string[];
  /** Urdu translation of the completed sentence. */
  urdu: string;
  /** Stage (1 = 1 blank, 2 = 2 blanks, 3 = 3 blanks). */
  stage: BlankStage;
  /** Theme colour by stage. */
  color: string;
}

const COLOR_BY_STAGE: Record<BlankStage, string> = {
  1: "#16A34A", // green
  2: "#0EA5E9", // sky
  3: "#7C3AED", // purple
};

function s1(
  start: number,
  rows: Array<[SentencePart[], string, string[], string]>,
): BlankSentence[] {
  return rows.map(([parts, answer, options, urdu], i) => ({
    number: start + i,
    parts,
    answers: [answer],
    options,
    urdu,
    stage: 1,
    color: COLOR_BY_STAGE[1],
  }));
}

function s2(
  start: number,
  rows: Array<[SentencePart[], string[], string[], string]>,
): BlankSentence[] {
  return rows.map(([parts, answers, options, urdu], i) => ({
    number: start + i,
    parts,
    answers,
    options,
    urdu,
    stage: 2,
    color: COLOR_BY_STAGE[2],
  }));
}

function s3(
  start: number,
  rows: Array<[SentencePart[], string[], string[], string]>,
): BlankSentence[] {
  return rows.map(([parts, answers, options, urdu], i) => ({
    number: start + i,
    parts,
    answers,
    options,
    urdu,
    stage: 3,
    color: COLOR_BY_STAGE[3],
  }));
}

export const BLANK_SENTENCES: BlankSentence[] = [
  // ─── Stage 1 — 1 blank — 30 sentences ─────────────────────────
  ...s1(1, [
    [["The cat ", { blank: 0 }, " on the mat."], "is", ["is", "are", "was", "run"], "بلّی چٹائی پر ہے۔"],
    [["I ", { blank: 0 }, " a red car."], "see", ["see", "eat", "run", "sleep"], "میں ایک سرخ کار دیکھتا ہوں۔"],
    [["Mom ", { blank: 0 }, " in the kitchen."], "is", ["is", "are", "were", "was"], "امّی باورچی خانے میں ہیں۔"],
    [["We ", { blank: 0 }, " to Allah."], "pray", ["pray", "run", "jump", "sing"], "ہم اللّٰہ سے دعا کرتے ہیں۔"],
    [["The dog ", { blank: 0 }, " very fast."], "runs", ["runs", "sleeps", "eats", "sits"], "کتّا بہت تیز دوڑتا ہے۔"],
    [["The sun ", { blank: 0 }, " bright."], "is", ["is", "are", "will", "were"], "سورج روشن ہے۔"],
    [["Dad ", { blank: 0 }, " a big hat."], "has", ["has", "have", "had", "is"], "ابّو کے پاس بڑی ٹوپی ہے۔"],
    [["I ", { blank: 0 }, " my mom."], "love", ["love", "kick", "drop", "fly"], "میں اپنی امّی سے پیار کرتا ہوں۔"],
    [["The hen ", { blank: 0 }, " six eggs."], "has", ["has", "have", "had", "is"], "مرغی کے چھ انڈے ہیں۔"],
    [["Birds ", { blank: 0 }, " in the sky."], "fly", ["fly", "swim", "walk", "sleep"], "پرندے آسمان میں اڑتے ہیں۔"],
    [["Pakistan ", { blank: 0 }, " my home."], "is", ["is", "are", "was", "were"], "پاکستان میرا گھر ہے۔"],
    [["Sun ", { blank: 0 }, " very hot."], "is", ["is", "are", "was", "were"], "سورج بہت گرم ہے۔"],
    [["The cat ", { blank: 0 }, " on the mat."], "sits", ["sits", "runs", "flies", "swims"], "بلّی چٹائی پر بیٹھتی ہے۔"],
    [["Allah ", { blank: 0 }, " all good kids."], "loves", ["loves", "leaves", "sees", "eats"], "اللّٰہ تمام نیک بچوں سے پیار کرتا ہے۔"],
    [["We say ", { blank: 0 }, " before food."], "Bismillah", ["Bismillah", "hello", "goodbye", "please"], "ہم کھانے سے پہلے بسم اللّٰہ کہتے ہیں۔"],
    [["I read my ", { blank: 0 }, " daily."], "book", ["book", "dog", "hat", "car"], "میں روزانہ اپنی کتاب پڑھتا ہوں۔"],
    [["The fox lives in the ", { blank: 0 }, "."], "jungle", ["jungle", "kitchen", "school", "car"], "لومڑی جنگل میں رہتی ہے۔"],
    [["Mom can sing a ", { blank: 0 }, "."], "song", ["song", "hat", "bag", "leg"], "امّی گانا گا سکتی ہیں۔"],
    [["The flag is green and ", { blank: 0 }, "."], "white", ["white", "blue", "yellow", "pink"], "پرچم سبز اور سفید ہے۔"],
    [["Quaid is our ", { blank: 0 }, "."], "leader", ["leader", "dog", "cat", "hat"], "قائد ہمارے رہنما ہیں۔"],
    [["My brother is very ", { blank: 0 }, "."], "kind", ["kind", "fast", "soft", "hot"], "میرا بھائی بہت نرم دل ہے۔"],
    [["The dog can ", { blank: 0 }, " fast."], "run", ["run", "fly", "swim", "read"], "کتّا تیز دوڑ سکتا ہے۔"],
    [["We pray five ", { blank: 0 }, " a day."], "times", ["times", "hats", "cats", "beds"], "ہم دن میں پانچ بار نماز پڑھتے ہیں۔"],
    [["Iqbal wrote ", { blank: 0 }, " poems."], "famous", ["famous", "broken", "dirty", "cold"], "اقبال نے مشہور شعر لکھے۔"],
    [["The bag is ", { blank: 0 }, "."], "heavy", ["heavy", "sad", "hot", "blue"], "بیگ بھاری ہے۔"],
    [["I ", { blank: 0 }, " apples."], "eat", ["eat", "fly", "read", "sleep"], "میں سیب کھاتا ہوں۔"],
    [["We ", { blank: 0 }, " at home."], "live", ["live", "run", "fly", "swim"], "ہم گھر میں رہتے ہیں۔"],
    [["The boy ", { blank: 0 }, " to school."], "goes", ["goes", "sleeps", "jumps", "eats"], "لڑکا اسکول جاتا ہے۔"],
    [["The girl ", { blank: 0 }, " a book."], "reads", ["reads", "eats", "drinks", "kicks"], "لڑکی کتاب پڑھتی ہے۔"],
    [["Mom ", { blank: 0 }, " tea hot."], "makes", ["makes", "runs", "sleeps", "flies"], "امّی چائے گرم بناتی ہیں۔"],
  ]),
  // ─── Stage 2 — 2 blanks — 20 sentences ────────────────────────
  ...s2(31, [
    [
      ["The ", { blank: 0 }, " is ", { blank: 1 }, "."],
      ["cat", "big"],
      ["cat", "big", "small", "dog"],
      "بلّی بڑی ہے۔",
    ],
    [
      [{ blank: 0 }, " cat is on the ", { blank: 1 }, "."],
      ["The", "mat"],
      ["The", "mat", "is", "cat"],
      "بلّی چٹائی پر ہے۔",
    ],
    [
      ["Mom is ", { blank: 0 }, " the ", { blank: 1 }, "."],
      ["in", "kitchen"],
      ["in", "kitchen", "on", "garden"],
      "امّی باورچی خانے میں ہیں۔",
    ],
    [
      ["I ", { blank: 0 }, " a ", { blank: 1 }, " car."],
      ["see", "red"],
      ["see", "red", "the", "blue"],
      "میں ایک سرخ کار دیکھتا ہوں۔",
    ],
    [
      ["The hen has ", { blank: 0 }, " ", { blank: 1 }, "."],
      ["six", "eggs"],
      ["six", "eggs", "two", "hats"],
      "مرغی کے چھ انڈے ہیں۔",
    ],
    [
      ["We ", { blank: 0 }, " to ", { blank: 1 }, "."],
      ["pray", "Allah"],
      ["pray", "Allah", "see", "sky"],
      "ہم اللّٰہ سے دعا کرتے ہیں۔",
    ],
    [
      ["The ", { blank: 0 }, " is very ", { blank: 1 }, "."],
      ["sun", "hot"],
      ["sun", "hot", "cold", "fox"],
      "سورج بہت گرم ہے۔",
    ],
    [
      ["Dad has ", { blank: 0 }, " ", { blank: 1 }, " hat."],
      ["a", "big"],
      ["a", "big", "the", "small"],
      "ابّو کے پاس بڑی ٹوپی ہے۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " my home."],
      ["Pakistan", "is"],
      ["Pakistan", "is", "are", "was"],
      "پاکستان میرا گھر ہے۔",
    ],
    [
      ["Birds ", { blank: 0 }, " in the ", { blank: 1 }, "."],
      ["fly", "sky"],
      ["fly", "sky", "swim", "sea"],
      "پرندے آسمان میں اڑتے ہیں۔",
    ],
    [
      ["The ", { blank: 0 }, " ", { blank: 1 }, " on the bed."],
      ["cat", "sleeps"],
      ["cat", "sleeps", "dog", "runs"],
      "بلّی بستر پر سوتی ہے۔",
    ],
    [
      ["Allah ", { blank: 0 }, " all ", { blank: 1 }, " hearts."],
      ["loves", "kind"],
      ["loves", "kind", "leaves", "hard"],
      "اللّٰہ تمام نرم دل والوں سے پیار کرتا ہے۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " a pen."],
      ["I", "have"],
      ["I", "have", "We", "has"],
      "میرے پاس قلم ہے۔",
    ],
    [
      ["We say ", { blank: 0 }, " before ", { blank: 1 }, "."],
      ["Bismillah", "food"],
      ["Bismillah", "food", "hello", "work"],
      "ہم کھانے سے پہلے بسم اللّٰہ کہتے ہیں۔",
    ],
    [
      ["The ", { blank: 0 }, " is ", { blank: 1 }, " and white."],
      ["flag", "green"],
      ["flag", "green", "blue", "dog"],
      "پرچم سبز اور سفید ہے۔",
    ],
    [
      [{ blank: 0 }, " is my favourite ", { blank: 1 }, "."],
      ["Mom", "person"],
      ["Mom", "person", "dog", "hat"],
      "امّی میری پسندیدہ شخصیت ہیں۔",
    ],
    [
      ["The cat ", { blank: 0 }, " on the ", { blank: 1 }, "."],
      ["sits", "mat"],
      ["sits", "mat", "runs", "sky"],
      "بلّی چٹائی پر بیٹھتی ہے۔",
    ],
    [
      ["I ", { blank: 0 }, " my ", { blank: 1 }, " daily."],
      ["read", "book"],
      ["read", "book", "eat", "hat"],
      "میں روزانہ اپنی کتاب پڑھتا ہوں۔",
    ],
    [
      ["The ", { blank: 0 }, " runs through the ", { blank: 1 }, "."],
      ["fox", "jungle"],
      ["fox", "jungle", "cat", "kitchen"],
      "لومڑی جنگل میں دوڑتی ہے۔",
    ],
    [
      ["We ", { blank: 0 }, " ", { blank: 1 }, " home."],
      ["live", "at"],
      ["live", "at", "fly", "on"],
      "ہم گھر میں رہتے ہیں۔",
    ],
  ]),
  // ─── Stage 3 — 3 blanks — 10 sentences ────────────────────────
  ...s3(51, [
    [
      ["The ", { blank: 0 }, " ", { blank: 1 }, " ", { blank: 2 }, " the mat."],
      ["cat", "is", "on"],
      ["cat", "is", "on", "are", "dog", "in"],
      "بلّی چٹائی پر ہے۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " ", { blank: 2 }, " on the bed."],
      ["The", "cat", "sleeps"],
      ["The", "cat", "sleeps", "A", "dog", "runs"],
      "بلّی بستر پر سوتی ہے۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " a ", { blank: 2 }, " car."],
      ["I", "see", "red"],
      ["I", "see", "red", "We", "eat", "blue"],
      "میں ایک سرخ کار دیکھتا ہوں۔",
    ],
    [
      ["The ", { blank: 0 }, " has ", { blank: 1 }, " ", { blank: 2 }, "."],
      ["hen", "six", "eggs"],
      ["hen", "six", "eggs", "dog", "two", "hats"],
      "مرغی کے چھ انڈے ہیں۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " to ", { blank: 2 }, "."],
      ["We", "pray", "Allah"],
      ["We", "pray", "Allah", "I", "run", "school"],
      "ہم اللّٰہ سے دعا کرتے ہیں۔",
    ],
    [
      [{ blank: 0 }, " has ", { blank: 1 }, " ", { blank: 2 }, " hat."],
      ["Dad", "a", "big"],
      ["Dad", "a", "big", "Mom", "the", "small"],
      "ابّو کے پاس بڑی ٹوپی ہے۔",
    ],
    [
      [{ blank: 0 }, " is ", { blank: 1 }, " ", { blank: 2 }, "."],
      ["Pakistan", "my", "home"],
      ["Pakistan", "my", "home", "school", "his", "dog"],
      "پاکستان میرا گھر ہے۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " in the ", { blank: 2 }, "."],
      ["Birds", "fly", "sky"],
      ["Birds", "fly", "sky", "Cats", "swim", "sea"],
      "پرندے آسمان میں اڑتے ہیں۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " all ", { blank: 2 }, " kids."],
      ["Allah", "loves", "good"],
      ["Allah", "loves", "good", "Mom", "feeds", "bad"],
      "اللّٰہ تمام نیک بچوں سے پیار کرتا ہے۔",
    ],
    [
      [{ blank: 0 }, " ", { blank: 1 }, " a ", { blank: 2 }, "."],
      ["Mom", "made", "cake"],
      ["Mom", "made", "cake", "Dad", "ate", "hat"],
      "امّی نے کیک بنایا۔",
    ],
  ]),
];

export const BLANK_STAGES: Array<{
  stage: BlankStage;
  label: string;
  description: string;
  color: string;
}> = [
  { stage: 1, label: "Stage 1", description: "1 blank", color: COLOR_BY_STAGE[1] },
  { stage: 2, label: "Stage 2", description: "2 blanks", color: COLOR_BY_STAGE[2] },
  { stage: 3, label: "Stage 3", description: "3 blanks", color: COLOR_BY_STAGE[3] },
];

export function blanksByStage(stage: BlankStage): BlankSentence[] {
  return BLANK_SENTENCES.filter((b) => b.stage === stage);
}

export function masteryKey(n: number): string {
  return `read_blank:${n}`;
}
