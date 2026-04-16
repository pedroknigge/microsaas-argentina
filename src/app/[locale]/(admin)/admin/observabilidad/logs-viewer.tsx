"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { getLogs, clearLogs } from "@/actions/observability";
import type { LogEntry } from "@/lib/log-store";
import { Search, Trash2, RefreshCw, Pause, Play } from "lucide-react";

const levelColors: Record<string, string> = {
  debug: "bg-gray-100 text-gray-700",
  info: "bg-blue-100 text-blue-700",
  warn: "bg-yellow-100 text-yellow-800",
  error: "bg-red-100 text-red-700",
};

export function LogsViewer() {
  const t = useTranslations("admin.observability");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [level, setLevel] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getLogs({ level, search: search || undefined, limit: 200 });
      if (result.success) setLogs(result.data);
    } finally {
      setLoading(false);
    }
  }, [level, search]);

  async function handleClear() {
    await clearLogs();
    setLogs([]);
  }

  // Initial fetch
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Auto-refresh polling
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchLogs();
    }, 2000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchLogs]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        >
          <option value="all">{t("allLevels")}</option>
          <option value="debug">Debug</option>
          <option value="info">Info</option>
          <option value="warn">Warn</option>
          <option value="error">Error</option>
        </select>
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-2.5 left-3 h-4 w-4" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchLogs()}
            placeholder={t("searchPlaceholder")}
            className="h-9 w-full rounded-md border bg-transparent pr-3 pl-9 text-sm"
          />
        </div>
        <button
          onClick={() => setAutoRefresh(!autoRefresh)}
          className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm ${autoRefresh ? "border-green-300 bg-green-50 text-green-700" : "hover:bg-accent"}`}
        >
          {autoRefresh ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {autoRefresh ? "Live" : "Paused"}
        </button>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="hover:bg-accent inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
        <button
          onClick={handleClear}
          className="border-destructive/50 text-destructive hover:bg-destructive/10 inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Log entries */}
      <div className="bg-muted/30 max-h-[600px] overflow-y-auto rounded-md border">
        {logs.length === 0 ? (
          <p className="text-muted-foreground p-6 text-center text-sm">{t("noLogs")}</p>
        ) : (
          <div className="divide-y">
            {logs.map((log) => (
              <div
                key={log.id}
                className="hover:bg-muted/50 flex items-start gap-3 px-4 py-2.5 text-sm"
              >
                <span className="text-muted-foreground mt-0.5 shrink-0 font-mono text-xs">
                  {new Date(log.timestamp).toLocaleTimeString("es-AR")}
                </span>
                <span
                  className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${levelColors[log.level] || ""}`}
                >
                  {log.level.toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="break-words">{log.message}</span>
                  {log.meta && Object.keys(log.meta).length > 0 && (
                    <pre className="bg-muted text-muted-foreground mt-1 overflow-x-auto rounded px-2 py-1 text-xs">
                      {JSON.stringify(log.meta, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-muted-foreground text-xs">
        {t("showing", { count: logs.length })} {autoRefresh && " — auto-refresh cada 2s"}
      </p>
    </div>
  );
}
