/**
 * Salah positions — the body postures of the daily prayer, Hanafi
 * style as taught in Pakistani schools.
 *
 * Source: Standard Pakistani Sunni (Hanafi) curriculum, cross-
 * referenced with:
 *   • Mufti Taqi Usmani's *Namaz ke Masaa'il* (Idara Ma'arif-ul-Quran)
 *   • Bahishti Zewar — Namaz chapter (the most widely-read Pakistani
 *     manual for prayer)
 *
 * Seven core positions ship — the full rakat cycle as taught in
 * Pakistani madrassas:
 *   Takbeer → Qiyam → Ruku → Qaumah → Sajda → Tashahhud → Salam
 *
 * Qaumah is the brief standing-back-up between Ruku and Sajda where
 * the worshipper says "Sami'Allahu liman hamidah, Rabbana lakal
 * hamd" — pedagogically essential since kids often skip from Ruku
 * straight to Sajda without the in-between stand.
 *
 * Each position carries the authentic Arabic tasbeeh / phrase
 * recited during it (Hanafi fiqh manuals), Urdu + English meanings,
 * and the filename of the commissioned PNG illustration in
 * `public/illustrations/salah/`.
 *
 * **Content review pending** — standard Hanafi positions + authentic
 * tasbeehat from Sunni-school manuals; should be reviewed by a
 * qualified educator before final client release (§15 risk note).
 */

export interface SalahPosition {
  /** 1..7 — sequence order within a rakat. */
  number: number;
  /** Arabic / Urdu name. */
  titleUrdu: string;
  /** English transliterated name (Takbeer, Qiyam, …). */
  titleEnglish: string;
  /** Filename of the illustration in /public/illustrations/salah/.
   *  Case-sensitive — must match the file on disk exactly. */
  image: string;
  /** What the worshipper recites or says in this position. */
  arabicPhrase: string;
  /** Romanised reading of the phrase. */
  roman: string;
  /** Urdu translation of the phrase. */
  urduMeaning: string;
  /** English translation of the phrase. */
  englishMeaning: string;
  /** Plain-Urdu instruction — "how to do this position". */
  howToUrdu: string;
  /** Plain-English "how to". */
  howToEnglish: string;
  /** Theme colour for the card + progress dot. */
  color: string;
}

export const SALAH_POSITIONS: SalahPosition[] = [
  {
    number: 1,
    titleUrdu: "تکبیرِ تحریمہ",
    titleEnglish: "Takbeer-e-Tahreema",
    image: "Takbir.png",
    arabicPhrase: "اَللّٰهُ اَكْبَرُ",
    roman: "Allahu Akbar",
    urduMeaning: "اللّٰہ سب سے بڑا ہے",
    englishMeaning: "Allah is the Greatest",
    howToUrdu:
      "دونوں ہاتھ کانوں تک اٹھائیں اور 'اللّٰہ اکبر' کہہ کر ناف کے نیچے باندھ لیں",
    howToEnglish:
      "Raise both hands up to your ears, say 'Allahu Akbar', and fold them below the navel (Hanafi style).",
    color: "#0F766E",
  },
  {
    number: 2,
    titleUrdu: "قیام",
    titleEnglish: "Qiyam",
    image: "Qiyam.png",
    // Full text recited in Qiyam: Bismillah → complete Surah al-Fatiha
    // → another short surah (Surah al-Ikhlas as the standard example).
    // Mushaf Madinah rasm with ۞ ayah separators so the kid sees the
    // verse-by-verse structure within the recitation.
    arabicPhrase:
      "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ ۞ اَلْحَمْدُ لِلهِ رَبِّ الْعَالَمِيْنَ ۞ الرَّحْمٰنِ الرَّحِيْمِ ۞ مَالِكِ يَوْمِ الدِّيْنِ ۞ اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ ۞ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ ۞ صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ ۞ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّآلِّيْنَ ۞ قُلْ هُوَ اللهُ اَحَدٌ ۞ اَللهُ الصَّمَدُ ۞ لَمْ يَلِدْ وَلَمْ يُوْلَدْ ۞ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
    roman:
      "Bismillahir-Rahmanir-Raheem · Alhamdu lillahi Rabbil-Aalameen · Ar-Rahmanir-Raheem · Maaliki yawmid-deen · Iyyaaka na'budu wa iyyaaka nasta'een · Ihdinas-siraatal-mustaqeem · Siraatal-ladheena an'amta alayhim · Ghayril-maghdoobi alayhim wa lad-daalleen · Qul Huwallaahu Ahad · Allaahus-Samad · Lam yalid wa lam yoolad · Wa lam yakul-lahu kufuwan ahad",
    urduMeaning:
      "اللّٰہ کے نام سے جو بہت مہربان نہایت رحم والا ہے۔ تمام تعریفیں اللّٰہ کے لیے جو سارے جہانوں کا رب ہے، بہت مہربان نہایت رحم والا، روزِ جزا کا مالک۔ ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں۔ ہمیں سیدھا راستہ دکھا، ان لوگوں کا راستہ جن پر تو نے انعام فرمایا، نہ کہ ان کا جن پر غضب ہوا اور نہ گمراہوں کا۔ کہہ دیجیے: وہ اللّٰہ ایک ہے۔ اللّٰہ بے نیاز ہے۔ نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد ہے۔ اور اس کے برابر کوئی نہیں۔",
    englishMeaning:
      "In the name of Allah, the Most Compassionate, the Most Merciful. All praise is for Allah, Lord of all worlds, the Most Compassionate, the Most Merciful, Master of the Day of Judgement. You alone we worship, and You alone we ask for help. Guide us to the straight path — the path of those You have blessed, not of those who incurred wrath, nor of those who went astray. Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born. And there is none equal to Him.",
    howToUrdu:
      "سیدھے کھڑے ہو کر پہلے سورۃ الفاتحہ پڑھیں، پھر سورۃ الاخلاص (یا کوئی اور یاد سورت) ملائیں۔ ہاتھ ناف کے نیچے باندھے رکھیں",
    howToEnglish:
      "Stand straight with hands folded below the navel. Recite Surah al-Fatiha first, then Surah al-Ikhlas (or any other short surah you've memorised).",
    color: "#1D4ED8",
  },
  {
    number: 3,
    titleUrdu: "رکوع",
    titleEnglish: "Ruku",
    image: "Ruku.png",
    arabicPhrase: "سُبْحَانَ رَبِّيَ الْعَظِيْمِ",
    roman: "Subhana Rabbiyal Azeem",
    urduMeaning: "میرا عظمت والا رب پاک ہے",
    englishMeaning: "Glory be to my Lord, the Magnificent",
    howToUrdu:
      "اللّٰہ اکبر کہہ کر جھک جائیں، دونوں ہاتھ گھٹنوں پر رکھیں، کمر سیدھی رکھیں۔ تین بار پڑھیں",
    howToEnglish:
      "Say 'Allahu Akbar', bow down, place both hands on your knees, keep your back straight. Recite three times.",
    color: "#7C3AED",
  },
  {
    number: 4,
    titleUrdu: "قومہ",
    titleEnglish: "Qaumah",
    image: "Qaumah.png",
    arabicPhrase: "سَمِعَ اللهُ لِمَنْ حَمِدَهٗ ۞ رَبَّنَا لَكَ الْحَمْدُ",
    roman: "Sami'Allahu liman hamidah · Rabbana laka-l-hamd",
    urduMeaning:
      "اللّٰہ نے سن لیا اس کی جس نے اس کی تعریف کی۔ اے ہمارے رب! تمام تعریفیں تیرے ہی لیے ہیں",
    englishMeaning:
      "Allah hears the one who praises Him · Our Lord, all praise is for You",
    howToUrdu:
      "رکوع سے سیدھے کھڑے ہو جائیں۔ اٹھتے ہوئے 'سَمِعَ اللّٰہُ لِمَنْ حَمِدَہٗ' اور پھر کھڑے ہو کر 'رَبَّنَا لَكَ الْحَمْدُ' کہیں",
    howToEnglish:
      "Stand straight back up from Ruku. As you rise say 'Sami'Allahu liman hamidah', then once standing say 'Rabbana laka-l-hamd'.",
    color: "#0891B2",
  },
  {
    number: 5,
    titleUrdu: "سجدہ",
    titleEnglish: "Sajda",
    image: "Sajdah.png",
    arabicPhrase: "سُبْحَانَ رَبِّيَ الْأَعْلٰى",
    roman: "Subhana Rabbiyal A'laa",
    urduMeaning: "میرا سب سے بلند رب پاک ہے",
    englishMeaning: "Glory be to my Lord, the Most High",
    howToUrdu:
      "اللّٰہ اکبر کہہ کر سجدے میں جائیں۔ پیشانی، ناک، دونوں ہتھیلیاں، دونوں گھٹنے اور پاؤں کی انگلیاں زمین پر لگائیں۔ تین بار پڑھیں",
    howToEnglish:
      "Go into prostration. Seven body parts touch the ground: forehead, nose, both palms, both knees, and the tips of both feet. Recite three times.",
    color: "#16A34A",
  },
  {
    number: 6,
    titleUrdu: "تشہّد / قعدہ",
    titleEnglish: "Tashahhud",
    image: "Tashahhud.png",
    // Full three-block recitation in Qa'da: (1) complete At-Tahiyyat
    // (Sahih Bukhari 831 / Muslim 402 — Ibn Mas'ud RA), (2) Durood-e-
    // Ibrahimi both halves (Bukhari 3370 / Muslim 406 — Ka'b ibn
    // Ujrah RA), (3) Rabbi-j'alni dua from Surah Ibrahim 14:40-41
    // (Prophet Ibrahim AS's dua — the Pakistani-school standard
    // post-Durood dua). ◈ marks separate each block so the kid sees
    // the three distinct recitations within the sitting.
    arabicPhrase:
      "اَلتَّحِيَّاتُ لِلهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، اَلسَّلَامُ عَلَيْكَ اَيُّهَا النَّبِيُّ وَ رَحْمَةُ اللهِ وَ بَرَكَاتُهٗ، اَلسَّلَامُ عَلَيْنَا وَ عَلٰى عِبَادِ اللهِ الصَّالِحِيْنَ، اَشْهَدُ اَنْ لَّآ اِلٰهَ اِلَّا اللهُ وَ اَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهٗ وَ رَسُوْلُهٗ ◈ اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَّعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى اِبْرَاهِيْمَ وَ عَلٰى آلِ اِبْرَاهِيْمَ اِنَّكَ حَمِيْدٌ مَّجِيْدٌ ۞ اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَّعَلٰى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى اِبْرَاهِيْمَ وَ عَلٰى آلِ اِبْرَاهِيْمَ اِنَّكَ حَمِيْدٌ مَّجِيْدٌ ◈ رَبِّ اجْعَلْنِيْ مُقِيْمَ الصَّلٰوةِ وَ مِنْ ذُرِّيَّتِيْ، رَبَّنَا وَتَقَبَّلْ دُعَاءِ ۞ رَبَّنَا اغْفِرْ لِيْ وَلِوَالِدَيَّ وَلِلْمُؤْمِنِيْنَ يَوْمَ يَقُوْمُ الْحِسَابُ",
    roman:
      "At-tahiyyaatu lillahi was-salawaatu wat-tayyibaat, as-salaamu alayka ayyuhan-Nabiyyu wa rahmatullahi wa barakaatuh, as-salaamu alayna wa ala ibaadillahis-saaliheen, ash-hadu an la ilaha illallah wa ash-hadu anna Muhammadan abduhu wa rasooluh ◈ Allahumma salli ala Muhammadin wa ala aali Muhammadin kama sallayta ala Ibraheema wa ala aali Ibraheema innaka Hameedum-Majeed · Allahumma baarik ala Muhammadin wa ala aali Muhammadin kama baarakta ala Ibraheema wa ala aali Ibraheema innaka Hameedum-Majeed ◈ Rabbi-j'alni muqeema-s-salati wa min dhurriyyati, Rabbana wa taqabbal du'aa · Rabbana-ghfir li wa li-walidayya wa lil-mu'mineena yawma yaqoomul-hisaab",
    urduMeaning:
      "تشہّد: تمام زبانی، بدنی اور مالی عبادتیں اللّٰہ ہی کے لیے ہیں۔ اے نبی ﷺ آپ پر سلام ہو اور اللّٰہ کی رحمت اور برکات۔ ہم پر اور اللّٰہ کے نیک بندوں پر سلامتی ہو۔ میں گواہی دیتا ہوں کہ اللّٰہ کے سوا کوئی معبود نہیں اور میں گواہی دیتا ہوں کہ محمد ﷺ اللّٰہ کے بندے اور رسول ہیں۔ ◈ درودِ ابراہیمی: اے اللّٰہ! محمد ﷺ اور آلِ محمد ﷺ پر رحمت بھیج جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم علیہ السلام پر رحمت بھیجی، بے شک تو تعریف والا، بزرگی والا ہے۔ اے اللّٰہ! محمد ﷺ اور آلِ محمد ﷺ پر برکت نازل فرما جیسے تو نے ابراہیم علیہ السلام اور آلِ ابراہیم علیہ السلام پر برکت نازل فرمائی، بے شک تو تعریف والا، بزرگی والا ہے۔ ◈ دعا: اے میرے رب! مجھے نماز قائم کرنے والا بنا، اور میری اولاد میں سے بھی۔ اے ہمارے رب! میری دعا قبول فرما۔ اے ہمارے رب! مجھے، میرے والدین کو اور تمام مومنوں کو اس دن بخش دے جس دن حساب قائم ہوگا۔",
    englishMeaning:
      "Tashahhud: All compliments, prayers, and pure things are for Allah. Peace be upon you, O Prophet ﷺ, and Allah's mercy and blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad ﷺ is His servant and Messenger. ◈ Durood-e-Ibrahimi: O Allah, send Your mercy on Muhammad ﷺ and on the family of Muhammad ﷺ, as You sent it on Ibrahim AS and on the family of Ibrahim AS. Indeed You are Praiseworthy, Glorious. O Allah, send Your blessings on Muhammad ﷺ and on the family of Muhammad ﷺ, as You blessed Ibrahim AS and the family of Ibrahim AS. Indeed You are Praiseworthy, Glorious. ◈ Dua: My Lord, make me an establisher of prayer, and from my descendants. Our Lord, accept my supplication. Our Lord, forgive me and my parents and all the believers on the Day the account is established.",
    howToUrdu:
      "بائیں پاؤں پر بیٹھیں، دایاں پاؤں کھڑا رکھیں، ہاتھ گھٹنوں پر۔ پہلے تشہّد (التَّحِيَّات) پڑھیں، پھر درودِ ابراہیمی، پھر دعا (رَبِّ اجْعَلْنِیْ)۔ تینوں سلام سے پہلے",
    howToEnglish:
      "Sit on the left foot with the right foot upright, hands on the knees. First recite Tashahhud (At-Tahiyyat), then Durood-e-Ibrahimi, then the dua (Rabbi-j'alni). All three before Salam.",
    color: "#CA8A04",
  },
  {
    number: 7,
    titleUrdu: "سلام",
    titleEnglish: "Salam",
    image: "Salam.png",
    arabicPhrase: "اَلسَّلَامُ عَلَيْكُمْ وَ رَحْمَةُ اللهِ",
    roman: "Assalamu alaikum wa rahmatullah",
    urduMeaning: "آپ پر سلامتی ہو اور اللّٰہ کی رحمت",
    englishMeaning: "Peace be upon you and Allah's mercy",
    howToUrdu:
      "سر کو پہلے دائیں طرف موڑیں اور سلام کہیں، پھر بائیں طرف موڑیں اور سلام کہیں۔ نماز مکمل!",
    howToEnglish:
      "Turn your head to the right and say 'Assalamu alaikum wa rahmatullah'. Then turn to the left and say it again. Prayer complete!",
    color: "#DC2626",
  },
];

export function masteryKey(positionNumber: number): string {
  return `salah:${positionNumber}`;
}
