import { getTranslations } from "next-intl/server";
import { getAdminStats } from "@/actions/admin";
import { StatsCard } from "@/components/admin/stats-card";
import { formatARS } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const t = await getTranslations("admin");
  const result = await getAdminStats();

  if (!result.success) {
    return <p className="text-destructive">{result.error}</p>;
  }

  const stats = result.data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("nav.dashboard")}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title={t("stats.totalUsers")} value={stats.totalUsers} />
        <StatsCard title={t("stats.activeSubscriptions")} value={stats.activeSubscriptions} />
        <StatsCard title={t("stats.totalRevenue")} value={formatARS(stats.totalRevenue)} />
        <StatsCard title={t("stats.recentPayments")} value={stats.recentPayments} />
      </div>
    </div>
  );
}
