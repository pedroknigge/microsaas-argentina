"use client";

import { useTranslations } from "next-intl";
import { formatARS } from "@/lib/utils";

interface Payment {
  id: string;
  amount: number;
  status: string;
  installments: number | null;
  mpPaymentId: string | null;
  createdAt: Date;
}

const statusColors: Record<string, string> = {
  approved: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  rejected: "bg-red-100 text-red-700",
  refunded: "bg-blue-100 text-blue-700",
  in_process: "bg-orange-100 text-orange-700",
};

export function PaymentsTable({ payments }: { payments: Payment[] }) {
  const t = useTranslations("billing");

  if (payments.length === 0) {
    return <p className="text-muted-foreground text-sm">{t("noPayments")}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="pb-2 font-medium">Fecha</th>
            <th className="pb-2 font-medium">Monto</th>
            <th className="pb-2 font-medium">Estado</th>
            <th className="pb-2 font-medium">Cuotas</th>
            <th className="hidden pb-2 font-medium sm:table-cell">MP ID</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id} className="border-b last:border-0">
              <td className="py-2">{new Date(p.createdAt).toLocaleDateString("es-AR")}</td>
              <td className="py-2 font-medium">{formatARS(p.amount)}</td>
              <td className="py-2">
                <span
                  className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[p.status] || "bg-gray-100 text-gray-700"}`}
                >
                  {p.status}
                </span>
              </td>
              <td className="py-2">{p.installments || 1}</td>
              <td className="text-muted-foreground hidden py-2 font-mono text-xs sm:table-cell">
                {p.mpPaymentId || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
