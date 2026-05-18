/**
 * Read-Along Mini Stories — Module 7 of the English Reading Ladder.
 *
 * 10 short bilingual stories (3-5 sentences each) themed around the
 * Pakistani-Muslim family world: my family, my pet, my mom's tea,
 * the Pakistan flag, Bismillah at meals. Each story is read with
 * karaoke word-highlighting so the kid can follow along + build the
 * sight-to-sound mapping the previous 6 modules trained.
 *
 * After every story, 2 comprehension questions ensure the kid was
 * understanding, not just listening. Wrong answers don't punish —
 * they reveal the correct answer and the kid taps to acknowledge.
 */

export interface ComprehensionQ {
  prompt: string;
  options: string[];
  /** Correct option, must match one of `options` exactly. */
  answer: string;
}

export interface ReadingStory {
  /** Position 1..10. */
  number: number;
  /** Story title in English. */
  title: string;
  /** Title in Urdu. */
  titleUrdu: string;
  /** Big emoji for the title card. */
  emoji: string;
  /** Sentences in reading order — each shown with karaoke highlight. */
  sentences: string[];
  /** Urdu translation of each sentence, indexed-paired with sentences. */
  sentencesUrdu: string[];
  /** 2 comprehension questions per story. */
  questions: ComprehensionQ[];
  /** Theme colour. */
  color: string;
}

export const STORIES: ReadingStory[] = [
  {
    number: 1,
    title: "My Family",
    titleUrdu: "میرا خاندان",
    emoji: "👨‍👩‍👧",
    color: "#DC2626",
    sentences: [
      "I love my family.",
      "My mom is kind.",
      "My dad is tall.",
      "We are happy at home.",
    ],
    sentencesUrdu: [
      "میں اپنے خاندان سے پیار کرتا ہوں۔",
      "میری امّی نرم دل ہیں۔",
      "میرے ابّو لمبے ہیں۔",
      "ہم گھر میں خوش ہیں۔",
    ],
    questions: [
      {
        prompt: "Who is kind?",
        options: ["mom", "dad", "cat", "bird"],
        answer: "mom",
      },
      {
        prompt: "Where are we happy?",
        options: ["school", "home", "park", "shop"],
        answer: "home",
      },
    ],
  },
  {
    number: 2,
    title: "My Cat",
    titleUrdu: "میری بلّی",
    emoji: "🐱",
    color: "#F59E0B",
    sentences: [
      "I have a cat.",
      "The cat is small.",
      "It is black and white.",
      "It loves to sleep.",
    ],
    sentencesUrdu: [
      "میرے پاس ایک بلّی ہے۔",
      "بلّی چھوٹی ہے۔",
      "یہ کالی اور سفید ہے۔",
      "اسے سونا پسند ہے۔",
    ],
    questions: [
      {
        prompt: "What colour is the cat?",
        options: ["red", "blue", "black and white", "green"],
        answer: "black and white",
      },
      {
        prompt: "What does the cat love?",
        options: ["sleep", "swim", "fly", "drink"],
        answer: "sleep",
      },
    ],
  },
  {
    number: 3,
    title: "The Hen",
    titleUrdu: "مرغی",
    emoji: "🐔",
    color: "#16A34A",
    sentences: [
      "Mom has a hen.",
      "The hen is brown.",
      "It gives six eggs.",
      "We eat the eggs.",
    ],
    sentencesUrdu: [
      "امّی کے پاس ایک مرغی ہے۔",
      "مرغی بھوری ہے۔",
      "یہ چھ انڈے دیتی ہے۔",
      "ہم انڈے کھاتے ہیں۔",
    ],
    questions: [
      {
        prompt: "How many eggs does the hen give?",
        options: ["two", "six", "ten", "three"],
        answer: "six",
      },
      {
        prompt: "What colour is the hen?",
        options: ["brown", "blue", "pink", "white"],
        answer: "brown",
      },
    ],
  },
  {
    number: 4,
    title: "Mom's Tea",
    titleUrdu: "امّی کی چائے",
    emoji: "☕",
    color: "#0EA5E9",
    sentences: [
      "Mom makes hot tea.",
      "She pours it in a cup.",
      "Dad drinks it.",
      "He says thank you.",
    ],
    sentencesUrdu: [
      "امّی گرم چائے بناتی ہیں۔",
      "وہ اسے کپ میں ڈالتی ہیں۔",
      "ابّو اسے پیتے ہیں۔",
      "وہ شکریہ کہتے ہیں۔",
    ],
    questions: [
      {
        prompt: "Who makes the tea?",
        options: ["Mom", "Dad", "Kid", "Cat"],
        answer: "Mom",
      },
      {
        prompt: "What does Dad say?",
        options: ["thank you", "sorry", "hello", "goodbye"],
        answer: "thank you",
      },
    ],
  },
  {
    number: 5,
    title: "My School",
    titleUrdu: "میرا اسکول",
    emoji: "🏫",
    color: "#7C3AED",
    sentences: [
      "I go to school.",
      "I have many friends.",
      "We learn new things.",
      "I love my teacher.",
    ],
    sentencesUrdu: [
      "میں اسکول جاتا ہوں۔",
      "میرے بہت سے دوست ہیں۔",
      "ہم نئی چیزیں سیکھتے ہیں۔",
      "مجھے اپنا استاد پسند ہے۔",
    ],
    questions: [
      {
        prompt: "What do we do at school?",
        options: ["eat", "sleep", "learn", "fly"],
        answer: "learn",
      },
      {
        prompt: "Who does the kid love?",
        options: ["dog", "teacher", "shopkeeper", "neighbour"],
        answer: "teacher",
      },
    ],
  },
  {
    number: 6,
    title: "The Big Mango",
    titleUrdu: "بڑا آم",
    emoji: "🥭",
    color: "#EAB308",
    sentences: [
      "I see a big mango.",
      "It is yellow and sweet.",
      "Pakistan grows the best mangoes.",
      "I love mangoes.",
    ],
    sentencesUrdu: [
      "میں ایک بڑا آم دیکھتا ہوں۔",
      "یہ پیلا اور میٹھا ہے۔",
      "پاکستان بہترین آم اُگاتا ہے۔",
      "مجھے آم بہت پسند ہیں۔",
    ],
    questions: [
      {
        prompt: "What colour is the mango?",
        options: ["red", "blue", "yellow", "green"],
        answer: "yellow",
      },
      {
        prompt: "Which country grows the best mangoes?",
        options: ["China", "Pakistan", "Egypt", "Japan"],
        answer: "Pakistan",
      },
    ],
  },
  {
    number: 7,
    title: "Our Flag",
    titleUrdu: "ہمارا پرچم",
    emoji: "🇵🇰",
    color: "#15803D",
    sentences: [
      "Our flag is green and white.",
      "It has a crescent and a star.",
      "Green is for Muslims.",
      "White is for our friends.",
    ],
    sentencesUrdu: [
      "ہمارا پرچم سبز اور سفید ہے۔",
      "اس پر ہلال اور ستارہ ہے۔",
      "سبز رنگ مسلمانوں کے لیے ہے۔",
      "سفید رنگ ہمارے دوستوں کے لیے ہے۔",
    ],
    questions: [
      {
        prompt: "What is on our flag?",
        options: ["sun", "crescent and star", "cat", "mango"],
        answer: "crescent and star",
      },
      {
        prompt: "What does white stand for?",
        options: ["Muslims", "our friends", "the sea", "winter"],
        answer: "our friends",
      },
    ],
  },
  {
    number: 8,
    title: "My Friend Ali",
    titleUrdu: "میرا دوست علی",
    emoji: "🧑‍🤝‍🧑",
    color: "#DB2777",
    sentences: [
      "I have a friend.",
      "His name is Ali.",
      "We play every day.",
      "He is very kind.",
    ],
    sentencesUrdu: [
      "میرا ایک دوست ہے۔",
      "اس کا نام علی ہے۔",
      "ہم روز کھیلتے ہیں۔",
      "وہ بہت نرم دل ہے۔",
    ],
    questions: [
      {
        prompt: "What is the friend's name?",
        options: ["Ali", "Sam", "Bilal", "Omar"],
        answer: "Ali",
      },
      {
        prompt: "How is the friend?",
        options: ["mean", "kind", "loud", "sad"],
        answer: "kind",
      },
    ],
  },
  {
    number: 9,
    title: "The Bird",
    titleUrdu: "پرندہ",
    emoji: "🐦",
    color: "#0F766E",
    sentences: [
      "A bird sits on a tree.",
      "It is small and brown.",
      "It sings a sweet song.",
      "I love its song.",
    ],
    sentencesUrdu: [
      "ایک پرندہ درخت پر بیٹھا ہے۔",
      "یہ چھوٹا اور بھورا ہے۔",
      "یہ میٹھا گانا گاتا ہے۔",
      "مجھے اس کا گانا پسند ہے۔",
    ],
    questions: [
      {
        prompt: "Where does the bird sit?",
        options: ["tree", "cup", "bag", "hat"],
        answer: "tree",
      },
      {
        prompt: "What does the bird do?",
        options: ["barks", "sings", "jumps", "swims"],
        answer: "sings",
      },
    ],
  },
  {
    number: 10,
    title: "Bismillah",
    titleUrdu: "بسم اللّٰہ",
    emoji: "🤲",
    color: "#0F766E",
    sentences: [
      "We say Bismillah before food.",
      "Mom cooked the food.",
      "We thank Allah after we eat.",
      "Food is a gift from Allah.",
    ],
    sentencesUrdu: [
      "ہم کھانے سے پہلے بسم اللّٰہ کہتے ہیں۔",
      "امّی نے کھانا پکایا۔",
      "کھانے کے بعد ہم اللّٰہ کا شکر ادا کرتے ہیں۔",
      "کھانا اللّٰہ کی طرف سے ایک تحفہ ہے۔",
    ],
    questions: [
      {
        prompt: "When do we say Bismillah?",
        options: ["before sleep", "before food", "at school", "in the car"],
        answer: "before food",
      },
      {
        prompt: "Who gives us food?",
        options: ["the shop", "Allah", "the cat", "the bird"],
        answer: "Allah",
      },
    ],
  },
];

export function masteryKey(n: number): string {
  return `read_story:${n}`;
}
