/**
 * Arabic Qaida — 29 letters as taught in Pakistani Madani Qaida.
 *
 * Each entry carries:
 *   - `letter`:    the Arabic glyph rendered in Naskh
 *   - `name`:      romanised letter name (alif, ba, ta…)
 *   - `nameUrdu`:  Urdu romanisation (for TTS / Pakistani readers)
 *   - `tts`:       text passed to the Urdu TTS proxy. Letter names
 *                  are usually safe but a few (آ, ع, غ) get mis-
 *                  pronounced by Google Urdu TTS without diacritics
 *                  — those use Urdu transliterations the TTS handles.
 *
 * Order matches the standard Madani Qaida sequence taught in
 * Pakistani Sunni schools. Hamza (ء) is included as letter #29 per
 * common Qaida practice though some texts list 28.
 *
 * **Content review pending** — v4 first-wave ships with this
 * widely-accepted standard data; a qualified educator should
 * review before final client release (per profeature.md §15).
 */

export interface QaidaLetter {
  /** 1..29 — position in the standard Qaida order. */
  position: number;
  /** Arabic glyph. */
  letter: string;
  /** Romanised letter name. */
  name: string;
  /** Color used on the tile + masthead. Picked from the curated
   *  v1 palette and bumped for WCAG AA contrast on the cream bg. */
  color: string;
  /** Urdu TTS text — pronounced when the kid taps the letter. */
  tts: string;
}

export const QAIDA: QaidaLetter[] = [
  { position: 1,  letter: "ا", name: "Alif", color: "#DC2626", tts: "الف" },
  { position: 2,  letter: "ب", name: "Ba",   color: "#2563EB", tts: "بے" },
  { position: 3,  letter: "ت", name: "Ta",   color: "#16A34A", tts: "تے" },
  { position: 4,  letter: "ث", name: "Tha",  color: "#CA8A04", tts: "ثے" },
  { position: 5,  letter: "ج", name: "Jeem", color: "#0D9488", tts: "جیم" },
  { position: 6,  letter: "ح", name: "Ha",   color: "#0284C7", tts: "ح" },
  { position: 7,  letter: "خ", name: "Kha",  color: "#B45309", tts: "خے" },
  { position: 8,  letter: "د", name: "Daal", color: "#65A30D", tts: "دال" },
  { position: 9,  letter: "ذ", name: "Dhaal", color: "#92400E", tts: "ذال" },
  { position: 10, letter: "ر", name: "Ra",   color: "#059669", tts: "رے" },
  { position: 11, letter: "ز", name: "Zay",  color: "#2563EB", tts: "زے" },
  { position: 12, letter: "س", name: "Seen", color: "#DC2626", tts: "سین" },
  { position: 13, letter: "ش", name: "Sheen", color: "#CA8A04", tts: "شین" },
  { position: 14, letter: "ص", name: "Saad", color: "#C2410C", tts: "صاد" },
  { position: 15, letter: "ض", name: "Daad", color: "#0F766E", tts: "ضاد" },
  { position: 16, letter: "ط", name: "Toy",  color: "#4338CA", tts: "طوے" },
  { position: 17, letter: "ظ", name: "Zoy",  color: "#475569", tts: "ظوے" },
  { position: 18, letter: "ع", name: "Ain",  color: "#15803D", tts: "عین" },
  { position: 19, letter: "غ", name: "Ghain", color: "#C2410C", tts: "غین" },
  { position: 20, letter: "ف", name: "Fa",   color: "#7C3AED", tts: "فے" },
  { position: 21, letter: "ق", name: "Qaf",  color: "#DC2626", tts: "قاف" },
  { position: 22, letter: "ك", name: "Kaf",  color: "#2563EB", tts: "کاف" },
  { position: 23, letter: "ل", name: "Laam", color: "#CA8A04", tts: "لام" },
  { position: 24, letter: "م", name: "Meem", color: "#7C3AED", tts: "میم" },
  { position: 25, letter: "ن", name: "Noon", color: "#DB2777", tts: "نون" },
  { position: 26, letter: "ه", name: "Ha",   color: "#E11D48", tts: "ہاؤ" },
  { position: 27, letter: "و", name: "Waw",  color: "#16A34A", tts: "واؤ" },
  { position: 28, letter: "ي", name: "Ya",   color: "#0284C7", tts: "یا" },
  { position: 29, letter: "ء", name: "Hamza", color: "#A21CAF", tts: "ہمزہ" },
];

export function getQaidaLetter(position: number): QaidaLetter | undefined {
  return QAIDA.find((l) => l.position === position);
}
