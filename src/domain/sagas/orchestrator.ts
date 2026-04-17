import { logger } from "@/lib/logger";

export interface SagaStep<TCtx> {
  name: string;
  execute: (ctx: TCtx) => Promise<void>;
  compensate?: (ctx: TCtx) => Promise<void>;
}

export interface SagaResult {
  ok: boolean;
  executedSteps: string[];
  compensatedSteps: string[];
  error?: string;
}

export async function runSaga<TCtx>(
  sagaName: string,
  ctx: TCtx,
  steps: SagaStep<TCtx>[],
  correlationId: string
): Promise<SagaResult> {
  const executed: SagaStep<TCtx>[] = [];
  const executedSteps: string[] = [];
  const compensatedSteps: string[] = [];

  for (const step of steps) {
    try {
      logger.info("Saga step start", { sagaName, step: step.name, correlationId });
      await step.execute(ctx);
      executed.push(step);
      executedSteps.push(step.name);
      logger.info("Saga step ok", { sagaName, step: step.name, correlationId });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logger.error("Saga step failed, starting compensation", {
        sagaName,
        step: step.name,
        correlationId,
        error: message,
      });

      for (const prev of executed.reverse()) {
        if (!prev.compensate) continue;
        try {
          await prev.compensate(ctx);
          compensatedSteps.push(prev.name);
          logger.info("Saga compensated", {
            sagaName,
            step: prev.name,
            correlationId,
          });
        } catch (cErr) {
          logger.error("Saga compensation failed", {
            sagaName,
            step: prev.name,
            correlationId,
            error: cErr instanceof Error ? cErr.message : String(cErr),
          });
        }
      }

      return { ok: false, executedSteps, compensatedSteps, error: message };
    }
  }

  return { ok: true, executedSteps, compensatedSteps };
}
