/**
 * Blend & Read — Module 1 of the English Reading Ladder.
 *
 * 50 CVC (consonant-vowel-consonant) words across 5 short-vowel groups,
 * 10 per group. Picked for:
 *  - Clear, kid-friendly emoji representation
 *  - Cultural neutrality for a Pakistani Muslim family app (avoiding
 *    pig / pork / alcohol / pet-conflict words)
 *  - Phonics-standard CVC structure (1 syllable, 3 phonemes)
 *
 * Each word carries an Urdu translation so the kid sees "cat · بلّی"
 * once they've successfully blended — bilingual reinforcement.
 */

export type VowelGroup = "a" | "e" | "i" | "o" | "u";

export interface BlendWord {
  /** Position 1..50 in the deck (across all groups). */
  number: number;
  /** The CVC word in lowercase. */
  word: string;
  /** Individual letters of the word — used by LetterBlender. */
  letters: string[];
  /** Short-vowel group this word belongs to. */
  vowel: VowelGroup;
  /** Visual emoji shown after successful blend. */
  emoji: string;
  /** Urdu translation shown alongside the English word. */
  urdu: string;
  /** Theme colour per vowel group. */
  color: string;
}

const COLOR_BY_VOWEL: Record<VowelGroup, string> = {
  a: "#DC2626", // red
  e: "#0EA5E9", // sky blue
  i: "#16A34A", // green
  o: "#F59E0B", // amber
  u: "#7C3AED", // purple
};

function build(
  startNumber: number,
  vowel: VowelGroup,
  entries: Array<[string, string, string]>,
): BlendWord[] {
  return entries.map(([word, emoji, urdu], i) => ({
    number: startNumber + i,
    word,
    letters: word.split(""),
    vowel,
    emoji,
    urdu,
    color: COLOR_BY_VOWEL[vowel],
  }));
}

export const BLEND_WORDS: BlendWord[] = [
  // Short-a (1..10)
  ...build(1, "a", [
    ["cat", "🐱", "بلّی"],
    ["hat", "🎩", "ٹوپی"],
    ["bat", "🦇", "چمگادڑ"],
    ["mat", "🟫", "چٹائی"],
    ["rat", "🐀", "چوہا"],
    ["pan", "🍳", "پتیلا"],
    ["fan", "🪭", "پنکھا"],
    ["can", "🥫", "ڈبہ"],
    ["bag", "🛍️", "بیگ"],
    ["jam", "🍯", "جام"],
  ]),
  // Short-e (11..20)
  ...build(11, "e", [
    ["bed", "🛏️", "بستر"],
    ["red", "🟥", "سرخ"],
    ["hen", "🐔", "مرغی"],
    ["pen", "🖊️", "قلم"],
    ["ten", "🔟", "دس"],
    ["leg", "🦵", "ٹانگ"],
    ["jet", "🛩️", "جیٹ"],
    ["net", "🥅", "جال"],
    ["web", "🕸️", "جالا"],
    ["egg", "🥚", "انڈا"],
  ]),
  // Short-i (21..30) — "pig" deliberately omitted; "kit" substituted
  ...build(21, "i", [
    ["kit", "🧰", "اوزار"],
    ["pin", "📍", "پن"],
    ["win", "🏆", "جیت"],
    ["lip", "👄", "ہونٹ"],
    ["kid", "🧒", "بچہ"],
    ["six", "6️⃣", "چھ"],
    ["bin", "🗑️", "ٹوکری"],
    ["zip", "🤐", "زپ"],
    ["lid", "🥫", "ڈھکن"],
    ["sit", "🪑", "بیٹھنا"],
  ]),
  // Short-o (31..40)
  ...build(31, "o", [
    ["top", "🔝", "اوپر"],
    ["dog", "🐕", "کتّا"],
    ["log", "🪵", "لکڑی"],
    ["pot", "🍲", "ہنڈیا"],
    ["hot", "🔥", "گرم"],
    ["box", "📦", "ڈبّہ"],
    ["fox", "🦊", "لومڑی"],
    ["mom", "👩", "امّی"],
    ["mop", "🧹", "پوچا"],
    ["cot", "🛌", "چارپائی"],
  ]),
  // Short-u (41..50)
  ...build(41, "u", [
    ["sun", "☀️", "سورج"],
    ["bun", "🥯", "بن"],
    ["cup", "🥤", "پیالہ"],
    ["pup", "🐶", "پلّا"],
    ["mug", "☕", "مگ"],
    ["bug", "🐛", "کیڑا"],
    ["hut", "🛖", "جھونپڑی"],
    ["tub", "🛁", "ٹب"],
    ["nut", "🌰", "گری"],
    ["jug", "🫗", "صراحی"],
  ]),
];

export const VOWEL_GROUPS: Array<{
  vowel: VowelGroup;
  label: string;
  exampleSound: string;
  color: string;
}> = [
  { vowel: "a", label: "Short A", exampleSound: "/ah/ as in cat", color: COLOR_BY_VOWEL.a },
  { vowel: "e", label: "Short E", exampleSound: "/eh/ as in bed", color: COLOR_BY_VOWEL.e },
  { vowel: "i", label: "Short I", exampleSound: "/ih/ as in kit", color: COLOR_BY_VOWEL.i },
  { vowel: "o", label: "Short O", exampleSound: "/oh/ as in top", color: COLOR_BY_VOWEL.o },
  { vowel: "u", label: "Short U", exampleSound: "/uh/ as in sun", color: COLOR_BY_VOWEL.u },
];

export function wordsByVowel(vowel: VowelGroup): BlendWord[] {
  return BLEND_WORDS.filter((w) => w.vowel === vowel);
}

export function masteryKey(wordNumber: number): string {
  return `read_blend:${wordNumber}`;
}
