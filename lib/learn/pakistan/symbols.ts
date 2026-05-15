/**
 * National Symbols of Pakistan — the official symbols declared by
 * the Government of Pakistan, taught in Class 1-3 Pakistan Studies.
 *
 * Source: Government of Pakistan official declarations + standard
 * Pakistan Studies textbook content.
 */

export interface SymbolCard {
  /** Position 1..5 in the deck. */
  number: number;
  /** Category — "animal" / "flower" / "tree" / "bird" / "sport". */
  category: "animal" | "flower" | "tree" | "bird" | "sport";
  /** Symbol name in English. */
  nameEnglish: string;
  /** Symbol name in Urdu. */
  nameUrdu: string;
  /** Big visual emoji. */
  emoji: string;
  /** Short summary in English. */
  summaryEnglish: string;
  /** Short summary in Urdu. */
  summaryUrdu: string;
  /** Detailed Urdu description. */
  detailUrdu: string;
  /** Detailed English description. */
  detailEnglish: string;
  /** "Did you know" fun fact in Urdu. */
  funFactUrdu: string;
  /** "Did you know" fun fact in English. */
  funFactEnglish: string;
  /** Theme colour. */
  color: string;
}

export const SYMBOL_CARDS: SymbolCard[] = [
  {
    number: 1,
    category: "animal",
    nameEnglish: "Markhor",
    nameUrdu: "مارخور",
    emoji: "🐐",
    summaryEnglish: "National Animal — the spiral-horned wild goat",
    summaryUrdu: "قومی جانور — بل دار سینگوں والا جنگلی بکرا",
    detailUrdu:
      "مارخور پاکستان کا قومی جانور ہے۔ یہ ایک بڑا جنگلی بکرا ہے جس کے لمبے، بل دار سینگ ہوتے ہیں۔ یہ شمالی پاکستان کے بلند پہاڑوں — گلگت بلتستان، چترال، اور خیبر پختونخوا — میں رہتا ہے۔ مارخور کا مطلب ہے 'سانپ کھانے والا'۔",
    detailEnglish:
      "The Markhor is Pakistan's national animal. It's a large wild goat with long, spiral horns that live in the high mountains of northern Pakistan — Gilgit-Baltistan, Chitral, and Khyber Pakhtunkhwa. The name 'Markhor' means 'snake-eater' in Persian.",
    funFactUrdu:
      "بڑے مارخور کے سینگ 5 فٹ تک لمبے ہو سکتے ہیں! یہ پہاڑوں میں اتنی آسانی سے چڑھتا ہے کہ شکاری بھی اسے پکڑ نہیں پاتے۔",
    funFactEnglish:
      "A big Markhor's horns can be up to 5 feet long! It climbs mountains so easily that even hunters can rarely catch it.",
    color: "#92400E",
  },
  {
    number: 2,
    category: "flower",
    nameEnglish: "Jasmine",
    nameUrdu: "چنبیلی (یاسمین)",
    emoji: "🌼",
    summaryEnglish: "National Flower — white, fragrant, blooms at night",
    summaryUrdu: "قومی پھول — سفید، خوشبودار، رات کو کھلتا ہے",
    detailUrdu:
      "چنبیلی پاکستان کا قومی پھول ہے۔ اس کے چھوٹے سفید پھول رات کو کھلتے ہیں اور پوری فضا کو میٹھی خوشبو سے بھر دیتے ہیں۔ شادیوں اور مہمانوں کا استقبال کرتے وقت چنبیلی کے ہار پہنانا پاکستانی روایت کا حصہ ہے۔",
    detailEnglish:
      "Jasmine (Chambeli) is Pakistan's national flower. Its small white blossoms open at night and fill the air with sweet perfume. Wearing jasmine garlands at weddings and welcoming guests is part of Pakistani tradition.",
    funFactUrdu:
      "چنبیلی کا تیل سب سے قیمتی خوشبووں میں شامل ہوتا ہے۔ ایک کلو تیل بنانے کے لیے تقریباً 8,000 پھولوں کی ضرورت پڑتی ہے!",
    funFactEnglish:
      "Jasmine oil is one of the most precious perfume oils in the world. It takes about 8,000 flowers to make just one kilogram of oil!",
    color: "#15803D",
  },
  {
    number: 3,
    category: "tree",
    nameEnglish: "Deodar",
    nameUrdu: "دیودار",
    emoji: "🌲",
    summaryEnglish: "National Tree — the tall cedar of the Himalayas",
    summaryUrdu: "قومی درخت — ہمالیہ کا اونچا دیار",
    detailUrdu:
      "دیودار پاکستان کا قومی درخت ہے۔ یہ بہت اونچا اور لمبی عمر والا درخت ہے جو شمالی پاکستان کے پہاڑوں میں اگتا ہے۔ اس کی لکڑی بہت مضبوط اور خوشبودار ہوتی ہے، اسی لیے اسے گھر اور کشتیاں بنانے میں استعمال کیا جاتا ہے۔",
    detailEnglish:
      "Deodar is Pakistan's national tree. It is a tall, long-lived evergreen cedar that grows in the mountains of northern Pakistan. Its wood is very strong and fragrant, which is why it's used to build houses and boats.",
    funFactUrdu:
      "دیودار کے کچھ درخت 1,000 سال تک زندہ رہ سکتے ہیں اور 250 فٹ اونچے ہو سکتے ہیں۔ 'دیودار' سنسکرت کا لفظ ہے، اس کا مطلب ہے 'دیوتاؤں کی لکڑی'۔",
    funFactEnglish:
      "Some Deodar trees can live up to 1,000 years and grow as tall as 250 feet. 'Deodar' comes from Sanskrit and means 'wood of the gods'.",
    color: "#15803D",
  },
  {
    number: 4,
    category: "bird",
    nameEnglish: "Shaheen Falcon",
    nameUrdu: "شاہین",
    emoji: "🦅",
    summaryEnglish: "National Bird — the peregrine falcon",
    summaryUrdu: "قومی پرندہ — تیز رفتار شکاری پرندہ",
    detailUrdu:
      "شاہین پاکستان کا قومی پرندہ ہے۔ یہ ایک بہت ہی تیز شکاری پرندہ ہے جو پہاڑی علاقوں میں رہتا ہے۔ شاہین کی نگاہ بہت تیز ہوتی ہے اور یہ اڑتے ہوئے دوسرے پرندوں کا شکار کرتا ہے۔ علامہ اقبال نے اپنی شاعری میں شاہین کو نوجوان مسلمانوں کی علامت بنایا ہے۔",
    detailEnglish:
      "The Shaheen Falcon is Pakistan's national bird. It is a very fast bird of prey that lives in mountainous regions. Its eyesight is sharp and it hunts other birds in mid-air. Allama Iqbal used the Shaheen in his poetry as a symbol of strong, ambitious Muslim youth.",
    funFactUrdu:
      "شاہین دنیا کا سب سے تیز جانور ہے! جب وہ اپنے شکار پر جھپٹتا ہے، تو 320 کلومیٹر فی گھنٹہ تک کی رفتار پکڑ سکتا ہے۔",
    funFactEnglish:
      "The Shaheen (peregrine falcon) is the fastest animal in the world! When it dives at its prey, it can reach speeds of 320 km/h.",
    color: "#1E40AF",
  },
  {
    number: 5,
    category: "sport",
    nameEnglish: "Hockey",
    nameUrdu: "ہاکی",
    emoji: "🏑",
    summaryEnglish: "National Sport — Pakistan won 4 Hockey World Cups",
    summaryUrdu: "قومی کھیل — پاکستان نے 4 ورلڈ کپ جیتے",
    detailUrdu:
      "ہاکی پاکستان کا قومی کھیل ہے۔ پاکستان نے 4 ہاکی ورلڈ کپ (1971، 1978، 1982، 1994) جیتے ہیں — یہ کسی بھی ملک سے زیادہ ہیں! کرکٹ بھی پاکستان میں بہت مقبول ہے، لیکن سرکاری طور پر قومی کھیل ہاکی ہی ہے۔",
    detailEnglish:
      "Hockey is Pakistan's national sport. Pakistan has won 4 Hockey World Cups (1971, 1978, 1982, 1994) — more than any other country! Cricket is also extremely popular in Pakistan, but officially the national sport is hockey.",
    funFactUrdu:
      "پاکستان نے 3 اولمپک طلائی تمغے اور 3 ایشین گیمز طلائی تمغے ہاکی میں جیتے ہیں۔",
    funFactEnglish:
      "Pakistan has won 3 Olympic gold medals and 3 Asian Games gold medals in hockey.",
    color: "#15803D",
  },
];

export function masteryKey(cardNumber: number): string {
  return `pk_sym:${cardNumber}`;
}
