import { getTranslations } from "next-intl/server";
import { getProfile } from "@/actions/profile";
import { getMFAFactors } from "@/actions/auth";
import { ProfileForm } from "./profile-form";
import { PasswordForm } from "./password-form";
import { PreferencesForm } from "./preferences-form";
import { TaxInfoForm } from "./tax-info-form";
import { TwoFactorForm } from "./two-factor-form";
import { DangerZone } from "./danger-zone";

export default async function ConfiguracionPage() {
  const t = await getTranslations("settings");
  const profileResult = await getProfile();
  const mfaResult = await getMFAFactors();

  const profile = profileResult.success ? profileResult.data : null;
  const mfaFactors = mfaResult.success ? mfaResult.data.totp : [];

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold">{t("title")}</h1>

      <section className="rounded-lg border p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("profile")}</h2>
        <ProfileForm profile={profile} />
      </section>

      <section className="rounded-lg border p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("password")}</h2>
        <PasswordForm />
      </section>

      <section className="rounded-lg border p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("preferences")}</h2>
        <PreferencesForm
          currentLocale={profile?.locale || "es"}
          currentTimezone={profile?.timezone || "America/Argentina/Buenos_Aires"}
        />
      </section>

      <section className="rounded-lg border p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("taxInfo")}</h2>
        <TaxInfoForm profile={profile} />
      </section>

      <section className="rounded-lg border p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("twoFactor")}</h2>
        <TwoFactorForm factors={mfaFactors} />
      </section>

      <section className="border-destructive/50 rounded-lg border p-6">
        <h2 className="text-destructive mb-4 text-lg font-semibold">{t("dangerZone")}</h2>
        <DangerZone />
      </section>
    </div>
  );
}
