/**
 * Weather & Seasons — 7-card primer on weather phenomena and the 4
 * seasons in Pakistan.
 *
 * Standard Class 1-3 science syllabus. Pakistan-specific seasonal
 * framing (Bahar / Garmi / Mausam-e-Barsat / Khazaan / Sardiyaan).
 */

export interface WeatherCard {
  /** Position 1..7. */
  number: number;
  /** English title. */
  titleEnglish: string;
  /** Urdu title. */
  titleUrdu: string;
  /** Visual emoji. */
  emoji: string;
  /** Single-line English summary. */
  summaryEnglish: string;
  /** Same in Urdu. */
  summaryUrdu: string;
  /** Detailed content (English). */
  detailEnglish: string;
  /** Same in Urdu. */
  detailUrdu: string;
  /** Did-you-know fun fact (English). */
  funFactEnglish: string;
  /** Same in Urdu. */
  funFactUrdu: string;
  /** Theme colour. */
  color: string;
}

export const WEATHER_CARDS: WeatherCard[] = [
  {
    number: 1,
    titleEnglish: "The Sun",
    titleUrdu: "سورج",
    emoji: "☀️",
    summaryEnglish: "Light, heat, and the source of all weather",
    summaryUrdu: "روشنی، گرمی اور ہر موسم کی اصل وجہ",
    detailEnglish:
      "The Sun is the star that gives Earth its light and heat. Without the Sun, Earth would be a dark, frozen rock — nothing could live here. The Sun also drives all weather: it warms the oceans, makes water rise into clouds, and powers the wind. Even the food we eat comes from the Sun (plants use sunlight to grow!).",
    detailUrdu:
      "سورج وہ ستارہ ہے جو زمین کو روشنی اور گرمی دیتا ہے۔ سورج کے بغیر زمین ایک تاریک اور برف زدہ پتھر ہوتی — یہاں کچھ بھی زندہ نہ رہ سکتا۔ سورج ہر موسم کا سبب بھی ہے: یہ سمندروں کو گرم کرتا ہے، پانی کو بادل بنا کر اوپر اٹھاتا ہے، اور ہوا کو طاقت دیتا ہے۔ ہمارا کھانا بھی دراصل سورج ہی سے آتا ہے (پودے دھوپ سے اُگتے ہیں!)۔",
    funFactEnglish:
      "Sunlight takes about 8 minutes 20 seconds to reach Earth from the Sun — so when you see the Sun, you're seeing how it looked 8 minutes ago!",
    funFactUrdu:
      "سورج کی روشنی کو زمین تک پہنچنے میں 8 منٹ 20 سیکنڈ لگتے ہیں — یعنی جب تم سورج کو دیکھتے ہو، تو دراصل 8 منٹ پہلے کا سورج دیکھ رہے ہو!",
    color: "#F59E0B",
  },
  {
    number: 2,
    titleEnglish: "Clouds",
    titleUrdu: "بادل",
    emoji: "☁️",
    summaryEnglish: "Tiny water droplets floating in the sky",
    summaryUrdu: "آسمان میں تیرتے ہوئے پانی کے چھوٹے قطرے",
    detailEnglish:
      "Clouds look like floating cotton candy, but they're actually billions of tiny water droplets so small they hang in the air. The Sun heats the ocean and rivers, water turns into vapour (like steam from tea) and rises up. High in the sky it gets cold and the vapour turns back into tiny droplets — and a cloud is born!",
    detailUrdu:
      "بادل تیرتی ہوئی روئی کی طرح لگتے ہیں، لیکن وہ دراصل اربوں چھوٹے پانی کے قطرے ہیں جو اتنے چھوٹے ہیں کہ ہوا میں ٹھہر جاتے ہیں۔ سورج سمندر اور دریاؤں کو گرم کرتا ہے، پانی بھاپ (جیسے چائے کی بھاپ) بن کر اوپر اٹھتا ہے۔ آسمان پر اونچائی پر ٹھنڈک سے بھاپ پھر سے چھوٹے قطرے بنتی ہے — اور بادل بن جاتا ہے!",
    funFactEnglish:
      "A big cloud can hold over a million pounds of water — that's heavier than 200 elephants! Yet it still floats because it's spread across many kilometres.",
    funFactUrdu:
      "ایک بڑا بادل 10 لاکھ پونڈ سے زیادہ پانی اٹھا سکتا ہے — یعنی 200 ہاتھیوں سے زیادہ بھاری! پھر بھی یہ تیرتا ہے کیونکہ کئی کلومیٹر تک پھیلا ہوا ہوتا ہے۔",
    color: "#94A3B8",
  },
  {
    number: 3,
    titleEnglish: "Rain",
    titleUrdu: "بارش",
    emoji: "🌧️",
    summaryEnglish: "Water falling from clouds — life for plants and rivers",
    summaryUrdu: "بادلوں سے گرنے والا پانی — پودوں اور دریاؤں کی زندگی",
    detailEnglish:
      "When tiny droplets in a cloud bump together, they grow into bigger drops. Once they're too heavy for the cloud to hold, they fall down as RAIN. Rain is Allah's gift — it makes plants grow, fills rivers and lakes, and gives us drinking water. In Islam, rain is so special there's even a dua to recite when it rains!",
    detailUrdu:
      "بادل کے اندر چھوٹے قطرے جب آپس میں ٹکراتے ہیں، تو بڑے بڑے قطرے بن جاتے ہیں۔ جب وہ بادل کے لیے بہت بھاری ہو جاتے ہیں، تو نیچے گر کر بارش بن جاتے ہیں۔ بارش اللّٰہ کا تحفہ ہے — یہ پودوں کو اُگاتی ہے، دریا اور جھیلیں بھرتی ہے، اور ہمیں پینے کا پانی دیتی ہے۔ اسلام میں بارش اتنی خاص ہے کہ بارش کے وقت پڑھنے کی ایک خاص دعا بھی ہے!",
    funFactEnglish:
      "Rain dua: \"اَللّٰہُمَّ صَیِّبًا نَّافِعًا\" (Allahumma sayyiban naafi'an) — \"O Allah, may it be a beneficial rain.\" — Sahih Bukhari 1032.",
    funFactUrdu:
      "بارش کی دعا: 'اَللّٰہُمَّ صَیِّبًا نَّافِعًا' — 'اے اللّٰہ! اسے فائدہ مند بارش بنا۔' (صحیح بخاری 1032)",
    color: "#0EA5E9",
  },
  {
    number: 4,
    titleEnglish: "Wind",
    titleUrdu: "ہوا",
    emoji: "💨",
    summaryEnglish: "Moving air — you can't see it, but you feel it",
    summaryUrdu: "حرکت کرتی ہوئی ہوا — تم اسے دیکھ نہیں سکتے، لیکن محسوس کر سکتے ہو",
    detailEnglish:
      "Wind is just air that's moving. When the Sun heats some parts of the Earth more than others, warm air rises and cool air rushes in to take its place — that flow is wind. A gentle wind feels nice on a hot day. A strong wind can fly kites, turn windmills, and sail boats. A really strong wind in a storm is called a 'gale' or 'hurricane'.",
    detailUrdu:
      "ہوا دراصل وہ ہوا ہے جو حرکت کر رہی ہو۔ جب سورج زمین کے کچھ حصوں کو زیادہ گرم کرتا ہے، تو گرم ہوا اوپر اٹھتی ہے اور ٹھنڈی ہوا اس کی جگہ لینے آتی ہے — یہ بہاؤ ہی ہوا ہے۔ گرم دن میں نرم ہوا اچھی لگتی ہے۔ تیز ہوا پتنگیں اڑاتی ہے، چکّیاں چلاتی ہے، اور کشتیاں بھی۔ طوفان میں بہت تیز ہوا کو 'آندھی' یا 'سمندری طوفان' کہتے ہیں۔",
    funFactEnglish:
      "The fastest wind ever measured on Earth was 408 km/h — that's faster than a Formula 1 race car!",
    funFactUrdu:
      "زمین پر سب سے تیز رفتار ہوا 408 کلومیٹر فی گھنٹہ ناپی گئی — فارمولا 1 ریس کار سے بھی تیز!",
    color: "#22D3EE",
  },
  {
    number: 5,
    titleEnglish: "Snow",
    titleUrdu: "برف",
    emoji: "❄️",
    summaryEnglish: "Frozen rain — falls in cold mountains",
    summaryUrdu: "جمی ہوئی بارش — ٹھنڈے پہاڑوں پر گرتی ہے",
    detailEnglish:
      "When it's very cold up in the clouds, water doesn't fall as rain — it freezes into beautiful tiny crystals called SNOWFLAKES. In Pakistan, snow falls in the northern mountains: Murree, Naran, Hunza, Skardu, and the Khunjerab Pass. Every snowflake has 6 sides and no two are exactly the same — Allah designed each one differently!",
    detailUrdu:
      "جب بادلوں میں بہت ٹھنڈ ہوتی ہے تو پانی بارش بن کر نہیں گرتا — وہ خوبصورت چھوٹے کرسٹل بن کر جم جاتا ہے، انہیں 'برف کے گالے' کہتے ہیں۔ پاکستان میں شمالی پہاڑوں پر برف پڑتی ہے: مری، ناران، ہنزہ، سکردو، اور خنجراب پاس۔ ہر برف کے گالے کے 6 کونے ہوتے ہیں اور کوئی دو بالکل ایک جیسے نہیں ہوتے — اللّٰہ نے ہر ایک کو الگ بنایا ہے!",
    funFactEnglish:
      "Skardu in Pakistan can get -20°C in winter — that's colder than your fridge's freezer!",
    funFactUrdu:
      "پاکستان کا سکردو سردیوں میں −20°C تک ٹھنڈا ہو سکتا ہے — تمہارے فریج کے فریزر سے بھی ٹھنڈا!",
    color: "#E0F2FE",
  },
  {
    number: 6,
    titleEnglish: "Thunder & Lightning",
    titleUrdu: "گرج اور بجلی",
    emoji: "⛈️",
    summaryEnglish: "Loud rumble + bright flash — flashes of Allah's power",
    summaryUrdu: "زور دار آواز + روشنی کا چمکا — اللّٰہ کی قدرت کی نشانیاں",
    detailEnglish:
      "During storms, you sometimes see a bright FLASH in the sky (lightning) and then hear a loud BOOM (thunder). They happen together — but light travels faster than sound, so we see the flash before we hear the rumble. Lightning is electricity zapping between clouds, or from a cloud to the ground. It can be 5 times hotter than the surface of the Sun!",
    detailUrdu:
      "طوفان کے دوران کبھی کبھی آسمان میں ایک تیز چمکا (بجلی) نظر آتا ہے اور پھر زور دار دھماکا (گرج) سنائی دیتا ہے۔ یہ ساتھ ہی ہوتے ہیں — لیکن روشنی آواز سے تیز سفر کرتی ہے، اس لیے ہم پہلے چمکا دیکھتے ہیں اور پھر آواز سنتے ہیں۔ بجلی بادلوں کے درمیان یا بادل سے زمین تک گزرنے والی برق ہے۔ یہ سورج کی سطح سے 5 گنا زیادہ گرم ہو سکتی ہے!",
    funFactEnglish:
      "Dua for thunder: \"سُبْحَانَ الَّذِيْ يُسَبِّحُ الرَّعْدُ بِحَمْدِهٖ\" — \"Glory be to the One the thunder praises with His glorification.\" (Muwatta Malik)",
    funFactUrdu:
      "گرج کی دعا: 'سُبْحَانَ الَّذِيْ يُسَبِّحُ الرَّعْدُ بِحَمْدِهٖ' — 'پاک ہے وہ جس کی تعریف کے ساتھ بادل کی گرج تسبیح کرتی ہے۔' (موطّا مالک)",
    color: "#7C3AED",
  },
  {
    number: 7,
    titleEnglish: "Seasons in Pakistan",
    titleUrdu: "پاکستان کے موسم",
    emoji: "🌸",
    summaryEnglish: "Spring, Summer, Monsoon, Autumn, Winter — 5 seasons",
    summaryUrdu: "بہار، گرمی، برسات، خزاں، سردیاں — 5 موسم",
    detailEnglish:
      "Most countries have 4 seasons, but Pakistan has 5 because of the special monsoon. SPRING (Bahar) — Feb to March, flowers bloom. SUMMER (Garmi) — April to June, very hot (40°C+!). MONSOON (Mausam-e-Barsat) — July to September, lots of rain. AUTUMN (Khazaan) — October to November, leaves fall. WINTER (Sardiyaan) — December to January, cold in the north, mild in the south.",
    detailUrdu:
      "زیادہ تر ملکوں میں 4 موسم ہوتے ہیں، لیکن پاکستان میں 5 ہیں کیونکہ یہاں خاص مون سون آتا ہے۔ بہار — فروری مارچ، پھول کھلتے ہیں۔ گرمی — اپریل سے جون، بہت گرم (40°C+!)۔ برسات — جولائی سے ستمبر، خوب بارش۔ خزاں — اکتوبر نومبر، پتّے گرتے ہیں۔ سردیاں — دسمبر جنوری، شمال میں ٹھنڈ، جنوب میں ہلکی۔",
    funFactEnglish:
      "In one summer day, Karachi can be 40°C while Skardu is only 20°C — that's why Pakistanis often holiday up north in summer!",
    funFactUrdu:
      "گرمیوں کے ایک دن میں کراچی 40°C ہو سکتا ہے جب سکردو صرف 20°C ہو — اسی لیے پاکستانی گرمیوں میں اکثر شمال جاتے ہیں!",
    color: "#16A34A",
  },
];

export function masteryKey(cardNumber: number): string {
  return `sci_weather:${cardNumber}`;
}
