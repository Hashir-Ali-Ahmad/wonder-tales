/**
 * Daily Learning Challenge engine for WonderTales.
 * Each day a child gets one challenge. Completing it gives double XP.
 * Deterministic: same child + same date = same challenge (no DB needed).
 */

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  module: string;
  href: string;
  emoji: string;
  xpReward: number;
}

const CHALLENGE_POOL: Omit<DailyChallenge, "id">[] = [
  {
    title: "Learn 5 English Letters",
    description: "Practice 5 letters from the English alphabet",
    module: "english_alphabet",
    href: "/child/learn/alphabets/english",
    emoji: "🔤",
    xpReward: 50,
  },
  {
    title: "Learn 5 Urdu Letters",
    description: "Practice 5 Urdu letters today",
    module: "urdu_alphabet",
    href: "/child/learn/alphabets/urdu",
    emoji: "📖",
    xpReward: 50,
  },
  {
    title: "Practice Numbers",
    description: "Visit 5 numbers in the Numbers module",
    module: "numbers",
    href: "/child/learn/numbers",
    emoji: "🔢",
    xpReward: 50,
  },
  {
    title: "Create a Story",
    description: "Generate a magical AI story",
    module: "stories",
    href: "/child/stories/create",
    emoji: "📚",
    xpReward: 50,
  },
  {
    title: "Take a Quiz",
    description: "Complete any Mastery Quiz",
    module: "quiz",
    href: "/child/quiz",
    emoji: "⭐",
    xpReward: 50,
  },
  {
    title: "Read a Book",
    description: "Read a book from the library",
    module: "book",
    href: "/child/books",
    emoji: "📕",
    xpReward: 50,
  },
  {
    title: "Learn Colors & Shapes",
    description: "Practice 5 colors or shapes",
    module: "colors",
    href: "/child/learn/colors-shapes",
    emoji: "🎨",
    xpReward: 50,
  },
];

/**
 * Returns today's challenge for a given child.
 * Deterministic: uses a hash of (childId + date) to pick from the pool.
 */
export function getTodaysChallenge(childId: string): DailyChallenge {
  const today = new Date().toISOString().split("T")[0];
  const seed = `${childId}-${today}`;

  // Simple string hash.
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }

  const index = Math.abs(hash) % CHALLENGE_POOL.length;
  const challenge = CHALLENGE_POOL[index];

  return {
    ...challenge,
    id: `${today}-${index}`,
  };
}

/**
 * Sneak-peek of tomorrow's challenge — used on the dashboard to give
 * kids a reason to come back. Same deterministic hash but seeded with
 * tomorrow's date.
 */
export function getTomorrowsChallenge(childId: string): DailyChallenge {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().split("T")[0];
  const seed = `${childId}-${dateStr}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  const index = Math.abs(hash) % CHALLENGE_POOL.length;
  const challenge = CHALLENGE_POOL[index];
  return { ...challenge, id: `${dateStr}-${index}` };
}
