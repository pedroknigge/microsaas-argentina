import { NextResponse } from "next/server";
import { verifyWebhookSignature, getPaymentDetails } from "@/lib/mercadopago/webhook";
import { db } from "@/db";
import { payments, subscriptions, profiles, plans as plansTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";
import { sendPaymentReceipt } from "@/lib/resend/send";
import { formatARS } from "@/lib/utils";
import { eventBus } from "@/domain/event-bus";
import { DomainEvents } from "@/domain/events/types";
import { ensureKernelBootstrapped } from "@/domain/bootstrap";

ensureKernelBootstrapped();

const IVA_RATE = 0.21; // 21% IVA Argentina

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const xSignature = request.headers.get("x-signature") || "";
    const xRequestId = request.headers.get("x-request-id") || "";

    // Verify webhook signature
    const dataId = body.data?.id?.toString() || "";
    if (
      process.env.MERCADOPAGO_WEBHOOK_SECRET &&
      !verifyWebhookSignature(xSignature, xRequestId, dataId)
    ) {
      logger.warn("Webhook: invalid signature", { dataId, xRequestId });
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const { type, data } = body;
    logger.info("Webhook received", { type, dataId: data?.id });

    if (type === "payment") {
      const paymentDetails = await getPaymentDetails(data.id);

      if (!paymentDetails) {
        logger.warn("Webhook: payment details not found", { paymentId: data.id });
        return NextResponse.json({ received: true });
      }

      const metadata = paymentDetails.metadata || {};
      const userId = metadata.user_id;

      if (userId) {
        const amountCentavos = Math.round((paymentDetails.transaction_amount || 0) * 100);
        const netAmount = Math.round(amountCentavos / (1 + IVA_RATE));
        const ivaAmount = amountCentavos - netAmount;

        // Idempotency: check if payment already exists
        try {
          await db.insert(payments).values({
            userId,
            mpPaymentId: data.id.toString(),
            amount: amountCentavos,
            netAmount,
            ivaAmount,
            currency: "ARS",
            status: paymentDetails.status as
              | "pending"
              | "approved"
              | "rejected"
              | "refunded"
              | "in_process",
            installments: paymentDetails.installments || 1,
            paymentMethodId: paymentDetails.payment_method_id || null,
            mpRawData: paymentDetails,
          });
          logger.info("Payment recorded", {
            mpPaymentId: data.id,
            status: paymentDetails.status,
            amount: amountCentavos,
          });
        } catch (err: unknown) {
          // Idempotency: unique constraint on mpPaymentId
          const message = err instanceof Error ? err.message : String(err);
          if (message.includes("unique") || message.includes("duplicate")) {
            logger.info("Webhook: duplicate payment ignored", { mpPaymentId: data.id });
            return NextResponse.json({ received: true });
          }
          throw err;
        }

        // If approved, activate the subscription and send receipt
        if (paymentDetails.status === "approved" && metadata.plan_id) {
          await db
            .update(subscriptions)
            .set({
              status: "active",
              currentPeriodStart: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(subscriptions.userId, userId));

          logger.info("Subscription activated via webhook", { userId, planId: metadata.plan_id });
          eventBus.emit(DomainEvents.PAYMENT_APPROVED, {
            userId,
            planId: metadata.plan_id,
            amount: amountCentavos,
          });
          eventBus.emit(DomainEvents.SUBSCRIPTION_ACTIVATED, { userId, planId: metadata.plan_id });

          // Send payment receipt email
          try {
            const [profile] = await db
              .select({ fullName: profiles.fullName, locale: profiles.locale, email: profiles.id })
              .from(profiles)
              .where(eq(profiles.id, userId))
              .limit(1);

            const [plan] = await db
              .select({ name: plansTable.name })
              .from(plansTable)
              .where(eq(plansTable.id, metadata.plan_id))
              .limit(1);

            // Get email from Supabase auth user metadata in payment
            const payerEmail = paymentDetails.payer?.email;
            if (payerEmail && plan) {
              await sendPaymentReceipt({
                to: payerEmail,
                fullName: profile?.fullName || undefined,
                amount: formatARS(amountCentavos),
                planName: plan.name,
                date: new Date().toLocaleDateString("es-AR"),
                locale: (profile?.locale as "es" | "en") || "es",
              });
            }
          } catch (emailErr) {
            logger.error("Failed to send receipt email from webhook", { error: String(emailErr) });
          }
        }
      }
    }

    // Handle preapproval events (recurring subscriptions)
    if (type === "subscription_preapproval") {
      const preapprovalId = data?.id?.toString();
      logger.info("Preapproval event received", { preapprovalId });

      if (preapprovalId) {
        try {
          const { getSubscription: getMpSub } = await import("@/lib/mercadopago/subscriptions");
          const mpSub = await getMpSub(preapprovalId);

          if (mpSub) {
            // Map MP status to local status
            const statusMap: Record<string, string> = {
              authorized: "active",
              paused: "paused",
              cancelled: "cancelled",
              pending: "pending",
            };
            const newStatus = statusMap[mpSub.status as string] || null;

            if (newStatus) {
              // Find subscription by preapproval ID
              const [sub] = await db
                .select()
                .from(subscriptions)
                .where(eq(subscriptions.mpPreapprovalId, preapprovalId))
                .limit(1);

              if (sub && sub.status !== newStatus) {
                await db
                  .update(subscriptions)
                  .set({
                    status: newStatus as "active" | "paused" | "cancelled" | "pending" | "expired",
                    ...(newStatus === "cancelled" ? { cancelledAt: new Date() } : {}),
                    updatedAt: new Date(),
                  })
                  .where(eq(subscriptions.id, sub.id));

                logger.info("Subscription status synced from preapproval", {
                  subscriptionId: sub.id,
                  oldStatus: sub.status,
                  newStatus,
                  preapprovalId,
                });

                // Send cancellation email if cancelled
                if (newStatus === "cancelled" && sub.userId) {
                  try {
                    const { sendSubscriptionCancelled } = await import("@/lib/resend/send");
                    const [profile] = await db
                      .select({ fullName: profiles.fullName, locale: profiles.locale })
                      .from(profiles)
                      .where(eq(profiles.id, sub.userId))
                      .limit(1);

                    const [plan] = await db
                      .select({ name: plansTable.name })
                      .from(plansTable)
                      .where(eq(plansTable.id, sub.planId))
                      .limit(1);

                    // Get user email from auth
                    const { createAdminClient } = await import("@/lib/supabase/admin");
                    const adminClient = createAdminClient();
                    const { data: authUser } = await adminClient.auth.admin.getUserById(sub.userId);

                    if (authUser?.user?.email && plan) {
                      await sendSubscriptionCancelled({
                        to: authUser.user.email,
                        fullName: profile?.fullName || undefined,
                        planName: plan.name,
                        locale: (profile?.locale as "es" | "en") || "es",
                      });
                    }
                  } catch (emailErr) {
                    logger.error("Failed to send cancellation email from webhook", {
                      error: String(emailErr),
                    });
                  }
                }
              }
            }
          }
        } catch (err) {
          logger.error("Failed to process preapproval event", {
            preapprovalId,
            error: String(err),
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error("Webhook error", { error: String(error) });
    // Return 500 so MercadoPago retries
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
