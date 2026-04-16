import { logger } from "@/lib/logger";
import type { DomainEvent } from "./events/types";

type EventHandler = (payload: Record<string, unknown>) => Promise<void>;

const handlers = new Map<string, EventHandler[]>();

/**
 * Simple event bus for domain events.
 * Wraps dcouplr's event system (which is minimal in beta)
 * with a practical pub/sub for server-side use.
 */
export const eventBus = {
  /**
   * Register a handler for a domain event.
   */
  on(event: DomainEvent, handler: EventHandler) {
    const existing = handlers.get(event) || [];
    existing.push(handler);
    handlers.set(event, existing);
    logger.debug("Event handler registered", { event });
  },

  /**
   * Emit a domain event. All registered handlers run in parallel.
   * Errors are logged but don't propagate (fire-and-forget).
   */
  async emit(event: DomainEvent, payload: Record<string, unknown> = {}) {
    const eventHandlers = handlers.get(event) || [];
    logger.info("Domain event emitted", { event, handlerCount: eventHandlers.length });

    await Promise.allSettled(
      eventHandlers.map(async (handler) => {
        try {
          await handler(payload);
        } catch (err) {
          logger.error("Event handler failed", { event, error: String(err) });
        }
      })
    );
  },

  /**
   * Remove all handlers (useful for testing).
   */
  clear() {
    handlers.clear();
  },

  /**
   * Get registered events and their handler counts (for observability).
   */
  getRegisteredEvents(): Array<{ event: string; handlerCount: number }> {
    return Array.from(handlers.entries()).map(([event, h]) => ({
      event,
      handlerCount: h.length,
    }));
  },
};
