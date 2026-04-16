import { Preference } from "mercadopago";
import { mpConfig } from "./client";
import { getBaseUrl } from "@/lib/utils";
import type { Plan } from "@/types";

const preference = new Preference(mpConfig);

export interface CreateCheckoutOptions {
  plan: Plan;
  userEmail: string;
  userId: string;
  installments?: number;
}

export async function createCheckoutPreference({
  plan,
  userEmail,
  userId,
  installments,
}: CreateCheckoutOptions) {
  const baseUrl = getBaseUrl();

  const result = await preference.create({
    body: {
      items: [
        {
          id: plan.id,
          title: plan.name,
          description: plan.description || "",
          quantity: 1,
          unit_price: plan.priceArs / 100, // MP expects pesos, not centavos
          currency_id: "ARS",
        },
      ],
      payer: {
        email: userEmail,
      },
      payment_methods: {
        installments: installments || plan.maxInstallments || 1,
      },
      ...(baseUrl.includes("localhost")
        ? {}
        : {
            back_urls: {
              success: `${baseUrl}/inicio?payment=success`,
              failure: `${baseUrl}/facturacion?payment=failure`,
              pending: `${baseUrl}/facturacion?payment=pending`,
            },
            auto_return: "approved" as const,
            notification_url: `${baseUrl}/api/webhooks/mercadopago`,
          }),
      metadata: {
        user_id: userId,
        plan_id: plan.id,
      },
      statement_descriptor: "MISAAS",
    },
  });

  return result;
}
