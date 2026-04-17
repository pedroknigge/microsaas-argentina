import { getResend } from "./client";
import { WelcomeEmail, getWelcomeSubject } from "./templates/welcome";
import { PaymentReceiptEmail, getPaymentReceiptSubject } from "./templates/payment-receipt";
import {
  SubscriptionChangedEmail,
  getSubscriptionChangedSubject,
} from "./templates/subscription-changed";
import {
  SubscriptionCancelledEmail,
  getSubscriptionCancelledSubject,
} from "./templates/subscription-cancelled";
import { PaymentFailedEmail, getPaymentFailedSubject } from "./templates/payment-failed";
import { TrialExpiringEmail, getTrialExpiringSubject } from "./templates/trial-expiring";
import { logger } from "@/lib/logger";

const from = process.env.RESEND_FROM_EMAIL || "noreply@misaas.com";

interface SendOptions {
  to: string;
  locale?: "es" | "en";
}

// ── Welcome ────────────────────────────────────────────
export async function sendWelcomeEmail(opts: SendOptions & { fullName?: string }) {
  const locale = opts.locale || "es";
  const resend = getResend();
  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: getWelcomeSubject(locale),
    react: WelcomeEmail({ fullName: opts.fullName, locale }),
  });
  if (error) {
    logger.error("Failed to send welcome email", { to: opts.to, error: error.message });
    throw error;
  }
  logger.info("Welcome email sent", { to: opts.to });
}

// ── Payment Receipt ────────────────────────────────────
export async function sendPaymentReceipt(
  opts: SendOptions & { fullName?: string; amount: string; planName: string; date: string }
) {
  const locale = opts.locale || "es";
  const resend = getResend();
  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: getPaymentReceiptSubject(locale),
    react: PaymentReceiptEmail({
      fullName: opts.fullName,
      amount: opts.amount,
      planName: opts.planName,
      date: opts.date,
      locale,
    }),
  });
  if (error) {
    logger.error("Failed to send payment receipt", { to: opts.to, error: error.message });
    throw error;
  }
  logger.info("Payment receipt sent", { to: opts.to });
}

// ── Subscription Changed ───────────────────────────────
export async function sendSubscriptionChanged(
  opts: SendOptions & { fullName?: string; oldPlan: string; newPlan: string }
) {
  const locale = opts.locale || "es";
  const resend = getResend();
  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: getSubscriptionChangedSubject(locale),
    react: SubscriptionChangedEmail({
      fullName: opts.fullName,
      oldPlan: opts.oldPlan,
      newPlan: opts.newPlan,
      locale,
    }),
  });
  if (error) {
    logger.error("Failed to send subscription changed email", {
      to: opts.to,
      error: error.message,
    });
    throw error;
  }
  logger.info("Subscription changed email sent", { to: opts.to });
}

// ── Subscription Cancelled ─────────────────────────────
export async function sendSubscriptionCancelled(
  opts: SendOptions & { fullName?: string; planName: string }
) {
  const locale = opts.locale || "es";
  const resend = getResend();
  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: getSubscriptionCancelledSubject(locale),
    react: SubscriptionCancelledEmail({
      fullName: opts.fullName,
      planName: opts.planName,
      locale,
    }),
  });
  if (error) {
    logger.error("Failed to send subscription cancelled email", {
      to: opts.to,
      error: error.message,
    });
    throw error;
  }
  logger.info("Subscription cancelled email sent", { to: opts.to });
}

// ── Payment Failed ─────────────────────────────────────
export async function sendPaymentFailed(
  opts: SendOptions & { fullName?: string; planName: string; reason?: string; retryUrl: string }
) {
  const locale = opts.locale || "es";
  const resend = getResend();
  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: getPaymentFailedSubject(locale),
    react: PaymentFailedEmail({
      fullName: opts.fullName,
      planName: opts.planName,
      reason: opts.reason,
      retryUrl: opts.retryUrl,
      locale,
    }),
  });
  if (error) {
    logger.error("Failed to send payment-failed email", { to: opts.to, error: error.message });
    throw error;
  }
  logger.info("Payment failed email sent", { to: opts.to });
}

// ── Trial Expiring ─────────────────────────────────────
export async function sendTrialExpiring(
  opts: SendOptions & { fullName?: string; daysLeft: number; upgradeUrl: string }
) {
  const locale = opts.locale || "es";
  const resend = getResend();
  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: getTrialExpiringSubject(locale),
    react: TrialExpiringEmail({
      fullName: opts.fullName,
      daysLeft: opts.daysLeft,
      upgradeUrl: opts.upgradeUrl,
      locale,
    }),
  });
  if (error) {
    logger.error("Failed to send trial-expiring email", { to: opts.to, error: error.message });
    throw error;
  }
  logger.info("Trial expiring email sent", { to: opts.to });
}
