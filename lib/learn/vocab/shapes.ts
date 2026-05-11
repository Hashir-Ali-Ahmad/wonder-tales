import type { VocabTopic } from "./types";

/**
 * Shapes (shakal) per §3.2.
 *
 * Mostly geometric primitives. We deliberately render shape glyphs as
 * inline SVG-style emoji rather than text outlines so the visual
 * register matches the Colors deck (one big icon per card, no text
 * doing double duty). v3 adds the "+ naming corners + sides" callout
 * referenced in profeature.md — for v2 we ship the names only.
 */
export const SHAPES: VocabTopic = {
  id: "shapes",
  title: "Shapes",
  desc: "Circle, square, triangle, star!",
  icon: "🔺",
  gradient: "linear-gradient(135deg, #3B82F6 0%, #60A5FA 50%, #A5B4FC 100%)",
  solid: "#2563EB",
  items: [
    {
      id: "circle",
      en: "Circle",
      emoji: "⭕",
      color: "#DC2626",
      sentence: "A wheel is a circle.",
    },
    {
      id: "square",
      en: "Square",
      emoji: "🟦",
      color: "#2563EB",
      sentence: "A book has square corners.",
    },
    {
      id: "triangle",
      en: "Triangle",
      emoji: "🔺",
      color: "#DC2626",
      sentence: "A triangle has three corners.",
    },
    {
      id: "rectangle",
      en: "Rectangle",
      emoji: "▬",
      color: "#A21CAF",
      sentence: "A door is a rectangle.",
    },
    {
      id: "star",
      en: "Star",
      emoji: "⭐",
      color: "#CA8A04",
      sentence: "Stars shine in the night sky.",
    },
    {
      id: "heart",
      en: "Heart",
      emoji: "❤️",
      color: "#DC2626",
      sentence: "I love you with all my heart.",
    },
    {
      id: "diamond",
      en: "Diamond",
      emoji: "🔷",
      color: "#1D4ED8",
      sentence: "A diamond has four pointy sides.",
    },
    {
      id: "oval",
      en: "Oval",
      emoji: "🥚",
      color: "#A16207",
      sentence: "An egg is shaped like an oval.",
    },
  ],
};
