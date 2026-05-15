/**
 * The Solar System — Sun, 8 planets, and our Moon.
 *
 * Standard NASA-aligned facts simplified for Class 1-3 Pakistani kids.
 * The 8 planets in order from the Sun: Mercury, Venus, Earth, Mars,
 * Jupiter, Saturn, Uranus, Neptune (mnemonic: "My Very Educated Mother
 * Just Served Us Noodles"). Pluto is now classified as a dwarf planet
 * (IAU 2006) and is not on this card list — but the Moon is here as
 * Earth's special partner.
 */

export interface SolarBody {
  /** Position 1..10 in the deck. */
  number: number;
  /** "star" / "planet" / "moon". */
  type: "star" | "planet" | "moon";
  /** English name. */
  nameEnglish: string;
  /** Urdu name. */
  nameUrdu: string;
  /** Visual emoji. */
  emoji: string;
  /** One-line "what it is" (English). */
  summaryEnglish: string;
  /** Same in Urdu. */
  summaryUrdu: string;
  /** Detailed kid-friendly description (English). */
  detailEnglish: string;
  /** Same in Urdu. */
  detailUrdu: string;
  /** Cool stat in English. */
  coolStatEnglish: string;
  /** Same in Urdu. */
  coolStatUrdu: string;
  /** Theme colour (matches the body's visible colour). */
  color: string;
}

export const SOLAR_BODIES: SolarBody[] = [
  {
    number: 1,
    type: "star",
    nameEnglish: "Sun",
    nameUrdu: "سورج",
    emoji: "☀️",
    summaryEnglish: "Our star — the centre of the solar system",
    summaryUrdu: "ہمارا ستارہ — نظامِ شمسی کا مرکز",
    detailEnglish:
      "The Sun is a huge ball of hot gas — mostly hydrogen and helium. It gives us light and heat. Without the Sun, nothing on Earth could live. It's so big that 1.3 million Earths could fit inside it!",
    detailUrdu:
      "سورج گرم گیس کا ایک بہت بڑا گولہ ہے — زیادہ تر ہائیڈروجن اور ہیلیم۔ یہ ہمیں روشنی اور گرمی دیتا ہے۔ سورج کے بغیر زمین پر کچھ بھی زندہ نہیں رہ سکتا۔ یہ اتنا بڑا ہے کہ اس میں 13 لاکھ زمینیں سما سکتی ہیں!",
    coolStatEnglish: "Surface: 5,500°C · Distance from Earth: 150 million km",
    coolStatUrdu: "سطح کا درجۂ حرارت: 5,500°C · زمین سے فاصلہ: 15 کروڑ کلومیٹر",
    color: "#F59E0B",
  },
  {
    number: 2,
    type: "planet",
    nameEnglish: "Mercury",
    nameUrdu: "عطارد",
    emoji: "🪨",
    summaryEnglish: "1st planet · Smallest · Closest to the Sun",
    summaryUrdu: "پہلا سیّارہ · سب سے چھوٹا · سورج کے قریب ترین",
    detailEnglish:
      "Mercury is the smallest planet and the one closest to the Sun. It has no atmosphere, so daytime is super hot and night-time is freezing cold. A year on Mercury (one trip around the Sun) is only 88 Earth days.",
    detailUrdu:
      "عطارد سب سے چھوٹا سیّارہ ہے اور سورج کے سب سے قریب ہے۔ اس کے گرد ہوا نہیں، اسی لیے دن میں بہت گرم اور رات میں انتہائی ٹھنڈا ہوتا ہے۔ عطارد کا ایک سال صرف 88 زمینی دنوں کے برابر ہے۔",
    coolStatEnglish: "Day temp: 430°C · Night temp: −180°C",
    coolStatUrdu: "دن کا درجۂ حرارت: 430°C · رات کا: −180°C",
    color: "#9CA3AF",
  },
  {
    number: 3,
    type: "planet",
    nameEnglish: "Venus",
    nameUrdu: "زہرہ",
    emoji: "🌕",
    summaryEnglish: "2nd planet · Hottest in the solar system · Earth's twin in size",
    summaryUrdu: "دوسرا سیّارہ · نظامِ شمسی کا گرم ترین · زمین کا جڑواں",
    detailEnglish:
      "Venus is almost the same size as Earth — that's why it's called Earth's twin. But it's the hottest planet because its thick clouds trap heat like a blanket. Venus spins backwards compared to most other planets!",
    detailUrdu:
      "زہرہ تقریباً زمین کے سائز کا ہے — اسی لیے اسے زمین کا جڑواں کہتے ہیں۔ لیکن یہ نظامِ شمسی کا سب سے گرم سیّارہ ہے کیونکہ اس کے گہرے بادل گرمی کو کمبل کی طرح روک لیتے ہیں۔ زہرہ دوسرے سیّاروں کے مقابلے میں الٹا گھومتا ہے!",
    coolStatEnglish: "Surface: 465°C — hot enough to melt lead!",
    coolStatUrdu: "سطح: 465°C — اتنا گرم کہ سیسہ بھی پگھل جائے!",
    color: "#FBBF24",
  },
  {
    number: 4,
    type: "planet",
    nameEnglish: "Earth",
    nameUrdu: "زمین",
    emoji: "🌍",
    summaryEnglish: "3rd planet · Our home · The only planet with life",
    summaryUrdu: "تیسرا سیّارہ · ہمارا گھر · واحد سیّارہ جہاں زندگی ہے",
    detailEnglish:
      "Earth is the only planet we know that has life — animals, plants, insects, and us! It has water, air, and the right temperature. From space it looks blue (oceans), green (forests), and white (clouds).",
    detailUrdu:
      "زمین واحد سیّارہ ہے جس پر ہمیں زندگی کا علم ہے — جانور، پودے، کیڑے اور ہم! یہاں پانی، ہوا اور صحیح درجۂ حرارت ہے۔ خلا سے یہ نیلی (سمندر)، ہری (جنگل) اور سفید (بادل) نظر آتی ہے۔",
    coolStatEnglish: "71% covered in water · 1 year = 365 days · 1 day = 24 hours",
    coolStatUrdu: "71% حصہ پانی · ایک سال = 365 دن · ایک دن = 24 گھنٹے",
    color: "#1D4ED8",
  },
  {
    number: 5,
    type: "moon",
    nameEnglish: "The Moon",
    nameUrdu: "چاند",
    emoji: "🌙",
    summaryEnglish: "Earth's only natural satellite",
    summaryUrdu: "زمین کا واحد قدرتی ساتھی",
    detailEnglish:
      "The Moon orbits Earth — it's our nearest space neighbour. It has no air, no water, and no life. The Moon controls ocean tides on Earth. The Islamic calendar (Hijri) follows the Moon's cycle of phases.",
    detailUrdu:
      "چاند زمین کے گرد گھومتا ہے — یہ خلا میں ہمارا سب سے قریبی پڑوسی ہے۔ یہاں ہوا، پانی اور زندگی نہیں۔ چاند سمندر میں مدّ و جزر کا سبب ہے۔ اسلامی کیلنڈر (ہجری) چاند کے مراحل پر چلتا ہے۔",
    coolStatEnglish:
      "Distance from Earth: 384,400 km · Astronauts landed here in 1969 (Apollo 11)",
    coolStatUrdu: "زمین سے فاصلہ: 3,84,400 کلومیٹر · 1969 میں خلابازوں نے یہاں قدم رکھا (اپولو 11)",
    color: "#94A3B8",
  },
  {
    number: 6,
    type: "planet",
    nameEnglish: "Mars",
    nameUrdu: "مرّیخ",
    emoji: "🔴",
    summaryEnglish: "4th planet · The Red Planet",
    summaryUrdu: "چوتھا سیّارہ · سرخ سیّارہ",
    detailEnglish:
      "Mars looks red because its soil is full of iron rust (just like rusty metal!). It has the tallest mountain in the solar system — Olympus Mons — 3 times taller than Mount Everest. Scientists are searching Mars for signs that life ever existed there.",
    detailUrdu:
      "مرّیخ سرخ لگتا ہے کیونکہ اس کی مٹی میں زنگ آلود لوہا بھرا ہوا ہے (جیسے زنگ آلود دھات!)۔ یہاں نظامِ شمسی کا سب سے اونچا پہاڑ ہے — اولمپس مونس — ماؤنٹ ایورسٹ سے 3 گنا اونچا۔ سائنسدان مرّیخ پر زندگی کے آثار تلاش کر رہے ہیں۔",
    coolStatEnglish: "Has 2 small moons: Phobos & Deimos · 1 day ≈ 24h 37min",
    coolStatUrdu: "اس کے دو چھوٹے چاند ہیں: فوبوس اور ڈیموس · ایک دن ≈ 24 گھنٹے 37 منٹ",
    color: "#DC2626",
  },
  {
    number: 7,
    type: "planet",
    nameEnglish: "Jupiter",
    nameUrdu: "مشتری",
    emoji: "🪐",
    summaryEnglish: "5th planet · The biggest in the solar system",
    summaryUrdu: "پانچواں سیّارہ · نظامِ شمسی کا سب سے بڑا",
    detailEnglish:
      "Jupiter is the giant — all the other planets could fit inside it! It's a 'gas giant' — no solid ground to walk on. It has a giant red storm called the Great Red Spot that has been blowing for over 350 years.",
    detailUrdu:
      "مشتری ایک دیو ہے — باقی سارے سیّارے اس کے اندر سما سکتے ہیں! یہ 'گیس کا دیو' ہے — یہاں چلنے کے لیے ٹھوس زمین نہیں۔ اس پر ایک بڑا سرخ طوفان ہے جسے 'گریٹ ریڈ سپاٹ' کہتے ہیں — یہ 350 سال سے جاری ہے۔",
    coolStatEnglish: "Has 95+ moons · 4 big ones discovered by Galileo in 1610",
    coolStatUrdu: "95 سے زیادہ چاند · 4 بڑے چاند 1610 میں گلیلیو نے دریافت کیے",
    color: "#A16207",
  },
  {
    number: 8,
    type: "planet",
    nameEnglish: "Saturn",
    nameUrdu: "زحل",
    emoji: "🪐",
    summaryEnglish: "6th planet · Famous for its beautiful rings",
    summaryUrdu: "چھٹا سیّارہ · اپنے خوبصورت چھلّوں کے لیے مشہور",
    detailEnglish:
      "Saturn is the planet with the famous rings — they're made of millions of pieces of ice and rock circling the planet. Saturn is so light that, if there was a giant pool of water big enough, Saturn would FLOAT!",
    detailUrdu:
      "زحل وہ سیّارہ ہے جس کے مشہور چھلّے ہیں — یہ لاکھوں برف اور پتھر کے ٹکڑوں سے بنے ہیں جو سیّارے کے گرد گھومتے ہیں۔ زحل اتنا ہلکا ہے کہ اگر اتنا بڑا تالاب ہو، تو زحل اس میں تیر سکتا ہے!",
    coolStatEnglish: "Rings extend 282,000 km wide · Has 146+ moons",
    coolStatUrdu: "چھلّے 2,82,000 کلومیٹر چوڑے · 146 سے زیادہ چاند",
    color: "#FBBF24",
  },
  {
    number: 9,
    type: "planet",
    nameEnglish: "Uranus",
    nameUrdu: "یورینس",
    emoji: "🔵",
    summaryEnglish: "7th planet · The tilted ice giant",
    summaryUrdu: "ساتواں سیّارہ · ٹیڑھا برفیلا دیو",
    detailEnglish:
      "Uranus is tilted on its side — like a ball rolling instead of spinning. It's blue-green because of a gas called methane in its atmosphere. Scientists call it an 'ice giant' because it's full of frozen water, ammonia, and methane.",
    detailUrdu:
      "یورینس اپنے ایک طرف جھکا ہوا ہے — جیسے گیند گھومنے کی بجائے لڑھک رہی ہو۔ یہ ہرا نیلا اس لیے ہے کیونکہ اس کی فضا میں 'میتھین' نامی گیس ہے۔ سائنسدان اسے 'برفیلا دیو' کہتے ہیں۔",
    coolStatEnglish: "1 year = 84 Earth years · Coldest planet, −224°C",
    coolStatUrdu: "ایک سال = 84 زمینی سال · سب سے ٹھنڈا سیّارہ، −224°C",
    color: "#22D3EE",
  },
  {
    number: 10,
    type: "planet",
    nameEnglish: "Neptune",
    nameUrdu: "نیپچون",
    emoji: "🌀",
    summaryEnglish: "8th planet · Farthest · The windy blue giant",
    summaryUrdu: "آٹھواں سیّارہ · سب سے دور · تیز ہواؤں والا نیلا دیو",
    detailEnglish:
      "Neptune is the farthest planet from the Sun. It's deep blue with the fastest winds in the solar system — over 2,000 km/h! That's twice as fast as a jet plane.",
    detailUrdu:
      "نیپچون سورج سے سب سے دور سیّارہ ہے۔ یہ گہرا نیلا ہے اور یہاں نظامِ شمسی کی سب سے تیز ہوائیں چلتی ہیں — 2,000 کلومیٹر فی گھنٹہ سے زیادہ! یہ جیٹ جہاز سے دگنا تیز ہے۔",
    coolStatEnglish: "1 year = 165 Earth years · Discovered in 1846 by maths!",
    coolStatUrdu: "ایک سال = 165 زمینی سال · 1846 میں ریاضی کے ذریعے دریافت ہوا!",
    color: "#1E40AF",
  },
];

export function masteryKey(cardNumber: number): string {
  return `sci_solar:${cardNumber}`;
}
