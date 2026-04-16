import type { PlanId } from "@/config/plans";
import { getPlan } from "@/config/plans";

export interface SubscriptionRequest {
  userId: string;
  planId: PlanId;
  currentPlanId?: PlanId;
}

export function validateSubscriptionCreation(request: SubscriptionRequest): {
  valid: boolean;
  reason?: string;
} {
  const plan = getPlan(request.planId);
  if (!plan) {
    return { valid: false, reason: "Plan no encontrado" };
  }

  if (request.planId === "free" && request.currentPlanId === "free") {
    return { valid: false, reason: "Ya estás en el plan gratuito" };
  }

  return { valid: true };
}

export function validatePlanChange(
  fromPlanId: PlanId,
  toPlanId: PlanId
): { valid: boolean; reason?: string } {
  if (fromPlanId === toPlanId) {
    return { valid: false, reason: "Ya estás en este plan" };
  }

  const toPlan = getPlan(toPlanId);
  if (!toPlan) {
    return { valid: false, reason: "Plan destino no encontrado" };
  }

  return { valid: true };
}
