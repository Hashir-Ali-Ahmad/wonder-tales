/**
 * Seed script — creates the default PricingConfig rows if they don't
 * exist yet, and (optionally) creates matching Stripe Products +
 * Prices in test mode so checkout works end-to-end from a fresh install.
 *
 * Usage:
 *   tsx scripts/seed-pricing.ts               # seed DB rows only
 *   tsx scripts/seed-pricing.ts --with-stripe # also create Stripe P/P
 *
 * Idempotent: running twice does nothing on rows that already exist.
 * If a row exists WITHOUT a Stripe Price ID and --with-stripe is set,
 * this backfills the Price for it.
 */

import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";

// Env must be loaded before any lib/* import that reads process.env.
loadEnvConfig(process.cwd(), true);

import PricingConfig, { type PricingSku } from "../models/PricingConfig";
import { stripeProvider } from "../lib/payments/stripe";
import { hasStripe } from "../lib/env";

interface Seed {
  sku: PricingSku;
  displayName: string;
  currency: "USD" | "PKR";
  amountCents: number;
  interval: "month" | null;
  productSlug: string;
}

// USD-only for the Stripe-driven MVP. PKR SKUs (via SafePay) land as
// a follow-up phase — seed them then, not now, to keep the pricing
// surface honest.
const DEFAULTS: Seed[] = [
  {
    sku: "pro-monthly-usd",
    displayName: "WonderTales Pro — Monthly",
    currency: "USD",
    amountCents: 499,            // $4.99
    interval: "month",
    productSlug: "wondertales-pro",
  },
  {
    sku: "pro-onetime-usd",
    displayName: "WonderTales Pro — One Month",
    currency: "USD",
    amountCents: 599,            // $5.99
    interval: null,
    productSlug: "wondertales-pro-onetime",
  },
];

// Cache Product ids by slug so multiple SKUs sharing a Product (e.g. a
// future USD + PKR pair) don't spawn duplicates in Stripe.
const productIdCache = new Map<string, string>();

async function ensureStripeProduct(slug: string, displayName: string): Promise<string> {
  const cached = productIdCache.get(slug);
  if (cached) return cached;

  // Note: Stripe doesn't dedupe by name, so we tag with metadata.slug
  // and search. Keep this in sync with any manual dashboard renaming.
  // Static import here (top-of-file) would eagerly require the SDK
  // even for the DB-only path; we lazy-import so `--with-stripe` off
  // stays fast.
  const StripeModule = await import("stripe");
  const StripeSdk = StripeModule.default;
  const stripe = new StripeSdk(process.env.STRIPE_SECRET_KEY!);
  const existing = await stripe.products.search({
    query: `metadata['slug']:'${slug}'`,
  });
  if (existing.data[0]) {
    productIdCache.set(slug, existing.data[0].id);
    return existing.data[0].id;
  }
  const product = await stripe.products.create({
    name: displayName.replace(/\s+\((USD|PKR)\)$/, ""),
    metadata: { slug },
  });
  productIdCache.set(slug, product.id);
  return product.id;
}

async function main(): Promise<void> {
  const withStripe = process.argv.includes("--with-stripe");
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    // eslint-disable-next-line no-console
    console.error("MONGODB_URI not set — check your .env");
    process.exit(1);
  }

  if (withStripe && !hasStripe()) {
    // eslint-disable-next-line no-console
    console.error(
      "--with-stripe requested but STRIPE_SECRET_KEY is missing. Aborting.",
    );
    process.exit(1);
  }

  await mongoose.connect(uri);
  // eslint-disable-next-line no-console
  console.log("Connected to Mongo. Seeding pricing…");

  for (const seed of DEFAULTS) {
    let row = await PricingConfig.findOne({ sku: seed.sku });
    if (!row) {
      row = await PricingConfig.create({
        sku: seed.sku,
        displayName: seed.displayName,
        currency: seed.currency,
        amountCents: seed.amountCents,
        interval: seed.interval,
      });
      // eslint-disable-next-line no-console
      console.log(`  + created ${seed.sku}`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`  = ${seed.sku} exists (skipping row create)`);
    }

    if (withStripe && !row.stripePriceId) {
      const productId = await ensureStripeProduct(seed.productSlug, seed.displayName);
      const { providerPriceId } = await stripeProvider.createPrice({
        productId,
        currency: seed.currency,
        amountCents: seed.amountCents,
        interval: seed.interval,
        nickname: seed.displayName,
      });
      row.stripeProductId = productId;
      row.stripePriceId = providerPriceId;
      await row.save();
      // eslint-disable-next-line no-console
      console.log(`    ↳ linked Stripe Price ${providerPriceId}`);
    }
  }

  // eslint-disable-next-line no-console
  console.log("Done.");
  await mongoose.disconnect();
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
