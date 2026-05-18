/**
 * Urdu Sight Words — Module 4 of the Urdu Reading Ladder.
 *
 * 30 highest-frequency Urdu words a kid sees on every page of a
 * Pakistani primary reader. Mostly function words — pronouns,
 * postpositions, particles — that can't really be sounded out
 * phonetically, only recognised on sight.
 *
 * Same UX as English M4: kid hears the target word via TTS + sees
 * it big in the centre, then taps the matching word from a 4-option
 * grid (target + 3 deterministically-chosen distractors).
 */

export interface UrduSightWord {
  number: number;
  /** The Urdu word as it should render. */
  word: string;
  /** Short example sentence in Urdu — shown after the right pick. */
  exampleSentence: string;
  /** Roman transliteration for the parent's eye. */
  roman: string;
  /** English meaning. */
  english: string;
  /** Theme colour. */
  color: string;
}

const COLORS = ["#DC2626", "#F59E0B", "#16A34A", "#0EA5E9", "#7C3AED"];

function build(
  start: number,
  rows: Array<[string, string, string, string]>,
): UrduSightWord[] {
  return rows.map(([word, exampleSentence, roman, english], i) => ({
    number: start + i,
    word,
    exampleSentence,
    roman,
    english,
    color: COLORS[(start - 1 + i) % COLORS.length],
  }));
}

export const URDU_SIGHT_WORDS: UrduSightWord[] = [
  ...build(1, [
    ["یہ", "یہ میری کتاب ہے۔", "yeh", "this"],
    ["وہ", "وہ گھر ہے۔", "woh", "that / he / she"],
    ["ہے", "بلّی چھت پر ہے۔", "hai", "is"],
    ["تھا", "وہ یہاں تھا۔", "tha", "was"],
    ["اور", "ماں اور باپ", "aur", "and"],
    ["میں", "میں سکول جاتا ہوں۔", "main", "I / in"],
    ["کیا", "تم نے کیا کھایا؟", "kya", "what"],
    ["کیوں", "تم کیوں روتے ہو؟", "kyun", "why"],
    ["کب", "کب آؤ گے؟", "kab", "when"],
    ["کہاں", "تم کہاں ہو؟", "kahaan", "where"],
    ["کون", "وہ کون ہے؟", "kaun", "who"],
    ["کیسے", "تم کیسے ہو؟", "kaise", "how"],
    ["ہم", "ہم گھر جا رہے ہیں۔", "hum", "we"],
    ["تم", "تم میرے دوست ہو۔", "tum", "you"],
    ["مجھے", "مجھے روٹی چاہیے۔", "mujhe", "to me / I want"],
    ["تمہیں", "تمہیں آنا چاہیے۔", "tumhe", "to you"],
    ["اس", "اس کا نام علی ہے۔", "us", "his / her"],
    ["لیکن", "میں چاہوں گا، لیکن نہیں آؤں گا۔", "lekin", "but"],
    ["اگر", "اگر تم چاہو۔", "agar", "if"],
    ["ہاں", "ہاں، میں آؤں گا۔", "haan", "yes"],
    ["نہیں", "نہیں، شکریہ۔", "nahin", "no"],
    ["سے", "میں گھر سے آیا ہوں۔", "se", "from / with"],
    ["پر", "کتاب میز پر ہے۔", "par", "on"],
    ["کو", "اس کو دے دو۔", "ko", "to"],
    ["کا", "بلّی کا بچہ", "ka", "of"],
    ["کی", "ماں کی محبت", "ki", "of (fem.)"],
    ["کے", "ابّو کے دوست", "ke", "of (pl.)"],
    ["تو", "تو پھر کیا ہوا؟", "to", "then / so"],
    ["بھی", "میں بھی آؤں گا۔", "bhi", "also"],
    ["ہی", "یہی صحیح ہے۔", "hi", "only / itself"],
  ]),
];

export function masteryKey(n: number): string {
  return `read_sight_ur:${n}`;
}

/**
 * Pick 3 distractors for a target Urdu sight word — deterministic by
 * the target's number. Avoids picking words that start with the same
 * first character (where possible) so the task isn't trivially
 * solvable by matching the first letter only.
 */
export function pickUrduDistractors(
  target: UrduSightWord,
  count = 3,
): UrduSightWord[] {
  const targetFirst = target.word[0];
  const pool = URDU_SIGHT_WORDS.filter(
    (w) => w.number !== target.number && w.word[0] !== targetFirst,
  );
  const fallback = URDU_SIGHT_WORDS.filter((w) => w.number !== target.number);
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
  if (chosen.length < count) {
    for (const w of fallback) {
      if (chosen.length === count) break;
      if (!chosen.includes(w)) chosen.push(w);
    }
  }
  return chosen;
}
