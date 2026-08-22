/**
 * Verification for the Pro → Lifetime upgrade path.
 *
 *   npx tsx scripts/verify-lifetime-upgrade.ts
 *
 * Exercises the REAL handlers against the REAL database and a REAL
 * Stripe test-mode subscription — no mocks, because the bugs this
 * guards against live precisely in the seams between them (a webhook
 * looking a user up by an id that a mock would never have populated).
 *
 * Creates everything it needs under a `verify-lifetime+<uuid>@` email
 * and deletes all of it in a finally block, including the Stripe
 * customer. Safe to run repeatedly. Refuses to run against a live
 * Stripe key.
 */

import { loadEnvConfig } from "@next/env";
import { randomUUID } from "crypto";
import mongoose from "mongoose";
import Stripe from "stripe";

// Env must be loaded before any lib/* import that reads process.env.
loadEnvConfig(process.cwd(), true);

import dbConnect from "../lib/mongoose";
import User from "../models/User";
import PaymentEvent from "../models/PaymentEvent";
import { applyStripeEvent, isHandledEventType } from "../lib/payments/webhook-handler";
import { retireSubscriptionForLifetime } from "../lib/payments/lifetime-upgrade";
import { getSystemSettings } from "../lib/system-settings";

const KEY = process.env.STRIPE_SECRET_KEY ?? "";
if (!KEY) {
  console.error("STRIPE_SECRET_KEY missing — cannot verify against Stripe.");
  process.exit(1);
}
if (!KEY.startsWith("sk_test_")) {
  console.error("Refusing to run: STRIPE_SECRET_KEY is not a test key.");
  process.exit(1);
}
const stripe = new Stripe(KEY);

let passed = 0;
let failed = 0;

function check(label: string, ok: boolean, detail = "") {
  if (ok) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

/** Minimal Stripe.Event envelope around an object, with a unique id. */
function evt(type: string, object: unknown): Stripe.Event {
  return {
    id: `evt_verify_${randomUUID()}`,
    type,
    data: { object },
  } as unknown as Stripe.Event;
}

async function main() {
  await dbConnect();

  const email = `verify-lifetime+${randomUUID()}@wondertales.test`;
  let customerId: string | null = null;
  let subId: string | null = null;
  let productId: string | null = null;

  try {
    /* ---------- Arrange: a real Stripe subscription ---------- */

    const customer = await stripe.customers.create({ email });
    customerId = customer.id;

    const product = await stripe.products.create({ name: "Verify Pro Monthly" });
    productId = product.id;
    const price = await stripe.prices.create({
      product: product.id,
      currency: "usd",
      unit_amount: 499,
      recurring: { interval: "month" },
    });

    // Give the customer a real card so the subscription BILLS on
    // creation. A trialing subscription has no invoice at all, and the
    // refund path resolves its charge through the subscription's paid
    // invoice — so a trial fixture would prove nothing about refunds.
    const pm = await stripe.paymentMethods.create({
      type: "card",
      card: { token: "tok_visa" },
    });
    await stripe.paymentMethods.attach(pm.id, { customer: customerId });
    await stripe.customers.update(customerId, {
      invoice_settings: { default_payment_method: pm.id },
    });

    const sub = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: price.id }],
    });
    subId = sub.id;
    console.log(`Subscription ${subId} (${sub.status}) — billed $4.99 on creation`);

    // A NEWER, unrelated purchase. This is the regression guard: the
    // real account that exposed this had $25 and $39 charges sitting on
    // top of its $4.99 subscription charge, and refunding "the
    // customer's latest charge" would have handed back the wrong money.
    const decoy = await stripe.paymentIntents.create({
      amount: 2500,
      currency: "usd",
      customer: customerId,
      payment_method: "pm_card_visa",
      confirm: true,
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
    });
    const decoyChargeId = String(decoy.latest_charge);
    console.log(`Unrelated later charge ${decoyChargeId} ($25.00)\n`);

    /* ---------- Act 1: retire the subscription ---------- */

    console.log("1. retireSubscriptionForLifetime()");

    const user = await User.create({
      email,
      name: "Verify Lifetime",
      role: "parent",
      plan: "pro-monthly",
      planStatus: "active",
      planExpiresAt: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
      stripeCustomerId: customerId,
      stripeSubscriptionId: subId,
    });

    const retired = await retireSubscriptionForLifetime(user);
    check("reports cancelled", retired.cancelled === true);
    check(
      "reports the right subscription",
      retired.subscriptionId === subId,
      `got ${retired.subscriptionId}`,
    );
    check(
      "computes unused prepaid days (~12)",
      retired.unusedDays !== null && retired.unusedDays >= 11 && retired.unusedDays <= 13,
      `got ${retired.unusedDays}`,
    );
    check("no error", retired.error === null, String(retired.error));
    check("detaches subscription id", user.stripeSubscriptionId == null);

    const fresh = await stripe.subscriptions.retrieve(subId);
    check(
      "subscription is actually canceled AT STRIPE",
      fresh.status === "canceled",
      `status=${fresh.status}`,
    );

    check(
      "issued a refund",
      retired.refundId !== null,
      `skipped=${retired.refundSkippedReason} err=${retired.refundError}`,
    );
    check(
      "refunded the full charge, not a proration",
      retired.refundedAmountCents === 499,
      `got ${retired.refundedAmountCents}`,
    );
    check(
      "refunded the SUBSCRIPTION charge, not the newer unrelated one",
      retired.refundedChargeId !== decoyChargeId,
      `refunded ${retired.refundedChargeId}, decoy was ${decoyChargeId}`,
    );
    const decoyAfter = await stripe.charges.retrieve(decoyChargeId);
    check(
      "unrelated $25 charge left untouched",
      decoyAfter.amount_refunded === 0,
      `refunded ${decoyAfter.amount_refunded}`,
    );
    if (retired.refundId) {
      const r = await stripe.refunds.retrieve(retired.refundId);
      check("refund exists AT STRIPE", r.status === "succeeded" || r.status === "pending", `status=${r.status}`);
    }

    // Promote to Lifetime, as the grant paths do.
    user.plan = "lifetime";
    user.planStatus = "active";
    user.planExpiresAt = null;
    user.lifetimeMaxKids = 20;
    await user.save();

    /* ---------- Act 2: idempotency ---------- */

    console.log("\n2. Re-running on an already-retired user");
    const again = await retireSubscriptionForLifetime(user);
    check("no-op when no subscription attached", again.subscriptionId === null);
    check("does not error", again.error === null);

    /* ---------- Act 3: the webhook guards ---------- */
    //
    // Re-attach the dead subscription id to simulate the pre-fix rows
    // and the in-flight-event race: this is exactly the state where the
    // old code corrupted the Lifetime account.

    console.log("\n3. Webhook guards (subscription id re-attached)");

    async function reload() {
      const u = await User.findById(user._id);
      if (!u) throw new Error("test user vanished");
      return u;
    }

    async function reattach() {
      await User.updateOne(
        { _id: user._id },
        { $set: { stripeSubscriptionId: subId } },
      );
    }

    const cases: Array<{
      label: string;
      type: string;
      object: unknown;
    }> = [
      {
        label: "invoice.paid does not overwrite planExpiresAt",
        type: "invoice.paid",
        object: {
          id: `in_${randomUUID()}`,
          subscription: subId,
          customer: customerId,
          lines: {
            data: [{ period: { end: Math.floor(Date.now() / 1000) + 2592000 } }],
          },
        },
      },
      {
        label: "invoice.payment_failed does not set past_due",
        type: "invoice.payment_failed",
        object: { id: `in_${randomUUID()}`, subscription: subId, customer: customerId },
      },
      {
        label: "subscription.updated does not set pro-canceled",
        type: "customer.subscription.updated",
        object: {
          id: subId,
          status: "canceled",
          cancel_at_period_end: true,
          customer: customerId,
          items: { data: [{ current_period_end: Math.floor(Date.now() / 1000) }] },
        },
      },
      {
        label: "subscription.deleted does not downgrade to free",
        type: "customer.subscription.deleted",
        object: { id: subId, status: "canceled", customer: customerId },
      },
      {
        label: "charge.refunded (full) does not downgrade to free",
        type: "charge.refunded",
        object: {
          id: `ch_${randomUUID()}`,
          customer: customerId,
          amount: 499,
          amount_refunded: 499,
        },
      },
    ];

    for (const c of cases) {
      await reattach();
      await applyStripeEvent(evt(c.type, c.object));
      const u = await reload();
      check(
        c.label,
        u.plan === "lifetime" &&
          u.planStatus === "active" &&
          u.planExpiresAt == null,
        `plan=${u.plan} status=${u.planStatus} expires=${u.planExpiresAt}`,
      );
    }

    /* ---------- Act 4: the guard must NOT over-apply ---------- */
    //
    // A guard that swallows everything would "pass" the tests above
    // while breaking every paying Pro customer. Prove a non-Lifetime
    // user still gets normal treatment.

    console.log("\n4. Control: a Pro user is still processed normally");

    const proEmail = `verify-pro+${randomUUID()}@wondertales.test`;
    const proSubId = `sub_control_${randomUUID().slice(0, 8)}`;
    const proUser = await User.create({
      email: proEmail,
      name: "Verify Pro Control",
      role: "parent",
      plan: "pro-monthly",
      planStatus: "active",
      planExpiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      stripeCustomerId: `cus_control_${randomUUID().slice(0, 8)}`,
      stripeSubscriptionId: proSubId,
    });

    const newEnd = Math.floor(Date.now() / 1000) + 2592000;
    await applyStripeEvent(
      evt("invoice.paid", {
        id: `in_${randomUUID()}`,
        subscription: proSubId,
        customer: proUser.stripeCustomerId,
        lines: { data: [{ period: { end: newEnd } }] },
      }),
    );
    const proAfterPaid = await User.findById(proUser._id);
    check(
      "invoice.paid DOES extend a Pro user's expiry",
      Math.abs((proAfterPaid?.planExpiresAt?.getTime() ?? 0) / 1000 - newEnd) < 5,
      `expires=${proAfterPaid?.planExpiresAt?.toISOString()}`,
    );

    await applyStripeEvent(
      evt("customer.subscription.deleted", {
        id: proSubId,
        status: "canceled",
        customer: proUser.stripeCustomerId,
      }),
    );
    const proAfterDel = await User.findById(proUser._id);
    check(
      "subscription.deleted DOES downgrade a Pro user to free",
      proAfterDel?.plan === "free" && proAfterDel?.planStatus === "expired",
      `plan=${proAfterDel?.plan} status=${proAfterDel?.planStatus}`,
    );

    await User.deleteOne({ _id: proUser._id });
    await PaymentEvent.deleteMany({ userId: proUser._id });

    /* ---------- Act 5: refund threshold ---------- */
    //
    // Someone 1 day from renewal has almost nothing left to give back.
    // Refunding ~16c there is noise on their statement and costs more in
    // Stripe fees than the goodwill is worth.

    console.log("\n5. Refund threshold (< 3 unused days)");

    const edgeCustomer = await stripe.customers.create({
      email: `verify-edge+${randomUUID()}@wondertales.test`,
    });
    await stripe.paymentIntents.create({
      amount: 499,
      currency: "usd",
      customer: edgeCustomer.id,
      payment_method: "pm_card_visa",
      confirm: true,
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
    });

    const edgeUser = await User.create({
      email: `verify-edge+${randomUUID()}@wondertales.test`,
      name: "Verify Edge",
      role: "parent",
      plan: "pro-monthly",
      planStatus: "active",
      // 1 day left — under the threshold
      planExpiresAt: new Date(Date.now() + 20 * 60 * 60 * 1000),
      stripeCustomerId: edgeCustomer.id,
      stripeSubscriptionId: `sub_edge_${randomUUID().slice(0, 8)}`,
    });

    const edge = await retireSubscriptionForLifetime(edgeUser);
    check("skips refund below the threshold", edge.refundId === null);
    check(
      "explains why it skipped",
      (edge.refundSkippedReason ?? "").includes("threshold"),
      `reason=${edge.refundSkippedReason}`,
    );
    check("still detaches the subscription", edgeUser.stripeSubscriptionId == null);

    await User.deleteOne({ _id: edgeUser._id });
    await stripe.customers.del(edgeCustomer.id).catch(() => {});

    /* ---------- Act 6: new webhook events ---------- */

    console.log("\n6. Chargebacks, 3DS, abandoned checkout");

    // Real charge so the dispute handler can resolve charge → customer.
    const dispCustomer = await stripe.customers.create({
      email: `verify-dispute+${randomUUID()}@wondertales.test`,
    });
    const dispPi = await stripe.paymentIntents.create({
      amount: 499,
      currency: "usd",
      customer: dispCustomer.id,
      payment_method: "pm_card_visa",
      confirm: true,
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
    });
    const dispChargeId = String(dispPi.latest_charge);

    const dispSubId = `sub_disp_${randomUUID().slice(0, 8)}`;
    const dispUser = await User.create({
      email: `verify-dispute+${randomUUID()}@wondertales.test`,
      name: "Verify Dispute",
      role: "parent",
      plan: "pro-monthly",
      planStatus: "active",
      planExpiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      stripeCustomerId: dispCustomer.id,
      stripeSubscriptionId: dispSubId,
    });

    // --- dispute opened: flag, do NOT revoke ---
    await applyStripeEvent(
      evt("charge.dispute.created", {
        id: `dp_${randomUUID()}`,
        charge: dispChargeId,
        reason: "fraudulent",
        status: "needs_response",
        amount: 499,
      }),
    );
    const afterOpen = await User.findById(dispUser._id);
    check(
      "dispute.created flags the account",
      (afterOpen?.openDisputeCount ?? 0) === 1,
      `count=${afterOpen?.openDisputeCount}`,
    );
    check(
      "dispute.created does NOT revoke access",
      afterOpen?.plan === "pro-monthly",
      `plan=${afterOpen?.plan}`,
    );

    // --- dispute won: clear flag, keep access ---
    await applyStripeEvent(
      evt("charge.dispute.closed", {
        id: `dp_${randomUUID()}`,
        charge: dispChargeId,
        reason: "fraudulent",
        status: "won",
        amount: 499,
      }),
    );
    const afterWon = await User.findById(dispUser._id);
    check(
      "dispute won clears the flag",
      (afterWon?.openDisputeCount ?? -1) === 0,
      `count=${afterWon?.openDisputeCount}`,
    );
    check("dispute won keeps access", afterWon?.plan === "pro-monthly", `plan=${afterWon?.plan}`);

    // --- dispute lost: downgrade ---
    await applyStripeEvent(
      evt("charge.dispute.closed", {
        id: `dp_${randomUUID()}`,
        charge: dispChargeId,
        reason: "fraudulent",
        status: "lost",
        amount: 499,
      }),
    );
    const afterLost = await User.findById(dispUser._id);
    check(
      "dispute lost downgrades to free",
      afterLost?.plan === "free",
      `plan=${afterLost?.plan}`,
    );

    // --- lost dispute on LIFETIME: must NOT auto-revoke ---
    await User.updateOne(
      { _id: dispUser._id },
      { $set: { plan: "lifetime", planStatus: "active", planExpiresAt: null } },
    );
    await applyStripeEvent(
      evt("charge.dispute.closed", {
        id: `dp_${randomUUID()}`,
        charge: dispChargeId,
        reason: "fraudulent",
        status: "lost",
        amount: 499,
      }),
    );
    const lifeAfterLost = await User.findById(dispUser._id);
    check(
      "lost dispute leaves a LIFETIME account intact for review",
      lifeAfterLost?.plan === "lifetime",
      `plan=${lifeAfterLost?.plan}`,
    );

    // --- 3DS required ---
    const tdsSubId = `sub_tds_${randomUUID().slice(0, 8)}`;
    const tdsUser = await User.create({
      email: `verify-3ds+${randomUUID()}@wondertales.test`,
      name: "Verify 3DS",
      role: "parent",
      plan: "pro-monthly",
      planStatus: "active",
      planExpiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      stripeCustomerId: `cus_tds_${randomUUID().slice(0, 8)}`,
      stripeSubscriptionId: tdsSubId,
    });
    await applyStripeEvent(
      evt("invoice.payment_action_required", {
        id: `in_${randomUUID()}`,
        subscription: tdsSubId,
        hosted_invoice_url: "https://invoice.stripe.com/test",
      }),
    );
    const afterTds = await User.findById(tdsUser._id);
    check(
      "3DS marks the account action_required",
      afterTds?.planStatus === "action_required",
      `status=${afterTds?.planStatus}`,
    );
    check(
      "3DS does NOT cut access mid-period",
      afterTds?.plan === "pro-monthly",
      `plan=${afterTds?.plan}`,
    );

    // --- abandoned checkout is recorded, changes nothing ---
    const expiredResult = await applyStripeEvent(
      evt("checkout.session.expired", {
        id: `cs_${randomUUID()}`,
        metadata: { userId: String(tdsUser._id) },
      }),
    );
    check(
      "checkout.session.expired is recorded",
      expiredResult.action === "applied",
      `action=${expiredResult.action}`,
    );
    const afterExpired = await User.findById(tdsUser._id);
    check(
      "abandoned checkout changes no plan state",
      afterExpired?.plan === "pro-monthly",
      `plan=${afterExpired?.plan}`,
    );

    // --- the endpoint list must match the code ---
    for (const t of [
      "charge.dispute.created",
      "charge.dispute.closed",
      "invoice.payment_action_required",
      "checkout.session.expired",
    ]) {
      check(`${t} is registered in HANDLED_EVENTS`, isHandledEventType(t));
    }

    await User.deleteMany({ _id: { $in: [dispUser._id, tdsUser._id] } });
    await PaymentEvent.deleteMany({ userId: { $in: [dispUser._id, tdsUser._id] } });
    await stripe.customers.del(dispCustomer.id).catch(() => {});

    /* ---------- Act 7: lifetime kid floor ---------- */

    console.log("\n7. Lifetime minimum kid count");

    const settings = await getSystemSettings();
    check(
      "lifetimeMinKids resolves to 8 by default",
      settings.lifetimeMinKids === 8,
      `got ${settings.lifetimeMinKids}`,
    );
    check(
      "floor sits below the ceiling",
      settings.lifetimeMinKids <= settings.lifetimeMaxKids,
      `${settings.lifetimeMinKids} > ${settings.lifetimeMaxKids}`,
    );

    /* ---------- Cleanup ---------- */
    await User.deleteOne({ _id: user._id });
    await PaymentEvent.deleteMany({ userId: user._id });
  } finally {
    // Best-effort teardown; never mask a real failure above.
    if (customerId) {
      await stripe.customers.del(customerId).catch(() => {});
    }
    if (productId) {
      await stripe.products.update(productId, { active: false }).catch(() => {});
    }
    await PaymentEvent.deleteMany({
      providerEventId: { $regex: "^evt_verify_" },
    }).catch(() => {});
    await mongoose.connection.close().catch(() => {});
  }

  console.log(`\n${passed} passed, ${failed} failed\n`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error("\nVerification crashed:", err);
  process.exit(1);
});
