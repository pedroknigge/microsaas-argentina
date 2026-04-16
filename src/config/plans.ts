export type PlanId = "free" | "pro" | "enterprise";

export interface Plan {
  id: PlanId;
  priceArs: number; // centavos (ej: 999900 = $9.999)
  interval: "month" | "year";
  yearlyDiscountPercent: number;
  maxInstallments: number;
  sortOrder: number;
}

export const plans: Plan[] = [
  {
    id: "free",
    priceArs: 0,
    interval: "month",
    yearlyDiscountPercent: 0,
    maxInstallments: 1,
    sortOrder: 0,
  },
  {
    id: "pro",
    priceArs: 999900,
    interval: "month",
    yearlyDiscountPercent: 20,
    maxInstallments: 6,
    sortOrder: 1,
  },
  {
    id: "enterprise",
    priceArs: 2999900,
    interval: "month",
    yearlyDiscountPercent: 25,
    maxInstallments: 12,
    sortOrder: 2,
  },
];

export function getPlan(id: PlanId): Plan | undefined {
  return plans.find((p) => p.id === id);
}
