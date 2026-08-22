# WonderTales — Deployment Guide

How to actually get this project running in production. **Read section
0 first** — the custom server changes where you can (and can't) deploy.

Related docs:
- [stripe.md](stripe.md) — Stripe account + keys + webhook setup
- [stripe-testing.md](stripe-testing.md) — QA before every production deploy
- [freeVSpro.md](freeVSpro.md) — payments architecture

---

## 0. The custom server changes what "deploy" means (READ FIRST)

WonderTales uses a **custom Node server** ([server.ts](server.ts)) instead
of the default Next.js runtime because it hosts the **socket.io** real-time
layer on the same HTTP process (parent activity feed, screen-safety live
push, story generation status).

**This one architectural choice rules out several popular hosts.**

### ❌ NOT compatible

| Host | Why |
|---|---|
| **Vercel** | Vercel runs Next.js as serverless functions. There's no long-running Node process, so `server.ts` can't boot and socket.io can't hold connections. Deploying `.next` to Vercel would silently drop the socket layer + break realtime features. |
| **Netlify** | Same reason as Vercel — serverless-first, no persistent process. |
| **Cloudflare Pages / Workers** | Workers runtime is not Node.js — some Node APIs (fs, http.createServer, socket.io) don't work. |

### ✅ Compatible — pick one

| Host | Fit for WonderTales | Cost estimate |
|---|---|---|
| **Railway** ⭐ | **Recommended for FYP + early launch.** Node + Docker native, one-click Mongo add-on, automatic HTTPS, cheap. | ~$5-10/mo with hobby usage |
| **Render** | Similar to Railway, mature Node support, free tier available for the web service (spins down on idle — bad UX). | Free–$7/mo |
| **Fly.io** | Great performance globally, more DevOps knowledge required. | $5-15/mo |
| **DigitalOcean App Platform** | Managed Node service, straightforward. | $5-12/mo |
| **VPS (Hostinger / DigitalOcean Droplet / Contabo)** | Cheapest at scale. You manage nginx + PM2 + certificates yourself. | $4-6/mo |
| **Any Docker host** (AWS ECS, GCP Cloud Run, Azure Container Apps) | Universal option — Dockerfile in section 6 works anywhere. | Varies |

**FYP recommendation: Railway.** Zero DevOps, deploys from GitHub push,
provides a public HTTPS URL Stripe can webhook into, has a free Mongo
add-on. You can be live in 15 minutes.

**Real launch recommendation: Railway (start) → migrate to a VPS with
Docker later** if cost becomes an issue at scale.

---

## 1. Pre-deploy checklist

Before pushing to any host:

### Environment
- [ ] Production `MONGODB_URI` — use MongoDB Atlas (free M0 tier is enough to start) OR a managed Mongo add-on on the host
- [ ] `NEXTAUTH_SECRET` — regenerate for production: `openssl rand -base64 32`. **DO NOT reuse the dev secret**
- [ ] `NEXTAUTH_URL` = your production domain (`https://wondertales.pk` or whatever)
- [ ] `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` — production OAuth app (see below)
- [ ] `GROQ_API_KEY` — production key (or same as dev if usage stays under free tier)
- [ ] `STRIPE_SECRET_KEY=sk_live_...` — **LIVE key** (only after Stripe account activation)
- [ ] `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...` — LIVE publishable
- [ ] `STRIPE_WEBHOOK_SECRET=whsec_...` — from production webhook endpoint (created in Stripe dashboard, section 4 below)
- [ ] `RESEND_API_KEY` + `EMAIL_FROM` — verified sender domain
- [ ] `LIFETIME_MIN_PRICE_USD_CENTS=9900` (or your production floor)
- [ ] `LIFETIME_MAX_KIDS=20`
- [ ] `NODE_ENV=production`
- [ ] `PORT` — the host usually sets this; server.ts reads `process.env.PORT`

### Google OAuth setup for production
- Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
- Create a NEW OAuth 2.0 Client (or edit existing) with:
  - Authorized JavaScript origins: `https://<your-prod-domain>`
  - Authorized redirect URIs: `https://<your-prod-domain>/api/auth/callback/google`
- Copy the new client ID + secret into production env

### Stripe production webhook (see section 4 for full flow)
- Endpoint URL: `https://<your-prod-domain>/api/stripe/webhook`
- Events subscribed:
  - `checkout.session.completed`
  - `invoice.paid`
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `charge.refunded`

### Database prep
- [ ] Mongo user for the app (never use root)
- [ ] IP allowlist — the host's outbound IPs whitelisted in Atlas
- [ ] Nightly backups scheduled (Atlas free tier includes these)
- [ ] After first deploy, run `npm run seed:pricing:stripe` once against production DB + Stripe live account to create production Products + Prices

### Sanity
- [ ] `npm run build` succeeds locally with production env values
- [ ] Full [stripe-testing.md](stripe-testing.md) suite passed in test mode
- [ ] `.gitignore` includes `.env` (never commit secrets)
- [ ] Git commit is on `main` (or your deploy branch)

---

## 2. Deploy to Railway (recommended)

### 2.1 — Create the project

1. Sign up at **[https://railway.app](https://railway.app)** — GitHub login is easiest.
2. Click **New Project → Deploy from GitHub repo**.
3. Pick your `wonder-tales` repo. Railway auto-detects it as a Node project.
4. Root directory: leave blank (repo root).

### 2.2 — Configure the start command

Railway defaults to `npm start` — which in our project runs
`cross-env NODE_ENV=production tsx server.ts`. That's already correct.
No override needed.

If you want to be explicit, in Railway settings → Deploy → Custom Start
Command:
```
npm start
```

### 2.3 — Add environment variables

Railway → your service → Variables → **Raw Editor** → paste all vars
from your `.env.example` filled with production values. Save.

Railway automatically sets `PORT` — do NOT hardcode it. `server.ts`
already reads `process.env.PORT`.

### 2.4 — Add MongoDB

Two options:

**A. Railway's Mongo add-on** (fastest):
- New → Database → Add MongoDB
- Railway generates a `MONGO_URL` — copy into your service's `MONGODB_URI`

**B. External MongoDB Atlas** (recommended for production):
- Create Atlas cluster
- Copy connection string → `MONGODB_URI` in Railway
- Whitelist Railway's egress IPs in Atlas (Atlas → Network Access → 0.0.0.0/0 for start, tighten later)

### 2.5 — Custom domain + HTTPS

Railway → your service → Settings → Networking:
- Add your custom domain (e.g. `wondertales.pk`)
- Railway provisions Let's Encrypt automatically
- Point your DNS `CNAME` at the value Railway shows
- Wait ~2-5 minutes for propagation + cert issuance

Update `NEXTAUTH_URL` env var to your custom domain, redeploy.

### 2.6 — First deploy

Push to GitHub → Railway auto-deploys. Watch the build logs.

Build output should end with:
```
> Ready on http://localhost:XXXX
```

Visit your Railway URL → landing page loads → you're live.

### 2.7 — Post-deploy tasks

```bash
# From your local machine, seed the production DB (one-time):
MONGODB_URI="<production-uri>" STRIPE_SECRET_KEY="sk_live_..." npm run seed:pricing:stripe
```

Or SSH into Railway shell + run there.

---

## 3. Deploy to Render (backup option)

Very similar to Railway. Skip if you're using Railway.

1. Sign up at **[https://render.com](https://render.com)**
2. New → Web Service → connect GitHub repo
3. Runtime: **Node**
4. Build Command: `npm install --legacy-peer-deps && npm run build`
5. Start Command: `npm start`
6. Instance type: at least **Starter** ($7/mo) — the Free tier spins down on idle and the first request after idle takes 30+ seconds
7. Add env vars in the Environment tab
8. Add MongoDB via Render's PostgreSQL/MongoDB add-ons OR external Atlas
9. Custom domain in Settings

---

## 4. Wire the production Stripe webhook

**Do this AFTER the app is live at a public URL.**

### The endpoint URL has no port

`/api/stripe/webhook` is a route inside the app, not a separate service.
Local dev needs a port because you're hitting `localhost`; production
doesn't, because the platform terminates HTTPS on 443 for you:

```
Local:       stripe listen --forward-to localhost:3000/api/stripe/webhook
Production:  https://wondertales.pk/api/stripe/webhook      ← no port
```

The host (Railway/Render/nginx) injects `PORT`, `server.ts` reads
`process.env.PORT`, and the proxy maps 443 → that port. You never write
the port anywhere in the Stripe dashboard.

### Steps

1. Go to **[Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)** (make sure you're in LIVE mode, not test)
2. Click **+ Add endpoint**
3. Endpoint URL: `https://<your-prod-domain>/api/stripe/webhook`
4. Description: `WonderTales primary webhook`
5. **Events to send:** select these 7 exactly:
   - `checkout.session.completed`
   - `invoice.paid`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `charge.refunded`
6. Add endpoint
7. On the endpoint page → click **Reveal** next to Signing secret
8. Copy the `whsec_...` → set in production env as `STRIPE_WEBHOOK_SECRET`
9. Redeploy so the app picks up the new secret
10. Test: run one real $0.50 test transaction (or use Stripe's "Send test webhook" button) → verify PaymentEvent row created

---

## 5. Deploy to a VPS (cheapest, most work)

For real cost-conscious production. Assumes Ubuntu 22.04+.

### 5.1 — Provision + basic hardening

```bash
# On the VPS as root
apt update && apt upgrade -y
apt install -y nginx nodejs npm certbot python3-certbot-nginx ufw git

# Non-root user for the app
adduser wondertales
usermod -aG sudo wondertales
su - wondertales

# Firewall — SSH + HTTPS only
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### 5.2 — Install Node 20+ + pm2

```bash
# nvm gives you a clean upgrade path
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20

# pm2 keeps the app alive + restarts on crash
npm i -g pm2
```

### 5.3 — Clone + build

```bash
git clone https://github.com/<you>/wonder-tales.git
cd wonder-tales
npm install --legacy-peer-deps

# Copy your production .env
cp .env.example .env
nano .env   # fill in production values

npm run build
```

### 5.4 — Start under pm2

```bash
pm2 start npm --name wonder-tales -- start
pm2 save
pm2 startup    # follow the printed command to enable auto-start on reboot
```

The app is now running on `process.env.PORT` (default 3000). Test:
```bash
curl http://localhost:3000
# Should return HTML
```

### 5.5 — nginx reverse proxy + HTTPS

Create `/etc/nginx/sites-available/wondertales`:
```nginx
server {
    server_name wondertales.pk www.wondertales.pk;

    # WebSocket upgrade — required for socket.io real-time layer.
    # Without these, /socket.io connections would 502.
    location / {
        proxy_pass         http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection "upgrade";
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;

        # Long-lived socket.io connections
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;

        # Stripe webhook body needs to reach the app verbatim
        # (signature verification uses raw bytes). Turn OFF buffering.
        proxy_request_buffering off;
        proxy_buffering off;

        # Large story-image responses shouldn't be capped
        client_max_body_size 20m;
    }
}
```

Enable + HTTPS via Let's Encrypt:
```bash
sudo ln -s /etc/nginx/sites-available/wondertales /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d wondertales.pk -d www.wondertales.pk
```

### 5.6 — Deploy updates

```bash
cd ~/wonder-tales
git pull
npm install --legacy-peer-deps
npm run build
pm2 restart wonder-tales
```

Consider automating with a GitHub Actions workflow that SSHes in on
push-to-main.

---

## 6. Docker (universal option)

For deploying to any container host (AWS ECS, GCP Cloud Run, Fly, ECS,
Kubernetes, self-hosted Docker).

Create `Dockerfile` at repo root:
```dockerfile
# Multi-stage — smaller final image
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/server.ts ./
COPY --from=builder /app/lib ./lib
# Copy any config files the runtime needs
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/tsconfig.json ./

# Env is provided by the host at runtime — never bake secrets in
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
```

Add `.dockerignore`:
```
.next
node_modules
.git
.env
.env.local
*.log
.claude
```

Build + push:
```bash
docker build -t wonder-tales:latest .
docker run -p 3000:3000 --env-file .env wonder-tales:latest
```

Deploy the image to your target host per its docs.

---

## 7. Health check + monitoring

### Simple health check endpoint (optional, add if the host needs one)

The app doesn't include a dedicated `/health` route today. Any 200
response from `/` works as a health signal because the landing route
is static-generated. Configure your host to probe `/`.

### What to monitor

- **Uptime:** Uptime Robot / Better Uptime (free tier fine) hitting `/`
  every minute. Get an SMS/email if it fails.
- **Logs:** `pm2 logs` (VPS), Railway logs UI, or forward to Datadog /
  Sentry / Better Stack.
- **Mongo:** Atlas built-in alerting for slow queries + connection count.
- **Stripe:** Turn on dashboard notifications for `charge.dispute.created`
  and `radar.early_fraud_warning.created`.
- **Webhook health:** Stripe Dashboard → Webhooks → your endpoint →
  shows delivery success rate. Alert if it drops below 99%.

---

## 8. Rollback

Every deploy is a candidate for rollback if things break.

### Railway
- Deploys tab → previous successful deploy → "Redeploy"
- ~1 minute to switch back

### Render
- Deploys tab → previous → "Rollback to this deploy"

### VPS
```bash
cd ~/wonder-tales
git log --oneline -5           # find the last good commit hash
git checkout <hash>
npm install --legacy-peer-deps
npm run build
pm2 restart wonder-tales
```

### If payments broke specifically (billing incident)

You can disable checkout WITHOUT full rollback:
```bash
# In your host's env vars, temporarily set:
STRIPE_SECRET_KEY=          # empty
# Redeploy
```

Now every `/api/stripe/*` route returns 503 "Payments not configured".
Free-tier features stay live. Fix the bug → restore key → redeploy.

Same for Resend — clear `RESEND_API_KEY` and emails silently no-op.

---

## 9. Environment separation

For a real production setup, keep three environments:

| Env | Purpose | Mongo | Stripe | Domain |
|---|---|---|---|---|
| **local** | Your laptop | Local Mongo or Atlas dev cluster | Test mode + Stripe CLI | localhost:3000 |
| **staging** | Pre-prod smoke tests | Atlas staging cluster | Test mode | staging.wondertales.pk |
| **production** | Real users | Atlas production cluster | LIVE mode | wondertales.pk |

Each env has its own set of secrets. Never touch prod secrets from a
local `.env`. Deploy staging first, run [stripe-testing.md](stripe-testing.md)
against it, THEN promote to prod.

---

## 10. Day-one production runbook

The first day live is when things go wrong. Have this handy:

**If the site is down**
1. Check Uptime Robot alerts
2. Check host status page (Railway / Render / your VPS)
3. Check host logs for the latest deploy
4. If a recent deploy caused it → rollback (section 8)
5. If Mongo is the cause → check Atlas dashboard

**If checkouts are failing**
1. Check Stripe dashboard → Payments → failed intents
2. Check server logs for `[stripe/checkout]` errors
3. Verify `STRIPE_SECRET_KEY` isn't a test key in production
4. If Stripe API is down: [https://status.stripe.com](https://status.stripe.com)
5. Emergency: disable payments (section 8) → notify users

**If webhooks are silent**
1. Stripe dashboard → Webhooks → your endpoint → check delivery attempts
2. Look for 4xx or 5xx status codes in the recent deliveries
3. 4xx = signature or format issue → check `STRIPE_WEBHOOK_SECRET`
4. 5xx = server crash → check host logs
5. Use "Resend" button on individual events after the fix

**If a customer disputes / demands refund**
1. Sign in as admin → `/admin/billing/customers`
2. Find them by email
3. Row expand → Refund button → note "customer support ticket #XYZ"
4. Confirm → Stripe processes → customer emailed
5. Log the ticket resolution

**If you need to grant a comp / apology extension**
1. `/admin/billing/customers` → find user → Extend expiry
2. Days + note explaining reason
3. Committed to `PaymentEvent` audit trail

---

## 11. Cost planning

Rough monthly cost for an FYP-scale deployment (~100 users, ~500 stories/mo):

| Item | Provider | Cost |
|---|---|---|
| App hosting | Railway (Hobby plan) | $5/mo |
| MongoDB | Atlas M0 free tier | $0 (up to 5GB, plenty for FYP) |
| Domain | Namecheap / GoDaddy | $12/yr = $1/mo |
| Stripe fees | on revenue | 2.9% + $0.30 per charge |
| Resend | Free tier (3k emails/mo) | $0 |
| AI (Groq/Pollinations) | Free tiers | $0 |
| SSL cert | Let's Encrypt via host | $0 |
| **Total** | | **~$6/mo + Stripe fees** |

At real production scale (~10k users, ~50k stories/mo):
- Railway Pro or DigitalOcean droplet: ~$20-40/mo
- Atlas M10: $57/mo
- Resend paid: $20/mo (100k emails)
- **~$100-120/mo + Stripe fees**

---

## Quick reference — URLs in this doc

| Purpose | URL |
|---|---|
| Railway | https://railway.app |
| Render | https://render.com |
| MongoDB Atlas | https://cloud.mongodb.com |
| Google OAuth Console | https://console.cloud.google.com/apis/credentials |
| Stripe Dashboard (Live) | https://dashboard.stripe.com |
| Stripe Webhooks (Live) | https://dashboard.stripe.com/webhooks |
| Stripe Status | https://status.stripe.com |
| Resend | https://resend.com |
| Uptime Robot | https://uptimerobot.com |
| Better Uptime | https://betteruptime.com |
| Let's Encrypt (Certbot) | https://certbot.eff.org |
