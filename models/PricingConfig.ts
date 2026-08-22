import { Schema, model, models, type Types } from "mongoose";

/**
 * Admin-editable pricing configuration.
 *
 * One row per SKU (currency variant × billing period). Stripe Prices
 * are immutable — when an admin changes an amount, the server creates
 * a new Stripe Price, archives the old one, and updates
 * `stripePriceId` here. Existing subscribers stay on their locked-in
 * old Price until they cancel or migrate.
 *
 * `archivedPriceIds` keeps the history so old subscriptions can still
 * be identified when webhook events reference them.
 */

// USD-only for the current Stripe-driven MVP. PKR SKUs come back
// when SafePay lands as a second PaymentProvider — the schema
// intentionally keeps the currency enum open so we can seed them
// without a migration when that day arrives.
export const PRICING_SKUS = [
  "pro-monthly-usd",
  "pro-onetime-usd",
] as const;
export type PricingSku = (typeof PRICING_SKUS)[number];

export interface PricingConfigDoc {
  _id: Types.ObjectId;
  sku: PricingSku;
  displayName: string;
  currency: "USD" | "PKR";
  amountCents: number;

  stripeProductId?: string;
  stripePriceId?: string;
  archivedPriceIds: string[];

  interval: "month" | "year" | null;

  lastEditedByAdminId?: Types.ObjectId;
  lastEditedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PricingConfigSchema = new Schema(
  {
    sku: {
      type: String,
      enum: PRICING_SKUS as unknown as string[],
      required: true,
      unique: true,
      index: true,
    },
    displayName: { type: String, required: true, trim: true },
    currency: {
      type: String,
      enum: ["USD", "PKR"],
      required: true,
      index: true,
    },
    /** Cents (USD) or paisas (PKR). Always integer, never float. */
    amountCents: { type: Number, required: true, min: 0 },

    stripeProductId: { type: String, sparse: true },
    stripePriceId: { type: String, sparse: true },
    archivedPriceIds: { type: [String], default: [] },

    interval: {
      type: String,
      enum: ["month", "year", null],
      default: null,
    },

    lastEditedByAdminId: { type: Schema.Types.ObjectId, ref: "User", sparse: true },
    lastEditedAt: { type: Date, sparse: true },
  },
  { timestamps: true },
);

const PricingConfig =
  models.PricingConfig || model("PricingConfig", PricingConfigSchema);

export default PricingConfig;
