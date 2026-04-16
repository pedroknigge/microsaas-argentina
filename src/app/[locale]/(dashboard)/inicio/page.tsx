import { getTranslations } from "next-intl/server";
import { getUserSubscription } from "@/actions/subscription";
import { getProfile } from "@/actions/profile";
import { Link } from "@/i18n/navigation";
import { OnboardingChecklist } from "@/components/shared/onboarding-checklist";
import { Sparkles } from "lucide-react";

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  const result = await getUserSubscription();
  const profileResult = await getProfile();

  const subscription = result.success ? result.data.subscription : null;
  const plan = result.success ? result.data.plan : null;
  const profile = profileResult.success ? profileResult.data : null;

  const onboardingSteps = (profile?.onboardingSteps as Record<string, boolean>) || {};

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("welcome")}</h1>

      {/* Onboarding */}
      <OnboardingChecklist steps={onboardingSteps} />

      {/* Plan badge */}
      <div className="rounded-lg border p-6">
        <h2 className="text-lg font-semibold">{t("overview")}</h2>
        <div className="mt-3 flex items-center gap-3">
          {plan ? (
            <>
              <span className="text-muted-foreground text-sm">Plan:</span>
              <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-sm font-medium">
                {plan.name}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  subscription?.status === "active"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {subscription?.status}
              </span>
            </>
          ) : (
            <>
              <span className="text-muted-foreground text-sm">No tenés un plan activo.</span>
              <Link href="/precios" className="text-primary text-sm font-medium hover:underline">
                Elegir plan
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Product placeholder */}
      <div className="border-primary/30 bg-primary/5 rounded-lg border-2 border-dashed p-8 text-center">
        <Sparkles className="text-primary/50 mx-auto h-8 w-8" />
        <h3 className="text-primary/70 mt-3 text-lg font-semibold">{t("productPlaceholder")}</h3>
        <p className="text-muted-foreground mt-1 text-sm">{t("productPlaceholderDescription")}</p>
      </div>

      <div className="rounded-lg border p-6">
        <h2 className="text-lg font-semibold">{t("recentActivity")}</h2>
        <p className="text-muted-foreground mt-2 text-sm">{t("noActivity")}</p>
      </div>
    </div>
  );
}
