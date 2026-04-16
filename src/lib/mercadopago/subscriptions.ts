import { PreApproval } from "mercadopago";
import { mpConfig } from "./client";
import { getBaseUrl } from "@/lib/utils";
import type { Plan } from "@/types";

const preApproval = new PreApproval(mpConfig);

export interface CreateSubscriptionOptions {
  plan: Plan;
  userEmail: string;
  userId: string;
}

export async function createSubscription({ plan, userEmail, userId }: CreateSubscriptionOptions) {
  const baseUrl = getBaseUrl();

  const result = await preApproval.create({
    body: {
      payer_email: userEmail,
      back_url: `${baseUrl}/facturacion`,
      reason: `${plan.name} — MiSaaS`,
      auto_recurring: {
        frequency: 1,
        frequency_type: plan.interval === "year" ? "months" : "months",
        transaction_amount: plan.priceArs / 100,
        currency_id: "ARS",
      },
      external_reference: JSON.stringify({
        user_id: userId,
        plan_id: plan.id,
      }),
    },
  });

  return result;
}

export async function getSubscription(preapprovalId: string) {
  return preApproval.get({ id: preapprovalId });
}

export async function cancelSubscription(preapprovalId: string) {
  return preApproval.update({
    id: preapprovalId,
    body: {
      status: "cancelled",
    },
  });
}

export async function pauseSubscription(preapprovalId: string) {
  return preApproval.update({
    id: preapprovalId,
    body: {
      status: "paused",
    },
  });
}

export async function resumeSubscription(preapprovalId: string) {
  return preApproval.update({
    id: preapprovalId,
    body: {
      status: "authorized",
    },
  });
}
