/**
 * Sentence Builder — Module 5 of the English Reading Ladder.
 *
 * 40 bilingual sentences ranging from 3-word to 7-word, in linear
 * difficulty progression. Pattern: kid sees empty slot row at top
 * + scrambled word bank at bottom → drags each word into the
 * correct position. Wrong-position drops bounce back.
 *
 * Sentence selection: simple subjects + verbs + objects every
 * Pakistani kid recognises, with a chunk of mom/Allah/Pakistan/
 * Quaid-flavoured content woven through. CVC + sight-word friendly
 * so kids who came up through M1-M4 can decode the words.
 */

export interface SentenceItem {
  /** Position 1..40 in the deck. */
  number: number;
  /** Words in correct sentence order, capitalised + punctuated. */
  words: string[];
  /** Urdu translation of the full sentence. */
  urdu: string;
  /** Theme colour, scales with difficulty. */
  color: string;
}

const COLOR_BY_LEN: Record<number, string> = {
  3: "#16A34A", // green — easiest
  4: "#0EA5E9", // sky
  5: "#F59E0B", // amber
  6: "#7C3AED", // purple
  7: "#DC2626", // red — hardest
};

function build(
  start: number,
  entries: Array<[string[], string]>,
): SentenceItem[] {
  return entries.map(([words, urdu], i) => ({
    number: start + i,
    words,
    urdu,
    color: COLOR_BY_LEN[words.length] ?? "#3D3548",
  }));
}

export const SENTENCES: SentenceItem[] = [
  // ─── 3-word (1..10) ───────────────────────────────────────────
  ...build(1, [
    [["I", "see", "cat"], "میں بلّی دیکھتا ہوں۔"],
    [["Mom", "is", "here"], "امّی یہاں ہیں۔"],
    [["I", "love", "Mom"], "میں امّی سے پیار کرتا ہوں۔"],
    [["Cat", "is", "big"], "بلّی بڑی ہے۔"],
    [["I", "am", "happy"], "میں خوش ہوں۔"],
    [["We", "are", "kids"], "ہم بچّے ہیں۔"],
    [["Sun", "is", "hot"], "سورج گرم ہے۔"],
    [["Dog", "can", "run"], "کتّا دوڑ سکتا ہے۔"],
    [["Hen", "has", "eggs"], "مرغی کے انڈے ہیں۔"],
    [["Dad", "is", "home"], "ابّو گھر پر ہیں۔"],
  ]),
  // ─── 4-word (11..20) ──────────────────────────────────────────
  ...build(11, [
    [["The", "cat", "is", "big"], "بلّی بڑی ہے۔"],
    [["I", "like", "my", "dog"], "مجھے اپنا کتّا پسند ہے۔"],
    [["Dad", "has", "a", "hat"], "ابّو کے پاس ٹوپی ہے۔"],
    [["Mom", "made", "hot", "tea"], "امّی نے گرم چائے بنائی۔"],
    [["We", "love", "our", "home"], "ہمیں اپنا گھر پسند ہے۔"],
    [["The", "sun", "is", "bright"], "سورج روشن ہے۔"],
    [["I", "have", "a", "pen"], "میرے پاس قلم ہے۔"],
    [["The", "dog", "can", "run"], "کتّا دوڑ سکتا ہے۔"],
    [["We", "pray", "to", "Allah"], "ہم اللّٰہ سے دعا کرتے ہیں۔"],
    [["Pakistan", "is", "my", "home"], "پاکستان میرا گھر ہے۔"],
  ]),
  // ─── 5-word (21..30) ──────────────────────────────────────────
  ...build(21, [
    [["The", "cat", "is", "on", "mat"], "بلّی چٹائی پر ہے۔"],
    [["I", "see", "a", "red", "car"], "میں ایک سرخ کار دیکھتا ہوں۔"],
    [["Mom", "is", "in", "the", "kitchen"], "امّی باورچی خانے میں ہیں۔"],
    [["The", "hen", "has", "six", "chicks"], "مرغی کے چھ بچے ہیں۔"],
    [["The", "big", "cat", "is", "sleeping"], "بڑی بلّی سو رہی ہے۔"],
    [["We", "say", "Bismillah", "before", "food"], "ہم کھانے سے پہلے بسم اللّٰہ کہتے ہیں۔"],
    [["Allah", "loves", "all", "good", "kids"], "اللّٰہ تمام نیک بچوں سے پیار کرتا ہے۔"],
    [["I", "read", "my", "book", "daily"], "میں روزانہ اپنی کتاب پڑھتا ہوں۔"],
    [["The", "fox", "lives", "in", "jungle"], "لومڑی جنگل میں رہتی ہے۔"],
    [["Birds", "sing", "in", "the", "morning"], "پرندے صبح گاتے ہیں۔"],
  ]),
  // ─── 6-word (31..37) ──────────────────────────────────────────
  ...build(31, [
    [["The", "little", "kid", "is", "so", "happy"], "چھوٹا بچہ بہت خوش ہے۔"],
    [["My", "mom", "can", "make", "hot", "tea"], "میری امّی گرم چائے بنا سکتی ہیں۔"],
    [["The", "big", "black", "cat", "is", "sleeping"], "بڑی کالی بلّی سو رہی ہے۔"],
    [["I", "will", "play", "with", "my", "brother"], "میں اپنے بھائی کے ساتھ کھیلوں گا۔"],
    [["Birds", "fly", "high", "in", "the", "sky"], "پرندے آسمان میں اونچے اڑتے ہیں۔"],
    [["The", "red", "fox", "runs", "through", "jungle"], "سرخ لومڑی جنگل میں دوڑتی ہے۔"],
    [["We", "must", "say", "sorry", "to", "Allah"], "ہمیں اللّٰہ سے معافی مانگنی چاہیے۔"],
  ]),
  // ─── 7-word (38..40) ──────────────────────────────────────────
  ...build(38, [
    [
      ["The", "big", "black", "cat", "is", "sleeping", "today"],
      "آج بڑی کالی بلّی سو رہی ہے۔",
    ],
    [
      ["My", "family", "eats", "food", "together", "at", "night"],
      "میرا خاندان رات کو ساتھ کھانا کھاتا ہے۔",
    ],
    [
      ["We", "read", "Surah", "Fatiha", "in", "our", "prayer"],
      "ہم اپنی نماز میں سورۃ الفاتحہ پڑھتے ہیں۔",
    ],
  ]),
];

export function masteryKey(n: number): string {
  return `read_sentence:${n}`;
}

/**
 * Deterministic Fisher-Yates shuffle seeded by sentence number, so
 * the same puzzle reshuffles consistently on refresh and the kid
 * doesn't get a different scramble each visit. Guarantees the
 * scramble isn't accidentally already-correct.
 */
export function scrambleSentence(words: string[], seed: number): string[] {
  const arr = [...words];
  let s = seed * 2654435761;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s ^ (s >>> 15)) * 2246822507;
    s = (s ^ (s >>> 13)) * 3266489917;
    s = s ^ (s >>> 16);
    const j = Math.abs(s) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.join(" ") === words.join(" ") && arr.length >= 2) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}
