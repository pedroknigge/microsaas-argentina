"use server";

import { createClient } from "@/lib/supabase/server";
import { db } from "@/db";
import { plans as plansTable, subscriptions, payments, profiles } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { createCheckoutPreference } from "@/lib/mercadopago/preferences";
import {
  cancelSubscription as cancelMpSubscription,
  pauseSubscription as pauseMpSubscription,
  resumeSubscription as resumeMpSubscription,
} from "@/lib/mercadopago/subscriptions";
import { logger } from "@/lib/logger";
import { sendSubscriptionCancelled } from "@/lib/resend/send";
import { eventBus } from "@/domain/event-bus";
import { DomainEvents } from "@/domain/events/types";
import { ensureKernelBootstrapped } from "@/domain/bootstrap";
import type { ActionResult } from "@/types";

// Ensure domain kernel is initialized
ensureKernelBootstrapped();

// ── Helper: get authenticated user ─────────────────────
async function requireAuth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Select or change plan. Handles free and paid flows.
 */
export async function selectPlan(
  planId: string,
  yearly: boolean
): Promise<ActionResult<{ redirectUrl: string }>> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  // Read plan from DB
  const [plan] = await db.select().from(plansTable).where(eq(plansTable.id, planId)).limit(1);

  if (!plan || !plan.isActive) {
    return { success: false, error: "Plan no encontrado" };
  }

  // Check existing subscription
  const [existingSub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (existingSub?.status === "active" && existingSub.planId === planId) {
    return { success: false, error: "Ya estás en este plan" };
  }

  // If changing from a paid plan, cancel old MP subscription
  if (existingSub?.mpPreapprovalId && existingSub.status === "active") {
    try {
      await cancelMpSubscription(existingSub.mpPreapprovalId);
      logger.info("Cancelled old MP subscription for plan change", {
        userId: user.id,
        oldPreapprovalId: existingSub.mpPreapprovalId,
      });
    } catch (err) {
      logger.warn("Failed to cancel old MP subscription", { error: String(err) });
    }
  }

  // Free plan → assign directly
  if (plan.priceArs === 0) {
    if (existingSub) {
      await db
        .update(subscriptions)
        .set({ planId, status: "active", mpPreapprovalId: null, updatedAt: new Date() })
        .where(eq(subscriptions.id, existingSub.id));
    } else {
      await db.insert(subscriptions).values({
        userId: user.id,
        planId,
        status: "active",
      });
    }
    logger.info("Free plan selected", { userId: user.id, planId });
    eventBus.emit(DomainEvents.SUBSCRIPTION_ACTIVATED, { userId: user.id, planId });
    return { success: true, data: { redirectUrl: "/inicio" } };
  }

  // Paid plan → MercadoPago checkout
  const discount = plan.yearlyDiscountPercent ?? 0;
  const finalPrice =
    yearly && discount > 0 ? Math.round(plan.priceArs * 12 * (1 - discount / 100)) : plan.priceArs;

  const periodLabel = yearly ? "anual" : "mensual";

  const preference = await createCheckoutPreference({
    plan: {
      ...plan,
      priceArs: finalPrice,
      description: `${plan.name} (${periodLabel})`,
    },
    userEmail: user.email!,
    userId: user.id,
    installments: plan.maxInstallments ?? undefined,
  });

  // Create or update pending subscription
  if (existingSub) {
    await db
      .update(subscriptions)
      .set({ planId, status: "pending", updatedAt: new Date() })
      .where(eq(subscriptions.id, existingSub.id));
  } else {
    await db.insert(subscriptions).values({
      userId: user.id,
      planId,
      status: "pending",
    });
  }

  logger.info("Paid plan checkout created", { userId: user.id, planId, yearly });
  eventBus.emit(DomainEvents.SUBSCRIPTION_CREATED, { userId: user.id, planId, yearly });
  return {
    success: true,
    data: { redirectUrl: preference.init_point! },
  };
}

/**
 * Cancel the user's current subscription.
 */
export async function cancelUserSubscription(): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (!subscription || subscription.status !== "active") {
    return { success: false, error: "No se encontró suscripción activa" };
  }

  if (subscription.mpPreapprovalId) {
    await cancelMpSubscription(subscription.mpPreapprovalId);
  }

  await db
    .update(subscriptions)
    .set({
      status: "cancelled",
      cancelledAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.id, subscription.id));

  logger.info("Subscription cancelled", { userId: user.id, planId: subscription.planId });
  eventBus.emit(DomainEvents.SUBSCRIPTION_CANCELLED, {
    userId: user.id,
    planId: subscription.planId,
  });

  // Send cancellation email
  try {
    const [profile] = await db
      .select({ fullName: profiles.fullName, locale: profiles.locale })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const [plan] = await db
      .select({ name: plansTable.name })
      .from(plansTable)
      .where(eq(plansTable.id, subscription.planId))
      .limit(1);

    if (plan) {
      await sendSubscriptionCancelled({
        to: user.email!,
        fullName: profile?.fullName || undefined,
        planName: plan.name,
        locale: (profile?.locale as "es" | "en") || "es",
      });
    }
  } catch (err) {
    logger.error("Failed to send cancellation email", { error: String(err) });
  }

  return { success: true, data: undefined };
}

/**
 * Pause the user's subscription.
 */
export async function pauseSubscription(): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (!subscription || subscription.status !== "active") {
    return { success: false, error: "No se encontró suscripción activa" };
  }

  // Pause in MercadoPago
  if (subscription.mpPreapprovalId) {
    try {
      await pauseMpSubscription(subscription.mpPreapprovalId);
    } catch (err) {
      logger.error("Failed to pause MP subscription", { error: String(err) });
      return { success: false, error: "Error al pausar en MercadoPago" };
    }
  }

  await db
    .update(subscriptions)
    .set({ status: "paused", updatedAt: new Date() })
    .where(eq(subscriptions.id, subscription.id));

  logger.info("Subscription paused", { userId: user.id });
  eventBus.emit(DomainEvents.SUBSCRIPTION_PAUSED, { userId: user.id });
  return { success: true, data: undefined };
}

/**
 * Resume a paused subscription.
 */
export async function resumeSubscription(): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (!subscription || subscription.status !== "paused") {
    return { success: false, error: "No se encontró suscripción pausada" };
  }

  // Resume in MercadoPago
  if (subscription.mpPreapprovalId) {
    try {
      await resumeMpSubscription(subscription.mpPreapprovalId);
    } catch (err) {
      logger.error("Failed to resume MP subscription", { error: String(err) });
      return { success: false, error: "Error al reanudar en MercadoPago" };
    }
  }

  await db
    .update(subscriptions)
    .set({ status: "active", updatedAt: new Date() })
    .where(eq(subscriptions.id, subscription.id));

  logger.info("Subscription resumed", { userId: user.id });
  eventBus.emit(DomainEvents.SUBSCRIPTION_ACTIVATED, { userId: user.id });
  return { success: true, data: undefined };
}

/**
 * Get the current user's subscription + plan info.
 */
export async function getUserSubscription(): Promise<
  ActionResult<{
    subscription: typeof subscriptions.$inferSelect | null;
    plan: typeof plansTable.$inferSelect | null;
  }>
> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const rows = await db
    .select({
      subscription: subscriptions,
      plan: plansTable,
    })
    .from(subscriptions)
    .leftJoin(plansTable, eq(subscriptions.planId, plansTable.id))
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (rows.length === 0) {
    return { success: true, data: { subscription: null, plan: null } };
  }

  return {
    success: true,
    data: { subscription: rows[0].subscription, plan: rows[0].plan },
  };
}

/**
 * Get the user's payment history.
 */
export async function getPaymentHistory(): Promise<
  ActionResult<Array<typeof payments.$inferSelect>>
> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const rows = await db
    .select()
    .from(payments)
    .where(eq(payments.userId, user.id))
    .orderBy(desc(payments.createdAt))
    .limit(50);

  return { success: true, data: rows };
}
