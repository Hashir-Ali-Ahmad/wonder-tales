/**
 * Pakistani Currency — the Rupee, notes, coins, and how money works.
 *
 * Source: State Bank of Pakistan official Banknote Series (currently
 * circulating notes Rs 10, 20, 50, 100, 500, 1000, 5000, plus coins
 * Rs 1, 2, 5, 10). Note designs and reverse-side landmarks verified
 * against State Bank of Pakistan museum catalogue.
 */

export interface CurrencyCard {
  /** Position 1..7. */
  number: number;
  /** English title. */
  titleEnglish: string;
  /** Urdu title. */
  titleUrdu: string;
  /** Big visual emoji. */
  emoji: string;
  /** Denomination label (e.g. "Rs 10" or "Coins" or "Money basics"). */
  denomLabel: string;
  /** Short summary in English. */
  summaryEnglish: string;
  /** Short summary in Urdu. */
  summaryUrdu: string;
  /** Detailed kid-friendly content in English. */
  detailEnglish: string;
  /** Same in Urdu. */
  detailUrdu: string;
  /** "Did you know" fun fact in English. */
  funFactEnglish: string;
  /** Same in Urdu. */
  funFactUrdu: string;
  /** Note colour (matches actual SBP-issued colour where applicable). */
  color: string;
  /** What's on the back of the note (the landmark). */
  reverseEnglish?: string;
  reverseUrdu?: string;
}

export const CURRENCY_CARDS: CurrencyCard[] = [
  {
    number: 1,
    titleEnglish: "Pakistani Rupee",
    titleUrdu: "پاکستانی روپیہ",
    emoji: "💵",
    denomLabel: "PKR · Rs · ₨",
    summaryEnglish: "Pakistan's official currency — issued by the State Bank",
    summaryUrdu: "پاکستان کی سرکاری کرنسی — اسٹیٹ بینک جاری کرتا ہے",
    detailEnglish:
      "The Pakistani Rupee (PKR) is the money we use in Pakistan to buy things. Its symbol is 'Rs' (or '₨'). All Pakistani money — notes and coins — is made by the State Bank of Pakistan (the country's main bank, in Karachi). Every banknote has Quaid-e-Azam Muhammad Ali Jinnah's picture on the front — because he founded our country.",
    detailUrdu:
      "پاکستانی روپیہ (PKR) وہ پیسہ ہے جو ہم پاکستان میں چیزیں خریدنے کے لیے استعمال کرتے ہیں۔ اس کا نشان 'روپے' یا '₨' ہے۔ پاکستان کی تمام رقم — نوٹ اور سکّے — اسٹیٹ بینک آف پاکستان بناتا ہے (ملک کا مرکزی بینک، کراچی میں)۔ ہر بینک نوٹ کے سامنے قائدِ اعظم محمد علی جناح کی تصویر ہوتی ہے — کیونکہ انہوں نے ہمارا ملک بنایا۔",
    funFactEnglish:
      "Each rupee has 100 paisas — but paisas are so small that you can't really buy anything with them anymore. The smallest coin you'll see today is Rs 1.",
    funFactUrdu:
      "ہر روپے میں 100 پیسے ہوتے ہیں — لیکن پیسے اتنے چھوٹے ہیں کہ اب ان سے کچھ نہیں خریدا جا سکتا۔ آج تم جو سب سے چھوٹا سکّہ دیکھو گے وہ 1 روپے کا ہے۔",
    color: "#0F766E",
  },
  {
    number: 2,
    titleEnglish: "Coins",
    titleUrdu: "سکّے",
    emoji: "🪙",
    denomLabel: "Rs 1 · 2 · 5 · 10",
    summaryEnglish: "Round metal money — used for small amounts",
    summaryUrdu: "گول دھاتی پیسے — چھوٹی رقم کے لیے",
    detailEnglish:
      "Pakistan has 4 coins in everyday use: Rs 1, Rs 2, Rs 5, and Rs 10. They're made of metal and feel heavy when you hold them. The newer Rs 10 coin has a crescent and star (like our flag!). Coins are used for small amounts — when you buy a candy at the shop, the shopkeeper might give you coins as change.",
    detailUrdu:
      "پاکستان میں روزمرہ استعمال کے 4 سکّے ہیں: 1 روپے، 2 روپے، 5 روپے، اور 10 روپے۔ یہ دھات سے بنے ہوتے ہیں اور بھاری لگتے ہیں۔ نیا 10 روپے کا سکّہ چاند اور ستارہ والا ہے (ہمارے پرچم کی طرح!)۔ سکّے چھوٹی رقم کے لیے استعمال ہوتے ہیں — جب تم دکان سے کوئی ٹافی خریدتے ہو، تو دکاندار تمہیں واپس سکّے دے سکتا ہے۔",
    funFactEnglish:
      "If you save 1 rupee every day for a year, you'll have Rs 365 — enough to buy a small toy! Saving even a little adds up.",
    funFactUrdu:
      "اگر تم ایک سال تک روز ایک روپیہ بچاؤ، تو تمہارے پاس 365 روپے ہو جائیں گے — ایک چھوٹا کھلونا خریدنے کے لیے کافی! تھوڑا تھوڑا بچانا بھی بڑا بن جاتا ہے۔",
    color: "#A16207",
  },
  {
    number: 3,
    titleEnglish: "Small Notes",
    titleUrdu: "چھوٹے نوٹ",
    emoji: "📗",
    denomLabel: "Rs 10 · 20 · 50",
    summaryEnglish: "Everyday small notes — green, orange, purple",
    summaryUrdu: "روزمرہ کے چھوٹے نوٹ — سبز، نارنجی، جامنی",
    detailEnglish:
      "Pakistan's small banknotes are: Rs 10 (green — Bab-e-Khyber on back), Rs 20 (orange-pink — Mohenjo-Daro ruins of Sindh on back, 5000-year-old civilisation!), and Rs 50 (purple — K-2 mountain on back, the world's 2nd-tallest mountain at 8,611 m). These are the notes you'll see most often when shopping with your parents at small shops.",
    detailUrdu:
      "پاکستان کے چھوٹے نوٹ یہ ہیں: 10 روپے (سبز — پشت پر بابِ خیبر)، 20 روپے (نارنجی-گلابی — پشت پر سندھ کا موہنجو داڑو، 5000 سال پرانی تہذیب!)، اور 50 روپے (جامنی — پشت پر K-2 پہاڑ، دنیا کا دوسرا سب سے بلند پہاڑ 8,611 میٹر)۔ یہ وہ نوٹ ہیں جو تمہیں اپنے والدین کے ساتھ چھوٹی دکانوں پر خریداری کرتے وقت سب سے زیادہ نظر آئیں گے۔",
    funFactEnglish:
      "The Rs 20 note shows Mohenjo-Daro in Sindh — one of the world's oldest cities (5000 years old!). The civilisation that lived there had toilets, baths, and water pipes — even before most of the world did!",
    funFactUrdu:
      "20 روپے کے نوٹ پر سندھ کا موہنجو داڑو ہے — دنیا کے قدیم ترین شہروں میں سے ایک (5000 سال پرانا!)۔ وہاں رہنے والی تہذیب کے پاس ٹوائلٹ، حمام، اور پانی کی پائپیں تھیں — دنیا کے زیادہ تر حصوں سے بھی پہلے!",
    color: "#15803D",
  },
  {
    number: 4,
    titleEnglish: "Big Notes",
    titleUrdu: "بڑے نوٹ",
    emoji: "📘",
    denomLabel: "Rs 100 · 500 · 1000",
    summaryEnglish: "Bigger notes — red, deep-green, dark-blue",
    summaryUrdu: "بڑے نوٹ — سرخ، گہرا سبز، گہرا نیلا",
    detailEnglish:
      "The bigger Pakistani notes are: Rs 100 (red — Ziarat Residency of Balochistan on back, where Quaid-e-Azam stayed when sick), Rs 500 (deep green — Badshahi Mosque of Lahore on back, the famous Mughal mosque), and Rs 1000 (dark blue — Islamia College Peshawar on back, the famous old college where Quaid-e-Azam gave speeches). Adults usually carry these to buy groceries or pay for petrol.",
    detailUrdu:
      "پاکستان کے بڑے نوٹ یہ ہیں: 100 روپے (سرخ — پشت پر بلوچستان کی زیارت ریزیڈنسی، جہاں قائدِ اعظم بیماری میں قیام پذیر تھے)، 500 روپے (گہرا سبز — پشت پر لاہور کی بادشاہی مسجد، مشہور مغل مسجد)، اور 1000 روپے (گہرا نیلا — پشت پر اسلامیہ کالج پشاور، وہ مشہور پرانا کالج جہاں قائدِ اعظم نے تقریریں کیں)۔ بڑے عام طور پر یہ نوٹ گروسری خریدنے یا پیٹرول کے لیے ساتھ رکھتے ہیں۔",
    funFactEnglish:
      "The Rs 100 note's Ziarat Residency burned down in 2013 in an attack but the government rebuilt it exactly the same — because Quaid-e-Azam stayed there for 2 months before he passed away in 1948.",
    funFactUrdu:
      "100 روپے کے نوٹ والی زیارت ریزیڈنسی 2013 میں ایک حملے میں جل گئی لیکن حکومت نے اسے بالکل ویسا ہی دوبارہ بنایا — کیونکہ قائدِ اعظم 1948 میں وفات سے پہلے وہاں 2 ماہ رہے تھے۔",
    color: "#DC2626",
  },
  {
    number: 5,
    titleEnglish: "Biggest Note",
    titleUrdu: "سب سے بڑا نوٹ",
    emoji: "💎",
    denomLabel: "Rs 5000",
    summaryEnglish: "The largest banknote — Faisal Mosque on the back",
    summaryUrdu: "سب سے بڑا بینک نوٹ — پشت پر فیصل مسجد",
    detailEnglish:
      "The Rs 5000 note is Pakistan's biggest banknote. It's a deep-tan / pinkish-brown colour, and on the back is the magnificent Faisal Mosque in Islamabad — Pakistan's national mosque, which can hold 100,000 people! It was a gift from King Faisal of Saudi Arabia. The Rs 5000 note is not used in everyday shopping — it's mostly for big payments (rent, school fees, weddings).",
    detailUrdu:
      "5000 روپے کا نوٹ پاکستان کا سب سے بڑا بینک نوٹ ہے۔ یہ گہرے بھورے / گلابی-بھورے رنگ کا ہے، اور اس کی پشت پر اسلام آباد کی شاندار فیصل مسجد ہے — پاکستان کی قومی مسجد، جس میں ایک لاکھ لوگ آ سکتے ہیں! یہ سعودی عرب کے بادشاہ فیصل کا تحفہ تھی۔ 5000 روپے کا نوٹ روزمرہ خریداری میں استعمال نہیں ہوتا — یہ زیادہ تر بڑی ادائیگیوں کے لیے ہے (کرایہ، سکول فیس، شادیاں)۔",
    funFactEnglish:
      "Faisal Mosque looks like a Bedouin tent in the desert when seen from far away — that was the architect's idea, to honour Saudi Arabia's gift!",
    funFactUrdu:
      "فیصل مسجد دور سے ایسے لگتی ہے جیسے صحرا میں بدوؤں کا خیمہ ہو — یہ معمار کا خیال تھا، سعودی عرب کے تحفے کی عزت کرنے کے لیے!",
    color: "#92400E",
  },
  {
    number: 6,
    titleEnglish: "What Money is For",
    titleUrdu: "پیسہ کس لیے ہوتا ہے",
    emoji: "🛒",
    denomLabel: "Spend · Save · Share",
    summaryEnglish: "3 things to do with money: spend, save, give",
    summaryUrdu: "پیسے کے 3 کام: خرچ کرنا، بچانا، دینا",
    detailEnglish:
      "Money has 3 important jobs. (1) SPEND — we use it to buy things we need: food, clothes, school books, medicine. (2) SAVE — we keep some money for later, in a piggy bank or in a real bank. Saving means you'll have money when you really need it. (3) SHARE — Islam teaches us to give some money to those in need. This is called 'Sadaqa' (charity) or 'Zakat' (compulsory giving for adults). Even kids can give a little from their pocket money to the poor.",
    detailUrdu:
      "پیسے کے 3 اہم کام ہیں۔ (1) خرچ کرنا — ہم اس سے ضرورت کی چیزیں خریدتے ہیں: کھانا، کپڑے، سکول کی کتابیں، دوا۔ (2) بچانا — ہم کچھ پیسے بعد کے لیے رکھتے ہیں، گلّک میں یا اصل بینک میں۔ بچت کا مطلب ہے کہ جب واقعی ضرورت ہو تو تمہارے پاس پیسہ ہو۔ (3) دینا — اسلام ہمیں سکھاتا ہے کہ ضرورت مندوں کو کچھ پیسہ دو۔ اسے 'صدقہ' (خیرات) یا 'زکات' (بڑوں کے لیے فرض دینا) کہتے ہیں۔ بچے بھی اپنی جیب خرچ سے غریبوں کو کچھ دے سکتے ہیں۔",
    funFactEnglish:
      "Prophet Muhammad ﷺ said: 'The best charity is given when you have little.' (Sahih Bukhari 1419). Even Rs 1 given with a smile is loved by Allah.",
    funFactUrdu:
      "نبی کریم ﷺ نے فرمایا: 'بہترین صدقہ وہ ہے جو اس وقت دیا جائے جب تمہارے پاس کم ہو۔' (صحیح بخاری 1419)۔ ایک روپیہ بھی مسکراہٹ کے ساتھ دیا جائے تو اللّٰہ کو پیارا ہوتا ہے۔",
    color: "#16A34A",
  },
  {
    number: 7,
    titleEnglish: "Counting Rupees",
    titleUrdu: "روپے گننا",
    emoji: "🔢",
    denomLabel: "Practice math",
    summaryEnglish: "How to count money — quick math practice",
    summaryUrdu: "پیسے کیسے گنیں — تیز ریاضی کی مشق",
    detailEnglish:
      "Counting money is real-life math! Examples: Rs 50 + Rs 20 = Rs 70. Rs 100 + Rs 100 + Rs 50 = Rs 250. If you pay Rs 100 for something that costs Rs 35, you should get back Rs 65 (100 - 35 = 65). Always count your change at the shop! In Urdu, large amounts have special names: Rs 100,000 = 1 lakh (لاکھ), Rs 10,000,000 = 1 crore (کروڑ). A big TV might cost Rs 1 lakh; a house might cost 1 crore.",
    detailUrdu:
      "پیسے گننا حقیقی زندگی کی ریاضی ہے! مثالیں: 50 + 20 = 70 روپے۔ 100 + 100 + 50 = 250 روپے۔ اگر تم 35 روپے کی چیز کے لیے 100 روپے دو، تو تمہیں 65 روپے واپس ملنے چاہئیں (100 - 35 = 65)۔ دکان پر ہمیشہ اپنا واپس آنے والا پیسہ گنو! اردو میں بڑی رقموں کے خاص نام ہیں: 1,00,000 = 1 لاکھ، 1,00,00,000 = 1 کروڑ۔ ایک بڑا ٹی وی 1 لاکھ کا ہو سکتا ہے؛ ایک گھر 1 کروڑ کا۔",
    funFactEnglish:
      "Pakistan uses the South Asian numbering: lakh (1,00,000) and crore (1,00,00,000). The rest of the world uses 'million' (10 lakh) and 'billion' (100 crore). 10 lakh = 1 million.",
    funFactUrdu:
      "پاکستان جنوبی ایشیائی گنتی استعمال کرتا ہے: لاکھ (1,00,000) اور کروڑ (1,00,00,000)۔ باقی دنیا 'ملین' (10 لاکھ) اور 'بلین' (100 کروڑ) استعمال کرتی ہے۔ 10 لاکھ = 1 ملین۔",
    color: "#7C3AED",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_money:${cardNumber}`;
}
