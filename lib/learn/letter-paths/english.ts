/**
 * English letter stroke data, authored by hand against a 200×200 viewBox.
 *
 * Coordinate system:
 *   - origin (0, 0) at top-left
 *   - viewBox always 200×200 — TraceCanvas scales this to its display size
 *   - paths are designed to be tracable with a finger / stylus on a tablet
 *
 * Each letter has one or more strokes, in the order a kid should draw them.
 * Strokes follow the formal handwriting curriculum: top-to-bottom, left-to-right
 * for primary strokes, then any returns / cross-bars / closures.
 *
 * Conventions per glyph zone:
 *   - Uppercase + tall lowercase (b d f h k l t): top y=30, bottom y=170
 *   - Lowercase x-height (a c e i m n o r s u v w x z): top y=70, bottom y=170
 *   - Lowercase descenders (g j p q y): bowl/body in x-height zone, descender to y=195
 */

export interface LetterStroke {
  /** SVG path "d" attribute. */
  d: string;
  /** Where the stroke begins (vestigial — kept for future labelling/aria). */
  arrowHint: { x: number; y: number; angle: number };
}

export interface LetterPath {
  /** The character itself, e.g. "A" or "a". */
  glyph: string;
  /** Display label — same as glyph but explicit for non-Latin extensions. */
  label: string;
  /** Phonetic hint shown under the letter, e.g. "/ay/". */
  phonetic?: string;
  /** Word example used by TTS, e.g. "A is for Apple". */
  exampleWord?: string;
  exampleEmoji?: string;
  /** Strokes the kid must draw in order. */
  strokes: LetterStroke[];
  /** SVG viewBox dimensions — kept square at 200×200 across the set. */
  width: number;
  height: number;
  /** Optional positive number of viewBox units to shift the letter UP at
   *  render time. Used for lowercase x-height letters (a, c, e, …) that
   *  share a typographic baseline with ascenders (b, d, f, h, …) but
   *  individually look bottom-heavy in a square trace canvas. The shift
   *  is applied visually AND to the pointer mapping so the kid's draws
   *  still align with the reference samples. Default 0 (no shift). */
  verticalShift?: number;
}

const SQ = { width: 200, height: 200 } as const;

// ──────────────────────────────────────────────────────────────────────────
//  UPPERCASE A–Z
// ──────────────────────────────────────────────────────────────────────────

export const LETTER_A_UPPER: LetterPath = {
  glyph: "A",
  label: "A",
  phonetic: "/ay/",
  exampleWord: "A is for Apple",
  exampleEmoji: "🍎",
  ...SQ,
  strokes: [
    { d: "M 100 30 L 40 170", arrowHint: { x: 86, y: 18, angle: 113 } },
    { d: "M 100 30 L 160 170", arrowHint: { x: 114, y: 18, angle: 67 } },
    { d: "M 65 115 L 135 115", arrowHint: { x: 50, y: 115, angle: 0 } },
  ],
};

export const LETTER_B_UPPER: LetterPath = {
  glyph: "B",
  label: "B",
  phonetic: "/buh/",
  exampleWord: "B is for Ball",
  exampleEmoji: "⚽",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 55 30 C 145 30, 145 95, 55 100", arrowHint: { x: 70, y: 22, angle: 0 } },
    { d: "M 55 100 C 155 100, 155 170, 55 170", arrowHint: { x: 70, y: 95, angle: 0 } },
  ],
};

export const LETTER_C_UPPER: LetterPath = {
  glyph: "C",
  label: "C",
  phonetic: "/kuh/",
  exampleWord: "C is for Cat",
  exampleEmoji: "🐱",
  ...SQ,
  strokes: [
    {
      d: "M 165 65 C 130 30, 60 35, 50 100 C 60 165, 130 170, 165 135",
      arrowHint: { x: 175, y: 55, angle: 180 },
    },
  ],
};

export const LETTER_D_UPPER: LetterPath = {
  glyph: "D",
  label: "D",
  phonetic: "/duh/",
  exampleWord: "D is for Dog",
  exampleEmoji: "🐶",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 55 30 C 160 30, 160 170, 55 170", arrowHint: { x: 70, y: 22, angle: 0 } },
  ],
};

export const LETTER_E_UPPER: LetterPath = {
  glyph: "E",
  label: "E",
  phonetic: "/eh/",
  exampleWord: "E is for Egg",
  exampleEmoji: "🥚",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 55 30 L 155 30", arrowHint: { x: 50, y: 18, angle: 0 } },
    { d: "M 55 100 L 135 100", arrowHint: { x: 40, y: 100, angle: 0 } },
    { d: "M 55 170 L 155 170", arrowHint: { x: 40, y: 175, angle: 0 } },
  ],
};

export const LETTER_F_UPPER: LetterPath = {
  glyph: "F",
  label: "F",
  phonetic: "/fuh/",
  exampleWord: "F is for Fish",
  exampleEmoji: "🐟",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 55 30 L 155 30", arrowHint: { x: 50, y: 18, angle: 0 } },
    { d: "M 55 100 L 135 100", arrowHint: { x: 40, y: 100, angle: 0 } },
  ],
};

export const LETTER_G_UPPER: LetterPath = {
  glyph: "G",
  label: "G",
  phonetic: "/guh/",
  exampleWord: "G is for Goat",
  exampleEmoji: "🐐",
  ...SQ,
  strokes: [
    {
      d: "M 165 65 C 130 30, 60 35, 50 100 C 60 165, 140 170, 165 130 L 165 100 L 115 100",
      arrowHint: { x: 175, y: 55, angle: 180 },
    },
  ],
};

export const LETTER_H_UPPER: LetterPath = {
  glyph: "H",
  label: "H",
  phonetic: "/huh/",
  exampleWord: "H is for Hat",
  exampleEmoji: "🎩",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 145 30 L 145 170", arrowHint: { x: 160, y: 25, angle: 90 } },
    { d: "M 55 100 L 145 100", arrowHint: { x: 40, y: 100, angle: 0 } },
  ],
};

export const LETTER_I_UPPER: LetterPath = {
  glyph: "I",
  label: "I",
  phonetic: "/eye/",
  exampleWord: "I is for Ice",
  exampleEmoji: "🧊",
  ...SQ,
  strokes: [
    { d: "M 60 30 L 140 30", arrowHint: { x: 50, y: 22, angle: 0 } },
    { d: "M 100 30 L 100 170", arrowHint: { x: 100, y: 22, angle: 90 } },
    { d: "M 60 170 L 140 170", arrowHint: { x: 50, y: 178, angle: 0 } },
  ],
};

export const LETTER_J_UPPER: LetterPath = {
  glyph: "J",
  label: "J",
  phonetic: "/juh/",
  exampleWord: "J is for Jam",
  exampleEmoji: "🍓",
  ...SQ,
  strokes: [
    { d: "M 70 30 L 150 30", arrowHint: { x: 60, y: 22, angle: 0 } },
    {
      d: "M 110 30 L 110 140 C 110 175, 50 175, 45 145",
      arrowHint: { x: 110, y: 22, angle: 90 },
    },
  ],
};

export const LETTER_K_UPPER: LetterPath = {
  glyph: "K",
  label: "K",
  phonetic: "/kuh/",
  exampleWord: "K is for Kite",
  exampleEmoji: "🪁",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 150 30 L 55 100", arrowHint: { x: 162, y: 25, angle: 220 } },
    { d: "M 55 100 L 150 170", arrowHint: { x: 40, y: 100, angle: 45 } },
  ],
};

export const LETTER_L_UPPER: LetterPath = {
  glyph: "L",
  label: "L",
  phonetic: "/luh/",
  exampleWord: "L is for Lion",
  exampleEmoji: "🦁",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 55 170 L 150 170", arrowHint: { x: 40, y: 178, angle: 0 } },
  ],
};

export const LETTER_M_UPPER: LetterPath = {
  glyph: "M",
  label: "M",
  phonetic: "/muh/",
  exampleWord: "M is for Mango",
  exampleEmoji: "🥭",
  ...SQ,
  strokes: [
    { d: "M 40 30 L 40 170", arrowHint: { x: 28, y: 25, angle: 90 } },
    { d: "M 40 30 L 100 110", arrowHint: { x: 35, y: 22, angle: 53 } },
    { d: "M 100 110 L 160 30", arrowHint: { x: 100, y: 115, angle: -53 } },
    { d: "M 160 30 L 160 170", arrowHint: { x: 172, y: 25, angle: 90 } },
  ],
};

export const LETTER_N_UPPER: LetterPath = {
  glyph: "N",
  label: "N",
  phonetic: "/nuh/",
  exampleWord: "N is for Nest",
  exampleEmoji: "🪺",
  ...SQ,
  strokes: [
    { d: "M 50 30 L 50 170", arrowHint: { x: 38, y: 25, angle: 90 } },
    { d: "M 50 30 L 150 170", arrowHint: { x: 45, y: 22, angle: 60 } },
    { d: "M 150 30 L 150 170", arrowHint: { x: 162, y: 25, angle: 90 } },
  ],
};

export const LETTER_O_UPPER: LetterPath = {
  glyph: "O",
  label: "O",
  phonetic: "/oh/",
  exampleWord: "O is for Owl",
  exampleEmoji: "🦉",
  ...SQ,
  strokes: [
    {
      d: "M 100 30 Q 30 30, 30 100 Q 30 170, 100 170 Q 170 170, 170 100 Q 170 30, 100 30",
      arrowHint: { x: 100, y: 22, angle: 180 },
    },
  ],
};

export const LETTER_P_UPPER: LetterPath = {
  glyph: "P",
  label: "P",
  phonetic: "/puh/",
  exampleWord: "P is for Parrot",
  exampleEmoji: "🦜",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 55 30 C 150 30, 150 100, 55 100", arrowHint: { x: 70, y: 22, angle: 0 } },
  ],
};

export const LETTER_Q_UPPER: LetterPath = {
  glyph: "Q",
  label: "Q",
  phonetic: "/kwuh/",
  exampleWord: "Q is for Queen",
  exampleEmoji: "👑",
  ...SQ,
  strokes: [
    {
      d: "M 100 30 Q 30 30, 30 100 Q 30 170, 100 170 Q 170 170, 170 100 Q 170 30, 100 30",
      arrowHint: { x: 100, y: 22, angle: 180 },
    },
    { d: "M 130 130 L 175 175", arrowHint: { x: 125, y: 125, angle: 45 } },
  ],
};

export const LETTER_R_UPPER: LetterPath = {
  glyph: "R",
  label: "R",
  phonetic: "/ruh/",
  exampleWord: "R is for Rabbit",
  exampleEmoji: "🐰",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 55 30 C 150 30, 150 100, 55 100", arrowHint: { x: 70, y: 22, angle: 0 } },
    { d: "M 95 100 L 155 170", arrowHint: { x: 95, y: 100, angle: 50 } },
  ],
};

export const LETTER_S_UPPER: LetterPath = {
  glyph: "S",
  label: "S",
  phonetic: "/suh/",
  exampleWord: "S is for Sun",
  exampleEmoji: "☀️",
  ...SQ,
  strokes: [
    {
      d: "M 160 50 C 130 25, 50 30, 50 70 C 50 105, 150 105, 150 130 C 150 165, 65 175, 40 145",
      arrowHint: { x: 170, y: 50, angle: 180 },
    },
  ],
};

export const LETTER_T_UPPER: LetterPath = {
  glyph: "T",
  label: "T",
  phonetic: "/tuh/",
  exampleWord: "T is for Tree",
  exampleEmoji: "🌳",
  ...SQ,
  strokes: [
    { d: "M 40 30 L 160 30", arrowHint: { x: 30, y: 22, angle: 0 } },
    { d: "M 100 30 L 100 170", arrowHint: { x: 110, y: 25, angle: 90 } },
  ],
};

export const LETTER_U_UPPER: LetterPath = {
  glyph: "U",
  label: "U",
  phonetic: "/uh/",
  exampleWord: "U is for Umbrella",
  exampleEmoji: "☂️",
  ...SQ,
  strokes: [
    {
      d: "M 50 30 L 50 130 C 50 175, 150 175, 150 130 L 150 30",
      arrowHint: { x: 38, y: 25, angle: 90 },
    },
  ],
};

export const LETTER_V_UPPER: LetterPath = {
  glyph: "V",
  label: "V",
  phonetic: "/vuh/",
  exampleWord: "V is for Violin",
  exampleEmoji: "🎻",
  ...SQ,
  strokes: [
    { d: "M 40 30 L 100 170", arrowHint: { x: 28, y: 22, angle: 67 } },
    { d: "M 160 30 L 100 170", arrowHint: { x: 172, y: 22, angle: 113 } },
  ],
};

export const LETTER_W_UPPER: LetterPath = {
  glyph: "W",
  label: "W",
  phonetic: "/wuh/",
  exampleWord: "W is for Whale",
  exampleEmoji: "🐳",
  ...SQ,
  strokes: [
    { d: "M 25 30 L 65 170", arrowHint: { x: 15, y: 22, angle: 70 } },
    { d: "M 65 170 L 100 70", arrowHint: { x: 65, y: 178, angle: -67 } },
    { d: "M 100 70 L 135 170", arrowHint: { x: 100, y: 65, angle: 67 } },
    { d: "M 135 170 L 175 30", arrowHint: { x: 135, y: 178, angle: -70 } },
  ],
};

export const LETTER_X_UPPER: LetterPath = {
  glyph: "X",
  label: "X",
  phonetic: "/ks/",
  exampleWord: "X is for Xylophone",
  exampleEmoji: "🎼",
  ...SQ,
  strokes: [
    { d: "M 40 30 L 160 170", arrowHint: { x: 28, y: 22, angle: 50 } },
    { d: "M 160 30 L 40 170", arrowHint: { x: 172, y: 22, angle: 130 } },
  ],
};

export const LETTER_Y_UPPER: LetterPath = {
  glyph: "Y",
  label: "Y",
  phonetic: "/yuh/",
  exampleWord: "Y is for Yak",
  exampleEmoji: "🐃",
  ...SQ,
  strokes: [
    { d: "M 40 30 L 100 100", arrowHint: { x: 28, y: 22, angle: 47 } },
    { d: "M 160 30 L 100 100", arrowHint: { x: 172, y: 22, angle: 133 } },
    { d: "M 100 100 L 100 170", arrowHint: { x: 100, y: 105, angle: 90 } },
  ],
};

export const LETTER_Z_UPPER: LetterPath = {
  glyph: "Z",
  label: "Z",
  phonetic: "/zuh/",
  exampleWord: "Z is for Zebra",
  exampleEmoji: "🦓",
  ...SQ,
  strokes: [
    { d: "M 40 30 L 160 30", arrowHint: { x: 28, y: 22, angle: 0 } },
    { d: "M 160 30 L 40 170", arrowHint: { x: 168, y: 30, angle: 130 } },
    { d: "M 40 170 L 160 170", arrowHint: { x: 28, y: 178, angle: 0 } },
  ],
};

// ──────────────────────────────────────────────────────────────────────────
//  LOWERCASE a–z
// ──────────────────────────────────────────────────────────────────────────

export const LETTER_A_LOWER: LetterPath = {
  glyph: "a",
  label: "a",
  phonetic: "/a/",
  exampleWord: "a is for apple",
  exampleEmoji: "🍎",
  ...SQ,
  // Bowl spans y=60..165 (centre 112) — shift up so it sits in the
  // square canvas's visual centre instead of looking bottom-heavy.
  verticalShift: 12,
  strokes: [
    {
      d: "M 140 90 C 140 60, 60 60, 60 110 C 60 160, 140 160, 140 130",
      arrowHint: { x: 100, y: 35, angle: 180 },
    },
    { d: "M 140 90 L 140 165", arrowHint: { x: 175, y: 130, angle: 90 } },
  ],
};

export const LETTER_B_LOWER: LetterPath = {
  glyph: "b",
  label: "b",
  phonetic: "/buh/",
  exampleWord: "b is for ball",
  exampleEmoji: "⚽",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    {
      d: "M 55 100 C 150 100, 150 170, 55 170",
      arrowHint: { x: 70, y: 95, angle: 0 },
    },
  ],
};

export const LETTER_C_LOWER: LetterPath = {
  glyph: "c",
  label: "c",
  phonetic: "/kuh/",
  exampleWord: "c is for cat",
  exampleEmoji: "🐱",
  ...SQ,
  verticalShift: 10,
  strokes: [
    {
      d: "M 155 90 C 130 65, 60 65, 50 115 C 60 165, 130 170, 155 140",
      arrowHint: { x: 165, y: 80, angle: 180 },
    },
  ],
};

export const LETTER_D_LOWER: LetterPath = {
  glyph: "d",
  label: "d",
  phonetic: "/duh/",
  exampleWord: "d is for dog",
  exampleEmoji: "🐶",
  ...SQ,
  strokes: [
    {
      d: "M 130 90 C 130 70, 60 70, 60 115 C 60 160, 130 160, 130 135",
      arrowHint: { x: 100, y: 65, angle: 180 },
    },
    { d: "M 145 30 L 145 170", arrowHint: { x: 158, y: 25, angle: 90 } },
  ],
};

export const LETTER_E_LOWER: LetterPath = {
  glyph: "e",
  label: "e",
  phonetic: "/eh/",
  exampleWord: "e is for elephant",
  exampleEmoji: "🐘",
  ...SQ,
  verticalShift: 18,
  strokes: [
    {
      d: "M 50 115 L 150 115 C 150 80, 70 65, 55 105 C 40 165, 130 175, 160 140",
      arrowHint: { x: 40, y: 115, angle: 0 },
    },
  ],
};

export const LETTER_F_LOWER: LetterPath = {
  glyph: "f",
  label: "f",
  phonetic: "/fuh/",
  exampleWord: "f is for fish",
  exampleEmoji: "🐟",
  ...SQ,
  strokes: [
    {
      d: "M 140 60 C 140 30, 80 25, 80 60 L 80 170",
      arrowHint: { x: 150, y: 55, angle: 180 },
    },
    { d: "M 50 90 L 120 90", arrowHint: { x: 40, y: 90, angle: 0 } },
  ],
};

export const LETTER_G_LOWER: LetterPath = {
  glyph: "g",
  label: "g",
  phonetic: "/guh/",
  exampleWord: "g is for goat",
  exampleEmoji: "🐐",
  ...SQ,
  // Bowl + descender shifted up 25 px so the letter's visual centre
  // sits near viewBox y=107 instead of y=132 — looks centred in the
  // square trace canvas.
  strokes: [
    {
      d: "M 145 65 C 145 45, 65 45, 65 90 C 65 135, 145 135, 145 105",
      arrowHint: { x: 100, y: 40, angle: 180 },
    },
    {
      d: "M 145 65 L 145 140 C 145 170, 75 170, 60 150",
      arrowHint: { x: 158, y: 60, angle: 90 },
    },
  ],
};

export const LETTER_H_LOWER: LetterPath = {
  glyph: "h",
  label: "h",
  phonetic: "/huh/",
  exampleWord: "h is for hat",
  exampleEmoji: "🎩",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    {
      d: "M 55 110 C 55 80, 145 80, 145 110 L 145 170",
      arrowHint: { x: 70, y: 105, angle: 0 },
    },
  ],
};

export const LETTER_I_LOWER: LetterPath = {
  glyph: "i",
  label: "i",
  phonetic: "/ih/",
  exampleWord: "i is for igloo",
  exampleEmoji: "🏠",
  ...SQ,
  verticalShift: 7,
  strokes: [
    { d: "M 100 45 L 100 55", arrowHint: { x: 100, y: 38, angle: 90 } },
    { d: "M 100 80 L 100 170", arrowHint: { x: 100, y: 75, angle: 90 } },
  ],
};

export const LETTER_J_LOWER: LetterPath = {
  glyph: "j",
  label: "j",
  phonetic: "/juh/",
  exampleWord: "j is for jug",
  exampleEmoji: "🫗",
  ...SQ,
  // Dot + stem + hook shifted up 20 px so descender bottom lands at
  // y=175 instead of y=195 — visually centred in the square canvas.
  strokes: [
    { d: "M 110 25 L 110 35", arrowHint: { x: 110, y: 18, angle: 90 } },
    {
      d: "M 110 60 L 110 145 C 110 175, 50 175, 40 150",
      arrowHint: { x: 110, y: 55, angle: 90 },
    },
  ],
};

export const LETTER_K_LOWER: LetterPath = {
  glyph: "k",
  label: "k",
  phonetic: "/kuh/",
  exampleWord: "k is for key",
  exampleEmoji: "🔑",
  ...SQ,
  strokes: [
    { d: "M 55 30 L 55 170", arrowHint: { x: 40, y: 25, angle: 90 } },
    { d: "M 145 90 L 55 130", arrowHint: { x: 158, y: 85, angle: 200 } },
    { d: "M 80 117 L 145 170", arrowHint: { x: 80, y: 117, angle: 50 } },
  ],
};

export const LETTER_L_LOWER: LetterPath = {
  glyph: "l",
  label: "l",
  phonetic: "/luh/",
  exampleWord: "l is for lion",
  exampleEmoji: "🦁",
  ...SQ,
  strokes: [
    { d: "M 100 30 L 100 170", arrowHint: { x: 100, y: 25, angle: 90 } },
  ],
};

export const LETTER_M_LOWER: LetterPath = {
  glyph: "m",
  label: "m",
  phonetic: "/muh/",
  exampleWord: "m is for moon",
  exampleEmoji: "🌙",
  ...SQ,
  verticalShift: 20,
  strokes: [
    { d: "M 40 80 L 40 170", arrowHint: { x: 28, y: 75, angle: 90 } },
    {
      d: "M 40 110 C 40 70, 100 70, 100 110 L 100 170",
      arrowHint: { x: 50, y: 100, angle: 0 },
    },
    {
      d: "M 100 110 C 100 70, 160 70, 160 110 L 160 170",
      arrowHint: { x: 110, y: 100, angle: 0 },
    },
  ],
};

export const LETTER_N_LOWER: LetterPath = {
  glyph: "n",
  label: "n",
  phonetic: "/nuh/",
  exampleWord: "n is for nest",
  exampleEmoji: "🪺",
  ...SQ,
  verticalShift: 20,
  strokes: [
    { d: "M 55 80 L 55 170", arrowHint: { x: 40, y: 75, angle: 90 } },
    {
      d: "M 55 110 C 55 70, 145 70, 145 110 L 145 170",
      arrowHint: { x: 70, y: 100, angle: 0 },
    },
  ],
};

export const LETTER_O_LOWER: LetterPath = {
  glyph: "o",
  label: "o",
  phonetic: "/oh/",
  exampleWord: "o is for orange",
  exampleEmoji: "🍊",
  ...SQ,
  verticalShift: 15,
  strokes: [
    {
      d: "M 100 70 Q 50 70, 50 115 Q 50 160, 100 160 Q 150 160, 150 115 Q 150 70, 100 70",
      arrowHint: { x: 100, y: 65, angle: 180 },
    },
  ],
};

export const LETTER_P_LOWER: LetterPath = {
  glyph: "p",
  label: "p",
  phonetic: "/puh/",
  exampleWord: "p is for pen",
  exampleEmoji: "🖊️",
  ...SQ,
  // Body + descender shifted up 30 px — descender ends at y=165 instead
  // of y=195 so the letter sits centred in the square viewBox.
  strokes: [
    { d: "M 55 50 L 55 165", arrowHint: { x: 40, y: 45, angle: 90 } },
    {
      d: "M 55 70 C 150 50, 150 115, 55 110",
      arrowHint: { x: 70, y: 65, angle: 0 },
    },
  ],
};

export const LETTER_Q_LOWER: LetterPath = {
  glyph: "q",
  label: "q",
  phonetic: "/kwuh/",
  exampleWord: "q is for queen",
  exampleEmoji: "👑",
  ...SQ,
  // Bowl + descender shifted up 25 px so the visual centre sits near
  // viewBox y=107 rather than y=132 — centred in the square canvas.
  strokes: [
    {
      d: "M 130 75 C 130 45, 60 45, 60 90 C 60 135, 130 135, 130 105",
      arrowHint: { x: 100, y: 40, angle: 180 },
    },
    {
      d: "M 145 65 L 145 150 C 145 170, 165 170, 175 150",
      arrowHint: { x: 158, y: 60, angle: 90 },
    },
  ],
};

export const LETTER_R_LOWER: LetterPath = {
  glyph: "r",
  label: "r",
  phonetic: "/ruh/",
  exampleWord: "r is for rabbit",
  exampleEmoji: "🐰",
  ...SQ,
  verticalShift: 22,
  strokes: [
    { d: "M 55 80 L 55 170", arrowHint: { x: 40, y: 75, angle: 90 } },
    {
      d: "M 55 100 C 75 75, 130 75, 145 95",
      arrowHint: { x: 70, y: 95, angle: 0 },
    },
  ],
};

export const LETTER_S_LOWER: LetterPath = {
  glyph: "s",
  label: "s",
  phonetic: "/suh/",
  exampleWord: "s is for snake",
  exampleEmoji: "🐍",
  ...SQ,
  verticalShift: 20,
  strokes: [
    {
      d: "M 145 90 C 130 70, 65 70, 65 95 C 65 115, 140 115, 140 140 C 140 165, 70 170, 55 145",
      arrowHint: { x: 158, y: 90, angle: 180 },
    },
  ],
};

export const LETTER_T_LOWER: LetterPath = {
  glyph: "t",
  label: "t",
  phonetic: "/tuh/",
  exampleWord: "t is for tree",
  exampleEmoji: "🌳",
  ...SQ,
  verticalShift: 12,
  strokes: [
    {
      d: "M 90 50 L 90 150 C 90 170, 130 175, 145 165",
      arrowHint: { x: 90, y: 45, angle: 90 },
    },
    { d: "M 60 90 L 130 90", arrowHint: { x: 50, y: 90, angle: 0 } },
  ],
};

export const LETTER_U_LOWER: LetterPath = {
  glyph: "u",
  label: "u",
  phonetic: "/uh/",
  exampleWord: "u is for umbrella",
  exampleEmoji: "☂️",
  ...SQ,
  verticalShift: 27,
  strokes: [
    {
      d: "M 55 80 L 55 130 C 55 165, 145 165, 145 130 L 145 175",
      arrowHint: { x: 40, y: 75, angle: 90 },
    },
  ],
};

export const LETTER_V_LOWER: LetterPath = {
  glyph: "v",
  label: "v",
  phonetic: "/vuh/",
  exampleWord: "v is for van",
  exampleEmoji: "🚐",
  ...SQ,
  verticalShift: 25,
  strokes: [
    { d: "M 50 80 L 100 170", arrowHint: { x: 40, y: 75, angle: 67 } },
    { d: "M 150 80 L 100 170", arrowHint: { x: 162, y: 75, angle: 113 } },
  ],
};

export const LETTER_W_LOWER: LetterPath = {
  glyph: "w",
  label: "w",
  phonetic: "/wuh/",
  exampleWord: "w is for whale",
  exampleEmoji: "🐳",
  ...SQ,
  verticalShift: 22,
  strokes: [
    { d: "M 30 80 L 60 170", arrowHint: { x: 22, y: 75, angle: 75 } },
    { d: "M 60 170 L 100 100", arrowHint: { x: 60, y: 178, angle: -60 } },
    { d: "M 100 100 L 140 170", arrowHint: { x: 100, y: 95, angle: 60 } },
    { d: "M 140 170 L 170 80", arrowHint: { x: 140, y: 178, angle: -75 } },
  ],
};

export const LETTER_X_LOWER: LetterPath = {
  glyph: "x",
  label: "x",
  phonetic: "/ks/",
  exampleWord: "x is for box",
  exampleEmoji: "📦",
  ...SQ,
  verticalShift: 25,
  strokes: [
    { d: "M 50 80 L 150 170", arrowHint: { x: 40, y: 75, angle: 47 } },
    { d: "M 150 80 L 50 170", arrowHint: { x: 162, y: 75, angle: 133 } },
  ],
};

export const LETTER_Y_LOWER: LetterPath = {
  glyph: "y",
  label: "y",
  phonetic: "/yuh/",
  exampleWord: "y is for yo-yo",
  exampleEmoji: "🪀",
  ...SQ,
  // Body + descender shifted up 30 px — was bottom-heavy in the square
  // viewBox because the descender added 65 px below the V. Now centres
  // around y=107, matching the visual centre of the canvas.
  strokes: [
    { d: "M 55 50 L 100 100", arrowHint: { x: 45, y: 45, angle: 47 } },
    {
      d: "M 145 50 L 100 100 L 60 165",
      arrowHint: { x: 158, y: 45, angle: 135 },
    },
  ],
};

export const LETTER_Z_LOWER: LetterPath = {
  glyph: "z",
  label: "z",
  phonetic: "/zuh/",
  exampleWord: "z is for zebra",
  exampleEmoji: "🦓",
  ...SQ,
  verticalShift: 25,
  strokes: [
    { d: "M 50 80 L 145 80", arrowHint: { x: 40, y: 75, angle: 0 } },
    { d: "M 145 80 L 50 170", arrowHint: { x: 152, y: 75, angle: 130 } },
    { d: "M 50 170 L 145 170", arrowHint: { x: 40, y: 178, angle: 0 } },
  ],
};

// ──────────────────────────────────────────────────────────────────────────
//  Lookup map + helpers
// ──────────────────────────────────────────────────────────────────────────

export const ENGLISH_UPPERCASE: Record<string, LetterPath> = {
  A: LETTER_A_UPPER, B: LETTER_B_UPPER, C: LETTER_C_UPPER, D: LETTER_D_UPPER,
  E: LETTER_E_UPPER, F: LETTER_F_UPPER, G: LETTER_G_UPPER, H: LETTER_H_UPPER,
  I: LETTER_I_UPPER, J: LETTER_J_UPPER, K: LETTER_K_UPPER, L: LETTER_L_UPPER,
  M: LETTER_M_UPPER, N: LETTER_N_UPPER, O: LETTER_O_UPPER, P: LETTER_P_UPPER,
  Q: LETTER_Q_UPPER, R: LETTER_R_UPPER, S: LETTER_S_UPPER, T: LETTER_T_UPPER,
  U: LETTER_U_UPPER, V: LETTER_V_UPPER, W: LETTER_W_UPPER, X: LETTER_X_UPPER,
  Y: LETTER_Y_UPPER, Z: LETTER_Z_UPPER,
};

export const ENGLISH_LOWERCASE: Record<string, LetterPath> = {
  a: LETTER_A_LOWER, b: LETTER_B_LOWER, c: LETTER_C_LOWER, d: LETTER_D_LOWER,
  e: LETTER_E_LOWER, f: LETTER_F_LOWER, g: LETTER_G_LOWER, h: LETTER_H_LOWER,
  i: LETTER_I_LOWER, j: LETTER_J_LOWER, k: LETTER_K_LOWER, l: LETTER_L_LOWER,
  m: LETTER_M_LOWER, n: LETTER_N_LOWER, o: LETTER_O_LOWER, p: LETTER_P_LOWER,
  q: LETTER_Q_LOWER, r: LETTER_R_LOWER, s: LETTER_S_LOWER, t: LETTER_T_LOWER,
  u: LETTER_U_LOWER, v: LETTER_V_LOWER, w: LETTER_W_LOWER, x: LETTER_X_LOWER,
  y: LETTER_Y_LOWER, z: LETTER_Z_LOWER,
};

export const ENGLISH_LETTERS: Record<string, LetterPath> = {
  ...ENGLISH_UPPERCASE,
  ...ENGLISH_LOWERCASE,
};

export const UPPERCASE_LIST: LetterPath[] = Object.values(ENGLISH_UPPERCASE);
export const LOWERCASE_LIST: LetterPath[] = Object.values(ENGLISH_LOWERCASE);

export function getEnglishLetter(glyph: string): LetterPath | undefined {
  return ENGLISH_LETTERS[glyph];
}
