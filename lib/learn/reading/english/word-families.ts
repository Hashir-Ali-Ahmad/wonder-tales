/**
 * Word Families — Module 3 of the English Reading Ladder.
 *
 * 15 rime families × 6 onset letters = 90 rhyming words. Pattern:
 *   - Card shows a fixed rime (e.g. "-at") in a slot.
 *   - Kid drags onset letters one-by-one to position before the rime.
 *   - Each landed onset forms a real word (cat, bat, hat...) and
 *     the kid collects it in a "rhyme garden" at the bottom.
 *   - Family is mastered when all 6 onsets have been placed.
 *
 * Selection rules: every onset → rime combination produces a real
 * English word with a clear, kid-friendly emoji. Pakistani-Muslim
 * culturally curated — pig / gun / pub / ham omitted.
 */

export interface Onset {
  /** Onset letter (sometimes a digraph like 'sh'). */
  letter: string;
  /** Full word formed by onset + rime. */
  word: string;
  /** Visual emoji. */
  emoji: string;
  /** Urdu translation. */
  urdu: string;
}

export interface RimeFamily {
  /** Position 1..15. */
  number: number;
  /** The rime — "at", "an", "ip"... */
  rime: string;
  /** Display label with leading dash — "-at", "-an"... */
  rimeLabel: string;
  /** Headline word kids see on the hub chip — usually first onset's word. */
  exampleWord: string;
  /** Emoji for the headline word. */
  exampleEmoji: string;
  /** Theme colour. */
  color: string;
  /** 6 onset letters that all form real words with this rime. */
  onsets: Onset[];
}

export const RIME_FAMILIES: RimeFamily[] = [
  {
    number: 1,
    rime: "at",
    rimeLabel: "-at",
    exampleWord: "cat",
    exampleEmoji: "🐱",
    color: "#DC2626",
    onsets: [
      { letter: "c", word: "cat", emoji: "🐱", urdu: "بلّی" },
      { letter: "b", word: "bat", emoji: "🦇", urdu: "چمگادڑ" },
      { letter: "h", word: "hat", emoji: "🎩", urdu: "ٹوپی" },
      { letter: "m", word: "mat", emoji: "🟫", urdu: "چٹائی" },
      { letter: "r", word: "rat", emoji: "🐀", urdu: "چوہا" },
      { letter: "p", word: "pat", emoji: "👋", urdu: "تھپکی" },
    ],
  },
  {
    number: 2,
    rime: "an",
    rimeLabel: "-an",
    exampleWord: "can",
    exampleEmoji: "🥫",
    color: "#EA580C",
    onsets: [
      { letter: "c", word: "can", emoji: "🥫", urdu: "ڈبہ" },
      { letter: "f", word: "fan", emoji: "🪭", urdu: "پنکھا" },
      { letter: "m", word: "man", emoji: "🧔", urdu: "آدمی" },
      { letter: "p", word: "pan", emoji: "🍳", urdu: "پتیلا" },
      { letter: "r", word: "ran", emoji: "🏃", urdu: "دوڑا" },
      { letter: "t", word: "tan", emoji: "🟫", urdu: "بھورا" },
    ],
  },
  {
    number: 3,
    rime: "ap",
    rimeLabel: "-ap",
    exampleWord: "cap",
    exampleEmoji: "🧢",
    color: "#F59E0B",
    onsets: [
      { letter: "c", word: "cap", emoji: "🧢", urdu: "ٹوپی" },
      { letter: "m", word: "map", emoji: "🗺️", urdu: "نقشہ" },
      { letter: "l", word: "lap", emoji: "💺", urdu: "گود" },
      { letter: "n", word: "nap", emoji: "😴", urdu: "جھپکی" },
      { letter: "t", word: "tap", emoji: "🚰", urdu: "نل" },
      { letter: "z", word: "zap", emoji: "⚡", urdu: "بجلی" },
    ],
  },
  {
    number: 4,
    rime: "ag",
    rimeLabel: "-ag",
    exampleWord: "bag",
    exampleEmoji: "🛍️",
    color: "#EAB308",
    onsets: [
      { letter: "b", word: "bag", emoji: "🛍️", urdu: "بیگ" },
      { letter: "r", word: "rag", emoji: "🧻", urdu: "چیتھڑا" },
      { letter: "t", word: "tag", emoji: "🏷️", urdu: "لیبل" },
      { letter: "w", word: "wag", emoji: "🐕", urdu: "ہلانا" },
      { letter: "n", word: "nag", emoji: "🐎", urdu: "ٹٹو" },
      { letter: "z", word: "zag", emoji: "〽️", urdu: "ٹیڑھا" },
    ],
  },
  {
    number: 5,
    rime: "ed",
    rimeLabel: "-ed",
    exampleWord: "bed",
    exampleEmoji: "🛏️",
    color: "#16A34A",
    onsets: [
      { letter: "b", word: "bed", emoji: "🛏️", urdu: "بستر" },
      { letter: "f", word: "fed", emoji: "🍴", urdu: "کھلایا" },
      { letter: "l", word: "led", emoji: "💡", urdu: "لے گیا" },
      { letter: "r", word: "red", emoji: "🟥", urdu: "سرخ" },
      { letter: "w", word: "wed", emoji: "💒", urdu: "شادی" },
      { letter: "n", word: "ned", emoji: "🧒", urdu: "نام" },
    ],
  },
  {
    number: 6,
    rime: "en",
    rimeLabel: "-en",
    exampleWord: "hen",
    exampleEmoji: "🐔",
    color: "#0F766E",
    onsets: [
      { letter: "h", word: "hen", emoji: "🐔", urdu: "مرغی" },
      { letter: "p", word: "pen", emoji: "🖊️", urdu: "قلم" },
      { letter: "t", word: "ten", emoji: "🔟", urdu: "دس" },
      { letter: "m", word: "men", emoji: "👥", urdu: "آدمی" },
      { letter: "d", word: "den", emoji: "🛖", urdu: "ماند" },
      { letter: "b", word: "ben", emoji: "🧒", urdu: "نام" },
    ],
  },
  {
    number: 7,
    rime: "ig",
    rimeLabel: "-ig",
    exampleWord: "big",
    exampleEmoji: "🐘",
    color: "#0EA5E9",
    onsets: [
      { letter: "b", word: "big", emoji: "🐘", urdu: "بڑا" },
      { letter: "d", word: "dig", emoji: "⛏️", urdu: "کھودنا" },
      { letter: "f", word: "fig", emoji: "🟣", urdu: "انجیر" },
      { letter: "j", word: "jig", emoji: "💃", urdu: "ناچ" },
      { letter: "w", word: "wig", emoji: "💇", urdu: "بال" },
      { letter: "z", word: "zig", emoji: "〽️", urdu: "ٹیڑھا" },
    ],
  },
  {
    number: 8,
    rime: "ip",
    rimeLabel: "-ip",
    exampleWord: "lip",
    exampleEmoji: "👄",
    color: "#1D4ED8",
    onsets: [
      { letter: "l", word: "lip", emoji: "👄", urdu: "ہونٹ" },
      { letter: "d", word: "dip", emoji: "🥣", urdu: "ڈبونا" },
      { letter: "h", word: "hip", emoji: "🦴", urdu: "کولہا" },
      { letter: "s", word: "sip", emoji: "🍵", urdu: "گھونٹ" },
      { letter: "t", word: "tip", emoji: "💁", urdu: "اشارہ" },
      { letter: "z", word: "zip", emoji: "🤐", urdu: "زپ" },
    ],
  },
  {
    number: 9,
    rime: "in",
    rimeLabel: "-in",
    exampleWord: "pin",
    exampleEmoji: "📍",
    color: "#7C3AED",
    onsets: [
      { letter: "p", word: "pin", emoji: "📍", urdu: "پن" },
      { letter: "b", word: "bin", emoji: "🗑️", urdu: "ٹوکری" },
      { letter: "f", word: "fin", emoji: "🐟", urdu: "پر" },
      { letter: "t", word: "tin", emoji: "🥫", urdu: "ٹین" },
      { letter: "w", word: "win", emoji: "🏆", urdu: "جیت" },
      { letter: "k", word: "kin", emoji: "👨‍👩‍👧", urdu: "رشتہ" },
    ],
  },
  {
    number: 10,
    rime: "ot",
    rimeLabel: "-ot",
    exampleWord: "pot",
    exampleEmoji: "🍲",
    color: "#A21CAF",
    onsets: [
      { letter: "p", word: "pot", emoji: "🍲", urdu: "ہنڈیا" },
      { letter: "c", word: "cot", emoji: "🛌", urdu: "چارپائی" },
      { letter: "d", word: "dot", emoji: "🔴", urdu: "نقطہ" },
      { letter: "h", word: "hot", emoji: "🔥", urdu: "گرم" },
      { letter: "n", word: "not", emoji: "✋", urdu: "نہیں" },
      { letter: "l", word: "lot", emoji: "🛒", urdu: "بہت" },
    ],
  },
  {
    number: 11,
    rime: "og",
    rimeLabel: "-og",
    exampleWord: "dog",
    exampleEmoji: "🐕",
    color: "#DB2777",
    onsets: [
      { letter: "d", word: "dog", emoji: "🐕", urdu: "کتّا" },
      { letter: "f", word: "fog", emoji: "🌫️", urdu: "دھند" },
      { letter: "j", word: "jog", emoji: "🏃", urdu: "ٹہلنا" },
      { letter: "l", word: "log", emoji: "🪵", urdu: "لکڑی" },
      { letter: "c", word: "cog", emoji: "⚙️", urdu: "دندانہ" },
      { letter: "b", word: "bog", emoji: "🪵", urdu: "دلدل" },
    ],
  },
  {
    number: 12,
    rime: "un",
    rimeLabel: "-un",
    exampleWord: "sun",
    exampleEmoji: "☀️",
    color: "#F59E0B",
    onsets: [
      { letter: "s", word: "sun", emoji: "☀️", urdu: "سورج" },
      { letter: "b", word: "bun", emoji: "🥯", urdu: "بن" },
      { letter: "f", word: "fun", emoji: "😄", urdu: "مزہ" },
      { letter: "n", word: "nun", emoji: "🧕", urdu: "راہبہ" },
      { letter: "r", word: "run", emoji: "🏃", urdu: "دوڑو" },
      { letter: "p", word: "pun", emoji: "😆", urdu: "لطیفہ" },
    ],
  },
  {
    number: 13,
    rime: "ug",
    rimeLabel: "-ug",
    exampleWord: "bug",
    exampleEmoji: "🐛",
    color: "#16A34A",
    onsets: [
      { letter: "b", word: "bug", emoji: "🐛", urdu: "کیڑا" },
      { letter: "d", word: "dug", emoji: "⛏️", urdu: "کھودا" },
      { letter: "h", word: "hug", emoji: "🤗", urdu: "جپھی" },
      { letter: "j", word: "jug", emoji: "🫗", urdu: "صراحی" },
      { letter: "m", word: "mug", emoji: "☕", urdu: "مگ" },
      { letter: "r", word: "rug", emoji: "🪡", urdu: "قالین" },
    ],
  },
  {
    number: 14,
    rime: "ill",
    rimeLabel: "-ill",
    exampleWord: "hill",
    exampleEmoji: "⛰️",
    color: "#0EA5E9",
    onsets: [
      { letter: "h", word: "hill", emoji: "⛰️", urdu: "پہاڑی" },
      { letter: "b", word: "bill", emoji: "📄", urdu: "بل" },
      { letter: "f", word: "fill", emoji: "🪣", urdu: "بھرنا" },
      { letter: "m", word: "mill", emoji: "🌾", urdu: "چکّی" },
      { letter: "p", word: "pill", emoji: "💊", urdu: "گولی" },
      { letter: "w", word: "will", emoji: "📜", urdu: "وصیّت" },
    ],
  },
  {
    number: 15,
    rime: "all",
    rimeLabel: "-all",
    exampleWord: "ball",
    exampleEmoji: "⚾",
    color: "#7C3AED",
    onsets: [
      { letter: "b", word: "ball", emoji: "⚾", urdu: "گیند" },
      { letter: "c", word: "call", emoji: "📞", urdu: "کال" },
      { letter: "f", word: "fall", emoji: "🍂", urdu: "گرنا" },
      { letter: "h", word: "hall", emoji: "🏛️", urdu: "ہال" },
      { letter: "t", word: "tall", emoji: "📏", urdu: "لمبا" },
      { letter: "w", word: "wall", emoji: "🧱", urdu: "دیوار" },
    ],
  },
];

export function masteryKey(familyNumber: number): string {
  return `read_family:${familyNumber}`;
}
