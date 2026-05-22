/**
 * Streak tracking for daily learning activity.
 * Called from the progress API after every XP update + on every
 * dashboard load (so showing up to the app counts as activity).
 *
 * v6.8 — added the streak-shield forgiveness mechanic. Pakistani
 * families have busy days. A kid who's earned a long streak then
 * misses one day shouldn't see it wiped. Rules:
 *
 *   • Same day as last activity        → no change
 *   • Next-day continuation (gap = 1d) → streak +1
 *   • Gap = 2d (i.e. missed exactly 1 day) → consume 1 shield, keep
 *                                            streak intact and roll
 *                                            lastActiveDate forward
 *   • Gap > 2d, OR no shields available → reset to 1
 *   • Every 7 consecutive days the kid banks 1 shield, up to a max
 *     of 3. Shield tokens persist across runs.
 */

import Child from "@/models/Child";

const SHIELDS_PER_BAND = 7;   // earn 1 shield every 7 days
const MAX_SHIELDS = 3;        // cap so the kid can't bank infinite forgiveness

function todayStr(): string {
  return new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"
}

function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

function twoDaysAgoStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 2);
  return d.toISOString().split("T")[0];
}

export interface StreakResult {
  current: number;
  longest: number;
  shields: number;
  /** True if THIS call awarded a new shield. Lets the dashboard show
   *  a one-time "Shield earned!" celebration. */
  earnedShield: boolean;
  /** True if THIS call consumed a shield to keep the streak alive. */
  consumedShield: boolean;
}

export async function updateStreak(childId: string): Promise<StreakResult> {
  const child = await Child.findById(childId);
  if (!child) {
    return {
      current: 0,
      longest: 0,
      shields: 0,
      earnedShield: false,
      consumedShield: false,
    };
  }

  const today = todayStr();
  const yesterday = yesterdayStr();
  const twoDaysAgo = twoDaysAgoStr();
  const streak = child.progress?.streak || {
    current: 0,
    longest: 0,
    lastActiveDate: "",
    shields: 0,
    lastShieldEarnedAt: 0,
  };

  if (streak.lastActiveDate === today) {
    return {
      current: streak.current,
      longest: streak.longest,
      shields: streak.shields ?? 0,
      earnedShield: false,
      consumedShield: false,
    };
  }

  let newCurrent: number;
  let newShields: number = streak.shields ?? 0;
  let consumedShield = false;

  if (streak.lastActiveDate === yesterday) {
    // Consecutive day — normal increment.
    newCurrent = streak.current + 1;
  } else if (streak.lastActiveDate === twoDaysAgo && newShields > 0) {
    // Missed exactly one day BUT the kid has a shield — burn it and
    // pretend yesterday was active. Streak still increments.
    newCurrent = streak.current + 1;
    newShields = newShields - 1;
    consumedShield = true;
  } else {
    // Either a longer gap, or no shields to spend. Reset.
    newCurrent = 1;
  }

  // Earn a shield each time `current` crosses into a new 7-day band.
  // `lastShieldEarnedAt` tracks the streak value at which the last
  // shield was awarded, so going from day 8 → 9 doesn't keep awarding.
  let earnedShield = false;
  const lastAwardedAt = streak.lastShieldEarnedAt ?? 0;
  const nextBand = lastAwardedAt + SHIELDS_PER_BAND;
  let newLastShieldEarnedAt = lastAwardedAt;
  if (newCurrent >= nextBand && newShields < MAX_SHIELDS) {
    newShields = newShields + 1;
    newLastShieldEarnedAt = nextBand;
    earnedShield = true;
  }
  // If the streak reset, also reset the shield-band marker so the
  // kid earns their first shield 7 days into the *new* run.
  if (newCurrent === 1) {
    newLastShieldEarnedAt = 0;
  }

  const newLongest = Math.max(streak.longest, newCurrent);

  await Child.findByIdAndUpdate(childId, {
    $set: {
      "progress.streak.current": newCurrent,
      "progress.streak.longest": newLongest,
      "progress.streak.lastActiveDate": today,
      "progress.streak.shields": newShields,
      "progress.streak.lastShieldEarnedAt": newLastShieldEarnedAt,
    },
  });

  return {
    current: newCurrent,
    longest: newLongest,
    shields: newShields,
    earnedShield,
    consumedShield,
  };
}
