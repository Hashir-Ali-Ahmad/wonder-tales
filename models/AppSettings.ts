import { Schema, model, models } from "mongoose";

/**
 * Singleton settings document — one row per deployment, keyed by
 * `key: "singleton"`. Holds every knob the admin should be able to
 * turn without redeploying:
 *
 *   • Free-tier limits (story quota, cooldown, kid cap)
 *   • Pro-tier kid cap
 *   • Institutional Lifetime guardrails (min price, max kids, link TTL)
 *
 * Nothing here is required — every field is optional. Callers merge
 * on top of env-derived defaults (see lib/system-settings.ts) so a
 * fresh install with an empty collection Just Works.
 *
 * Never write to this from user-facing code — only admin actions
 * touch it via /api/admin/settings/update.
 */

const AppSettingsSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "singleton",
      index: true,
    },

    // ---- Free tier ----
    freeMaxChildren: { type: Number, min: 1, max: 100 },
    freeStoriesPerMonth: { type: Number, min: 0, max: 10000 },
    freeStoryCooldownMs: { type: Number, min: 0, max: 24 * 60 * 60 * 1000 },

    // ---- Pro tier ----
    proMaxChildren: { type: Number, min: 1, max: 100 },

    // ---- Institutional Lifetime ----
    // Only USD floor is active today (Stripe-only via foreign entity).
    // PKR floor comes back when SafePay lands — the field is kept in
    // the schema but no UI wires it up yet.
    lifetimeMinPriceUsdCents: { type: Number, min: 0 },
    lifetimeMinKids: { type: Number, min: 1, max: 500 },
    lifetimeMaxKids: { type: Number, min: 1, max: 500 },
    lifetimeDefaultKids: { type: Number, min: 1, max: 500 },
    lifetimePaymentLinkTtlDays: { type: Number, min: 1, max: 90 },

    // ---- Audit ----
    lastEditedByAdminId: { type: Schema.Types.ObjectId, ref: "User", sparse: true },
    lastEditedAt: { type: Date, sparse: true },
  },
  { timestamps: true },
);

const AppSettings = models.AppSettings || model("AppSettings", AppSettingsSchema);

export default AppSettings;
