/**
 * Namaz Recitations — every Arabic phrase a Pakistani Sunni kid says
 * inside a single rakat, in the order it's recited.
 *
 * Pairs with the Salah Positions module: that one teaches the BODY
 * postures (where to put your head, hands, knees), this one teaches
 * the WORDS (what to say in each posture). Together they answer
 * "how do I actually pray?".
 *
 * ALL items sourced from primary Hanafi-school authorities. Each
 * entry carries its hadith citation so a reviewer can verify.
 * Translations cross-referenced with:
 *   • Mufti Taqi Usmani's *Namaz ke Masaa'il* (Idara Ma'arif-ul-Quran)
 *   • Bahishti Zewar — Namaz chapter
 *   • The standard Pakistani Madrasa Tashahhud / Durood booklet
 *
 * **Content review pending** — every Arabic text, citation and Urdu
 * translation should be reviewed by a qualified Islamic educator
 * before final client release (per profeature.md §15 risk note).
 */

export interface NamazRecitation {
  /** 1..11 — recitation order within a single rakat. */
  number: number;
  /** Urdu / Arabic name shown on the card title. */
  titleUrdu: string;
  /** Short English label. */
  titleEnglish: string;
  /** "Sana", "Tashahhud", "Durood" — the colloquial name a parent
   *  would use when prompting the kid. */
  nickname: string;
  /** Which Salah position this is recited in (links to the Salah
   *  Positions module's titleEnglish so the kid can cross-reference). */
  position: string;
  /** Full Arabic text with tashkeel (Amiri Naskh). */
  arabic: string;
  /** Romanised reading. */
  roman: string;
  /** Urdu translation. */
  urduMeaning: string;
  /** English translation. */
  englishMeaning: string;
  /** Authentic hadith citation — surfaced to the kid as a small
   *  footer chip so they (and parents) see this isn't invented. */
  source: string;
  /** Theme colour for the card + progress dot. */
  color: string;
}

export const NAMAZ_RECITATIONS: NamazRecitation[] = [
  {
    number: 1,
    titleUrdu: "ثنا",
    titleEnglish: "Sana",
    nickname: "Subhanaka Allahumma",
    position: "Qiyam",
    arabic:
      "سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَآ اِلٰهَ غَيْرُكَ",
    roman:
      "Subhanaka Allahumma wa bi-hamdika, wa tabarakas-muka, wa ta'ala jadduka, wa la ilaha ghayruk",
    urduMeaning:
      "اے اللّٰہ! تو پاک ہے اور تیری حمد کے ساتھ ہے، تیرا نام بابرکت ہے، تیری شان بلند ہے اور تیرے سوا کوئی معبود نہیں",
    englishMeaning:
      "Glory be to You, O Allah, and praise to You. Blessed is Your name, exalted is Your majesty. There is no god but You.",
    source: "Sunan Abi Dawud 776 · Tirmidhi 243 (Abu Sa'eed al-Khudri RA)",
    color: "#0F766E",
  },
  {
    number: 2,
    titleUrdu: "تعوّذ",
    titleEnglish: "Ta'awwuz",
    nickname: "A'udhu billah",
    position: "Qiyam",
    arabic: "اَعُوْذُ بِاللهِ مِنَ الشَّيْطٰنِ الرَّجِيْمِ",
    roman: "A'udhu billahi minash-shaytanir-rajeem",
    urduMeaning: "میں اللّٰہ کی پناہ مانگتا ہوں مردود شیطان سے",
    englishMeaning:
      "I seek refuge in Allah from the cursed Satan.",
    source: "Qur'an 16:98 (commanded before reciting the Qur'an)",
    color: "#1D4ED8",
  },
  {
    number: 3,
    titleUrdu: "تسمیہ",
    titleEnglish: "Tasmiya",
    nickname: "Bismillah",
    position: "Qiyam",
    arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ",
    roman: "Bismillahir-Rahmanir-Raheem",
    urduMeaning:
      "اللّٰہ کے نام سے جو بہت مہربان نہایت رحم والا ہے",
    englishMeaning:
      "In the name of Allah, the Most Compassionate, the Most Merciful.",
    source: "Qur'an — first verse of Surah al-Fatiha",
    color: "#7C3AED",
  },
  {
    number: 4,
    titleUrdu: "سورۃ الفاتحہ",
    titleEnglish: "Surah al-Fatiha",
    nickname: "The Opener",
    position: "Qiyam — after Tasmiya",
    arabic:
      "اَلْحَمْدُ لِلهِ رَبِّ الْعَالَمِيْنَ ۞ الرَّحْمٰنِ الرَّحِيْمِ ۞ مَالِكِ يَوْمِ الدِّيْنِ ۞ اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ ۞ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ۞ صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ ۞ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّآلِّيْنَ",
    roman:
      "Alhamdu lillahi Rabbil-Aalameen · Ar-Rahmanir-Raheem · Maaliki yawmid-deen · Iyyaaka na'budu wa iyyaaka nasta'een · Ihdinas-siraatal-mustaqeem · Siraatal-ladheena an'amta alayhim · Ghayril-maghdoobi alayhim wa lad-daalleen.",
    urduMeaning:
      "تمام تعریفیں اللّٰہ کے لیے جو سارے جہانوں کا رب ہے، بہت مہربان نہایت رحم والا، روزِ جزا کا مالک۔ ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں۔ ہمیں سیدھا راستہ دکھا، ان لوگوں کا راستہ جن پر تو نے انعام فرمایا، نہ کہ ان کا جن پر غضب ہوا اور نہ گمراہوں کا۔",
    englishMeaning:
      "All praise is for Allah, Lord of all worlds, the Most Compassionate, the Most Merciful, Master of the Day of Judgement. You alone we worship, and You alone we ask for help. Guide us to the straight path — the path of those You have blessed, not of those who incurred wrath, nor of those who went astray.",
    source: "Qur'an — Surah al-Fatiha (Chapter 1). Fard in every rakat — Sahih Bukhari 756 (Ubadah ibn as-Samit RA): \"There is no prayer for one who does not recite Fatiha-tul-Kitab.\"",
    color: "#16A34A",
  },
  {
    number: 5,
    titleUrdu: "سورۃ بعد الفاتحہ",
    titleEnglish: "Surah after Fatiha",
    nickname: "e.g. Surah al-Ikhlas",
    position: "Qiyam — after Fatiha (first 2 rakats)",
    arabic:
      "قُلْ هُوَ اللهُ اَحَدٌ ۞ اَللهُ الصَّمَدُ ۞ لَمْ يَلِدْ وَلَمْ يُوْلَدْ ۞ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
    roman:
      "Qul Huwallaahu Ahad · Allaahus-Samad · Lam yalid wa lam yoolad · Wa lam yakul-lahu kufuwan ahad.",
    urduMeaning:
      "کہہ دیجیے: وہ اللّٰہ ایک ہے۔ اللّٰہ بے نیاز ہے۔ نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد ہے۔ اور اس کے برابر کوئی نہیں۔",
    englishMeaning:
      "Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born. And there is none equal to Him.",
    source: "Qur'an — Surah al-Ikhlas (Chapter 112). After Fatiha in the first two rakats; **any short surah you've memorised** can be recited here — Ikhlas is the easiest first one for kids. Wajib in Hanafi for first two rakats.",
    color: "#0891B2",
  },
  {
    number: 6,
    titleUrdu: "تسبیحِ رکوع",
    titleEnglish: "Tasbeeh of Ruku",
    nickname: "Subhana Rabbiyal Azeem",
    position: "Ruku",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيْمِ",
    roman: "Subhana Rabbiyal Azeem",
    urduMeaning: "میرا عظمت والا رب پاک ہے",
    englishMeaning: "Glory be to my Lord, the Magnificent.",
    source: "Sunan Abi Dawud 869 · Tirmidhi 261 (Hudhayfa RA) — recite 3, 5 or 7 times",
    color: "#9333EA",
  },
  {
    number: 7,
    titleUrdu: "تسمیع و تحمید",
    titleEnglish: "Tasmee + Tahmeed",
    nickname: "Sami'Allahu... / Rabbana lakal hamd",
    position: "Qaumah",
    arabic: "سَمِعَ اللهُ لِمَنْ حَمِدَهٗ ۞ رَبَّنَا لَكَ الْحَمْدُ",
    roman: "Sami'Allahu liman hamidah · Rabbana laka-l-hamd",
    urduMeaning:
      "اللّٰہ نے سن لیا اس کی جس نے اس کی تعریف کی۔ اے ہمارے رب! تمام تعریفیں تیرے ہی لیے ہیں",
    englishMeaning:
      "Allah hears the one who praises Him. Our Lord, all praise is for You.",
    source: "Sahih Bukhari 795-796 (Abu Hurairah RA)",
    color: "#0EA5E9",
  },
  {
    number: 8,
    titleUrdu: "تسبیحِ سجدہ",
    titleEnglish: "Tasbeeh of Sajda",
    nickname: "Subhana Rabbiyal A'laa",
    position: "Sajda",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلٰى",
    roman: "Subhana Rabbiyal A'laa",
    urduMeaning: "میرا سب سے بلند رب پاک ہے",
    englishMeaning: "Glory be to my Lord, the Most High.",
    source: "Sunan Abi Dawud 869 · Tirmidhi 262 (Hudhayfa RA) — recite 3, 5 or 7 times",
    color: "#15803D",
  },
  {
    number: 9,
    titleUrdu: "جلسہ کی دعا",
    titleEnglish: "Jalsa Dua",
    nickname: "Rabbighfir lee warhamnee",
    position: "Between the two sajdahs",
    arabic: "اَللّٰهُمَّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَارْزُقْنِيْ",
    roman: "Allahummaghfir li warhamni wahdini wa-afini warzuqni",
    urduMeaning:
      "اے اللّٰہ! مجھے بخش دے، مجھ پر رحم فرما، مجھے ہدایت دے، مجھے عافیت دے اور مجھے رزق عطا فرما",
    englishMeaning:
      "O Allah, forgive me, have mercy on me, guide me, grant me wellbeing, and provide for me.",
    source: "Ibn Majah 898 · Abu Dawud 850 (Hudhayfa RA) — Hanafi practice",
    color: "#0F766E",
  },
  {
    number: 10,
    titleUrdu: "تشہّد (التَّحِيَّات)",
    titleEnglish: "Tashahhud — At-Tahiyyat",
    nickname: "At-Tahiyyat",
    position: "Tashahhud (Qa'da)",
    arabic:
      "اَلتَّحِيَّاتُ لِلهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَ رَحْمَةُ اللهِ وَ بَرَكَاتُهٗ، اَلسَّلَامُ عَلَيْنَا وَ عَلٰى عِبَادِ اللهِ الصَّالِحِيْنَ، اَشْهَدُ اَنْ لَّآ اِلٰهَ اِلَّا اللهُ وَ اَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهٗ وَ رَسُوْلُهٗ",
    roman:
      "At-tahiyyaatu lillahi was-salawaatu wat-tayyibaat, as-salaamu alayka ayyuhan-Nabiyyu wa rahmatullahi wa barakaatuh. As-salaamu alayna wa ala ibaadillahis-saaliheen. Ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan abduhu wa rasooluh.",
    urduMeaning:
      "تمام زبانی، بدنی اور مالی عبادتیں اللّٰہ ہی کے لیے ہیں۔ اے نبی ﷺ آپ پر سلام ہو اور اللّٰہ کی رحمت اور برکات۔ ہم پر اور اللّٰہ کے نیک بندوں پر سلامتی ہو۔ میں گواہی دیتا ہوں کہ اللّٰہ کے سوا کوئی معبود نہیں، اور میں گواہی دیتا ہوں کہ محمد ﷺ اللّٰہ کے بندے اور رسول ہیں۔",
    englishMeaning:
      "All compliments, prayers and pure things are for Allah. Peace be upon you, O Prophet ﷺ, and Allah's mercy and blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad ﷺ is His servant and Messenger.",
    source:
      "Sahih Bukhari 831 · Sahih Muslim 402 (Abdullah ibn Mas'ud RA) — Hanafi-preferred Tashahhud",
    color: "#CA8A04",
  },
  {
    number: 11,
    titleUrdu: "درودِ ابراہیمی",
    titleEnglish: "Durood-e-Ibrahimi",
    nickname: "Allahumma salli ala Muhammad",
    position: "Tashahhud (after At-Tahiyyat)",
    arabic:
      "اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَّعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيْمَ وَ عَلٰى آلِ اِبْرَاهِيْمَ اِنَّكَ حَمِيْدٌ مَّجِيْدٌ ۞ اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَّعَلٰى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيْمَ وَ عَلٰى آلِ اِبْرَاهِيْمَ اِنَّكَ حَمِيْدٌ مَّجِيْدٌ",
    roman:
      "Allahumma salli ala Muhammadin wa ala aali Muhammadin kama sallayta ala Ibraheema wa ala aali Ibraheema innaka Hameedum-Majeed. Allahumma baarik ala Muhammadin wa ala aali Muhammadin kama baarakta ala Ibraheema wa ala aali Ibraheema innaka Hameedum-Majeed.",
    urduMeaning:
      "اے اللّٰہ! محمد ﷺ پر اور آلِ محمد ﷺ پر رحمت بھیج، جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم علیہ السلام پر رحمت بھیجی، بے شک تو تعریف والا، بزرگی والا ہے۔ اے اللّٰہ! محمد ﷺ پر اور آلِ محمد ﷺ پر برکت نازل فرما، جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم علیہ السلام پر برکت نازل فرمائی، بے شک تو تعریف والا، بزرگی والا ہے۔",
    englishMeaning:
      "O Allah, send Your mercy on Muhammad ﷺ and on the family of Muhammad ﷺ, as You sent it on Ibrahim AS and on the family of Ibrahim AS. Indeed You are Praiseworthy, Glorious. O Allah, send Your blessings on Muhammad ﷺ and on the family of Muhammad ﷺ, as You blessed Ibrahim AS and the family of Ibrahim AS. Indeed You are Praiseworthy, Glorious.",
    source: "Sahih Bukhari 3370, 6357 · Sahih Muslim 406 (Ka'b ibn Ujrah RA)",
    color: "#DB2777",
  },
  {
    number: 12,
    titleUrdu: "دعا بعد درود",
    titleEnglish: "Dua after Durood",
    nickname: "Rabbi-j'alni muqeema-s-salah",
    position: "Tashahhud (after Durood, before Salam)",
    arabic:
      "رَبِّ اجْعَلْنِيْ مُقِيْمَ الصَّلٰوةِ وَ مِنْ ذُرِّيَّتِيْ، رَبَّنَا وَتَقَبَّلْ دُعَاءِ ۞ رَبَّنَا اغْفِرْ لِيْ وَلِوَالِدَيَّ وَلِلْمُؤْمِنِيْنَ يَوْمَ يَقُوْمُ الْحِسَابُ",
    roman:
      "Rabbi-j'alni muqeema-s-salati wa min dhurriyyati, Rabbana wa taqabbal du'aa. Rabbana-ghfir li wa li-walidayya wa lil-mu'mineena yawma yaqoomul-hisaab.",
    urduMeaning:
      "اے میرے رب! مجھے نماز قائم کرنے والا بنا، اور میری اولاد میں سے بھی۔ اے ہمارے رب! میری دعا قبول فرما۔ اے ہمارے رب! مجھے، میرے والدین کو اور تمام مومنوں کو اس دن بخش دے جس دن حساب قائم ہوگا۔",
    englishMeaning:
      "My Lord, make me an establisher of prayer, and from my descendants. Our Lord, accept my supplication. Our Lord, forgive me and my parents and all the believers on the Day the account is established.",
    source:
      "Qur'an 14:40-41 (Surah Ibrahim) — the dua of Prophet Ibrahim AS. The standard dua after Durood taught in Pakistani Sunni schools and printed in every Madani Qaida.",
    color: "#A21CAF",
  },
  {
    number: 13,
    titleUrdu: "سلام",
    titleEnglish: "Salam",
    nickname: "Assalamu alaikum",
    position: "Salam",
    arabic: "اَلسَّلَامُ عَلَيْكُمْ وَ رَحْمَةُ اللهِ",
    roman: "Assalamu alaikum wa rahmatullah",
    urduMeaning: "آپ پر سلامتی ہو اور اللّٰہ کی رحمت",
    englishMeaning: "Peace be upon you and Allah's mercy.",
    source:
      "Sahih Muslim 582-583 (Wa'il ibn Hujr RA) — turn head right then left, saying salam each time",
    color: "#DC2626",
  },
];

export function masteryKey(positionNumber: number): string {
  return `recite:${positionNumber}`;
}
