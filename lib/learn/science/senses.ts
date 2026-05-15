/**
 * The 5 Senses — sight, hearing, smell, taste, touch.
 *
 * Standard Class 1-3 Pakistani science syllabus. Each card pairs the
 * sense with its primary organ and a "try this" activity.
 */

export interface Sense {
  /** Position 1..5. */
  number: number;
  /** English name. */
  nameEnglish: string;
  /** Urdu name. */
  nameUrdu: string;
  /** Primary organ in English. */
  organEnglish: string;
  /** Primary organ in Urdu. */
  organUrdu: string;
  /** Visual emoji. */
  emoji: string;
  /** What this sense lets us do (English). */
  detailEnglish: string;
  /** Same in Urdu. */
  detailUrdu: string;
  /** "Try this" activity in English. */
  tryThisEnglish: string;
  /** Same in Urdu. */
  tryThisUrdu: string;
  /** Theme colour. */
  color: string;
}

export const SENSES: Sense[] = [
  {
    number: 1,
    nameEnglish: "Sight",
    nameUrdu: "بصارت (دیکھنا)",
    organEnglish: "Eyes",
    organUrdu: "آنکھیں",
    emoji: "👁️",
    detailEnglish:
      "Sight lets you see colours, shapes, faces, and beautiful things around you. Your eyes work like little cameras — they catch light and send pictures to your brain.",
    detailUrdu:
      "بصارت سے تم رنگ، شکلیں، چہرے اور خوبصورت چیزیں دیکھ سکتے ہو۔ تمہاری آنکھیں چھوٹے کیمرے کی طرح کام کرتی ہیں — یہ روشنی کو پکڑتی ہیں اور تصویریں دماغ کو بھیجتی ہیں۔",
    tryThisEnglish:
      "Close one eye and try to catch a ball — you'll see why TWO eyes are better than one!",
    tryThisUrdu:
      "ایک آنکھ بند کر کے گیند پکڑنے کی کوشش کرو — تمہیں پتہ چلے گا کہ دونوں آنکھیں کیوں ضروری ہیں!",
    color: "#0EA5E9",
  },
  {
    number: 2,
    nameEnglish: "Hearing",
    nameUrdu: "سماعت (سننا)",
    organEnglish: "Ears",
    organUrdu: "کان",
    emoji: "👂",
    detailEnglish:
      "Hearing lets you enjoy music, voices, birdsong, and the azan. Sound is tiny waves that vibrate in the air — your ears catch them.",
    detailUrdu:
      "سماعت سے تم موسیقی، آوازیں، چڑیوں کی چہچہاہٹ اور اذان سن سکتے ہو۔ آواز ہوا میں چھوٹی لہریں ہیں — تمہارے کان انہیں پکڑتے ہیں۔",
    tryThisEnglish:
      "Close your eyes and listen for 30 seconds — how many different sounds can you count?",
    tryThisUrdu:
      "اپنی آنکھیں بند کر کے 30 سیکنڈ تک سنو — کتنی مختلف آوازیں گن سکتے ہو؟",
    color: "#7C3AED",
  },
  {
    number: 3,
    nameEnglish: "Smell",
    nameUrdu: "شامہ (سونگھنا)",
    organEnglish: "Nose",
    organUrdu: "ناک",
    emoji: "👃",
    detailEnglish:
      "Smell warns you (smoke!) and lets you enjoy nice things (mum's biryani, rain on dry soil, jasmine flowers).",
    detailUrdu:
      "شامہ تمہیں خبردار کرتا ہے (دھواں!) اور اچھی چیزوں کا مزہ دیتا ہے (امّی کی بریانی، بارش کی مٹی کی خوشبو، چنبیلی کے پھول)۔",
    tryThisEnglish:
      "Ask someone to blindfold you and let you smell different things — can you guess them?",
    tryThisUrdu:
      "کسی سے کہو کہ تمہاری آنکھیں ڈھانپ دے اور مختلف چیزیں سُنگھائے — کیا تم ان کا نام بتا سکتے ہو؟",
    color: "#EA580C",
  },
  {
    number: 4,
    nameEnglish: "Taste",
    nameUrdu: "ذائقہ (چکھنا)",
    organEnglish: "Tongue",
    organUrdu: "زبان",
    emoji: "👅",
    detailEnglish:
      "Taste tells you if food is sweet (mithai), salty (chips), sour (lemon), bitter (karela), or umami (cheese). Your tongue has 10,000 taste buds!",
    detailUrdu:
      "ذائقہ بتاتا ہے کہ کھانا میٹھا ہے (مٹھائی)، نمکین ہے (چپس)، کھٹّا ہے (لیموں)، کڑوا ہے (کریلا) یا 'امامی' ہے (پنیر)۔ تمہاری زبان پر 10,000 ذائقہ پہچاننے والے خلیے ہیں!",
    tryThisEnglish:
      "Eat with a peg on your nose — taste hardly works without smell! That's why food feels boring when you have a cold.",
    tryThisUrdu:
      "ناک پر کلپ لگا کر کھانا کھاؤ — ذائقہ بغیر سونگھنے کے کام نہیں کرتا! اسی لیے زکام میں کھانا پھیکا لگتا ہے۔",
    color: "#DB2777",
  },
  {
    number: 5,
    nameEnglish: "Touch",
    nameUrdu: "لمس (چھونا)",
    organEnglish: "Skin",
    organUrdu: "جلد",
    emoji: "🤚",
    detailEnglish:
      "Touch tells you if something is hot, cold, soft, rough, or sharp. Your skin is the biggest sense organ — it covers your whole body!",
    detailUrdu:
      "لمس بتاتا ہے کہ کوئی چیز گرم، ٹھنڈی، نرم، کھردری یا تیز ہے۔ تمہاری جلد سب سے بڑا حس کا عضو ہے — یہ تمہارے پورے جسم کو ڈھانپتی ہے!",
    tryThisEnglish:
      "Touch ice and warm water with the same finger — feel how the temperature feels different.",
    tryThisUrdu:
      "ایک ہی انگلی سے برف اور گرم پانی کو چھوؤ — محسوس کرو کہ درجۂ حرارت کیسا مختلف لگتا ہے۔",
    color: "#15803D",
  },
];

export function masteryKey(cardNumber: number): string {
  return `sci_sense:${cardNumber}`;
}
