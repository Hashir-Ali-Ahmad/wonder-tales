/**
 * Animals & Habitats — 7 cards covering where different animals live
 * and how they adapt to their environment. Standard Class 1-3 science
 * content showing the diversity of life around us.
 */

export interface HabitatCard {
  /** Position 1..7. */
  number: number;
  /** Habitat name in English. */
  habitatEnglish: string;
  /** Habitat name in Urdu. */
  habitatUrdu: string;
  /** Visual emoji. */
  emoji: string;
  /** Short summary in English. */
  summaryEnglish: string;
  /** Same in Urdu. */
  summaryUrdu: string;
  /** Animals that live here — each with English+Urdu names and emoji. */
  animals: Array<{
    nameEnglish: string;
    nameUrdu: string;
    emoji: string;
    fact: string;
  }>;
  /** Detailed habitat description (English). */
  detailEnglish: string;
  /** Same in Urdu. */
  detailUrdu: string;
  /** Theme colour. */
  color: string;
}

export const HABITATS: HabitatCard[] = [
  {
    number: 1,
    habitatEnglish: "Farm",
    habitatUrdu: "گاؤں / فارم",
    emoji: "🚜",
    summaryEnglish: "Where farmers raise animals for milk, eggs, meat, and wool",
    summaryUrdu: "جہاں کسان جانوروں سے دودھ، انڈے، گوشت اور اون حاصل کرتے ہیں",
    animals: [
      { nameEnglish: "Cow", nameUrdu: "گائے", emoji: "🐄", fact: "Gives us milk" },
      { nameEnglish: "Sheep", nameUrdu: "بھیڑ", emoji: "🐑", fact: "Gives us wool" },
      { nameEnglish: "Chicken", nameUrdu: "مرغی", emoji: "🐔", fact: "Lays eggs" },
      { nameEnglish: "Goat", nameUrdu: "بکری", emoji: "🐐", fact: "Gives milk + meat" },
      { nameEnglish: "Horse", nameUrdu: "گھوڑا", emoji: "🐴", fact: "Helps carry loads" },
    ],
    detailEnglish:
      "Farm animals live in barns, sheds, and open fields. People look after them by giving them food, water, and shelter. In return, the animals give us many useful things. In Pakistan, most villages have these animals — they're part of daily life.",
    detailUrdu:
      "فارم کے جانور اصطبل، باڑے اور کھلے کھیتوں میں رہتے ہیں۔ لوگ انہیں کھانا، پانی اور پناہ گاہ دیتے ہیں۔ بدلے میں یہ جانور ہمیں بہت سی مفید چیزیں دیتے ہیں۔ پاکستان کے زیادہ تر گاؤں میں یہ جانور ہوتے ہیں — یہ روز مرّہ زندگی کا حصہ ہیں۔",
    color: "#CA8A04",
  },
  {
    number: 2,
    habitatEnglish: "Jungle / Forest",
    habitatUrdu: "جنگل",
    emoji: "🌳",
    summaryEnglish: "Where wild animals live among trees, hidden from people",
    summaryUrdu: "جہاں جنگلی جانور درختوں کے درمیان لوگوں سے چھپ کر رہتے ہیں",
    animals: [
      { nameEnglish: "Tiger", nameUrdu: "شیر", emoji: "🐅", fact: "King of the jungle in Asia" },
      { nameEnglish: "Elephant", nameUrdu: "ہاتھی", emoji: "🐘", fact: "Largest land animal" },
      { nameEnglish: "Monkey", nameUrdu: "بندر", emoji: "🐒", fact: "Swings tree to tree" },
      { nameEnglish: "Deer", nameUrdu: "ہرن", emoji: "🦌", fact: "Very fast runner" },
      { nameEnglish: "Snake", nameUrdu: "سانپ", emoji: "🐍", fact: "Slithers on the ground" },
    ],
    detailEnglish:
      "Jungles are wet, green places full of trees. Animals there have adapted to climb, hide, and hunt. Some are predators (hunters like tigers) and some are prey (food, like deer). The food chain keeps the jungle alive.",
    detailUrdu:
      "جنگل گیلے، ہرے بھرے علاقے ہیں جو درختوں سے بھرپور ہیں۔ یہاں کے جانوروں کو چڑھنے، چھپنے اور شکار کرنے کی صلاحیتیں ملی ہیں۔ کچھ شکاری ہیں (جیسے شیر) اور کچھ شکار ہیں (جیسے ہرن)۔ غذائی زنجیر جنگل کو زندہ رکھتی ہے۔",
    color: "#15803D",
  },
  {
    number: 3,
    habitatEnglish: "Ocean / Sea",
    habitatUrdu: "سمندر",
    emoji: "🌊",
    summaryEnglish: "Salt-water world full of fish, whales, and corals",
    summaryUrdu: "نمکین پانی کی دنیا — مچھلیاں، وہیل اور مرجان",
    animals: [
      { nameEnglish: "Fish", nameUrdu: "مچھلی", emoji: "🐟", fact: "Breathes through gills" },
      { nameEnglish: "Whale", nameUrdu: "وہیل", emoji: "🐋", fact: "Largest animal on Earth" },
      { nameEnglish: "Dolphin", nameUrdu: "ڈولفن", emoji: "🐬", fact: "Very smart and friendly" },
      { nameEnglish: "Octopus", nameUrdu: "آکٹوپس", emoji: "🐙", fact: "Has 8 arms and 3 hearts!" },
      { nameEnglish: "Shark", nameUrdu: "شارک", emoji: "🦈", fact: "Top ocean hunter" },
    ],
    detailEnglish:
      "The ocean covers most of Earth (71%)! Fish have fins to swim and gills to breathe underwater. Pakistan has a coast on the Arabian Sea — Karachi, Gwadar, and Pasni are sea-side cities full of fishermen.",
    detailUrdu:
      "سمندر زمین کے زیادہ تر حصے کو ڈھانپتا ہے (71%)! مچھلیوں کے پاس تیرنے کے لیے پر ہوتے ہیں اور پانی میں سانس لینے کے لیے گلپھڑے۔ پاکستان کا ساحل بحیرۂ عرب سے ملتا ہے — کراچی، گوادر اور پسنی ساحلی شہر ہیں جہاں ماہی گیر رہتے ہیں۔",
    color: "#0891B2",
  },
  {
    number: 4,
    habitatEnglish: "Desert",
    habitatUrdu: "صحرا",
    emoji: "🏜️",
    summaryEnglish: "Dry, hot place — little water, lots of sand",
    summaryUrdu: "خشک، گرم علاقہ — پانی کم، ریت بہت",
    animals: [
      { nameEnglish: "Camel", nameUrdu: "اونٹ", emoji: "🐪", fact: "Stores water in its hump" },
      { nameEnglish: "Scorpion", nameUrdu: "بچھّو", emoji: "🦂", fact: "Hunts at night when it's cool" },
      { nameEnglish: "Lizard", nameUrdu: "چھپکلی", emoji: "🦎", fact: "Soaks up sun to warm up" },
      { nameEnglish: "Eagle", nameUrdu: "عقاب", emoji: "🦅", fact: "Hunts from high in the sky" },
    ],
    detailEnglish:
      "Deserts get very little rain. Animals here need to handle extreme heat and find water in unusual ways. Camels are perfect for the desert — they can go a week without water. Pakistan has the Thar Desert in Sindh and the Cholistan Desert in Punjab.",
    detailUrdu:
      "صحراؤں میں بہت کم بارش ہوتی ہے۔ یہاں کے جانوروں کو شدید گرمی برداشت کرنی پڑتی ہے اور پانی ڈھونڈنے کے انوکھے طریقے استعمال کرنے ہوتے ہیں۔ اونٹ صحرا کے لیے بہترین ہے — یہ ایک ہفتے تک بغیر پانی کے رہ سکتا ہے۔ پاکستان میں سندھ کا تھر اور پنجاب کا چولستان صحرا ہیں۔",
    color: "#B45309",
  },
  {
    number: 5,
    habitatEnglish: "Sky / Air",
    habitatUrdu: "آسمان",
    emoji: "🦋",
    summaryEnglish: "The world above us — where birds and insects fly",
    summaryUrdu: "ہمارے اوپر کی دنیا — جہاں پرندے اور کیڑے اڑتے ہیں",
    animals: [
      { nameEnglish: "Sparrow", nameUrdu: "چڑیا", emoji: "🐦", fact: "Common in Pakistani gardens" },
      { nameEnglish: "Parrot", nameUrdu: "طوطا", emoji: "🦜", fact: "Can copy human voices!" },
      { nameEnglish: "Pigeon", nameUrdu: "کبوتر", emoji: "🕊️", fact: "Symbol of peace" },
      { nameEnglish: "Shaheen falcon", nameUrdu: "شاہین", emoji: "🦅", fact: "Pakistan's national bird" },
      { nameEnglish: "Butterfly", nameUrdu: "تتلی", emoji: "🦋", fact: "Was a caterpillar before!" },
    ],
    detailEnglish:
      "Birds and flying insects rule the sky. Birds have hollow bones to be lighter for flying, and feathers to stay warm. Some birds fly thousands of kilometres each year — like cranes that visit Pakistan in winter.",
    detailUrdu:
      "پرندے اور اڑنے والے کیڑے آسمان کے بادشاہ ہیں۔ پرندوں کی ہڈیاں کھوکھلی ہوتی ہیں تاکہ اڑنے میں ہلکے رہیں، اور پر گرم رکھنے کے لیے۔ کچھ پرندے ہر سال ہزاروں کلومیٹر اڑتے ہیں — جیسے کرنیں جو سردیوں میں پاکستان آتی ہیں۔",
    color: "#1D4ED8",
  },
  {
    number: 6,
    habitatEnglish: "Polar / Cold Places",
    habitatUrdu: "قطبی / برفانی علاقے",
    emoji: "🧊",
    summaryEnglish: "Freezing-cold places at the top and bottom of the Earth",
    summaryUrdu: "زمین کے سب سے ٹھنڈے علاقے — قطبِ شمالی اور قطبِ جنوبی",
    animals: [
      { nameEnglish: "Polar bear", nameUrdu: "قطبی ریچھ", emoji: "🐻‍❄️", fact: "Thick fur keeps it warm" },
      { nameEnglish: "Penguin", nameUrdu: "پینگوئن", emoji: "🐧", fact: "Can't fly, but swims fast" },
      { nameEnglish: "Seal", nameUrdu: "سیل", emoji: "🦭", fact: "Lives on land and in icy water" },
      { nameEnglish: "Snowy owl", nameUrdu: "برفانی الو", emoji: "🦉", fact: "White feathers for camouflage" },
    ],
    detailEnglish:
      "The North Pole (Arctic) and South Pole (Antarctica) are freezing cold all year. Animals here have thick fur or feathers and lots of body fat to stay warm. Pakistan's far north — Skardu and Khunjerab — also has snow leopards living in icy mountains.",
    detailUrdu:
      "قطبِ شمالی (آرکٹک) اور قطبِ جنوبی (انٹارکٹیکا) سال بھر شدید ٹھنڈے رہتے ہیں۔ یہاں کے جانوروں کے گاڑھے بال یا پر ہوتے ہیں اور موٹی چربی، تاکہ گرم رہیں۔ پاکستان کے انتہائی شمال میں — سکردو اور خنجراب میں — برفیلے چیتے بھی پہاڑوں پر رہتے ہیں۔",
    color: "#0EA5E9",
  },
  {
    number: 7,
    habitatEnglish: "Pets at Home",
    habitatUrdu: "گھریلو پالتو جانور",
    emoji: "🏠",
    summaryEnglish: "Animals that live with us and become family",
    summaryUrdu: "وہ جانور جو ہمارے ساتھ گھر میں رہتے ہیں اور خاندان کا حصہ بن جاتے ہیں",
    animals: [
      { nameEnglish: "Cat", nameUrdu: "بلّی", emoji: "🐈", fact: "Sleeps 12-16 hours a day" },
      { nameEnglish: "Dog", nameUrdu: "کتّا", emoji: "🐕", fact: "Loyal friend, smells 40× better than us" },
      { nameEnglish: "Rabbit", nameUrdu: "خرگوش", emoji: "🐇", fact: "Loves to hop and eat carrots" },
      { nameEnglish: "Fish (aquarium)", nameUrdu: "ایکویریم مچھلی", emoji: "🐠", fact: "Lives in a glass tank at home" },
      { nameEnglish: "Parrot", nameUrdu: "طوطا", emoji: "🦜", fact: "Can learn to say 'Assalamu alaikum'!" },
    ],
    detailEnglish:
      "Pets need love, food, water, and a safe place to sleep. Looking after a pet teaches responsibility. In Islam, kindness to animals is important — the Prophet ﷺ said showing mercy to animals brings Allah's mercy on you (Bukhari 2363).",
    detailUrdu:
      "پالتو جانوروں کو محبت، کھانا، پانی اور سونے کی محفوظ جگہ چاہیے۔ پالتو جانور کی دیکھ بھال ذمہ داری سکھاتی ہے۔ اسلام میں جانوروں پر رحم کرنا اہم ہے — نبی ﷺ نے فرمایا کہ جانوروں پر رحم کرنے سے اللّٰہ کی رحمت ملتی ہے (بخاری 2363)۔",
    color: "#DB2777",
  },
];

export function masteryKey(cardNumber: number): string {
  return `sci_animal:${cardNumber}`;
}
