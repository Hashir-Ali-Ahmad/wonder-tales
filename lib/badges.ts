/**
 * Badge definitions — pure data, safe to import from BOTH server and
 * client components (dashboard, achievements grid, etc.).
 *
 * The award engine (`checkAndAwardBadges`) lives in `lib/badges-server.ts`
 * because it imports Mongoose models, which pulls Node-only modules
 * like `async_hooks` and would break the client bundle.
 */

export interface BadgeDefinition {
  id: string;
  name: string;
  emoji: string;
  description: string;
  category: "stories" | "learning" | "quiz" | "milestone";
}

export const BADGES: BadgeDefinition[] = [
  {
    id: "first_story",
    name: "First Story",
    emoji: "🌟",
    description: "Generated your very first story",
    category: "stories",
  },
  {
    id: "bookworm",
    name: "Bookworm",
    emoji: "📚",
    description: "Generated 5 stories",
    category: "stories",
  },
  {
    id: "english_master",
    name: "English Master",
    emoji: "🔤",
    description: "Practiced all 26 English letters",
    category: "learning",
  },
  {
    id: "urdu_star",
    name: "Urdu Star",
    emoji: "📖",
    description: "Practiced all 36 Urdu letters",
    category: "learning",
  },
  {
    id: "number_ninja",
    name: "Number Ninja",
    emoji: "🔢",
    description: "Practiced all 10 numbers",
    category: "learning",
  },
  {
    id: "quiz_champion",
    name: "Quiz Champion",
    emoji: "🏆",
    description: "Scored 100% on any quiz",
    category: "quiz",
  },
  {
    id: "level_5",
    name: "Rising Star",
    emoji: "⭐",
    description: "Reached Level 5",
    category: "milestone",
  },
  {
    id: "streak_7",
    name: "Streak Champion",
    emoji: "🔥",
    description: "Learned 7 days in a row",
    category: "milestone",
  },
];

export function getBadgeById(id: string): BadgeDefinition | undefined {
  return BADGES.find((b) => b.id === id);
}
