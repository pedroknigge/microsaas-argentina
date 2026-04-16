import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("logger", () => {
  beforeEach(() => {
    vi.spyOn(console, "debug").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("logs info messages", async () => {
    vi.stubEnv("LOG_LEVEL", "debug");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.info("hello");
    expect(console.info).toHaveBeenCalledWith(expect.stringContaining("[INFO] hello"));
  });

  it("logs warn messages", async () => {
    vi.stubEnv("LOG_LEVEL", "debug");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.warn("caution");
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("[WARN] caution"));
  });

  it("logs error messages", async () => {
    vi.stubEnv("LOG_LEVEL", "debug");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.error("fail");
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("[ERROR] fail"));
  });

  it("logs debug messages when level is debug", async () => {
    vi.stubEnv("LOG_LEVEL", "debug");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.debug("trace");
    expect(console.debug).toHaveBeenCalledWith(expect.stringContaining("[DEBUG] trace"));
  });

  it("suppresses debug when LOG_LEVEL is info", async () => {
    vi.stubEnv("LOG_LEVEL", "info");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.debug("hidden");
    expect(console.debug).not.toHaveBeenCalled();
  });

  it("suppresses info and debug when LOG_LEVEL is warn", async () => {
    vi.stubEnv("LOG_LEVEL", "warn");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.debug("hidden");
    logger.info("hidden");
    expect(console.debug).not.toHaveBeenCalled();
    expect(console.info).not.toHaveBeenCalled();
    logger.warn("visible");
    expect(console.warn).toHaveBeenCalled();
  });

  it("only logs errors when LOG_LEVEL is error", async () => {
    vi.stubEnv("LOG_LEVEL", "error");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.debug("no");
    logger.info("no");
    logger.warn("no");
    logger.error("yes");
    expect(console.debug).not.toHaveBeenCalled();
    expect(console.info).not.toHaveBeenCalled();
    expect(console.warn).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalled();
  });

  it("includes meta in dev format", async () => {
    vi.stubEnv("LOG_LEVEL", "debug");
    vi.stubEnv("NODE_ENV", "development");
    const { logger } = await import("../logger");
    logger.info("test", { userId: "123" });
    expect(console.info).toHaveBeenCalledWith(expect.stringContaining('"userId":"123"'));
  });

  it("outputs JSON in production", async () => {
    vi.stubEnv("LOG_LEVEL", "debug");
    vi.stubEnv("NODE_ENV", "production");
    const { logger } = await import("../logger");
    logger.info("prod msg");
    const call = (console.info as ReturnType<typeof vi.fn>).mock.calls[0][0];
    const parsed = JSON.parse(call);
    expect(parsed.level).toBe("info");
    expect(parsed.message).toBe("prod msg");
    expect(parsed.timestamp).toBeDefined();
  });
});
