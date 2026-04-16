import { describe, it, expect, vi, beforeEach } from "vitest";
import { eventBus } from "../event-bus";
import { DomainEvents } from "../events/types";

// Suppress logger output
vi.mock("@/lib/logger", () => ({
  logger: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe("eventBus", () => {
  beforeEach(() => {
    eventBus.clear();
  });

  it("registers a handler and fires it on emit", async () => {
    const handler = vi.fn();
    eventBus.on(DomainEvents.USER_REGISTERED, handler);

    await eventBus.emit(DomainEvents.USER_REGISTERED, { userId: "123" });

    expect(handler).toHaveBeenCalledWith({ userId: "123" });
  });

  it("handles multiple handlers for the same event", async () => {
    const h1 = vi.fn();
    const h2 = vi.fn();
    eventBus.on(DomainEvents.PAYMENT_APPROVED, h1);
    eventBus.on(DomainEvents.PAYMENT_APPROVED, h2);

    await eventBus.emit(DomainEvents.PAYMENT_APPROVED, { amount: 100 });

    expect(h1).toHaveBeenCalledOnce();
    expect(h2).toHaveBeenCalledOnce();
  });

  it("does not crash when emitting an event with no handlers", async () => {
    await expect(
      eventBus.emit(DomainEvents.SUBSCRIPTION_CANCELLED, { subId: "x" })
    ).resolves.toBeUndefined();
  });

  it("errors in handlers do not propagate", async () => {
    const failing = vi.fn().mockRejectedValue(new Error("boom"));
    const passing = vi.fn();

    eventBus.on(DomainEvents.PAYMENT_RECEIVED, failing);
    eventBus.on(DomainEvents.PAYMENT_RECEIVED, passing);

    await expect(eventBus.emit(DomainEvents.PAYMENT_RECEIVED, {})).resolves.toBeUndefined();

    expect(failing).toHaveBeenCalled();
    expect(passing).toHaveBeenCalled();
  });

  it("clear() removes all handlers", async () => {
    const handler = vi.fn();
    eventBus.on(DomainEvents.USER_REGISTERED, handler);

    eventBus.clear();
    await eventBus.emit(DomainEvents.USER_REGISTERED, {});

    expect(handler).not.toHaveBeenCalled();
  });

  it("emits with empty payload by default", async () => {
    const handler = vi.fn();
    eventBus.on(DomainEvents.PLAN_CHANGED, handler);

    await eventBus.emit(DomainEvents.PLAN_CHANGED);

    expect(handler).toHaveBeenCalledWith({});
  });

  it("different events do not interfere", async () => {
    const h1 = vi.fn();
    const h2 = vi.fn();
    eventBus.on(DomainEvents.USER_REGISTERED, h1);
    eventBus.on(DomainEvents.PAYMENT_APPROVED, h2);

    await eventBus.emit(DomainEvents.USER_REGISTERED, { id: "1" });

    expect(h1).toHaveBeenCalledOnce();
    expect(h2).not.toHaveBeenCalled();
  });
});
