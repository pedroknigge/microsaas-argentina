import { getTranslations } from "next-intl/server";
import { getLogStats, getDomainArchitecture } from "@/actions/observability";
import { StatsCard } from "@/components/admin/stats-card";
import { LogsViewer } from "./logs-viewer";
import { DomainGraph } from "./domain-graph";

export default async function ObservabilidadPage() {
  const t = await getTranslations("admin.observability");
  const statsResult = await getLogStats();
  const archResult = await getDomainArchitecture();

  const stats = statsResult.success ? statsResult.data : null;
  const arch = archResult.success ? archResult.data : null;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">{t("title")}</h1>

      {/* Stats */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatsCard title={t("totalLogs")} value={stats.total} />
          <StatsCard title={t("errors")} value={stats.errors} />
          <StatsCard title={t("warnings")} value={stats.warnings} />
          <StatsCard title={t("last5min")} value={stats.last5min} />
          <StatsCard title={t("errorsLast5min")} value={stats.errorsLast5min} />
        </div>
      )}

      {/* Domain Architecture */}
      {arch && (
        <section className="rounded-lg border p-6">
          <h2 className="mb-4 text-lg font-semibold">{t("domainArchitecture")}</h2>
          <div className="mb-4 grid gap-4 sm:grid-cols-3">
            <div>
              <h3 className="text-muted-foreground mb-2 text-sm font-medium">
                {t("domainEvents")}
              </h3>
              <div className="flex flex-wrap gap-1">
                {arch.events.map((e) => (
                  <span
                    key={e.name}
                    className={`rounded px-2 py-0.5 text-xs ${e.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                    title={`${e.handlers} handler(s)`}
                  >
                    {e.active ? "●" : "○"} {e.name} {e.handlers > 0 && `(${e.handlers})`}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-muted-foreground mb-2 text-sm font-medium">
                {t("dependencies")}
              </h3>
              <div className="flex flex-wrap gap-1">
                {arch.dependencies.map((d) => (
                  <span
                    key={d}
                    className="rounded bg-purple-100 px-2 py-0.5 text-xs text-purple-700"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-muted-foreground mb-2 text-sm font-medium">{t("sagaSteps")}</h3>
              <div className="flex flex-wrap gap-1">
                {arch.sagaSteps.map((s) => (
                  <span
                    key={s.name}
                    className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-700"
                  >
                    {s.name} → {s.trigger}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <DomainGraph mermaid={arch.mermaid} />
        </section>
      )}

      {/* Logs */}
      <section className="rounded-lg border p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("logs")}</h2>
        <LogsViewer />
      </section>
    </div>
  );
}
