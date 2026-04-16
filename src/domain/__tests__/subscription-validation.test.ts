import { describe, it, expect } from "vitest";
import {
  validateSubscriptionCreation,
  validatePlanChange,
} from "../policies/subscription-validation";

describe("validateSubscriptionCreation", () => {
  it("accepts a valid plan (pro)", () => {
    const result = validateSubscriptionCreation({ userId: "u1", planId: "pro" });
    expect(result.valid).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it("accepts free plan for new user (no currentPlanId)", () => {
    const result = validateSubscriptionCreation({ userId: "u1", planId: "free" });
    expect(result.valid).toBe(true);
  });

  it("rejects non-existent plan", () => {
    const result = validateSubscriptionCreation({
      userId: "u1",
      planId: "nonexistent" as never,
    });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain("no encontrado");
  });

  it("rejects free->free (already on free)", () => {
    const result = validateSubscriptionCreation({
      userId: "u1",
      planId: "free",
      currentPlanId: "free",
    });
    expect(result.valid).toBe(false);
    expect(result.reason).toContain("gratuito");
  });

  it("accepts enterprise plan", () => {
    const result = validateSubscriptionCreation({ userId: "u1", planId: "enterprise" });
    expect(result.valid).toBe(true);
  });

  it("accepts pro with current free", () => {
    const result = validateSubscriptionCreation({
      userId: "u1",
      planId: "pro",
      currentPlanId: "free",
    });
    expect(result.valid).toBe(true);
  });
});

describe("validatePlanChange", () => {
  it("rejects same plan", () => {
    const result = validatePlanChange("pro", "pro");
    expect(result.valid).toBe(false);
    expect(result.reason).toContain("Ya estás");
  });

  it("rejects non-existent target plan", () => {
    const result = validatePlanChange("free", "ultra" as never);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain("no encontrado");
  });

  it("allows free -> pro", () => {
    const result = validatePlanChange("free", "pro");
    expect(result.valid).toBe(true);
  });

  it("allows pro -> enterprise", () => {
    const result = validatePlanChange("pro", "enterprise");
    expect(result.valid).toBe(true);
  });

  it("allows enterprise -> free (downgrade)", () => {
    const result = validatePlanChange("enterprise", "free");
    expect(result.valid).toBe(true);
  });

  it("allows pro -> free (downgrade)", () => {
    const result = validatePlanChange("pro", "free");
    expect(result.valid).toBe(true);
  });
});
