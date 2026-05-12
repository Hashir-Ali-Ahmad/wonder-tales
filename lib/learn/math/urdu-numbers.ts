/**
 * Urdu number names 1-20 — the v3.5c counting drill data.
 *
 * Two parallel forms per entry:
 *   - `urdu`: the Nastaliq word the kid SEES (e.g. "آٹھ")
 *   - `tts`:  what we hand to the Urdu TTS proxy. For numbers with
 *             do-chashmi he or other letters that Google's Urdu TTS
 *             mispronounces (آٹھ → "aaah", same v3 chant bug), we
 *             pass the Western digit instead — the Urdu TTS reads
 *             "8" as "aath" cleanly.
 *
 * `roman` is the romanised pronunciation for accessibility / English-
 * medium parents who're learning Urdu alongside their kid.
 */

export interface UrduNumber {
  /** Cardinal value 1..20. */
  n: number;
  /** Display in Nastaliq. */
  urdu: string;
  /** Romanised pronunciation hint. */
  roman: string;
  /** Text passed to the Urdu TTS proxy — usually `urdu`, but a digit
   *  for numbers the TTS mispronounces in spelled form. */
  tts: string;
}

export const URDU_NUMBERS: UrduNumber[] = [
  { n: 1, urdu: "ایک", roman: "ek", tts: "1" },
  { n: 2, urdu: "دو", roman: "do", tts: "2" },
  { n: 3, urdu: "تین", roman: "teen", tts: "3" },
  { n: 4, urdu: "چار", roman: "chaar", tts: "4" },
  { n: 5, urdu: "پانچ", roman: "paanch", tts: "5" },
  { n: 6, urdu: "چھ", roman: "chha", tts: "6" },
  { n: 7, urdu: "سات", roman: "saat", tts: "7" },
  { n: 8, urdu: "آٹھ", roman: "aath", tts: "8" },
  { n: 9, urdu: "نو", roman: "nau", tts: "9" },
  { n: 10, urdu: "دس", roman: "das", tts: "10" },
  { n: 11, urdu: "گیارہ", roman: "gyaarah", tts: "11" },
  { n: 12, urdu: "بارہ", roman: "baarah", tts: "12" },
  { n: 13, urdu: "تیرہ", roman: "terah", tts: "13" },
  { n: 14, urdu: "چودہ", roman: "chaudah", tts: "14" },
  { n: 15, urdu: "پندرہ", roman: "pandrah", tts: "15" },
  { n: 16, urdu: "سولہ", roman: "solah", tts: "16" },
  { n: 17, urdu: "سترہ", roman: "satrah", tts: "17" },
  { n: 18, urdu: "اٹھارہ", roman: "atharah", tts: "18" },
  { n: 19, urdu: "انیس", roman: "unees", tts: "19" },
  { n: 20, urdu: "بیس", roman: "bees", tts: "20" },
];

export function getUrduNumber(n: number): UrduNumber | undefined {
  return URDU_NUMBERS.find((u) => u.n === n);
}
