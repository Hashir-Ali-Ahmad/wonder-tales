/**
 * Asma-ul-Husna — the 99 Beautiful Names of Allah.
 *
 * Source: the Tirmidhi narration (Jami` at-Tirmidhi 3507) — the
 * standard list taught in Pakistani Sunni schools and printed at the
 * back of most Madani Qaida / Islamiat textbooks. Wording for the
 * Urdu meanings is cross-referenced with Mufti Taqi Usmani's
 * "Asma-e-Husna Sharah" (Maktaba Ma'arif-ul-Quran), the most widely
 * circulated Pakistani Urdu commentary on the names.
 *
 * Structure for progressive unlock:
 *   • 99 names split into 9 stages of 11 names each.
 *   • Each stage carries a colour theme so the kid can visually
 *     anchor "where am I in the journey" without reading numbers.
 *   • Mastery is keyed by the name's position (1..99); the page
 *     pushes `asma:{N}` into the existing trace-attempt endpoint so
 *     the same sticker / grid / parent dashboard rails light up.
 *
 * **Content review pending** — Tirmidhi-list standard meanings,
 * widely-accepted Pakistani Sunni-school versions. A qualified
 * Islamic educator should review before final client ship (per
 * profeature.md §15 risk note).
 */

export interface AsmaName {
  /** 1..99 — canonical position in the Tirmidhi list. */
  number: number;
  /** Arabic name with full tashkeel, rendered in Amiri Naskh. */
  arabic: string;
  /** Romanised pronunciation (Pakistani-school transliteration). */
  roman: string;
  /** Urdu meaning — the way Pakistani Madrasa textbooks render it. */
  urduMeaning: string;
  /** Short English meaning for English-medium parents. */
  englishMeaning: string;
}

export interface AsmaStage {
  /** 1..9 — stage index. */
  stage: number;
  /** Stage title in Urdu. */
  titleUrdu: string;
  /** Short English label. */
  titleEnglish: string;
  /** Gradient + solid colour for the stage tab + tile theming. */
  color: string;
  gradient: string;
  /** 11 names in this stage. */
  names: AsmaName[];
}

/**
 * Full 99 names. Listed flat first for content-review readability
 * (one big table is easier for an educator to verify than 9 chunks).
 * The `STAGES` export below slices this into 9 sets of 11.
 */
const ALL_NAMES: AsmaName[] = [
  // 1-11 (Stage 1)
  { number: 1,  arabic: "اَلرَّحْمٰنُ",      roman: "Ar-Rahmaan",    urduMeaning: "بے حد رحم کرنے والا",                 englishMeaning: "The Most Compassionate" },
  { number: 2,  arabic: "اَلرَّحِيْمُ",      roman: "Ar-Raheem",     urduMeaning: "نہایت مہربان",                          englishMeaning: "The Most Merciful" },
  { number: 3,  arabic: "اَلْمَلِكُ",        roman: "Al-Malik",      urduMeaning: "بادشاہ",                                englishMeaning: "The Sovereign King" },
  { number: 4,  arabic: "اَلْقُدُّوْسُ",     roman: "Al-Quddoos",    urduMeaning: "ہر عیب سے پاک",                         englishMeaning: "The Most Holy" },
  { number: 5,  arabic: "اَلسَّلَامُ",       roman: "As-Salaam",     urduMeaning: "سلامتی والا",                           englishMeaning: "The Source of Peace" },
  { number: 6,  arabic: "اَلْمُؤْمِنُ",      roman: "Al-Mu'min",     urduMeaning: "امن دینے والا",                         englishMeaning: "The Giver of Faith" },
  { number: 7,  arabic: "اَلْمُهَيْمِنُ",    roman: "Al-Muhaymin",   urduMeaning: "نگہبان",                                englishMeaning: "The Guardian" },
  { number: 8,  arabic: "اَلْعَزِيْزُ",      roman: "Al-Azeez",      urduMeaning: "غالب و زبردست",                          englishMeaning: "The Almighty" },
  { number: 9,  arabic: "اَلْجَبَّارُ",      roman: "Al-Jabbaar",    urduMeaning: "زبردستی نافذ کرنے والا",                 englishMeaning: "The Compeller" },
  { number: 10, arabic: "اَلْمُتَكَبِّرُ",   roman: "Al-Mutakabbir", urduMeaning: "بڑائی والا",                            englishMeaning: "The Supreme" },
  { number: 11, arabic: "اَلْخَالِقُ",       roman: "Al-Khaaliq",    urduMeaning: "پیدا کرنے والا",                        englishMeaning: "The Creator" },

  // 12-22 (Stage 2)
  { number: 12, arabic: "اَلْبَارِئُ",       roman: "Al-Baari'",     urduMeaning: "بنانے والا",                            englishMeaning: "The Maker" },
  { number: 13, arabic: "اَلْمُصَوِّرُ",     roman: "Al-Musawwir",   urduMeaning: "صورت بنانے والا",                       englishMeaning: "The Fashioner of Forms" },
  { number: 14, arabic: "اَلْغَفَّارُ",      roman: "Al-Ghaffaar",   urduMeaning: "بہت بخشنے والا",                        englishMeaning: "The Repeatedly Forgiving" },
  { number: 15, arabic: "اَلْقَهَّارُ",      roman: "Al-Qahhaar",    urduMeaning: "ہر چیز پر غالب",                         englishMeaning: "The Subduer" },
  { number: 16, arabic: "اَلْوَهَّابُ",      roman: "Al-Wahhaab",    urduMeaning: "بہت عطا کرنے والا",                     englishMeaning: "The Bestower" },
  { number: 17, arabic: "اَلرَّزَّاقُ",      roman: "Ar-Razzaaq",    urduMeaning: "رزق دینے والا",                         englishMeaning: "The Provider" },
  { number: 18, arabic: "اَلْفَتَّاحُ",      roman: "Al-Fattaah",    urduMeaning: "کھولنے والا، فیصلہ کرنے والا",          englishMeaning: "The Opener" },
  { number: 19, arabic: "اَلْعَلِيْمُ",      roman: "Al-Aleem",      urduMeaning: "سب کچھ جاننے والا",                     englishMeaning: "The All-Knowing" },
  { number: 20, arabic: "اَلْقَابِضُ",       roman: "Al-Qaabid",     urduMeaning: "تنگ کرنے والا",                          englishMeaning: "The Withholder" },
  { number: 21, arabic: "اَلْبَاسِطُ",       roman: "Al-Baasit",     urduMeaning: "کشادگی دینے والا",                       englishMeaning: "The Extender" },
  { number: 22, arabic: "اَلْخَافِضُ",       roman: "Al-Khaafid",    urduMeaning: "پست کرنے والا",                          englishMeaning: "The Abaser" },

  // 23-33 (Stage 3)
  { number: 23, arabic: "اَلرَّافِعُ",       roman: "Ar-Raafi'",     urduMeaning: "بلند کرنے والا",                         englishMeaning: "The Exalter" },
  { number: 24, arabic: "اَلْمُعِزُّ",       roman: "Al-Mu'izz",     urduMeaning: "عزت دینے والا",                          englishMeaning: "The Giver of Honour" },
  { number: 25, arabic: "اَلْمُذِلُّ",       roman: "Al-Muzill",     urduMeaning: "ذلیل کرنے والا",                         englishMeaning: "The Humbler" },
  { number: 26, arabic: "اَلسَّمِيْعُ",      roman: "As-Samee'",     urduMeaning: "سب کچھ سننے والا",                        englishMeaning: "The All-Hearing" },
  { number: 27, arabic: "اَلْبَصِيْرُ",      roman: "Al-Baseer",     urduMeaning: "سب کچھ دیکھنے والا",                     englishMeaning: "The All-Seeing" },
  { number: 28, arabic: "اَلْحَكَمُ",        roman: "Al-Hakam",      urduMeaning: "فیصلہ کرنے والا",                         englishMeaning: "The Judge" },
  { number: 29, arabic: "اَلْعَدْلُ",        roman: "Al-Adl",        urduMeaning: "انصاف کرنے والا",                         englishMeaning: "The Just" },
  { number: 30, arabic: "اَللَّطِيْفُ",      roman: "Al-Lateef",     urduMeaning: "باریک بین، مہربان",                       englishMeaning: "The Subtle, the Kind" },
  { number: 31, arabic: "اَلْخَبِيْرُ",      roman: "Al-Khabeer",    urduMeaning: "ہر بات سے خبردار",                         englishMeaning: "The All-Aware" },
  { number: 32, arabic: "اَلْحَلِيْمُ",      roman: "Al-Haleem",     urduMeaning: "بردبار",                                  englishMeaning: "The Forbearing" },
  { number: 33, arabic: "اَلْعَظِيْمُ",      roman: "Al-Azeem",      urduMeaning: "عظمت والا",                                englishMeaning: "The Magnificent" },

  // 34-44 (Stage 4)
  { number: 34, arabic: "اَلْغَفُوْرُ",      roman: "Al-Ghafoor",    urduMeaning: "بخشنے والا",                              englishMeaning: "The Forgiving" },
  { number: 35, arabic: "اَلشَّكُوْرُ",      roman: "Ash-Shakoor",   urduMeaning: "قدر کرنے والا",                           englishMeaning: "The Appreciative" },
  { number: 36, arabic: "اَلْعَلِيُّ",       roman: "Al-Aliyy",      urduMeaning: "بہت بلند",                                englishMeaning: "The Most High" },
  { number: 37, arabic: "اَلْكَبِيْرُ",      roman: "Al-Kabeer",     urduMeaning: "بہت بڑا",                                  englishMeaning: "The Greatest" },
  { number: 38, arabic: "اَلْحَفِيْظُ",      roman: "Al-Hafeez",     urduMeaning: "حفاظت کرنے والا",                         englishMeaning: "The Preserver" },
  { number: 39, arabic: "اَلْمُقِيْتُ",      roman: "Al-Muqeet",     urduMeaning: "خوراک پہنچانے والا",                      englishMeaning: "The Nourisher" },
  { number: 40, arabic: "اَلْحَسِيْبُ",      roman: "Al-Haseeb",     urduMeaning: "حساب لینے والا",                          englishMeaning: "The Reckoner" },
  { number: 41, arabic: "اَلْجَلِيْلُ",      roman: "Al-Jaleel",     urduMeaning: "شان والا",                                englishMeaning: "The Majestic" },
  { number: 42, arabic: "اَلْكَرِيْمُ",      roman: "Al-Kareem",     urduMeaning: "بہت سخی",                                 englishMeaning: "The Generous" },
  { number: 43, arabic: "اَلرَّقِيْبُ",      roman: "Ar-Raqeeb",     urduMeaning: "نگہبانی کرنے والا",                       englishMeaning: "The Watchful" },
  { number: 44, arabic: "اَلْمُجِيْبُ",      roman: "Al-Mujeeb",     urduMeaning: "دعا قبول کرنے والا",                      englishMeaning: "The Responsive" },

  // 45-55 (Stage 5)
  { number: 45, arabic: "اَلْوَاسِعُ",       roman: "Al-Waasi'",     urduMeaning: "وسعت والا",                                englishMeaning: "The All-Encompassing" },
  { number: 46, arabic: "اَلْحَكِيْمُ",      roman: "Al-Hakeem",     urduMeaning: "حکمت والا",                                englishMeaning: "The Wise" },
  { number: 47, arabic: "اَلْوَدُوْدُ",      roman: "Al-Wadood",     urduMeaning: "بہت محبت کرنے والا",                       englishMeaning: "The Loving" },
  { number: 48, arabic: "اَلْمَجِيْدُ",      roman: "Al-Majeed",     urduMeaning: "بزرگی والا",                               englishMeaning: "The Glorious" },
  { number: 49, arabic: "اَلْبَاعِثُ",       roman: "Al-Baa'ith",    urduMeaning: "اٹھانے والا، زندہ کرنے والا",             englishMeaning: "The Resurrector" },
  { number: 50, arabic: "اَلشَّهِيْدُ",      roman: "Ash-Shaheed",   urduMeaning: "گواہ",                                     englishMeaning: "The Witness" },
  { number: 51, arabic: "اَلْحَقُّ",         roman: "Al-Haqq",       urduMeaning: "سچا، حق",                                  englishMeaning: "The Truth" },
  { number: 52, arabic: "اَلْوَكِيْلُ",      roman: "Al-Wakeel",     urduMeaning: "کارساز",                                   englishMeaning: "The Trustee" },
  { number: 53, arabic: "اَلْقَوِيُّ",       roman: "Al-Qawiyy",     urduMeaning: "بہت طاقتور",                                englishMeaning: "The Strong" },
  { number: 54, arabic: "اَلْمَتِيْنُ",      roman: "Al-Mateen",     urduMeaning: "مضبوط",                                    englishMeaning: "The Firm" },
  { number: 55, arabic: "اَلْوَلِيُّ",       roman: "Al-Waliyy",     urduMeaning: "دوست، مددگار",                             englishMeaning: "The Protecting Friend" },

  // 56-66 (Stage 6)
  { number: 56, arabic: "اَلْحَمِيْدُ",      roman: "Al-Hameed",     urduMeaning: "تعریف والا",                               englishMeaning: "The Praiseworthy" },
  { number: 57, arabic: "اَلْمُحْصِيْ",      roman: "Al-Muhsi",      urduMeaning: "ہر چیز کا شمار کرنے والا",                englishMeaning: "The Accounter" },
  { number: 58, arabic: "اَلْمُبْدِئُ",      roman: "Al-Mubdi'",     urduMeaning: "پہلے بنانے والا",                          englishMeaning: "The Originator" },
  { number: 59, arabic: "اَلْمُعِيْدُ",      roman: "Al-Mu'eed",     urduMeaning: "دوبارہ پیدا کرنے والا",                    englishMeaning: "The Restorer" },
  { number: 60, arabic: "اَلْمُحْيِيْ",      roman: "Al-Muhyi",      urduMeaning: "زندگی دینے والا",                          englishMeaning: "The Giver of Life" },
  { number: 61, arabic: "اَلْمُمِيْتُ",      roman: "Al-Mumeet",     urduMeaning: "موت دینے والا",                            englishMeaning: "The Bringer of Death" },
  { number: 62, arabic: "اَلْحَيُّ",         roman: "Al-Hayy",       urduMeaning: "ہمیشہ زندہ",                                englishMeaning: "The Ever-Living" },
  { number: 63, arabic: "اَلْقَيُّوْمُ",     roman: "Al-Qayyoom",    urduMeaning: "خود قائم اور سب کو قائم رکھنے والا",       englishMeaning: "The Self-Subsisting" },
  { number: 64, arabic: "اَلْوَاجِدُ",       roman: "Al-Waajid",     urduMeaning: "پانے والا",                                englishMeaning: "The Perceiver" },
  { number: 65, arabic: "اَلْمَاجِدُ",       roman: "Al-Maajid",     urduMeaning: "بہت بزرگ",                                 englishMeaning: "The Illustrious" },
  { number: 66, arabic: "اَلْوَاحِدُ",       roman: "Al-Waahid",     urduMeaning: "ایک",                                       englishMeaning: "The One" },

  // 67-77 (Stage 7)
  { number: 67, arabic: "اَلْأَحَدُ",        roman: "Al-Ahad",       urduMeaning: "اکیلا، یکتا",                              englishMeaning: "The Unique" },
  { number: 68, arabic: "اَلصَّمَدُ",        roman: "As-Samad",      urduMeaning: "بے نیاز، سب کا سہارا",                     englishMeaning: "The Eternal Refuge" },
  { number: 69, arabic: "اَلْقَادِرُ",       roman: "Al-Qaadir",     urduMeaning: "قدرت والا",                                englishMeaning: "The Powerful" },
  { number: 70, arabic: "اَلْمُقْتَدِرُ",    roman: "Al-Muqtadir",   urduMeaning: "بڑی قدرت والا",                            englishMeaning: "The Determiner" },
  { number: 71, arabic: "اَلْمُقَدِّمُ",     roman: "Al-Muqaddim",   urduMeaning: "آگے کرنے والا",                            englishMeaning: "The Expediter" },
  { number: 72, arabic: "اَلْمُؤَخِّرُ",     roman: "Al-Mu'akhkhir", urduMeaning: "پیچھے کرنے والا",                          englishMeaning: "The Delayer" },
  { number: 73, arabic: "اَلْأَوَّلُ",       roman: "Al-Awwal",      urduMeaning: "سب سے پہلا",                                englishMeaning: "The First" },
  { number: 74, arabic: "اَلْآخِرُ",         roman: "Al-Aakhir",     urduMeaning: "سب سے آخری",                                englishMeaning: "The Last" },
  { number: 75, arabic: "اَلظَّاهِرُ",       roman: "Az-Zaahir",     urduMeaning: "ظاہر",                                      englishMeaning: "The Manifest" },
  { number: 76, arabic: "اَلْبَاطِنُ",       roman: "Al-Baatin",     urduMeaning: "چھپا ہوا",                                  englishMeaning: "The Hidden" },
  { number: 77, arabic: "اَلْوَالِيْ",       roman: "Al-Waali",      urduMeaning: "حاکم، انتظام کرنے والا",                   englishMeaning: "The Governor" },

  // 78-88 (Stage 8)
  { number: 78, arabic: "اَلْمُتَعَالِيْ",   roman: "Al-Muta'aali",  urduMeaning: "بہت بلند و بالا",                          englishMeaning: "The Most Exalted" },
  { number: 79, arabic: "اَلْبَرُّ",         roman: "Al-Barr",       urduMeaning: "احسان کرنے والا",                          englishMeaning: "The Source of Goodness" },
  { number: 80, arabic: "اَلتَّوَّابُ",      roman: "At-Tawwaab",    urduMeaning: "توبہ قبول کرنے والا",                       englishMeaning: "The Acceptor of Repentance" },
  { number: 81, arabic: "اَلْمُنْتَقِمُ",    roman: "Al-Muntaqim",   urduMeaning: "بدلہ لینے والا",                            englishMeaning: "The Avenger" },
  { number: 82, arabic: "اَلْعَفُوُّ",       roman: "Al-Afuww",      urduMeaning: "بہت معاف کرنے والا",                       englishMeaning: "The Pardoner" },
  { number: 83, arabic: "اَلرَّؤُوْفُ",      roman: "Ar-Ra'oof",     urduMeaning: "بہت شفقت کرنے والا",                       englishMeaning: "The Most Kind" },
  { number: 84, arabic: "مَالِكُ الْمُلْكِ", roman: "Maalik-ul-Mulk", urduMeaning: "بادشاہت کا مالک",                          englishMeaning: "The Master of the Kingdom" },
  { number: 85, arabic: "ذُو الْجَلَالِ وَالْإِكْرَامِ", roman: "Dhul-Jalaali wal-Ikraam", urduMeaning: "جلال اور بزرگی والا", englishMeaning: "Lord of Majesty and Bounty" },
  { number: 86, arabic: "اَلْمُقْسِطُ",      roman: "Al-Muqsit",     urduMeaning: "انصاف کرنے والا",                          englishMeaning: "The Equitable" },
  { number: 87, arabic: "اَلْجَامِعُ",       roman: "Al-Jaami'",     urduMeaning: "جمع کرنے والا",                            englishMeaning: "The Gatherer" },
  { number: 88, arabic: "اَلْغَنِيُّ",       roman: "Al-Ghaniyy",    urduMeaning: "بے نیاز",                                  englishMeaning: "The Self-Sufficient" },

  // 89-99 (Stage 9)
  { number: 89, arabic: "اَلْمُغْنِيْ",      roman: "Al-Mughni",     urduMeaning: "غنی کرنے والا",                            englishMeaning: "The Enricher" },
  { number: 90, arabic: "اَلْمَانِعُ",       roman: "Al-Maani'",     urduMeaning: "روکنے والا",                                englishMeaning: "The Preventer" },
  { number: 91, arabic: "اَلضَّارُّ",        roman: "Ad-Daarr",      urduMeaning: "نقصان پہنچانے والا",                       englishMeaning: "The Distresser" },
  { number: 92, arabic: "اَلنَّافِعُ",       roman: "An-Naafi'",     urduMeaning: "نفع دینے والا",                            englishMeaning: "The Benefactor" },
  { number: 93, arabic: "اَلنُّوْرُ",        roman: "An-Noor",       urduMeaning: "نور",                                       englishMeaning: "The Light" },
  { number: 94, arabic: "اَلْهَادِيْ",       roman: "Al-Haadi",      urduMeaning: "ہدایت دینے والا",                          englishMeaning: "The Guide" },
  { number: 95, arabic: "اَلْبَدِيْعُ",      roman: "Al-Badee'",     urduMeaning: "نیا بنانے والا",                            englishMeaning: "The Incomparable Originator" },
  { number: 96, arabic: "اَلْبَاقِيْ",       roman: "Al-Baaqi",      urduMeaning: "ہمیشہ باقی رہنے والا",                     englishMeaning: "The Everlasting" },
  { number: 97, arabic: "اَلْوَارِثُ",       roman: "Al-Waarith",    urduMeaning: "وارث",                                      englishMeaning: "The Inheritor" },
  { number: 98, arabic: "اَلرَّشِيْدُ",      roman: "Ar-Rasheed",    urduMeaning: "ٹھیک راہ دکھانے والا",                     englishMeaning: "The Guide to Right Path" },
  { number: 99, arabic: "اَلصَّبُوْرُ",      roman: "As-Saboor",     urduMeaning: "بہت صبر والا",                              englishMeaning: "The Patient" },
];

/**
 * Stage palette — 9 colour themes used to visually anchor the kid's
 * progress through the 9 sets of 11. Picked from the same WCAG-AA-
 * checked Islamic palette as Kalimas / Duas / Qaida so the section
 * reads as one cohesive surface.
 */
const STAGE_THEMES: Array<{ titleUrdu: string; titleEnglish: string; color: string; gradient: string }> = [
  { titleUrdu: "پہلا حصہ",  titleEnglish: "Set 1",  color: "#0F766E", gradient: "linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)" },
  { titleUrdu: "دوسرا حصہ", titleEnglish: "Set 2",  color: "#1D4ED8", gradient: "linear-gradient(135deg, #1D4ED8 0%, #60A5FA 100%)" },
  { titleUrdu: "تیسرا حصہ", titleEnglish: "Set 3",  color: "#7C3AED", gradient: "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)" },
  { titleUrdu: "چوتھا حصہ", titleEnglish: "Set 4",  color: "#16A34A", gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 100%)" },
  { titleUrdu: "پانچواں حصہ", titleEnglish: "Set 5", color: "#DC2626", gradient: "linear-gradient(135deg, #DC2626 0%, #F87171 100%)" },
  { titleUrdu: "چھٹا حصہ", titleEnglish: "Set 6",   color: "#CA8A04", gradient: "linear-gradient(135deg, #CA8A04 0%, #FBBF24 100%)" },
  { titleUrdu: "ساتواں حصہ", titleEnglish: "Set 7", color: "#0891B2", gradient: "linear-gradient(135deg, #0891B2 0%, #22D3EE 100%)" },
  { titleUrdu: "آٹھواں حصہ", titleEnglish: "Set 8", color: "#A21CAF", gradient: "linear-gradient(135deg, #A21CAF 0%, #E879F9 100%)" },
  { titleUrdu: "نواں حصہ", titleEnglish: "Set 9",   color: "#EA580C", gradient: "linear-gradient(135deg, #EA580C 0%, #FB923C 100%)" },
];

export const STAGES: AsmaStage[] = STAGE_THEMES.map((theme, i) => ({
  stage: i + 1,
  titleUrdu: theme.titleUrdu,
  titleEnglish: theme.titleEnglish,
  color: theme.color,
  gradient: theme.gradient,
  names: ALL_NAMES.slice(i * 11, (i + 1) * 11),
}));

export const ASMA_TOTAL = ALL_NAMES.length; // 99

export function getName(number: number): AsmaName | undefined {
  return ALL_NAMES.find((n) => n.number === number);
}

export function getStageFor(number: number): AsmaStage | undefined {
  return STAGES.find((s) => s.names.some((n) => n.number === number));
}

/** Mastery key prefix — matches the qaida: / urdu: pattern so the
 *  trace-attempt route can namespace mastery without collisions. */
export function masteryKey(number: number): string {
  return `asma:${number}`;
}
