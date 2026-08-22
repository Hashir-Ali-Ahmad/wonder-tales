/**
 * Repair Lifetime accounts left holding a live Pro subscription.
 *
 *   npx tsx scripts/repair-lifetime-subscriptions.ts           # dry run
 *   npx tsx scripts/repair-lifetime-subscriptions.ts --apply   # execute
 *
 * Before the Lifetime-upgrade fix, granting Lifetime flipped `plan` and
 * left the Stripe subscription running — so the customer kept being
 * billed monthly for something they already owned. New grants can't
 * produce this state any more, but rows created before the fix still
 * carry it, and only cancelling stops the money.
 *
 * Runs the SAME `retireSubscriptionForLifetime` the grant paths use, so
 * these accounts land in exactly the state a fresh upgrade would: the
 * subscription cancelled, the id detached, the current period refunded
 * when there is enough unused time to be worth it.
 *
 * Idempotent — a repaired account no longer matches the query. Dry run
 * by default because this cancels subscriptions and moves money.
 */

import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";

// Env must be loaded before any lib/* import that reads process.env.
loadEnvConfig(process.cwd(), true);

import dbConnect from "../lib/mongoose";
import User from "../models/User";
import PaymentEvent from "../models/PaymentEvent";
import { retireSubscriptionForLifetime } from "../lib/payments/lifetime-upgrade";
import { randomUUID } from "crypto";

const APPLY = process.argv.includes("--apply");

async function main() {
  await dbConnect();

  const key = process.env.STRIPE_SECRET_KEY ?? "";
  const mode = key.startsWith("sk_live_") ? "LIVE" : "test";

  const stuck = await User.find({
    plan: "lifetime",
    stripeSubscriptionId: { $nin: [null, ""] },
  });

  // Separate defect from the same era: Lifetime means "never expires",
  // so a non-null expiry is corrupt state a renewal webhook wrote.
  const badExpiry = await User.find({
    plan: "lifetime",
    planExpiresAt: { $ne: null },
  });

  console.log(`\nStripe mode      : ${mode}`);
  console.log(`Mode             : ${APPLY ? "APPLY (will cancel + refund)" : "DRY RUN"}`);
  console.log(`Orphaned subs    : ${stuck.length}`);
  console.log(`Corrupt expiries : ${badExpiry.length}\n`);

  if (!stuck.length && !badExpiry.length) {
    console.log("Nothing to repair.\n");
    await mongoose.connection.close();
    return;
  }

  for (const user of stuck) {
    console.log(`— ${user.email}`);
    console.log(`  subscription : ${user.stripeSubscriptionId}`);

    if (!APPLY) {
      console.log("  would cancel + refund (re-run with --apply)\n");
      continue;
    }

    const retired = await retireSubscriptionForLifetime(user);
    // Lifetime never expires; clear anything a renewal webhook wrote.
    user.planExpiresAt = null;
    await user.save();

    console.log(`  cancelled    : ${retired.cancelled}${retired.error ? ` (error: ${retired.error})` : ""}`);
    console.log(`  unused days  : ${retired.unusedDays ?? "n/a"}`);
    if (retired.refundId) {
      console.log(
        `  refunded     : $${((retired.refundedAmountCents ?? 0) / 100).toFixed(2)} (${retired.refundId})`,
      );
    } else {
      console.log(`  refund       : skipped — ${retired.refundSkippedReason ?? retired.refundError}`);
    }

    await PaymentEvent.create({
      provider: "admin",
      providerEventId: `admin.lifetime.repair.${randomUUID()}`,
      type: "lifetime.subscription_retired",
      userId: user._id,
      amountCents: retired.refundedAmountCents ?? undefined,
      note: `Backfill repair: retired orphaned subscription ${retired.subscriptionId} on a Lifetime account`,
      metadata: {
        subscriptionId: retired.subscriptionId,
        cancelled: retired.cancelled,
        unusedDays: retired.unusedDays,
        error: retired.error,
        refundId: retired.refundId,
        refundedAmountCents: retired.refundedAmountCents,
        refundedChargeId: retired.refundedChargeId,
        refundSkippedReason: retired.refundSkippedReason,
        refundError: retired.refundError,
        repairedBy: "scripts/repair-lifetime-subscriptions.ts",
      },
    }).catch(() => {
      console.log("  (audit row failed — repair itself succeeded)");
    });
    console.log("");
  }

  // Expiry-only cases: no subscription attached, just a stamped date.
  for (const user of badExpiry) {
    if (stuck.some((s) => String(s._id) === String(user._id))) continue;
    console.log(`— ${user.email}`);
    console.log(`  planExpiresAt: ${user.planExpiresAt?.toISOString()} → null`);
    if (!APPLY) {
      console.log("  would clear (re-run with --apply)\n");
      continue;
    }
    user.planExpiresAt = null;
    await user.save();
    console.log("  cleared\n");
  }

  await mongoose.connection.close();
  console.log(APPLY ? "Repair complete.\n" : "Dry run complete — nothing changed.\n");
}

main().catch(async (err) => {
  console.error("\nRepair failed:", err);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
