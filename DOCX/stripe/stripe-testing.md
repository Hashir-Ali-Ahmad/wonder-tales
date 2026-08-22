# WonderTales — Stripe & Payments QA Guide

End-to-end test plan for the payments module. Run before every
production deploy that touches billing code. Uses **Stripe test mode**
throughout — zero real money.

Related docs:
- [stripe.md](stripe.md) — first-time Stripe account + keys + CLI setup
- [freeVSpro.md](freeVSpro.md) — plan/tier design + entitlement contract
- [deployment.md](deployment.md) — how to actually deploy this thing

---

## Feature comparison — Free vs Pro vs Lifetime

Reference for every test in this doc. If a test's expected outcome
contradicts this table, the table wins — file a bug against the
implementation. All numeric limits (kid caps, story quotas, cooldowns)
are admin-editable at `/admin/billing/settings`; the values shown are
install defaults.

| Category | Feature | Free | Pro | Lifetime (Institutional) |
|---|---|---|---|---|
| **Profiles** | Kid profiles per account | 1 | Up to 5 | 8 to 20 |
| | Institutional branding | ❌ | ❌ | ✅ |
| **Access flow** | How to buy | Instant sign-up | Instant Stripe checkout | Admin approval required |
| | Custom pricing / invoice | ❌ | ❌ | ✅ |
| **Story generation** | AI stories per month | 5 | Unlimited | Unlimited |
| | Rate limit between story generations | 10 min cooldown | None | None |
| **English Reading** | Alphabets · Phonics · Sight · Blend | ✅ | ✅ | ✅ |
| | Builder · Families · Sentence · Stories · Blanks | ❌ | ✅ | ✅ |
| **Urdu Reading** | Alphabets · Sight · Blend | ✅ | ✅ | ✅ |
| | Builder · Families · Sentence · Stories · Blanks | ❌ | ✅ | ✅ |
| **Math** | Count · Add · Subtract · Compare | ✅ | ✅ | ✅ |
| | Clock · Fractions · Money · Number-line · Pahaday · Place-value · Urdu-counting · Skip-count · Even-odd | ❌ | ✅ | ✅ |
| **Islamic** | Kalimas · 5 Daily Duas · Iman ke Arkan | ✅ | ✅ | ✅ |
| | Prophets · Salah · Tajweed · Wudu · Halal-Haram · Hadith · Asma-ul-Husna · Akhlaq-Adab · Namaz recitations · Qaida · Foundations · Surahs | ❌ | ✅ | ✅ |
| **Pakistan** | Flag · Symbols | ✅ | ✅ | ✅ |
| | Heroes · Provinces · Cities · Currency · Independence · Naghmay | ❌ | ✅ | ✅ |
| **Science** | Animals · Body | ✅ | ✅ | ✅ |
| | Plants · Senses · Solar · Weather | ❌ | ✅ | ✅ |
| **Catalog content** | Books · Cartoons · Poems + Naghmay | ✅ | ✅ | ✅ |
| **Games + rewards** | Games · Drawing · Sticker album · Badges | ✅ | ✅ | ✅ |
| **Parent dashboard** | Basic KPIs · Leaderboard · Today snapshot · Live feed | ✅ | ✅ | ✅ |
| | 7-day trend sparklines · Advanced analytics + charts | ❌ | ✅ | ✅ |
| **Reports & exports** | Monthly report (view online) | ✅ | ✅ | ✅ |
| | PDF download · Certificate print · Story print booklets | ❌ | ✅ | ✅ |
| **Screen safety** | Screen-time · Bedtime · Eye-break · Distance warning | ✅ | ✅ | ✅ |
| **Platform** | PWA install (add to home screen) | ✅ | ✅ | ✅ |
| | Review previously-loaded pages offline (SW cache) | ✅ | ✅ | ✅ |
| | Bilingual (EN + Urdu) · Accessibility | ✅ | ✅ | ✅ |
| **Support** | Community help | ✅ | ✅ | ✅ |
| | Email support | ❌ | 48h | 24h + custom onboarding + training |
| | Early access to new modules | ❌ | ❌ | ✅ |
| | Lifetime badge on parent profile | ❌ | ❌ | ✅ |
| **Pricing (USD)** | Monthly | $0 | $4.99 / mo | — |
| | One-time (30 days) | — | $5.99 | — |
| | One-time (Lifetime) | — | — | $99+ (custom quote) |

**Free-tier tally:** ~18 modules unlocked (10+ hours of learning) — enough for a family to prove the app works before paying.
**Pro/Lifetime unlock:** ~40 additional modules.
**Cultural essentials stay free** (Islamic Kalimas + Duas, Pakistan flag + symbols, Urdu alphabet) — values decision.

---

## Prerequisites (once per machine)

Before running the QA suite the first time:

- [ ] `.env` filled with:
  - `MONGODB_URI` (Mongo running locally or Atlas connection string)
  - `NEXTAUTH_SECRET` + `NEXTAUTH_URL=http://localhost:3000`
  - Google OAuth creds
  - `GROQ_API_KEY`
  - `STRIPE_SECRET_KEY=sk_test_...`
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...`
  - `STRIPE_WEBHOOK_SECRET=whsec_...` (from `stripe listen`, see step 3 below)
  - Optionally `RESEND_API_KEY` + `EMAIL_FROM` if you want to verify the email flows
- [ ] Stripe CLI installed (`stripe --version` works)
- [ ] `stripe login` completed once (see [stripe.md](stripe.md) §5)
- [ ] Mongo empty of PricingConfig rows OR your existing seed is up-to-date

---

## Port: always 3000

The webhook is **not a separate service** — `/api/stripe/webhook` is a
route inside the app, so it's always on whatever port/domain the app is on:

```
Local:       stripe listen --forward-to localhost:3000/api/stripe/webhook
Production:  https://wondertales.pk/api/stripe/webhook      ← no port
```

Locally everything runs on **3000**. There is no second port to sync.

| Command | Mode | Port |
|---|---|---|
| `npm run dev` | Dev + hot reload | 3000 |
| `npm run preview` | Production build | 3000 |
| `npm start` | Production build (same as preview) | 3000 |

In production the port disappears entirely — the host injects `PORT`,
`server.ts` reads `process.env.PORT`, and the platform proxy fronts it
on 443. You register the plain HTTPS domain in the Stripe dashboard.

**Use `npm run preview` for payments QA.** Payment bugs that only appear
in production builds (hydration mismatches on the success page, cached
`/api/me/plan` responses, CSP headers baked at build time) never show up
under `npm run dev`.

Two things must agree locally:
1. `NEXTAUTH_URL=http://localhost:3000` in `.env`
2. `stripe listen --forward-to localhost:3000/api/stripe/webhook`

If they disagree, checkout redirects land on the wrong origin and webhooks
never arrive — silently, with no error. Need a second instance running at
the same time? `PORT=4000 npm start` — but then update both of the above.

### The two webhook secrets are different

| Environment | Where the secret comes from | Changes? |
|---|---|---|
| **Local** | Printed by `stripe listen` on every run | **Yes — fresh every session.** Re-copy + restart the server each time. |
| **Production** | Stripe Dashboard → Webhooks → your endpoint → "Signing secret" | No — stable until you delete the endpoint |

Never paste the local `whsec_` into production or vice versa — signature
verification will reject every event with a 400.

---

## Getting the environment running (every test session)

Three terminals in parallel:

**Terminal 1 — the app (production build for realistic testing):**
```bash
npm run build
npm run preview            # port 3000
```

**Terminal 2 — Stripe CLI webhook forwarder:**
```bash
# Port MUST match the server you started above.
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copy the printed whsec_... into .env's STRIPE_WEBHOOK_SECRET
# Then restart preview so the new secret is picked up.
```

**Terminal 3 — for `curl`, `stripe trigger`, and DB spot-checks.**

Before testing anything payment-related, seed the pricing:
```bash
npm run seed:pricing:stripe
# Creates Products + Prices in your Stripe test-mode account and links
# them into the PricingConfig collection. Idempotent.
```

---

## Test card cheat sheet

| Card | Behavior |
|---|---|
| `4242 4242 4242 4242` | Succeeds — the happy path |
| `4000 0000 0000 9995` | Declined (insufficient funds) |
| `4000 0000 0000 0341` | Succeeds, then fails on renewal — tests `past_due` |
| `4000 0025 0000 3155` | Requires 3D Secure — tests SCA challenge |
| `4000 0000 0000 0002` | Generic decline |

Expiry: any future date (e.g. `12/34`). CVC: any 3 digits (`123`). ZIP: any (`12345`).

Full catalog: **[https://docs.stripe.com/testing](https://docs.stripe.com/testing)**

---

## Test suite — run these in order

### 1. Free tier limits

**1.1 — Signup + default free plan**
- [ ] Sign up as a parent (Google OAuth)
- [ ] Visit `/parent/billing` → shows "Free" plan card, "See plans" CTA
- [ ] `GET /api/me/plan` → `plan: "free"`, `entitlements.maxChildren: 1`, `storiesRemaining: 5`

**1.2 — Kid profile cap (1 for free)**
- [ ] Add first kid → success
- [ ] Try to add second kid → **402** with `{ code: "quota_exceeded" }`
- [ ] Client shows the upgrade modal / message

**1.3 — Story quota (5/month for free)**
- [ ] Sign in as that kid
- [ ] Generate 5 stories back-to-back — each succeeds
  - (You may need to work around the 10-minute cooldown for testing; either wait, or temporarily set cooldown to 0 in `/admin/billing/settings`)
- [ ] 6th story attempt → **402** with `{ code: "quota_exceeded" }`

**1.4 — 10-minute cooldown for free tier**
- [ ] Generate 1 story
- [ ] Immediately try again → **429** with `{ code: "cooldown", waitMs: <ms> }`
- [ ] Wait 10 min OR set `AppSettings.freeStoryCooldownMs = 0` → success

**1.5 — Module gate (Pro-only pages)**
- [ ] As free kid, visit `/child/learn/math/fractions` → renders **`<UpgradeLock>`**, NOT the fractions game
- [ ] As free kid, visit `/child/learn/pakistan/heroes` → same UpgradeLock
- [ ] As free kid, visit `/child/learn/math/count` → normal module (free tier)
- [ ] Hit the module's underlying API directly (`curl -X POST /api/child/quiz/fractions ...`) → **402**

---

### 2. Pro Monthly checkout + webhook

**2.1 — Successful checkout**
- [ ] From `/pricing`, click Pro Monthly Start
- [ ] Redirected to Stripe Checkout → pay with `4242 4242 4242 4242`
- [ ] Redirected to `/parent/billing/success?session_id=...`
- [ ] Success page shows "Confirming payment…" → within ~2s flips to "You're on Pro (Monthly)!"
- [ ] Auto-routed to `/parent/dashboard`
- [ ] Terminal 2 (Stripe CLI) shows:
  - `checkout.session.completed [evt_...]` → 200 OK
  - `customer.subscription.created` → 200 OK
  - `invoice.paid` → 200 OK
- [ ] `GET /api/me/plan` → `plan: "pro-monthly"`, `planStatus: "active"`, `planExpiresAt` = ~31 days out

**2.2 — Idempotency**
- [ ] In terminal 2, note the event id (e.g. `evt_1P...`)
- [ ] `stripe events resend evt_1P... --live=false`
- [ ] Verify only ONE `PaymentEvent` row exists in Mongo for that id
- [ ] User plan unchanged (no double-application)

**2.3 — Add more kid profiles (Pro allows 5)**
- [ ] Add 2nd through 5th kid → all succeed
- [ ] Try 6th → **402**

**2.4 — Renewal (bumps expiry)**
- [ ] `stripe trigger invoice.paid`
- [ ] Refresh `/parent/billing` → `planExpiresAt` updated to next period end
- [ ] `planStatus` still `active`

**2.5 — Payment failure → past_due**
- [ ] Use test card `4000 0000 0000 0341` on a fresh checkout
- [ ] After initial success, `stripe trigger invoice.payment_failed`
- [ ] User's `planStatus` flips to `past_due`, but `plan` stays `pro-monthly`
- [ ] `/parent/billing` should show status warning (if UI reflects it)

---

### 3. Cancel + resubscribe

**3.1 — Cancel at period end (from Customer Portal)**
- [ ] `/parent/billing` → click "Manage subscription"
- [ ] Redirected to Stripe Portal
- [ ] Click Cancel → confirm at period end
- [ ] Portal returns you to `/parent/billing`
- [ ] Webhook `customer.subscription.updated` fires with `cancel_at_period_end: true`
- [ ] `plan` → `pro-canceled`, `planStatus` still active, `planExpiresAt` unchanged
- [ ] Card shows "Access ends [date]"

**3.2 — Access continues until expiry**
- [ ] Still able to generate unlimited stories
- [ ] Still able to use Pro-only modules

**3.3 — Downgrade at expiry**
- [ ] Fast-forward time in Stripe test mode:
  ```bash
  stripe trigger customer.subscription.deleted
  ```
- [ ] `plan` → `free`, `planStatus` → `expired`
- [ ] Pro modules now show UpgradeLock

**3.4 — Resubscribe reuses the Stripe Customer**
- [ ] Buy Pro Monthly again from `/pricing`
- [ ] Check Stripe dashboard: SAME `cus_...` id
- [ ] Payment history preserved on that customer

---

### 4. Pro One-Time Month

**4.1 — Purchase**
- [ ] `/pricing` → Pro One-Time Start → Stripe Checkout → pay
- [ ] Land on success page
- [ ] `plan: "pro-onetime"`, `planExpiresAt` = now + 30 days
- [ ] `stripeSubscriptionId` is null (no recurring)

**4.2 — No auto-renewal**
- [ ] Fast-forward `planExpiresAt` in DB (or wait 30 days)
- [ ] Re-check `/api/me/plan` → `plan: "free"` (via `isPaidPlanActive` check)
- [ ] No Stripe invoice fires

---

### 5. Institutional Lifetime — full request → approve → pay

**5.1 — Public submits request**
- [ ] Visit `/institutions/apply` (no auth needed)
- [ ] Fill form: org name, contact, email, kids=10, use case
- [ ] Submit → land on `/institutions/thanks?ref=<id>`
- [ ] Reference id shown, matches new `LifetimeRequest._id` in Mongo
- [ ] If Resend configured: confirmation email received

**5.2 — Rate limits**
- [ ] Submit 5 requests from same IP → 6th → **429** (IP rate limit)
- [ ] Submit 2 requests same email → 3rd same-email → **429** (email rate limit)

**5.3 — Admin sees request**
- [ ] Sign in as admin → sidebar → Lifetime Requests → new row visible with status `pending`

**5.4 — Approve → generates Stripe payment link**
- [ ] Expand row → click Approve
- [ ] Fill amount $99 + kids 10 + note "test approval" → Confirm
- [ ] Response includes `paymentLinkUrl` starting with `https://checkout.stripe.com/...`
- [ ] Row now shows green "Payment link" card with Copy + Open buttons
- [ ] `LifetimeRequest.status` = `approved`, `paymentLinkExpiresAt` = 14 days out
- [ ] `PaymentEvent` row created with `type: "admin.lifetime.approve"`, `actingAdminId` present
- [ ] If Resend configured: applicant receives approval email with link

**5.5 — Applicant pays**
- [ ] Open the payment link → Stripe Checkout with amount $99
- [ ] Pay with test card
- [ ] Webhook `checkout.session.completed` fires with `metadata.lifetimeRequestId`
- [ ] `LifetimeRequest.status` = `paid`, `linkedUserId` populated
- [ ] User doc: `plan: "lifetime"`, `planStatus: "active"`, `planExpiresAt: null`, `lifetimeMaxKids: 10`, `lifetimeOrgName` set
- [ ] `/parent/billing` for that user shows "Lifetime (Institutional)" card with org name + kids cap

**5.6 — Amount floor enforced server-side**
- [ ] From a new request, try to approve at amount $50 (below $99 min) → **400**
- [ ] Try amount `-100` → **400**

**5.7 — Kid cap enforced server-side**
- [ ] Try to approve with kids=30 → **400** (default max 20)

**5.8 — Lifetime purchase via regular checkout is blocked**
- [ ] `curl -X POST /api/stripe/checkout -d '{"sku":"lifetime-usd"}'` → **400** (unknown SKU)

**5.9 — Deny flow**
- [ ] On a fresh pending request, click Deny → pick reason `unable_to_verify` → Confirm
- [ ] `status: "denied"`, `denialReason` populated
- [ ] If Resend: denial email received by applicant

**5.10 — Grant without payment (partner / demo)**
- [ ] Fresh pending request → click "Grant without payment"
- [ ] Try WITHOUT note → **400** (audit note required)
- [ ] Add note "Partner madrasa — approved by CEO" + Confirm
- [ ] User upgraded to Lifetime with no Stripe charge
- [ ] `PaymentEvent` with `type: "admin.lifetime.grant"` + note

**5.11 — Payment link expiry**
- [ ] Approve a request, wait 14 days (or fake `paymentLinkExpiresAt` in DB to past)
- [ ] Attempt to pay via the stale link → webhook rejects (`invalid` action logged)
- [ ] Nightly job (if wired) marks request as `expired`

---

### 6. Admin Customer actions

**6.1 — Refund (partial)**
- [ ] Pick a Pro Monthly user → expand row → Refund
- [ ] Amount $2 + reason "requested_by_customer" + note "customer requested refund of half"
- [ ] Confirm → success message shows `Refunded $2.00`
- [ ] User NOT downgraded (partial refund)
- [ ] `PaymentEvent` with `type: "admin.refund"`, `fullRefund: false`
- [ ] If Resend: customer receives refund confirmation

**6.2 — Refund (full → downgrade)**
- [ ] Same user → Refund again → leave amount empty (= full)
- [ ] Confirm → success shows "user downgraded to free"
- [ ] `plan: "free"`, `planStatus: "expired"`
- [ ] Webhook `charge.refunded` also arrives independently → idempotent no-op

**6.3 — Cross-customer refund blocked**
- [ ] Try to refund a charge id that belongs to a different customer via explicit `chargeId` param → **403**

**6.4 — Cancel subscription (period end)**
- [ ] Pro Monthly user → Cancel sub → radio: period_end → note → Confirm
- [ ] Stripe `customer.subscription.updated` fires → user becomes `pro-canceled`

**6.5 — Cancel subscription (immediate)**
- [ ] Pro Monthly user → Cancel → radio: now → note → Confirm
- [ ] Stripe `customer.subscription.deleted` fires → user becomes `free` immediately

**6.6 — Extend expiry (compensation)**
- [ ] Pro Monthly user → Extend expiry → days=7 → note "outage comp" → Confirm
- [ ] `planExpiresAt` bumped 7 days forward
- [ ] Try days=0 → **400**
- [ ] Try days=400 → **400** (max 365)
- [ ] Try on Free user → **400**
- [ ] Try on Lifetime user → **400**

**6.7 — Adjust kid cap (Lifetime only)**
- [ ] Lifetime user with cap=10, currently 8 kids → Adjust to 15 → success
- [ ] Try to adjust to 5 (below current 8 kids) → **409** with `currentKidCount` in body
- [ ] Try on Pro user → **400**

---

### 7. Payments tab

**7.1 — Timeline view**
- [ ] `/admin/billing/payments` → shows every `PaymentEvent` sorted newest first
- [ ] Filter by type (subscription / one-time / lifetime / refund) → URL syncs `?type=...`
- [ ] Filter by status
- [ ] Date range chip
- [ ] Search by customer email

**7.2 — CSV export**
- [ ] Apply some filters
- [ ] Click Export CSV
- [ ] Downloaded file contains rows matching the current filter
- [ ] Columns: date, customer email, plan, type, amount, currency, stripe id

**7.3 — Reconcile with Stripe**
- [ ] Manually delete a random `PaymentEvent` row from Mongo (that corresponds to a real Stripe event)
- [ ] Click Reconcile with Stripe → date range covering that event
- [ ] Report shows the missing row → re-processes it → row reappears

---

### 8. Pricing tab

**8.1 — Live price edit**
- [ ] `/admin/billing/pricing` → shows Pro Monthly + Pro One-Time rows
- [ ] Click Edit on Pro Monthly → change $4.99 → $5.99 + note "test raise"
- [ ] Confirm
- [ ] Verify in Stripe dashboard: NEW Price exists with amount 599, OLD Price is `active: false`
- [ ] `PricingConfig.stripePriceId` updated, old id pushed to `archivedPriceIds`
- [ ] `/pricing` public page now shows $5.99

**8.2 — Fresh checkout uses new price**
- [ ] From a fresh customer, buy Pro Monthly → charged $5.99

**8.3 — Existing subscriber untouched (default)**
- [ ] The customer from test 2.1 is on the OLD $4.99 price
- [ ] Their next renewal is still $4.99

**8.4 — Migrate existing subscribers checkbox**
- [ ] Edit price again → $6.99, tick "Migrate existing subscribers at next renewal" + note
- [ ] Confirm
- [ ] Existing subscribers show scheduled migration (via `stripe.subscriptions.update` items)
- [ ] Their next `invoice.paid` will be $6.99

**8.5 — Server-side floors**
- [ ] Try to update to $0.50 (below $0.99 floor) → **400**
- [ ] Try $100.00 (above $99.99 ceiling on monthly) → **400**

**8.6 — Cool-down (1/hour per SKU)**
- [ ] Immediately try another edit on the same SKU → **429**

---

### 9. AppSettings — admin-editable limits

**9.1 — Free story quota**
- [ ] `/admin/billing/settings` → change "Free stories per month" from 5 → 3
- [ ] Save → visit `/api/me/plan` as a free user → `storiesRemaining: 3` (or less if already used some)

**9.2 — Free story cooldown**
- [ ] Change cooldown from 10 min → 0
- [ ] Save → free user can generate stories back-to-back without 429

**9.3 — Free kid cap**
- [ ] Change "Free max kids" from 1 → 2
- [ ] Save → free user can now add a 2nd kid

**9.4 — Pro kid cap**
- [ ] Change "Pro max kids" from 5 → 10
- [ ] Save → existing Pro user can add up to 10 kids

**9.5 — Lifetime min price**
- [ ] Change from $99 → $149
- [ ] Save → approve API now refuses amounts under $149

**9.6 — Cache TTL**
- [ ] AppSettings edits take effect within 30s (in-process cache)
- [ ] Verify by editing then hitting `/api/me/plan` after 35s — new value present

---

### 10. Webhook 4-layer confirmation

**10.1 — Layer 1: signature verification**
- [ ] `curl -X POST http://localhost:3000/api/stripe/webhook -H "Content-Type: application/json" -d '{}'` (no stripe-signature header)
  → **400** "Missing stripe-signature"
- [ ] Same with a fake `stripe-signature: bogus` header → **400** "Invalid signature"
- [ ] No `PaymentEvent` row created

**10.2 — Layer 2: idempotency**
- [ ] `stripe trigger checkout.session.completed` → note event id
- [ ] `stripe events resend <event-id>` → server returns 200 "duplicate"
- [ ] Only ONE `PaymentEvent` row exists

**10.3 — Layer 3: retry guarantee**
- [ ] Temporarily add `throw new Error("test")` in the webhook route AFTER PaymentEvent creation but BEFORE side effects
- [ ] Trigger an event → webhook returns 500 → Stripe queues retry
- [ ] Remove the throw
- [ ] Wait for Stripe retry (may take up to 1 hour on first retry)
- [ ] Event eventually lands and user upgrades

**10.4 — Layer 4: reconciliation** (covered in test 7.3)

---

### 11. UI polish + edge cases

**11.1 — Success page timeout state**
- [ ] Force a webhook to be slow (temporarily add a `setTimeout(15000)` in the handler)
- [ ] Complete a checkout
- [ ] Success page should show "Payment received. Your account is being upgraded…" after 15s
- [ ] Refresh button works

**11.2 — Cancel page**
- [ ] Start a checkout, click Back in Stripe → land on `/parent/billing/cancel`
- [ ] Two CTAs: "Back to dashboard" + "See plans again"
- [ ] No charge, plan still free

**11.3 — Public `/pricing` reads live prices**
- [ ] Change price in admin → refresh `/pricing` → new amount shown

**11.4 — UpgradeLock components on Pro modules**
- [ ] Visit `/child/learn/math/fractions` as free → UpgradeLock with "Fractions is unlocked with Pro" + Pro-specific benefit copy
- [ ] Click "See plans" → goes to `/pricing`

---

### 12. Email flows (Resend configured)

**12.1 — Lifetime approve**
- [ ] Approve a request → applicant receives email:
  - Subject: "Your WonderTales Lifetime is approved"
  - Contains payment link
  - Contains amount label ($99 formatted)
  - Contains 14-day expiry date
  - Branded header + footer

**12.2 — Lifetime deny**
- [ ] Deny a request with reason "unable_to_verify" → applicant receives:
  - Subject: "About your WonderTales Lifetime request"
  - Contains human-readable reason
  - Link to `/pricing` for alternative plans

**12.3 — Refund confirmation**
- [ ] Refund a charge → customer receives:
  - Subject: "Refund confirmed"
  - Amount + "5–10 business days" note
  - If full refund: "moved back to Free plan"
  - If partial: "subscription remains active"

**12.4 — Emails skipped when Resend not configured**
- [ ] Remove `RESEND_API_KEY` from `.env`, restart server
- [ ] Boot log warns "Payments emails disabled"
- [ ] All admin actions still succeed (email is fire-and-forget)

---

## Common issues + fixes

**"Webhook signature verification failed"**
- The `STRIPE_WEBHOOK_SECRET` in `.env` must match the current `stripe listen` session's `whsec_...`
- The CLI generates a NEW secret every session — always copy fresh + restart the server
- Body must be raw — our route uses `req.text()`. Don't add middleware that JSON-parses it

**"stripe listen" shows events but they don't reach localhost**
- Confirm the server is actually running on 3000 (`curl http://localhost:3000` should return HTML)
- Confirm the forward target matches: `--forward-to localhost:3000/api/stripe/webhook`
- Check firewall — CLI uses outbound WebSocket to Stripe
- Try from a home network

**Checkout redirects then returns "Something went wrong"**
- `PricingConfig.stripePriceId` missing → re-run `npm run seed:pricing:stripe`
- Old Product/Price archived in Stripe dashboard → re-seed

**"duplicate" in webhook logs**
- Expected + safe. Idempotency layer at work
- Only the first arrival applies side effects

**Test card "not enabled for testing"**
- You're using a live-mode key. Test cards only work with `sk_test_...` / `pk_test_...`

**AppSettings edits don't apply**
- 30-second in-process cache — wait or restart preview

---

## Pre-production sign-off checklist

Before flipping live keys and going to production:

- [ ] All tests in sections 1-11 pass in Stripe test mode
- [ ] Emails tested in section 12 (Resend account ready with verified domain)
- [ ] Production webhook endpoint added in Stripe dashboard (`https://<prod-domain>/api/stripe/webhook`) with the 7 events subscribed (see stripe.md §9)
- [ ] Production `STRIPE_WEBHOOK_SECRET` set (different from local one)
- [ ] Production `STRIPE_SECRET_KEY=sk_live_...` set (in production env only, never `.env`)
- [ ] `NEXTAUTH_URL` = production domain
- [ ] Mongo backups running (payment history is auditable data — must be recoverable)
- [ ] Stripe dashboard notifications turned on for `charge.dispute.created`, `radar.early_fraud_warning.created`
- [ ] Terms + Privacy pages linked from `/pricing` include refund policy
- [ ] Support email inbox is monitored — refund/cancel/deny emails all list a reply-to address
- [ ] Admin knows how to use `/admin/billing/*` (walkthrough given)
- [ ] `LIFETIME_MAX_KIDS` / `LIFETIME_MIN_PRICE_USD_CENTS` env defaults are sensible for production
- [ ] Rate limits on `/api/stripe/checkout` + `/api/lifetime/request` verified
- [ ] Domain has HTTPS certificate active
- [ ] Webhook endpoint reachable from Stripe's public IPs (test with `stripe trigger` targeting production URL from `stripe listen --print-secret` off)
- [ ] `charge.refunded` webhook wired + tested in prod-like environment
- [ ] Rollback plan: if payments break, how quickly can you disable checkout? (see deployment.md)

Once all boxes ticked → deploy live keys → monitor first 24h closely.
