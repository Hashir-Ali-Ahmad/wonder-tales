/**
 * Static quiz question bank for WonderTales modules.
 * Kept in code (not DB) because the question set is small, curated, and
 * doesn't need per-user customisation yet. Move to DB in Phase 5 if/when
 * admins need to edit questions without a deploy.
 */

export type QuizModule = "english_alphabet" | "urdu_alphabet" | "numbers";

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface QuizDefinition {
  module: QuizModule;
  title: string;
  emoji: string;
  description: string;
  questions: QuizQuestion[];
}

const ENGLISH_QUIZ: QuizDefinition = {
  module: "english_alphabet",
  title: "English Alphabets",
  emoji: "🔤",
  description: "Test what you learned about A to Z!",
  questions: [
    { id: "en-1", prompt: "Which letter comes after C?", options: ["B", "D", "F"], correctIndex: 1 },
    { id: "en-2", prompt: "A is for ___?", options: ["Apple", "Ball", "Cat"], correctIndex: 0 },
    { id: "en-3", prompt: "What's the first letter of 'Dog'?", options: ["B", "D", "G"], correctIndex: 1 },
    { id: "en-4", prompt: "Which letter comes before M?", options: ["L", "N", "O"], correctIndex: 0 },
    { id: "en-5", prompt: "E is for ___?", options: ["Egg", "Fish", "Apple"], correctIndex: 0 },
    { id: "en-6", prompt: "What letter does 'Sun' start with?", options: ["C", "S", "T"], correctIndex: 1 },
    { id: "en-7", prompt: "Which is the last letter of the alphabet?", options: ["X", "Y", "Z"], correctIndex: 2 },
    { id: "en-8", prompt: "B is for ___?", options: ["Cat", "Ball", "Dog"], correctIndex: 1 },
    { id: "en-9", prompt: "Which letter comes after P?", options: ["O", "Q", "R"], correctIndex: 1 },
    { id: "en-10", prompt: "What's the first letter of 'Moon'?", options: ["M", "N", "O"], correctIndex: 0 },
  ],
};

const URDU_QUIZ: QuizDefinition = {
  module: "urdu_alphabet",
  title: "اردو حروف",
  emoji: "📖",
  description: "اردو حروف تہجی کا ٹیسٹ!",
  questions: [
    { id: "ur-1", prompt: "الف سے کیا بنتا ہے؟", options: ["انار", "بلی", "چاند"], correctIndex: 0 },
    { id: "ur-2", prompt: "ب سے کیا شروع ہوتا ہے؟", options: ["انار", "بلی", "دال"], correctIndex: 1 },
    { id: "ur-3", prompt: "پ سے کون سا لفظ؟", options: ["پھول", "انار", "بلی"], correctIndex: 0 },
    { id: "ur-4", prompt: "ت سے شروع ہونے والا؟", options: ["تارا", "بلی", "چاند"], correctIndex: 0 },
    { id: "ur-5", prompt: "ج سے کیا بنتا ہے؟", options: ["جہاز", "انار", "بلی"], correctIndex: 0 },
    { id: "ur-6", prompt: "چ سے کیا شروع؟", options: ["پھول", "چاند", "انار"], correctIndex: 1 },
    { id: "ur-7", prompt: "د سے کیا ہے؟", options: ["دال", "بلی", "پھول"], correctIndex: 0 },
    { id: "ur-8", prompt: "ر سے کیا لفظ؟", options: ["روٹی", "بلی", "چاند"], correctIndex: 0 },
    { id: "ur-9", prompt: "س سے کیا؟", options: ["بلی", "سورج", "انار"], correctIndex: 1 },
    { id: "ur-10", prompt: "م سے کیا بنتا ہے؟", options: ["مچھلی", "بلی", "دال"], correctIndex: 0 },
  ],
};

const NUMBERS_QUIZ: QuizDefinition = {
  module: "numbers",
  title: "Magic Numbers",
  emoji: "🔢",
  description: "Count your way to victory!",
  questions: [
    { id: "num-1", prompt: "What comes after 2?", options: ["1", "3", "4"], correctIndex: 1 },
    { id: "num-2", prompt: "How many fingers on one hand?", options: ["4", "5", "6"], correctIndex: 1 },
    { id: "num-3", prompt: "What comes before 7?", options: ["5", "6", "8"], correctIndex: 1 },
    { id: "num-4", prompt: "🍎🍎🍎 — how many apples?", options: ["2", "3", "4"], correctIndex: 1 },
    { id: "num-5", prompt: "What number is this: 9?", options: ["Seven", "Eight", "Nine"], correctIndex: 2 },
    { id: "num-6", prompt: "⭐⭐ — how many stars?", options: ["1", "2", "3"], correctIndex: 1 },
    { id: "num-7", prompt: "What's the smallest?", options: ["5", "1", "10"], correctIndex: 1 },
    { id: "num-8", prompt: "What comes after 9?", options: ["8", "10", "11"], correctIndex: 1 },
    { id: "num-9", prompt: "🐱🐱🐱🐱 — how many cats?", options: ["3", "4", "5"], correctIndex: 1 },
    { id: "num-10", prompt: "Which is the biggest?", options: ["2", "10", "5"], correctIndex: 1 },
  ],
};

export const QUIZZES: Record<QuizModule, QuizDefinition> = {
  english_alphabet: ENGLISH_QUIZ,
  urdu_alphabet: URDU_QUIZ,
  numbers: NUMBERS_QUIZ,
};

export const ALL_QUIZZES: QuizDefinition[] = [ENGLISH_QUIZ, URDU_QUIZ, NUMBERS_QUIZ];

export function isQuizModule(value: string): value is QuizModule {
  return value === "english_alphabet" || value === "urdu_alphabet" || value === "numbers";
}

/**
 * Picks 5 random questions from a module's bank.
 */
export function pickQuizQuestions(module: QuizModule, count = 5): QuizQuestion[] {
  const pool = QUIZZES[module].questions;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
