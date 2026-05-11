import type { VocabTopic } from "./types";

/**
 * Vegetables (sabzi) — aloo, tamatar, bhindi, palak per §3.2.
 * Pakistani household staples first, salad/cooking veg second.
 */
export const VEGETABLES: VocabTopic = {
  id: "vegetables",
  title: "Vegetables",
  desc: "Potato, tomato, onion and more!",
  icon: "🥔",
  gradient: "linear-gradient(135deg, #16A34A 0%, #4ADE80 50%, #BEF264 100%)",
  solid: "#15803D",
  items: [
    {
      id: "potato",
      en: "Potato",
      emoji: "🥔",
      color: "#A16207",
      sentence: "Potato chips are crispy.",
    },
    {
      id: "tomato",
      en: "Tomato",
      emoji: "🍅",
      color: "#DC2626",
      sentence: "Tomato is red and round.",
    },
    {
      id: "onion",
      en: "Onion",
      emoji: "🧅",
      color: "#A21CAF",
      sentence: "Onions can make you cry.",
    },
    {
      id: "carrot",
      en: "Carrot",
      emoji: "🥕",
      color: "#EA580C",
      sentence: "Rabbits love to eat carrots.",
    },
    {
      id: "cucumber",
      en: "Cucumber",
      emoji: "🥒",
      color: "#15803D",
      sentence: "Cucumbers are cool and fresh.",
    },
    {
      id: "corn",
      en: "Corn",
      emoji: "🌽",
      color: "#CA8A04",
      sentence: "Corn is sweet and yellow.",
    },
    {
      id: "broccoli",
      en: "Broccoli",
      emoji: "🥦",
      color: "#16A34A",
      sentence: "Broccoli looks like a tiny tree.",
    },
    {
      id: "garlic",
      en: "Garlic",
      emoji: "🧄",
      color: "#92400E",
      sentence: "Garlic gives food a strong smell.",
    },
    {
      id: "pepper",
      en: "Pepper",
      emoji: "🫑",
      color: "#15803D",
      sentence: "Bell pepper is shiny and green.",
    },
    {
      id: "eggplant",
      en: "Eggplant",
      emoji: "🍆",
      color: "#7E22CE",
      sentence: "Eggplant is purple and shiny.",
    },
  ],
};
