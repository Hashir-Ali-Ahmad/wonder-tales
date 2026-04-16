/**
 * Streak tracking for daily learning activity.
 * Called from the progress API after every XP update.
 */

import Child from "@/models/Child";

function todayStr(): string {
  return new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"
}

function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

/**
 * Updates the child's streak. Call after any learning activity.
 * - Same day as last activity → no change
 * - Next day after last activity → streak increments
 * - Gap of 2+ days → streak resets to 1
 * - First ever activity → streak = 1
 *
 * Returns the new streak values.
 */
export async function updateStreak(
  childId: string
): Promise<{ current: number; longest: number }> {
  const child = await Child.findById(childId);
  if (!child) return { current: 0, longest: 0 };

  const today = todayStr();
  const yesterday = yesterdayStr();
  const streak = child.progress?.streak || { current: 0, longest: 0, lastActiveDate: "" };

  if (streak.lastActiveDate === today) {
    // Already active today — no streak change.
    return { current: streak.current, longest: streak.longest };
  }

  let newCurrent: number;
  if (streak.lastActiveDate === yesterday) {
    // Consecutive day — increment.
    newCurrent = streak.current + 1;
  } else {
    // Gap (or first activity) — reset to 1.
    newCurrent = 1;
  }

  const newLongest = Math.max(streak.longest, newCurrent);

  await Child.findByIdAndUpdate(childId, {
    $set: {
      "progress.streak.current": newCurrent,
      "progress.streak.longest": newLongest,
      "progress.streak.lastActiveDate": today,
    },
  });

  return { current: newCurrent, longest: newLongest };
}
