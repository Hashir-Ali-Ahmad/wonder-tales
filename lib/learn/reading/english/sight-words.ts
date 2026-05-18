/**
 * Sight Words — Module 4 of the English Reading Ladder.
 *
 * 50 high-frequency words from the Dolch pre-K + K + 1st-grade list +
 * Fry first-100 — the words a kid must recognise on sight (most can't
 * be sounded out phonetically: "the", "was", "said", "of"). These are
 * the joints of English; once they're automatic, reading speed jumps.
 *
 * Pattern: kid hears the target word via TTS + sees it big in the
 * middle → taps the matching word from 4 options (target + 3
 * randomly-chosen distractors from the same deck).
 *
 * Distractors are picked deterministically from the deck so the
 * puzzle is the same on every visit (kid builds memory, not luck).
 */

export interface SightWord {
  /** Position 1..50. */
  number: number;
  /** The sight word itself. */
  word: string;
  /** Short example sentence shown once the kid picks correctly —
   *  reinforces meaning in context. */
  exampleSentence: string;
  /** Theme colour. */
  color: string;
}

/** Cycle 5 theme colours across the deck so it doesn't feel monotone. */
const COLORS = ["#DC2626", "#F59E0B", "#16A34A", "#0EA5E9", "#7C3AED"];

function build(
  start: number,
  rows: Array<[string, string]>,
): SightWord[] {
  return rows.map(([word, exampleSentence], i) => ({
    number: start + i,
    word,
    exampleSentence,
    color: COLORS[(start - 1 + i) % COLORS.length],
  }));
}

export const SIGHT_WORDS: SightWord[] = [
  ...build(1, [
    ["the", "The cat sits on the mat."],
    ["a", "I have a pen."],
    ["and", "Mom and Dad love me."],
    ["to", "We go to school."],
    ["is", "Dad is at home."],
    ["you", "You are kind."],
    ["that", "That is my book."],
    ["it", "It is hot today."],
    ["he", "He is my brother."],
    ["of", "I drink a cup of milk."],
    ["was", "The cake was big."],
    ["for", "This pen is for you."],
    ["on", "The mat is on the floor."],
    ["are", "We are happy."],
    ["as", "Run as fast as me."],
    ["with", "Come with us."],
    ["his", "That is his hat."],
    ["they", "They love mangoes."],
    ["I", "I love my mom."],
    ["at", "I am at home."],
    ["be", "Be kind to all."],
    ["this", "This is my pen."],
    ["have", "I have a dog."],
    ["from", "A gift from Dad."],
    ["or", "Tea or milk?"],
    ["by", "Sit by me."],
    ["one", "I have one cat."],
    ["had", "He had a hat."],
    ["not", "Do not run."],
    ["but", "Small but smart."],
    ["what", "What is your name?"],
    ["all", "All kids can read."],
    ["were", "We were happy."],
    ["we", "We pray together."],
    ["when", "When do we eat?"],
    ["your", "What is your name?"],
    ["can", "I can run fast."],
    ["said", "Mom said go to bed."],
    ["there", "There is a cat."],
    ["use", "Use your hands."],
    ["an", "An apple a day."],
    ["each", "Each kid gets one."],
    ["which", "Which one is yours?"],
    ["she", "She is my sister."],
    ["do", "Do your best."],
    ["how", "How are you?"],
    ["their", "It is their dog."],
    ["if", "If you smile, I smile."],
    ["will", "I will help you."],
    ["up", "Look up at the sky."],
  ]),
];

export function masteryKey(n: number): string {
  return `read_sight:${n}`;
}

/**
 * Pick 3 distractors for a target word — deterministic by target's
 * number so the puzzle stays the same on every visit. Distractors are
 * picked from words that DON'T start with the same letter as the
 * target where possible (makes the task discriminate on shape, not
 * just first letter), but degrades gracefully if 3 such words aren't
 * available.
 */
export function pickDistractors(target: SightWord, count = 3): SightWord[] {
  const targetFirst = target.word[0]?.toLowerCase();
  const pool = SIGHT_WORDS.filter(
    (w) => w.number !== target.number && w.word[0]?.toLowerCase() !== targetFirst,
  );
  const fallback = SIGHT_WORDS.filter((w) => w.number !== target.number);
  // Seeded shuffle.
  let s = target.number * 2654435761;
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s ^ (s >>> 15)) * 2246822507;
    s = (s ^ (s >>> 13)) * 3266489917;
    s = s ^ (s >>> 16);
    const j = Math.abs(s) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const chosen = arr.slice(0, count);
  // Top up with fallback if pool was too small.
  if (chosen.length < count) {
    for (const w of fallback) {
      if (chosen.length === count) break;
      if (!chosen.includes(w)) chosen.push(w);
    }
  }
  return chosen;
}
