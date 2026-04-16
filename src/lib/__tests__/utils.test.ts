import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cn, formatARS, getBaseUrl } from "../utils";

describe("cn", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("resolves tailwind conflicts (last wins)", () => {
    const result = cn("p-4", "p-2");
    expect(result).toBe("p-2");
  });

  it("merges tailwind variants correctly", () => {
    const result = cn("text-red-500", "text-blue-500");
    expect(result).toBe("text-blue-500");
  });

  it("handles empty inputs", () => {
    expect(cn()).toBe("");
    expect(cn("", undefined, null)).toBe("");
  });

  it("handles arrays", () => {
    expect(cn(["foo", "bar"])).toBe("foo bar");
  });
});

describe("formatARS", () => {
  it("formats zero centavos", () => {
    const result = formatARS(0);
    // Intl may use non-breaking space; normalize
    const normalized = result.replace(/\s/g, " ");
    expect(normalized).toMatch(/\$\s?0/);
  });

  it("formats 100 centavos as $1", () => {
    const result = formatARS(100);
    const normalized = result.replace(/\s/g, " ");
    expect(normalized).toMatch(/\$\s?1$/);
  });

  it("formats large amounts with dot separators", () => {
    const result = formatARS(999900);
    const normalized = result.replace(/\s/g, " ");
    // es-AR uses dot as thousands separator: $9.999
    expect(normalized).toMatch(/9\.999/);
  });

  it("formats negative amounts", () => {
    const result = formatARS(-50000);
    expect(result).toContain("500");
  });

  it("has no decimal places", () => {
    const result = formatARS(12345);
    // Should not contain comma for decimals in es-AR
    expect(result).not.toMatch(/,\d{2}$/);
  });
});

describe("getBaseUrl", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    vi.stubEnv("VERCEL_URL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns NEXT_PUBLIC_APP_URL when set", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://myapp.com");
    expect(getBaseUrl()).toBe("https://myapp.com");
  });

  it("returns https://VERCEL_URL when APP_URL is not set", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    vi.stubEnv("VERCEL_URL", "my-app.vercel.app");
    expect(getBaseUrl()).toBe("https://my-app.vercel.app");
  });

  it("falls back to localhost:3000", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(getBaseUrl()).toBe("http://localhost:3000");
  });

  it("prefers APP_URL over VERCEL_URL", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://custom.com");
    vi.stubEnv("VERCEL_URL", "my-app.vercel.app");
    expect(getBaseUrl()).toBe("https://custom.com");
  });
});
