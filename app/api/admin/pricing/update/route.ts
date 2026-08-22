import { NextResponse } from "next/server";
import Stripe from "stripe";
import dbConnect from "@/lib/mongoose";
import PricingConfig, { PRICING_SKUS, type PricingSku } from "@/models/PricingConfig";
import PaymentEvent from "@/models/PaymentEvent";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin-guard";
import { getPaymentProvider, hasStripe } from "@/lib/payments";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/pricing/update
 *
 * Body: {
 *   sku: PricingSku,
 *   amountCents: number,
 *   migrateExisting?: boolean,   // default false
 *   note?: string,
 * }
 *
 * Reprices a plan SKU. Stripe Prices are immutable, so we:
 *   1. Create a NEW Stripe Price on the same Product
 *   2. Archive the OLD Price (active:false)
 *   3. Update PricingConfig: push oldId → archivedPriceIds,
 *      set new stripePriceId + amountCents
 *   4. If migrateExisting: iterate every active subscription with
 *      the OLD price and swap to the new one (period_end billing anchor
 *      preserved, no proration)
 *   5. Audit trail in PaymentEvent
 *
 * Guardrails:
 *   • Server-side floor: ₨ 99 / $0.99 for monthly, ₨ 199 / $1.99 for onetime
 *   • Sanity ceiling: ₨ 9,999 / $99.99 monthly (override with force)
 *   • Cool-down: same SKU can't be repriced twice in an hour
 *   • Rate-limited migration: 50 ms delay between subscription updates
 *     to stay under Stripe's 100 req/sec cap without a proper queue
 */

interface Body {
  sku?: string;
  amountCents?: number;
  migrateExisting?: boolean;
  note?: string;
  force?: boolean;
}

const COOLDOWN_MS = 60 * 60 * 1000; // 1 hour

// Minimum floors in USD cents — prevents fat-finger zero mistakes.
// (PKR floors return when SafePay integration lands.)
const MIN_MONTHLY_USD = 99;   // $0.99
const MIN_ONETIME_USD = 199;  // $1.99
const MAX_MONTHLY_USD = 9999; // $99.99

function floorFor(sku: PricingSku): number {
  return sku === "pro-monthly-usd" ? MIN_MONTHLY_USD : MIN_ONETIME_USD;
}

function ceilingFor(sku: PricingSku): number {
  // Only monthly has a ceiling; one-time can go higher (schools etc.)
  return sku === "pro-monthly-usd" ? MAX_MONTHLY_USD : Number.MAX_SAFE_INTEGER;
}

export async function POST(req: Request): Promise<Response> {
  if (!hasStripe()) {
    return NextResponse.json({ error: "Payments not configured" }, { status: 503 });
  }
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.sku || !(PRICING_SKUS as readonly string[]).includes(body.sku)) {
    return NextResponse.json(
      { error: `sku must be one of ${PRICING_SKUS.join(", ")}` },
      { status: 400 },
    );
  }
  const sku = body.sku as PricingSku;

  if (!Number.isInteger(body.amountCents) || (body.amountCents as number) < floorFor(sku)) {
    return NextResponse.json(
      { error: `amountCents must be at least ${floorFor(sku)} for ${sku}` },
      { status: 400 },
    );
  }
  if ((body.amountCents as number) > ceilingFor(sku) && !body.force) {
    return NextResponse.json(
      {
        error: `Amount exceeds sanity ceiling (${ceilingFor(sku)}). Pass force:true to override.`,
        code: "ceiling_exceeded",
      },
      { status: 400 },
    );
  }

  await dbConnect();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row = (await PricingConfig.findOne({ sku })) as any;
  if (!row) {
    return NextResponse.json({ error: "Pricing row not found — run seed script" }, { status: 404 });
  }
  if (!row.stripeProductId) {
    return NextResponse.json(
      { error: "SKU has no stripeProductId — run seed:pricing:stripe first" },
      { status: 400 },
    );
  }

  // Cool-down: block flip-flops
  if (row.lastEditedAt && Date.now() - new Date(row.lastEditedAt).getTime() < COOLDOWN_MS) {
    const waitMs = COOLDOWN_MS - (Date.now() - new Date(row.lastEditedAt).getTime());
    return NextResponse.json(
      {
        error: `Same SKU cannot be re-priced within 1 hour. Try again in ${Math.ceil(waitMs / 60000)} minutes.`,
        code: "cooldown",
      },
      { status: 429 },
    );
  }

  if (row.amountCents === body.amountCents) {
    return NextResponse.json({ error: "New amount equals current amount — nothing to do." }, { status: 400 });
  }

  const provider = getPaymentProvider(row.currency);
  const oldPriceId: string | undefined = row.stripePriceId;

  // 1. Create the new Stripe Price
  let newPriceId: string;
  try {
    const created = await provider.createPrice({
      productId: row.stripeProductId,
      currency: row.currency,
      amountCents: body.amountCents!,
      interval: row.interval,
      nickname: `${row.displayName} (${(body.amountCents! / 100).toFixed(2)})`,
    });
    newPriceId = created.providerPriceId;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[pricing/update] createPrice failed:", err);
    return NextResponse.json({ error: "Failed to create Stripe Price" }, { status: 502 });
  }

  // 2. Archive the old Price (fire-and-forget — new signups already use new one)
  if (oldPriceId) {
    try {
      await provider.archivePrice(oldPriceId);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(`[pricing/update] Failed to archive ${oldPriceId} — non-fatal:`, err);
    }
  }

  // 3. Swap PricingConfig
  const previousAmount = row.amountCents;
  row.amountCents = body.amountCents;
  row.stripePriceId = newPriceId;
  if (oldPriceId) row.archivedPriceIds.push(oldPriceId);
  row.lastEditedByAdminId = guard.session.user.id;
  row.lastEditedAt = new Date();
  await row.save();

  // 4. Optionally migrate existing subscribers (only meaningful for
  //    monthly SKU — one-time payments are already collected).
  let migratedCount = 0;
  let migrationErrors = 0;
  if (body.migrateExisting && row.interval === "month" && oldPriceId) {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    // Iterate all active subscriptions on the OLD price
    try {
      for await (const sub of stripe.subscriptions.list({
        price: oldPriceId,
        status: "active",
        limit: 100,
      })) {
        try {
          const itemId = sub.items.data[0]?.id;
          if (!itemId) continue;
          await stripe.subscriptions.update(sub.id, {
            items: [{ id: itemId, price: newPriceId }],
            proration_behavior: "none",
            billing_cycle_anchor: "unchanged",
          });
          // Update our local User doc's stripeSubscriptionId if it matches
          await User.updateOne(
            { stripeSubscriptionId: sub.id },
            { $set: { planStatus: "active" } },
          );
          migratedCount++;
          // Stripe rate limit: 100 req/sec on Standard. Space out.
          await new Promise((r) => setTimeout(r, 50));
        } catch (err) {
          migrationErrors++;
          // eslint-disable-next-line no-console
          console.error(`[pricing/update] Migration failed for sub ${sub.id}:`, err);
        }
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("[pricing/update] Subscription list failed:", err);
    }
  }

  // 5. Audit
  await PaymentEvent.create({
    provider: "admin",
    providerEventId: `admin.price_update.${randomUUID()}`,
    type: "admin.price_update",
    actingAdminId: guard.session.user.id,
    note: body.note?.slice(0, 2000),
    amountCents: body.amountCents,
    currency: row.currency,
    metadata: {
      sku,
      previousAmountCents: previousAmount,
      newAmountCents: body.amountCents,
      oldStripePriceId: oldPriceId ?? null,
      newStripePriceId: newPriceId,
      migrateExisting: !!body.migrateExisting,
      migratedCount,
      migrationErrors,
    },
  });

  return NextResponse.json({
    ok: true,
    sku,
    previousAmountCents: previousAmount,
    newAmountCents: body.amountCents,
    newStripePriceId: newPriceId,
    migratedCount,
    migrationErrors,
  });
}
