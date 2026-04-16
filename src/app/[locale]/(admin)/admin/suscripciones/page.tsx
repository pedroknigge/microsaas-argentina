import { getTranslations } from "next-intl/server";
import { listSubscriptionsAdmin } from "@/actions/admin";
import { DataTable } from "@/components/admin/data-table";

export default async function AdminSubscriptionsPage() {
  const t = await getTranslations("admin.subscriptions");
  const result = await listSubscriptionsAdmin();

  if (!result.success) {
    return <p className="text-destructive">{result.error}</p>;
  }

  const columns = [
    { key: "userName", header: t("user") },
    { key: "planId", header: t("plan") },
    {
      key: "status",
      header: t("status"),
      render: (row: Record<string, unknown>) => (
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
            row.status === "active"
              ? "bg-green-100 text-green-700"
              : row.status === "cancelled"
                ? "bg-red-100 text-red-700"
                : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {String(row.status)}
        </span>
      ),
    },
    {
      key: "mpPreapprovalId",
      header: t("mpId"),
      render: (row: Record<string, unknown>) => String(row.mpPreapprovalId || "-"),
    },
    {
      key: "createdAt",
      header: t("since"),
      render: (row: Record<string, unknown>) =>
        new Date(row.createdAt as string).toLocaleDateString("es-AR"),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <DataTable
        columns={columns}
        data={result.data as unknown as Record<string, unknown>[]}
        emptyMessage={t("noSubscriptions")}
      />
    </div>
  );
}
