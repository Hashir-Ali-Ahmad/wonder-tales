import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import PricingConfig, { PRICING_SKUS, type PricingSku } from "@/models/PricingConfig";
import { getPaymentProvider, hasStripe } from "@/lib/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/stripe/checkout
 *
 * Body: { sku: "pro-monthly-usd" | "pro-monthly-pkr" | "pro-onetime-usd" | "pro-onetime-pkr" }
 * Returns: { url } — Stripe-hosted Checkout URL to redirect the user to.
 *
 * Auth: must be an authenticated parent (children can't buy). The
 * resulting subscription/one-time is attached to the parent's User
 * record via metadata.userId so the webhook can link it back.
 *
 * Lifetime is NOT purchasable through this route — institutional
 * Lifetime purchases go via the admin approval flow which generates
 * their own Checkout Session with a request-scoped link.
 */

const CHECKOUT_ORIGIN =
  process.env.NEXTAUTH_URL || `http://localhost:${process.env.PORT || 3000}`;

interface CheckoutBody {
  sku?: string;
}

function isPricingSku(value: unknown): value is PricingSku {
  return typeof value === "string" && (PRICING_SKUS as readonly string[]).includes(value);
}

export async function POST(req: Request): Promise<Response> {
  // 1. Feature gate — 503 if Stripe isn't configured (dev without keys)
  if (!hasStripe()) {
    return NextResponse.json(
      { error: "Payments are not configured on this deployment." },
      { status: 503 },
    );
  }

  // 2. Auth — parent only
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (session.user.role === "child") {
    return NextResponse.json({ error: "Children cannot purchase" }, { status: 403 });
  }

  // 3. Validate body
  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!isPricingSku(body.sku)) {
    return NextResponse.json(
      { error: "Invalid or missing sku", allowed: PRICING_SKUS },
      { status: 400 },
    );
  }

  // 4. Load pricing config
  await dbConnect();
  const pricing = await PricingConfig.findOne({ sku: body.sku });
  if (!pricing) {
    return NextResponse.json(
      { error: `Unknown SKU ${body.sku} — has the seed script been run?` },
      { status: 500 },
    );
  }
  if (!pricing.stripePriceId) {
    return NextResponse.json(
      {
        error: `SKU ${body.sku} has no Stripe Price yet. Run "npm run seed:pricing:stripe" first.`,
      },
      { status: 500 },
    );
  }

  // 5. Load the user + ensure a Stripe Customer exists (creates one if
  //    this is their first purchase, reuses existing if not)
  const user = await User.findOne({ email: session.user.email });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const provider = getPaymentProvider(pricing.currency);
  if (!user.stripeCustomerId) {
    const { customerId } = await provider.ensureCustomer(
      user.email,
      user.name ?? undefined,
    );
    user.stripeCustomerId = customerId;
    await user.save();
  }

  // 6. Create the Checkout Session and return its URL
  const mode: "subscription" | "payment" =
    pricing.interval === "month" || pricing.interval === "year"
      ? "subscription"
      : "payment";

  try {
    const { url } = await provider.createCheckoutSession({
      sku: body.sku,
      providerPriceId: pricing.stripePriceId,
      currency: pricing.currency,
      mode,
      successUrl: `${CHECKOUT_ORIGIN}/parent/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${CHECKOUT_ORIGIN}/parent/billing/cancel`,
      customerId: user.stripeCustomerId,
      customerEmail: user.email,
      metadata: {
        userId: String(user._id),
        sku: body.sku,
        // productName is used only by the fallback one-time-with-custom-amount
        // path (institutional Lifetime). Harmless here.
        productName: pricing.displayName,
      },
    });
    return NextResponse.json({ url });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[stripe/checkout] provider error:", err);
    return NextResponse.json(
      { error: "Could not start checkout — please try again." },
      { status: 502 },
    );
  }
}
