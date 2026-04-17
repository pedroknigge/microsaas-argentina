import { getTranslations } from "next-intl/server";
import { listPaymentsAdmin } from "@/actions/admin";
import { DataTable } from "@/components/admin/data-table";
import { formatARS } from "@/lib/utils";

export default async function AdminPaymentsPage() {
  const t = await getTranslations("admin.payments");
  const result = await listPaymentsAdmin();

  if (!result.success) {
    return <p className="text-destructive">{result.error}</p>;
  }

  const columns = [
    { key: "userName", header: t("user") },
    {
      key: "amount",
      header: t("amount"),
      render: (row: Record<string, unknown>) => formatARS(row.amount as number),
    },
    {
      key: "status",
      header: t("status"),
      render: (row: Record<string, unknown>) => (
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
            row.status === "approved"
              ? "bg-green-100 text-green-700"
              : row.status === "rejected"
                ? "bg-red-100 text-red-700"
                : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {String(row.status)}
        </span>
      ),
    },
    {
      key: "installments",
      header: t("installments"),
      render: (row: Record<string, unknown>) => String((row.installments as number) || 1),
    },
    {
      key: "mpPaymentId",
      header: t("mpId"),
      render: (row: Record<string, unknown>) => String(row.mpPaymentId || "-"),
    },
    {
      key: "createdAt",
      header: t("date"),
      render: (row: Record<string, unknown>) =>
        new Date(row.createdAt as string).toLocaleDateString("es-AR"),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <DataTable
        columns={columns}
        data={result.data.rows as unknown as Record<string, unknown>[]}
        emptyMessage={t("noPayments")}
      />
      <p className="text-muted-foreground text-sm">
        {result.data.rows.length} / {result.data.total}
      </p>
    </div>
  );
}
