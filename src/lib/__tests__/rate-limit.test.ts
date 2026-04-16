import { describe, it, expect } from "vitest";
import { rateLimit } from "../rate-limit";

describe("rateLimit", () => {
  it("allows requests within limit", () => {
    const result = rateLimit("test-allow", 5, 60000);
    expect(result.success).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("blocks requests over limit", () => {
    const key = "test-block-" + Date.now();
    for (let i = 0; i < 3; i++) {
      rateLimit(key, 3, 60000);
    }
    const result = rateLimit(key, 3, 60000);
    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("resets after window expires", async () => {
    const key = "test-reset-" + Date.now();
    for (let i = 0; i < 2; i++) {
      rateLimit(key, 2, 10); // 10ms window
    }
    // Wait for window to expire
    await new Promise((r) => setTimeout(r, 20));
    const result = rateLimit(key, 2, 10);
    expect(result.success).toBe(true);
  });

  it("different keys are independent", () => {
    const keyA = "independent-a-" + Date.now();
    const keyB = "independent-b-" + Date.now();
    // Exhaust key A
    for (let i = 0; i < 2; i++) rateLimit(keyA, 2, 60000);
    const blockedA = rateLimit(keyA, 2, 60000);
    expect(blockedA.success).toBe(false);

    // Key B should still work
    const resultB = rateLimit(keyB, 2, 60000);
    expect(resultB.success).toBe(true);
    expect(resultB.remaining).toBe(1);
  });

  it("handles concurrent access to the same key", () => {
    const key = "concurrent-" + Date.now();
    const results = [];
    for (let i = 0; i < 10; i++) {
      results.push(rateLimit(key, 5, 60000));
    }
    const successes = results.filter((r) => r.success).length;
    const failures = results.filter((r) => !r.success).length;
    expect(successes).toBe(5);
    expect(failures).toBe(5);
  });

  it("handles very high limit", () => {
    const key = "high-limit-" + Date.now();
    for (let i = 0; i < 999; i++) {
      const r = rateLimit(key, 1000, 60000);
      expect(r.success).toBe(true);
    }
    const last = rateLimit(key, 1000, 60000);
    expect(last.success).toBe(true);
    expect(last.remaining).toBe(0);
  });

  it("remaining decreases correctly", () => {
    const key = "remaining-" + Date.now();
    const r1 = rateLimit(key, 5, 60000);
    expect(r1.remaining).toBe(4);
    const r2 = rateLimit(key, 5, 60000);
    expect(r2.remaining).toBe(3);
    const r3 = rateLimit(key, 5, 60000);
    expect(r3.remaining).toBe(2);
  });
});
