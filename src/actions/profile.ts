"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { db } from "@/db";
import { profiles, subscriptions, payments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";
import { eventBus } from "@/domain/event-bus";
import { DomainEvents } from "@/domain/events/types";
import { ensureKernelBootstrapped } from "@/domain/bootstrap";

ensureKernelBootstrapped();
import {
  updateProfileSchema,
  updatePreferencesSchema,
  updateTaxInfoSchema,
  parseFormData,
} from "@/lib/validation";
import { cancelSubscription as cancelMpSubscription } from "@/lib/mercadopago/subscriptions";
import type { ActionResult } from "@/types";

// ── Helper: get authenticated user ─────────────────────
async function requireAuth() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

// ── Update Profile ─────────────────────────────────────
export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const parsed = parseFormData(updateProfileSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { fullName, phone } = parsed.data;

  await db
    .update(profiles)
    .set({ fullName, phone, updatedAt: new Date() })
    .where(eq(profiles.id, user.id));

  logger.info("Profile updated", { userId: user.id });
  eventBus.emit(DomainEvents.USER_PROFILE_UPDATED, { userId: user.id, fullName, phone });
  return { success: true, data: undefined };
}

// ── Update Preferences ─────────────────────────────────
export async function updatePreferences(formData: FormData): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const parsed = parseFormData(updatePreferencesSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { locale, timezone } = parsed.data;

  await db
    .update(profiles)
    .set({ locale, timezone, updatedAt: new Date() })
    .where(eq(profiles.id, user.id));

  logger.info("Preferences updated", { userId: user.id, locale, timezone });
  return { success: true, data: undefined };
}

// ── Update Tax Info ────────────────────────────────────
export async function updateTaxInfo(formData: FormData): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const parsed = parseFormData(updateTaxInfoSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  await db
    .update(profiles)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(profiles.id, user.id));

  logger.info("Tax info updated", { userId: user.id });

  // Mark onboarding step as complete
  const [profile] = await db
    .select({ onboardingSteps: profiles.onboardingSteps })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  if (profile) {
    const steps = (profile.onboardingSteps as Record<string, boolean>) || {};
    if (!steps.tax_info) {
      steps.tax_info = true;
      await db
        .update(profiles)
        .set({ onboardingSteps: steps, updatedAt: new Date() })
        .where(eq(profiles.id, user.id));
    }
  }

  return { success: true, data: undefined };
}

// ── Upload Avatar ──────────────────────────────────────
export async function uploadAvatar(formData: FormData): Promise<ActionResult<{ url: string }>> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const file = formData.get("avatar") as File;
  if (!file || file.size === 0) return { success: false, error: "Archivo requerido" };

  // Validate file
  const maxSize = 2 * 1024 * 1024; // 2MB
  if (file.size > maxSize) return { success: false, error: "El archivo debe ser menor a 2MB" };

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    return { success: false, error: "Formato no soportado. Usá JPG, PNG o WebP." };
  }

  const ext = file.name.split(".").pop() || "jpg";
  const filePath = `${user.id}/avatar.${ext}`;

  const supabase = await createClient();
  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });

  if (uploadError) {
    logger.error("Avatar upload failed", { error: uploadError.message });
    return { success: false, error: uploadError.message };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(filePath);

  await db
    .update(profiles)
    .set({ avatarUrl: publicUrl, updatedAt: new Date() })
    .where(eq(profiles.id, user.id));

  logger.info("Avatar uploaded", { userId: user.id });
  return { success: true, data: { url: publicUrl } };
}

// ── Complete Onboarding Step ───────────────────────────
export async function completeOnboardingStep(step: string): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const [profile] = await db
    .select({ onboardingSteps: profiles.onboardingSteps })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  const current = (profile?.onboardingSteps as Record<string, boolean>) || {};
  current[step] = true;

  await db
    .update(profiles)
    .set({ onboardingSteps: current, updatedAt: new Date() })
    .where(eq(profiles.id, user.id));

  return { success: true, data: undefined };
}

// ── Delete Account ─────────────────────────────────────
export async function deleteAccount(): Promise<ActionResult> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  // Cancel any active MP subscription first
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.id))
    .limit(1);

  if (sub?.mpPreapprovalId && sub.status === "active") {
    try {
      await cancelMpSubscription(sub.mpPreapprovalId);
    } catch (err) {
      logger.warn("Failed to cancel MP subscription during account deletion", {
        userId: user.id,
        error: String(err),
      });
    }
  }

  // Delete all user data explicitly (no FK cascade from auth.users to profiles)
  try {
    // 1. Delete payments
    await db.delete(payments).where(eq(payments.userId, user.id));
    // 2. Delete subscriptions
    await db.delete(subscriptions).where(eq(subscriptions.userId, user.id));
    // 3. Delete profile
    await db.delete(profiles).where(eq(profiles.id, user.id));
    // 4. Delete avatar from storage
    const supabase = await createClient();
    await supabase.storage
      .from("avatars")
      .remove([`${user.id}/avatar.jpg`, `${user.id}/avatar.png`, `${user.id}/avatar.webp`]);
    // 5. Delete auth user
    const adminClient = createAdminClient();
    const { error } = await adminClient.auth.admin.deleteUser(user.id);
    if (error) {
      logger.error("Failed to delete auth user", { userId: user.id, error: error.message });
      // Data already deleted, log but don't fail
    }
  } catch (err) {
    logger.error("Account deletion failed", { userId: user.id, error: String(err) });
    return { success: false, error: "Error al eliminar la cuenta. Contacta soporte." };
  }

  logger.info("Account deleted", { userId: user.id });
  return { success: true, data: undefined };
}

// ── Get Profile ────────────────────────────────────────
export async function getProfile(): Promise<ActionResult<typeof profiles.$inferSelect | null>> {
  const user = await requireAuth();
  if (!user) return { success: false, error: "No autenticado" };

  const [profile] = await db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1);

  return { success: true, data: profile || null };
}
