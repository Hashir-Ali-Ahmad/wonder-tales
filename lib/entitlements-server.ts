/**
 * Server-only entitlement resolver.
 *
 * The `plan` lives on the PARENT User doc, but the actor firing a
 * paid action is often a child (stories, quizzes, learning modules).
 * This helper walks Child → Parent so every API route and page can
 * ask "what can this user do right now?" without duplicating that
 * lookup logic.
 *
 * Also exports `incrementStoryUsage()` — the ONLY approved way to
 * bump the free-tier story counter atomically after a successful
 * generation.
 */

import type { Session } from "next-auth";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import {
  getEntitlements,
  checkStoryGate,
  resolveStoryCounter,
  type Entitlements,
  type EntitlementUser,
  type StoryGate,
} from "@/lib/entitlements";
import { getSystemSettings, type SystemSettings } from "@/lib/system-settings";

/** All the plan-relevant fields we need from the parent User. */
const PLAN_PROJECTION =
  "plan planStatus planExpiresAt storiesUsedThisMonth storiesUsageResetAt lastStoryGeneratedAt lifetimeMaxKids";

export interface ResolvedActor {
  parentId: string;
  entitlements: Entitlements;
  /** Raw plan-relevant subset of the parent doc. Kept minimal — this
   *  is what the entitlement functions consume. */
  parent: EntitlementUser;
  /** Live system settings this actor was resolved under. Callers that
   *  need to reference `freeMaxChildren` etc. read it from here rather
   *  than re-loading. */
  settings: SystemSettings;
}

/**
 * Resolve the entitlements object for whoever is behind this request.
 * Handles both parent+admin sessions (self) and child sessions (walks
 * to parentId).
 *
 * Returns null when:
 *   • the session is missing / malformed
 *   • the child's session has no parentId (shouldn't happen but be safe)
 *   • the parent doc doesn't exist any more
 */
export async function resolveEntitlementsForActor(
  session: Session | null,
): Promise<ResolvedActor | null> {
  if (!session?.user) return null;

  const parentId =
    session.user.role === "child"
      ? session.user.parentId
      : session.user.id;
  if (!parentId) return null;

  await dbConnect();
  const [parent, settings] = await Promise.all([
    User.findById(parentId).select(PLAN_PROJECTION),
    getSystemSettings(),
  ]);
  if (!parent) return null;

  const entitlementUser: EntitlementUser = {
    plan: parent.plan,
    planExpiresAt: parent.planExpiresAt,
    storiesUsedThisMonth: parent.storiesUsedThisMonth,
    storiesUsageResetAt: parent.storiesUsageResetAt,
    lastStoryGeneratedAt: parent.lastStoryGeneratedAt,
    lifetimeMaxKids: parent.lifetimeMaxKids,
  };

  return {
    parentId: String(parent._id),
    entitlements: getEntitlements(entitlementUser, settings),
    parent: entitlementUser,
    settings,
  };
}

/**
 * Check-and-charge for story generation. Returns the gate decision so
 * the caller can 402/429/200 appropriately. Callers should call
 * `incrementStoryUsage()` AFTER a successful generation.
 */
export function gateStory(actor: ResolvedActor): StoryGate {
  return checkStoryGate(actor.parent, actor.settings);
}

/**
 * Bump the free-tier story counter atomically. Safe to call for all
 * plans — no-op for unlimited plans.
 *
 * Also performs the lazy monthly reset — if the counter is stale
 * (past `storiesUsageResetAt`) we swap it back to 1 (this generation)
 * and set the next reset anchor in the same operation.
 *
 * Race note: two parallel free-tier generations that both pass the
 * gate at 4/5 quota will both increment and land at 6. Acceptable
 * for FYP + moderate scale; if it matters at real scale, add a
 * pre-increment findAndUpdate with a $lt condition instead.
 */
export async function incrementStoryUsage(actor: ResolvedActor): Promise<void> {
  if (actor.entitlements.storiesRemaining === "unlimited") {
    // Still record the timestamp for reporting, but no counter change.
    await User.updateOne(
      { _id: actor.parentId },
      { $set: { lastStoryGeneratedAt: new Date() } },
    );
    return;
  }

  const { needsReset } = resolveStoryCounter(actor.parent);
  const now = new Date();

  if (needsReset) {
    await User.updateOne(
      { _id: actor.parentId },
      {
        $set: {
          storiesUsedThisMonth: 1,
          storiesUsageResetAt: nextMonthStart(),
          lastStoryGeneratedAt: now,
        },
      },
    );
    return;
  }

  await User.updateOne(
    { _id: actor.parentId },
    {
      $inc: { storiesUsedThisMonth: 1 },
      $set: { lastStoryGeneratedAt: now },
    },
  );
}

function nextMonthStart(): Date {
  const now = new Date();
  const year = now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  const month = (now.getUTCMonth() + 1) % 12;
  return new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
}
