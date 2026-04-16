import { describe, it, expect } from "vitest";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  selectPlanSchema,
  updatePreferencesSchema,
  updateTaxInfoSchema,
  magicLinkSchema,
  phoneLoginSchema,
  verifyOtpSchema,
  parseFormData,
} from "../validation";

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    const result = loginSchema.safeParse({ email: "test@test.com", password: "123456" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({ email: "notanemail", password: "123456" });
    expect(result.success).toBe(false);
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({ email: "test@test.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse({
      fullName: "Test User",
      email: "test@test.com",
      password: "123456",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short password", () => {
    const result = registerSchema.safeParse({
      fullName: "Test",
      email: "test@test.com",
      password: "123",
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional plan and yearly fields", () => {
    const result = registerSchema.safeParse({
      fullName: "Test User",
      email: "test@test.com",
      password: "123456",
      plan: "pro",
      yearly: "1",
    });
    expect(result.success).toBe(true);
  });
});

describe("updateProfileSchema", () => {
  it("accepts valid profile data", () => {
    const result = updateProfileSchema.safeParse({ fullName: "Test", phone: "+54 11 1234 5678" });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = updateProfileSchema.safeParse({ fullName: "" });
    expect(result.success).toBe(false);
  });
});

describe("selectPlanSchema", () => {
  it("accepts valid plan selection", () => {
    const result = selectPlanSchema.safeParse({ planId: "pro", yearly: false });
    expect(result.success).toBe(true);
  });
});

describe("updatePreferencesSchema", () => {
  it("accepts valid es locale", () => {
    const result = updatePreferencesSchema.safeParse({
      locale: "es",
      timezone: "America/Argentina/Buenos_Aires",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid en locale", () => {
    const result = updatePreferencesSchema.safeParse({ locale: "en", timezone: "UTC" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid locale", () => {
    const result = updatePreferencesSchema.safeParse({ locale: "fr", timezone: "UTC" });
    expect(result.success).toBe(false);
  });

  it("rejects empty timezone", () => {
    const result = updatePreferencesSchema.safeParse({ locale: "es", timezone: "" });
    expect(result.success).toBe(false);
  });
});

describe("updateTaxInfoSchema", () => {
  it("accepts all fields", () => {
    const result = updateTaxInfoSchema.safeParse({
      cuit: "20-12345678-9",
      razonSocial: "Mi Empresa SRL",
      condicionIva: "monotributista",
      direccionFiscal: "Calle Falsa 123",
    });
    expect(result.success).toBe(true);
  });

  it("accepts empty object (all optional)", () => {
    const result = updateTaxInfoSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts only cuit", () => {
    const result = updateTaxInfoSchema.safeParse({ cuit: "30-71234567-4" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid condicionIva", () => {
    const result = updateTaxInfoSchema.safeParse({ condicionIva: "invalid" });
    expect(result.success).toBe(false);
  });

  it("accepts all valid condicionIva values", () => {
    for (const c of ["responsable_inscripto", "monotributista", "consumidor_final", "exento"]) {
      const result = updateTaxInfoSchema.safeParse({ condicionIva: c });
      expect(result.success).toBe(true);
    }
  });
});

describe("magicLinkSchema", () => {
  it("accepts valid email", () => {
    const result = magicLinkSchema.safeParse({ email: "user@example.com" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = magicLinkSchema.safeParse({ email: "not-email" });
    expect(result.success).toBe(false);
  });
});

describe("phoneLoginSchema", () => {
  it("accepts valid phone", () => {
    const result = phoneLoginSchema.safeParse({ phone: "+5491112345678" });
    expect(result.success).toBe(true);
  });

  it("rejects too short phone", () => {
    const result = phoneLoginSchema.safeParse({ phone: "123" });
    expect(result.success).toBe(false);
  });
});

describe("verifyOtpSchema", () => {
  it("accepts valid OTP data", () => {
    const result = verifyOtpSchema.safeParse({ phone: "+5491112345678", token: "123456" });
    expect(result.success).toBe(true);
  });

  it("rejects short token", () => {
    const result = verifyOtpSchema.safeParse({ phone: "+5491112345678", token: "12" });
    expect(result.success).toBe(false);
  });
});

describe("parseFormData", () => {
  it("converts FormData and validates with schema", () => {
    const fd = new FormData();
    fd.append("email", "test@test.com");
    fd.append("password", "123456");

    const result = parseFormData(loginSchema, fd);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("test@test.com");
    }
  });

  it("returns error for invalid data", () => {
    const fd = new FormData();
    fd.append("email", "bad");
    fd.append("password", "123456");

    const result = parseFormData(loginSchema, fd);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBeTruthy();
    }
  });

  it("returns first error message from Zod", () => {
    const fd = new FormData();
    fd.append("email", "bad");
    fd.append("password", "");

    const result = parseFormData(loginSchema, fd);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(typeof result.error).toBe("string");
      expect(result.error.length).toBeGreaterThan(0);
    }
  });
});
