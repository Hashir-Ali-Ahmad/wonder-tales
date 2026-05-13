/**
 * Tajweed Basics — 5-card primer on the 4 fundamental Tajweed rules
 * a Pakistani Sunni kid encounters when reciting the short surahs
 * they already learnt in the Surah Memoriser module.
 *
 * Rules covered (the kid-friendly set used in Pakistani Class 1-3
 * Tajweed teaching):
 *   • Madd (مد) — elongation of vowel sounds  — RED
 *   • Ghunnah (غُنّة) — nasal sound from ن / م + shadda  — GREEN
 *   • Shaddah (شدّة) — doubled consonant  — BLUE
 *   • Qalqalah (قَلقَلة) — bouncing sound on ق ط ب ج د with sukun  — PURPLE
 *
 * Each rule card uses an example phrase pulled directly from one of
 * the 7 surahs already in the Surah Memoriser (Fatiha, Ikhlas, Falaq,
 * Naas, Kafirun, Asr, Kauthar) — that way the kid sees the rule in
 * text they've already memorised.
 *
 * Colour conventions match the **Madinah Mushaf Tajweed edition**
 * (Dar al-Maarifah Damascus) — the most-printed Tajweed-coloured
 * Qur'an in Pakistan.
 *
 * **Content review pending** — standard Hanafi Tajweed introduction;
 * a qualified Tajweed teacher should review before final client
 * release (per profeature.md §15 risk note).
 */

export type TajweedRuleType =
  | "intro"
  | "madd"
  | "ghunnah"
  | "shaddah"
  | "qalqalah";

export interface TajweedCard {
  /** Position 1..5 in the deck. */
  number: number;
  /** Rule type — drives colour scheme + how the example renders. */
  type: TajweedRuleType;
  /** English name (Madd, Ghunnah…). */
  nameEnglish: string;
  /** Arabic name in Naskh script. */
  nameArabic: string;
  /** Urdu name. */
  nameUrdu: string;
  /** Theme colour (matches Madinah Tajweed Mushaf colour code). */
  color: string;
  /** Visual emoji / icon. */
  emoji: string;
  /** Short kid-friendly definition in Urdu. */
  definitionUrdu: string;
  /** Short kid-friendly definition in English. */
  definitionEnglish: string;
  /** "How to recite" hint (Urdu). */
  howToUrdu: string;
  /** "How to recite" hint (English). */
  howToEnglish: string;
  /** Optional example from a familiar surah — present on all except
   *  the intro card. The `highlight` substring is the part rendered
   *  in the rule's theme colour; `prefix` + `highlight` + `suffix`
   *  concatenates to the full phrase. */
  example?: {
    /** Full phrase. */
    full: string;
    /** Substring to highlight in the rule's colour. */
    highlight: string;
    /** Surah + ayah citation. */
    source: string;
    /** Short English translation of the phrase. */
    meaning: string;
  };
}

export const TAJWEED_CARDS: TajweedCard[] = [
  {
    number: 1,
    type: "intro",
    nameEnglish: "What is Tajweed?",
    nameArabic: "تَجْوِيد",
    nameUrdu: "تجوید کیا ہے؟",
    color: "#0F766E",
    emoji: "📖",
    definitionUrdu:
      "تجوید کا مطلب ہے قرآن کو خوبصورت اور صحیح طریقے سے پڑھنا — جیسا کہ نبی ﷺ نے پڑھایا۔ ہر حرف صحیح مخرج سے، ہر آواز اپنی صحیح لمبائی سے۔",
    definitionEnglish:
      "Tajweed means reciting the Qur'an beautifully and correctly — exactly as the Prophet ﷺ taught. Every letter from its proper place in the mouth, every sound at its proper length.",
    howToUrdu:
      "اس ماڈیول میں آپ 4 بنیادی تجوید کے قوانین سیکھیں گے: مد، غنّہ، شدّہ، اور قَلقلہ۔ ہر قانون کا اپنا رنگ ہے — جب آپ ان رنگوں کو پہچان لیں گے، قرآن پڑھنا بہت آسان ہو جائے گا!",
    howToEnglish:
      "In this module you'll learn 4 basic Tajweed rules: Madd, Ghunnah, Shaddah, and Qalqalah. Each rule has its own colour — once you recognise the colours, reciting the Qur'an becomes much easier!",
  },
  {
    number: 2,
    type: "madd",
    nameEnglish: "Madd",
    nameArabic: "مَدّ",
    nameUrdu: "مَدّ (آواز کھینچنا)",
    color: "#DC2626",
    emoji: "↔️",
    definitionUrdu:
      "مد کا مطلب ہے 'کھینچنا' — کسی آواز کو معمول سے زیادہ لمبا پڑھنا۔ یہ تب ہوتا ہے جب فتحہ کے بعد الف، کسرہ کے بعد یاء، یا ضمہ کے بعد واؤ آئے۔",
    definitionEnglish:
      "Madd means 'stretching' — holding a vowel sound longer than normal. It happens when alif follows fatha, ya follows kasra, or waw follows damma.",
    howToUrdu:
      "مد والے حرف کو 2 سے 6 حرکات تک کھینچ کر پڑھیں۔ بچوں کے لیے: ایک سانس میں 2 گنتی تک کھینچنا کافی ہے۔",
    howToEnglish:
      "Stretch the Madd letter for 2 to 6 beats. For kids: holding it for a 2-count is enough.",
    example: {
      full: "اَلْحَمْدُ لِلهِ رَبِّ الْعَالَمِيْنَ",
      highlight: "الْعَالَمِيْنَ",
      source: "Surah al-Fatiha 1:2",
      meaning: "All praise is for Allah, Lord of all worlds",
    },
  },
  {
    number: 3,
    type: "ghunnah",
    nameEnglish: "Ghunnah",
    nameArabic: "غُنَّة",
    nameUrdu: "غُنَّہ (ناک سے آواز)",
    color: "#15803D",
    emoji: "👃",
    definitionUrdu:
      "غنّہ کا مطلب ہے 'ناک سے آواز نکالنا'۔ جب نون (نّ) یا میم (مّ) پر شدّہ ہو، تو آواز ناک سے آتی ہے اور 2 حرکات تک کھینچی جاتی ہے۔",
    definitionEnglish:
      "Ghunnah means 'nasal sound'. When ن or م has a shadda on it, the sound comes through the nose and is held for 2 beats.",
    howToUrdu:
      "ناک پر انگلی رکھ کر پڑھیں — اگر ناک ہلتی ہے، تو آپ غنّہ صحیح پڑھ رہے ہیں! 'نَّ' یا 'مَّ' کو 'نننن' یا 'ممم' کی طرح ہلکا سا کھینچیں۔",
    howToEnglish:
      "Put your finger on your nose while reciting — if your nose vibrates, you're doing Ghunnah right! Hold the 'nn' or 'mm' sound for 2 beats.",
    example: {
      full: "اِنَّا اَعْطَيْنٰكَ الْكَوْثَرَ",
      highlight: "اِنَّا",
      source: "Surah al-Kauthar 108:1",
      meaning: "Indeed, We have granted you al-Kauthar",
    },
  },
  {
    number: 4,
    type: "shaddah",
    nameEnglish: "Shaddah",
    nameArabic: "شَدَّة",
    nameUrdu: "شدّہ (حرف دوگنا)",
    color: "#1D4ED8",
    emoji: "💪",
    definitionUrdu:
      "شدّہ کا نشان ( ّ ) حرف کو دوگنا کر دیتا ہے۔ مثلاً 'ر' پر شدّہ ہو تو وہ 'رّ' بن جاتا ہے، اور پہلے ساکن، پھر متحرک پڑھا جاتا ہے۔",
    definitionEnglish:
      "The Shaddah mark ( ّ ) doubles a letter. For example, ر with shaddah becomes 'rr' — pronounced first sukun, then with its vowel.",
    howToUrdu:
      "شدّہ والے حرف پر ذرا زور دیں اور رکیں۔ 'الرَّحْمٰن' میں 'ر' دو بار سنائی دیتی ہے — پہلے ar، پھر rah۔",
    howToEnglish:
      "Press slightly and pause on the doubled letter. In 'Ar-Rahman', the ر is heard twice — first ar, then rah.",
    example: {
      full: "الرَّحْمٰنِ الرَّحِيْمِ",
      highlight: "الرَّحْمٰنِ",
      source: "Surah al-Fatiha 1:3",
      meaning: "The Most Compassionate, the Most Merciful",
    },
  },
  {
    number: 5,
    type: "qalqalah",
    nameEnglish: "Qalqalah",
    nameArabic: "قَلْقَلَة",
    nameUrdu: "قَلقلہ (آواز اچھلنا)",
    color: "#7C3AED",
    emoji: "🎯",
    definitionUrdu:
      "قلقلہ کا مطلب ہے 'اچھلنا'۔ پانچ حروف — ق ط ب ج د (یاد کرنے کا طریقہ: قُطْبِ جَدّ) — جب ساکن ہوں یا وقف پر آئیں، تو ان میں 'بازگشت' یا 'اچھلنے والی آواز' آتی ہے۔",
    definitionEnglish:
      "Qalqalah means 'bouncing'. Five letters — ق ط ب ج د (mnemonic: 'Qutb-e-Jadd') — when they have sukun or come at the end where you stop, make a 'bouncing echo' sound.",
    howToUrdu:
      "ان حروف کو پڑھتے وقت ہلکا سا 'اچھلنا' محسوس کریں — جیسے 'اَحَدْ' کا آخری 'د' یا 'وَقَبَ' کا آخری 'ب' جب آپ رکیں۔",
    howToEnglish:
      "Feel a tiny 'bounce' when reciting these letters — like the final د in 'Ahad' or the final ب in 'Waqab' when you stop.",
    example: {
      full: "وَ مِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَ",
      highlight: "وَقَبَ",
      source: "Surah al-Falaq 113:3",
      meaning: "And from the evil of darkness when it spreads",
    },
  },
];

export function masteryKey(cardNumber: number): string {
  return `tjwd:${cardNumber}`;
}
