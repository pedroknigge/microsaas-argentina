import { db } from "@/db";
import { subscriptions, payments, profiles, plans as plansTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { eventBus } from "../event-bus";
import { DomainEvents } from "../events/types";
import { runSaga, type SagaStep } from "./orchestrator";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPaymentReceipt, sendPaymentFailed } from "@/lib/resend/send";
import { getBaseUrl } from "@/lib/utils";
import { formatARS } from "@/lib/utils";
import { logger } from "@/lib/logger";

export const SUBSCRIPTION_SAGA_STEPS = {
  RECORD_PAYMENT: "RecordPayment",
  ACTIVATE_SUBSCRIPTION: "ActivateSubscription",
  GENERATE_INVOICE: "GenerateInvoice",
  EMIT_EVENTS: "EmitEvents",
  SEND_RECEIPT: "SendReceipt",
} as const;

export interface PaymentActivationCtx {
  userId: string;
  planId: string;
  mpPaymentId: string;
  amount: number;
  netAmount: number;
  ivaAmount: number;
  installments: number;
  status: "pending" | "approved" | "rejected" | "refunded" | "in_process";
  paymentMethodId?: string | null;
  rawData: unknown;
  payerEmail?: string;
  recordedPaymentId?: string;
}

export function buildPaymentActivationSaga(): SagaStep<PaymentActivationCtx>[] {
  return [
    {
      name: SUBSCRIPTION_SAGA_STEPS.RECORD_PAYMENT,
      execute: async (ctx) => {
        const [row] = await db
          .insert(payments)
          .values({
            userId: ctx.userId,
            mpPaymentId: ctx.mpPaymentId,
            amount: ctx.amount,
            netAmount: ctx.netAmount,
            ivaAmount: ctx.ivaAmount,
            currency: "ARS",
            status: ctx.status,
            installments: ctx.installments,
            paymentMethodId: ctx.paymentMethodId ?? null,
            mpRawData: ctx.rawData as object,
          })
          .returning({ id: payments.id });
        ctx.recordedPaymentId = row?.id;
      },
      compensate: async (ctx) => {
        if (ctx.recordedPaymentId) {
          await db.delete(payments).where(eq(payments.id, ctx.recordedPaymentId));
        }
      },
    },
    {
      name: SUBSCRIPTION_SAGA_STEPS.ACTIVATE_SUBSCRIPTION,
      execute: async (ctx) => {
        if (ctx.status !== "approved") return;
        await db
          .update(subscriptions)
          .set({
            status: "active",
            currentPeriodStart: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.userId, ctx.userId));
      },
      compensate: async (ctx) => {
        if (ctx.status !== "approved") return;
        await db
          .update(subscriptions)
          .set({ status: "pending", updatedAt: new Date() })
          .where(eq(subscriptions.userId, ctx.userId));
      },
    },
    {
      name: SUBSCRIPTION_SAGA_STEPS.GENERATE_INVOICE,
      execute: async (ctx) => {
        if (ctx.status !== "approved" || !ctx.recordedPaymentId) return;
        try {
          const { generateInvoiceForPayment } = await import("@/lib/invoices/generate");
          await generateInvoiceForPayment(ctx.recordedPaymentId);
        } catch (err) {
          // Invoice generation is best-effort — don't fail the saga if Storage/PDF fails.
          // Admin can retry from the DLQ.
          logger.error("Invoice generation failed (non-fatal)", {
            paymentId: ctx.recordedPaymentId,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      },
    },
    {
      name: SUBSCRIPTION_SAGA_STEPS.EMIT_EVENTS,
      execute: async (ctx) => {
        if (ctx.status !== "approved") return;
        eventBus.emit(DomainEvents.PAYMENT_APPROVED, {
          userId: ctx.userId,
          planId: ctx.planId,
          amount: ctx.amount,
        });
        eventBus.emit(DomainEvents.SUBSCRIPTION_ACTIVATED, {
          userId: ctx.userId,
          planId: ctx.planId,
        });
      },
    },
    {
      name: SUBSCRIPTION_SAGA_STEPS.SEND_RECEIPT,
      execute: async (ctx) => {
        if (ctx.status !== "approved" && ctx.status !== "rejected") return;

        const [profile] = await db
          .select({ fullName: profiles.fullName, locale: profiles.locale })
          .from(profiles)
          .where(eq(profiles.id, ctx.userId))
          .limit(1);

        const [plan] = await db
          .select({ name: plansTable.name })
          .from(plansTable)
          .where(eq(plansTable.id, ctx.planId))
          .limit(1);

        let email = ctx.payerEmail;
        if (!email) {
          const adminClient = createAdminClient();
          const { data } = await adminClient.auth.admin.getUserById(ctx.userId);
          email = data?.user?.email ?? undefined;
        }

        if (!email || !plan) {
          logger.warn("Email skipped: missing email or plan", {
            userId: ctx.userId,
            planId: ctx.planId,
          });
          return;
        }

        const locale = (profile?.locale as "es" | "en") || "es";

        if (ctx.status === "approved") {
          await sendPaymentReceipt({
            to: email,
            fullName: profile?.fullName || undefined,
            amount: formatARS(ctx.amount),
            planName: plan.name,
            date: new Date().toLocaleDateString("es-AR"),
            locale,
          });
        } else {
          await sendPaymentFailed({
            to: email,
            fullName: profile?.fullName || undefined,
            planName: plan.name,
            reason: (ctx.rawData as { status_detail?: string })?.status_detail,
            retryUrl: `${getBaseUrl()}/facturacion`,
            locale,
          });
        }
      },
    },
  ];
}

export async function runPaymentActivationSaga(ctx: PaymentActivationCtx, correlationId: string) {
  return runSaga("PaymentActivation", ctx, buildPaymentActivationSaga(), correlationId);
}
