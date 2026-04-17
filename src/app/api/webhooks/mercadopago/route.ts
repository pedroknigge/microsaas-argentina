import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { verifyWebhookSignature, getPaymentDetails } from "@/lib/mercadopago/webhook";
import { db } from "@/db";
import { subscriptions, profiles, plans as plansTable, webhookEvents } from "@/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";
import { ensureKernelBootstrapped } from "@/domain/bootstrap";
import { runPaymentActivationSaga } from "@/domain/sagas/subscription-lifecycle";

ensureKernelBootstrapped();

const IVA_RATE = 0.21;

export async function POST(request: Request) {
  const correlationId = randomUUID();
  const log = logger;

  try {
    const body = await request.json();
    const xSignature = request.headers.get("x-signature") || "";
    const xRequestId = request.headers.get("x-request-id") || "";
    const dataId = body.data?.id?.toString() || "";

    if (
      process.env.MERCADOPAGO_WEBHOOK_SECRET &&
      !verifyWebhookSignature(xSignature, xRequestId, dataId)
    ) {
      log.warn("Webhook: invalid signature", { dataId, xRequestId, correlationId });
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const { type } = body;
    log.info("Webhook received", { type, dataId, correlationId });

    if (!dataId || !type) {
      return NextResponse.json({ received: true });
    }

    const providerEventId = `${type}:${dataId}`;

    // Idempotency: record event (unique constraint on provider_event_id)
    let eventRowId: string | undefined;
    try {
      const [inserted] = await db
        .insert(webhookEvents)
        .values({
          provider: "mercadopago",
          eventType: type,
          providerEventId,
          correlationId,
          payload: body,
          status: "processing",
          attempts: "1",
        })
        .returning({ id: webhookEvents.id });
      eventRowId = inserted?.id;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes("unique") || message.includes("duplicate")) {
        log.info("Webhook duplicate ignored", { providerEventId, correlationId });
        return NextResponse.json({ received: true, duplicate: true });
      }
      throw err;
    }

    try {
      if (type === "payment") {
        await handlePayment(dataId, correlationId);
      } else if (type === "subscription_preapproval") {
        await handlePreapproval(dataId, correlationId);
      } else {
        log.info("Webhook type ignored", { type, correlationId });
      }

      if (eventRowId) {
        await db
          .update(webhookEvents)
          .set({ status: "processed", processedAt: new Date() })
          .where(eq(webhookEvents.id, eventRowId));
      }

      return NextResponse.json({ received: true, correlationId });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log.error("Webhook processing failed", { message, correlationId });
      if (eventRowId) {
        await db
          .update(webhookEvents)
          .set({ status: "failed", lastError: message })
          .where(eq(webhookEvents.id, eventRowId));
      }
      return NextResponse.json({ error: "processing_failed", correlationId }, { status: 500 });
    }
  } catch (error) {
    logger.error("Webhook error", { error: String(error), correlationId });
    return NextResponse.json({ error: "Internal error", correlationId }, { status: 500 });
  }
}

async function handlePayment(dataId: string, correlationId: string) {
  const paymentDetails = await getPaymentDetails(dataId);
  if (!paymentDetails) {
    logger.warn("Payment details not found", { dataId, correlationId });
    return;
  }

  const metadata = paymentDetails.metadata || {};
  const userId = metadata.user_id;
  if (!userId) return;

  const amountCentavos = Math.round((paymentDetails.transaction_amount || 0) * 100);
  const netAmount = Math.round(amountCentavos / (1 + IVA_RATE));
  const ivaAmount = amountCentavos - netAmount;

  const result = await runPaymentActivationSaga(
    {
      userId,
      planId: metadata.plan_id || "",
      mpPaymentId: dataId,
      amount: amountCentavos,
      netAmount,
      ivaAmount,
      installments: paymentDetails.installments || 1,
      status: paymentDetails.status as
        | "pending"
        | "approved"
        | "rejected"
        | "refunded"
        | "in_process",
      paymentMethodId: paymentDetails.payment_method_id || null,
      rawData: paymentDetails,
      payerEmail: paymentDetails.payer?.email,
    },
    correlationId
  );

  if (!result.ok) {
    throw new Error(`Saga failed: ${result.error}`);
  }
}

async function handlePreapproval(preapprovalId: string, correlationId: string) {
  const { getSubscription: getMpSub } = await import("@/lib/mercadopago/subscriptions");
  const mpSub = await getMpSub(preapprovalId);
  if (!mpSub) return;

  const statusMap: Record<string, "active" | "paused" | "cancelled" | "pending"> = {
    authorized: "active",
    paused: "paused",
    cancelled: "cancelled",
    pending: "pending",
  };
  const newStatus = statusMap[mpSub.status as string];
  if (!newStatus) return;

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.mpPreapprovalId, preapprovalId))
    .limit(1);
  if (!sub || sub.status === newStatus) return;

  await db
    .update(subscriptions)
    .set({
      status: newStatus,
      ...(newStatus === "cancelled" ? { cancelledAt: new Date() } : {}),
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.id, sub.id));

  logger.info("Subscription synced from preapproval", {
    subscriptionId: sub.id,
    newStatus,
    correlationId,
  });

  if (newStatus === "cancelled") {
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
      const { createAdminClient } = await import("@/lib/supabase/admin");
      const { data: authUser } = await createAdminClient().auth.admin.getUserById(sub.userId);
      if (authUser?.user?.email && plan) {
        await sendSubscriptionCancelled({
          to: authUser.user.email,
          fullName: profile?.fullName || undefined,
          planName: plan.name,
          locale: (profile?.locale as "es" | "en") || "es",
        });
      }
    } catch (err) {
      logger.error("Cancel email failed", {
        error: String(err),
        correlationId,
      });
    }
  }
}
