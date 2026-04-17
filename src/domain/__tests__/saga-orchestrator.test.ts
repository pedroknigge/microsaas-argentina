import { describe, it, expect, vi } from "vitest";
import { runSaga, type SagaStep } from "../sagas/orchestrator";

vi.mock("@/lib/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

interface Ctx {
  history: string[];
}

describe("runSaga", () => {
  it("executes all steps in order when they succeed", async () => {
    const ctx: Ctx = { history: [] };
    const steps: SagaStep<Ctx>[] = [
      { name: "A", execute: async (c) => void c.history.push("A") },
      { name: "B", execute: async (c) => void c.history.push("B") },
      { name: "C", execute: async (c) => void c.history.push("C") },
    ];

    const result = await runSaga("test", ctx, steps, "corr-1");

    expect(result.ok).toBe(true);
    expect(result.executedSteps).toEqual(["A", "B", "C"]);
    expect(ctx.history).toEqual(["A", "B", "C"]);
  });

  it("compensates previously executed steps in reverse when one fails", async () => {
    const ctx: Ctx = { history: [] };
    const steps: SagaStep<Ctx>[] = [
      {
        name: "A",
        execute: async (c) => void c.history.push("A"),
        compensate: async (c) => void c.history.push("~A"),
      },
      {
        name: "B",
        execute: async (c) => void c.history.push("B"),
        compensate: async (c) => void c.history.push("~B"),
      },
      {
        name: "C",
        execute: async () => {
          throw new Error("boom");
        },
        compensate: async (c) => void c.history.push("~C"),
      },
    ];

    const result = await runSaga("test", ctx, steps, "corr-2");

    expect(result.ok).toBe(false);
    expect(result.error).toContain("boom");
    expect(result.executedSteps).toEqual(["A", "B"]);
    expect(result.compensatedSteps).toEqual(["B", "A"]);
    expect(ctx.history).toEqual(["A", "B", "~B", "~A"]);
  });

  it("continues compensation even if a compensate function throws", async () => {
    const ctx: Ctx = { history: [] };
    const steps: SagaStep<Ctx>[] = [
      {
        name: "A",
        execute: async (c) => void c.history.push("A"),
        compensate: async () => {
          throw new Error("comp-fail");
        },
      },
      {
        name: "B",
        execute: async (c) => void c.history.push("B"),
        compensate: async (c) => void c.history.push("~B"),
      },
      {
        name: "C",
        execute: async () => {
          throw new Error("boom");
        },
      },
    ];

    const result = await runSaga("test", ctx, steps, "corr-3");

    expect(result.ok).toBe(false);
    expect(result.compensatedSteps).toEqual(["B"]); // A compensation threw
    expect(ctx.history).toEqual(["A", "B", "~B"]);
  });
});
