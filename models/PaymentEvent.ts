import { Schema, model, models, type Types } from "mongoose";

/**
 * Immutable audit log for every payment-related event we process.
 *
 * Two sources:
 *   1. Webhook events from the payment provider (Stripe / SafePay).
 *   2. Admin-initiated actions (refund, cancel, grant lifetime,
 *      price update).
 *
 * The `providerEventId` unique index is the idempotency guard — Stripe
 * retries webhooks on 5xx, so the same event.id can arrive multiple
 * times. `.create()` on a duplicate throws E11000 and the webhook
 * handler treats that as "already processed, return 200".
 *
 * NEVER mutate rows in this collection. Read-only from application
 * code. If a correction is needed, insert a new row with type
 * `admin.correction` referring to the incorrect row's id.
 */

export interface PaymentEventDoc {
  _id: Types.ObjectId;
  userId?: Types.ObjectId;
  provider: "stripe" | "safepay" | "admin";
  providerEventId: string;
  type: string;
  amountCents?: number;
  currency?: string;
  metadata?: Record<string, unknown>;
  actingAdminId?: Types.ObjectId;
  note?: string;
  createdAt: Date;
}

const PaymentEventSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true, sparse: true },

    provider: {
      type: String,
      enum: ["stripe", "safepay", "admin"],
      required: true,
      index: true,
    },

    /** Unique identifier from the provider. For Stripe: `evt_...`. For
     *  admin-initiated events we synthesize `admin.<uuid>`. Uniqueness
     *  drives idempotency. */
    providerEventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    /** Event type — verbatim from Stripe when webhook-sourced (e.g.
     *  `checkout.session.completed`, `invoice.paid`) or a custom slug
     *  like `admin.refund`, `admin.grant`, `admin.price_update`. */
    type: {
      type: String,
      required: true,
      index: true,
    },

    amountCents: { type: Number },
    currency: { type: String },

    /** Full provider payload snapshot. Kept as opaque JSON so future
     *  bug investigations have the raw evidence. Never queried directly
     *  — for that, project into named columns. */
    metadata: { type: Schema.Types.Mixed },

    /** For admin-initiated events: which admin fired the action. */
    actingAdminId: { type: Schema.Types.ObjectId, ref: "User", sparse: true },

    /** Free-text note for admin actions (refund reason, grant reason). */
    note: { type: String },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // audit → no updated
    minimize: false,
  },
);

// Compound index for the Payments-tab date-range queries.
PaymentEventSchema.index({ createdAt: -1, provider: 1 });

const PaymentEvent =
  models.PaymentEvent || model("PaymentEvent", PaymentEventSchema);

export default PaymentEvent;
