"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBaseUrl } from "@/lib/utils";
import { logger } from "@/lib/logger";
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updatePasswordSchema,
  magicLinkSchema,
  parseFormData,
} from "@/lib/validation";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { ActionResult } from "@/types";

// ── Email + Password Login ─────────────────────────────
export async function login(formData: FormData): Promise<ActionResult & { redirectTo?: string }> {
  const parsed = parseFormData(loginSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { email, password, redirectTo } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    logger.warn("Login failed", { email, error: error.message });
    return { success: false, error: error.message };
  }

  logger.info("User logged in", { email });
  return { success: true, data: undefined, redirectTo: redirectTo || "/inicio" };
}

// ── Register ───────────────────────────────────────────
export async function register(
  formData: FormData
): Promise<ActionResult & { redirectTo?: string }> {
  const parsed = parseFormData(registerSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { fullName, email, password, plan, yearly } = parsed.data;

  const supabase = await createClient();
  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${getBaseUrl()}/api/auth/callback`,
    },
  });

  if (error) {
    logger.warn("Registration failed", { email, error: error.message });
    return { success: false, error: error.message };
  }

  const userId = data.user?.id;
  logger.info("User registered", { email, userId });

  // If email confirmation is required and user is not confirmed yet
  if (data.user && !data.user.confirmed_at) {
    return { success: true, data: undefined, redirectTo: "/verify-email" };
  }

  // If user selected a plan during registration
  if (plan && userId) {
    if (plan === "free") {
      // Assign free plan directly — no need to go through pricing
      const [existing] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .limit(1);

      if (existing) {
        await db
          .update(subscriptions)
          .set({ planId: plan, status: "active", updatedAt: new Date() })
          .where(eq(subscriptions.id, existing.id));
      } else {
        await db.insert(subscriptions).values({
          userId,
          planId: plan,
          status: "active",
        });
      }
      logger.info("Free plan assigned during registration", { userId });
      return { success: true, data: undefined, redirectTo: "/inicio" };
    }

    // Paid plan — redirect to pricing page to complete checkout
    return {
      success: true,
      data: undefined,
      redirectTo: `/precios?autoselect=${plan}&yearly=${yearly || "0"}`,
    };
  }

  return { success: true, data: undefined, redirectTo: "/inicio" };
}

// ── Logout ─────────────────────────────────────────────
export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// ── Password Reset (send email) ────────────────────────
export async function resetPassword(formData: FormData): Promise<ActionResult> {
  const parsed = parseFormData(resetPasswordSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { email } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getBaseUrl()}/api/auth/callback?next=/update-password`,
  });

  if (error) {
    logger.warn("Password reset failed", { email, error: error.message });
    return { success: false, error: error.message };
  }

  logger.info("Password reset email sent", { email });
  return { success: true, data: undefined };
}

// ── Update Password (after reset) ─────────────────────
export async function updatePassword(formData: FormData): Promise<ActionResult> {
  const parsed = parseFormData(updatePasswordSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { password } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    logger.warn("Password update failed", { error: error.message });
    return { success: false, error: error.message };
  }

  logger.info("Password updated");
  return { success: true, data: undefined };
}

// ── Magic Link ─────────────────────────────────────────
export async function loginWithMagicLink(formData: FormData): Promise<ActionResult> {
  const parsed = parseFormData(magicLinkSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { email } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${getBaseUrl()}/api/auth/callback`,
    },
  });

  if (error) {
    logger.warn("Magic link failed", { email, error: error.message });
    return { success: false, error: error.message };
  }

  logger.info("Magic link sent", { email });
  return { success: true, data: undefined };
}

// ── Resend Verification Email ──────────────────────────
export async function resendVerificationEmail(formData: FormData): Promise<ActionResult> {
  const parsed = parseFormData(magicLinkSchema, formData);
  if (!parsed.success) return { success: false, error: parsed.error };

  const { email } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: {
      emailRedirectTo: `${getBaseUrl()}/api/auth/callback`,
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: undefined };
}

// ── Phone Auth ─────────────────────────────────────────
export async function loginWithPhone(formData: FormData): Promise<ActionResult> {
  const phone = formData.get("phone") as string;
  if (!phone) return { success: false, error: "Teléfono requerido" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ phone });

  if (error) {
    logger.warn("Phone OTP failed", { error: error.message });
    return { success: false, error: error.message };
  }

  logger.info("Phone OTP sent", { phone });
  return { success: true, data: undefined };
}

export async function verifyPhoneOtp(formData: FormData): Promise<ActionResult> {
  const phone = formData.get("phone") as string;
  const token = formData.get("token") as string;
  if (!phone || !token) return { success: false, error: "Datos incompletos" };

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: "sms",
  });

  if (error) {
    return { success: false, error: error.message };
  }

  redirect("/inicio");
}

// ── 2FA / MFA ──────────────────────────────────────────
export async function enrollMFA(): Promise<
  ActionResult<{ id: string; qrCode: string; secret: string }>
> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "Authenticator app",
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return {
    success: true,
    data: {
      id: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
    },
  };
}

export async function verifyMFA(formData: FormData): Promise<ActionResult> {
  const factorId = formData.get("factorId") as string;
  const code = formData.get("code") as string;
  if (!factorId || !code) return { success: false, error: "Código requerido" };

  const supabase = await createClient();
  const challenge = await supabase.auth.mfa.challenge({ factorId });
  if (challenge.error) return { success: false, error: challenge.error.message };

  const { error } = await supabase.auth.mfa.verify({
    factorId,
    challengeId: challenge.data.id,
    code,
  });

  if (error) return { success: false, error: error.message };
  return { success: true, data: undefined };
}

export async function unenrollMFA(factorId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) return { success: false, error: error.message };
  return { success: true, data: undefined };
}

export async function getMFAFactors(): Promise<
  ActionResult<{ totp: Array<{ id: string; friendlyName?: string }> }>
> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) return { success: false, error: error.message };
  return { success: true, data: { totp: data.totp || [] } };
}

// ── MFA Challenge (post-login) ─────────────────────────
export async function challengeMFA(
  formData: FormData
): Promise<ActionResult & { redirectTo?: string }> {
  const code = formData.get("code") as string;
  const redirectTo = (formData.get("redirectTo") as string) || "/inicio";
  if (!code) return { success: false, error: "Código requerido" };

  const supabase = await createClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp?.[0];
  if (!factor) return { success: false, error: "No hay factor 2FA configurado" };

  const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
  if (challenge.error) return { success: false, error: challenge.error.message };

  const { error } = await supabase.auth.mfa.verify({
    factorId: factor.id,
    challengeId: challenge.data.id,
    code,
  });
  if (error) return { success: false, error: error.message };

  logger.info("MFA challenge passed");
  return { success: true, data: undefined, redirectTo };
}
