import type { VocabTopic } from "./types";

/**
 * Colours (rang) per §3.2 — paired with a sample object emoji so the
 * kid sees "Red 🍎" not just "Red". Each card's `color` field is the
 * actual hex value of the colour name (so "Red" reads in red, "Blue"
 * in blue, etc.) — this is one of the few topics where the visual
 * IS the lesson.
 */
export const COLORS: VocabTopic = {
  id: "colors",
  title: "Colors",
  desc: "Red, blue, green, yellow!",
  icon: "🎨",
  gradient: "linear-gradient(135deg, #6366F1 0%, #A78BFA 50%, #F472B6 100%)",
  solid: "#7C3AED",
  items: [
    {
      id: "red",
      en: "Red",
      emoji: "🍎",
      color: "#DC2626",
      sentence: "An apple is red.",
    },
    {
      id: "blue",
      en: "Blue",
      emoji: "🌊",
      color: "#2563EB",
      sentence: "The sky is blue.",
    },
    {
      id: "yellow",
      en: "Yellow",
      emoji: "🌻",
      color: "#CA8A04",
      sentence: "The sun is yellow.",
    },
    {
      id: "green",
      en: "Green",
      emoji: "🌿",
      color: "#15803D",
      sentence: "Leaves are green.",
    },
    {
      id: "orange",
      en: "Orange",
      emoji: "🍊",
      color: "#EA580C",
      sentence: "Oranges are orange.",
    },
    {
      id: "purple",
      en: "Purple",
      emoji: "🍇",
      color: "#7E22CE",
      sentence: "Grapes are purple.",
    },
    {
      id: "pink",
      en: "Pink",
      emoji: "🌸",
      color: "#DB2777",
      sentence: "The flower is pink.",
    },
    {
      id: "black",
      en: "Black",
      emoji: "🐈‍⬛",
      color: "#1F2937",
      sentence: "The night is black.",
    },
    {
      id: "white",
      en: "White",
      emoji: "🥛",
      color: "#64748B",
      sentence: "Milk is white.",
    },
    {
      id: "brown",
      en: "Brown",
      emoji: "🍫",
      color: "#92400E",
      sentence: "Chocolate is brown.",
    },
  ],
};
