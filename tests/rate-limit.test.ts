import { describe, it, expect } from "vitest";
import { rateLimit } from "@/lib/rate-limit";

describe("rateLimit", () => {
  it("allows requests under the limit", () => {
    const key = `test-under-${Math.random()}`;
    for (let i = 0; i < 3; i++) {
      expect(rateLimit(key, { maxRequests: 5, windowMs: 1000 }).limited).toBe(false);
    }
  });

  it("blocks requests over the limit", () => {
    const key = `test-over-${Math.random()}`;
    for (let i = 0; i < 5; i++) {
      rateLimit(key, { maxRequests: 5, windowMs: 1000 });
    }
    expect(rateLimit(key, { maxRequests: 5, windowMs: 1000 }).limited).toBe(true);
  });

  it("returns correct remaining count", () => {
    const key = `test-remaining-${Math.random()}`;
    expect(rateLimit(key, { maxRequests: 3, windowMs: 1000 }).remaining).toBe(2);
    expect(rateLimit(key, { maxRequests: 3, windowMs: 1000 }).remaining).toBe(1);
    expect(rateLimit(key, { maxRequests: 3, windowMs: 1000 }).remaining).toBe(0);
  });

  it("isolates limits per key", () => {
    const keyA = `test-iso-a-${Math.random()}`;
    const keyB = `test-iso-b-${Math.random()}`;
    for (let i = 0; i < 5; i++) {
      rateLimit(keyA, { maxRequests: 5, windowMs: 1000 });
    }
    expect(rateLimit(keyA, { maxRequests: 5, windowMs: 1000 }).limited).toBe(true);
    expect(rateLimit(keyB, { maxRequests: 5, windowMs: 1000 }).limited).toBe(false);
  });

  it("resets after the window passes", async () => {
    const key = `test-reset-${Math.random()}`;
    for (let i = 0; i < 5; i++) {
      rateLimit(key, { maxRequests: 5, windowMs: 50 });
    }
    expect(rateLimit(key, { maxRequests: 5, windowMs: 50 }).limited).toBe(true);

    await new Promise((resolve) => setTimeout(resolve, 60));

    expect(rateLimit(key, { maxRequests: 5, windowMs: 50 }).limited).toBe(false);
  });
});
