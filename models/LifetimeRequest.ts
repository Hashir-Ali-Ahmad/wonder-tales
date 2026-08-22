import { Schema, model, models, type Types } from "mongoose";

/**
 * Institutional Lifetime purchase request.
 *
 * Flow (see freeVSpro.md §6 for full spec):
 *   1. User submits /institutions/apply → this row created with status=pending
 *   2. Admin reviews at /admin/billing/requests
 *   3. Admin approves → server creates a Stripe Checkout Session and
 *      populates paymentLinkUrl + paymentLinkExpiresAt → status=approved
 *   4. User pays via link → webhook flips status=paid, links linkedUserId
 *   5. Nightly job expires status=approved rows whose paymentLinkExpiresAt
 *      has passed without a paid webhook → status=expired
 *
 * Admin can also grant lifetime without payment (partner schools, demos)
 * which bypasses the approved→paid path.
 */

export interface LifetimeRequestDoc {
  _id: Types.ObjectId;

  organizationName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;

  orgType: "school" | "madrasa" | "family" | "other";
  requestedKidCount: number;
  useCase?: string;
  websiteOrSocial?: string;

  status: "pending" | "approved" | "denied" | "paid" | "expired";

  reviewedByAdminId?: Types.ObjectId;
  reviewedAt?: Date;
  reviewNote?: string;
  denialReason?: string;

  approvedAmountCents?: number;
  approvedCurrency?: string;
  approvedKidCount?: number;
  paymentToken?: string;
  paymentLinkUrl?: string;
  paymentLinkExpiresAt?: Date;

  linkedUserId?: Types.ObjectId;
  linkedStripeSessionId?: string;

  createdAt: Date;
  updatedAt: Date;
}

const LifetimeRequestSchema = new Schema(
  {
    organizationName: { type: String, required: true, trim: true, maxlength: 200 },
    contactName: { type: String, required: true, trim: true, maxlength: 200 },
    contactEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
      maxlength: 320,
    },
    contactPhone: { type: String, trim: true, maxlength: 40 },

    orgType: {
      type: String,
      enum: ["school", "madrasa", "family", "other"],
      required: true,
      index: true,
    },

    /** Enforced 1..20 at both the API layer and here. */
    requestedKidCount: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    useCase: { type: String, trim: true, maxlength: 4000 },
    websiteOrSocial: { type: String, trim: true, maxlength: 500 },

    status: {
      type: String,
      enum: ["pending", "approved", "denied", "paid", "expired"],
      default: "pending",
      index: true,
    },

    reviewedByAdminId: { type: Schema.Types.ObjectId, ref: "User", sparse: true },
    reviewedAt: { type: Date, sparse: true },
    reviewNote: { type: String, trim: true, maxlength: 2000 },
    denialReason: { type: String, trim: true, maxlength: 500 },

    approvedAmountCents: { type: Number, min: 0 },
    approvedCurrency: { type: String, default: "USD" },
    approvedKidCount: { type: Number, min: 1, max: 20 },

    /** Unguessable token embedded in the emailed pay URL
     *  (/institutions/pay/<token>). We deliberately do NOT pre-create a
     *  Stripe Checkout Session at approval time: Stripe caps session
     *  `expires_at` at 24h, which is far too short for an institution's
     *  finance cycle. Instead the token stays valid for
     *  `paymentLinkExpiresAt` (our rule, default 14 days) and a fresh
     *  Stripe session is minted when the applicant actually clicks. */
    paymentToken: { type: String, index: true, sparse: true },
    paymentLinkUrl: { type: String, trim: true },
    paymentLinkExpiresAt: { type: Date, sparse: true },

    linkedUserId: { type: Schema.Types.ObjectId, ref: "User", sparse: true },
    linkedStripeSessionId: { type: String, sparse: true },
  },
  { timestamps: true },
);

// Compound index for the admin queue view (newest pending first).
LifetimeRequestSchema.index({ status: 1, createdAt: -1 });

const LifetimeRequest =
  models.LifetimeRequest || model("LifetimeRequest", LifetimeRequestSchema);

export default LifetimeRequest;
