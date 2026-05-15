/**
 * Plants — 6-card primer on plant parts, what they need to grow,
 * how they make food, and the plants that matter to Pakistan.
 *
 * Standard Class 1-3 science syllabus.
 */

export interface PlantCard {
  /** Position 1..6. */
  number: number;
  /** English title. */
  titleEnglish: string;
  /** Urdu title. */
  titleUrdu: string;
  /** Visual emoji. */
  emoji: string;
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

export const PLANT_CARDS: PlantCard[] = [
  {
    number: 1,
    titleEnglish: "Parts of a Plant",
    titleUrdu: "پودے کے حصے",
    emoji: "🌱",
    summaryEnglish: "Roots, stem, leaves, flower, fruit, seed",
    summaryUrdu: "جڑیں، تنا، پتّے، پھول، پھل، بیج",
    detailEnglish:
      "Every plant has 6 main parts. The ROOTS grow downward to drink water from the soil. The STEM holds the plant up and carries water to the leaves. The LEAVES make food using sunlight. The FLOWER becomes the FRUIT, and inside the fruit are SEEDS that grow into new plants.",
    detailUrdu:
      "ہر پودے کے 6 اہم حصے ہوتے ہیں۔ جڑیں نیچے کی طرف جا کر مٹی سے پانی لیتی ہیں۔ تنا پودے کو سیدھا کھڑا رکھتا ہے اور پانی پتّوں تک پہنچاتا ہے۔ پتّے سورج کی روشنی سے کھانا بناتے ہیں۔ پھول پھل بنتا ہے، اور پھل کے اندر بیج ہوتے ہیں جن سے نئے پودے اُگتے ہیں۔",
    funFactEnglish:
      "The world's longest plant roots can grow over 60 metres down — deeper than a 20-storey building is tall!",
    funFactUrdu:
      "دنیا میں سب سے لمبی پودے کی جڑیں 60 میٹر سے زیادہ نیچے تک جا سکتی ہیں — یعنی 20 منزلہ عمارت سے بھی گہری!",
    color: "#15803D",
  },
  {
    number: 2,
    titleEnglish: "What Plants Need to Grow",
    titleUrdu: "پودوں کو بڑھنے کے لیے کیا چاہیے",
    emoji: "☀️",
    summaryEnglish: "Sunlight, water, air, and good soil — 4 essentials",
    summaryUrdu: "دھوپ، پانی، ہوا اور اچھی مٹی — 4 ضروری چیزیں",
    detailEnglish:
      "Plants are alive — just like us — and they need 4 things to grow strong. SUNLIGHT gives them energy. WATER keeps them fresh and helps them carry food. AIR (specifically carbon dioxide) helps them breathe. And SOIL gives them minerals (vitamins for plants). Take any one away, and the plant gets sick.",
    detailUrdu:
      "پودے زندہ چیزیں ہیں — ہماری طرح — اور انہیں مضبوط ہونے کے لیے 4 چیزیں چاہئیں۔ دھوپ سے توانائی ملتی ہے۔ پانی انہیں تازہ رکھتا ہے اور خوراک پہنچاتا ہے۔ ہوا (خاص طور پر کاربن ڈائی آکسائیڈ) انہیں سانس لینے میں مدد دیتی ہے۔ اور مٹی سے معدنیات (پودوں کے وٹامن) ملتی ہیں۔ ایک بھی چیز کم ہو تو پودا بیمار ہو جاتا ہے۔",
    funFactEnglish:
      "A plant kept in total darkness for a few days turns yellow and weak — because without sunlight, it can't make food!",
    funFactUrdu:
      "اگر پودے کو کچھ دن بالکل اندھیرے میں رکھا جائے تو وہ پیلا اور کمزور ہو جاتا ہے — کیونکہ بغیر دھوپ کے وہ کھانا نہیں بنا سکتا!",
    color: "#CA8A04",
  },
  {
    number: 3,
    titleEnglish: "Life Cycle of a Plant",
    titleUrdu: "پودے کی زندگی کا چکر",
    emoji: "🌳",
    summaryEnglish: "Seed → sprout → plant → flower → fruit → seed again",
    summaryUrdu: "بیج → پنیری → پودا → پھول → پھل → دوبارہ بیج",
    detailEnglish:
      "A plant's life is a circle. It starts as a SEED in the soil. The seed soaks up water and pops out a tiny SPROUT. The sprout grows leaves and becomes a young PLANT. The plant grows up and produces FLOWERS. The flowers turn into FRUIT, and inside the fruit are new SEEDS. Those seeds fall into the soil and the whole story starts again — that's how forests grow!",
    detailUrdu:
      "پودے کی زندگی ایک دائرہ ہے۔ یہ مٹی میں بیج سے شروع ہوتا ہے۔ بیج پانی پی کر ایک چھوٹی پنیری نکالتا ہے۔ پنیری پتّے اُگاتی ہے اور ایک نوجوان پودا بن جاتی ہے۔ پودا بڑا ہو کر پھول دیتا ہے۔ پھول پھل بن جاتے ہیں، اور پھل کے اندر نئے بیج ہوتے ہیں۔ یہ بیج مٹی میں گرتے ہیں اور پوری کہانی پھر سے شروع ہو جاتی ہے — اسی طرح جنگل بڑھتے ہیں!",
    funFactEnglish:
      "A single mango seed can grow into a tree that gives thousands of mangoes over its lifetime — and each mango has another seed inside!",
    funFactUrdu:
      "ایک آم کا بیج پوری زندگی میں ہزاروں آم دینے والا درخت بن سکتا ہے — اور ہر آم میں ایک اور بیج ہوتا ہے!",
    color: "#15803D",
  },
  {
    number: 4,
    titleEnglish: "Types of Plants",
    titleUrdu: "پودوں کی اقسام",
    emoji: "🌲",
    summaryEnglish: "Trees, shrubs, herbs, climbers, creepers",
    summaryUrdu: "درخت، جھاڑیاں، چھوٹے پودے، بیلیں، رینگنے والے پودے",
    detailEnglish:
      "Plants come in 5 main types. TREES are big and tall with a thick trunk (like mango or banyan). SHRUBS are smaller and bushy (like rose or jasmine). HERBS are short and soft (like mint or basil). CLIMBERS climb up walls or sticks (like grapevine). CREEPERS spread along the ground (like watermelon or pumpkin).",
    detailUrdu:
      "پودے 5 اہم اقسام میں آتے ہیں۔ درخت بڑے اور لمبے ہوتے ہیں جن کا تنا موٹا ہوتا ہے (جیسے آم یا برگد)۔ جھاڑیاں چھوٹی اور گھنی ہوتی ہیں (جیسے گلاب یا چنبیلی)۔ چھوٹے پودے نرم اور پست ہوتے ہیں (جیسے پودینہ یا تلسی)۔ بیلیں دیواروں یا چھڑیوں پر چڑھتی ہیں (جیسے انگور)۔ رینگنے والے پودے زمین پر پھیلتے ہیں (جیسے تربوز یا کدّو)۔",
    funFactEnglish:
      "The Banyan tree of Pakistan can spread so wide that a single tree looks like a whole small forest!",
    funFactUrdu:
      "پاکستان کا برگد کا درخت اتنا چوڑا پھیل سکتا ہے کہ ایک ہی درخت پورا چھوٹا جنگل لگتا ہے!",
    color: "#16A34A",
  },
  {
    number: 5,
    titleEnglish: "How Plants Make Food",
    titleUrdu: "پودے کھانا کیسے بناتے ہیں",
    emoji: "🍃",
    summaryEnglish: "Photosynthesis — sunlight + water + air = food",
    summaryUrdu: "ضیائی تالیف — دھوپ + پانی + ہوا = کھانا",
    detailEnglish:
      "This is the coolest plant magic — it's called PHOTOSYNTHESIS. Plants take in sunlight (with their leaves), water (with their roots), and air (specifically a gas called carbon dioxide). They mix all three together inside the leaves to make sugar — that's their food! And they release oxygen as a gift to us. So when you breathe oxygen, thank a plant — they made it for you.",
    detailUrdu:
      "یہ پودوں کا سب سے زبردست جادو ہے — اسے 'ضیائی تالیف' (photosynthesis) کہتے ہیں۔ پودے دھوپ (پتّوں سے)، پانی (جڑوں سے) اور ہوا (خاص طور پر کاربن ڈائی آکسائیڈ گیس) لیتے ہیں۔ پتّوں کے اندر یہ تینوں ملا کر شکر بناتے ہیں — یہی ان کا کھانا ہے! اور وہ ہمیں تحفے میں آکسیجن دیتے ہیں۔ تو جب تم آکسیجن میں سانس لیتے ہو، پودوں کا شکریہ ادا کرو — انہوں نے یہ تمہارے لیے بنائی!",
    funFactEnglish:
      "One large tree gives enough oxygen for 2 people every day — Allah made plants and people perfect partners.",
    funFactUrdu:
      "ایک بڑا درخت روزانہ 2 لوگوں کے لیے آکسیجن بناتا ہے — اللّٰہ نے پودوں اور انسانوں کو بہترین ساتھی بنایا ہے۔",
    color: "#0F766E",
  },
  {
    number: 6,
    titleEnglish: "Plants of Pakistan",
    titleUrdu: "پاکستان کے پودے",
    emoji: "🥭",
    summaryEnglish: "Wheat, rice, cotton, mango — what Pakistan grows",
    summaryUrdu: "گندم، چاول، کپاس، آم — پاکستان کی فصلیں",
    detailEnglish:
      "Pakistan is a farming country. WHEAT (gandum) is the most important crop — we eat it as roti every day. RICE (chawal) is the second most-eaten food. COTTON (kapas) is what our clothes are made from. MANGO (aam) is the national fruit — Pakistan is famous for the world's sweetest mangoes! Other important plants: sugarcane (ganna), maize (makai), and jasmine (chambeli — the national flower).",
    detailUrdu:
      "پاکستان ایک زرعی ملک ہے۔ گندم سب سے اہم فصل ہے — ہم روزانہ روٹی کھاتے ہیں۔ چاول دوسرا سب سے زیادہ کھایا جانے والا کھانا ہے۔ کپاس سے ہمارے کپڑے بنتے ہیں۔ آم قومی پھل ہے — پاکستان دنیا کے سب سے میٹھے آموں کے لیے مشہور ہے! دیگر اہم پودے: گنّا، مکئی، اور چنبیلی (قومی پھول)۔",
    funFactEnglish:
      "Pakistan is the world's 5th-largest mango grower. Sindhri, Chaunsa, and Anwar Ratol are 3 famous Pakistani mango types.",
    funFactUrdu:
      "پاکستان آم اُگانے میں دنیا میں پانچویں نمبر پر ہے۔ سندھڑی، چونسا اور انور رٹول 3 مشہور پاکستانی آم ہیں۔",
    color: "#EAB308",
  },
];

export function masteryKey(cardNumber: number): string {
  return `sci_plant:${cardNumber}`;
}
