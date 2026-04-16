import { getTranslations } from "next-intl/server";
import { getUserSubscription, getPaymentHistory } from "@/actions/subscription";
import { formatARS } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { CancelSubscriptionButton } from "./cancel-button";
import { PaymentsTable } from "./payments-table";

export default async function FacturacionPage() {
  const t = await getTranslations("billing");
  const result = await getUserSubscription();
  const paymentsResult = await getPaymentHistory();

  const subscription = result.success ? result.data.subscription : null;
  const plan = result.success ? result.data.plan : null;
  const payments = paymentsResult.success ? paymentsResult.data : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>

      {/* Plan actual */}
      <div className="rounded-lg border p-6">
        <h2 className="text-lg font-semibold">{t("currentPlan")}</h2>
        {plan && subscription ? (
          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold">{plan.name}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  subscription.status === "active"
                    ? "bg-green-100 text-green-700"
                    : subscription.status === "pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : subscription.status === "paused"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-red-100 text-red-700"
                }`}
              >
                {subscription.status}
              </span>
            </div>
            {plan.priceArs > 0 && (
              <p className="text-muted-foreground text-sm">
                {formatARS(plan.priceArs)}/mes
                {plan.maxInstallments && plan.maxInstallments > 1 && (
                  <> — hasta {plan.maxInstallments} cuotas</>
                )}
              </p>
            )}
            {plan.priceArs === 0 && <p className="text-muted-foreground text-sm">Plan gratuito</p>}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/precios"
                className="hover:bg-accent inline-flex h-9 items-center rounded-md border px-4 text-sm font-medium"
              >
                {t("changePlan")}
              </Link>
              {subscription.status === "active" && plan.priceArs > 0 && (
                <CancelSubscriptionButton />
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-muted-foreground text-sm">No tenés un plan activo.</p>
            <Link
              href="/precios"
              className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium"
            >
              Ver planes
            </Link>
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="rounded-lg border p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("paymentHistory")}</h2>
        <PaymentsTable payments={payments} />
      </div>
    </div>
  );
}
