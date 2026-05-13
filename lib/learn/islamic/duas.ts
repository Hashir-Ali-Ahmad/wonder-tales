/**
 * Daily duas — the 12 most-used in a Pakistani Muslim household.
 *
 * These are the duas every kid is taught at home before school: each
 * is paired with a specific everyday moment (eating, sleeping,
 * waking, going out) so the kid associates the action with the
 * remembrance.
 *
 * Each entry carries:
 *   - Arabic (with full tashkeel)
 *   - Roman pronunciation
 *   - Urdu translation
 *   - English translation
 *   - Emoji that visually anchors the "when to say it" moment
 *
 * **Content review pending** — these are standard duas from the
 * Pakistani Islamiat curriculum but should be reviewed by a
 * qualified educator before final ship (§15 risk note).
 */

export interface Dua {
  /** Stable id. */
  id: string;
  /** Short English title — "Before eating". */
  title: string;
  /** Urdu title — "کھانے سے پہلے". */
  titleUrdu: string;
  /** Emoji that visualises the moment. */
  emoji: string;
  /** Arabic text with diacritics. */
  arabic: string;
  /** Romanised pronunciation. */
  roman: string;
  /** Urdu translation. */
  urduMeaning: string;
  /** English translation. */
  englishMeaning: string;
  /** Color theme. */
  color: string;
}

export const DUAS: Dua[] = [
  {
    id: "before-eating",
    title: "Before Eating",
    titleUrdu: "کھانے سے پہلے",
    emoji: "🍽️",
    arabic: "بِسْمِ اللّٰهِ وَعَلٰى بَرَكَةِ اللّٰهِ",
    roman: "Bismillahi wa ala barakatillah",
    urduMeaning: "اللّٰہ کے نام سے، اللّٰہ کی برکت کے ساتھ",
    englishMeaning: "In the name of Allah and with the blessings of Allah",
    color: "#16A34A",
  },
  {
    id: "after-eating",
    title: "After Eating",
    titleUrdu: "کھانے کے بعد",
    emoji: "🤲",
    arabic: "اَلْحَمْدُ لِلّٰهِ الَّذِيْٓ اَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِيْنَ",
    roman: "Alhamdulillahil ladhi at'amana wa saqana wa ja'alana muslimeen",
    urduMeaning: "تمام تعریفیں اللّٰہ کے لیے جس نے ہمیں کھلایا، پلایا اور مسلمان بنایا",
    englishMeaning: "All praise to Allah Who fed us, gave us drink, and made us Muslims",
    color: "#0F766E",
  },
  {
    id: "before-sleeping",
    title: "Before Sleeping",
    titleUrdu: "سونے سے پہلے",
    emoji: "🌙",
    arabic: "بِاسْمِكَ اللّٰهُمَّ اَمُوْتُ وَاَحْيَا",
    roman: "Bismika Allahumma amootu wa ahya",
    urduMeaning: "اے اللّٰہ! تیرے نام کے ساتھ میں مرتا اور جیتا ہوں",
    englishMeaning: "O Allah, in Your name I die and I live",
    color: "#1D4ED8",
  },
  {
    id: "after-waking",
    title: "After Waking",
    titleUrdu: "جاگنے کے بعد",
    emoji: "☀️",
    arabic: "اَلْحَمْدُ لِلّٰهِ الَّذِيْٓ اَحْيَانَا بَعْدَ مَآ اَمَاتَنَا وَاِلَيْهِ النُّشُوْرُ",
    roman: "Alhamdulillahil ladhi ahyana ba'da ma amatana wa ilayhin nushoor",
    urduMeaning: "تمام تعریفیں اللّٰہ کے لیے جس نے ہمیں مارنے کے بعد زندہ کیا اور اسی کی طرف لوٹنا ہے",
    englishMeaning: "All praise to Allah Who gave us life after death, and to Him is the return",
    color: "#CA8A04",
  },
  {
    id: "going-out",
    title: "Going Out",
    titleUrdu: "گھر سے نکلتے وقت",
    emoji: "🚪",
    arabic: "بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ لَا حَوْلَ وَلَا قُوَّةَ اِلَّا بِاللّٰهِ",
    roman: "Bismillahi tawakkaltu alallahi la hawla wa la quwwata illa billah",
    urduMeaning: "اللّٰہ کے نام سے، میں نے اللّٰہ پر بھروسہ کیا، اللّٰہ کی توفیق کے بغیر کوئی طاقت نہیں",
    englishMeaning: "In Allah's name, I trust in Allah; there is no power except with Allah",
    color: "#0284C7",
  },
  {
    id: "entering-home",
    title: "Entering Home",
    titleUrdu: "گھر میں داخل ہوتے وقت",
    emoji: "🏠",
    arabic: "بِسْمِ اللّٰهِ وَلَجْنَا وَبِسْمِ اللّٰهِ خَرَجْنَا وَعَلٰى رَبِّنَا تَوَكَّلْنَا",
    roman: "Bismillahi walajna wa bismillahi kharajna wa ala rabbina tawakkalna",
    urduMeaning: "اللّٰہ کے نام سے ہم داخل ہوئے، اللّٰہ کے نام سے ہم نکلے، اور اپنے رب پر بھروسہ کیا",
    englishMeaning: "In Allah's name we enter, in Allah's name we leave, and upon our Lord we rely",
    color: "#7C3AED",
  },
  {
    id: "before-studying",
    title: "Before Studying",
    titleUrdu: "پڑھائی سے پہلے",
    emoji: "📚",
    arabic: "رَبِّ زِدْنِيْ عِلْمًا",
    roman: "Rabbi zidni ilma",
    urduMeaning: "اے میرے رب! میرے علم میں اضافہ فرما",
    englishMeaning: "O my Lord, increase me in knowledge",
    color: "#E11D48",
  },
  {
    id: "for-parents",
    title: "For Parents",
    titleUrdu: "والدین کے لیے",
    emoji: "👨‍👩‍👧",
    arabic: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيٰنِيْ صَغِيْرًا",
    roman: "Rabbir hamhuma kama rabbayani sagheera",
    urduMeaning: "اے میرے رب! ان دونوں پر رحم فرما جیسے انہوں نے بچپن میں مجھے پالا",
    englishMeaning: "My Lord, have mercy on them as they raised me when I was small",
    color: "#DB2777",
  },
  {
    id: "before-travel",
    title: "Before Travel",
    titleUrdu: "سفر سے پہلے",
    emoji: "✈️",
    arabic: "سُبْحٰنَ الَّذِيْ سَخَّرَ لَنَا هٰذَا وَمَا كُنَّا لَهٗ مُقْرِنِيْنَ وَاِنَّآ اِلٰى رَبِّنَا لَمُنْقَلِبُوْنَ",
    roman: "Subhanal ladhi sakhkhara lana hadha wa ma kunna lahu muqrineen wa inna ila rabbina lamunqaliboon",
    urduMeaning: "پاک ہے وہ جس نے یہ سواری ہمارے لیے مسخر کی، ہم اسے قابو میں نہیں کر سکتے تھے، اور بے شک ہم اپنے رب کی طرف لوٹنے والے ہیں",
    englishMeaning: "Glory be to Him Who has subjected this to us, and we could never have achieved it ourselves. To our Lord we will return",
    color: "#0EA5E9",
  },
  {
    id: "drinking-water",
    title: "After Drinking",
    titleUrdu: "پانی پینے کے بعد",
    emoji: "💧",
    arabic: "اَلْحَمْدُ لِلّٰهِ الَّذِيْ سَقَانَا عَذْبًا فُرَاتًا بِرَحْمَتِهٖ",
    roman: "Alhamdulillahil ladhi saqana adhban furatan bi rahmatih",
    urduMeaning: "تمام تعریفیں اللّٰہ کے لیے جس نے ہمیں اپنی رحمت سے میٹھا اور شیریں پانی پلایا",
    englishMeaning: "All praise to Allah Who gave us sweet, refreshing water by His mercy",
    color: "#0891B2",
  },
  {
    id: "sneezing",
    title: "When Sneezing",
    titleUrdu: "چھینک کے وقت",
    emoji: "🤧",
    arabic: "اَلْحَمْدُ لِلّٰهِ",
    roman: "Alhamdulillah",
    urduMeaning: "تمام تعریفیں اللّٰہ کے لیے",
    englishMeaning: "All praise belongs to Allah",
    color: "#A16207",
  },
  {
    id: "for-good",
    title: "For Goodness",
    titleUrdu: "اچھائی کی دعا",
    emoji: "✨",
    arabic: "رَبَّنَآ اٰتِنَا فِى الدُّنْيَا حَسَنَةً وَّفِى الْاٰخِرَةِ حَسَنَةً وَّقِنَا عَذَابَ النَّارِ",
    roman: "Rabbana atina fid dunya hasanatan wa fil akhirati hasanatan wa qina adhaban nar",
    urduMeaning: "اے ہمارے رب! ہمیں دنیا میں بھی بھلائی دے اور آخرت میں بھی بھلائی دے، اور ہمیں جہنم کے عذاب سے بچا",
    englishMeaning: "Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire",
    color: "#9333EA",
  },
];

export function getDua(id: string): Dua | undefined {
  return DUAS.find((d) => d.id === id);
}
