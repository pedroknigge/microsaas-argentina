import { getTranslations } from "next-intl/server";
import { RegisterForm } from "@/components/auth/register-form";

export default async function RegistroPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; yearly?: string }>;
}) {
  const t = await getTranslations("auth.register");
  const { plan, yearly } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
      </div>
      <RegisterForm plan={plan} yearly={yearly} />
    </div>
  );
}
