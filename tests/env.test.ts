import { describe, it, expect, afterEach } from "vitest";
import { validateEnv } from "@/lib/env";

const REQUIRED_VARS = [
  "MONGODB_URI",
  "NEXTAUTH_SECRET",
  "NEXTAUTH_URL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GROQ_API_KEY",
];

describe("validateEnv", () => {
  const originalEnv: Record<string, string | undefined> = {};

  afterEach(() => {
    // Restore any env var we touched
    for (const name of REQUIRED_VARS) {
      if (originalEnv[name] !== undefined) {
        process.env[name] = originalEnv[name];
      } else {
        delete process.env[name];
      }
    }
  });

  function snapshot() {
    for (const name of REQUIRED_VARS) {
      originalEnv[name] = process.env[name];
    }
  }

  it("throws when a required variable is missing", () => {
    snapshot();
    for (const name of REQUIRED_VARS) {
      process.env[name] = "dummy";
    }
    delete process.env.MONGODB_URI;

    expect(() => validateEnv()).toThrow(/MONGODB_URI/);
  });

  it("lists all missing variables in the error message", () => {
    snapshot();
    for (const name of REQUIRED_VARS) {
      delete process.env[name];
    }

    expect(() => validateEnv()).toThrow(/MONGODB_URI[\s\S]*GROQ_API_KEY/);
  });

  it("passes when every required variable is set", () => {
    snapshot();
    for (const name of REQUIRED_VARS) {
      process.env[name] = "dummy-value";
    }

    expect(() => validateEnv()).not.toThrow();
  });
});
