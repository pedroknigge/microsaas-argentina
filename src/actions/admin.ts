"use server";

import { db } from "@/db";
import { profiles, plans, subscriptions, payments } from "@/db/schema";
import { eq, desc, sql, count } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";
import type { ActionResult } from "@/types";

// ── Stats ───────────────────────────────────────────

export interface AdminStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  recentPayments: number;
}

export async function getAdminStats(): Promise<ActionResult<AdminStats>> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const [userCount] = await db.select({ value: count() }).from(profiles);
  const [activeSubs] = await db
    .select({ value: count() })
    .from(subscriptions)
    .where(eq(subscriptions.status, "active"));
  const [revenue] = await db
    .select({ value: sql<number>`COALESCE(SUM(amount), 0)` })
    .from(payments)
    .where(eq(payments.status, "approved"));
  const [recentPays] = await db
    .select({ value: count() })
    .from(payments)
    .where(sql`${payments.createdAt} > NOW() - INTERVAL '30 days'`);

  return {
    success: true,
    data: {
      totalUsers: userCount.value,
      activeSubscriptions: activeSubs.value,
      totalRevenue: Number(revenue.value),
      recentPayments: recentPays.value,
    },
  };
}

// ── Users ───────────────────────────────────────────

export interface AdminUser {
  id: string;
  fullName: string | null;
  phone: string | null;
  role: string;
  locale: string;
  createdAt: Date;
  subscriptionStatus: string | null;
  planId: string | null;
}

export async function listUsers(): Promise<ActionResult<AdminUser[]>> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const rows = await db
    .select({
      id: profiles.id,
      fullName: profiles.fullName,
      phone: profiles.phone,
      role: profiles.role,
      locale: profiles.locale,
      createdAt: profiles.createdAt,
      subscriptionStatus: subscriptions.status,
      planId: subscriptions.planId,
    })
    .from(profiles)
    .leftJoin(subscriptions, eq(profiles.id, subscriptions.userId))
    .orderBy(desc(profiles.createdAt));

  return { success: true, data: rows };
}

export async function updateUserRole(
  userId: string,
  role: "user" | "admin"
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  if (userId === admin.userId) {
    return { success: false, error: "No podés cambiar tu propio rol" };
  }

  await db.update(profiles).set({ role, updatedAt: new Date() }).where(eq(profiles.id, userId));

  return { success: true, data: undefined };
}

// ── Plans ───────────────────────────────────────────

export async function listPlansAdmin(): Promise<ActionResult<(typeof plans.$inferSelect)[]>> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const rows = await db.select().from(plans).orderBy(plans.sortOrder);
  return { success: true, data: rows };
}

export async function createPlan(formData: FormData): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const priceArs = parseInt(formData.get("priceArs") as string) || 0;
  const interval = (formData.get("interval") as "month" | "year") || "month";
  const maxInstallments = parseInt(formData.get("maxInstallments") as string) || 1;
  const yearlyDiscountPercent = parseInt(formData.get("yearlyDiscountPercent") as string) || 0;
  const sortOrder = parseInt(formData.get("sortOrder") as string) || 0;
  const featuresRaw = formData.get("features") as string;
  const features = featuresRaw ? featuresRaw.split("\n").filter(Boolean) : [];

  if (!id || !name) {
    return { success: false, error: "ID y nombre son requeridos" };
  }

  await db.insert(plans).values({
    id,
    name,
    description,
    priceArs,
    currency: "ARS",
    interval,
    features,
    yearlyDiscountPercent,
    maxInstallments,
    isActive: true,
    sortOrder,
  });

  return { success: true, data: undefined };
}

export async function updatePlan(formData: FormData): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const priceArs = parseInt(formData.get("priceArs") as string) || 0;
  const yearlyDiscountPercent = parseInt(formData.get("yearlyDiscountPercent") as string) || 0;
  const maxInstallments = parseInt(formData.get("maxInstallments") as string) || 1;
  const sortOrder = parseInt(formData.get("sortOrder") as string) || 0;
  const featuresRaw = formData.get("features") as string;
  const features = featuresRaw ? featuresRaw.split("\n").filter(Boolean) : [];

  await db
    .update(plans)
    .set({
      name,
      description,
      priceArs,
      yearlyDiscountPercent,
      features,
      maxInstallments,
      sortOrder,
    })
    .where(eq(plans.id, id));

  return { success: true, data: undefined };
}

export async function togglePlanActive(planId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const [plan] = await db
    .select({ isActive: plans.isActive })
    .from(plans)
    .where(eq(plans.id, planId));

  if (!plan) return { success: false, error: "Plan no encontrado" };

  await db.update(plans).set({ isActive: !plan.isActive }).where(eq(plans.id, planId));

  return { success: true, data: undefined };
}

// ── Subscriptions ───────────────────────────────────

export interface AdminSubscription {
  id: string;
  userId: string;
  userName: string | null;
  planId: string;
  status: string;
  mpPreapprovalId: string | null;
  createdAt: Date;
}

export async function listSubscriptionsAdmin(): Promise<ActionResult<AdminSubscription[]>> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const rows = await db
    .select({
      id: subscriptions.id,
      userId: subscriptions.userId,
      userName: profiles.fullName,
      planId: subscriptions.planId,
      status: subscriptions.status,
      mpPreapprovalId: subscriptions.mpPreapprovalId,
      createdAt: subscriptions.createdAt,
    })
    .from(subscriptions)
    .leftJoin(profiles, eq(subscriptions.userId, profiles.id))
    .orderBy(desc(subscriptions.createdAt));

  return { success: true, data: rows };
}

// ── Payments ────────────────────────────────────────

export interface AdminPayment {
  id: string;
  userId: string;
  userName: string | null;
  amount: number;
  currency: string;
  status: string;
  installments: number | null;
  mpPaymentId: string | null;
  createdAt: Date;
}

export async function listPaymentsAdmin(): Promise<ActionResult<AdminPayment[]>> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const rows = await db
    .select({
      id: payments.id,
      userId: payments.userId,
      userName: profiles.fullName,
      amount: payments.amount,
      currency: payments.currency,
      status: payments.status,
      installments: payments.installments,
      mpPaymentId: payments.mpPaymentId,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .leftJoin(profiles, eq(payments.userId, profiles.id))
    .orderBy(desc(payments.createdAt));

  return { success: true, data: rows };
}

// ── Cleanup Orphaned Profiles ──────────────────────

export async function cleanupOrphanedProfiles(): Promise<ActionResult<{ removed: number }>> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const adminClient = createAdminClient();
  const allProfiles = await db.select({ id: profiles.id }).from(profiles);

  let removed = 0;
  for (const profile of allProfiles) {
    const { data } = await adminClient.auth.admin.getUserById(profile.id);
    if (!data.user) {
      // Orphaned profile — auth user doesn't exist
      await db.delete(payments).where(eq(payments.userId, profile.id));
      await db.delete(subscriptions).where(eq(subscriptions.userId, profile.id));
      await db.delete(profiles).where(eq(profiles.id, profile.id));
      removed++;
      logger.info("Removed orphaned profile", { profileId: profile.id });
    }
  }

  return { success: true, data: { removed } };
}

// ── Impersonation ──────────────────────────────────

export async function impersonateUser(userId: string): Promise<ActionResult<{ url: string }>> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  // Get the user's email
  const [profile] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  if (!profile) return { success: false, error: "Usuario no encontrado" };

  const adminClient = createAdminClient();
  const { data: authUser, error: authError } = await adminClient.auth.admin.getUserById(userId);

  if (authError || !authUser.user?.email) {
    return { success: false, error: "No se pudo obtener el email del usuario" };
  }

  const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
    type: "magiclink",
    email: authUser.user.email,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback?next=/inicio`,
    },
  });

  if (linkError) {
    logger.error("Impersonation failed", { userId, error: linkError.message });
    return { success: false, error: linkError.message };
  }

  logger.info("Admin impersonating user", { adminId: admin.userId, targetUserId: userId });

  // The generated link contains a hashed_token that can be used directly
  const url = linkData.properties?.action_link || `/inicio`;
  return { success: true, data: { url } };
}
