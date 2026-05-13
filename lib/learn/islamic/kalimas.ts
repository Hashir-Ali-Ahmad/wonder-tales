/**
 * Six Kalimas — standard Sunni Pakistani-school versions.
 *
 * Each Kalima carries:
 *   - Arabic text (with full diacritics — taught with tashkeel in
 *     Pakistani schools so the kid sees correct vowels)
 *   - Romanised pronunciation for English-medium parents
 *   - Urdu meaning (translation)
 *   - English meaning (gloss)
 *   - tts text for the Urdu proxy
 *
 * **Content review pending** — these are the widely-accepted
 * standard versions but a qualified Islamic educator should review
 * before final client ship (profeature.md §15 risk note).
 */

export interface Kalima {
  /** 1..6 — traditional Kalima order. */
  number: number;
  /** Short title (Tayyab, Shahadat, …). */
  title: string;
  /** Title in Urdu / Arabic transliteration shown alongside the title. */
  titleUrdu: string;
  /** Arabic text with full tashkeel. */
  arabic: string;
  /** Romanised pronunciation for English-medium readers. */
  roman: string;
  /** Urdu translation. */
  urduMeaning: string;
  /** English translation. */
  englishMeaning: string;
  /** Color theme for the card. */
  color: string;
}

export const KALIMAS: Kalima[] = [
  {
    number: 1,
    title: "Kalima Tayyab",
    titleUrdu: "کلمہ طیّبہ",
    arabic: "لَآ اِلٰهَ اِلَّا اللّٰهُ مُحَمَّدٌ رَّسُوْلُ اللّٰهِ",
    roman: "La ilaha illallahu Muhammadur rasoolullah",
    urduMeaning: "اللّٰہ کے سوا کوئی معبود نہیں، محمد ﷺ اللّٰہ کے رسول ہیں",
    englishMeaning: "There is no god but Allah, Muhammad is the Messenger of Allah",
    color: "#0F766E",
  },
  {
    number: 2,
    title: "Kalima Shahadat",
    titleUrdu: "کلمہ شہادت",
    arabic: "اَشْهَدُ اَنْ لَّآ اِلٰهَ اِلَّا اللّٰهُ وَحْدَهٗ لَا شَرِيْكَ لَهٗ وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهٗ وَرَسُوْلُهٗ",
    roman: "Ashhadu an la ilaha illallahu wahdahu la sharika lahu wa ashhadu anna Muhammadan abduhu wa rasooluh",
    urduMeaning: "میں گواہی دیتا ہوں کہ اللّٰہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے اور محمد ﷺ اس کے بندے اور رسول ہیں",
    englishMeaning: "I bear witness that there is no god but Allah alone, with no partner, and that Muhammad is His servant and Messenger",
    color: "#1D4ED8",
  },
  {
    number: 3,
    title: "Kalima Tamjeed",
    titleUrdu: "کلمہ تمجید",
    arabic: "سُبْحَانَ اللّٰهِ وَالْحَمْدُ لِلّٰهِ وَلَآ اِلٰهَ اِلَّا اللّٰهُ وَاللّٰهُ اَكْبَرُ",
    roman: "Subhanallahi walhamdulillahi wa la ilaha illallahu wallahu akbar",
    urduMeaning: "اللّٰہ پاک ہے، تمام تعریفیں اللّٰہ کے لیے، اللّٰہ کے سوا کوئی معبود نہیں، اللّٰہ سب سے بڑا ہے",
    englishMeaning: "Glory be to Allah, all praise belongs to Allah, there is no god but Allah, and Allah is the Greatest",
    color: "#7C3AED",
  },
  {
    number: 4,
    title: "Kalima Tauheed",
    titleUrdu: "کلمہ توحید",
    arabic: "لَآ اِلٰهَ اِلَّا اللّٰهُ وَحْدَهٗ لَا شَرِيْكَ لَهٗ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيٖ وَيُمِيْتُ بِيَدِهِ الْخَيْرُ وَهُوَ عَلٰى كُلِّ شَىْءٍ قَدِيْرٌ",
    roman: "La ilaha illallahu wahdahu la sharika lahu lahul mulku wa lahul hamdu yuhyi wa yumeetu biyadihil khayru wa huwa ala kulli shay'in qadeer",
    urduMeaning: "اللّٰہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اسی کے لیے بادشاہت اور تعریف ہے، وہ زندگی دیتا اور موت دیتا ہے، ہر بھلائی اس کے ہاتھ میں ہے اور وہ ہر چیز پر قادر ہے",
    englishMeaning: "There is no god but Allah, alone with no partner. His is the kingdom and the praise. He gives life and gives death. In His hand is all good, and He has power over everything",
    color: "#16A34A",
  },
  {
    number: 5,
    title: "Kalima Astaghfar",
    titleUrdu: "کلمہ استغفار",
    // Full standard Pakistani Sunni version. Now in pure Arabic
    // script — previous data file used Urdu Unicode variants (ہ ی ۃ
    // ک instead of ه ي ة ك) which made the diacritics render oddly
    // and didn't match printed Pakistani Kalima booklets.
    arabic:
      "اَسْتَغْفِرُ اللهَ رَبِّيْ مِنْ كُلِّ ذَنْبٍ اَذْنَبْتُهٗ عَمَدًا اَوْ خَطَأً سِرًّا اَوْ عَلَانِيَةً وَّاَتُوْبُ اِلَيْهِ مِنَ الذَّنْبِ الَّذِيْٓ اَعْلَمُ وَ مِنَ الذَّنْبِ الَّذِيْ لَآ اَعْلَمُ اِنَّكَ اَنْتَ عَلَّامُ الْغُيُوْبِ وَ سَتَّارُ الْعُيُوْبِ وَ غَفَّارُ الذُّنُوْبِ وَ لَا حَوْلَ وَ لَا قُوَّةَ اِلَّا بِاللهِ الْعَلِيِّ الْعَظِيْمِ",
    roman:
      "Astaghfirullaha rabbi min kulli dhanbin adhnabtuhu amadan aw khata'an sirran aw alaaniyatan wa atubu ilayhi minadh-dhanbil ladhi a'lamu wa minadh-dhanbil ladhi la a'lamu, innaka anta allamul ghuyubi wa sattarul uyubi wa ghaffarudh-dhunubi wa la hawla wa la quwwata illa billahil aliyyil azim",
    urduMeaning:
      "میں اﷲ (عزوجل) سے بخشش مانگتا ہوں جو میرا پروردگار ہے ہر گناہ سے جو میں نے کیا، خواہ جان کر یا بے جانے، چھپ کر، خواہ کھلم کھلا اور میں اس کی طرف توبہ کرتا ہوں اس گناہ سے جسے میں جانتا ہوں اور اس گناہ سے بھی جو میں نہیں جانتا، یقیناً تو ہی ہر غیب کو خوب جاننے والا ہے اور تو ہی عیبوں کو چھپانے والا اور گناہوں کو بخشنے والا ہے اور گناہ سے باز رہنے اور نیکی کی قوت اﷲ (عزوجل) ہی سے ہے جو بلند مرتبہ والا، عظمت والا ہے۔",
    englishMeaning:
      "I seek forgiveness from Allah, my Lord, for every sin I have committed knowingly or unknowingly, secretly or openly. I turn to Him in repentance from the sin I know and from the sin I do not know. Indeed You are the Knower of all hidden things, the Concealer of faults, and the Forgiver of sins; there is no power and no strength except with Allah, the Most High, the Most Great.",
    color: "#DC2626",
  },
  {
    number: 6,
    title: "Kalima Rad-e-Kufr",
    titleUrdu: "کلمہ رد کفر",
    // Full standard Pakistani Sunni version (was previously shortened).
    // Standard Pakistani Sunni text. Fixed a double-kasra typo on
     // كُلِّهَا (was كُلِِّهَا — two zers stacked, garbled the shadda)
     // and normalised the yeh to Arabic ي throughout for clean
     // Amiri rendering.
    arabic:
      "اَللّٰهُمَّ اِنِّيْٓ اَعُوْذُ بِكَ مِنْ اَنْ اُشْرِكَ بِكَ شَيْئًا وَّاَنَآ اَعْلَمُ بِهٖ وَ اَسْتَغْفِرُكَ لِمَا لَآ اَعْلَمُ بِهٖ تُبْتُ عَنْهُ وَ تَبَرَّأْتُ مِنَ الْكُفْرِ وَ الشِّرْكِ وَ الْكِذْبِ وَ الْغِيْبَةِ وَ الْبِدْعَةِ وَ النَّمِيْمَةِ وَ الْفَوَاحِشِ وَ الْبُهْتَانِ وَ الْمَعَاصِيْ كُلِّهَا وَ اَسْلَمْتُ وَ اَقُوْلُ لَآ اِلٰهَ اِلَّا اللهُ مُحَمَّدٌ رَّسُوْلُ اللهِ",
    roman:
      "Allahumma inni a'udhu bika min an ushrika bika shay'an wa ana a'lamu bihi wa astaghfiruka lima la a'lamu bihi tubtu anhu wa tabarra'tu minal kufri wash-shirki wal kidhbi wal ghibati wal bid'ati wan-namimati wal fawahishi wal buhtani wal ma'asi kulliha, wa aslamtu wa aqulu la ilaha illallahu Muhammadur rasoolullah",
    urduMeaning:
      "اے اللّٰہ میں تیری پناہ مانگتا ہوں اس بات سے کہ میں کسی چیز کو جان بوجھ کر تیرا شریک بناؤں اور بخشش مانگتا ہوں تجھ سے اس (شرک) کی جس کو میں نہیں جانتا۔ اور میں نے اس سے توبہ کی اور بیزار ہوا کفر سے اور شرک سے اور جھوٹ سے اور غیبت سے اور بدعت سے اور چغلی سے اور بے حیائیوں سے اور بہتان سے اور تمام گناہوں سے اور میں اسلام لایا اور میں کہتا ہوں کہ اللّٰہ کے سوا کوئی عبادت کے لائق نہیں اور محمد ﷺ اللّٰہ کے رسول ہیں۔",
    englishMeaning:
      "O Allah, I seek refuge in You from knowingly associating any partner with You, and I seek Your forgiveness for what I do not know of it. I repent from it and I disavow disbelief, polytheism, lying, backbiting, innovation, tale-bearing, indecency, slander, and all sins. I submit to Islam and I declare: there is no god but Allah, and Muhammad is the Messenger of Allah.",
    color: "#A21CAF",
  },
];

export function getKalima(number: number): Kalima | undefined {
  return KALIMAS.find((k) => k.number === number);
}
