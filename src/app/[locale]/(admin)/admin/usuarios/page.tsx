import { getTranslations } from "next-intl/server";
import { listUsers } from "@/actions/admin";
import { UsersTable } from "./users-table";

export default async function AdminUsersPage() {
  const t = await getTranslations("admin.users");
  const result = await listUsers();

  if (!result.success) {
    return <p className="text-destructive">{result.error}</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <UsersTable users={result.data} />
    </div>
  );
}
