/**
 * Server-only badge award engine.
 * Lives in its own module so the BADGE data array can be imported from
 * client components (BadgeGrid, dashboard) without dragging Mongoose
 * models — and therefore the entire Node-only `async_hooks` graph —
 * into the browser bundle.
 *
 * Called from progress, quiz, and story-generation endpoints after
 * every write.
 */

import Child from "@/models/Child";
import Story from "@/models/Story";
import type { LearningHistoryEntry } from "@/types/models";
import { getBadgeById, type BadgeDefinition } from "@/lib/badges";

interface ChildSnapshot {
  _id: unknown;
  progress?: {
    xp?: number;
    level?: number;
    badges?: string[];
    streak?: { current?: number; longest?: number; lastActiveDate?: string };
  };
  learningHistory?: LearningHistoryEntry[];
}

/**
 * Evaluates all badge thresholds for a child. Awards any newly-earned badges
 * by pushing to progress.badges in a single DB round-trip. Idempotent.
 * Returns the list of badges awarded in THIS call (so callers can notify).
 */
export async function checkAndAwardBadges(
  childId: string,
): Promise<BadgeDefinition[]> {
  const child = (await Child.findById(childId).lean()) as ChildSnapshot | null;
  if (!child) return [];

  const earned = new Set(child.progress?.badges || []);
  const history = (child.learningHistory || []) as LearningHistoryEntry[];
  const newlyEarned: BadgeDefinition[] = [];

  // Stories: count from the Story collection (source of truth)
  const storyCount = await Story.countDocuments({ childId });

  // Count unique items visited per module (XP dedup is daily, but badges
  // care about lifetime distinct items).
  const uniqueByModule = (mod: string) => {
    const items = new Set<string>();
    for (const h of history) {
      if (h.module === mod && h.itemId) items.add(h.itemId);
    }
    return items.size;
  };

  const has100PercentQuiz = history.some(
    (h) => h.module === "quiz" && h.accuracy === 100,
  );

  const streakCurrent = child.progress?.streak?.current || 0;

  const checks: Array<[string, boolean]> = [
    ["first_story", storyCount >= 1],
    ["bookworm", storyCount >= 5],
    ["english_master", uniqueByModule("english_alphabet") >= 26],
    ["urdu_star", uniqueByModule("urdu_alphabet") >= 36],
    ["number_ninja", uniqueByModule("numbers") >= 10],
    ["quiz_champion", has100PercentQuiz],
    ["streak_7", streakCurrent >= 7],
    ["level_5", (child.progress?.level || 1) >= 5],
  ];

  for (const [id, achieved] of checks) {
    if (achieved && !earned.has(id)) {
      const def = getBadgeById(id);
      if (def) newlyEarned.push(def);
    }
  }

  if (newlyEarned.length > 0) {
    await Child.findByIdAndUpdate(childId, {
      $push: {
        "progress.badges": { $each: newlyEarned.map((b) => b.id) },
      },
    });
  }

  return newlyEarned;
}
