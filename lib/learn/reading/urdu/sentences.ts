/**
 * Urdu Sentence Builder — Module 5 of the Urdu Reading Ladder.
 *
 * 25 bilingual sentences from 3-word to 6-word, in linear difficulty
 * progression. Same mechanic as English M5: empty RTL slot row at
 * top + scrambled Urdu word bank at bottom → kid drags each word
 * into the correct position (right-to-left). Wrong positions bounce
 * back.
 *
 * Pakistani-Muslim family flavour: ماں / ابّو / اللّٰہ / پاکستان
 * threaded through about half the deck.
 */

export interface UrduSentenceItem {
  number: number;
  /** Words in correct sentence order, indexed left-to-right
   *  (string-index 0 is the FIRST Urdu word that should be read,
   *  which displays visually on the RIGHT when laid out RTL). */
  words: string[];
  /** Roman transliteration of the whole sentence. */
  roman: string;
  /** English translation. */
  english: string;
  /** Theme colour, scales with length. */
  color: string;
}

const COLOR_BY_LEN: Record<number, string> = {
  3: "#16A34A",
  4: "#0EA5E9",
  5: "#F59E0B",
  6: "#7C3AED",
};

function build(
  start: number,
  rows: Array<[string[], string, string]>,
): UrduSentenceItem[] {
  return rows.map(([words, roman, english], i) => ({
    number: start + i,
    words,
    roman,
    english,
    color: COLOR_BY_LEN[words.length] ?? "#3D3548",
  }));
}

export const URDU_SENTENCES: UrduSentenceItem[] = [
  // ─── 3-word (1..8) ────────────────────────────────────────────
  ...build(1, [
    [["ماں", "گھر", "ہیں۔"], "Maa'n ghar hain.", "Mom is home."],
    [["بلّی", "چھوٹی", "ہے۔"], "Billi chhoti hai.", "The cat is small."],
    [["پانی", "ٹھنڈا", "ہے۔"], "Paani thanda hai.", "The water is cold."],
    [["چاند", "نکلا", "ہے۔"], "Chaand nikla hai.", "The moon is out."],
    [["سورج", "گرم", "ہے۔"], "Sooraj garam hai.", "The sun is hot."],
    [["میں", "خوش", "ہوں۔"], "Main khush hoon.", "I am happy."],
    [["وہ", "میرا", "دوست۔"], "Woh mera dost.", "He is my friend."],
    [["گھر", "سب", "خوش۔"], "Ghar sab khush.", "Everyone is happy at home."],
  ]),
  // ─── 4-word (9..16) ──────────────────────────────────────────
  ...build(9, [
    [["میری", "ماں", "بہت", "اچھی۔"], "Meri maa'n bohat achhi.", "My mom is very kind."],
    [["ابّو", "چائے", "پیتے", "ہیں۔"], "Abbu chai peete hain.", "Dad drinks tea."],
    [["بلّی", "چھت", "پر", "ہے۔"], "Billi chhat par hai.", "The cat is on the roof."],
    [["میں", "روٹی", "کھاتا", "ہوں۔"], "Main roti khaata hoon.", "I eat roti."],
    [["پاکستان", "ہمارا", "وطن", "ہے۔"], "Pakistan hamara watan hai.", "Pakistan is our homeland."],
    [["اللّٰہ", "بہت", "مہربان", "ہے۔"], "Allah bohat meherban hai.", "Allah is very merciful."],
    [["پھول", "خوبصورت", "ہوتے", "ہیں۔"], "Phool khoobsurat hote hain.", "Flowers are beautiful."],
    [["پرندے", "آسمان", "میں", "اڑتے۔"], "Parinde aasmaan mein urte.", "Birds fly in the sky."],
  ]),
  // ─── 5-word (17..22) ─────────────────────────────────────────
  ...build(17, [
    [
      ["ہم", "پاکستان", "میں", "رہتے", "ہیں۔"],
      "Hum Pakistan mein rehte hain.",
      "We live in Pakistan.",
    ],
    [
      ["ہم", "اللّٰہ", "سے", "دعا", "کرتے۔"],
      "Hum Allah se dua karte.",
      "We pray to Allah.",
    ],
    [
      ["میری", "بہن", "اسکول", "جاتی", "ہے۔"],
      "Meri behan school jaati hai.",
      "My sister goes to school.",
    ],
    [
      ["ماں", "کھانا", "بہت", "اچھا", "بناتی۔"],
      "Maa'n khaana bohat achha banati.",
      "Mom cooks very well.",
    ],
    [
      ["بلّی", "اور", "کتّا", "دوست", "ہیں۔"],
      "Billi aur kutta dost hain.",
      "Cat and dog are friends.",
    ],
    [
      ["میں", "روزانہ", "نماز", "پڑھتا", "ہوں۔"],
      "Main rozana namaz parhta hoon.",
      "I pray namaz daily.",
    ],
  ]),
  // ─── 6-word (23..25) ─────────────────────────────────────────
  ...build(23, [
    [
      ["ہمارا", "پرچم", "سبز", "اور", "سفید", "ہے۔"],
      "Hamara parcham sabz aur safed hai.",
      "Our flag is green and white.",
    ],
    [
      ["ہم", "کھانے", "سے", "پہلے", "بسم", "اللّٰہ۔"],
      "Hum khaane se pehle Bismillah.",
      "We say Bismillah before food.",
    ],
    [
      ["قائدِ اعظم", "ہمارے", "ملک", "کے", "بانی", "ہیں۔"],
      "Quaid-e-Azam hamare mulk ke baani hain.",
      "Quaid-e-Azam is the founder of our country.",
    ],
  ]),
];

export function masteryKey(n: number): string {
  return `read_sentence_ur:${n}`;
}

/** Deterministic Fisher-Yates shuffle seeded by sentence number. */
export function scrambleUrduSentence(
  words: string[],
  seed: number,
): string[] {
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
