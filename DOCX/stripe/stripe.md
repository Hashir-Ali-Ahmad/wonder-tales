# Stripe setup — WonderTales

Complete step-by-step guide to wiring Stripe into WonderTales, from
creating a Stripe account to running the full payment flow locally
and in production.

**Time to complete:** ~30 minutes end-to-end.

---

## What you'll end up with

After following this doc:

- A Stripe account (test mode by default — no real money moves)
- Three environment variables set in `.env`:
  - `STRIPE_SECRET_KEY` — server-side full-access API key
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — safe-to-expose client key
  - `STRIPE_WEBHOOK_SECRET` — signs webhook requests so we can verify them
- Stripe Products + Prices seeded (via `npm run seed:pricing:stripe`)
- Stripe CLI forwarding live webhook events to your local `/api/stripe/webhook`
- The full checkout → webhook → user upgrade flow working end-to-end

---

## Step 1 — Create a Stripe account

1. Go to **[https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)**.
2. Sign up with your email. Use any real address — you'll receive a
   verification email.
3. **You do NOT need to complete "Activate your account"** to develop.
   Test-mode works fully without submitting any tax/business info. Only
   activate when you're ready to accept real money in production.

### Stripe Pakistan reality check
Pakistani businesses cannot directly onboard as a live Stripe merchant.
For **test mode** (dev + FYP demo) any country works. For **live payments**
you'll need a US/UK/UAE incorporated entity — see `freeVSpro.md` §0 for
the full multi-provider rationale.

---

## Step 2 — Confirm you're in Test Mode

Stripe defaults new accounts to Test mode. Verify:

1. Open **[https://dashboard.stripe.com/test/dashboard](https://dashboard.stripe.com/test/dashboard)**.
2. Look at the top-right of the dashboard — there's a **"Test mode"**
   toggle switch. It should be **ON** (the switch is highlighted orange).
3. If it says "Viewing live data" or the toggle is off, click it to
   switch to test mode.

Every URL in this doc uses `/test/` in the path — those are the test-mode
dashboard pages. The `/live/` equivalents only work once your account
is fully activated.

---

## Step 3 — Get your API keys (`STRIPE_SECRET_KEY` + `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`)

1. Go to **[https://dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys)**.
2. You'll see two keys under "Standard keys":
   - **Publishable key** — starts with `pk_test_...`
   - **Secret key** — starts with `sk_test_...` (click "Reveal test key" to view)

### Copy the **Publishable key** (`pk_test_...`)

Paste it into your `.env` file as:

```bash
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...your_full_key_here...
```

This key is safe to expose to browsers — it can only create Checkout Sessions
via your server, not perform destructive actions.

### Copy the **Secret key** (`sk_test_...`)

Paste it into your `.env` file as:

```bash
STRIPE_SECRET_KEY=sk_test_51...your_full_key_here...
```

⚠️ **NEVER commit this to git.** It gives full API access to your Stripe
account. Only put it in `.env` (already in `.gitignore`), never in
`.env.example`.

### About "Restricted keys" (skip for WonderTales)

Stripe also lets you create **restricted keys** with scoped permissions.
**We use the full Standard secret key**, not a restricted one, because
WonderTales needs to:
- Create + retrieve Customers (`customers` scope)
- Create + retrieve + update Checkout Sessions (`checkout_sessions`)
- Create + retrieve Products + Prices (`products`, `prices`)
- Create Subscriptions + read/update them (`subscriptions`)
- Create Refunds (`refunds`)
- Create Billing Portal Sessions (`billing_portal`)
- Read Events for reconciliation (`events`)

That's most of the API surface — creating a restricted key with all those
scopes is more work than it's worth for a single-tenant app. **Use the
Standard secret key.** In multi-tenant / marketplace apps you'd reach for
restricted keys.

---

## Step 4 — Install the Stripe CLI (for local webhook testing)

Webhooks are how Stripe tells your server "the payment succeeded, the
subscription renewed". In production Stripe POSTs directly to your public
URL. Locally you need the Stripe CLI to forward those events to your
`localhost` server.

### Windows

Two options:

**Option A — Scoop (recommended):**
```powershell
scoop install stripe
```

**Option B — Direct download:**
1. Go to **[https://github.com/stripe/stripe-cli/releases/latest](https://github.com/stripe/stripe-cli/releases/latest)**
2. Download `stripe_X.Y.Z_windows_x86_64.zip`
3. Extract `stripe.exe` to a folder in your PATH (e.g. `C:\Users\<you>\bin`)
4. Open a new terminal and run `stripe --version` to confirm

### macOS

```bash
brew install stripe/stripe-cli/stripe
```

### Linux

Follow **[https://docs.stripe.com/stripe-cli#install](https://docs.stripe.com/stripe-cli#install)** — most distros have an apt/yum/pacman package.

### Confirm install

```bash
stripe --version
# → stripe version 1.x.x
```

---

## Step 5 — Log the CLI into your Stripe account

```bash
stripe login
```

- The CLI prints a pairing code and opens
  **[https://dashboard.stripe.com/stripecli/confirm_auth](https://dashboard.stripe.com/stripecli/confirm_auth)**
  in your browser.
- Click **"Allow access"**. The CLI confirms with `> Done!`

The CLI stores the auth token in `~/.config/stripe/config.toml` (macOS/Linux)
or `%APPDATA%\stripe\config.toml` (Windows). You only need to do this once.

---

## Step 6 — Forward webhooks to your local server (get `STRIPE_WEBHOOK_SECRET` for dev)

The webhook is a route inside the app (`/api/stripe/webhook`), not a
separate service — it lives on whatever port the app is on. This project
uses **3000** for everything: `npm run dev`, `npm run preview`, and
`npm start` all bind to it.

With your server running (either `npm run dev` or `npm run preview`):

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

The first line of output is your **webhook signing secret** for local dev:

```
> Ready! Your webhook signing secret is whsec_1a2b3c4d5e...  (^C to quit)
```

**Copy that `whsec_...` value into `.env`:**

```bash
STRIPE_WEBHOOK_SECRET=whsec_1a2b3c4d5e...your_local_secret...
```

**Restart your Next.js preview server** — env vars are read on boot only:

```bash
# Stop the previous preview (Ctrl+C in its terminal, or:)
# On Windows PowerShell:
netstat -ano | findstr ":3000"
taskkill /PID <pid> /F

# Restart:
npm run preview
```

Leave the `stripe listen` process running in a separate terminal —
every test-mode event fires to it and forwards to your local `/api/stripe/webhook`.

### What the CLI does

- It opens a persistent WebSocket to Stripe's servers.
- Whenever Stripe fires a webhook event (from your test-mode dashboard,
  API calls, or the CLI's own `stripe trigger` command), it forwards
  the event to your `localhost:3000/api/stripe/webhook` with a valid
  signature.
- The signing secret is EPHEMERAL — it changes every time you run
  `stripe listen` in a new session. Save it fresh each time OR use
  `--print-secret` to just print it.

---

## Step 7 — Seed the pricing rows

Stripe needs Products + Prices to exist before Checkout can reference them.
We store the Price IDs in Mongo (`PricingConfig` collection) so admins can
reprice from the UI later. The seed script creates both in one shot:

```bash
# Just the DB rows (works without Stripe keys — useful for local-only setups)
npm run seed:pricing

# DB rows + Stripe Products + Stripe Prices, linked
npm run seed:pricing:stripe
```

Sample output:
```
Connected to Mongo. Seeding pricing…
  + created pro-monthly-usd
    ↳ linked Stripe Price price_1P...
  + created pro-monthly-pkr
    ↳ linked Stripe Price price_1P...
  + created pro-onetime-usd
    ↳ linked Stripe Price price_1P...
  + created pro-onetime-pkr
    ↳ linked Stripe Price price_1P...
Done.
```

The script is **idempotent** — running it twice does nothing on rows
that already exist. If a row already exists WITHOUT a Stripe Price
attached and you re-run with `--with-stripe`, the missing Price gets
backfilled.

Verify the Products landed in Stripe:
**[https://dashboard.stripe.com/test/products](https://dashboard.stripe.com/test/products)**

---

## Step 8 — Test the full flow

You need three terminals running in parallel:

**Terminal 1 — the app:**
```bash
npm run preview
```

**Terminal 2 — the webhook forwarder:**
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

**Terminal 3 — for `curl` + trigger commands.**

### Test cards (from [https://docs.stripe.com/testing](https://docs.stripe.com/testing))

| Card number | Behavior |
|-------------|----------|
| `4242 4242 4242 4242` | Succeeds — the happy path |
| `4000 0000 0000 9995` | Insufficient funds — payment fails |
| `4000 0000 0000 0341` | Card requires re-auth on renewal — tests `past_due` state |
| `4000 0025 0000 3155` | Requires 3D Secure — tests SCA challenge |

For all: use any future expiry (e.g. `12/34`), any 3-digit CVC (e.g. `123`),
any ZIP (e.g. `12345`).

### End-to-end test

1. Sign in as a parent at `http://localhost:3000`.
2. In Terminal 3, trigger a test checkout via the API:
   ```bash
   # Get a session cookie first by signing in via the browser, then:
   curl -X POST http://localhost:3000/api/stripe/checkout \
     -H "Content-Type: application/json" \
     -H "Cookie: next-auth.session-token=<paste_your_cookie>" \
     -d '{"sku":"pro-monthly-usd"}'
   ```
   Response:
   ```json
   { "url": "https://checkout.stripe.com/c/pay/cs_test_..." }
   ```
3. Open that URL in your browser → pay with `4242 4242 4242 4242`.
4. Watch Terminal 2 — you'll see:
   ```
   → checkout.session.completed [evt_1P...]
   ← 200 OK
   → customer.subscription.created [evt_1P...]
   ← 200 OK
   → invoice.paid [evt_1P...]
   ← 200 OK
   ```
5. You'll be redirected to `/parent/billing/success` → the page polls
   `/api/me/plan` → sees the plan flip to `pro-monthly` → shows the
   celebration → routes to `/parent/dashboard`.
6. Visit `/parent/billing` — your current plan card shows Pro details
   + recent payments row.

### Quick webhook trigger (no checkout needed)

To fire a specific event without going through checkout:

```bash
stripe trigger checkout.session.completed
stripe trigger invoice.paid
stripe trigger customer.subscription.deleted
```

Useful for testing individual handler paths.

---

## Step 9 — Wire up production webhooks

When you deploy the app to a public URL, Stripe's servers need to know
where to POST webhook events (the CLI is only for local dev).

1. Go to **[https://dashboard.stripe.com/test/webhooks](https://dashboard.stripe.com/test/webhooks)** (for test env)
   or **[https://dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks)** (for live env).
2. Click **"+ Add endpoint"** in the top-right.
3. Fill in:
   - **Endpoint URL:** `https://your-domain.com/api/stripe/webhook`
   - **Description:** `WonderTales primary webhook`
   - **Events to send:** click "Select events" and pick:
     - `checkout.session.completed`
     - `checkout.session.expired`
     - `invoice.paid`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
     - `invoice.payment_action_required`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `charge.refunded`
     - `charge.dispute.created`
     - `charge.dispute.closed`

   > **This list must match `HANDLED_EVENTS` in
   > `lib/payments/webhook-handler.ts`.** Handling an event in code does
   > nothing if the endpoint isn't subscribed to it — Stripe simply never
   > sends it. Adding an event is always two places: the code and this
   > checkbox list.
4. Click **"Add endpoint"**.
5. On the endpoint detail page, click **"Reveal"** next to "Signing secret".
6. Copy the `whsec_...` — this is your **production** webhook secret,
   different from the local one from Step 6.
7. Set it in your production environment (Vercel/Railway/whatever):
   ```
   STRIPE_WEBHOOK_SECRET=whsec_...production_secret_here...
   ```

---

## Step 10 — Going live

When you're ready to accept real payments:

1. Complete **[https://dashboard.stripe.com/settings/account](https://dashboard.stripe.com/settings/account)**
   → provide business address, tax info, bank account for payouts.
2. Stripe reviews your account (usually <24h).
3. Once approved, flip the **Test mode** toggle OFF in the dashboard.
4. In the **[Live API keys page](https://dashboard.stripe.com/apikeys)**, copy the LIVE keys:
   - Publishable: `pk_live_...`
   - Secret: `sk_live_...` (click "Reveal live key")
5. Create a LIVE-mode webhook endpoint (Step 9 but on the `/webhooks` page,
   not `/test/webhooks`).
6. Update your PRODUCTION environment variables with the live keys +
   live webhook secret. Never touch your local `.env` — that stays on
   test mode.

---

## Environment variables summary

`.env.example` shows the shape. Your local `.env` (never committed) should have:

```bash
# --- Required for any deployment ---
MONGODB_URI=mongodb://localhost:27017/wondertales
NEXTAUTH_SECRET=your_generated_secret
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GROQ_API_KEY=your_groq_api_key

# --- Stripe (payments) — TEST MODE for local ---
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# --- Institutional Lifetime guardrails (server-side floors) ---
LIFETIME_MIN_PRICE_USD_CENTS=9900
LIFETIME_MIN_PRICE_PKR_PAISAS=1999900
LIFETIME_MAX_KIDS=20

# --- App environment ---
NODE_ENV=development
```

If any of the three Stripe vars are missing, the app boots but prints:

```
[env] Payments disabled — missing: STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET. Add them to .env to enable Stripe checkout.
```

The app works fine as a free-only build without them; `/api/stripe/*`
routes return `503` and the pricing page's paid CTAs are disabled.

---

## Troubleshooting

### Webhook signature verification fails
- The `STRIPE_WEBHOOK_SECRET` in `.env` must match the `whsec_...`
  printed by the current `stripe listen` session.
- The CLI generates a NEW secret every time you start it in a fresh
  session. Copy it fresh, restart the Next.js server.
- The raw request body must be byte-identical — our route uses
  `await req.text()`, never `req.json()`. Don't add middleware that
  parses the body.

### `stripe listen` shows events but they don't arrive at localhost
- Confirm the port matches — we use `3000` for preview, `3000` for dev.
- If you have a firewall or corporate proxy, `stripe listen` uses a
  WebSocket outbound to Stripe — that must be allowed. Try again from
  a home network to isolate.

### Checkout redirects to Stripe but returns "Something went wrong"
- Check that `stripePriceId` is set on the `PricingConfig` row for the
  SKU you're buying. Re-run `npm run seed:pricing:stripe` if not.
- Check that the Product/Price is not archived in the Stripe dashboard.

### `duplicate` action in webhook logs
- Expected + safe. Stripe retries events on 5xx, and our idempotency
  layer dedupes on `event.id`. Only the first arrival applies side
  effects; subsequent retries are logged as duplicates and 200'd.

### Test cards keep failing with "This card is not enabled for testing"
- You copied a live-mode key into test mode (or vice versa). Test-mode
  keys start with `sk_test_` / `pk_test_`. Live keys start with `sk_live_`
  / `pk_live_`.

### `stripe login` fails with "no browser found"
- Copy the URL manually from the terminal and open it in any browser.
- On WSL, use `wslview` or copy to the Windows host.

---

## Related docs

- **[freeVSpro.md](freeVSpro.md)** — Pricing tiers, feature matrix, entitlement
  design, Stripe vs SafePay strategy, full rollout sequence.
- **[Stripe API docs](https://docs.stripe.com/api)** — authoritative API reference.
- **[Stripe testing docs](https://docs.stripe.com/testing)** — full test card + trigger catalog.

---

## Quick reference — URLs in this doc

| Purpose | URL |
|---------|-----|
| Register | https://dashboard.stripe.com/register |
| Test dashboard | https://dashboard.stripe.com/test/dashboard |
| Test API keys | https://dashboard.stripe.com/test/apikeys |
| Live API keys | https://dashboard.stripe.com/apikeys |
| Test webhooks | https://dashboard.stripe.com/test/webhooks |
| Live webhooks | https://dashboard.stripe.com/webhooks |
| Test products | https://dashboard.stripe.com/test/products |
| CLI install | https://docs.stripe.com/stripe-cli#install |
| CLI releases | https://github.com/stripe/stripe-cli/releases/latest |
| Test cards | https://docs.stripe.com/testing |
| Account activation | https://dashboard.stripe.com/settings/account |
