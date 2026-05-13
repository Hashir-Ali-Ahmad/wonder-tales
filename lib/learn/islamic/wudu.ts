/**
 * Wudu (ablution) — 9-step trainer for Pakistani Sunni (Hanafi) kids.
 *
 * Source: Standard Hanafi fiqh as taught in Pakistani madrassas.
 * Sequence cross-referenced with:
 *   • Mufti Taqi Usmani's *Islami Zindagi* (Idara Ma'arif-ul-Quran)
 *   • Mufti Muhammad Shafi's *Ma'arif-ul-Quran* (wudu sections)
 *   • The standard "Bahishti Zewar" wudu chapter
 *
 * Hanafi fiqh distinguishes:
 *   - Fard (obligatory, 4 acts): face, arms, head-wipe (1/4), feet
 *   - Sunnah (recommended, ~13 acts incl. niyyah, bismillah, miswak,
 *     rinsing mouth, sniffing nose, full head wipe, ears, feet to ankle)
 *
 * For 3-8yo learners we ship the kid-facing 9-step practical sequence —
 * the order they'll actually do it at the basin. Each step is labelled
 * with its fiqhi status (`fard` / `sunnah`) so the kid (and parent
 * reading along) knows what's obligatory vs recommended.
 *
 * Post-wudu dua: authentic — narrated in Sahih Muslim 234 (Umar ibn
 * al-Khattab RA) + Jami` at-Tirmidhi 55 (additional clause).
 *
 * **Content review pending** — standard Hanafi sequence + authentic
 * hadith dua, but a qualified Islamic educator should review before
 * final client release (per profeature.md §15 risk note).
 */

export interface WuduStep {
  /** 1..9 — sequence position. */
  number: number;
  /** Short English label — "Niyyah", "Wash hands", … */
  title: string;
  /** Urdu title — رکوع style native rendering. */
  titleUrdu: string;
  /** Emoji used as the primary visual. */
  emoji: string;
  /** Urdu instruction text (how to perform this step). */
  instructionUrdu: string;
  /** English instruction text. */
  instructionEnglish: string;
  /** "fard" (obligatory) or "sunnah" (recommended). Helps the kid
   *  (and parent) understand which acts are core. */
  fiqhStatus: "fard" | "sunnah";
  /** Times to repeat — "1x" for head-wipe / ears, "3x" for most. */
  repeat: string;
  /** Colour theme for the step card + progress dot. */
  color: string;
}

export const WUDU_STEPS: WuduStep[] = [
  {
    number: 1,
    title: "Niyyah",
    titleUrdu: "نیّت",
    emoji: "🤲",
    instructionUrdu: "دل میں نیت کریں کہ میں وضو کر رہا/کر رہی ہوں",
    instructionEnglish:
      "Make the intention in your heart: I am performing wudu to be clean for Allah.",
    fiqhStatus: "sunnah",
    repeat: "Once",
    color: "#0F766E",
  },
  {
    number: 2,
    title: "Wash hands",
    titleUrdu: "ہاتھ دھونا",
    emoji: "👐",
    instructionUrdu: "بسم اللّٰہ پڑھ کر دونوں ہاتھ کلائیوں تک تین بار دھوئیں",
    instructionEnglish:
      "Say Bismillah, then wash both hands up to the wrists three times — start with the right.",
    fiqhStatus: "sunnah",
    repeat: "3 times",
    color: "#0891B2",
  },
  {
    number: 3,
    title: "Rinse mouth",
    titleUrdu: "کلی کرنا",
    emoji: "💧",
    instructionUrdu: "منہ میں پانی لے کر کلی کریں — تین بار",
    instructionEnglish:
      "Rinse your mouth with water three times. Gargle if you are not fasting.",
    fiqhStatus: "sunnah",
    repeat: "3 times",
    color: "#0EA5E9",
  },
  {
    number: 4,
    title: "Sniff nose",
    titleUrdu: "ناک میں پانی",
    emoji: "👃",
    instructionUrdu: "ناک میں پانی چڑھائیں اور بائیں ہاتھ سے صاف کریں — تین بار",
    instructionEnglish:
      "Sniff water into your nose, then clean it with your left hand. Three times.",
    fiqhStatus: "sunnah",
    repeat: "3 times",
    color: "#2563EB",
  },
  {
    number: 5,
    title: "Wash face",
    titleUrdu: "چہرہ دھونا",
    emoji: "😊",
    instructionUrdu:
      "ماتھے سے ٹھوڑی تک اور ایک کان سے دوسرے کان تک چہرہ دھوئیں — تین بار",
    instructionEnglish:
      "Wash your whole face — from the forehead to the chin, ear to ear. Three times. (Fard)",
    fiqhStatus: "fard",
    repeat: "3 times",
    color: "#7C3AED",
  },
  {
    number: 6,
    title: "Wash arms",
    titleUrdu: "بازو دھونا",
    emoji: "💪",
    instructionUrdu:
      "دایاں بازو کہنی تک، پھر بایاں بازو کہنی تک — ہر ایک تین بار",
    instructionEnglish:
      "Wash your right arm up to the elbow three times, then the left. (Fard)",
    fiqhStatus: "fard",
    repeat: "3 times each",
    color: "#A21CAF",
  },
  {
    number: 7,
    title: "Wipe head",
    titleUrdu: "سر کا مسح",
    emoji: "☝️",
    instructionUrdu: "گیلے ہاتھوں سے پورے سر پر ایک بار مسح کریں",
    instructionEnglish:
      "With wet hands, wipe your whole head once from front to back, then back to front. (Fard wipes 1/4 head; Sunnah is full head.)",
    fiqhStatus: "fard",
    repeat: "Once",
    color: "#DC2626",
  },
  {
    number: 8,
    title: "Wipe ears",
    titleUrdu: "کانوں کا مسح",
    emoji: "👂",
    instructionUrdu:
      "شہادت کی انگلیوں سے کانوں کے اندر اور انگوٹھوں سے باہر مسح کریں",
    instructionEnglish:
      "Wipe the inside of your ears with your index fingers and the outside with your thumbs. Once.",
    fiqhStatus: "sunnah",
    repeat: "Once",
    color: "#EA580C",
  },
  {
    number: 9,
    title: "Wash feet",
    titleUrdu: "پاؤں دھونا",
    emoji: "🦶",
    instructionUrdu:
      "دایاں پاؤں ٹخنوں تک، پھر بایاں پاؤں ٹخنوں تک — ہر ایک تین بار",
    instructionEnglish:
      "Wash your right foot up to the ankle three times, then the left. Run fingers between the toes. (Fard)",
    fiqhStatus: "fard",
    repeat: "3 times each",
    color: "#CA8A04",
  },
];

/**
 * Post-wudu dua — Sahih Muslim 234 (the long version) + Jami`
 * at-Tirmidhi 55 (the "Allahumma j'alni…" supplement).
 */
export const POST_WUDU_DUA = {
  arabic:
    "أَشْهَدُ أَنْ لَّآ اِلٰهَ اِلَّا اللهُ وَحْدَهٗ لَا شَرِيْكَ لَهٗ وَ اَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهٗ وَ رَسُوْلُهٗ، اَللّٰهُمَّ اجْعَلْنِيْ مِنَ التَّوَّابِيْنَ وَاجْعَلْنِيْ مِنَ الْمُتَطَهِّرِيْنَ",
  roman:
    "Ashhadu an la ilaha illallahu wahdahu la sharika lahu wa ashhadu anna Muhammadan abduhu wa rasooluh. Allahummaj'alni minat-tawwabeen waj'alni minal-mutatahhireen",
  urduMeaning:
    "میں گواہی دیتا ہوں کہ اللّٰہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے اس کا کوئی شریک نہیں، اور میں گواہی دیتا ہوں کہ محمد ﷺ اللّٰہ کے بندے اور رسول ہیں۔ اے اللّٰہ! مجھے توبہ کرنے والوں میں سے اور پاکیزگی اختیار کرنے والوں میں سے بنا۔",
  englishMeaning:
    "I bear witness that there is no god but Allah alone, with no partner, and that Muhammad ﷺ is His servant and Messenger. O Allah, make me among those who repent and among those who purify themselves.",
};

export function masteryKey(stepNumber: number): string {
  return `wudu:${stepNumber}`;
}
