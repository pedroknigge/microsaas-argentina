"use client";

import { useState, useTransition, useEffect, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { formatARS } from "@/lib/utils";
import { Check } from "lucide-react";
import { selectPlan } from "@/actions/subscription";
import { useUser } from "@/hooks/use-user";
import type { Plan } from "@/types";

function yearlyPrice(monthlyPriceCentavos: number, discountPercent: number) {
  return Math.round(monthlyPriceCentavos * 12 * (1 - discountPercent / 100));
}

export function PricingCards({
  plans,
  autoselect,
  autoselectYearly,
}: {
  plans: Plan[];
  autoselect?: string;
  autoselectYearly?: boolean;
}) {
  const t = useTranslations("pricing");
  const { user, loading: authLoading } = useUser();
  const [yearly, setYearly] = useState(autoselectYearly ?? false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const autoselected = useRef(false);

  function handleSelectPlan(planId: string) {
    if (!user) return;
    setError(null);
    startTransition(async () => {
      const result = await selectPlan(planId, yearly);
      if (!result.success) {
        setError(result.error);
        return;
      }
      window.location.href = result.data.redirectUrl;
    });
  }

  // Auto-select plan after registration redirect
  useEffect(() => {
    if (autoselect && user && !authLoading && !autoselected.current) {
      autoselected.current = true;
      // Defer to avoid setState-in-effect lint error
      queueMicrotask(() => handleSelectPlan(autoselect));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoselect, user, authLoading]);

  const hasYearlyDiscount = plans.some((p) => p.priceArs > 0 && (p.yearlyDiscountPercent ?? 0) > 0);

  return (
    <div>
      {/* Toggle mensual/anual */}
      {hasYearlyDiscount && (
        <div className="mb-10 flex items-center justify-center gap-3">
          <span
            className={`text-sm font-medium ${!yearly ? "text-foreground" : "text-muted-foreground"}`}
          >
            {t("monthly")}
          </span>
          <button
            onClick={() => setYearly(!yearly)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              yearly ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                yearly ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
          <span
            className={`text-sm font-medium ${yearly ? "text-foreground" : "text-muted-foreground"}`}
          >
            {t("yearly")}
          </span>
        </div>
      )}

      {error && (
        <div className="bg-destructive/10 text-destructive mx-auto mb-6 max-w-md rounded-md p-3 text-center text-sm">
          {error}
        </div>
      )}

      {/* Cards */}
      <div className="grid gap-8 md:grid-cols-3">
        {plans.map((plan, index) => {
          const discount = plan.yearlyDiscountPercent ?? 0;
          const isFree = plan.priceArs === 0;
          const price = isFree
            ? 0
            : yearly && discount > 0
              ? yearlyPrice(plan.priceArs, discount)
              : plan.priceArs;
          const perMonth =
            yearly && !isFree && discount > 0 ? Math.round(price / 12) : plan.priceArs;
          const isMiddle = index === 1;
          const features = Array.isArray(plan.features) ? (plan.features as string[]) : [];

          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-lg border p-6 ${
                isMiddle ? "border-primary shadow-lg" : ""
              }`}
            >
              <h3 className="text-xl font-bold">{plan.name}</h3>
              {plan.description && (
                <p className="text-muted-foreground mt-1 text-sm">{plan.description}</p>
              )}
              <div className="mt-4">
                {isFree ? (
                  <span className="text-3xl font-bold">$0</span>
                ) : (
                  <>
                    <span className="text-3xl font-bold">{formatARS(perMonth)}</span>
                    <span className="text-muted-foreground text-sm">/mes</span>
                  </>
                )}
              </div>
              {yearly && !isFree && discount > 0 && (
                <p className="text-primary mt-1 text-xs font-medium">
                  {formatARS(price)}/año — {discount}% de descuento
                </p>
              )}
              {plan.maxInstallments && plan.maxInstallments > 1 && !isFree && (
                <p className="text-muted-foreground mt-1 text-xs">
                  Hasta {plan.maxInstallments} cuotas disponibles
                </p>
              )}
              <ul className="mt-6 flex-1 space-y-3">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="text-primary h-4 w-4" />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* CTA button */}
              {user ? (
                <button
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={pending || authLoading}
                  className={`mt-8 inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium disabled:opacity-50 ${
                    isMiddle
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "hover:bg-accent border"
                  }`}
                >
                  {pending ? "Procesando..." : t("selectPlan")}
                </button>
              ) : (
                <a
                  href={`/registro?plan=${plan.id}&yearly=${yearly ? "1" : "0"}`}
                  className={`mt-8 inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium ${
                    isMiddle
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "hover:bg-accent border"
                  }`}
                >
                  {t("selectPlan")}
                </a>
              )}
            </div>
          );
        })}
      </div>

      {plans.length === 0 && (
        <p className="text-muted-foreground py-12 text-center">No hay planes disponibles.</p>
      )}
    </div>
  );
}
