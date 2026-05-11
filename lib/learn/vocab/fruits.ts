import type { VocabTopic } from "./types";

/**
 * Fruits (phal) — local-first per §3.2: aam (mango) and anar (pomegranate)
 * lead the deck because they're the fruits Pakistani kids actually see at
 * home.
 */
export const FRUITS: VocabTopic = {
  id: "fruits",
  title: "Fruits",
  desc: "Mango, banana, apple — yum!",
  icon: "🥭",
  gradient: "linear-gradient(135deg, #F97316 0%, #FB923C 50%, #FCD34D 100%)",
  solid: "#EA580C",
  items: [
    {
      id: "mango",
      en: "Mango",
      emoji: "🥭",
      color: "#EA580C",
      sentence: "Mango is the king of fruits.",
    },
    {
      id: "apple",
      en: "Apple",
      emoji: "🍎",
      color: "#DC2626",
      sentence: "An apple a day keeps the doctor away.",
    },
    {
      id: "banana",
      en: "Banana",
      emoji: "🍌",
      color: "#CA8A04",
      sentence: "The banana is yellow and sweet.",
    },
    {
      id: "orange",
      en: "Orange",
      emoji: "🍊",
      color: "#EA580C",
      sentence: "Orange juice is full of vitamin C.",
    },
    {
      id: "grapes",
      en: "Grapes",
      emoji: "🍇",
      color: "#7E22CE",
      sentence: "Grapes grow in bunches.",
    },
    {
      id: "watermelon",
      en: "Watermelon",
      emoji: "🍉",
      color: "#DC2626",
      sentence: "Watermelon is juicy in summer.",
    },
    {
      id: "strawberry",
      en: "Strawberry",
      emoji: "🍓",
      color: "#E11D48",
      sentence: "Strawberries are red and tiny.",
    },
    {
      id: "pomegranate",
      en: "Pomegranate",
      emoji: "🫐",
      color: "#B91C1C",
      sentence: "A pomegranate has many seeds.",
    },
    {
      id: "guava",
      en: "Guava",
      emoji: "🍐",
      color: "#65A30D",
      sentence: "Guava is sweet and crunchy.",
    },
    {
      id: "pineapple",
      en: "Pineapple",
      emoji: "🍍",
      color: "#D97706",
      sentence: "A pineapple has spiky skin.",
    },
  ],
};
