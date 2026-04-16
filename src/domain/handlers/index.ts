import { eventBus } from "../event-bus";
import { DomainEvents } from "../events/types";
import { logger } from "@/lib/logger";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * Register all domain event handlers.
 * Called during kernel bootstrap.
 *
 * These handlers connect domain events to side effects (emails, logging, etc).
 * Add your product-specific handlers here.
 */
export function registerEventHandlers() {
  // ── User Events ────────────────────────────────────
  eventBus.on(DomainEvents.USER_REGISTERED, async (payload) => {
    logger.info("Domain: User registered", payload);

    // Auto-complete onboarding step if profile exists
    const userId = payload.userId as string;
    if (userId) {
      try {
        const [profile] = await db
          .select({ onboardingSteps: profiles.onboardingSteps })
          .from(profiles)
          .where(eq(profiles.id, userId))
          .limit(1);

        if (profile) {
          const steps = (profile.onboardingSteps as Record<string, boolean>) || {};
          if (!steps.complete_profile && payload.fullName) {
            steps.complete_profile = true;
            await db
              .update(profiles)
              .set({ onboardingSteps: steps, updatedAt: new Date() })
              .where(eq(profiles.id, userId));
          }
        }
      } catch (err) {
        logger.error("Failed to update onboarding on registration", { error: String(err) });
      }
    }
  });

  eventBus.on(DomainEvents.USER_PROFILE_UPDATED, async (payload) => {
    logger.info("Domain: Profile updated", payload);

    // Mark onboarding step as complete
    const userId = payload.userId as string;
    if (userId) {
      try {
        const [profile] = await db
          .select({ onboardingSteps: profiles.onboardingSteps })
          .from(profiles)
          .where(eq(profiles.id, userId))
          .limit(1);

        if (profile) {
          const steps = (profile.onboardingSteps as Record<string, boolean>) || {};
          if (!steps.complete_profile) {
            steps.complete_profile = true;
            await db
              .update(profiles)
              .set({ onboardingSteps: steps, updatedAt: new Date() })
              .where(eq(profiles.id, userId));
          }
        }
      } catch (err) {
        logger.error("Failed to update onboarding on profile update", { error: String(err) });
      }
    }
  });

  // ── Subscription Events ────────────────────────────
  eventBus.on(DomainEvents.SUBSCRIPTION_CREATED, async (payload) => {
    logger.info("Domain: Subscription created", payload);
  });

  eventBus.on(DomainEvents.SUBSCRIPTION_ACTIVATED, async (payload) => {
    logger.info("Domain: Subscription activated", payload);

    // Mark onboarding step as complete
    const userId = payload.userId as string;
    if (userId) {
      try {
        const [profile] = await db
          .select({ onboardingSteps: profiles.onboardingSteps })
          .from(profiles)
          .where(eq(profiles.id, userId))
          .limit(1);

        if (profile) {
          const steps = (profile.onboardingSteps as Record<string, boolean>) || {};
          if (!steps.choose_plan) {
            steps.choose_plan = true;
            await db
              .update(profiles)
              .set({ onboardingSteps: steps, updatedAt: new Date() })
              .where(eq(profiles.id, userId));
          }
        }
      } catch (err) {
        logger.error("Failed to update onboarding on activation", { error: String(err) });
      }
    }
  });

  eventBus.on(DomainEvents.SUBSCRIPTION_PAUSED, async (payload) => {
    logger.info("Domain: Subscription paused", payload);
  });

  eventBus.on(DomainEvents.SUBSCRIPTION_CANCELLED, async (payload) => {
    logger.info("Domain: Subscription cancelled", payload);
  });

  // ── Payment Events ─────────────────────────────────
  eventBus.on(DomainEvents.PAYMENT_APPROVED, async (payload) => {
    logger.info("Domain: Payment approved", payload);
  });

  eventBus.on(DomainEvents.PAYMENT_REJECTED, async (payload) => {
    logger.warn("Domain: Payment rejected", payload);
  });

  // ── Plan Events ────────────────────────────────────
  eventBus.on(DomainEvents.PLAN_CHANGED, async (payload) => {
    logger.info("Domain: Plan changed", payload);
  });
}
