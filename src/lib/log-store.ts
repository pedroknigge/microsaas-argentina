/**
 * In-memory log store for admin observability.
 * Stores the last N log entries for viewing in the admin panel.
 * In production, replace with a proper log aggregator (Datadog, Axiom, etc).
 */

export interface LogEntry {
  id: string;
  level: "debug" | "info" | "warn" | "error";
  message: string;
  meta?: Record<string, unknown>;
  timestamp: string;
}

const MAX_ENTRIES = 500;
let entries: LogEntry[] = [];
let counter = 0;

export const logStore = {
  add(level: LogEntry["level"], message: string, meta?: Record<string, unknown>) {
    counter++;
    const entry: LogEntry = {
      id: `log_${counter}`,
      level,
      message,
      meta,
      timestamp: new Date().toISOString(),
    };
    entries.push(entry);
    if (entries.length > MAX_ENTRIES) {
      entries = entries.slice(-MAX_ENTRIES);
    }
  },

  getAll(filter?: { level?: string; search?: string; limit?: number }): LogEntry[] {
    let result = [...entries];

    if (filter?.level && filter.level !== "all") {
      result = result.filter((e) => e.level === filter.level);
    }
    if (filter?.search) {
      const s = filter.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.message.toLowerCase().includes(s) ||
          JSON.stringify(e.meta || {})
            .toLowerCase()
            .includes(s)
      );
    }

    // Most recent first
    result.reverse();

    if (filter?.limit) {
      result = result.slice(0, filter.limit);
    }

    return result;
  },

  getStats() {
    const now = Date.now();
    const last5min = entries.filter((e) => now - new Date(e.timestamp).getTime() < 5 * 60 * 1000);
    return {
      total: entries.length,
      errors: entries.filter((e) => e.level === "error").length,
      warnings: entries.filter((e) => e.level === "warn").length,
      last5min: last5min.length,
      errorsLast5min: last5min.filter((e) => e.level === "error").length,
    };
  },

  clear() {
    entries = [];
    counter = 0;
  },
};
