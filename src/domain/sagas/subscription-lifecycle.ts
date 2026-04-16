import { DomainEvents } from "../events/types";

/**
 * Subscription Lifecycle Saga
 *
 * Flow:
 *   1. SUBSCRIPTION_CREATED → checkout initiated, waiting for payment
 *   2. PAYMENT_RECEIVED → verify payment, activate subscription
 *   3. SUBSCRIPTION_ACTIVATED → send confirmation email
 *
 * Compensation:
 *   - PAYMENT_REJECTED → mark subscription as expired, notify user
 *
 * Usage with dcouplr DStructuredSaga:
 *   const saga = new DStructuredSaga("SubscriptionLifecycle");
 *   saga.addStep({
 *     name: "CreateCheckout",
 *     trigger: DomainEvents.SUBSCRIPTION_CREATED,
 *     execute: async (ctx) => { ... },
 *     compensate: async (ctx) => { ... },
 *   });
 */

export const SUBSCRIPTION_SAGA_STEPS = {
  CREATE_CHECKOUT: {
    name: "CreateCheckout",
    trigger: DomainEvents.SUBSCRIPTION_CREATED,
  },
  VERIFY_PAYMENT: {
    name: "VerifyPayment",
    trigger: DomainEvents.PAYMENT_RECEIVED,
  },
  ACTIVATE_SUBSCRIPTION: {
    name: "ActivateSubscription",
    trigger: DomainEvents.PAYMENT_APPROVED,
  },
  SEND_CONFIRMATION: {
    name: "SendConfirmation",
    trigger: DomainEvents.SUBSCRIPTION_ACTIVATED,
  },
} as const;
