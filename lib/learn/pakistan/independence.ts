/**
 * Independence Day — the story of how Pakistan came into being.
 *
 * Source: Pakistan Studies Class 1-3 syllabus + Quaid-e-Azam Papers
 * (National Archives of Pakistan). Dates and quotes verified against
 * Pakistan Movement primary documents — Pakistan Resolution text
 * (23 March 1940 Minar-e-Pakistan grounds), Quaid's 14 August 1947
 * broadcast, Allama Iqbal's 1930 Allahabad Address.
 */

export interface IndependenceCard {
  /** Position 1..6. */
  number: number;
  /** English title. */
  titleEnglish: string;
  /** Urdu title. */
  titleUrdu: string;
  /** Big visual emoji. */
  emoji: string;
  /** The key date this card is about. */
  dateLabel: string;
  /** One-line summary in English. */
  summaryEnglish: string;
  /** Same in Urdu. */
  summaryUrdu: string;
  /** Detailed kid-friendly content in English. */
  detailEnglish: string;
  /** Same in Urdu. */
  detailUrdu: string;
  /** "Did you know" fun fact in English. */
  funFactEnglish: string;
  /** Same in Urdu. */
  funFactUrdu: string;
  /** Theme colour. */
  color: string;
}

export const INDEPENDENCE_CARDS: IndependenceCard[] = [
  {
    number: 1,
    titleEnglish: "Allama Iqbal's Dream",
    titleUrdu: "علامہ اقبال کا خواب",
    emoji: "💭",
    dateLabel: "29 December 1930",
    summaryEnglish: "The first dream of a separate Muslim country",
    summaryUrdu: "ایک علیحدہ مسلم ملک کا پہلا خواب",
    detailEnglish:
      "Allama Muhammad Iqbal was the first leader to dream of a separate country for the Muslims of South Asia. On 29 December 1930, at the All-India Muslim League meeting in Allahabad, he gave a famous speech — the 'Allahabad Address' — saying Muslims should have their own homeland in northwest India. This was the first time the idea of Pakistan was officially spoken.",
    detailUrdu:
      "علامہ محمد اقبال پہلے رہنما تھے جنہوں نے جنوبی ایشیا کے مسلمانوں کے لیے ایک علیحدہ ملک کا خواب دیکھا۔ 29 دسمبر 1930 کو الٰہ آباد میں آل انڈیا مسلم لیگ کے اجلاس میں انہوں نے ایک مشہور تقریر کی — 'خطبۂ الٰہ آباد' — جس میں انہوں نے کہا کہ مسلمانوں کا شمال مغربی ہند میں اپنا وطن ہونا چاہیے۔ یہ پہلی بار تھا کہ پاکستان کا تصور رسمی طور پر بیان ہوا۔",
    funFactEnglish:
      "Iqbal himself never used the word 'Pakistan' — that name was coined later in 1933 by a Cambridge student named Chaudhry Rahmat Ali!",
    funFactUrdu:
      "اقبال نے خود کبھی 'پاکستان' کا لفظ استعمال نہیں کیا — یہ نام بعد میں 1933 میں کیمبرج کے ایک طالب علم چودھری رحمت علی نے گھڑا!",
    color: "#1E40AF",
  },
  {
    number: 2,
    titleEnglish: "Pakistan Resolution",
    titleUrdu: "قراردادِ پاکستان",
    emoji: "📜",
    dateLabel: "23 March 1940 · Pakistan Day",
    summaryEnglish: "Lahore Resolution — the official demand for Pakistan",
    summaryUrdu: "قراردادِ لاہور — پاکستان کا سرکاری مطالبہ",
    detailEnglish:
      "On 23 March 1940, at Minto Park in Lahore (now Iqbal Park), the All-India Muslim League passed the 'Lahore Resolution' — the official demand for a separate Muslim country. Quaid-e-Azam led the meeting and A.K. Fazlul Huq moved the resolution. Today, this exact spot has Minar-e-Pakistan — the giant white tower marking where Pakistan was demanded. Every year on 23 March, Pakistan celebrates 'Pakistan Day' — a national holiday.",
    detailUrdu:
      "23 مارچ 1940 کو لاہور کے منٹو پارک (اب اقبال پارک) میں آل انڈیا مسلم لیگ نے 'قراردادِ لاہور' منظور کی — ایک علیحدہ مسلم ملک کا سرکاری مطالبہ۔ قائدِ اعظم نے اجلاس کی صدارت کی اور اے کے فضل الحق نے قرارداد پیش کی۔ آج اسی جگہ مینارِ پاکستان کھڑا ہے — وہ بڑا سفید مینار جو نشانی ہے کہ یہاں پاکستان کا مطالبہ ہوا تھا۔ ہر سال 23 مارچ کو پاکستان 'یومِ پاکستان' مناتا ہے — قومی تعطیل ہوتی ہے۔",
    funFactEnglish:
      "Minar-e-Pakistan is 70 metres tall — that's as tall as a 23-storey building! It took 8 years to build (1960-1968) and you can climb up inside it.",
    funFactUrdu:
      "مینارِ پاکستان 70 میٹر اونچا ہے — یعنی 23 منزلہ عمارت جتنا! اسے بنانے میں 8 سال لگے (1960-1968) اور تم اس کے اندر چڑھ سکتے ہو۔",
    color: "#15803D",
  },
  {
    number: 3,
    titleEnglish: "Quaid's Struggle",
    titleUrdu: "قائد کی جدوجہد",
    emoji: "🎯",
    dateLabel: "1940 – 1947",
    summaryEnglish: "7 years of working hard to make Pakistan real",
    summaryUrdu: "7 سال کی محنت پاکستان کو حقیقت بنانے کے لیے",
    detailEnglish:
      "After the Lahore Resolution, Quaid-e-Azam Muhammad Ali Jinnah worked for 7 hard years to convince the British and the Hindu Congress to agree to a separate country for the Muslims. He was old and sick, but he kept giving speeches, holding meetings, and travelling all over India. Quaid said the famous words: 'Work, work, and only work — for Pakistan.' His sister Fatima Jinnah was always at his side, helping him.",
    detailUrdu:
      "قراردادِ لاہور کے بعد، قائدِ اعظم محمد علی جناح نے 7 سال سخت محنت کی تاکہ انگریزوں اور ہندو کانگریس کو مسلمانوں کے لیے ایک علیحدہ ملک پر راضی کر سکیں۔ وہ بوڑھے اور بیمار تھے، لیکن تقریریں کرتے رہے، اجلاس کرتے رہے، اور پورے ہند کا سفر کرتے رہے۔ قائد کے مشہور الفاظ ہیں: 'کام، کام اور صرف کام — پاکستان کے لیے۔' ان کی بہن فاطمہ جناح ہمیشہ ان کے ساتھ تھیں، ان کی مدد کر رہی تھیں۔",
    funFactEnglish:
      "Quaid-e-Azam's three-word motto for Pakistan was 'Ittehad, Yaqeen, Tanzeem' — Unity, Faith, Discipline. Every Pakistani school still teaches these three words today.",
    funFactUrdu:
      "قائدِ اعظم کا پاکستان کے لیے تین لفظی پیغام تھا 'اتحاد، یقین، تنظیم'۔ آج بھی ہر پاکستانی سکول یہ تین الفاظ سکھاتا ہے۔",
    color: "#B45309",
  },
  {
    number: 4,
    titleEnglish: "14 August 1947",
    titleUrdu: "14 اگست 1947",
    emoji: "🇵🇰",
    dateLabel: "14 August 1947 · Independence Day",
    summaryEnglish: "The day Pakistan was born",
    summaryUrdu: "وہ دن جب پاکستان وجود میں آیا",
    detailEnglish:
      "At midnight on 14 August 1947, Pakistan officially became a free country. Quaid-e-Azam was sworn in as the first Governor-General. The British flag came down and the green-and-white Pakistani flag was raised for the first time. Millions of Muslims travelled from India to Pakistan, and millions of Hindus and Sikhs travelled the other way — it was the largest migration of people in human history. Sadly, many lives were lost on both sides. But Pakistan was born — a homeland for the Muslims of South Asia.",
    detailUrdu:
      "14 اگست 1947 کی آدھی رات کو پاکستان رسمی طور پر ایک آزاد ملک بن گیا۔ قائدِ اعظم نے پہلے گورنر جنرل کا حلف لیا۔ انگریزی پرچم اُترا اور سبز و سفید پاکستانی پرچم پہلی بار لہرایا گیا۔ لاکھوں مسلمان ہند سے پاکستان آئے، اور لاکھوں ہندو اور سکھ دوسری طرف گئے — انسانی تاریخ کی سب سے بڑی ہجرت۔ افسوس کہ دونوں طرف بہت سی جانیں ضائع ہوئیں۔ لیکن پاکستان وجود میں آیا — جنوبی ایشیا کے مسلمانوں کا وطن۔",
    funFactEnglish:
      "14 August 1947 fell on the 27th of Ramadan — the most blessed night of the Islamic year (Laylatul Qadr). Quaid-e-Azam said this date was 'a sign from Allah'.",
    funFactUrdu:
      "14 اگست 1947 رمضان کی 27 تاریخ کو آیا — اسلامی سال کی سب سے مبارک رات (لیلۃ القدر)۔ قائدِ اعظم نے کہا یہ تاریخ 'اللّٰہ کی نشانی' ہے۔",
    color: "#01411C",
  },
  {
    number: 5,
    titleEnglish: "How We Celebrate",
    titleUrdu: "ہم کیسے مناتے ہیں",
    emoji: "🎉",
    dateLabel: "Every 14 August",
    summaryEnglish: "Flags, mosques in green, parades, badges, songs",
    summaryUrdu: "پرچم، سبز مساجد، پریڈ، بیج، گانے",
    detailEnglish:
      "Every year on 14 August, all of Pakistan celebrates. Houses, shops, and cars fly the green-and-white flag. Mosques and big buildings are lit up in green at night. Kids wear flag badges and green-white clothes to school. There's a big flag-hoisting at the Presidency and the Quaid's tomb in Karachi. Schools sing the National Anthem and Mili Naghmay. People give sweets and Pakistani flags to each other. And everyone says: 'Pakistan Zindabad!' — Long live Pakistan!",
    detailUrdu:
      "ہر سال 14 اگست کو پورا پاکستان جشن مناتا ہے۔ گھر، دکانیں، اور گاڑیاں سبز و سفید پرچم لہراتے ہیں۔ مساجد اور بڑی عمارتیں رات میں سبز روشنیوں سے سجائی جاتی ہیں۔ بچے پرچم کے بیج اور سبز سفید کپڑے پہن کر سکول جاتے ہیں۔ ایوانِ صدر اور کراچی میں قائد کے مزار پر بڑا پرچم کشائی ہوتا ہے۔ سکولوں میں قومی ترانہ اور ملّی نغمے گائے جاتے ہیں۔ لوگ ایک دوسرے کو مٹھائیاں اور پرچم دیتے ہیں۔ اور سب کہتے ہیں: 'پاکستان زندہ باد!'",
    funFactEnglish:
      "On 13 August every year, exactly at midnight, you'll hear the National Anthem on every Pakistani TV and radio channel at the same time — to welcome the new Independence Day!",
    funFactUrdu:
      "ہر سال 13 اگست کو ٹھیک آدھی رات کو، ہر پاکستانی ٹی وی اور ریڈیو چینل پر ایک ہی وقت قومی ترانہ سنائی دیتا ہے — نئے یومِ آزادی کا استقبال کرنے کے لیے!",
    color: "#0EA5E9",
  },
  {
    number: 6,
    titleEnglish: "What it Means for Us",
    titleUrdu: "یہ ہمارے لیے کیا معنی رکھتا ہے",
    emoji: "❤️",
    dateLabel: "Today and forever",
    summaryEnglish: "Pakistan is a trust — we have to take care of it",
    summaryUrdu: "پاکستان ایک امانت ہے — ہمیں اس کی حفاظت کرنی ہے",
    detailEnglish:
      "Pakistan didn't just happen — millions of Muslims gave their homes, their families, and even their lives so we could have a country where we can be Muslim freely. Allah blessed us with this homeland. Quaid-e-Azam called Pakistan 'a trust' (amanat). Our job, as Pakistani kids, is to: study hard, be honest, be kind, respect our parents and teachers, love all Pakistanis (no matter their language or province), and always say 'Alhamdulillah' for being Pakistani.",
    detailUrdu:
      "پاکستان یوں ہی نہیں بن گیا — لاکھوں مسلمانوں نے اپنے گھر، اپنے خاندان، حتیٰ کہ اپنی جانیں دیں تاکہ ہمارے پاس ایک ایسا ملک ہو جہاں ہم آزادی سے مسلمان رہ سکیں۔ اللّٰہ نے ہمیں یہ وطن عطا کیا۔ قائدِ اعظم نے پاکستان کو 'امانت' کہا۔ ہمارا کام، پاکستانی بچے ہونے کے ناتے، یہ ہے: محنت سے پڑھنا، سچ بولنا، نرم دل رہنا، والدین اور اساتذہ کا ادب کرنا، تمام پاکستانیوں سے محبت کرنا (چاہے ان کی زبان یا صوبہ کوئی بھی ہو)، اور پاکستانی ہونے پر ہمیشہ 'الحمد للّٰہ' کہنا۔",
    funFactEnglish:
      "Quaid-e-Azam's famous saying: 'There is no power on Earth that can undo Pakistan.' Today, Pakistan has over 240 million people — the 5th most populated country in the world!",
    funFactUrdu:
      "قائدِ اعظم کا مشہور قول: 'دنیا کی کوئی طاقت پاکستان کو ختم نہیں کر سکتی۔' آج پاکستان کی آبادی 24 کروڑ سے زیادہ ہے — دنیا کا 5واں سب سے بڑا آبادی والا ملک!",
    color: "#15803D",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_indep:${cardNumber}`;
}
