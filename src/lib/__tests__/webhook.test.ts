import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHmac } from "crypto";

// Mock the mercadopago client module to avoid real SDK initialization
vi.mock("@/lib/mercadopago/client", () => ({
  mpConfig: {},
}));

vi.mock("mercadopago", () => {
  return {
    Payment: class {
      get = vi.fn();
    },
  };
});

describe("verifyWebhookSignature", () => {
  const SECRET = "test-webhook-secret-key";

  beforeEach(() => {
    vi.stubEnv("MERCADOPAGO_WEBHOOK_SECRET", SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  function buildSignature(dataId: string, requestId: string, secret: string) {
    const ts = Date.now().toString();
    const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
    const hmac = createHmac("sha256", secret).update(manifest).digest("hex");
    return { xSignature: `ts=${ts},v1=${hmac}`, xRequestId: requestId };
  }

  it("accepts a valid signature", async () => {
    const { verifyWebhookSignature } = await import("../../lib/mercadopago/webhook");
    const dataId = "12345";
    const { xSignature, xRequestId } = buildSignature(dataId, "req-001", SECRET);

    expect(verifyWebhookSignature(xSignature, xRequestId, dataId)).toBe(true);
  });

  it("rejects a tampered signature", async () => {
    const { verifyWebhookSignature } = await import("../../lib/mercadopago/webhook");
    const dataId = "12345";
    const { xSignature, xRequestId } = buildSignature(dataId, "req-001", SECRET);

    // Tamper with the data id
    expect(verifyWebhookSignature(xSignature, xRequestId, "99999")).toBe(false);
  });

  it("rejects when v1 is wrong", async () => {
    const { verifyWebhookSignature } = await import("../../lib/mercadopago/webhook");
    const xSignature = "ts=1234567890,v1=badhash";
    expect(verifyWebhookSignature(xSignature, "req-001", "12345")).toBe(false);
  });

  it("returns false when secret is not set", async () => {
    vi.stubEnv("MERCADOPAGO_WEBHOOK_SECRET", "");
    const { verifyWebhookSignature } = await import("../../lib/mercadopago/webhook");
    expect(verifyWebhookSignature("ts=1,v1=abc", "req", "123")).toBe(false);
  });

  it("returns false for malformed x-signature (missing ts)", async () => {
    const { verifyWebhookSignature } = await import("../../lib/mercadopago/webhook");
    expect(verifyWebhookSignature("v1=abc", "req", "123")).toBe(false);
  });

  it("returns false for malformed x-signature (missing v1)", async () => {
    const { verifyWebhookSignature } = await import("../../lib/mercadopago/webhook");
    expect(verifyWebhookSignature("ts=123", "req", "123")).toBe(false);
  });
});
