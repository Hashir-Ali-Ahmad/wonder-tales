/**
 * My Body — 10 main body parts every Class 1-3 Pakistani kid learns.
 *
 * Each card carries: English + Urdu names, a kid-friendly function
 * description, and a "Did you know" fun fact. Standard primary-school
 * science syllabus content.
 */

export interface BodyPart {
  /** Position 1..10 in the deck. */
  number: number;
  /** English name. */
  nameEnglish: string;
  /** Urdu name. */
  nameUrdu: string;
  /** Visual emoji. */
  emoji: string;
  /** What this body part does — kid version (English). */
  functionEnglish: string;
  /** Same in Urdu. */
  functionUrdu: string;
  /** Care tip (English). */
  careEnglish: string;
  /** Care tip (Urdu). */
  careUrdu: string;
  /** Did-you-know fun fact (English). */
  funFactEnglish: string;
  /** Same in Urdu. */
  funFactUrdu: string;
  /** Theme colour. */
  color: string;
}

export const BODY_PARTS: BodyPart[] = [
  {
    number: 1,
    nameEnglish: "Head",
    nameUrdu: "سر",
    emoji: "🧠",
    functionEnglish: "Holds the brain, which controls everything you think, feel, and do.",
    functionUrdu: "سر میں دماغ ہوتا ہے، جو تمہاری ہر سوچ، احساس اور حرکت کو کنٹرول کرتا ہے۔",
    careEnglish: "Wear a helmet on the bike, and don't bang it!",
    careUrdu: "سائیکل پر ہیلمٹ پہنو، اور سر کو ٹکّر سے بچاؤ!",
    funFactEnglish:
      "Your brain has about 86 billion tiny cells called neurons — more than the number of stars in our galaxy!",
    funFactUrdu:
      "تمہارے دماغ میں تقریباً 86 ارب چھوٹے خلیے ہیں جنہیں 'نیورون' کہتے ہیں — ہماری کہکشاں کے ستاروں سے بھی زیادہ!",
    color: "#DC2626",
  },
  {
    number: 2,
    nameEnglish: "Eyes",
    nameUrdu: "آنکھیں",
    emoji: "👀",
    functionEnglish: "Help you see colours, shapes, and the people you love.",
    functionUrdu: "آنکھیں تمہیں رنگ، شکلیں اور اپنے پیاروں کو دیکھنے میں مدد دیتی ہیں۔",
    careEnglish: "Don't stare at screens too long. Eat carrots — they have Vitamin A.",
    careUrdu: "سکرین کو زیادہ دیر تک نہ دیکھو۔ گاجر کھاؤ — اس میں وٹامن اے ہوتا ہے۔",
    funFactEnglish: "You blink about 15-20 times every minute — that's over 20,000 blinks a day!",
    funFactUrdu: "تم ہر منٹ میں 15-20 بار پلک جھپکاتے ہو — یعنی روز 20,000 سے زیادہ بار!",
    color: "#0EA5E9",
  },
  {
    number: 3,
    nameEnglish: "Ears",
    nameUrdu: "کان",
    emoji: "👂",
    functionEnglish: "Let you hear music, voices, birds, and the world around you.",
    functionUrdu: "کان موسیقی، آوازیں، پرندے اور اپنے ارد گرد کی دنیا سننے میں مدد دیتے ہیں۔",
    careEnglish: "Don't listen to loud sounds. Never poke anything inside your ear.",
    careUrdu: "اونچی آواز سے بچو۔ کان میں کوئی چیز مت ڈالو۔",
    funFactEnglish: "Your ears keep growing your whole life — even when the rest of you stops growing!",
    funFactUrdu: "تمہارے کان زندگی بھر بڑھتے رہتے ہیں — جب باقی جسم بڑھنا چھوڑ دے، تب بھی!",
    color: "#7C3AED",
  },
  {
    number: 4,
    nameEnglish: "Nose",
    nameUrdu: "ناک",
    emoji: "👃",
    functionEnglish: "Helps you breathe and smell yummy food, flowers, and rain.",
    functionUrdu: "ناک سانس لینے میں اور کھانے، پھولوں اور بارش کی خوشبو سونگھنے میں مدد دیتی ہے۔",
    careEnglish: "Cover your nose with a tissue when you sneeze. Don't put fingers up!",
    careUrdu: "چھینکتے وقت ناک کو ٹشو سے ڈھانپو۔ ناک میں انگلی نہ ڈالو!",
    funFactEnglish: "You can recognise about 1 trillion different smells — your nose is amazing!",
    funFactUrdu: "تم تقریباً ایک ٹریلین مختلف خوشبوؤں کو پہچان سکتے ہو — تمہاری ناک کمال کی ہے!",
    color: "#EA580C",
  },
  {
    number: 5,
    nameEnglish: "Mouth & Tongue",
    nameUrdu: "منہ اور زبان",
    emoji: "👅",
    functionEnglish: "Helps you eat, talk, sing, and taste sweet, salty, sour, and bitter food.",
    functionUrdu: "منہ کھانے، بات کرنے، گانے، اور میٹھا، نمکین، کھٹّا اور کڑوا چکھنے میں مدد دیتا ہے۔",
    careEnglish: "Brush your teeth twice a day. Drink water.",
    careUrdu: "دن میں دو بار دانت صاف کرو۔ خوب پانی پیو۔",
    funFactEnglish:
      "Your tongue has about 10,000 taste buds — tiny bumps that send 'taste signals' to your brain!",
    funFactUrdu:
      "تمہاری زبان پر تقریباً 10,000 ذائقہ پہچاننے والے خلیے ہوتے ہیں جو دماغ کو ذائقے کا 'سگنل' بھیجتے ہیں!",
    color: "#DB2777",
  },
  {
    number: 6,
    nameEnglish: "Teeth",
    nameUrdu: "دانت",
    emoji: "🦷",
    functionEnglish: "Help you chew food into small pieces so your tummy can digest it.",
    functionUrdu: "دانت کھانے کو چھوٹے ٹکڑوں میں چبانے میں مدد دیتے ہیں تاکہ پیٹ اسے ہضم کر سکے۔",
    careEnglish: "Brush twice a day, especially after sweets. Less sugar = stronger teeth.",
    careUrdu: "دن میں دو بار دانت صاف کرو، خاص طور پر مٹھائی کے بعد۔ کم چینی = مضبوط دانت۔",
    funFactEnglish:
      "Kids have 20 'milk teeth' that fall out and are replaced by 32 adult teeth.",
    funFactUrdu: "بچوں کے 20 'دودھ کے دانت' ہوتے ہیں، جو گرنے کے بعد 32 پکّے دانتوں سے بدل جاتے ہیں۔",
    color: "#F5C84B",
  },
  {
    number: 7,
    nameEnglish: "Hands",
    nameUrdu: "ہاتھ",
    emoji: "🤲",
    functionEnglish: "Hold things, write, eat, draw, and clap when you're happy!",
    functionUrdu: "ہاتھ چیزیں پکڑنے، لکھنے، کھانا کھانے، تصویر بنانے اور خوشی میں تالیاں بجانے میں مدد دیتے ہیں۔",
    careEnglish: "Wash with soap before eating and after the bathroom. Trim your nails.",
    careUrdu: "کھانے سے پہلے اور باتھ روم کے بعد صابن سے ہاتھ دھوؤ۔ ناخن کاٹو۔",
    funFactEnglish: "Each hand has 27 bones — that's a quarter of all the bones in your whole body!",
    funFactUrdu: "ایک ہاتھ میں 27 ہڈیاں ہوتی ہیں — یہ پورے جسم کی ہڈیوں کا ایک چوتھائی ہے!",
    color: "#0F766E",
  },
  {
    number: 8,
    nameEnglish: "Legs & Feet",
    nameUrdu: "ٹانگیں اور پاؤں",
    emoji: "🦵",
    functionEnglish: "Take you everywhere — walking, running, jumping, climbing!",
    functionUrdu: "ٹانگیں اور پاؤں تمہیں ہر جگہ لے جاتے ہیں — چلنے، دوڑنے، کودنے اور چڑھنے میں۔",
    careEnglish: "Wear shoes outside. Move around every day — sitting too long isn't good.",
    careUrdu: "باہر جاتے وقت جوتے پہنو۔ روزانہ حرکت کرو — زیادہ دیر بیٹھنا ٹھیک نہیں۔",
    funFactEnglish: "Your foot has 26 bones, 33 joints, and over 100 muscles, tendons, and ligaments!",
    funFactUrdu:
      "ایک پاؤں میں 26 ہڈیاں، 33 جوڑ اور 100 سے زیادہ پٹھّے اور رگیں ہوتی ہیں!",
    color: "#1D4ED8",
  },
  {
    number: 9,
    nameEnglish: "Heart",
    nameUrdu: "دل",
    emoji: "❤️",
    functionEnglish: "Pumps blood to every part of your body, day and night, without stopping.",
    functionUrdu: "دل دن رات بغیر رکے تمہارے جسم کے ہر حصے کو خون پہنچاتا ہے۔",
    careEnglish: "Eat fruits and vegetables. Run and play every day. Sleep early.",
    careUrdu: "پھل اور سبزیاں کھاؤ۔ روز دوڑو اور کھیلو۔ جلدی سو جاؤ۔",
    funFactEnglish: "Your heart beats about 100,000 times every day — even while you sleep!",
    funFactUrdu: "تمہارا دل روز تقریباً 1 لاکھ بار دھڑکتا ہے — تمہاری نیند میں بھی!",
    color: "#E11D48",
  },
  {
    number: 10,
    nameEnglish: "Lungs",
    nameUrdu: "پھیپھڑے",
    emoji: "🫁",
    functionEnglish: "Take in fresh oxygen when you breathe in, and push out used air when you breathe out.",
    functionUrdu: "سانس لیتے وقت تازہ آکسیجن لیتے ہیں اور سانس چھوڑتے وقت استعمال شدہ ہوا باہر نکالتے ہیں۔",
    careEnglish: "Breathe fresh air. Don't go near smoke. Exercise to make lungs strong.",
    careUrdu: "تازہ ہوا میں سانس لو۔ دھوئیں سے دور رہو۔ ورزش کرو تاکہ پھیپھڑے مضبوط ہوں۔",
    funFactEnglish:
      "If you spread your lungs out flat, they'd cover a whole tennis court — and you have TWO of them!",
    funFactUrdu:
      "اگر تمہارے پھیپھڑوں کو کھول کر بچھا دیا جائے، تو وہ ایک پورے ٹینس کورٹ کو ڈھانپ لیں — اور تمہارے پاس دو ہیں!",
    color: "#0891B2",
  },
];

export function masteryKey(cardNumber: number): string {
  return `sci_body:${cardNumber}`;
}
