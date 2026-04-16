"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { updateUserRole, type AdminUser } from "@/actions/admin";
import { DataTable } from "@/components/admin/data-table";

export function UsersTable({ users }: { users: AdminUser[] }) {
  const t = useTranslations("admin.users");
  const router = useRouter();

  async function handleRoleChange(userId: string, currentRole: string) {
    const newRole = currentRole === "admin" ? "user" : "admin";
    const result = await updateUserRole(userId, newRole as "user" | "admin");
    if (result.success) {
      router.refresh();
    }
  }

  const columns = [
    { key: "fullName", header: t("name") },
    {
      key: "role",
      header: t("role"),
      render: (row: Record<string, unknown>) => (
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
            row.role === "admin" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          }`}
        >
          {String(row.role)}
        </span>
      ),
    },
    {
      key: "planId",
      header: t("plan"),
      render: (row: Record<string, unknown>) => String(row.planId || "-"),
    },
    {
      key: "subscriptionStatus",
      header: t("status"),
      render: (row: Record<string, unknown>) => String(row.subscriptionStatus || "-"),
    },
    {
      key: "createdAt",
      header: t("since"),
      render: (row: Record<string, unknown>) =>
        new Date(row.createdAt as string).toLocaleDateString("es-AR"),
    },
    {
      key: "actions",
      header: "",
      render: (row: Record<string, unknown>) => (
        <button
          onClick={() => handleRoleChange(row.id as string, row.role as string)}
          className="text-muted-foreground hover:text-foreground text-xs"
        >
          {row.role === "admin" ? t("makeUser") : t("makeAdmin")}
        </button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={users as unknown as Record<string, unknown>[]}
      emptyMessage={t("noUsers")}
    />
  );
}
