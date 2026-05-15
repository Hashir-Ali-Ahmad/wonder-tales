/**
 * Heroes of Pakistan — Quaid-e-Azam, Allama Iqbal, and the "Bachay
 * ki Dua" (the prayer Iqbal wrote for children that every Pakistani
 * kid memorises in primary school).
 *
 * Sources: standard Pakistan Studies textbook biographies + the
 * official Bachay ki Dua text from Iqbal's *Bang-e-Dara* (1924).
 */

export interface HeroCard {
  /** Position 1..3 in the deck. */
  number: number;
  /** Card kind — "hero" (a person's bio) or "dua" (Iqbal's poem). */
  kind: "hero" | "dua";
  /** Name / title in English. */
  nameEnglish: string;
  /** Name / title in Urdu. */
  nameUrdu: string;
  /** Honorific or role line in English. */
  roleEnglish: string;
  /** Same in Urdu. */
  roleUrdu: string;
  /** Big visual emoji. */
  emoji: string;
  /** Birth-death dates if a person. */
  lifespan?: string;
  /** Detailed kid-friendly biography in Urdu. */
  detailUrdu: string;
  /** Same in English. */
  detailEnglish: string;
  /** A famous quote / line by this hero (or in the poem). Urdu/Arabic. */
  quoteUrdu?: string;
  /** Roman + English translation of the quote. */
  quoteEnglish?: string;
  /** Authentic source citation. */
  source: string;
  /** Theme colour. */
  color: string;
  /** For the dua card: the full Urdu text of Bachay ki Dua. */
  duaText?: string;
}

export const HERO_CARDS: HeroCard[] = [
  {
    number: 1,
    kind: "hero",
    nameEnglish: "Quaid-e-Azam Muhammad Ali Jinnah",
    nameUrdu: "قائدِ اعظم محمد علی جناح",
    roleEnglish: "Founder of Pakistan",
    roleUrdu: "بانیِ پاکستان",
    emoji: "🎩",
    lifespan: "25 December 1876 — 11 September 1948",
    detailUrdu:
      "قائدِ اعظم محمد علی جناح پاکستان کے بانی ہیں۔ وہ 25 دسمبر 1876 کو کراچی میں پیدا ہوئے۔ پہلے وکیل تھے، پھر مسلمانوں کے رہنما بنے۔ انہوں نے کئی سال محنت کر کے ہندوستان کے مسلمانوں کے لیے ایک الگ ملک — پاکستان — بنوایا۔ 14 اگست 1947 کو پاکستان وجود میں آیا، اور قائدِ اعظم اس کے پہلے گورنر جنرل بنے۔ ان کا لقب 'قائدِ اعظم' کا مطلب ہے 'سب سے بڑا رہنما'۔",
    detailEnglish:
      "Quaid-e-Azam Muhammad Ali Jinnah is the founder of Pakistan. Born on 25 December 1876 in Karachi, he first became a lawyer and then a leader of India's Muslims. After years of struggle, he won a separate country — Pakistan — for the Muslims of India. Pakistan was born on 14 August 1947, and Quaid-e-Azam became its first Governor-General. His title 'Quaid-e-Azam' means 'The Greatest Leader'.",
    quoteUrdu: "اتحاد، ایمان، تنظیم",
    quoteEnglish: "Unity, Faith, Discipline — his three guiding principles for Pakistan",
    source: "Pakistan Studies Class 1-3 syllabus · Mazar-e-Quaid, Karachi",
    color: "#0F766E",
  },
  {
    number: 2,
    kind: "hero",
    nameEnglish: "Allama Muhammad Iqbal",
    nameUrdu: "علامہ محمد اقبال",
    roleEnglish: "National Poet · Dreamer of Pakistan",
    roleUrdu: "قومی شاعر · مفکرِ پاکستان",
    emoji: "📜",
    lifespan: "9 November 1877 — 21 April 1938",
    detailUrdu:
      "علامہ محمد اقبال پاکستان کے قومی شاعر اور 'مفکرِ پاکستان' ہیں — یعنی پاکستان کا خواب سب سے پہلے انہوں نے دیکھا۔ وہ 9 نومبر 1877 کو سیالکوٹ میں پیدا ہوئے۔ انہوں نے 1930 میں الٰہ آباد میں اپنا مشہور خطبہ دیا جس میں مسلمانوں کے لیے الگ ملک کا تصور پیش کیا۔ ان کی شاعری اردو اور فارسی میں ہے، اور اس نے لاکھوں مسلمانوں کے دلوں میں نئی روح پھونکی۔",
    detailEnglish:
      "Allama Muhammad Iqbal is Pakistan's national poet and 'Mufakkir-e-Pakistan' — meaning he was the first to dream of Pakistan. Born on 9 November 1877 in Sialkot, he gave his famous Allahabad Address in 1930, proposing a separate Muslim country. His poetry is in Urdu and Persian, and it inspired millions of Muslims with a renewed spirit. He didn't live to see Pakistan — he passed away in 1938, 9 years before independence.",
    quoteUrdu: "خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے ۞ خدا بندے سے خود پوچھے، بتا تیری رضا کیا ہے",
    quoteEnglish:
      "Raise your selfhood so high that, before every destiny, God Himself asks His servant: tell Me, what is your will?",
    source: "Pakistan Studies Class 1-3 syllabus · Mazar-e-Iqbal, Lahore",
    color: "#1E40AF",
  },
  {
    number: 3,
    kind: "dua",
    nameEnglish: "Bachay ki Dua",
    nameUrdu: "بچے کی دعا",
    roleEnglish: "A Child's Prayer — by Allama Iqbal",
    roleUrdu: "علامہ اقبال کی لکھی ہوئی نظم",
    emoji: "🤲",
    detailUrdu:
      "علامہ اقبال نے بچوں کے لیے یہ خوبصورت دعا 'بانگِ درا' میں 1924 میں لکھی۔ آج بھی ہر پاکستانی بچہ اسکول میں یہ دعا یاد کرتا ہے۔ یہ اللّٰہ سے روشنی، علم، اور نیکی کی دعا ہے۔",
    detailEnglish:
      "Allama Iqbal wrote this beautiful prayer for children in *Bang-e-Dara* (1924). Every Pakistani schoolchild memorises it today. It is a prayer to Allah for light, knowledge, and goodness.",
    duaText:
      "لب پہ آتی ہے دعا بن کے تمنا میری ۞ زندگی شمع کی صورت ہو خدایا میری\n\nدور دنیا کا میرے دم سے اندھیرا ہو جائے ۞ ہر جگہ میرے چمکنے سے اجالا ہو جائے\n\nہو میرے دم سے یونہی میرے وطن کی زینت ۞ جس طرح پھول سے ہوتی ہے چمن کی زینت\n\nزندگی ہو میری پروانے کی صورت یا رب ۞ علم کی شمع سے ہو مجھ کو محبت یا رب\n\nہو میرا کام غریبوں کی حمایت کرنا ۞ درد مندوں سے ضعیفوں سے محبت کرنا\n\nمیرے اللّٰہ! برائی سے بچانا مجھ کو ۞ نیک جو راہ ہو اس راہ پہ چلانا مجھ کو",
    quoteUrdu: "لب پہ آتی ہے دعا بن کے تمنا میری",
    quoteEnglish: "My longing comes to my lips as a prayer",
    source: "Allama Iqbal · *Bang-e-Dara* (1924) — Pakistani primary school standard",
    color: "#7C3AED",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_hero:${cardNumber}`;
}
