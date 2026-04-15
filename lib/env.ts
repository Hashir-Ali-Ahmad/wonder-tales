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
}
