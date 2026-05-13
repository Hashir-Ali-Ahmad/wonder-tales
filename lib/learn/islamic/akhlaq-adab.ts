/**
 * Akhlaq & Adab — character and manners for Pakistani Sunni kids.
 *
 * Bundled into a single deck of 12 cards covering the two halves of
 * Islamic ethics:
 *   • Akhlaq (اخلاق) — INNER character: kindness, truthfulness, honesty,
 *     respect for parents, patience, gratitude, sharing, forgiveness.
 *   • Adab (آداب) — OUTER manners: how to greet, eat, enter the masjid,
 *     prepare for sleep.
 *
 * Every entry carries an authentic Hadith or Qur'an citation as a
 * source chip so a content reviewer (and a parent reading along) can
 * verify it isn't invented. Sources cross-referenced with:
 *   • Riyad-us-Saliheen (Imam Nawawi) — the standard Pakistani-school
 *     character anthology
 *   • Mufti Taqi Usmani's *Islami Akhlaq* (Maktaba Ma'arif-ul-Quran)
 *   • Bahishti Zewar — Akhlaq + Adab chapters
 *
 * **Content review pending** — standard Pakistani Sunni-school
 * versions sourced from primary hadith collections; should be
 * reviewed by a qualified Islamic educator before final client
 * release (per profeature.md §15 risk note).
 */

export interface AkhlaqTeaching {
  /** Position 1..12 — 8 Akhlaq cards then 4 Adab cards. */
  number: number;
  /** "akhlaq" (inner virtue) or "adab" (outer manner). Drives the
   *  category-tinted chip + stage tab styling. */
  category: "akhlaq" | "adab";
  /** Index within category — 1..8 for akhlaq, 1..4 for adab. */
  indexInCategory: number;
  /** Urdu title — اخلاق-style native rendering. */
  titleUrdu: string;
  /** English title. */
  titleEnglish: string;
  /** Big visual emoji. */
  emoji: string;
  /** Short Urdu definition. */
  shortUrdu: string;
  /** Short English definition. */
  shortEnglish: string;
  /** Why it matters / what it looks like for a kid (Urdu). */
  whyMattersUrdu: string;
  /** Why it matters / what it looks like for a kid (English). */
  whyMattersEnglish: string;
  /** Optional Arabic Hadith / Qur'an snippet — short and memorable
   *  so the kid can hold onto one direct phrase from the source. */
  arabicQuote?: string;
  /** Romanised reading of the quote. */
  romanQuote?: string;
  /** Urdu meaning of the quote. */
  quoteMeaningUrdu?: string;
  /** English meaning of the quote. */
  quoteMeaningEnglish?: string;
  /** Authentic source citation (hadith reference / Qur'an chapter:ayah). */
  source: string;
  /** Theme colour. */
  color: string;
}

export const AKHLAQ_TEACHINGS: AkhlaqTeaching[] = [
  // ─── Akhlaq (Inner character) ──────────────────────────────────
  {
    number: 1,
    category: "akhlaq",
    indexInCategory: 1,
    titleUrdu: "مہربانی",
    titleEnglish: "Kindness",
    emoji: "💝",
    shortUrdu: "دوسروں کے ساتھ نرمی اور محبت",
    shortEnglish: "Being gentle and loving with others",
    whyMattersUrdu:
      "اللّٰہ کے رسول ﷺ نے فرمایا: 'اللّٰہ نرمی پسند فرماتا ہے اور نرمی والے کو وہ کچھ عطا فرماتا ہے جو سختی والے کو نہیں دیتا۔' چھوٹے بہن بھائیوں، جانوروں، حتیٰ کہ پودوں کے ساتھ بھی نرمی کریں۔",
    whyMattersEnglish:
      "The Prophet ﷺ said: 'Allah is kind and loves kindness in all matters.' Be gentle with your siblings, animals, even plants — Allah loves the kind.",
    arabicQuote: "اِنَّ اللّٰهَ يُحِبُّ الرِّفْقَ فِي الْاَمْرِ كُلِّهٖ",
    romanQuote: "Innallaha yuhibbur-rifqa fil-amri kullih",
    quoteMeaningUrdu: "بے شک اللّٰہ ہر معاملے میں نرمی کو پسند کرتا ہے",
    quoteMeaningEnglish: "Indeed, Allah loves gentleness in all matters",
    source: "Sahih Bukhari 6927 · Sahih Muslim 2593 (Aisha RA)",
    color: "#DB2777",
  },
  {
    number: 2,
    category: "akhlaq",
    indexInCategory: 2,
    titleUrdu: "سچائی",
    titleEnglish: "Truthfulness (Sidq)",
    emoji: "🌟",
    shortUrdu: "ہمیشہ سچ بولنا",
    shortEnglish: "Always speaking the truth",
    whyMattersUrdu:
      "نبی ﷺ نے فرمایا: 'سچائی نیکی کی طرف لے جاتی ہے اور نیکی جنت کی طرف۔' اگر سچ بولنا مشکل لگے تب بھی سچ بولیں — اللّٰہ سچ بولنے والوں سے محبت کرتا ہے۔",
    whyMattersEnglish:
      "The Prophet ﷺ said: 'Truthfulness leads to righteousness, and righteousness leads to Paradise.' Tell the truth even when it's hard — Allah loves those who are truthful.",
    arabicQuote: "اِنَّ الصِّدْقَ يَهْدِيْ اِلَى الْبِرِّ",
    romanQuote: "Innas-sidqa yahdee ilal-birr",
    quoteMeaningUrdu: "بے شک سچائی نیکی کی راہ دکھاتی ہے",
    quoteMeaningEnglish: "Indeed, truthfulness guides to righteousness",
    source: "Sahih Bukhari 6094 · Sahih Muslim 2607 (Ibn Mas'ud RA)",
    color: "#CA8A04",
  },
  {
    number: 3,
    category: "akhlaq",
    indexInCategory: 3,
    titleUrdu: "ایمان داری",
    titleEnglish: "Honesty (Amanah)",
    emoji: "🤝",
    shortUrdu: "امانت میں خیانت نہ کرنا",
    shortEnglish: "Not betraying a trust",
    whyMattersUrdu:
      "جب کوئی آپ کو کوئی چیز سونپے یا کوئی راز بتائے، اسے محفوظ رکھیں۔ نبی ﷺ نے فرمایا: 'منافق کی تین نشانیاں ہیں — ان میں سے ایک یہ کہ جب اسے امانت سونپی جائے تو خیانت کرے۔'",
    whyMattersEnglish:
      "When someone gives you something to keep or tells you a secret, protect it. The Prophet ﷺ said: 'There are three signs of a hypocrite — one of them is that when given a trust, he betrays it.'",
    arabicQuote: "اَدِّ الْاَمَانَةَ اِلٰى مَنِ ائْتَمَنَكَ",
    romanQuote: "Addil-amanata ila manitamanak",
    quoteMeaningUrdu: "جس نے تمہیں امانت سونپی، اسے واپس لوٹاؤ",
    quoteMeaningEnglish: "Return the trust to the one who entrusted you",
    source: "Sunan Abi Dawud 3535 · Tirmidhi 1264 (Abu Hurairah RA)",
    color: "#0F766E",
  },
  {
    number: 4,
    category: "akhlaq",
    indexInCategory: 4,
    titleUrdu: "والدین کا ادب",
    titleEnglish: "Respect for Parents",
    emoji: "👨‍👩‍👧",
    shortUrdu: "ماں باپ سے محبت اور ادب",
    shortEnglish: "Love and respect for mom and dad",
    whyMattersUrdu:
      "اللّٰہ نے قرآن میں فرمایا: 'انہیں اف تک نہ کہو، نہ انہیں جھڑکو، اور ان سے عزت سے بات کرو۔' ماں باپ کی خدمت کرنا، ان کی بات ماننا، ان کے لیے دعا کرنا — یہ سب جنت کی چابیاں ہیں۔",
    whyMattersEnglish:
      "Allah says in the Qur'an: 'Do not say to them even \"uff\", nor scold them, but speak to them with respect.' Helping your parents, listening to them, praying for them — these are the keys to Paradise.",
    arabicQuote: "وَ بِالْوَالِدَيْنِ اِحْسَانًا",
    romanQuote: "Wa bil-walidayni ihsanaa",
    quoteMeaningUrdu: "اور والدین کے ساتھ احسان کرو",
    quoteMeaningEnglish: "And be kind to your parents",
    source: "Qur'an 17:23-24 · Sahih Bukhari 5971 (Ibn Umar RA)",
    color: "#DC2626",
  },
  {
    number: 5,
    category: "akhlaq",
    indexInCategory: 5,
    titleUrdu: "صبر",
    titleEnglish: "Patience (Sabr)",
    emoji: "🌱",
    shortUrdu: "مشکل وقت میں ہمت نہ ہارنا",
    shortEnglish: "Not giving up when things are hard",
    whyMattersUrdu:
      "جب کوئی چیز نہ ملے، یا کوئی چوٹ لگے، یا کوئی پریشانی ہو — تو غصہ نہیں کرنا، صبر کرنا ہے۔ نبی ﷺ نے فرمایا: 'صبر روشنی ہے۔'",
    whyMattersEnglish:
      "When you can't get something, or you get hurt, or something upsets you — don't get angry, be patient. The Prophet ﷺ said: 'Patience is light.'",
    arabicQuote: "اِنَّ اللّٰهَ مَعَ الصَّابِرِيْنَ",
    romanQuote: "Innallaha ma'as-sabireen",
    quoteMeaningUrdu: "بے شک اللّٰہ صبر کرنے والوں کے ساتھ ہے",
    quoteMeaningEnglish: "Indeed, Allah is with those who are patient",
    source: "Qur'an 2:153 · Sahih Muslim 223 (Abu Malik RA)",
    color: "#16A34A",
  },
  {
    number: 6,
    category: "akhlaq",
    indexInCategory: 6,
    titleUrdu: "شکر",
    titleEnglish: "Gratitude (Shukr)",
    emoji: "🙏",
    shortUrdu: "اللّٰہ اور لوگوں کا شکریہ ادا کرنا",
    shortEnglish: "Saying thank you to Allah and to people",
    whyMattersUrdu:
      "ہر کھانے، ہر کپڑے، ہر نعمت پر 'الحمدللّٰہ' کہیں۔ اور جو کوئی آپ کے ساتھ بھلائی کرے، اسے 'شکریہ' یا 'جزاک اللّٰہ' کہیں۔ نبی ﷺ نے فرمایا: 'جو لوگوں کا شکریہ ادا نہیں کرتا، وہ اللّٰہ کا بھی شکر ادا نہیں کرتا۔'",
    whyMattersEnglish:
      "Say Alhamdulillah for every meal, every piece of clothing, every blessing. And to anyone who does something good for you, say 'shukriya' or 'JazakAllah'. The Prophet ﷺ said: 'One who doesn't thank people, hasn't thanked Allah.'",
    arabicQuote: "لَئِنْ شَكَرْتُمْ لَاَزِيْدَنَّكُمْ",
    romanQuote: "La'in shakartum la-azeedannakum",
    quoteMeaningUrdu: "اگر تم شکر کرو گے تو میں تمہیں اور زیادہ دوں گا",
    quoteMeaningEnglish: "If you are grateful, I will surely give you more",
    source: "Qur'an 14:7 · Sunan Abi Dawud 4811 (Abu Hurairah RA)",
    color: "#7C3AED",
  },
  {
    number: 7,
    category: "akhlaq",
    indexInCategory: 7,
    titleUrdu: "بانٹنا",
    titleEnglish: "Sharing",
    emoji: "🍪",
    shortUrdu: "اپنی چیزیں دوسروں کو دینا",
    shortEnglish: "Giving from what you have to others",
    whyMattersUrdu:
      "اپنا کھانا، کھلونے، اور وقت دوسروں کے ساتھ بانٹیں — خاص طور پر ان کے ساتھ جن کے پاس کم ہے۔ نبی ﷺ نے فرمایا: 'تم میں سے کوئی مسلمان نہیں ہو سکتا جب تک وہ اپنے بھائی کے لیے وہی نہ چاہے جو اپنے لیے چاہتا ہے۔'",
    whyMattersEnglish:
      "Share your food, toys, and time with others — especially those who have less. The Prophet ﷺ said: 'None of you truly believes until he wants for his brother what he wants for himself.'",
    arabicQuote: "لَا يُؤْمِنُ اَحَدُكُمْ حَتّٰى يُحِبَّ لِاَخِيْهِ مَا يُحِبُّ لِنَفْسِهٖ",
    romanQuote: "La yu'minu ahadukum hatta yuhibba li-akheehi ma yuhibbu li-nafsih",
    quoteMeaningUrdu: "تم میں سے کوئی مومن نہیں ہو سکتا جب تک اپنے بھائی کے لیے وہ نہ چاہے جو اپنے لیے چاہتا ہے",
    quoteMeaningEnglish: "None of you truly believes until he loves for his brother what he loves for himself",
    source: "Sahih Bukhari 13 · Sahih Muslim 45 (Anas ibn Malik RA)",
    color: "#0891B2",
  },
  {
    number: 8,
    category: "akhlaq",
    indexInCategory: 8,
    titleUrdu: "معاف کرنا",
    titleEnglish: "Forgiveness",
    emoji: "🕊️",
    shortUrdu: "غصے کو بھول جانا، معاف کر دینا",
    shortEnglish: "Letting go of anger, forgiving others",
    whyMattersUrdu:
      "اگر کوئی آپ کو نقصان پہنچائے یا برا بولے، تو غصہ نہ کریں۔ اللّٰہ سے دعا کریں اور معاف کر دیں۔ نبی ﷺ کبھی کسی سے بدلہ نہیں لیتے تھے۔ اللّٰہ معاف کرنے والوں کو پسند کرتا ہے۔",
    whyMattersEnglish:
      "If someone hurts you or speaks badly, don't get angry. Pray to Allah and forgive them. The Prophet ﷺ never took revenge on anyone. Allah loves those who forgive.",
    arabicQuote: "وَ اَنْ تَعْفُوْۤا اَقْرَبُ لِلتَّقْوٰى",
    romanQuote: "Wa an ta'foo aqrabu lit-taqwa",
    quoteMeaningUrdu: "اور یہ کہ تم معاف کر دو، یہ تقویٰ کے زیادہ قریب ہے",
    quoteMeaningEnglish: "But to forgive is closer to righteousness",
    source: "Qur'an 2:237 · Sahih Bukhari 6024 (Aisha RA)",
    color: "#A21CAF",
  },

  // ─── Adab (Outer manners / Etiquette) ──────────────────────────
  {
    number: 9,
    category: "adab",
    indexInCategory: 1,
    titleUrdu: "سلام کا ادب",
    titleEnglish: "Adab-e-Salam",
    emoji: "🤲",
    shortUrdu: "ملنے پر سلام کہنا اور جواب دینا",
    shortEnglish: "Greeting and replying to a greeting",
    whyMattersUrdu:
      "جب کسی سے ملیں، پہلے 'السلام علیکم' کہیں۔ جواب میں 'وعلیکم السلام و رحمۃ اللّٰہ' کہیں۔ نبی ﷺ نے فرمایا: 'چھوٹا بڑے کو سلام کرے، چلنے والا بیٹھے ہوئے کو، اور کم لوگ زیادہ لوگوں کو۔'",
    whyMattersEnglish:
      "When you meet someone, say 'Assalamu alaikum' first. Reply with 'Wa alaikum assalam wa rahmatullah'. The Prophet ﷺ said: 'The young should greet the elder, the one walking should greet the seated, and the smaller group should greet the larger group.'",
    arabicQuote: "اَلسَّلَامُ عَلَيْكُمْ وَ رَحْمَةُ اللّٰهِ وَ بَرَكَاتُهٗ",
    romanQuote: "Assalamu alaikum wa rahmatullahi wa barakatuh",
    quoteMeaningUrdu: "آپ پر سلامتی ہو، اللّٰہ کی رحمت اور برکات ہوں",
    quoteMeaningEnglish: "Peace be upon you, and Allah's mercy and blessings",
    source: "Sahih Bukhari 6234 · Sahih Muslim 2160 (Abu Hurairah RA)",
    color: "#1D4ED8",
  },
  {
    number: 10,
    category: "adab",
    indexInCategory: 2,
    titleUrdu: "کھانے کا ادب",
    titleEnglish: "Adab-e-Khaana (Eating)",
    emoji: "🍽️",
    shortUrdu: "بسم اللّٰہ، دائیں ہاتھ سے، اپنے قریب سے",
    shortEnglish: "Bismillah, right hand, eat what's near you",
    whyMattersUrdu:
      "نبی ﷺ نے عمر بن ابی سلمہ سے فرمایا: 'بیٹا! اللّٰہ کا نام لو (بسم اللّٰہ کہو)، دائیں ہاتھ سے کھاؤ، اور اپنے سامنے سے کھاؤ۔' کھانے کے بعد 'الحمدللّٰہ' کہنا اور پانی بیٹھ کر تین گھونٹ میں پینا بھی سنت ہے۔",
    whyMattersEnglish:
      "The Prophet ﷺ told the young boy Umar ibn Abi Salama: 'My boy! Say Bismillah, eat with your right hand, and eat from what is near you.' Also Sunnah: say Alhamdulillah after eating, and drink water sitting down in three sips.",
    arabicQuote: "سَمِّ اللّٰهَ ۞ وَ كُلْ بِيَمِيْنِكَ ۞ وَ كُلْ مِمَّا يَلِيْكَ",
    romanQuote: "Sammillah · wa kul bi-yameenika · wa kul mimma yaleek",
    quoteMeaningUrdu: "اللّٰہ کا نام لو، دائیں ہاتھ سے کھاؤ، اور اپنے قریب سے کھاؤ",
    quoteMeaningEnglish: "Say Allah's name, eat with your right hand, eat from what is near you",
    source: "Sahih Bukhari 5376 · Sahih Muslim 2022 (Umar ibn Abi Salama RA)",
    color: "#16A34A",
  },
  {
    number: 11,
    category: "adab",
    indexInCategory: 3,
    titleUrdu: "مسجد کا ادب",
    titleEnglish: "Adab-e-Masjid (Mosque)",
    emoji: "🕌",
    shortUrdu: "دائیں پاؤں سے داخل، بائیں سے باہر، دعا پڑھ کر",
    shortEnglish: "Enter with right foot, leave with left, with dua",
    whyMattersUrdu:
      "مسجد میں جاتے وقت دائیں پاؤں سے داخل ہوں اور یہ دعا پڑھیں: 'اَللّٰہُمَّ افْتَحْ لِيْ اَبْوَابَ رَحْمَتِكَ'۔ نکلتے وقت بائیں پاؤں سے نکلیں اور پڑھیں: 'اَللّٰہُمَّ اِنِّيْ اَسْاَلُكَ مِنْ فَضْلِكَ'۔ مسجد میں اونچی آواز سے نہ بولیں، بھاگیں نہیں۔",
    whyMattersEnglish:
      "Enter the mosque with your right foot and say: 'O Allah, open for me the gates of Your mercy.' Leave with your left foot and say: 'O Allah, I ask You from Your bounty.' Don't speak loudly inside, don't run around.",
    arabicQuote: "اَللّٰهُمَّ افْتَحْ لِيْ اَبْوَابَ رَحْمَتِكَ",
    romanQuote: "Allahummaftah li abwaba rahmatik",
    quoteMeaningUrdu: "اے اللّٰہ! میرے لیے اپنی رحمت کے دروازے کھول دے",
    quoteMeaningEnglish: "O Allah, open for me the gates of Your mercy",
    source: "Sahih Muslim 713 · Sunan Abi Dawud 465 (Abu Humaid / Abu Usaid RA)",
    color: "#EA580C",
  },
  {
    number: 12,
    category: "adab",
    indexInCategory: 4,
    titleUrdu: "سونے کا ادب",
    titleEnglish: "Adab-e-Sona (Sleep)",
    emoji: "🌙",
    shortUrdu: "وضو، دائیں کروٹ، دعا پڑھ کر سونا",
    shortEnglish: "Wudu, right side, with the sleep dua",
    whyMattersUrdu:
      "سونے سے پہلے وضو کریں، دائیں کروٹ پر لیٹیں، اور یہ دعا پڑھیں: 'بِاسْمِكَ اللّٰہُمَّ اَمُوْتُ وَاَحْیَا'۔ یہ نبی ﷺ کی سنت ہے۔ اٹھتے وقت بھی دعا پڑھیں اور 'الحمدللّٰہ' کہیں۔",
    whyMattersEnglish:
      "Before sleeping, make wudu, lie on your right side, and say: 'Bismika Allahumma amootu wa ahya' (O Allah, in Your name I die and live). This is the Sunnah. When you wake up, say Alhamdulillah too.",
    arabicQuote: "بِاسْمِكَ اللّٰهُمَّ اَمُوْتُ وَ اَحْيَا",
    romanQuote: "Bismika Allahumma amootu wa ahya",
    quoteMeaningUrdu: "اے اللّٰہ! تیرے نام کے ساتھ میں مرتا اور جیتا ہوں",
    quoteMeaningEnglish: "O Allah, in Your name I die and I live",
    source: "Sahih Bukhari 6314 · Sahih Muslim 2710 (Hudhayfa RA)",
    color: "#0F766E",
  },
];

export const AKHLAQ_CARDS = AKHLAQ_TEACHINGS.filter(
  (t) => t.category === "akhlaq",
);
export const ADAB_CARDS = AKHLAQ_TEACHINGS.filter(
  (t) => t.category === "adab",
);

export function masteryKey(teachingNumber: number): string {
  return `akhlaq:${teachingNumber}`;
}
