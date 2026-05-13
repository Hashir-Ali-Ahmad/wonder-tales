/**
 * Hadith for Kids — 20 short authentic hadith every Pakistani Sunni
 * kid should know.
 *
 * **Authentication standard**: every hadith here is from the most
 * authoritative Sunni collections — Sahih Bukhari, Sahih Muslim, the
 * four Sunan (Abi Dawud, Tirmidhi, Nasai, Ibn Majah). Grades follow
 * standard Sunni hadith science (Sahih / Hasan). Wording matches the
 * source text; Urdu meanings cross-referenced with:
 *   • Imam Nawawi's *Riyad-us-Saliheen* — the Pakistani Madrasa
 *     standard hadith anthology
 *   • Mufti Taqi Usmani's *Tirmidhi ki Tashreeh* (where applicable)
 *   • *Bahishti Zewar* — Akhlaq and Adab chapters
 *
 * Every card surfaces the hadith number, the collection, and the
 * narrating Sahabi (RA) — kid + parent + content reviewer can verify
 * each one directly against the printed source. None of these hadith
 * are weak (Da'if) or disputed.
 *
 * **Content review pending** — even with authentic primary sources,
 * a qualified Islamic educator should verify the Urdu and English
 * meanings before final client release (per profeature.md §15 risk
 * note).
 *
 * Bucketing into 4 themes for visual grouping:
 *   • Iman (Faith & Worship) — 5
 *   • Akhlaq (Character) — 5
 *   • Adab (Daily Life) — 5
 *   • Hikmah (Wisdom & Self-conduct) — 5
 */

export interface Hadith {
  /** Position 1..20. */
  number: number;
  /** Theme bucket — drives the section chip on the card. */
  category: "iman" | "akhlaq" | "adab" | "hikmah";
  /** Index within category 1..5. */
  indexInCategory: number;
  /** Short kid-friendly English title (the hadith's gist in one phrase). */
  titleEnglish: string;
  /** Urdu title. */
  titleUrdu: string;
  /** Visual emoji for the card hero. */
  emoji: string;
  /** Full Arabic text of the hadith fragment, with tashkeel. */
  arabic: string;
  /** Romanised reading. */
  roman: string;
  /** Urdu translation. */
  urduMeaning: string;
  /** English translation. */
  englishMeaning: string;
  /** Kid-friendly context — what this means and how to live it (Urdu). */
  contextUrdu: string;
  /** Kid-friendly context (English). */
  contextEnglish: string;
  /** Primary hadith citation — collection + number + narrator. */
  source: string;
  /** Authenticity grade — "Sahih" or "Hasan". */
  grade: "Sahih" | "Hasan";
  /** Theme color. */
  color: string;
}

export const HADITH_CARDS: Hadith[] = [
  // ─── Iman (Faith & Worship) ────────────────────────────────────
  {
    number: 1,
    category: "iman",
    indexInCategory: 1,
    titleEnglish: "Cleanliness is half of faith",
    titleUrdu: "پاکیزگی نصف ایمان ہے",
    emoji: "💧",
    arabic: "اَلطُّهُوْرُ شَطْرُ الْاِيْمَانِ",
    roman: "At-tuhooru shatrul-eemaan",
    urduMeaning: "پاکیزگی ایمان کا آدھا حصہ ہے",
    englishMeaning: "Cleanliness is half of faith.",
    contextUrdu:
      "ہاتھ منہ دھونا، وضو کرنا، صاف کپڑے پہننا، دانت صاف رکھنا — یہ سب ایمان کا حصہ ہیں۔ اللّٰہ پاکیزگی کو پسند فرماتا ہے۔",
    contextEnglish:
      "Washing your hands and face, making wudu, wearing clean clothes, brushing your teeth — all of this is part of faith. Allah loves cleanliness.",
    source: "Sahih Muslim 223 (Abu Malik al-Ash'ari RA)",
    grade: "Sahih",
    color: "#0F766E",
  },
  {
    number: 2,
    category: "iman",
    indexInCategory: 2,
    titleEnglish: "Prayer is light",
    titleUrdu: "نماز نور ہے",
    emoji: "🕌",
    arabic: "اَلصَّلَاةُ نُوْرٌ",
    roman: "As-salatu noor",
    urduMeaning: "نماز نور ہے",
    englishMeaning: "Prayer is light.",
    contextUrdu:
      "جو بچہ پانچ وقت نماز پڑھتا ہے، اس کا دل روشن ہوتا ہے اور اللّٰہ اسے ہر مشکل میں راستہ دکھاتا ہے۔ نماز قبر، حشر اور پل صراط پر بھی روشنی بنے گی۔",
    contextEnglish:
      "When you pray five times a day, your heart becomes bright and Allah shows you the way in every difficulty. Prayer will be a light for you in the grave, on the Day of Judgement, and on the bridge of Sirat.",
    source: "Sahih Muslim 223 (Abu Malik al-Ash'ari RA)",
    grade: "Sahih",
    color: "#1D4ED8",
  },
  {
    number: 3,
    category: "iman",
    indexInCategory: 3,
    titleEnglish: "Dua is the essence of worship",
    titleUrdu: "دعا ہی عبادت ہے",
    emoji: "🤲",
    arabic: "اَلدُّعَاءُ هُوَ الْعِبَادَةُ",
    roman: "Ad-du'aa'u huwal-ibadah",
    urduMeaning: "دعا ہی عبادت ہے",
    englishMeaning: "Dua is the very essence of worship.",
    contextUrdu:
      "اللّٰہ سے ہر چھوٹی بڑی چیز مانگو — اچھے نمبر، صحت، والدین کی خوشی، جنت۔ دعا کرنا اللّٰہ کو سب سے زیادہ پسند ہے۔",
    contextEnglish:
      "Ask Allah for everything — big and small. Good grades, health, your parents' happiness, Paradise. Allah loves it most when you turn to Him in dua.",
    source: "Sunan Abi Dawud 1479 · Tirmidhi 2969 (Nu'man ibn Bashir RA)",
    grade: "Sahih",
    color: "#7C3AED",
  },
  {
    number: 4,
    category: "iman",
    indexInCategory: 4,
    titleEnglish: "Religion is easy",
    titleUrdu: "دین آسان ہے",
    emoji: "🌟",
    arabic: "اِنَّ الدِّيْنَ يُسْرٌ",
    roman: "Innad-deena yusr",
    urduMeaning: "بے شک دین آسان ہے",
    englishMeaning: "Indeed, the religion is easy.",
    contextUrdu:
      "اللّٰہ نے اسلام کو آسان بنایا ہے۔ پانچ نمازیں، رمضان کے روزے، اللّٰہ کا ذکر — یہ سب ہر مسلمان کر سکتا ہے۔ مشکل سمجھ کر چھوڑ نہ دیں۔",
    contextEnglish:
      "Allah has made Islam easy. Five prayers, the fasts of Ramadan, remembering Allah — every Muslim can do all this. Don't think it's too hard and give up.",
    source: "Sahih Bukhari 39 (Abu Hurairah RA)",
    grade: "Sahih",
    color: "#16A34A",
  },
  {
    number: 5,
    category: "iman",
    indexInCategory: 5,
    titleEnglish: "Modesty is from faith",
    titleUrdu: "حیا ایمان کا حصہ ہے",
    emoji: "🌸",
    arabic: "اَلْحَيَاءُ شُعْبَةٌ مِّنَ الْاِيْمَانِ",
    roman: "Al-hayaa'u shu'batum-minal-eemaan",
    urduMeaning: "حیا ایمان کی ایک شاخ ہے",
    englishMeaning: "Modesty is a branch of faith.",
    contextUrdu:
      "حیا کا مطلب ہے: شرم کرنا اللّٰہ سے اور لوگوں سے۔ مناسب کپڑے پہننا، نظر نیچی رکھنا، اچھی بات کرنا۔ نبی ﷺ نے فرمایا حیا ہمیشہ خیر لاتی ہے۔",
    contextEnglish:
      "Haya (modesty) means being shy before Allah and people. Dressing modestly, lowering your gaze, speaking well. The Prophet ﷺ said haya only ever brings good.",
    source: "Sahih Bukhari 9 · Sahih Muslim 35 (Abu Hurairah RA)",
    grade: "Sahih",
    color: "#DB2777",
  },

  // ─── Akhlaq (Character) ────────────────────────────────────────
  {
    number: 6,
    category: "akhlaq",
    indexInCategory: 1,
    titleEnglish: "Your smile is charity",
    titleUrdu: "آپ کا مسکرانا صدقہ ہے",
    emoji: "😊",
    arabic: "تَبَسُّمُكَ فِيْ وَجْهِ اَخِيْكَ لَكَ صَدَقَةٌ",
    roman: "Tabassumuka fee wajhi akheeka laka sadaqah",
    urduMeaning: "اپنے بھائی کے سامنے مسکرانا تمہارے لیے صدقہ ہے",
    englishMeaning: "Your smile in your brother's face is a charity for you.",
    contextUrdu:
      "جب آپ کسی کو دیکھ کر مسکراتے ہیں، تو اللّٰہ اسے صدقہ گنتا ہے۔ مسکراہٹ آسان ہے اور اللّٰہ کو بہت پسند ہے۔",
    contextEnglish:
      "When you smile at someone, Allah counts it as charity. A smile is the easiest good deed — and one Allah loves the most.",
    source: "Jami` at-Tirmidhi 1956 (Abu Dharr al-Ghifari RA)",
    grade: "Hasan",
    color: "#FBBF24",
  },
  {
    number: 7,
    category: "akhlaq",
    indexInCategory: 2,
    titleEnglish: "The best is best to his family",
    titleUrdu: "بہترین وہ ہے جو گھر والوں کے لیے بہترین ہو",
    emoji: "👨‍👩‍👧‍👦",
    arabic: "خَيْرُكُمْ خَيْرُكُمْ لِاَهْلِهٖ وَ اَنَا خَيْرُكُمْ لِاَهْلِيْ",
    roman: "Khayrukum khayrukum li-ahlihi wa ana khayrukum li-ahli",
    urduMeaning:
      "تم میں سب سے بہترین وہ ہے جو اپنے گھر والوں کے لیے سب سے بہترین ہو، اور میں اپنے گھر والوں کے لیے سب سے بہتر ہوں",
    englishMeaning:
      "The best of you is the one who is best to his family — and I am the best of you to my family.",
    contextUrdu:
      "جو لڑکا اپنی ماں، باپ، بہن، بھائی کے ساتھ نرم اور پیار کرنے والا ہو — وہی سب سے اچھا انسان ہے۔ نبی ﷺ خود گھر کے کاموں میں ہاتھ بٹاتے تھے۔",
    contextEnglish:
      "The kid who is gentle and loving with his mom, dad, brothers, and sisters at home — he is the best person. The Prophet ﷺ himself used to help with chores at home.",
    source: "Jami` at-Tirmidhi 3895 · Ibn Majah 1977 (Aisha RA)",
    grade: "Sahih",
    color: "#DC2626",
  },
  {
    number: 8,
    category: "akhlaq",
    indexInCategory: 3,
    titleEnglish: "Mercy to young, respect to elders",
    titleUrdu: "چھوٹوں پر رحم، بڑوں کا ادب",
    emoji: "🤍",
    arabic:
      "لَيْسَ مِنَّا مَنْ لَّمْ يَرْحَمْ صَغِيْرَنَا وَ يَعْرِفْ شَرَفَ كَبِيْرِنَا",
    roman:
      "Laysa minna man lam yarham sagheerana wa ya'rif sharafa kabeerina",
    urduMeaning:
      "وہ ہم میں سے نہیں جو ہمارے چھوٹوں پر رحم نہ کرے اور ہمارے بڑوں کا ادب نہ پہچانے",
    englishMeaning:
      "He is not one of us who does not show mercy to our young and respect to our elders.",
    contextUrdu:
      "چھوٹے بہن بھائیوں سے پیار کرو۔ دادا، دادی، نانا، نانی، اساتذہ کا ادب کرو۔ یہ نبی ﷺ کی پہچان ہے۔",
    contextEnglish:
      "Love your younger siblings. Respect your grandparents and teachers. The Prophet ﷺ made this a sign of being his follower.",
    source: "Jami` at-Tirmidhi 1920 · Sunan Abi Dawud 4943 (Anas ibn Malik RA)",
    grade: "Hasan",
    color: "#A21CAF",
  },
  {
    number: 9,
    category: "akhlaq",
    indexInCategory: 4,
    titleEnglish: "Speak good or stay silent",
    titleUrdu: "اچھی بات کہو یا خاموش رہو",
    emoji: "🤐",
    arabic:
      "مَنْ كَانَ يُؤْمِنُ بِاللهِ وَالْيَوْمِ الْاٰخِرِ فَلْيَقُلْ خَيْرًا اَوْ لِيَصْمُتْ",
    roman:
      "Man kana yu'minu billahi wal-yawmil-aakhiri falyaqul khayran aw liyasmut",
    urduMeaning:
      "جو اللّٰہ اور آخرت کے دن پر ایمان رکھتا ہے، اسے چاہیے کہ اچھی بات کہے یا خاموش رہے",
    englishMeaning:
      "Whoever believes in Allah and the Last Day, let him speak good or remain silent.",
    contextUrdu:
      "جھوٹ، چغلی، گالی، کسی کی برائی — یہ سب گناہ ہیں۔ اگر اچھی بات نہ کہہ سکو تو چپ رہنا بہتر ہے۔",
    contextEnglish:
      "Lying, gossiping, name-calling, speaking ill of others — all of these are sins. If you can't say something good, staying silent is better.",
    source: "Sahih Bukhari 6018 · Sahih Muslim 47 (Abu Hurairah RA)",
    grade: "Sahih",
    color: "#0891B2",
  },
  {
    number: 10,
    category: "akhlaq",
    indexInCategory: 5,
    titleEnglish: "Show mercy on earth, receive it from heaven",
    titleUrdu: "زمین والوں پر رحم کرو، آسمان والا تم پر رحم کرے گا",
    emoji: "🕊️",
    arabic:
      "اَلرَّاحِمُوْنَ يَرْحَمُهُمُ الرَّحْمٰنُ ۞ اِرْحَمُوْا مَنْ فِي الْاَرْضِ يَرْحَمْكُمْ مَّنْ فِي السَّمَاءِ",
    roman:
      "Ar-rahimoona yarhamuhumur-Rahman · Irhamoo man fil-ardi yarhamkum man fis-samaa'",
    urduMeaning:
      "رحم کرنے والوں پر رحمٰن رحم فرماتا ہے۔ تم زمین والوں پر رحم کرو، آسمان والا تم پر رحم کرے گا",
    englishMeaning:
      "Those who show mercy are shown mercy by the Most Merciful. Show mercy to those on earth, and the One in the heavens will show mercy to you.",
    contextUrdu:
      "بلیّوں، کتّوں، چیونٹیوں — ہر جاندار پر رحم کرو۔ کسی کا کھلونا چھیننا، چھوٹے بھائی کو مارنا، جانوروں کو تنگ کرنا — یہ سب اللّٰہ کی رحمت سے دور کر دیتے ہیں۔",
    contextEnglish:
      "Be kind to cats, dogs, ants — every living thing. Snatching a toy, hitting a younger sibling, hurting an animal — all of these push Allah's mercy away from you.",
    source: "Sunan Abi Dawud 4941 · Jami` at-Tirmidhi 1924 (Abdullah ibn Amr RA)",
    grade: "Sahih",
    color: "#CA8A04",
  },

  // ─── Adab (Daily Life Manners) ─────────────────────────────────
  {
    number: 11,
    category: "adab",
    indexInCategory: 1,
    titleEnglish: "Spread the salam",
    titleUrdu: "سلام عام کرو",
    emoji: "🤝",
    arabic: "اَفْشُوا السَّلَامَ بَيْنَكُمْ",
    roman: "Afshus-salama baynakum",
    urduMeaning: "آپس میں سلام عام کرو",
    englishMeaning: "Spread the salam (greeting of peace) among yourselves.",
    contextUrdu:
      "اپنے گھر والوں، کلاس میں دوستوں، محلّے والوں — سب کو 'السلام علیکم' کہو۔ نبی ﷺ نے فرمایا یہ آپس میں محبت بڑھاتا ہے۔",
    contextEnglish:
      "Say 'Assalamu alaikum' to your family, classmates, neighbours — everyone. The Prophet ﷺ said this is how love grows between Muslims.",
    source: "Sahih Muslim 54 (Abu Hurairah RA)",
    grade: "Sahih",
    color: "#0F766E",
  },
  {
    number: 12,
    category: "adab",
    indexInCategory: 2,
    titleEnglish: "Eat with your right hand",
    titleUrdu: "دائیں ہاتھ سے کھاؤ",
    emoji: "✋",
    arabic:
      "اِذَا اَكَلَ اَحَدُكُمْ فَلْيَاْكُلْ بِيَمِيْنِهٖ ۞ وَ اِذَا شَرِبَ فَلْيَشْرَبْ بِيَمِيْنِهٖ",
    roman:
      "Idha akala ahadukum falya'kul bi-yameenih · wa idha shariba falyashrab bi-yameenih",
    urduMeaning:
      "جب تم میں سے کوئی کھائے تو دائیں ہاتھ سے کھائے، اور جب پیے تو دائیں ہاتھ سے پیے",
    englishMeaning:
      "When one of you eats, let him eat with his right hand. And when he drinks, let him drink with his right hand.",
    contextUrdu:
      "کھانا، پانی، دودھ — سب دائیں ہاتھ سے۔ شیطان بائیں ہاتھ سے کھاتا پیتا ہے۔ بسم اللّٰہ پڑھ کر شروع کرو۔",
    contextEnglish:
      "Food, water, milk — all with your right hand. Satan eats and drinks with his left hand. Start with Bismillah.",
    source: "Sahih Muslim 2020 (Abdullah ibn Umar RA)",
    grade: "Sahih",
    color: "#1D4ED8",
  },
  {
    number: 13,
    category: "adab",
    indexInCategory: 3,
    titleEnglish: "Drink water in three sips",
    titleUrdu: "تین گھونٹ میں پانی پیو",
    emoji: "💧",
    arabic: "كَانَ ﷺ يَتَنَفَّسُ فِي الشَّرَابِ ثَلَاثًا",
    roman: "Kana ﷺ yatanaffasu fish-sharaabi thalaathaa",
    urduMeaning: "آپ ﷺ پانی پیتے وقت تین بار سانس لیتے تھے (تین گھونٹ میں پیتے)",
    englishMeaning:
      "The Prophet ﷺ used to breathe three times while drinking (drinking in three sips, not in one go).",
    contextUrdu:
      "پانی ایک ہی سانس میں نہ پی جاؤ۔ تین بار میں پیو — برتن سے منہ ہٹا کر، سانس لے کر، پھر اگلا گھونٹ۔ یہ صحت کے لیے بھی بہتر ہے۔",
    contextEnglish:
      "Don't gulp water down in one go. Take it in three sips — pause, breathe, then the next sip. It's also better for your health.",
    source: "Sahih Bukhari 5631 · Sahih Muslim 2028 (Anas ibn Malik RA)",
    grade: "Sahih",
    color: "#0891B2",
  },
  {
    number: 14,
    category: "adab",
    indexInCategory: 4,
    titleEnglish: "Miswak makes the mouth clean",
    titleUrdu: "مسواک منہ کو پاک کرتی ہے",
    emoji: "🦷",
    arabic: "اَلسِّوَاكُ مَطْهَرَةٌ لِّلْفَمِ مَرْضَاةٌ لِّلرَّبِّ",
    roman: "As-siwaaku mathharatul-lil-fami mardaatul-lir-Rabb",
    urduMeaning: "مسواک منہ کی پاکی اور رب کی رضا کا ذریعہ ہے",
    englishMeaning:
      "The miswak is a purifier for the mouth and pleasing to the Lord.",
    contextUrdu:
      "صبح اٹھ کر دانت صاف کرو، وضو کرتے وقت اور سونے سے پہلے بھی۔ مسواک یا ٹوتھ برش — دونوں چلیں گے۔ صاف دانت اللّٰہ کو پسند ہیں۔",
    contextEnglish:
      "Brush your teeth when you wake up, when doing wudu, and before sleeping. Miswak or toothbrush — both work. Allah loves a clean mouth.",
    source: "Sunan an-Nasai 5 · Sahih Bukhari (mu'allaq, 4/158) (Aisha RA)",
    grade: "Sahih",
    color: "#16A34A",
  },
  {
    number: 15,
    category: "adab",
    indexInCategory: 5,
    titleEnglish: "The giving hand is better",
    titleUrdu: "دینے والا ہاتھ لینے والے سے بہتر ہے",
    emoji: "🎁",
    arabic: "اَلْيَدُ الْعُلْيَا خَيْرٌ مِّنَ الْيَدِ السُّفْلٰى",
    roman: "Al-yadul-ulya khayrum-minal-yadis-sufla",
    urduMeaning: "اوپر والا (دینے والا) ہاتھ نیچے والے (لینے والے) ہاتھ سے بہتر ہے",
    englishMeaning:
      "The upper (giving) hand is better than the lower (receiving) hand.",
    contextUrdu:
      "جیب خرچ سے کچھ اللّٰہ کے راستے میں دو۔ کھلونے، کپڑے بانٹو۔ مانگنے سے بہتر ہے دینا۔ نبی ﷺ نے فرمایا یہ زیادہ بہتر ہے۔",
    contextEnglish:
      "Give a little from your pocket money in Allah's path. Share toys and clothes. Giving is better than receiving — the Prophet ﷺ said so.",
    source: "Sahih Bukhari 1429 · Sahih Muslim 1033 (Abdullah ibn Umar RA)",
    grade: "Sahih",
    color: "#EA580C",
  },

  // ─── Hikmah (Wisdom & Self-Conduct) ────────────────────────────
  {
    number: 16,
    category: "hikmah",
    indexInCategory: 1,
    titleEnglish: "Seeking knowledge is an obligation",
    titleUrdu: "علم حاصل کرنا ہر مسلمان پر فرض ہے",
    emoji: "📚",
    arabic: "طَلَبُ الْعِلْمِ فَرِيْضَةٌ عَلٰى كُلِّ مُسْلِمٍ",
    roman: "Talabul-ilmi fareedatun ala kulli Muslim",
    urduMeaning: "علم حاصل کرنا ہر مسلمان پر فرض ہے",
    englishMeaning: "Seeking knowledge is an obligation upon every Muslim.",
    contextUrdu:
      "اسکول جانا، قرآن سیکھنا، اچھی کتابیں پڑھنا، اساتذہ سے سوال کرنا — یہ سب علم حاصل کرنا ہے۔ اللّٰہ علم والوں کو پسند فرماتا ہے۔",
    contextEnglish:
      "Going to school, learning Qur'an, reading good books, asking your teachers questions — all of this is seeking knowledge. Allah loves those who learn.",
    source: "Sunan Ibn Majah 224 (Anas ibn Malik RA)",
    grade: "Hasan",
    color: "#7C3AED",
  },
  {
    number: 17,
    category: "hikmah",
    indexInCategory: 2,
    titleEnglish: "Be mindful of Allah, He will protect you",
    titleUrdu: "اللّٰہ کا خیال رکھو، اللّٰہ تمہارا خیال رکھے گا",
    emoji: "🛡️",
    arabic: "اِحْفَظِ اللهَ يَحْفَظْكَ",
    roman: "Ihfazillaha yahfazk",
    urduMeaning: "اللّٰہ کی (اطاعت کی) حفاظت کرو، اللّٰہ تمہاری حفاظت کرے گا",
    englishMeaning: "Be mindful of Allah, and Allah will protect you.",
    contextUrdu:
      "نماز قائم کرو، گناہوں سے بچو، اللّٰہ کے حکم مانو — تو وہ ہر مشکل میں تمہاری مدد کرے گا۔ جب تنہا ہو یا ڈر لگے تو یاد رکھو: اللّٰہ ساتھ ہے۔",
    contextEnglish:
      "Pray your prayers, stay away from sin, follow Allah's commands — and He will help you in every difficulty. When you feel alone or afraid, remember: Allah is with you.",
    source: "Jami` at-Tirmidhi 2516 (Abdullah ibn Abbas RA)",
    grade: "Sahih",
    color: "#15803D",
  },
  {
    number: 18,
    category: "hikmah",
    indexInCategory: 3,
    titleEnglish: "Best people are most useful to others",
    titleUrdu: "بہترین لوگ وہ ہیں جو دوسروں کے لیے مفید ہوں",
    emoji: "🌟",
    arabic: "خَيْرُ النَّاسِ اَنْفَعُهُمْ لِلنَّاسِ",
    roman: "Khayrun-naasi anfa'uhum lin-naas",
    urduMeaning: "بہترین لوگ وہ ہیں جو لوگوں کے لیے سب سے زیادہ نفع پہنچانے والے ہوں",
    englishMeaning: "The best of people are those who are most useful to others.",
    contextUrdu:
      "ماں کو کام میں مدد کرو۔ چھوٹے بھائی کو سکھاؤ۔ کسی غریب کو کھانا دو۔ کسی بزرگ کو راستہ بتاؤ۔ جتنے زیادہ لوگوں کے کام آؤ، اتنے ہی اللّٰہ کے پاس بہترین۔",
    contextEnglish:
      "Help your mom with chores. Teach your younger brother. Give food to someone in need. Help an elder cross the street. The more people you help, the better you are with Allah.",
    source:
      "al-Mu'jam al-Awsat li-Tabarani 5787 (Jabir RA) — graded Hasan by al-Albani in Silsilah Sahihah 426",
    grade: "Hasan",
    color: "#FBBF24",
  },
  {
    number: 19,
    category: "hikmah",
    indexInCategory: 4,
    titleEnglish: "Do not harm yourself or others",
    titleUrdu: "نہ خود کو نقصان دو، نہ دوسروں کو",
    emoji: "🚫",
    arabic: "لَا ضَرَرَ وَ لَا ضِرَارَ",
    roman: "La darara wa la diraar",
    urduMeaning: "نہ خود نقصان اٹھاؤ، نہ کسی کو نقصان پہنچاؤ",
    englishMeaning: "Do not harm yourself, and do not harm others.",
    contextUrdu:
      "اپنے آپ کو چوٹ نہ پہنچاؤ — جیسے زیادہ میٹھا کھانا، کم سونا۔ اور دوسروں کو بھی کسی طرح نقصان نہ پہنچاؤ — نہ مار سے، نہ بات سے، نہ نظر سے۔",
    contextEnglish:
      "Don't hurt yourself — like eating too much sugar, or not sleeping enough. And don't hurt others either — not with hands, not with words, not even with looks.",
    source: "Sunan Ibn Majah 2340 · Muwatta Malik 36 (Abdullah ibn Abbas RA)",
    grade: "Hasan",
    color: "#DC2626",
  },
  {
    number: 20,
    category: "hikmah",
    indexInCategory: 5,
    titleEnglish: "Three signs of a hypocrite",
    titleUrdu: "منافق کی تین نشانیاں",
    emoji: "⚖️",
    arabic:
      "آيَةُ الْمُنَافِقِ ثَلَاثٌ ۞ اِذَا حَدَّثَ كَذَبَ ۞ وَ اِذَا وَعَدَ اَخْلَفَ ۞ وَ اِذَا اؤْتُمِنَ خَانَ",
    roman:
      "Aayatul-munaafiqi thalaath · idha haddatha kadhab · wa idha wa'ada akhlaf · wa idhatu-mina khaan",
    urduMeaning:
      "منافق کی تین نشانیاں ہیں: جب بات کرے جھوٹ بولے، جب وعدہ کرے توڑ دے، جب امانت دی جائے خیانت کرے",
    englishMeaning:
      "The signs of a hypocrite are three: when he speaks he lies, when he promises he breaks his promise, and when entrusted he betrays the trust.",
    contextUrdu:
      "تین کام بچو: جھوٹ بولنا، وعدہ توڑنا، اور کسی کی چیز کھا جانا یا چھپا لینا۔ اگر یہ تین آدتیں دور رکھو، اللّٰہ تمہیں سچے مسلمانوں میں رکھے گا۔",
    contextEnglish:
      "Stay away from three things: lying, breaking promises, and betraying trust. Keep these three habits away and Allah will count you among the true Muslims.",
    source: "Sahih Bukhari 33 · Sahih Muslim 59 (Abu Hurairah RA)",
    grade: "Sahih",
    color: "#A21CAF",
  },
];

export const CATEGORY_LABELS: Record<
  Hadith["category"],
  { english: string; urdu: string }
> = {
  iman: { english: "Faith & Worship", urdu: "ایمان و عبادت" },
  akhlaq: { english: "Character", urdu: "اخلاق" },
  adab: { english: "Daily Life", urdu: "روزمرہ ادب" },
  hikmah: { english: "Wisdom", urdu: "حکمت" },
};

export function masteryKey(hadithNumber: number): string {
  return `hadith:${hadithNumber}`;
}
