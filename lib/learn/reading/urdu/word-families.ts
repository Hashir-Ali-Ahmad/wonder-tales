/**
 * Urdu Word Families — Module 3 of the Urdu Reading Ladder.
 *
 * 10 rime families × 4-5 onsets each = ~45 Urdu rhyming words. The
 * kid drags an onset letter into the slot left of a fixed rime,
 * forming a real Urdu word each time. Same mechanic as English M3.
 *
 * Rime selection: classic Urdu kid-poetry rhyme patterns + everyday
 * vocabulary kids already know from M1/M2.
 */

export interface UrduOnset {
  letter: string;
  word: string;
  emoji: string;
  english: string;
}

export interface UrduRimeFamily {
  number: number;
  rime: string;
  rimeLabel: string;
  exampleWord: string;
  exampleEmoji: string;
  color: string;
  onsets: UrduOnset[];
}

export const URDU_RIME_FAMILIES: UrduRimeFamily[] = [
  {
    number: 1,
    rime: "ام",
    rimeLabel: "ـام",
    exampleWord: "آم",
    exampleEmoji: "🥭",
    color: "#DC2626",
    onsets: [
      { letter: "آ", word: "آم", emoji: "🥭", english: "Mango" },
      { letter: "ج", word: "جام", emoji: "🍇", english: "Cup" },
      { letter: "ک", word: "کام", emoji: "💼", english: "Work" },
      { letter: "ن", word: "نام", emoji: "🏷️", english: "Name" },
      { letter: "د", word: "دام", emoji: "💰", english: "Price" },
    ],
  },
  {
    number: 2,
    rime: "ال",
    rimeLabel: "ـال",
    exampleWord: "بال",
    exampleEmoji: "💇",
    color: "#EA580C",
    onsets: [
      { letter: "ب", word: "بال", emoji: "💇", english: "Hair" },
      { letter: "ج", word: "جال", emoji: "🥅", english: "Net" },
      { letter: "ح", word: "حال", emoji: "🤝", english: "State" },
      { letter: "س", word: "سال", emoji: "📅", english: "Year" },
      { letter: "ل", word: "لال", emoji: "🟥", english: "Red" },
    ],
  },
  {
    number: 3,
    rime: "ات",
    rimeLabel: "ـات",
    exampleWord: "رات",
    exampleEmoji: "🌃",
    color: "#F59E0B",
    onsets: [
      { letter: "ر", word: "رات", emoji: "🌃", english: "Night" },
      { letter: "ب", word: "بات", emoji: "💬", english: "Talk" },
      { letter: "ہ", word: "ہات", emoji: "🤚", english: "Hand" },
      { letter: "ل", word: "لات", emoji: "🦵", english: "Kick" },
    ],
  },
  {
    number: 4,
    rime: "اب",
    rimeLabel: "ـاب",
    exampleWord: "آب",
    exampleEmoji: "💧",
    color: "#EAB308",
    onsets: [
      { letter: "آ", word: "آب", emoji: "💧", english: "Water" },
      { letter: "ج", word: "جاب", emoji: "💼", english: "Job" },
      { letter: "خ", word: "خواب", emoji: "💭", english: "Dream" },
      { letter: "گ", word: "گلاب", emoji: "🌹", english: "Rose" },
      { letter: "ک", word: "کتاب", emoji: "📕", english: "Book" },
    ],
  },
  {
    number: 5,
    rime: "ار",
    rimeLabel: "ـار",
    exampleWord: "بار",
    exampleEmoji: "🚪",
    color: "#16A34A",
    onsets: [
      { letter: "ب", word: "بار", emoji: "🚪", english: "Times" },
      { letter: "ک", word: "کار", emoji: "🚗", english: "Car" },
      { letter: "د", word: "دار", emoji: "🏠", english: "House" },
      { letter: "ن", word: "نار", emoji: "🔥", english: "Fire" },
      { letter: "غ", word: "غار", emoji: "🕳️", english: "Cave" },
    ],
  },
  {
    number: 6,
    rime: "ان",
    rimeLabel: "ـان",
    exampleWord: "کان",
    exampleEmoji: "👂",
    color: "#0F766E",
    onsets: [
      { letter: "ک", word: "کان", emoji: "👂", english: "Ear" },
      { letter: "خ", word: "خان", emoji: "🧔", english: "Khan" },
      { letter: "ج", word: "جان", emoji: "❤️", english: "Life" },
      { letter: "ن", word: "نان", emoji: "🫓", english: "Bread" },
      { letter: "م", word: "مان", emoji: "💪", english: "Honour" },
    ],
  },
  {
    number: 7,
    rime: "ول",
    rimeLabel: "ـول",
    exampleWord: "پھول",
    exampleEmoji: "🌸",
    color: "#0EA5E9",
    onsets: [
      { letter: "پھ", word: "پھول", emoji: "🌸", english: "Flower" },
      { letter: "گ", word: "گول", emoji: "⚪", english: "Round" },
      { letter: "ب", word: "بول", emoji: "🗣️", english: "Speak" },
      { letter: "ج", word: "جھول", emoji: "🎡", english: "Swing" },
    ],
  },
  {
    number: 8,
    rime: "وٹی",
    rimeLabel: "ـوٹی",
    exampleWord: "روٹی",
    exampleEmoji: "🫓",
    color: "#1D4ED8",
    onsets: [
      { letter: "ر", word: "روٹی", emoji: "🫓", english: "Roti" },
      { letter: "چ", word: "چوٹی", emoji: "🏔️", english: "Peak" },
      { letter: "م", word: "موٹی", emoji: "🫃", english: "Fat" },
      { letter: "س", word: "سوٹی", emoji: "🪄", english: "Stick" },
    ],
  },
  {
    number: 9,
    rime: "اند",
    rimeLabel: "ـاند",
    exampleWord: "چاند",
    exampleEmoji: "🌙",
    color: "#7C3AED",
    onsets: [
      { letter: "چ", word: "چاند", emoji: "🌙", english: "Moon" },
      { letter: "م", word: "ماند", emoji: "🛖", english: "Den" },
      { letter: "ب", word: "باند", emoji: "🪢", english: "Tie" },
      { letter: "ک", word: "کاند", emoji: "🪨", english: "Boulder" },
    ],
  },
  {
    number: 10,
    rime: "انی",
    rimeLabel: "ـانی",
    exampleWord: "پانی",
    exampleEmoji: "💧",
    color: "#A21CAF",
    onsets: [
      { letter: "پ", word: "پانی", emoji: "💧", english: "Water" },
      { letter: "ر", word: "رانی", emoji: "👸", english: "Queen" },
      { letter: "د", word: "دانی", emoji: "🍱", english: "Container" },
      { letter: "ن", word: "نانی", emoji: "👵", english: "Grandma" },
      { letter: "ج", word: "جانی", emoji: "❤️", english: "Beloved" },
    ],
  },
];

export function masteryKey(familyNumber: number): string {
  return `read_family_ur:${familyNumber}`;
}
