import { Schema, model, models } from "mongoose";

/**
 * Returns the Date at 00:00 UTC on the 1st of the next month.
 * Used as the reset anchor for the free-tier monthly story counter.
 */
function nextMonthStart(): Date {
  const now = new Date();
  const year = now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  const month = (now.getUTCMonth() + 1) % 12;
  return new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
}

const UserSchema = new Schema(
  {
    email: {
      type: String,
      unique: true,
      required: true,
    },
    name: {
      type: String,
    },
    image: {
      type: String,
    },
    role: {
      type: String,
      enum: ["parent", "admin"],
      default: "parent",
    },
    googleId: {
      type: String,
    },
    // Set once, when the parent finishes the /welcome wizard. The
    // welcome page checks this on every visit and redirects away to
    // /parent/dashboard if it's already set — guarantees the wizard
    // is a true first-run experience, even if the parent later deletes
    // all their kids and re-adds them.
    onboardedAt: {
      type: Date,
    },

    // ============================================================
    // Billing / plan state — added in the payments rollout.
    // See freeVSpro.md §3 for the full data model spec.
    // ============================================================

    /** Stripe Customer ID once the user has been through checkout at least
     *  once. Kept for lifecycle continuity — cancel + resubscribe reuses
     *  the same customer so payment history stays linked. Sparse index
     *  because free users never get one. */
    stripeCustomerId: { type: String, index: true, sparse: true },

    /** Current active subscription id on Stripe. Null for lifetime + free
     *  + expired one-time. */
    stripeSubscriptionId: { type: String, sparse: true },

    // ---- Chargebacks ----
    // A count rather than a boolean so two concurrent disputes don't
    // clear the flag when only the first one resolves.
    openDisputeCount: { type: Number, default: 0, min: 0 },
    lastDisputeAt: { type: Date, sparse: true },

    /** Plan slug. Drives entitlement resolution in lib/entitlements.ts. */
    plan: {
      type: String,
      enum: ["free", "pro-monthly", "pro-onetime", "pro-canceled", "lifetime"],
      default: "free",
      index: true,
    },

    /** Subscription lifecycle state, mirrored from Stripe webhooks. */
    planStatus: {
      type: String,
      // `action_required` = the bank asked for 3-D Secure on a renewal
      // and is waiting on the customer. Distinct from `past_due`, which
      // means the payment already failed.
      enum: [
        "active",
        "canceled",
        "past_due",
        "expired",
        "trialing",
        "action_required",
      ],
      default: "active",
    },

    /** When the current paid access expires. Null for `free` (no access) and
     *  `lifetime` (never expires). For `pro-monthly` this is
     *  `current_period_end`; for `pro-onetime` it's created_at + 30 days. */
    planExpiresAt: { type: Date, sparse: true },

    /** When the current paid state was first activated. Useful for LTV
     *  calculation without joining PaymentEvent. */
    planStartedAt: { type: Date, sparse: true },

    // -- Institutional Lifetime metadata (only populated when plan=lifetime).
    /** Kid profile cap for this institution. Overrides the default 20 when
     *  a smaller quote was approved (e.g. a family-of-8 lifetime). */
    lifetimeMaxKids: { type: Number, sparse: true },
    lifetimeOrgName: { type: String, sparse: true },
    lifetimeOrgType: {
      type: String,
      enum: ["school", "madrasa", "family", "other"],
      sparse: true,
    },

    // -- Free-tier usage counters
    /** Number of AI stories generated this month. Resets on the 1st. */
    storiesUsedThisMonth: { type: Number, default: 0 },

    /** When storiesUsedThisMonth was last reset. If `Date.now()` is past
     *  this the entitlement layer resets lazily on next check. */
    storiesUsageResetAt: { type: Date, default: nextMonthStart },

    /** Timestamp of most recent story generation. Used by the free-tier
     *  10-minute cooldown check. Null = never generated. */
    lastStoryGeneratedAt: { type: Date, sparse: true },
  },
  { timestamps: true },
);

const User = models.User || model("User", UserSchema);

export default User;
