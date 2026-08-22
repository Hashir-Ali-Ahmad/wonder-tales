/**
 * Environment variable validation.
 * Imported at server boot (server.ts) to fail fast with a clear error
 * if any required secret is missing. Keeps runtime errors out of user-facing paths.
 */

type RequiredVar = {
  name: string;
  description: string;
};

const REQUIRED: RequiredVar[] = [
  { name: "MONGODB_URI", description: "MongoDB connection string" },
  { name: "NEXTAUTH_SECRET", description: "Session JWT signing secret (generate with `openssl rand -base64 32`)" },
  { name: "NEXTAUTH_URL", description: "Public URL of the app (e.g. http://localhost:3000)" },
  { name: "GOOGLE_CLIENT_ID", description: "Google OAuth client ID for parent login" },
  { name: "GOOGLE_CLIENT_SECRET", description: "Google OAuth client secret" },
  { name: "GROQ_API_KEY", description: "Groq Cloud API key for story generation" },
];

/**
 * Optional vars: warned about at boot but don't crash the server. Payments
 * routes check `hasStripe()` before firing calls, so the app can run
 * (as a free-only build) without Stripe configured — useful for CI, local
 * dev without a Stripe account, and preview deploys.
 */
const OPTIONAL: RequiredVar[] = [
  { name: "STRIPE_SECRET_KEY", description: "Stripe API secret (payments disabled without it)" },
  { name: "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", description: "Stripe public key (checkout button disabled without it)" },
  { name: "STRIPE_WEBHOOK_SECRET", description: "Stripe webhook signing secret (webhook rejects all requests without it)" },
];

export function hasStripe(): boolean {
  return (
    !!process.env.STRIPE_SECRET_KEY &&
    !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY &&
    !!process.env.STRIPE_WEBHOOK_SECRET
  );
}

export function validateEnv(): void {
  const missing = REQUIRED.filter(({ name }) => !process.env[name]);

  if (missing.length > 0) {
    const lines = [
      "",
      "Missing required environment variables:",
      "",
      ...missing.map((v) => `  - ${v.name}  (${v.description})`),
      "",
      "Copy .env.example to .env and fill in the values, then restart.",
      "",
    ];
    throw new Error(lines.join("\n"));
  }

  // Soft warnings for optional secrets — server still boots. Payment routes
  // return 503 when Stripe isn't configured; this keeps free-only builds
  // fully functional without paid infra.
  const missingOptional = OPTIONAL.filter(({ name }) => !process.env[name]);
  if (missingOptional.length > 0 && process.env.NODE_ENV !== "test") {
    // eslint-disable-next-line no-console
    console.warn(
      `[env] Payments disabled — missing: ${missingOptional
        .map((v) => v.name)
        .join(", ")}. Add them to .env to enable Stripe checkout.`,
    );
  }
}
