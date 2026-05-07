/**
 * Digit stroke data 0–9, authored against the same 200×200 viewBox as the
 * English alphabet so the tracing engine renders them at identical scale.
 *
 * Stroke order follows standard Pakistani-school worksheet conventions
 * (top-to-bottom, left-to-right). Multi-stroke numbers (1, 4, 5, 7) split
 * into the natural pen-lifts kids learn at KG / Class 1.
 */

import type { LetterPath } from "./english";

const SQ = { width: 200, height: 200 } as const;

export const DIGIT_0: LetterPath = {
  glyph: "0",
  label: "0",
  phonetic: "/zero/",
  exampleWord: "Zero",
  exampleEmoji: "🥚",
  ...SQ,
  strokes: [
    {
      d: "M 100 30 Q 30 30, 30 100 Q 30 170, 100 170 Q 170 170, 170 100 Q 170 30, 100 30",
      arrowHint: { x: 100, y: 22, angle: 180 },
    },
  ],
};

export const DIGIT_1: LetterPath = {
  glyph: "1",
  label: "1",
  phonetic: "/one/",
  exampleWord: "One",
  exampleEmoji: "1️⃣",
  ...SQ,
  strokes: [
    // Slanted top flag — start at left, go up to the apex.
    { d: "M 60 60 L 100 30", arrowHint: { x: 50, y: 65, angle: -37 } },
    // Vertical stem.
    { d: "M 100 30 L 100 170", arrowHint: { x: 100, y: 25, angle: 90 } },
    // Base line.
    { d: "M 60 170 L 140 170", arrowHint: { x: 50, y: 178, angle: 0 } },
  ],
};

export const DIGIT_2: LetterPath = {
  glyph: "2",
  label: "2",
  phonetic: "/two/",
  exampleWord: "Two",
  exampleEmoji: "2️⃣",
  ...SQ,
  strokes: [
    {
      d: "M 50 60 C 60 25, 150 25, 150 70 C 150 95, 60 130, 40 170 L 165 170",
      arrowHint: { x: 40, y: 65, angle: 0 },
    },
  ],
};

export const DIGIT_3: LetterPath = {
  glyph: "3",
  label: "3",
  phonetic: "/three/",
  exampleWord: "Three",
  exampleEmoji: "3️⃣",
  ...SQ,
  strokes: [
    {
      d: "M 50 50 C 70 25, 145 25, 145 65 C 145 90, 80 100, 100 100 C 80 100, 145 110, 145 135 C 145 175, 70 175, 50 150",
      arrowHint: { x: 40, y: 50, angle: 0 },
    },
  ],
};

export const DIGIT_4: LetterPath = {
  glyph: "4",
  label: "4",
  phonetic: "/four/",
  exampleWord: "Four",
  exampleEmoji: "4️⃣",
  ...SQ,
  strokes: [
    // Diagonal down-left from upper-right of the stem.
    { d: "M 130 30 L 30 130", arrowHint: { x: 138, y: 25, angle: 135 } },
    // Horizontal cross-bar.
    { d: "M 30 130 L 165 130", arrowHint: { x: 22, y: 138, angle: 0 } },
    // Stem from top to bottom.
    { d: "M 130 30 L 130 170", arrowHint: { x: 142, y: 25, angle: 90 } },
  ],
};

export const DIGIT_5: LetterPath = {
  glyph: "5",
  label: "5",
  phonetic: "/five/",
  exampleWord: "Five",
  exampleEmoji: "5️⃣",
  ...SQ,
  strokes: [
    // Vertical + bottom curve in one continuous motion (bottom curve first).
    {
      d: "M 50 100 C 80 80, 150 90, 150 130 C 150 175, 70 175, 45 150",
      arrowHint: { x: 40, y: 100, angle: 90 },
    },
    // Top horizontal line + the short stub down to the curve start.
    {
      d: "M 150 30 L 50 30 L 50 100",
      arrowHint: { x: 158, y: 25, angle: 180 },
    },
  ],
};

export const DIGIT_6: LetterPath = {
  glyph: "6",
  label: "6",
  phonetic: "/six/",
  exampleWord: "Six",
  exampleEmoji: "6️⃣",
  ...SQ,
  strokes: [
    {
      d: "M 150 50 C 130 25, 60 30, 50 100 C 40 165, 145 175, 150 130 C 150 95, 80 90, 50 110",
      arrowHint: { x: 158, y: 50, angle: 180 },
    },
  ],
};

export const DIGIT_7: LetterPath = {
  glyph: "7",
  label: "7",
  phonetic: "/seven/",
  exampleWord: "Seven",
  exampleEmoji: "7️⃣",
  ...SQ,
  strokes: [
    { d: "M 40 30 L 160 30", arrowHint: { x: 30, y: 22, angle: 0 } },
    { d: "M 160 30 L 80 170", arrowHint: { x: 168, y: 30, angle: 110 } },
  ],
};

export const DIGIT_8: LetterPath = {
  glyph: "8",
  label: "8",
  phonetic: "/eight/",
  exampleWord: "Eight",
  exampleEmoji: "8️⃣",
  ...SQ,
  strokes: [
    // Continuous figure-eight: top loop → bottom loop → close.
    {
      d: "M 100 90 C 50 90, 50 30, 100 30 C 150 30, 150 90, 100 90 C 50 90, 40 170, 100 170 C 160 170, 150 90, 100 90",
      arrowHint: { x: 100, y: 85, angle: 180 },
    },
  ],
};

export const DIGIT_9: LetterPath = {
  glyph: "9",
  label: "9",
  phonetic: "/nine/",
  exampleWord: "Nine",
  exampleEmoji: "9️⃣",
  ...SQ,
  strokes: [
    {
      d: "M 150 90 C 150 50, 50 50, 50 90 C 50 130, 130 130, 150 90 L 150 170",
      arrowHint: { x: 158, y: 85, angle: 180 },
    },
  ],
};

export const DIGITS: Record<string, LetterPath> = {
  "0": DIGIT_0, "1": DIGIT_1, "2": DIGIT_2, "3": DIGIT_3, "4": DIGIT_4,
  "5": DIGIT_5, "6": DIGIT_6, "7": DIGIT_7, "8": DIGIT_8, "9": DIGIT_9,
};

export const DIGITS_LIST: LetterPath[] = Object.values(DIGITS);

export function getDigit(glyph: string): LetterPath | undefined {
  return DIGITS[glyph];
}
