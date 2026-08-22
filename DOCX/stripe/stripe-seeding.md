# WonderTales — Price Seeding Guide

How `PricingConfig` rows and Stripe Products/Prices get created, why the
design is split across two systems, and what to run when.

Related docs:
- [stripe.md](stripe.md) — Stripe account, API keys, CLI setup
- [stripe-testing.md](stripe-testing.md) — full payments QA suite
- [deployment.md](../deployment/deployment.md) — production deploy
- [freeVSpro.md](../md-files/freeVSpro.md) — tier design + entitlements

---

## TL;DR

```bash
npm run seed:pricing          # Mongo rows only (no Stripe account needed)
npm run seed:pricing:stripe   # Mongo rows + Stripe Products/Prices + link them
```

Both are **idempotent** — run them as many times as you like. Existing
rows are skipped; missing Stripe Prices are backfilled.

---

## 1. The problem this solves

Stripe Checkout cannot accept "charge this customer $4.99." It needs a
**Price ID** — an object like `price_1P8xKjJ2eZvKYlo2C0abcdef` that
already exists inside your Stripe account.

So something has to:
1. Create the Product ("WonderTales Pro")
2. Create the Price under it ($4.99/month)
3. **Remember the resulting `price_...` ID** so checkout can reference it

That is exactly what the seed script does.

---

## 2. Two-layer design

```
   MONGO  (PricingConfig)                    STRIPE
┌────────────────────────────┐          ┌──────────────────────────────┐
│ sku:            pro-monthly-usd │      │ Product  prod_ABC123         │
│ displayName:    Pro — Monthly   │      │   name:  "WonderTales Pro"   │
│ currency:       USD             │ ───► │   metadata.slug:             │
│ amountCents:    499             │      │     "wondertales-pro"        │
│ interval:       "month"         │      │                              │
│ stripeProductId prod_ABC123 ────┼──────┤   └── Price  price_1P8xKj    │
│ stripePriceId   price_1P8xKj ◄──┼──────┤         unit_amount:  499    │
│ archivedPriceIds: []            │      │         currency:     usd    │
└────────────────────────────┘          │         recurring: {month}   │
                                        └──────────────────────────────┘
```

**Mongo is the lookup table.** Checkout receives a `sku`, looks up the row,
reads `stripePriceId`.

**Stripe holds the billable object.** It is the only thing that can
actually charge a card.

The seed script's whole job is creating the right-hand side and writing
its IDs into the left-hand side.

### Why the IDs live in Mongo and not in `.env`

Because the admin Pricing tab (`/admin/billing/pricing`) has to change
prices **without a redeploy**, and because **Stripe Prices are immutable** —
you cannot edit `$4.99` into `$5.99`. The only way to "change" a price is:

1. Create a **new** Price object
2. Archive the old one (`active: false`)
3. Point new checkouts at the new ID

With the ID in Mongo, the admin API does all three in one request and the
change is live immediately. With the ID in an env var you would need a
code change + redeploy for every price experiment.

`archivedPriceIds` keeps the history, so a webhook event that references a
retired Price still resolves to the right SKU.

---

## 3. What actually gets seeded

Defined in `scripts/seed-pricing.ts` → `DEFAULTS`:

| SKU | Display name | Amount | Interval | Stripe Product slug |
|---|---|---|---|---|
| `pro-monthly-usd` | WonderTales Pro — Monthly | `499` ($4.99) | `month` | `wondertales-pro` |
| `pro-onetime-usd` | WonderTales Pro — One Month | `599` ($5.99) | `null` (one-time) | `wondertales-pro-onetime` |

**Amounts are in cents.** `499` = $4.99. Never write floats.

**`interval: null` means one-time.** The checkout API reads this field to
decide whether to open a Stripe Checkout Session in `subscription` mode or
`payment` mode.

### What is NOT seeded: Lifetime

Institutional Lifetime has **no fixed Price object** and never appears in
`PricingConfig`. Each approval is negotiated, so the admin approve endpoint
creates a one-off Checkout Session with a custom `unit_amount` at approval
time. See [freeVSpro.md](../md-files/freeVSpro.md) §6.

### What is NOT seeded: PKR

USD-only while Stripe is the sole provider. PKR SKUs return when SafePay
lands — the `currency` enum and `PaymentProvider` interface already
accommodate them, so it's a seed-list change, not a migration.

---

## 4. The two modes

### `npm run seed:pricing` — database only

Creates the `PricingConfig` rows with `stripePriceId` left `null`.

Use it when:
- You don't have a Stripe account yet
- CI / a teammate's machine with no secrets
- You just want the app to boot without payment errors

The app runs fine. Checkout returns a clear 500 pointing you at the other
command.

### `npm run seed:pricing:stripe` — database + Stripe

Everything above, **plus** creates the Stripe Products and Prices and
writes their IDs back into Mongo.

Requires `STRIPE_SECRET_KEY` in `.env`. The script hard-fails with a
readable message if it's missing rather than half-completing.

---

## 5. Step-by-step: what `--with-stripe` does per SKU

For each entry in `DEFAULTS`:

**1. Does the Mongo row exist?**
- No → create it (`+ created pro-monthly-usd`)
- Yes → leave it alone (`= pro-monthly-usd exists (skipping row create)`)

**2. Does the row already have `stripePriceId`?**
- Yes → skip entirely. Nothing else happens for this SKU.
- No → continue.

**3. Find or create the Stripe Product.**
```ts
stripe.products.search({ query: `metadata['slug']:'wondertales-pro'` })
```
Stripe does **not** dedupe Products by name, so the script tags each one
with `metadata.slug` and searches on that. Found → reuse. Not found →
create. Result is cached in-process so two SKUs sharing a Product don't
each create one.

**4. Create the Price.**
```ts
stripe.prices.create({
  product:     prod_ABC123,
  currency:    "usd",
  unit_amount: 499,
  recurring:   { interval: "month" },   // omitted entirely when interval is null
  nickname:    "WonderTales Pro — Monthly",
})
```

**5. Write both IDs back to the Mongo row and save.**
```
  ↳ linked Stripe Price price_1P8xKj...
```

### Idempotency guarantees

| Situation | What happens on re-run |
|---|---|
| Row + Price both exist | Nothing. Two skip messages. |
| Row exists, Price missing | **Backfills** just the Price. This is the common upgrade path. |
| Neither exists | Creates both. |
| Product exists in Stripe from an earlier run | Found via `metadata.slug`, reused — no duplicate Product. |

You can safely run it after every deploy, in a postinstall hook, or by
hand whenever you're unsure.

---

## 6. Reading the output

```
Connected to Mongo. Seeding pricing…
  + created pro-monthly-usd
    ↳ linked Stripe Price price_1P8xKjJ2eZvKYlo2C0abcdef
  = pro-onetime-usd exists (skipping row create)
    ↳ linked Stripe Price price_1P8xKmJ2eZvKYlo2Dghijkl
Done.
```

| Symbol | Meaning |
|---|---|
| `+ created <sku>` | New Mongo row inserted |
| `= <sku> exists` | Row already there, untouched |
| `↳ linked Stripe Price <id>` | Stripe Price created and written into the row |
| *(no `↳` line)* | Row already had a Price ID, or `--with-stripe` wasn't passed |

---

## 7. How checkout consumes the seeded data

`POST /api/stripe/checkout` with body `{ "sku": "pro-monthly-usd" }`:

1. Validate the SKU against the `PRICING_SKUS` allowlist → 400 if unknown
2. `PricingConfig.findOne({ sku })` → 500 if the row is missing
   *"Unknown SKU — has the seed script been run?"*
3. Check `stripePriceId` → 500 if null
   *"has no Stripe Price yet. Run npm run seed:pricing:stripe first."*
4. Derive the Checkout mode from `interval`:
   - `"month"` / `"year"` → `mode: "subscription"`
   - `null` → `mode: "payment"`
5. Ensure the user has a Stripe Customer (create on first purchase, reuse after)
6. Create the Checkout Session with `providerPriceId: row.stripePriceId`
7. Return `{ url }` → client redirects

### The client never sends an amount

It sends a **SKU**. The server resolves the price from the database.

This is deliberate. If the client could pass `{ amount: 1 }`, anyone could
buy Pro for one cent by editing the request in DevTools. Server-side price
resolution makes that impossible.

---

## 8. Seeding production

Same command, different credentials:

```bash
MONGODB_URI="<production-uri>" \
STRIPE_SECRET_KEY="sk_live_..." \
npm run seed:pricing:stripe
```

Or SSH into the host and run it there with the production env already loaded.

### Test mode and live mode are separate universes

A `price_1P...` created in test mode **does not exist** in live mode.
They're entirely separate object spaces on Stripe's side. Production needs
its own seed run against the live key, producing different IDs.

Same for the Mongo side: your production database has its own
`PricingConfig` collection.

### When to run it

**Once**, after the first production deploy — before anyone tries to buy.
Then never again unless you add a new SKU. Price *changes* go through the
admin Pricing tab, not the seed script.

---

## 9. Relationship to the admin Pricing tab

| | Seed script | Admin Pricing tab |
|---|---|---|
| **Purpose** | Bootstrap — create SKUs that don't exist | Reprice SKUs that already exist |
| **When** | Once per environment, at setup | Any time, no deploy |
| **Creates Stripe Price?** | Yes, if missing | Yes, a new one every edit |
| **Archives old Price?** | No (nothing to archive) | Yes — `active: false` |
| **Touches `archivedPriceIds`?** | No | Yes — pushes the retired ID |
| **Affects existing subscribers?** | No | Only if "migrate" is ticked |
| **Requires audit note?** | No (it's a CLI setup step) | Yes — logged to `PaymentEvent` |

Rule of thumb: **seed once, then never touch it again.** All ongoing price
management happens in the admin UI.

---

## 10. Troubleshooting

**`MONGODB_URI not set — check your .env`**
The script loads env via `@next/env` from the project root. Run it from the
repo root, not from inside `scripts/`.

**`--with-stripe requested but STRIPE_SECRET_KEY is missing. Aborting.`**
Add the key to `.env`. The script refuses to run half-way rather than
creating rows it can't link.

**Checkout says "has no Stripe Price yet"**
Rows exist but were seeded DB-only. Run `npm run seed:pricing:stripe` — it
backfills just the missing Price IDs.

**Duplicate Products appearing in the Stripe dashboard**
Someone renamed a Product in the dashboard and removed its
`metadata.slug`. The search can't find it, so the script creates a new one.
Re-add `slug` in the Product's metadata, delete the duplicate, re-run.

**Wrong amount after seeding**
The script only sets the amount on **creation**. If a row already exists
with the old amount, editing `DEFAULTS` does nothing. Change the price
through the admin Pricing tab, or delete the row and re-seed if nobody has
purchased yet.

**Seeded against the wrong Stripe account**
Check whether `STRIPE_SECRET_KEY` starts with `sk_test_` or `sk_live_`.
To move: clear `stripePriceId` on the affected rows, then re-run with the
correct key.

```js
// One-off cleanup in a mongo shell / script
db.pricingconfigs.updateMany({}, { $unset: { stripePriceId: "", stripeProductId: "" } })
```

**Everything looks right but checkout still 500s**
Verify the Price is `active` in the Stripe dashboard. An archived Price
can't back a new Checkout Session.

---

## 11. Adding a new SKU later

1. Add the slug to `PRICING_SKUS` in `models/PricingConfig.ts`
2. Add an entry to `DEFAULTS` in `scripts/seed-pricing.ts`
3. Run `npm run seed:pricing:stripe` — existing SKUs are skipped, only
   the new one is created
4. Update the checkout API's allowlist if it filters further
5. Surface it on `/pricing` and in the admin Pricing tab
6. Repeat step 3 in production

Because the script is idempotent, step 3 is safe to run on a live system.

---

## Quick reference

| Command | Effect |
|---|---|
| `npm run seed:pricing` | Mongo rows only |
| `npm run seed:pricing:stripe` | Mongo rows + Stripe Products/Prices + link |

| File | Role |
|---|---|
| `scripts/seed-pricing.ts` | The seeder |
| `models/PricingConfig.ts` | Schema + `PRICING_SKUS` allowlist |
| `lib/payments/stripe.ts` | `createPrice()` / `archivePrice()` implementation |
| `app/api/stripe/checkout/route.ts` | Reads `stripePriceId` at checkout time |
| `app/api/admin/pricing/update/route.ts` | Repricing (new Price + archive old) |
