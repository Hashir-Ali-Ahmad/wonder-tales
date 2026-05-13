/**
 * Iman & Arkan — Pillars of Islam (5) + Articles of Faith (6).
 *
 * The two foundational frames every Pakistani Sunni kid learns:
 *   - Arkan-e-Islam (ارکانِ اسلام) — what a Muslim DOES: 5 pillars
 *   - Iman-e-Mufassal (ایمانِ مفصّل) — what a Muslim BELIEVES: 6 articles
 *
 * Both come from the famous Hadith of Jibril (Jibreel AS came to the
 * Prophet ﷺ in human form and asked him to define Islam, Iman, and
 * Ihsan):
 *   • Sahih Bukhari 50 / Sahih Muslim 8 (Abu Hurairah RA)
 *   • Sahih Muslim 8 (Umar ibn al-Khattab RA) — the longer version
 *
 * Cross-referenced with:
 *   • Bahishti Zewar — Aqaid (Beliefs) chapter
 *   • Mufti Taqi Usmani's *Bunyadi Aqaid* (Maktaba Ma'arif-ul-Quran)
 *   • Standard Pakistani Class 1-3 Islamiat textbooks
 *
 * **Content review pending** — standard Hanafi creed sourced from
 * primary hadith; should be reviewed by a qualified Islamic educator
 * before final client release (per profeature.md §15 risk note).
 */

export interface IslamicTeaching {
  /** Stable position 1..11 (5 Pillars + 6 Articles). */
  number: number;
  /** "pillar" or "article" — used for visual grouping and stage tabs. */
  category: "pillar" | "article";
  /** Pillar/article number within its category (1..5 or 1..6). */
  indexInCategory: number;
  /** Urdu / Arabic title. */
  titleUrdu: string;
  /** English title. */
  titleEnglish: string;
  /** Short emoji visual. */
  emoji: string;
  /** What this means — concise definition (English). */
  shortEnglish: string;
  /** What this means — concise definition (Urdu). */
  shortUrdu: string;
  /** Kid-friendly "how to / what it looks like" explainer (Urdu). */
  howToUrdu: string;
  /** Kid-friendly explainer (English). */
  howToEnglish: string;
  /** Optional Arabic phrase (Shahadah text, Iman-e-Mufassal text,
   *  etc.) — shown in Amiri Naskh when present. */
  arabicPhrase?: string;
  /** Romanised reading of the phrase (if any). */
  roman?: string;
  /** Authentic source citation surfaced as a footer chip. */
  source: string;
  /** Theme colour. */
  color: string;
}

export const ISLAMIC_TEACHINGS: IslamicTeaching[] = [
  // ─── 5 Pillars of Islam (Arkan-e-Islam) ───────────────────────
  {
    number: 1,
    category: "pillar",
    indexInCategory: 1,
    titleUrdu: "شہادت",
    titleEnglish: "Shahadah",
    emoji: "☝️",
    shortEnglish: "Declaration of faith",
    shortUrdu: "گواہی دینا",
    howToUrdu:
      "دل سے یقین کرکے زبان سے کہنا: 'اللّٰہ کے سوا کوئی معبود نہیں اور محمد ﷺ اللّٰہ کے رسول ہیں'۔ ہر مسلمان کا پہلا اور سب سے اہم رکن۔",
    howToEnglish:
      "Believe in your heart and say with your tongue: 'There is no god but Allah, and Muhammad ﷺ is the Messenger of Allah.' Every Muslim's first and most important pillar.",
    arabicPhrase:
      "اَشْهَدُ اَنْ لَّآ اِلٰهَ اِلَّا اللهُ وَ اَشْهَدُ اَنَّ مُحَمَّدًا رَّسُوْلُ اللهِ",
    roman:
      "Ash-hadu an la ilaha illallah, wa ash-hadu anna Muhammadan Rasoolullah",
    source:
      "Sahih Bukhari 8 · Muslim 16 (Hadith of Ibn Umar RA — \"Islam is built on five…\")",
    color: "#0F766E",
  },
  {
    number: 2,
    category: "pillar",
    indexInCategory: 2,
    titleUrdu: "نماز",
    titleEnglish: "Salah",
    emoji: "🕌",
    shortEnglish: "Five daily prayers",
    shortUrdu: "پانچ وقت کی نماز",
    howToUrdu:
      "ہر روز پانچ نمازیں قائم کرنا: فجر، ظہر، عصر، مغرب، عشاء۔ یہ ہمارا اللّٰہ سے سیدھا رابطہ ہے۔",
    howToEnglish:
      "Establish the five daily prayers: Fajr (dawn), Zuhr (noon), Asr (afternoon), Maghrib (sunset), Isha (night). Our direct connection with Allah.",
    source:
      "Sahih Bukhari 8 · Muslim 16. Prayer details in Sahih Bukhari 793, Sahih Muslim 397.",
    color: "#1D4ED8",
  },
  {
    number: 3,
    category: "pillar",
    indexInCategory: 3,
    titleUrdu: "زکات",
    titleEnglish: "Zakat",
    emoji: "🎁",
    shortEnglish: "Annual charity",
    shortUrdu: "سالانہ مال کی صفائی",
    howToUrdu:
      "اپنی دولت میں سے ہر سال 2.5% غریبوں کو دینا (جب مال ایک حد سے زیادہ ہو)۔ اللّٰہ کے دیے ہوئے میں سے دوسروں کی مدد کرنا۔",
    howToEnglish:
      "Give 2.5% of your savings each year to those in need (once you have more than the minimum amount). Sharing what Allah has given you with others.",
    source:
      "Sahih Bukhari 8 · Muslim 16. Calculation rules in Sahih Bukhari 1395, Abu Dawud 1572.",
    color: "#16A34A",
  },
  {
    number: 4,
    category: "pillar",
    indexInCategory: 4,
    titleUrdu: "روزہ",
    titleEnglish: "Saum (Fasting)",
    emoji: "🌙",
    shortEnglish: "Fasting in Ramadan",
    shortUrdu: "رمضان کے روزے رکھنا",
    howToUrdu:
      "رمضان کے مہینے میں صبح صادق سے غروبِ آفتاب تک کچھ کھائے پیئے بغیر رہنا، اور برے کاموں سے بچنا۔ بچے سات سال کے بعد آہستہ آہستہ روزہ رکھنا سیکھتے ہیں۔",
    howToEnglish:
      "In the month of Ramadan, abstain from food, drink, and bad behaviour from before dawn until sunset. Kids start learning by keeping shorter fasts after age seven.",
    source:
      "Sahih Bukhari 8 · Muslim 16. Ramadan rules in Sahih Bukhari 1898-1901.",
    color: "#7C3AED",
  },
  {
    number: 5,
    category: "pillar",
    indexInCategory: 5,
    titleUrdu: "حج",
    titleEnglish: "Hajj",
    emoji: "🕋",
    shortEnglish: "Pilgrimage to Makkah",
    shortUrdu: "مکہ کا حج",
    howToUrdu:
      "زندگی میں ایک بار مکہ مکرمہ جا کر حج کرنا — اگر آپ صحت مند اور صاحبِ استطاعت ہوں۔ یہ ہر مسلمان کا خواب ہے کہ کعبہ شریف کا طواف کرے۔",
    howToEnglish:
      "Visit Makkah for the pilgrimage once in your lifetime — if you are healthy and can afford it. Every Muslim's dream is to perform Tawaf around the Holy Kaaba.",
    source:
      "Sahih Bukhari 8 · Muslim 16. Hajj rituals in Sahih Bukhari 1623-1797.",
    color: "#DC2626",
  },

  // ─── 6 Articles of Faith (Iman-e-Mufassal) ────────────────────
  {
    number: 6,
    category: "article",
    indexInCategory: 1,
    titleUrdu: "اللّٰہ پر ایمان",
    titleEnglish: "Belief in Allah",
    emoji: "🌌",
    shortEnglish: "Allah is One, Eternal, Most Powerful",
    shortUrdu: "اللّٰہ ایک ہے، ہمیشہ سے ہے، سب کا پیدا کرنے والا",
    howToUrdu:
      "یقین رکھنا کہ اللّٰہ ایک ہے، اس جیسا کوئی نہیں، اسی نے سب کچھ بنایا اور وہی سب کا مالک ہے۔",
    howToEnglish:
      "Believe that Allah is One, unique, with no partner. He created everything and owns everything. He is the only One worthy of worship.",
    source: "Sahih Muslim 8 (Hadith of Jibreel AS — Umar ibn al-Khattab RA)",
    color: "#0F766E",
  },
  {
    number: 7,
    category: "article",
    indexInCategory: 2,
    titleUrdu: "فرشتوں پر ایمان",
    titleEnglish: "Belief in Angels",
    emoji: "👼",
    shortEnglish: "Allah's noble creatures of light",
    shortUrdu: "اللّٰہ کے نور سے بنے فرشتوں پر یقین",
    howToUrdu:
      "یقین رکھنا کہ اللّٰہ نے فرشتے بنائے جو ہمیشہ اس کا حکم مانتے ہیں۔ جبرائیل، میکائیل، اسرافیل، عزرائیل علیہم السلام مشہور ہیں۔",
    howToEnglish:
      "Believe in angels — Allah's creatures made of light who always obey Him. The famous ones are Jibrail, Mikail, Israfil, and Izrail (peace be upon them).",
    source: "Sahih Muslim 8 (Hadith of Jibreel). Quran 35:1 mentions angels with wings.",
    color: "#0891B2",
  },
  {
    number: 8,
    category: "article",
    indexInCategory: 3,
    titleUrdu: "کتابوں پر ایمان",
    titleEnglish: "Belief in Books",
    emoji: "📖",
    shortEnglish: "Allah's revealed books — Qur'an is the final",
    shortUrdu: "اللّٰہ کی اتاری ہوئی کتابوں پر یقین",
    howToUrdu:
      "یقین رکھنا کہ اللّٰہ نے انبیاء پر کتابیں نازل کیں — توریت (موسیٰ علیہ السلام)، زبور (داؤد علیہ السلام)، انجیل (عیسیٰ علیہ السلام) اور قرآن (محمد ﷺ پر)۔ قرآن آخری اور سب سے کامل کتاب ہے۔",
    howToEnglish:
      "Believe Allah sent books to His prophets — Tawrah to Musa AS, Zaboor to Dawud AS, Injeel to Isa AS, and the Qur'an to Muhammad ﷺ. The Qur'an is the final and complete book.",
    source: "Sahih Muslim 8. Books mentioned in Quran 5:44-48.",
    color: "#7C3AED",
  },
  {
    number: 9,
    category: "article",
    indexInCategory: 4,
    titleUrdu: "رسولوں پر ایمان",
    titleEnglish: "Belief in Messengers",
    emoji: "✨",
    shortEnglish: "Prophets sent by Allah — Muhammad ﷺ is the last",
    shortUrdu: "اللّٰہ کے رسولوں پر یقین، محمد ﷺ آخری نبی",
    howToUrdu:
      "یقین رکھنا کہ اللّٰہ نے ہر قوم میں نبی بھیجے۔ قرآن میں 25 انبیاء کا نام ہے — آدم، نوح، ابراہیم، موسیٰ، عیسیٰ علیہم السلام اور سب سے آخری ہمارے پیارے نبی محمد ﷺ۔",
    howToEnglish:
      "Believe Allah sent prophets to every nation. The Qur'an names 25 — Adam, Nuh, Ibrahim, Musa, Isa AS — and the final and beloved one is our Prophet Muhammad ﷺ.",
    source: "Sahih Muslim 8. The 25 prophets named in the Qur'an (Surah al-An'am 6:83-86).",
    color: "#16A34A",
  },
  {
    number: 10,
    category: "article",
    indexInCategory: 5,
    titleUrdu: "آخرت کے دن پر ایمان",
    titleEnglish: "Belief in the Day of Judgement",
    emoji: "⚖️",
    shortEnglish: "The Last Day — when everyone is judged",
    shortUrdu: "قیامت اور حساب کے دن پر یقین",
    howToUrdu:
      "یقین رکھنا کہ ایک دن سب لوگ مر کر زندہ ہوں گے اور اللّٰہ کے سامنے اپنے اعمال کا حساب دیں گے۔ نیک لوگوں کو جنت، برے لوگوں کو جہنم۔",
    howToEnglish:
      "Believe that one day everyone will be brought back to life and stand before Allah to account for their deeds. Good people enter Jannah (Paradise), bad people enter Jahannam (Hellfire).",
    source:
      "Sahih Muslim 8. Detailed in Surah al-Qari'ah, az-Zalzalah, and Yaseen.",
    color: "#CA8A04",
  },
  {
    number: 11,
    category: "article",
    indexInCategory: 6,
    titleUrdu: "تقدیر پر ایمان",
    titleEnglish: "Belief in Qadr (Divine Decree)",
    emoji: "🌠",
    shortEnglish: "Allah knows and controls everything — good and bad",
    shortUrdu: "اللّٰہ کی تقدیر پر یقین — اچھائی اور برائی اسی کی طرف سے",
    howToUrdu:
      "یقین رکھنا کہ جو کچھ بھی ہوتا ہے، اچھا ہو یا برا، وہ سب اللّٰہ کے علم اور حکم سے ہوتا ہے۔ ہم محنت کرتے ہیں اور اللّٰہ پر بھروسہ بھی رکھتے ہیں۔",
    howToEnglish:
      "Believe that everything — good or bad — happens by Allah's knowledge and decree. We do our best AND trust Allah with the outcome.",
    source:
      "Sahih Muslim 8. Detailed Hadith on Qadr in Tirmidhi 2516 (Ibn Abbas RA).",
    color: "#A21CAF",
  },
];

export const PILLARS = ISLAMIC_TEACHINGS.filter(
  (t) => t.category === "pillar",
);
export const ARTICLES = ISLAMIC_TEACHINGS.filter(
  (t) => t.category === "article",
);

/**
 * Full Iman-e-Mufassal recitation — the standard Pakistani Madrasa
 * memorisation text combining all 6 articles into a single Arabic
 * phrase. Surfaced at the end of the deck as a "now recite it all
 * together" celebration.
 */
export const IMAN_E_MUFASSAL = {
  arabic:
    "اٰمَنْتُ بِاللهِ وَ مَلَائِكَتِهٖ وَ كُتُبِهٖ وَ رُسُلِهٖ وَ الْيَوْمِ الْاٰخِرِ وَ الْقَدْرِ خَيْرِهٖ وَ شَرِّهٖ مِنَ اللهِ تَعَالٰى وَ الْبَعْثِ بَعْدَ الْمَوْتِ",
  roman:
    "Aamantu billahi wa malaa'ikatihi wa kutubihi wa rusulihi wal-yawmil-aakhiri wal-qadri khayrihi wa sharrihi minallahi ta'aala wal-ba'thi ba'dal-mawt",
  urduMeaning:
    "میں ایمان لایا اللّٰہ پر، اس کے فرشتوں پر، اس کی کتابوں پر، اس کے رسولوں پر، آخرت کے دن پر، تقدیر پر کہ اچھائی اور برائی سب اللّٰہ تعالیٰ کی طرف سے ہے، اور مرنے کے بعد دوبارہ زندہ کیے جانے پر۔",
  englishMeaning:
    "I believe in Allah, His angels, His books, His messengers, the Last Day, and in Qadr — that good and bad are from Allah Most High — and in resurrection after death.",
  source:
    "Standard Pakistani Madrasa text combining the 6 articles from the Hadith of Jibreel (Sahih Muslim 8) with the addition of 'Ba'th ba'dal-mawt' (resurrection) for emphasis.",
};

export function masteryKey(teachingNumber: number): string {
  return `iman:${teachingNumber}`;
}
