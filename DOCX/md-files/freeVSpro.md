# WonderTales — Plans, Pricing & Payment Architecture

Comprehensive plan document for the paid tier rollout. Covers plan
differentiation, payment-provider strategy (Stripe + Pakistan-native
gateways), entitlement gating, admin tools, the institutional Lifetime
approval flow, admin-editable pricing, and the roll-out sequence.

---

## ✅ Implementation status — SHIPPED

Every phase from this doc has been built. See [stripe.md](stripe.md) for
the Stripe test-mode setup guide.

| Phase | Scope | Files | Status |
|---|---|---|---|
| 1 | Foundation: SDK, models, entitlements, seed | 12 | ✅ |
| 2 | Checkout API + Webhook + success/cancel + `/api/me/plan` | 7 | ✅ |
| 3 | Entitlement enforcement + `<UpgradeLock>` + 2 sample gated modules | 7 | ✅ |
| 4 | Customer Portal + `/parent/billing` + stripe.md guide | 6 | ✅ |
| 5 | Institutional Lifetime: request form + admin queue + 3 admin APIs | 10 | ✅ |
| 6 | Admin Customers tab + refund/cancel/extend/adjust-cap APIs | 7 | ✅ |
| 7 | **Transactional emails** (Resend) — approve/deny/refund | 5 | ✅ |
| 8 | **Admin Payments tab** — timeline + CSV export + Stripe reconcile | 4 | ✅ |
| 9 | **Admin Pricing tab** — edit prices, create new Stripe Price, migrate subs | 3 | ✅ |
| 10 | **Public `/pricing` page** — 3-tier awwwards-caliber landing | 2 | ✅ |
| 11 | **Retrofit script** — 39 remaining Pro modules gated | 1 script + 78 files | ✅ |
| 12 | **AppSettings** — admin-editable free/pro/lifetime limits (no redeploy) | 4 | ✅ |

**Total: ~137 files, complete production-clean payment module.**

### Differences between this doc's original plan and what shipped

1. **USD-only for the MVP.** Doc originally showed dual PKR + USD pricing
   throughout. Reality check landed on Stripe-only (Pakistani businesses
   can't onboard directly). PKR + SafePay is a future phase — the
   `PaymentProvider` interface + `Currency` type stay in place so it
   drops in cleanly later. **Wherever this doc still says "PKR", read
   "SafePay-phase future work".**
2. **AppSettings replaces most env-var floors.** Doc originally kept
   `LIFETIME_MIN_PRICE_*` and `LIFETIME_MAX_KIDS` as env vars. In practice
   admin needs to change these without a redeploy, so they moved to a
   `SystemSettings` singleton doc editable at `/admin/billing/settings`.
   Env vars remain as install-time defaults only.
3. **6 admin tabs, not 5.** The doc's Section 8 listed 5 tabs; we
   shipped 6: Customers, Payments, Pricing, Lifetime Requests, **Settings**
   (new), and Refunds view is subsumed into Payments filter.
4. **Payments tab CSV export + reconcile are real routes** —
   `/api/admin/payments/export` + `/api/admin/payments/reconcile`.
5. **Public `/pricing` page reads live from `PricingConfig`** — admin
   edits reflect there immediately.

---

## 0. Payment-provider reality check (READ FIRST)

**Stripe is not officially available in Pakistan for business accounts** —
Pakistani businesses cannot directly onboard to Stripe, and PKR is not
a natively settled currency on Stripe. This has architectural implications
that shape every following section.

### Practical options

| Route | What it gives you | When to pick |
|-------|------------------|--------------|
| **Stripe via foreign entity** | Full Stripe suite (subscriptions, portal, refunds) settling in USD. Requires incorporating a US/UK company (Stripe Atlas ~$500 upfront + ongoing compliance). | International expansion; USD revenue; teams with cross-border capacity. |
| **SafePay** (safepay.pk) | Cards + JazzCash + EasyPaisa via one REST API. Native PKR settlement. Modern webhooks, PCI compliant. | **Best fit for a Pakistan-first launch.** Covers ~90% of Pakistani parents in one integration. |
| **JazzCash Business API** | Wallet + card. Huge PK user base. | Layer alongside SafePay if you want JazzCash-branded checkout. |
| **EasyPaisa Business API** | Wallet + card. | Same story as JazzCash. |
| **PayFast / NIFT ePay** | Card processing. | Enterprise / bank-partnership deals. |

### Recommended architecture: multi-provider from day one

Wrap the payment provider behind an interface so switching or adding
providers doesn't touch the rest of the codebase:

```ts
// lib/payments/provider.ts
export interface PaymentProvider {
  createCheckoutSession(input: CheckoutInput): Promise<{ url: string }>;
  verifyWebhook(rawBody: string, sig: string): PaymentEvent;
  refund(chargeId: string, amountCents?: number): Promise<Refund>;
  cancelSubscription(subId: string, when: "now" | "period_end"): Promise<void>;
  createPrice(input: CreatePriceInput): Promise<{ providerPriceId: string }>;
  archivePrice(providerPriceId: string): Promise<void>;
  updateSubscriptionPrice(subId: string, newPriceId: string): Promise<void>;
}

// lib/payments/stripe.ts       — implements PaymentProvider for Stripe
// lib/payments/safepay.ts      — implements PaymentProvider for SafePay
// lib/payments/index.ts        — routes by user country / explicit selection
```

`PricingConfig.stripePriceId` becomes:

```ts
providerPriceIds: {
  stripe?:  { pkr?: string; usd?: string };
  safepay?: { pkr: string };
}
```

### Where this doc uses "Stripe" going forward

Everything below is written in terms of Stripe because its API + concepts
(Prices, Subscriptions, Portal, webhooks) are the industry vocabulary. To
implement with SafePay instead, the same shapes exist — subscriptions are
called "recurring plans", refunds are `POST /refund`, webhook signatures
work the same. The `PaymentProvider` interface hides the differences.

### Recommended path: **Stripe USD as primary, SafePay PKR as secondary**

After weighing the trade-offs, the practical rollout is:

1. **Charge in USD via Stripe** for the majority of users
   - Pakistani cardholders with international-enabled cards CAN pay Stripe USD (this is how they pay Netflix/Spotify/AWS today)
   - Diaspora Pakistanis in US/UK/UAE pay natively
   - Stripe subscriptions work perfectly — token stored after first charge, no OTP on renewals
   - Full Stripe suite: Customer Portal (free), Smart Retries dunning, Subscription Schedules for price migrations
   - Needs a foreign entity to hold the Stripe account (UK Ltd ~£15 online + £50/yr, US LLC via Stripe Atlas ~$500)
2. **Layer SafePay in for PKR mass-market** later
   - Covers JazzCash + EasyPaisa wallet users (huge segment Stripe can't reach)
   - Covers Pakistani cardholders without international transactions enabled
   - Only needed at real-launch scale — not blocking for FYP

### Stripe fee reality → USD pricing (important)

Stripe charges **2.9% + $0.30 per successful charge**. That fixed
$0.30 eats small amounts alive. Direct PKR-to-USD equivalents don't
work:

| Price | Stripe fee | You net | % lost to fees |
|-------|-----------|---------|----------------|
| $1.80 (₨ 499 raw equiv) | $0.35 | $1.45 | **19%** ⚠️ |
| $2.99 | $0.39 | $2.60 | 13% |
| **$4.99** | $0.44 | $4.55 | **~9%** ✅ |
| $9.99 | $0.59 | $9.40 | 5.9% |
| $49 (lifetime) | $1.72 | $47.28 | 3.5% |

Below ~$4.99 you're giving away too much to Stripe. That drives the
USD pricing choice below.

### Suggested pricing — dual currency

| Plan | PKR (via SafePay) | USD (via Stripe) | Notes |
|------|-------------------|-------------------|-------|
| Free | ₨ 0 | $0 | — |
| Pro Monthly | ₨ 499 / month | **$4.99 / month** | Sweet spot vs Stripe fees |
| Pro One-Time Month | ₨ 599 | **$5.99** | Slight premium vs monthly |
| Lifetime (Institutional) | ₨ 19,999+ | **$99+ (starting)** | Custom quote per institution |

Both prices coexist in `PricingConfig` (`amountCents` per currency).
User picks currency at checkout, or we infer from IP + let them override.

### FYP demo vs real launch

- **FYP presentation:** use Stripe **test mode** with a foreign-country
  sandbox account (create one from anywhere, no incorporation needed for
  test mode). USD pricing. Zero real money moves. All UI flows work end-to-end.
- **Real launch, tier 1 (weeks after FYP):** register UK Ltd company online
  → onboard Stripe Standard → go live with USD pricing. This alone reaches
  diaspora + urban Pakistani parents with international cards.
- **Real launch, tier 2 (once you have paying users):** add SafePay as
  `PaymentProvider.safepay` for JazzCash/EasyPaisa/local-only cards. Total
  reachable audience ~95% of target market.

---

## 1. Tier design

Four purchasable states + one derived state:

| Slug | Type | Renews? | UX intent |
|------|------|---------|-----------|
| `free` | — | — | Default state on sign-up. Enough to prove the product works. |
| `pro-monthly` | Subscription | Every 30 days | The main paid tier. Auto-renews, cancel anytime. |
| `pro-onetime` | One-time payment | No | "I want to try Pro for one month without giving you my card forever." Gives 30 days of Pro then reverts to free. |
| `lifetime` | One-time payment | No — **admin-approved** | Institutional plan (schools, madrasas, family clusters, large families). Never expires, 8–20 kid profiles (the floor is admin-configurable). Purchase link is issued by admin after reviewing a request. |
| `pro-canceled` | Subscription (canceled) | No, expires at period end | Derived state — user canceled but paid access continues until `planExpiresAt`. |

### Why these four
- **Free** is the shopfront — it must be genuinely useful, not a trap.
- **Pro Monthly** is the volume tier — the one Stripe reporting is optimised for.
- **Pro One-Time Month** removes the "trust the recurring charge" barrier common in
  Pakistan / South Asian markets where card-on-file resistance is high.
- **Lifetime is now institutional-only** — priced for schools/madrasas + admin-gated.
  This prevents Lifetime abuse (cheap "forever" purchases at scale) and lets us
  negotiate custom terms with real institutions. Regular families who want
  permanent value can stack multiple years of Pro Monthly at a lower total cost.

### Suggested pricing — dual currency

| Plan | PKR (SafePay) | USD (Stripe) | Positioning |
|------|---------------|--------------|-------------|
| Free | ₨ 0 | $0 | Forever free |
| Pro Monthly | ₨ 499 / month | $4.99 / month | Cancel anytime |
| Pro One-Time Month | ₨ 599 | $5.99 | No auto-renew — slight premium |
| Lifetime (Institutional) | ₨ 19,999+ | $99+ | Admin-approved, 8–20 kids, priority support |

**Shipped today: USD only.** `PRICING_SKUS` in `models/PricingConfig.ts`
holds exactly two rows — `pro-monthly-usd` and `pro-onetime-usd` — so
USD-via-Stripe is the only working payment path. Anything priced in PKR
belongs to the future SafePay phase; see Section 0 for why Stripe is
the primary route.

Lifetime is one-off; the admin generates the Checkout Session with the
negotiated amount, so no fixed Price is required.

---

## 2. Feature matrix (module-level gating)

**Design principle** — gate *depth*, not *identity*. Every category has a free
sample so a family can prove the app works in their language and culture. Real
depth (all Math sub-modules, full Islamic curriculum, advanced reading) is
Pro/Lifetime. This lets 18 modules stay free while 40 more are behind the
paywall — same product surface, clearer upgrade case.

| Category | Feature | Free | Pro | Lifetime (Institutional) |
|----------|---------|------|-----|--------------------------|
| **Profiles** | Kid profiles per account | 1 | Up to 5 | **8–20** |
| | Institutional branding / logo | ❌ | ❌ | ✅ |
| **Access flow** | How to buy | Instant sign-up | Instant Stripe checkout | **Admin approval required** |
| | Custom pricing / invoice | ❌ | ❌ | ✅ |
| **Story generation** | AI stories per month | 5 | Unlimited | Unlimited |
| | Rate limit between story generations | 10 min cooldown | None | None |
| **English Reading** | Alphabets · Phonics · Sight words · Blend | ✅ | ✅ | ✅ |
| | Builder · Families · Sentence · Stories · Blanks | ❌ | ✅ | ✅ |
| **Urdu Reading** | Alphabets · Sight words · Blend | ✅ | ✅ | ✅ |
| | Builder · Families · Sentence · Stories · Blanks | ❌ | ✅ | ✅ |
| **Math** | Count · Add · Subtract · Compare | ✅ | ✅ | ✅ |
| | Clock · Fractions · Money · Number-line · Pahaday · Place-value · Urdu-counting · Skip-count · Even-odd · Multiply | ❌ | ✅ | ✅ |
| **Islamic** | Kalimas · 5 Daily Duas · Iman ke Arkan | ✅ | ✅ | ✅ |
| | Prophets · Salah · Tajweed · Wudu · Halal-Haram · Hadith · Asma-ul-Husna · Akhlaq-Adab · Namaz recitations · Qaida · Foundations | ❌ | ✅ | ✅ |
| **Pakistan** | Flag · Symbols | ✅ | ✅ | ✅ |
| | Heroes · Provinces · Cities · Currency · Independence · Naghmay | ❌ | ✅ | ✅ |
| **Science** | Animals · Body | ✅ | ✅ | ✅ |
| | Plants · Senses · Solar · Weather | ❌ | ✅ | ✅ |
| **Catalog content** | Books library · Cartoons library · Poems + Naghmay | ✅ | ✅ | ✅ |
| **Games + rewards** | Games (arcade) · Drawing studio · Sticker album + shop · Badge earning + celebrations | ✅ | ✅ | ✅ |
| **Parent dashboard** | Basic KPI stats · Family leaderboard · Today's snapshot · Live activity feed | ✅ | ✅ | ✅ |
| | 7-day trend sparklines · Advanced analytics + charts | ❌ | ✅ | ✅ |
| **Reports & exports** | Monthly report (view) | ✅ | ✅ | ✅ |
| | Monthly report PDF download · Certificate download / print · Story print booklets | ❌ | ✅ | ✅ |
| **Screen safety** | Screen-time limits · Bedtime lock · Eye-break reminders · Distance warning | ✅ | ✅ | ✅ |
| **Platform** | PWA install (add to home screen) | ✅ | ✅ | ✅ |
| | Review previously-loaded pages offline (SW cache) | ✅ | ✅ | ✅ |
| | Bilingual (EN + Urdu) · Accessibility (calm mode, color-blind) | ✅ | ✅ | ✅ |
| **Support & perks** | Community help | ✅ | ✅ | ✅ |
| | Email support | ❌ | 48h | **24h + custom onboarding + training** |
| | Early access to new modules | ❌ | ❌ | ✅ |
| | Lifetime badge on parent profile | ❌ | ❌ | ✅ |

### Free-tier tally
- **~18 modules unlocked on Free** (10+ hours of learning) — enough for a family to prove the app works in their language & culture before paying.
- **~40 additional modules on Pro/Lifetime.**

### Offline story — honest scope

WonderTales is a deployed web app. Sign-in, story generation (Pollinations
AI), progress sync, live activity feed, PDF report generation — every one
of these requires the server. There is no path where they work offline;
claiming "full offline" for any tier would be dishonest.

What **does** work offline (all tiers, via the service worker):
- The app shell (HTML/CSS/JS bundles) — first load caches it.
- Learning module pages the user has already visited — SW cache hit.
- Books/cartoons already opened — cached response.
- PWA install (add to home screen) — real, works everywhere.

What **needs internet** always:
- Login (NextAuth session verification)
- Generating a new AI story
- Sending progress up to the server
- Loading any content the SW hasn't cached yet
- Live parent activity feed (socket.io)
- Report/certificate PDF export

We could add background-sync (queue progress in IndexedDB, POST when
online) as a v2 feature — that's real work, not marketing copy.

### Cultural content stays free (values decision, not pricing)

- Islamic Kalimas + 5 Daily Duas + Iman ke Arkan
- Pakistan flag + national symbols
- Urdu + English alphabets

These are identity essentials for a Pakistani-family app. Gating them would read as greedy and hurt word-of-mouth — the exact opposite of what a bilingual family product needs.

### Free-tier limit copy (kind, not scarce)

When a free user hits a wall, the message reads as an invitation, never a punishment:

> **You've used your 5 free stories this month.**
> Wonderful — that means Ayan really loves them. Unlock unlimited magic with Pro (₨ 499/month, cancel anytime), or wait 12 days for your monthly reset.

> **Multiplication is a Pro module.**
> Ayan has mastered count, add, subtract, and compare — the free math track. Ready to unlock clock, fractions, money and 7 more? Upgrade to Pro.

---

## 3. Data model changes

### `User` model additions

```ts
// models/User.ts — new fields
{
  stripeCustomerId: { type: String, index: true, sparse: true },
  plan: {
    type: String,
    enum: ["free", "pro-monthly", "pro-onetime", "pro-canceled", "lifetime"],
    default: "free",
    index: true,
  },
  planStatus: {
    type: String,
    enum: ["active", "canceled", "past_due", "expired", "trialing"],
    default: "active",
  },
  planExpiresAt: { type: Date, sparse: true },  // null for lifetime + free
  planStartedAt: { type: Date, sparse: true },
  stripeSubscriptionId: { type: String, sparse: true },

  // Lifetime plans can have a per-institution kid cap. When null, use the
  // default from the entitlement table (20). Set at approval time.
  lifetimeMaxKids: { type: Number, sparse: true },
  lifetimeOrgName: { type: String, sparse: true },
  lifetimeOrgType: {
    type: String,
    enum: ["school", "madrasa", "family", "other"],
    sparse: true,
  },

  // Free-tier usage counters, reset on the 1st of each month.
  storiesUsedThisMonth: { type: Number, default: 0 },
  storiesUsageResetAt: { type: Date, default: () => nextMonthStart() },

  // Timestamp of the last story generation attempt — used by the
  // free-tier 10-minute cooldown check. `null` = never generated.
  lastStoryGeneratedAt: { type: Date, sparse: true },
}
```

### New collection: `LifetimeRequest`

Every Lifetime purchase begins as a request. The admin reviews, negotiates
price/kid count, and either approves (issues a payment link) or denies.

```ts
{
  // Contact
  organizationName: String,
  contactName: String,
  contactEmail: { type: String, index: true },
  contactPhone: String,

  // Institution profile
  orgType: {
    type: String,
    enum: ["school", "madrasa", "family", "other"],
  },
  requestedKidCount: Number,       // what they asked for (max 20)
  useCase: String,                 // freeform — how they'll use it
  websiteOrSocial: String,         // for admin verification

  // Lifecycle
  status: {
    type: String,
    enum: ["pending", "approved", "denied", "paid", "expired"],
    default: "pending",
    index: true,
  },

  // Admin review
  reviewedByAdminId: { type: ObjectId, ref: "User", sparse: true },
  reviewedAt: { type: Date, sparse: true },
  reviewNote: String,              // admin's private note
  denialReason: String,            // sent to user in the denial email

  // Approved terms
  approvedAmountCents: Number,     // in PKR paisas
  approvedCurrency: { type: String, default: "PKR" },
  approvedKidCount: Number,        // what admin agreed to
  paymentLinkUrl: String,          // Stripe Checkout Session URL
  paymentLinkExpiresAt: Date,      // usually 14 days

  // Post-payment linkage
  linkedUserId: { type: ObjectId, ref: "User", sparse: true },
  linkedStripeSessionId: String,

  createdAt: Date,
  updatedAt: Date,
}
```

### New collection: `PricingConfig`

Prices are edited from the admin dashboard, not hardcoded in env vars.
Every SKU (Pro Monthly, Pro One-Time, currency variants) is one row.
The stored `stripePriceId` is the CURRENT active Stripe Price — when
admin changes the amount, we create a new Stripe Price and swap this
field, then archive the old Price.

```ts
{
  sku: {
    type: String,
    // USD-only for the current Stripe-driven MVP. PKR SKUs are added
    // when the SafePay provider lands — schema keeps the currency enum
    // open so seeding them then requires no migration.
    enum: ["pro-monthly-usd", "pro-onetime-usd"],
    unique: true,
    index: true,
  },
  // Human-readable label shown in admin UI.
  displayName: String,
  currency: { type: String, enum: ["PKR", "USD"] },
  amountCents: Number,               // 49900 = ₨ 499.00

  // Stripe linkage — updated whenever admin changes the amount.
  stripeProductId: String,           // stable across amount changes
  stripePriceId: String,             // NEW one created on every amount change
  archivedPriceIds: [String],        // history of previously-active Price IDs

  // Recurring vs one-time.
  interval: {
    type: String,
    enum: ["month", "year", null],   // null = one-time payment
    default: null,
  },

  // Audit.
  lastEditedByAdminId: { type: ObjectId, ref: "User", sparse: true },
  lastEditedAt: Date,
  createdAt: Date,
  updatedAt: Date,
}
```

**Why this exists:** Stripe Prices are immutable. To "change" a price
you actually create a new Price and archive the old one. Storing the
current active `stripePriceId` in our DB (instead of a hardcoded env
var) lets admins reprice from the UI without deploys.

### New collection: `PaymentEvent`

Immutable audit log — every webhook we receive gets one row. Enables refund
audits, dispute investigation, and legal recordkeeping.

```ts
{
  userId: ObjectId,
  stripeEventId: String,           // unique — dedupe replays
  type: String,                    // "checkout.session.completed" etc.
  amountCents: Number,
  currency: String,
  metadata: Mixed,
  createdAt: Date,
}
```

### New collection: `ModuleCatalog` (or a constant file)

Single source of truth for which learning modules belong to which tier.
Simpler as a TypeScript constant since the module list rarely changes and
lives with the code:

```ts
// lib/modules.ts
export type ModuleTier = "free" | "pro";
export type ModuleSlug =
  | "english-reading/alphabets" | "english-reading/phonics"
  | "english-reading/sight" | "english-reading/blend"
  | "english-reading/builder" | "english-reading/families"
  | "english-reading/sentence" | "english-reading/stories"
  | "english-reading/blanks"
  // ... (full list mirrors app/child/learn/**/page.tsx routes)
  ;

export const MODULES: Record<ModuleSlug, {
  tier: ModuleTier;
  category: "english" | "urdu" | "math" | "islamic" | "pakistan" | "science";
  title: string;
}> = {
  "english-reading/alphabets":  { tier: "free", category: "english", title: "Alphabets" },
  "english-reading/phonics":    { tier: "free", category: "english", title: "Phonics" },
  "english-reading/sight":      { tier: "free", category: "english", title: "Sight Words" },
  "english-reading/blend":      { tier: "free", category: "english", title: "Blend" },
  "english-reading/builder":    { tier: "pro",  category: "english", title: "Word Builder" },
  // ... etc. See the full matrix in §2.
};
```

---

## 4. Stripe setup

### Products + Prices (create once via dashboard OR seed script)

| Product | Prices |
|---------|--------|
| **WonderTales Pro** | `pro_monthly_pkr_499` (recurring, monthly), `pro_monthly_usd_2` (recurring, monthly, USD), `pro_onetime_pkr_599` (one-time), `pro_onetime_usd_3` (one-time) |
| **WonderTales Lifetime (Institutional)** | Not a fixed Price. Admin creates each Lifetime Checkout Session with a custom `unit_amount` (min ₨ 19,999) so pricing can flex per institution. |

### Environment variables

Note: Pro tier Price IDs are NOT env vars — they live in `PricingConfig`
Mongo docs so admins can reprice from the dashboard without a deploy.

```bash
# Stripe — required for payments
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend — required for transactional emails (approve/deny/refund)
RESEND_API_KEY=re_...
EMAIL_FROM="WonderTales <noreply@your-verified-domain.com>"

# Institutional Lifetime — INSTALL DEFAULTS ONLY.
# Admins override these live from /admin/billing/settings without
# redeploying. See lib/system-settings.ts for the merge logic.
LIFETIME_MIN_PRICE_USD_CENTS=9900    # $99.00 = 9900 cents
LIFETIME_MAX_KIDS=20                 # hard cap for institutional Lifetime
```

### Webhook events to handle

| Event | What we do |
|-------|-----------|
| `checkout.session.completed` | First-time link Stripe customer → our User. If the session has a `lifetimeRequestId` in metadata, update that request to `status=paid` and set `lifetimeMaxKids` + `lifetimeOrgName` from it. Otherwise set `plan`, `planStatus=active`, `planExpiresAt` based on mode. |
| `invoice.paid` | Renewal succeeded. Bump `planExpiresAt` from subscription's new `current_period_end`. |
| `invoice.payment_failed` | Set `planStatus=past_due`. Optionally email nudge. |
| `customer.subscription.updated` | Sync `planStatus`, `planExpiresAt`. Detect `cancel_at_period_end=true` → set `plan=pro-canceled`. |
| `customer.subscription.deleted` | Downgrade to `free` (do NOT delete `stripeCustomerId` — user may resubscribe). |
| `charge.refunded` | Log to `PaymentEvent`. If refund covered current period, revoke access immediately (`plan=free`). |

### Webhook signature verification is mandatory

Never trust the payload without `stripe.webhooks.constructEvent(body, sig, secret)`. Without it, anyone can POST forged events at your webhook URL and grant themselves lifetime.

### How we know money actually landed — 4-layer confirmation

Every payment goes through **all four checks** before we consider it confirmed.
This is what makes the flow safe against replays, forgeries, missed webhooks,
and dev-vs-prod drift.

#### Layer 1 — Signature verification (blocks forgery)

```ts
// app/api/stripe/webhook/route.ts
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const rawBody = await req.text();               // MUST be raw, not JSON.parse'd

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      sig!,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response("invalid signature", { status: 400 });
  }
  // event is now provably from Stripe
  ...
}
```

Anyone POSTing forged events to `/api/stripe/webhook` gets a 400.

#### Layer 2 — Idempotency (blocks double-processing)

Stripe retries webhooks on 5xx OR if we timeout. Same event may arrive
multiple times. `PaymentEvent.stripeEventId` has a **unique index**:

```ts
// After signature check
try {
  await PaymentEvent.create({
    stripeEventId: event.id,       // duplicate insert → E11000 error
    type: event.type,
    userId, amountCents, currency,
    metadata: event.data.object,
    createdAt: new Date(),
  });
} catch (err) {
  if (err.code === 11000) {
    // Already processed — return 200 so Stripe stops retrying
    return new Response("ok (duplicate)", { status: 200 });
  }
  throw err;
}

// Only if the insert succeeded do we apply side effects
await applyEventToUser(event);
```

Now the same webhook can fire 100 times without corrupting user state.

#### Layer 3 — Automatic retry guarantee

If our endpoint returns 5xx OR fails to respond in 30 seconds, Stripe
retries the webhook on an escalating schedule for up to **3 days**:

```
1st retry: after 1 hour
2nd retry: after 2 hours
3rd retry: after 4 hours
… up to 3 days
```

Even if Mongo is down when the payment happens, the webhook eventually
lands and the user gets their plan. Combined with idempotency, "eventually
consistent" is safe.

#### Layer 4 — Reconciliation (catches whatever slipped through)

Admin dashboard's Payments tab has a **"Reconcile with Stripe"** button.
It calls `/api/admin/payments/reconcile` which:

1. Reads all Stripe events for a date range via `stripe.events.list()`.
2. Cross-checks against our `PaymentEvent` collection.
3. Reports any Stripe events missing from our DB (missed webhook → we
   process them now).
4. Reports any of our `PaymentEvent` rows Stripe has no record of (rare —
   means something weird; flag for manual review).

Run monthly (or nightly) to guarantee zero drift.

### Client-side "did my payment go through" UX

Layer 1-4 are server. The user needs feedback too:

1. User completes Stripe Checkout → Stripe redirects to
   `/parent/billing/success?session_id=cs_...`.
2. That page mounts a client component that polls `/api/me/plan` every 1s
   for up to 10s.
3. When it sees the plan flip from `free` → `pro-monthly` (webhook has landed
   and been processed), it shows the celebration + routes into the app.
4. If 10s pass without a plan flip (unusual — webhook delivery is normally
   under 1s), show: "Payment received. Your account is being upgraded — this
   usually takes under a minute. Refresh if it's still not active."
5. Regardless of the client UI, once the webhook lands the plan is upgraded
   permanently. The client polling is a UX nicety, not a correctness
   requirement.

### Local dev — testing webhooks without deploying

Stripe CLI forwards live test-mode webhooks to your localhost:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copy the printed `whsec_...` into .env.local as STRIPE_WEBHOOK_SECRET
```

Now every test-mode payment fires a real signed webhook to your dev
machine. No public tunnel needed.

---

## 5. Entitlement layer

Single source of truth for "what can this user do right now":

```ts
// lib/entitlements.ts
import { MODULES, type ModuleSlug } from "./modules";

export type Entitlements = {
  maxChildren: number;
  storiesRemaining: number | "unlimited";
  /** Milliseconds a free user must wait between story generations.
   *  Enforced server-side by comparing `Date.now() - user.lastStoryGeneratedAt`.
   *  Zero for paid tiers. */
  storyCooldownMs: number;
  canExportPdf: boolean;
  canPrintStoryBooklet: boolean;
  canSeeAdvancedAnalytics: boolean;
  isPro: boolean;
  isLifetime: boolean;
  plan: User["plan"];
};

export function getEntitlements(user: User): Entitlements {
  const now = Date.now();
  const active =
    user.plan !== "free" &&
    (user.plan === "lifetime" ||
      (user.planExpiresAt && user.planExpiresAt.getTime() > now));

  if (!active) {
    return {
      maxChildren: 1,
      storiesRemaining: Math.max(0, 5 - (user.storiesUsedThisMonth ?? 0)),
      storyCooldownMs: 10 * 60 * 1000,   // 10-minute cooldown for free users
      canExportPdf: false,
      canPrintStoryBooklet: false,
      canSeeAdvancedAnalytics: false,
      isPro: false,
      isLifetime: false,
      plan: "free",
    };
  }

  const isLifetime = user.plan === "lifetime";
  return {
    // Institutional Lifetime uses the per-request kid cap (or 20 default),
    // Pro tiers get 5.
    maxChildren: isLifetime ? (user.lifetimeMaxKids ?? 20) : 5,
    storiesRemaining: "unlimited",
    storyCooldownMs: 0,
    canExportPdf: true,
    canPrintStoryBooklet: true,
    canSeeAdvancedAnalytics: true,
    isPro: !isLifetime,
    isLifetime,
    plan: user.plan,
  };
}

/**
 * Is this learning module unlocked for the given user?
 * Free modules always return true. Pro modules require an active paid plan.
 */
export function isModuleUnlocked(
  slug: ModuleSlug,
  user: Pick<User, "plan" | "planExpiresAt">,
): boolean {
  const meta = MODULES[slug];
  if (!meta) return false;                     // unknown slug — deny
  if (meta.tier === "free") return true;

  const now = Date.now();
  if (user.plan === "lifetime") return true;
  if (user.plan === "free") return false;
  return !!user.planExpiresAt && user.planExpiresAt.getTime() > now;
}
```

### Where to enforce it

- **API route level** (authoritative) — every paid action re-checks entitlement server-side.
  - `POST /api/child/stories/create` → calls `getEntitlements(session.user)`. If `storiesRemaining === 0`, respond 402. If active plan, allow. Increment `storiesUsedThisMonth` atomically inside a Mongo `$inc` update.
  - `POST /api/child` (create kid profile) → check `children.length < entitlements.maxChildren`.
  - `GET /child/learn/[category]/[module]` (page) → `isModuleUnlocked(slug, user)`, else render `<UpgradeLock module={slug} />` instead of the module page.
- **UI level** (guidance) — wrap gated features + module cards in `<UpgradeLock>` that shows a lock icon + upsell copy. The UI lock is a signpost only; never assume the client respects it.

### Monthly reset

Cron / scheduled job on the 1st of each month:

```ts
await User.updateMany(
  { plan: "free" },
  { $set: { storiesUsedThisMonth: 0, storiesUsageResetAt: nextMonthStart() } },
);
```

If you don't want to run cron, do it lazily: on every entitlement check, if `now > storiesUsageResetAt`, reset and update in the same call.

---

## 6. Institutional Lifetime — request/approval flow

Because Lifetime is admin-gated, it has its own request pipeline distinct
from the instant Stripe Checkout used for Pro tiers.

### User side

1. `/pricing` → Lifetime column shows **"Request access"** button (not "Buy now").
2. Clicking opens `/institutions/apply` — a form:
   - Organization name + type (school / madrasa / family / other)
   - Contact name, email, phone
   - Expected kid count (1-20)
   - Use case (freeform)
   - Website or social handle (helps admin verify legitimacy)
3. Submit → `POST /api/lifetime/request` → creates `LifetimeRequest` with `status=pending`.
4. Confirmation page: "Your request is in review. We'll reply within 2 business days."
5. Confirmation email to the contact address with a request reference number.

### Admin side

1. `/admin/billing/requests` shows all pending `LifetimeRequest`s in a table.
2. Row expands to show full details + admin notes field.
3. Admin actions per row:
   - **Approve** — dialog: set `approvedAmountCents` (min ₨ 19,999) + `approvedKidCount` (max 20) + internal note. Server:
     - Creates a Stripe Checkout Session (`mode: payment`) with:
       - Custom `unit_amount` matching `approvedAmountCents`
       - `metadata: { lifetimeRequestId, approvedKidCount, orgName, orgType }`
       - `expires_at` = 14 days from now
     - Saves `paymentLinkUrl` + `paymentLinkExpiresAt` on the request.
     - Sends the contact an email with the payment link + agreed terms.
     - Updates `status=approved`.
   - **Deny** — dialog: pick a reason from a dropdown + optional freeform note. Sends a polite denial email. Updates `status=denied`.
   - **Request more info** — sends a follow-up email; keeps `status=pending`.
4. When the user pays via the link, `checkout.session.completed` webhook fires:
   - Reads `lifetimeRequestId` from session metadata.
   - Looks up the request. Verifies its `status=approved` and `paymentLinkExpiresAt > now`.
   - Creates or updates the User with `plan=lifetime`, `lifetimeMaxKids=approvedKidCount`, `lifetimeOrgName`, `lifetimeOrgType`.
   - Updates request to `status=paid`, `linkedUserId`, `linkedStripeSessionId`.
   - Emails admin a "New Lifetime activation" notification.
5. Any request older than 14 days past `paymentLinkExpiresAt` with `status=approved` (never paid) is marked `status=expired` by a nightly job.

### Admin override: grant Lifetime without payment

For partner schools / demo licenses / support gestures, admin can grant
Lifetime without generating a payment link:

- `/admin/billing/requests/new` or from an existing request → "Grant without payment".
- Requires an admin note explaining why (audited in `PaymentEvent`).
- Sets user's `plan=lifetime`, `lifetimeMaxKids`, `lifetimeOrgName` directly. No Stripe charge.

---

## 7. User-facing routes to build

| Route | Purpose |
|-------|---------|
| `/pricing` | Public marketing page — 3 tier cards (Free / Pro / Lifetime) + FAQ + testimonials. Lifetime CTA is "Request access", not "Buy". |
| `/institutions/apply` | Lifetime request form. Public. |
| `/institutions/thanks?ref=…` | Post-submit landing. Shows reference number + timeline. |
| `/parent/billing` | Current plan + "Manage subscription" (opens Stripe Portal) + payment history summary. Lifetime users see institution name + kid cap. |
| `/parent/billing/success?session_id=…` | Post-checkout thanks page — polls webhook receipt then routes to dashboard. |
| `/parent/billing/cancel` | User canceled Stripe Checkout — soft landing back to dashboard. |
| `/api/stripe/checkout` | POST — creates Checkout Session for Pro tiers. Returns URL. Lifetime purchases NOT allowed here. |
| `/api/stripe/portal` | POST — creates Customer Portal Session, returns URL. |
| `/api/stripe/webhook` | POST — Stripe → us. Signature-verified. |
| `/api/lifetime/request` | POST — creates a `LifetimeRequest`. Rate-limited per IP + per email. |
| `/api/admin/lifetime/approve` | POST — admin-only. Creates the Checkout link. |
| `/api/admin/lifetime/deny` | POST — admin-only. Sends denial email. |
| `/api/admin/lifetime/grant` | POST — admin-only. Grants Lifetime without payment. |
| `/api/admin/pricing/update` | POST — admin-only. Creates new Stripe Price + archives old one + updates `PricingConfig`. Optional `migrateExisting`. |
| `/api/admin/payments/export` | GET — admin-only. CSV export of `PaymentEvent` rows matching current filters. |
| `/api/admin/payments/reconcile` | POST — admin-only. Cross-checks Mongo `PaymentEvent` against Stripe API for the given date range; reports drift. |

---

## 8. Admin billing surface

Route: `/admin/billing/*` — 6 tabs (as-shipped):

1. **Customers** — the paying-user table with row actions
2. **Payments** — every charge, refund, and admin action with filters, CSV export, and Stripe reconcile
3. **Pricing** — edit tier prices live (creates new Stripe Price, archives old)
4. **Lifetime Requests** — the institutional request queue
5. **Settings** — free/pro/lifetime limits and guardrails (admin-editable AppSettings)
6. Refund history is subsumed into the Payments tab's `type=refund` filter

### Customers tab
- Table of all paid users: name, email, plan, status, next renewal / expiry, LTV, org name (if lifetime).
- Filter by plan / status / date range (reuse `AdminFilterBar`).
- Row actions:
  - **Refund** — dialog: full / partial, reason (dropdown). Fires `stripe.refunds.create()`. On success, downgrade to free if refund covered current period.
  - **Cancel subscription** — fires `stripe.subscriptions.cancel()`. Choose immediate vs end-of-period.
  - **Grant lifetime** (support override) — set `plan=lifetime` without a charge. Log to `PaymentEvent` with `type: "admin.grant"` and admin user id for audit.
  - **Extend expiry** — bump `planExpiresAt` by N days (for compensation).
  - **Adjust kid cap** — for lifetime users only: bump/lower `lifetimeMaxKids`. Useful when an institution grows.
- Each action requires an admin note (freeform) which lands in `PaymentEvent`.

### Payments tab (new)

Every charge, sub-renewal, and refund the platform has ever processed —
built from the `PaymentEvent` audit log. This is the surface admin uses
to answer "did this user get charged?", "how much MRR came in this week?",
and to trigger refunds without hunting for a customer first.

**Columns:**
- Date (utc + relative)
- Customer (name + email + kid count)
- Plan (Free / Pro Monthly / Pro One-Time / Lifetime)
- Type (subscription / one-time / lifetime / refund)
- Amount + currency
- Status (succeeded / pending / refunded / partial refund / failed / disputed)
- Stripe ID (linkable to Stripe dashboard)
- Actions (View · Refund · Send receipt · Copy Stripe ID)

**Filter bar (reuses [AdminFilterBar](components/admin/AdminFilterBar.tsx) patterns) — all state syncs to URL:**
- Type chips: All · Subscriptions · One-time · Lifetime · Refunds only
- Status chips: Succeeded · Pending · Refunded · Failed · Disputed
- Date range: Today · 7d · 30d · 90d · All · custom
- Amount range slider (₨ 0 – ₨ 50,000+)
- Currency dropdown (PKR / USD / All)
- Customer email / name search box
- Admin filter (for refunds — who issued it)

**Bulk actions:**
- Export CSV (respects current filters — for accounting)
- Send receipt copy to a bulk-selected set
- Reconcile with Stripe (cross-check DB vs Stripe API for the filtered range)

**Row detail drawer:**
- Full Stripe event JSON (collapsible)
- Related events chain (subscription created → invoice paid → refund)
- Direct link to Stripe dashboard for that charge
- Refund dialog with reason + partial amount picker

### Pricing tab (new — admin-editable prices)

Route: `/admin/billing/pricing`. Grid of `PricingConfig` rows — one per SKU.

**Per row:**
- SKU label (Pro Monthly PKR · Pro Monthly USD · Pro One-Time PKR · …)
- Current price (with currency symbol)
- Current active `stripePriceId` + "View in Stripe" link
- Last edited: admin name + date
- "Edit price" button

**Edit flow:**
1. Admin clicks Edit → dialog opens with current amount pre-filled.
2. Admin enters new amount + optional note.
3. Admin ticks: "Migrate existing subscribers at next renewal?" (default off).
4. Confirm → `POST /api/admin/pricing/update` with `{ sku, amountCents, migrateExisting, note }`.
5. Server:
   - Creates a new Stripe Price via `stripe.prices.create({ product, unit_amount, currency, recurring? })`.
   - Archives the old Price (`stripe.prices.update(oldId, { active: false })`).
   - Updates `PricingConfig` — pushes old ID into `archivedPriceIds`, sets new `stripePriceId`, bumps `amountCents`, records `lastEditedByAdminId`.
   - If `migrateExisting`: creates a Subscription Schedule for each active subscriber, setting their next-period price to the new one. Sends a notification email 7 days ahead ("Your WonderTales Pro price will change from ₨ 499 to ₨ 599 on [date]").
   - Logs to `PaymentEvent` with `type: "admin.price_update"` + the delta.
6. Return the new Price ID; UI refreshes the row.

**Guardrails:**
- Server-side minimum: ₨ 99 for monthly, ₨ 199 for one-time — prevents fat-finger-zero mistakes.
- Server-side maximum: ₨ 9,999 for monthly — a sanity ceiling; admin can override with an extra confirmation.
- Cool-down: same SKU can't be re-priced more than once per hour (prevents flip-flopping that would spam existing subscribers).
- Two-admin approval mode (optional): if `require_dual_approval` env is set, price change lands as "pending" and needs a second admin to confirm before it takes effect.

**Existing-subscriber migration — reality check:**

The "Migrate existing subscribers at next renewal" checkbox uses real Stripe
subscription updates:

```ts
await stripe.subscriptions.update(sub.id, {
  items: [{ id: sub.items.data[0].id, price: newPriceId }],
  proration_behavior: "none",         // don't charge mid-cycle
  billing_cycle_anchor: "unchanged",  // keep their existing renewal date
});
```

Caveats we handle in the server implementation, not something the admin
UI hides:

- **Iterate + rate limit** — Stripe accepts ~100 API req/sec. 1,000 active
  subs = 10s of work minimum. At production scale we run this in a
  background job (BullMQ / Redis queue) with retry + progress reporting,
  not synchronously inside the admin request. For FYP/small scale, a
  loop with 50ms delay is enough.
- **Legal + ethical notification** — before flipping prices, we send an
  email 7 days ahead to every affected subscriber: "Your WonderTales Pro
  price will change from ₨X to ₨Y on [next renewal date]." Many
  jurisdictions require this; even where they don't, silently repricing
  card-on-file customers is trust-destroying. The admin UI shows a
  countdown of when notifications go out + when the price flip actually
  applies.
- **Which subscriptions actually migrate** — only `pro-monthly` (and any
  future yearly plan) active subs. `pro-onetime` and `lifetime` are
  one-time payments already collected — nothing to migrate. The UI shows
  a count: "This will notify 84 monthly subscribers and skip 12 one-time
  + 3 lifetime users."
- **Opt-out window** — an affected subscriber can cancel during the
  7-day window and keep their old price until their period ends. Standard
  Stripe cancel flow handles this; no extra work needed.

**Why not just edit in the Stripe dashboard directly?**
- Stripe UI doesn't know about our `PricingConfig` — new signups would keep using the old (stale) Price ID until the env var is redeployed.
- No audit trail linking who changed what and when.
- No migration scheduling for existing subscribers.
- Doing it here keeps DB + Stripe in lockstep in a single transaction.

### Lifetime requests tab
- Table with columns: submitted date, org name, type, contact email, requested kids, status.
- Filter chips: pending · approved · denied · paid · expired.
- Sort by submitted date desc by default.
- Row expands to full request. Actions: Approve · Deny · Request info · Grant without payment.
- Bulk action: mark old pending as "Request info" with a template email.

### Refunds tab
- Historical view of all refunds issued (from `PaymentEvent` where type = `charge.refunded` or `admin.refund`).
- Filter by date range + admin who issued it.
- Total refunded amount for the filtered range, so month-end reconciliation is one glance.

---

## 9. UX flows

### Upgrade to Pro (free → paid, instant)

1. User hits a wall (5th story generated, or clicks a Pro module).
2. `<UpgradeModal>` appears with two Pro tier cards + a "See Lifetime for institutions" link.
3. Click Pro tier → `POST /api/stripe/checkout` with `{ priceId, mode }`.
4. Redirect to Stripe-hosted checkout.
5. Payment success → Stripe redirects to `/parent/billing/success`.
6. That page polls `/api/me/plan` every 1s (up to 10s) waiting for the webhook to land.
7. On plan flip, redirect to the feature that triggered the upgrade with a green confetti toast.

### Request Lifetime (school/institution, gated)

1. `/pricing` → Lifetime column → "Request access".
2. `/institutions/apply` → fill form → submit.
3. Confirmation page + email with reference number.
4. **Admin reviews** in `/admin/billing/requests` → approves + sets custom price + kid cap.
5. User receives email: "Your Lifetime plan is ready. Complete payment here: [link]. Link expires in 14 days."
6. User clicks link → Stripe Checkout → pays → webhook fires → user auto-upgraded to Lifetime.
7. Success page welcomes them with org name + kid cap: "Welcome, [Org Name]. You can now create up to [N] kid profiles."

### Cancel flow (paid → canceled)

1. `/parent/billing` → "Manage subscription" → `POST /api/stripe/portal` → redirect to Stripe Portal.
2. User cancels in Portal → Stripe fires `customer.subscription.updated` with `cancel_at_period_end=true`.
3. Webhook sets `plan=pro-canceled`, keeps `planExpiresAt` at period end.
4. UI shows: "Your Pro access continues until [expiry]. After that, you'll be on the Free plan."
5. On `customer.subscription.deleted` (at period end), plan flips to `free`.

### Refund flow (admin-initiated)

1. Admin at `/admin/billing` → row → "Refund" → dialog.
2. Confirm → `POST /api/admin/refund` with `{ userId, amount, reason, note }`.
3. Server calls `stripe.refunds.create({ charge, amount, reason })`.
4. On success: log to `PaymentEvent`, if full refund covers current period → downgrade `plan=free`, revoke `planExpiresAt`.
5. Send parent an email (via Stripe automatic OR our own transactional email) confirming refund.

---

## 10. Security & correctness checklist

- [ ] `STRIPE_SECRET_KEY` only on server. Never in `NEXT_PUBLIC_*`.
- [ ] `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is safe on client — that's what it's for.
- [ ] Webhook uses `stripe.webhooks.constructEvent` with raw body — Next.js App Router route needs `runtime = "nodejs"` and manual body reading (`await req.text()`), not the parsed JSON body.
- [ ] Dedupe webhooks by `event.id` against `PaymentEvent.stripeEventId` (unique index). Stripe retries on 5xx.
- [ ] Every API route that grants paid capability re-checks entitlement — don't trust the client's cached plan.
- [ ] `/api/stripe/checkout` rejects any request that tries to purchase Lifetime — Lifetime can only be purchased via an admin-approved link with `metadata.lifetimeRequestId`.
- [ ] Admin refund/cancel/approve actions require an active admin session AND log the acting admin's id.
- [ ] Rate-limit `/api/stripe/checkout` per user (e.g. 5 per minute) to prevent Stripe API abuse.
- [ ] Rate-limit `/api/lifetime/request` per IP (5/hour) + per email (2/day) to prevent spam.
- [ ] `mode: "payment"` (one-time) needs `payment_intent_data.metadata` to record which plan was purchased — you won't get a subscription object to inspect later.
- [ ] Currency lock: create the Checkout Session in the currency matching the user's chosen Price. Don't let clients pass arbitrary `amount`.
- [ ] Lifetime approval enforces `AppSettings.lifetimeMinPriceUsdCents` and `AppSettings.lifetimeMaxKids` server-side — admin UI shouldn't be the only floor. Both fall back to `LIFETIME_MIN_PRICE_USD_CENTS` / `LIFETIME_MAX_KIDS` env defaults if the settings doc is empty.
- [ ] Lifetime payment link uses `expires_at` (14 days) so approved-but-unpaid quotes don't stay live forever.
- [ ] Module gate: `isModuleUnlocked` is checked both in the page render AND in any API that returns module content — a curious kid opening DevTools can't bypass the page-level lock via a raw fetch.

---

## 11. Roll-out sequence (recommended order)

**Total effort — approx 22-25 hrs for a production-clean payment module with institutional Lifetime + admin-editable pricing + full payments dashboard.**

| Phase | Scope | Hours |
|-------|-------|-------|
| 1 | Foundation: install SDK, env vars, User + PaymentEvent + LifetimeRequest + PricingConfig models, seed default Pricing rows, Stripe dashboard Products | 3 |
| 2 | Checkout API (reads Pro Price IDs from `PricingConfig`) + Webhook handler + success/cancel pages | 3-4 |
| 3 | Entitlement library + module catalog + API + page route guards + monthly counter reset + free-tier 10-min cooldown | 3 |
| 4 | Customer Portal integration + `/parent/billing` page | 1 |
| 5 | Institutional Lifetime: `/institutions/apply` + `POST /api/lifetime/request` + confirmation flow + emails | 2-3 |
| 6 | Admin Customers tab + refund/cancel/grant/adjust-kid-cap actions | 2 |
| 7 | Admin Lifetime Requests tab: approve · deny · grant-without-payment | 2 |
| 8 | Admin **Payments tab** with type/status/date/amount filters + row detail + CSV export + reconcile action | 3 |
| 9 | Admin **Pricing tab** with edit flow + Stripe Price recreation + optional subscriber migration schedule | 2-3 |
| 10 | UX polish: `/pricing` page, `<UpgradeLock>` component, upgrade modal, module cards showing lock icons | 2 |

Ship phases 1-6 first for a working paid + institutional flow with basic admin. Phases 7-10 can follow.

---

## 12. Testing checklist before going live

**Stripe basics**
- [ ] Stripe test mode: create test customer → subscribe monthly → verify webhook fires → verify DB updates
- [ ] Cancel via Portal → verify `pro-canceled` state → verify access continues until expiry → verify downgrade at expiry (fast-forward in test mode)
- [ ] One-time month: pay → verify `pro-onetime` with `planExpiresAt` 30 days out → verify no auto-renew
- [ ] Admin refund → verify Stripe refund succeeded → verify DB downgrade → verify user's next login shows free tier
- [ ] Payment failure: use `4000 0000 0000 0341` test card → verify `past_due` state → verify Stripe retries

**Webhook confirmation (all 4 layers)**
- [ ] **Signature:** send unsigned or wrong-signature event to `/api/stripe/webhook` → verify 400 response, no DB write
- [ ] **Idempotency:** send same `event.id` twice via `stripe events resend` → verify only one `PaymentEvent` row exists; user plan not double-applied
- [ ] **Retry:** deliberately return 500 from webhook route once → verify Stripe retries and event eventually lands → user plan upgrades on retry
- [ ] **Reconciliation:** delete a `PaymentEvent` row → hit `/api/admin/payments/reconcile` for that date range → verify it detects the missing row and re-processes the event
- [ ] **End-to-end trace:** complete a test checkout → verify all of (a) `checkout.session.completed` event stored, (b) `User.plan` flipped, (c) `/parent/billing/success` client polling sees the flip within 10s, (d) confirmation email sent
- [ ] **Local dev:** run `stripe listen --forward-to localhost:3000/api/stripe/webhook`, complete a test checkout → verify local webhook fires with correct signature

**Institutional Lifetime**
- [ ] Submit `/institutions/apply` → verify `LifetimeRequest` created + confirmation email sent
- [ ] Admin approves → verify Stripe Checkout Session created with correct amount + metadata + 14-day expiry
- [ ] User pays via link → verify webhook links request → verify `plan=lifetime` + `lifetimeMaxKids` set correctly
- [ ] Admin denies → verify denial email sent → verify request status
- [ ] Admin grants without payment → verify user upgraded + `PaymentEvent` audit row created
- [ ] Approved link ignored after 14 days → verify status flips to `expired` + link no longer accepts payment
- [ ] Attempt to purchase Lifetime via `/api/stripe/checkout` directly → verify 403
- [ ] Server-side floor: try to approve at ₨ 5,000 (below min) → verify rejected
- [ ] Kid cap: try to approve with 30 kids → verify rejected

**Entitlement + module gating**
- [ ] Multiple children: free user with 1 kid tries to add 2nd → verify block + upgrade modal
- [ ] Story counter: free user generates 6 stories → verify 6th blocked with upgrade modal
- [ ] Monthly reset: fast-forward date → verify counter goes to 0
- [ ] Free user visits `/child/learn/math/fractions` (Pro module) → verify UpgradeLock shown, not the module
- [ ] Free user fetches Pro module content via raw API call → verify 402
- [ ] Lifetime user with `lifetimeMaxKids=15` tries to add 16th kid → verify block

---

## 13. Post-launch instrumentation

Track in your analytics tool (or a simple `PaymentEvent` aggregation):

- Conversion funnel: sign-up → free usage → upgrade wall hit → checkout started → checkout completed
- MRR trend by plan
- Lifetime request pipeline: submitted → approved rate · time-to-approval · approved-but-unpaid rate
- Cancel reason distribution (from Stripe Portal cancel survey)
- Refund rate and reasons
- Free-tier limit hit rate — which specific limit drives most upgrades (stories vs kid count vs Pro module attempt)
- Institution mix: schools vs madrasas vs families as % of Lifetime revenue

---

Ready to implement? Say the phase and we'll build it.
