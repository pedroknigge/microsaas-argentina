import { getTranslations } from "next-intl/server";
import { listPlansAdmin } from "@/actions/admin";
import { PlansManager } from "./plans-manager";

export default async function AdminPlansPage() {
  const t = await getTranslations("admin.plans");
  const result = await listPlansAdmin();

  if (!result.success) {
    return <p className="text-destructive">{result.error}</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <PlansManager plans={result.data} />
    </div>
  );
}
