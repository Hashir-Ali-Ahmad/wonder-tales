/**
 * Entitlement layer — single source of truth for what a given user can
 * do right now. See freeVSpro.md §5.
 *
 * Two functions:
 *   • getEntitlements(user)  — capability object driven by plan state
 *   • isModuleUnlocked(slug) — module-level gate driven by MODULES catalog
 *
 * BOTH are enforced server-side by every paid action. The UI reads
 * them too, but never TRUSTS the client's own copy — every API route
 * re-checks before actually granting the capability. A curious kid
 * with DevTools cannot bypass a page-level lock via a raw fetch.
 */

import { getModuleMeta } from "./modules";
import type { SystemSettings } from "./system-settings";
import { getDefaultSettings } from "./system-settings";

// ---------- Types ----------

export type Plan =
  | "free"
  | "pro-monthly"
  | "pro-onetime"
  | "pro-canceled"
  | "lifetime";

export interface EntitlementUser {
  plan?: Plan;
  planExpiresAt?: Date | null;
  storiesUsedThisMonth?: number;
  storiesUsageResetAt?: Date | null;
  lastStoryGeneratedAt?: Date | null;
  lifetimeMaxKids?: number | null;
}

export interface Entitlements {
  plan: Plan;
  isActive: boolean;   // any paid access currently valid
  isPro: boolean;      // pro-monthly / pro-onetime / pro-canceled (still in period)
  isLifetime: boolean;
  maxChildren: number;
  storiesRemaining: number | "unlimited";
  /** Milliseconds a free user must wait between story generations.
   *  Enforced server-side in the story-create API. Zero for paid tiers. */
  storyCooldownMs: number;
  canExportPdf: boolean;
  canPrintStoryBooklet: boolean;
  canSeeAdvancedAnalytics: boolean;
}

// ---------- Constants ----------
//
// All numeric limits below live in AppSettings (see lib/system-settings.ts)
// and are admin-editable at /admin/billing/settings. If a caller doesn't
// pass a settings object, we fall through to install-time defaults so the
// module remains pure/testable without a Mongo round-trip.

// ---------- Helpers ----------

function isPaidPlanActive(user: EntitlementUser): boolean {
  const plan = user.plan ?? "free";
  if (plan === "free") return false;
  if (plan === "lifetime") return true;

  // pro-monthly / pro-onetime / pro-canceled all rely on planExpiresAt.
  // Canceled subs KEEP access until the period ends — that's the whole
  // point of the pro-canceled state.
  return !!(user.planExpiresAt && user.planExpiresAt.getTime() > Date.now());
}

/**
 * Returns the current free-tier story counter, lazily resetting if the
 * user's `storiesUsageResetAt` is in the past. This lets us avoid a
 * dedicated cron job for the monthly reset.
 *
 * Pure function — doesn't mutate the user. The caller should persist
 * the returned counter if it differs from the stored value.
 */
export function resolveStoryCounter(user: EntitlementUser): {
  used: number;
  needsReset: boolean;
} {
  const stored = user.storiesUsedThisMonth ?? 0;
  const resetAt = user.storiesUsageResetAt;
  if (!resetAt || Date.now() < resetAt.getTime()) {
    return { used: stored, needsReset: false };
  }
  return { used: 0, needsReset: true };
}

// ---------- Core API ----------

/**
 * @param settings — omit to use install-time defaults. Server callers
 *   should pass the value from `getSystemSettings()` so admin edits
 *   take effect without a redeploy.
 */
export function getEntitlements(
  user: EntitlementUser,
  settings: SystemSettings = getDefaultSettings(),
): Entitlements {
  const plan = user.plan ?? "free";
  const active = isPaidPlanActive(user);

  if (!active) {
    const { used } = resolveStoryCounter(user);
    return {
      plan: "free",
      isActive: false,
      isPro: false,
      isLifetime: false,
      maxChildren: settings.freeMaxChildren,
      storiesRemaining: Math.max(0, settings.freeStoriesPerMonth - used),
      storyCooldownMs: settings.freeStoryCooldownMs,
      canExportPdf: false,
      canPrintStoryBooklet: false,
      canSeeAdvancedAnalytics: false,
    };
  }

  const isLifetime = plan === "lifetime";
  return {
    plan,
    isActive: true,
    isPro: !isLifetime,
    isLifetime,
    maxChildren: isLifetime
      ? user.lifetimeMaxKids ?? settings.lifetimeDefaultKids
      : settings.proMaxChildren,
    storiesRemaining: "unlimited",
    storyCooldownMs: 0,
    canExportPdf: true,
    canPrintStoryBooklet: true,
    canSeeAdvancedAnalytics: true,
  };
}

/**
 * Is this learning module unlocked for the given user?
 *
 *   • Free modules → always true
 *   • Pro modules → true only if the user has an active paid plan
 *   • Unknown slugs → false (fail closed — safer to deny than accidentally
 *     ship an unmapped Pro module for free)
 */
export function isModuleUnlocked(
  slug: string,
  user: EntitlementUser,
): boolean {
  const meta = getModuleMeta(slug);
  if (!meta) return false;
  if (meta.tier === "free") return true;
  return isPaidPlanActive(user);
}

/**
 * Result of a story-generation gate check. Server calls this before
 * hitting the AI API + before incrementing the counter.
 *
 * Returns:
 *   { allowed: true }                       — go ahead
 *   { allowed: false, reason: "quota" }     — hit monthly limit
 *   { allowed: false, reason: "cooldown", waitMs } — inside 10-min cooldown
 */
export type StoryGate =
  | { allowed: true }
  | { allowed: false; reason: "quota" }
  | { allowed: false; reason: "cooldown"; waitMs: number };

export function checkStoryGate(
  user: EntitlementUser,
  settings: SystemSettings = getDefaultSettings(),
): StoryGate {
  const ent = getEntitlements(user, settings);
  if (ent.storiesRemaining === "unlimited") return { allowed: true };
  if (ent.storiesRemaining <= 0) return { allowed: false, reason: "quota" };

  if (ent.storyCooldownMs > 0 && user.lastStoryGeneratedAt) {
    const elapsed = Date.now() - user.lastStoryGeneratedAt.getTime();
    if (elapsed < ent.storyCooldownMs) {
      return {
        allowed: false,
        reason: "cooldown",
        waitMs: ent.storyCooldownMs - elapsed,
      };
    }
  }
  return { allowed: true };
}
