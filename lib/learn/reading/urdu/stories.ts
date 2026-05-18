/**
 * Urdu Read-Along Mini Stories — Module 7 of the Urdu Reading
 * Ladder, closes the Urdu column.
 *
 * 5 short Urdu stories (3-4 sentences each) themed around Pakistani-
 * Muslim family life: my mom, my Pakistan, the cat and the moon,
 * Bismillah, the Eid moon. Each sentence is read with karaoke word
 * highlighting in Nastaliq. After every story, 2 comprehension
 * questions test understanding.
 *
 * Sentences are kept short (3-5 words) so kids who came up through
 * M1-M6 of the Urdu ladder can decode every word.
 */

export interface UrduComprehensionQ {
  prompt: string;
  options: string[];
  answer: string;
}

export interface UrduStory {
  number: number;
  title: string;
  titleEnglish: string;
  emoji: string;
  sentences: string[];
  sentencesEnglish: string[];
  questions: UrduComprehensionQ[];
  color: string;
}

export const URDU_STORIES: UrduStory[] = [
  {
    number: 1,
    title: "میری ماں",
    titleEnglish: "My Mom",
    emoji: "👩",
    color: "#DC2626",
    sentences: [
      "میری ماں بہت اچھی ہیں۔",
      "وہ گرم چائے بناتی ہیں۔",
      "میں ماں سے پیار کرتا ہوں۔",
    ],
    sentencesEnglish: [
      "My mom is very kind.",
      "She makes hot tea.",
      "I love my mom.",
    ],
    questions: [
      {
        prompt: "ماں کیا بناتی ہیں؟",
        options: ["چائے", "کھانا", "روٹی", "پانی"],
        answer: "چائے",
      },
      {
        prompt: "ماں کیسی ہیں؟",
        options: ["تیز", "اچھی", "بری", "ٹھنڈی"],
        answer: "اچھی",
      },
    ],
  },
  {
    number: 2,
    title: "میری بلّی",
    titleEnglish: "My Cat",
    emoji: "🐱",
    color: "#F59E0B",
    sentences: [
      "میرے پاس ایک بلّی ہے۔",
      "بلّی چھوٹی اور سفید ہے۔",
      "بلّی دودھ پیتی ہے۔",
    ],
    sentencesEnglish: [
      "I have a cat.",
      "The cat is small and white.",
      "The cat drinks milk.",
    ],
    questions: [
      {
        prompt: "بلّی کیسی ہے؟",
        options: ["چھوٹی", "بڑی", "نیلی", "گرم"],
        answer: "چھوٹی",
      },
      {
        prompt: "بلّی کیا پیتی ہے؟",
        options: ["دودھ", "پانی", "چائے", "شربت"],
        answer: "دودھ",
      },
    ],
  },
  {
    number: 3,
    title: "ہمارا پاکستان",
    titleEnglish: "Our Pakistan",
    emoji: "🇵🇰",
    color: "#15803D",
    sentences: [
      "پاکستان ہمارا وطن ہے۔",
      "پرچم سبز اور سفید ہے۔",
      "ہم اپنے وطن سے پیار کرتے ہیں۔",
    ],
    sentencesEnglish: [
      "Pakistan is our homeland.",
      "The flag is green and white.",
      "We love our homeland.",
    ],
    questions: [
      {
        prompt: "پرچم کے رنگ کیا ہیں؟",
        options: ["سبز اور سفید", "سرخ اور نیلا", "پیلا اور سیاہ", "نارنجی"],
        answer: "سبز اور سفید",
      },
      {
        prompt: "پاکستان کیا ہے؟",
        options: ["ہمارا وطن", "ایک شہر", "ایک کتاب", "ایک گھر"],
        answer: "ہمارا وطن",
      },
    ],
  },
  {
    number: 4,
    title: "بسم اللّٰہ",
    titleEnglish: "Bismillah",
    emoji: "🤲",
    color: "#0F766E",
    sentences: [
      "ہم کھانے سے پہلے بسم اللّٰہ کہتے ہیں۔",
      "ماں نے کھانا بنایا ہے۔",
      "ہم اللّٰہ کا شکر ادا کرتے ہیں۔",
    ],
    sentencesEnglish: [
      "We say Bismillah before food.",
      "Mom has cooked the food.",
      "We thank Allah.",
    ],
    questions: [
      {
        prompt: "کھانے سے پہلے کیا کہتے ہیں؟",
        options: ["بسم اللّٰہ", "السلام علیکم", "خدا حافظ", "شکریہ"],
        answer: "بسم اللّٰہ",
      },
      {
        prompt: "کھانا کس نے بنایا؟",
        options: ["ماں", "ابّو", "دادی", "بہن"],
        answer: "ماں",
      },
    ],
  },
  {
    number: 5,
    title: "عید کا چاند",
    titleEnglish: "The Eid Moon",
    emoji: "🌙",
    color: "#7C3AED",
    sentences: [
      "آج عید کا چاند نکلا ہے۔",
      "سب بہت خوش ہیں۔",
      "کل عید ہے، نئے کپڑے پہنیں گے۔",
    ],
    sentencesEnglish: [
      "Today the Eid moon has risen.",
      "Everyone is very happy.",
      "Tomorrow is Eid, we'll wear new clothes.",
    ],
    questions: [
      {
        prompt: "آج کیا نکلا ہے؟",
        options: ["چاند", "سورج", "بارش", "ہوا"],
        answer: "چاند",
      },
      {
        prompt: "کل کیا ہے؟",
        options: ["عید", "سکول", "چھٹی", "بازار"],
        answer: "عید",
      },
    ],
  },
];

export function masteryKey(n: number): string {
  return `read_story_ur:${n}`;
}
