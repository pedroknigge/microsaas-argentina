"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { createPlan, updatePlan, togglePlanActive } from "@/actions/admin";
import { formatARS } from "@/lib/utils";
import type { Plan } from "@/types";

function yearlyPrice(monthlyPriceCentavos: number, discountPercent: number) {
  return Math.round(monthlyPriceCentavos * 12 * (1 - discountPercent / 100));
}

export function PlansManager({ plans }: { plans: Plan[] }) {
  const t = useTranslations("admin.plans");
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  async function handleToggle(planId: string) {
    const result = await togglePlanActive(planId);
    if (result.success) router.refresh();
  }

  async function handleSubmit(formData: FormData, isNew: boolean) {
    const action = isNew ? createPlan : updatePlan;
    const result = await action(formData);
    if (result.success) {
      setEditing(null);
      setCreating(false);
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      <button
        onClick={() => setCreating(true)}
        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium"
      >
        {t("create")}
      </button>

      {creating && (
        <PlanForm onSubmit={(fd) => handleSubmit(fd, true)} onCancel={() => setCreating(false)} />
      )}

      <div className="space-y-3">
        {plans.map((plan) => (
          <div key={plan.id} className="rounded-lg border p-4">
            {editing === plan.id ? (
              <PlanForm
                plan={plan}
                onSubmit={(fd) => handleSubmit(fd, false)}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{plan.name}</span>
                    <span className="text-muted-foreground text-xs">({plan.id})</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        plan.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {plan.isActive ? t("active") : t("inactive")}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    Mensual: {formatARS(plan.priceArs)}
                    {plan.yearlyDiscountPercent > 0 && (
                      <>
                        {" "}
                        — Anual: {formatARS(
                          yearlyPrice(plan.priceArs, plan.yearlyDiscountPercent)
                        )}{" "}
                        ({plan.yearlyDiscountPercent}% dto.)
                      </>
                    )}{" "}
                    — hasta {plan.maxInstallments} cuotas
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(plan.id)}
                    className="text-muted-foreground hover:text-foreground text-xs"
                  >
                    {t("edit")}
                  </button>
                  <button
                    onClick={() => handleToggle(plan.id)}
                    className="text-muted-foreground hover:text-foreground text-xs"
                  >
                    {t("toggleActive")}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {plans.length === 0 && (
          <p className="text-muted-foreground py-8 text-center text-sm">{t("noPlans")}</p>
        )}
      </div>
    </div>
  );
}

function PlanForm({
  plan,
  onSubmit,
  onCancel,
}: {
  plan?: Plan;
  onSubmit: (fd: FormData) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("admin.plans");

  return (
    <form action={onSubmit} className="bg-muted/30 grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium">{t("id")}</label>
        <input
          name="id"
          defaultValue={plan?.id}
          readOnly={!!plan}
          required
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium">{t("name")}</label>
        <input
          name="name"
          defaultValue={plan?.name}
          required
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1 sm:col-span-2">
        <label className="text-xs font-medium">{t("description")}</label>
        <input
          name="description"
          defaultValue={plan?.description || ""}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium">{t("price")}</label>
        <input
          name="priceArs"
          type="number"
          defaultValue={plan?.priceArs || 0}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium">{t("yearlyDiscount")}</label>
        <input
          name="yearlyDiscountPercent"
          type="number"
          min="0"
          max="100"
          defaultValue={plan?.yearlyDiscountPercent || 0}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium">{t("installments")}</label>
        <input
          name="maxInstallments"
          type="number"
          defaultValue={plan?.maxInstallments || 1}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium">{t("sortOrder")}</label>
        <input
          name="sortOrder"
          type="number"
          defaultValue={plan?.sortOrder || 0}
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1 sm:col-span-2">
        <label className="text-xs font-medium">{t("features")}</label>
        <textarea
          name="features"
          rows={3}
          defaultValue={Array.isArray(plan?.features) ? (plan.features as string[]).join("\n") : ""}
          className="rounded-md border bg-transparent px-3 py-2 text-sm"
        />
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <button
          type="submit"
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium"
        >
          {t("save")}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="hover:bg-accent inline-flex h-9 items-center rounded-md border px-4 text-sm font-medium"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
