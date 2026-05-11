import type { VocabTopic } from "./types";

/**
 * Animals — wild + Pakistani-common pets per §3.2.
 *
 * Mix of jangal (lion, elephant, monkey) and ghar (cow, goat, cat,
 * dog, sparrow). Twelve items so the deck splits cleanly into a 6×2
 * matching board on tablets.
 */
export const ANIMALS: VocabTopic = {
  id: "animals",
  title: "Animals",
  desc: "Lions, parrots, cows and more!",
  icon: "🦁",
  gradient: "linear-gradient(135deg, #F59E0B 0%, #FCD34D 50%, #FBBF24 100%)",
  solid: "#D97706",
  items: [
    {
      id: "lion",
      en: "Lion",
      emoji: "🦁",
      color: "#D97706",
      sentence: "The lion roars in the jungle.",
    },
    {
      id: "elephant",
      en: "Elephant",
      emoji: "🐘",
      color: "#6B7280",
      sentence: "The elephant has a long trunk.",
    },
    {
      id: "monkey",
      en: "Monkey",
      emoji: "🐒",
      color: "#92400E",
      sentence: "The monkey climbs the tree.",
    },
    {
      id: "tiger",
      en: "Tiger",
      emoji: "🐯",
      color: "#EA580C",
      sentence: "The tiger has orange stripes.",
    },
    {
      id: "cow",
      en: "Cow",
      emoji: "🐄",
      color: "#7C3AED",
      sentence: "The cow gives us milk.",
    },
    {
      id: "goat",
      en: "Goat",
      emoji: "🐐",
      color: "#0E7490",
      sentence: "The goat eats green grass.",
    },
    {
      id: "cat",
      en: "Cat",
      emoji: "🐈",
      color: "#DB2777",
      sentence: "The cat says meow.",
    },
    {
      id: "dog",
      en: "Dog",
      emoji: "🐕",
      color: "#A16207",
      sentence: "The dog wags its tail.",
    },
    {
      id: "parrot",
      en: "Parrot",
      emoji: "🦜",
      color: "#16A34A",
      sentence: "The parrot can talk.",
    },
    {
      id: "sparrow",
      en: "Sparrow",
      emoji: "🐦",
      color: "#475569",
      sentence: "The sparrow sings in the morning.",
    },
    {
      id: "rabbit",
      en: "Rabbit",
      emoji: "🐰",
      color: "#E11D48",
      sentence: "The rabbit hops fast.",
    },
    {
      id: "fish",
      en: "Fish",
      emoji: "🐟",
      color: "#0284C7",
      sentence: "The fish swims in water.",
    },
  ],
};
