/**
 * Surah Memoriser — the standard Pakistani-school short surah set
 * that every Muslim kid memorises in KG to Class 2.
 *
 * Seven surahs in this deck:
 *   1.   Al-Fatiha (الفاتحہ) — The Opener, 7 ayahs (Makki)
 * 112.   Al-Ikhlas (الإخلاص) — Sincerity, 4 ayahs (Makki)
 * 113.   Al-Falaq (الفلق) — The Daybreak, 5 ayahs (Madani)
 * 114.   An-Naas (الناس) — Mankind, 6 ayahs (Madani)
 * 109.   Al-Kafirun (الكافرون) — The Disbelievers, 6 ayahs (Makki)
 * 103.   Al-Asr (العصر) — The Time, 3 ayahs (Makki)
 * 108.   Al-Kauthar (الكوثر) — Abundance, 3 ayahs (Makki)
 *
 * Arabic text: standard Mushaf Madinah / Mushaf-e-Pakistan rasm
 * (the printed Qur'an every Pakistani kid sees at home and madrasa).
 * Translations cross-referenced with:
 *   • *Tafheem-ul-Quran* (Maulana Maududi) — Urdu
 *   • *Ma'arif-ul-Quran* (Mufti Muhammad Shafi) — Urdu
 *   • Saheeh International — English
 *
 * **Content review pending** — the Qur'an text is fixed and not
 * subject to interpretation, but the Urdu/English translations
 * should be verified by a qualified Islamic educator before final
 * client release (per profeature.md §15 risk note).
 */

export interface Ayah {
  /** Ayah number within the surah (1-indexed). */
  number: number;
  /** Arabic text with full tashkeel (Amiri Naskh). */
  arabic: string;
  /** Romanised reading for pronunciation help. */
  roman: string;
}

export interface Surah {
  /** Canonical Surah number in the Qur'an (1, 103, 108, 109, 112, 113, 114). */
  number: number;
  /** Position in our learning deck (1-7) — pedagogical order, not
   *  Qur'anic order. Fatiha first because it's recited in every
   *  rakat; Ikhlas next because it's the shortest after Asr/Kauthar
   *  and most widely memorised first. */
  position: number;
  /** Arabic name as written in the Mushaf. */
  nameArabic: string;
  /** Urdu name. */
  nameUrdu: string;
  /** English transliterated name. */
  nameEnglish: string;
  /** Short English meaning of the name. */
  nameMeaning: string;
  /** Where revealed — Makki (Makkah) or Madani (Madinah). */
  revealed: "Makki" | "Madani";
  /** Total number of ayahs. */
  ayahCount: number;
  /** Full ayah-by-ayah breakdown. */
  ayahs: Ayah[];
  /** Why a Pakistani kid should know this surah — short hook. */
  whyImportant: string;
  /** Urdu meaning (full translation as one paragraph). */
  urduMeaning: string;
  /** English meaning (full translation). */
  englishMeaning: string;
  /** Theme colour. */
  color: string;
}

export const SURAHS: Surah[] = [
  {
    number: 1,
    position: 1,
    nameArabic: "اَلْفَاتِحَة",
    nameUrdu: "سورۃ الفاتحہ",
    nameEnglish: "Al-Fatiha",
    nameMeaning: "The Opener",
    revealed: "Makki",
    ayahCount: 7,
    ayahs: [
      {
        number: 1,
        arabic: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ",
        roman: "Bismillahir-Rahmanir-Raheem",
      },
      {
        number: 2,
        arabic: "اَلْحَمْدُ لِلهِ رَبِّ الْعَالَمِيْنَ",
        roman: "Alhamdu lillahi Rabbil-Aalameen",
      },
      {
        number: 3,
        arabic: "الرَّحْمٰنِ الرَّحِيْمِ",
        roman: "Ar-Rahmanir-Raheem",
      },
      {
        number: 4,
        arabic: "مَالِكِ يَوْمِ الدِّيْنِ",
        roman: "Maaliki yawmid-Deen",
      },
      {
        number: 5,
        arabic: "اِيَّاكَ نَعْبُدُ وَ اِيَّاكَ نَسْتَعِيْنُ",
        roman: "Iyyaaka na'budu wa iyyaaka nasta'een",
      },
      {
        number: 6,
        arabic: "اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ",
        roman: "Ihdinas-siraatal-mustaqeem",
      },
      {
        number: 7,
        arabic:
          "صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ ۙ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّآلِّيْنَ",
        roman:
          "Siraatal-ladheena an'amta alayhim, ghayril-maghdoobi alayhim wa lad-daalleen",
      },
    ],
    whyImportant:
      "Recited in every rakat of every prayer — without Fatiha there is no namaz (Sahih Bukhari 756).",
    urduMeaning:
      "اللّٰہ کے نام سے جو بہت مہربان نہایت رحم والا ہے۔ تمام تعریفیں اللّٰہ کے لیے جو سارے جہانوں کا رب ہے، بہت مہربان نہایت رحم والا، روزِ جزا کا مالک۔ ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں۔ ہمیں سیدھا راستہ دکھا، ان لوگوں کا راستہ جن پر تو نے انعام فرمایا، نہ کہ ان کا جن پر غضب ہوا اور نہ گمراہوں کا۔",
    englishMeaning:
      "In the name of Allah, the Most Compassionate, the Most Merciful. All praise is for Allah, Lord of all worlds, the Most Compassionate, the Most Merciful, Master of the Day of Judgement. You alone we worship, and You alone we ask for help. Guide us to the straight path — the path of those You have blessed, not of those who incurred wrath, nor of those who went astray.",
    color: "#0F766E",
  },
  {
    number: 112,
    position: 2,
    nameArabic: "اَلْإِخْلَاص",
    nameUrdu: "سورۃ الإخلاص",
    nameEnglish: "Al-Ikhlas",
    nameMeaning: "Sincerity",
    revealed: "Makki",
    ayahCount: 4,
    ayahs: [
      {
        number: 1,
        arabic: "قُلْ هُوَ اللهُ اَحَدٌ",
        roman: "Qul Huwallaahu Ahad",
      },
      {
        number: 2,
        arabic: "اَللهُ الصَّمَدُ",
        roman: "Allaahus-Samad",
      },
      {
        number: 3,
        arabic: "لَمْ يَلِدْ وَلَمْ يُوْلَدْ",
        roman: "Lam yalid wa lam yoolad",
      },
      {
        number: 4,
        arabic: "وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ",
        roman: "Wa lam yakul-lahu kufuwan ahad",
      },
    ],
    whyImportant:
      "The Prophet ﷺ said: \"Whoever recites Surah al-Ikhlas, it is equal to one-third of the Qur'an.\" (Sahih Bukhari 5013)",
    urduMeaning:
      "کہہ دیجیے: وہ اللّٰہ ایک ہے۔ اللّٰہ بے نیاز ہے۔ نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد ہے۔ اور اس کے برابر کوئی نہیں۔",
    englishMeaning:
      "Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born. And there is none equal to Him.",
    color: "#1D4ED8",
  },
  {
    number: 113,
    position: 3,
    nameArabic: "اَلْفَلَق",
    nameUrdu: "سورۃ الفلق",
    nameEnglish: "Al-Falaq",
    nameMeaning: "The Daybreak",
    revealed: "Madani",
    ayahCount: 5,
    ayahs: [
      {
        number: 1,
        arabic: "قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِ",
        roman: "Qul a'oodhu bi-Rabbil-falaq",
      },
      {
        number: 2,
        arabic: "مِنْ شَرِّ مَا خَلَقَ",
        roman: "Min sharri ma khalaq",
      },
      {
        number: 3,
        arabic: "وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَ",
        roman: "Wa min sharri ghaasiqin idha waqab",
      },
      {
        number: 4,
        arabic: "وَمِنْ شَرِّ النَّفّٰثٰتِ فِي الْعُقَدِ",
        roman: "Wa min sharrin-naffaathaati fil-uqad",
      },
      {
        number: 5,
        arabic: "وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ",
        roman: "Wa min sharri haasidin idha hasad",
      },
    ],
    whyImportant:
      "One of the two \"Mu'awwidhatan\" (protection surahs). Recited morning and evening — the Prophet ﷺ used these for protection (Tirmidhi 2902).",
    urduMeaning:
      "کہہ دیجیے: میں صبح کے رب کی پناہ مانگتا ہوں، اس کی مخلوقات کی برائی سے، اور رات کے اندھیرے کی برائی سے جب وہ پھیل جائے، اور گرہوں میں پھونکنے والیوں کی برائی سے، اور حسد کرنے والے کی برائی سے جب وہ حسد کرے۔",
    englishMeaning:
      "Say: I seek refuge with the Lord of the daybreak — from the evil of what He has created, from the evil of darkness when it spreads, from the evil of those who blow on knots, and from the evil of the envier when he envies.",
    color: "#7C3AED",
  },
  {
    number: 114,
    position: 4,
    nameArabic: "اَلنَّاس",
    nameUrdu: "سورۃ الناس",
    nameEnglish: "An-Naas",
    nameMeaning: "Mankind",
    revealed: "Madani",
    ayahCount: 6,
    ayahs: [
      {
        number: 1,
        arabic: "قُلْ اَعُوْذُ بِرَبِّ النَّاسِ",
        roman: "Qul a'oodhu bi-Rabbin-naas",
      },
      {
        number: 2,
        arabic: "مَلِكِ النَّاسِ",
        roman: "Malikin-naas",
      },
      {
        number: 3,
        arabic: "اِلٰهِ النَّاسِ",
        roman: "Ilaahin-naas",
      },
      {
        number: 4,
        arabic: "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ",
        roman: "Min sharril-waswaasil-khannaas",
      },
      {
        number: 5,
        arabic: "الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِ",
        roman: "Alladhi yuwaswisu fee sudoorin-naas",
      },
      {
        number: 6,
        arabic: "مِنَ الْجِنَّةِ وَالنَّاسِ",
        roman: "Minal-jinnati wan-naas",
      },
    ],
    whyImportant:
      "The second of the protection surahs. Together with Falaq and Ikhlas, recited three times morning and evening for protection (Sunan Abi Dawud 5082).",
    urduMeaning:
      "کہہ دیجیے: میں لوگوں کے رب کی پناہ مانگتا ہوں، لوگوں کے بادشاہ کی، لوگوں کے معبود کی، اس وسوسہ ڈالنے والے کی برائی سے جو چھپ جانے والا ہے، جو لوگوں کے دلوں میں وسوسے ڈالتا ہے، جنوں میں سے ہو یا انسانوں میں سے۔",
    englishMeaning:
      "Say: I seek refuge with the Lord of mankind, the King of mankind, the God of mankind, from the evil of the retreating whisperer, who whispers in the hearts of people, whether from jinn or men.",
    color: "#DC2626",
  },
  {
    number: 109,
    position: 5,
    nameArabic: "اَلْكَافِرُوْن",
    nameUrdu: "سورۃ الکافرون",
    nameEnglish: "Al-Kafirun",
    nameMeaning: "The Disbelievers",
    revealed: "Makki",
    ayahCount: 6,
    ayahs: [
      {
        number: 1,
        arabic: "قُلْ يٰٓاَيُّهَا الْكٰفِرُوْنَ",
        roman: "Qul ya ayyuhal-kaafiroon",
      },
      {
        number: 2,
        arabic: "لَآ اَعْبُدُ مَا تَعْبُدُوْنَ",
        roman: "Laa a'budu ma ta'budoon",
      },
      {
        number: 3,
        arabic: "وَلَآ اَنْتُمْ عٰبِدُوْنَ مَآ اَعْبُدُ",
        roman: "Wa laa antum aabidoona maa a'bud",
      },
      {
        number: 4,
        arabic: "وَلَآ اَنَا عَابِدٌ مَّا عَبَدْتُّمْ",
        roman: "Wa laa ana aabidum-maa abadtum",
      },
      {
        number: 5,
        arabic: "وَلَآ اَنْتُمْ عٰبِدُوْنَ مَآ اَعْبُدُ",
        roman: "Wa laa antum aabidoona maa a'bud",
      },
      {
        number: 6,
        arabic: "لَكُمْ دِيْنُكُمْ وَلِيَ دِيْنِ",
        roman: "Lakum deenukum wa liya deen",
      },
    ],
    whyImportant:
      "The Prophet ﷺ said it equals one-quarter of the Qur'an, and used to recite it in the first rakat of the two-rakat sunnah of Fajr (Sahih Muslim 726).",
    urduMeaning:
      "کہہ دیجیے: اے کافرو! نہ میں اس کی عبادت کرتا ہوں جس کی تم عبادت کرتے ہو، اور نہ تم اس کی عبادت کرنے والے ہو جس کی میں عبادت کرتا ہوں۔ اور نہ میں اس کی عبادت کرنے والا ہوں جس کی تم نے عبادت کی، اور نہ تم اس کی عبادت کرنے والے ہو جس کی میں عبادت کرتا ہوں۔ تمہارے لیے تمہارا دین، اور میرے لیے میرا دین۔",
    englishMeaning:
      "Say: O disbelievers! I do not worship what you worship, nor are you worshippers of what I worship. Nor will I be a worshipper of what you worship, nor will you be worshippers of what I worship. For you is your religion, and for me is my religion.",
    color: "#CA8A04",
  },
  {
    number: 103,
    position: 6,
    nameArabic: "اَلْعَصْر",
    nameUrdu: "سورۃ العصر",
    nameEnglish: "Al-Asr",
    nameMeaning: "The Time",
    revealed: "Makki",
    ayahCount: 3,
    ayahs: [
      {
        number: 1,
        arabic: "وَالْعَصْرِ",
        roman: "Wal-asr",
      },
      {
        number: 2,
        arabic: "اِنَّ الْاِنْسَانَ لَفِيْ خُسْرٍ",
        roman: "Innal-insaana lafee khusr",
      },
      {
        number: 3,
        arabic:
          "اِلَّا الَّذِيْنَ اٰمَنُوْا وَ عَمِلُوا الصَّالِحَاتِ وَ تَوَاصَوْا بِالْحَقِّ ۙ وَ تَوَاصَوْا بِالصَّبْرِ",
        roman:
          "Illalladheena aamanoo wa amilus-saalihaati wa tawaasaw bil-haqqi wa tawaasaw bis-sabr",
      },
    ],
    whyImportant:
      "Imam Shafi'i RA said: \"If Allah had revealed only this surah, it would have been enough as guidance.\" The shortest surah after Kauthar — perfect for kids' first memorisation.",
    urduMeaning:
      "زمانے کی قسم! بے شک انسان خسارے میں ہے، سوائے ان لوگوں کے جو ایمان لائے اور نیک عمل کیے اور ایک دوسرے کو حق کی نصیحت کی اور ایک دوسرے کو صبر کی نصیحت کی۔",
    englishMeaning:
      "By time! Indeed, mankind is in loss — except those who believe, do righteous deeds, advise each other to the truth, and advise each other to patience.",
    color: "#16A34A",
  },
  {
    number: 108,
    position: 7,
    nameArabic: "اَلْكَوْثَر",
    nameUrdu: "سورۃ الکوثر",
    nameEnglish: "Al-Kauthar",
    nameMeaning: "Abundance",
    revealed: "Makki",
    ayahCount: 3,
    ayahs: [
      {
        number: 1,
        arabic: "اِنَّآ اَعْطَيْنٰكَ الْكَوْثَرَ",
        roman: "Inna a'taynaakal-Kawthar",
      },
      {
        number: 2,
        arabic: "فَصَلِّ لِرَبِّكَ وَ انْحَرْ",
        roman: "Fa-salli li-Rabbika wanhar",
      },
      {
        number: 3,
        arabic: "اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ",
        roman: "Inna shaani'aka huwal-abtar",
      },
    ],
    whyImportant:
      "The shortest surah in the Qur'an — only 3 ayahs — making it the easiest first complete surah to memorise.",
    urduMeaning:
      "بے شک ہم نے آپ کو کوثر عطا کیا ہے۔ تو آپ اپنے رب کے لیے نماز پڑھیں اور قربانی کریں۔ بے شک آپ کا دشمن ہی بے نام و نشان ہے۔",
    englishMeaning:
      "Indeed, We have granted you al-Kauthar (a river in Paradise). So pray to your Lord and sacrifice. Indeed, your enemy is the one cut off.",
    color: "#EA580C",
  },
];

export function getSurah(number: number): Surah | undefined {
  return SURAHS.find((s) => s.number === number);
}

export function masteryKey(surahNumber: number): string {
  return `surah:${surahNumber}`;
}
