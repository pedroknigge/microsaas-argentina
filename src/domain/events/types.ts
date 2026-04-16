export const DomainEvents = {
  // User events
  USER_REGISTERED: "User.Registered",
  USER_PROFILE_UPDATED: "User.ProfileUpdated",

  // Subscription events
  SUBSCRIPTION_CREATED: "Subscription.Created",
  SUBSCRIPTION_ACTIVATED: "Subscription.Activated",
  SUBSCRIPTION_PAUSED: "Subscription.Paused",
  SUBSCRIPTION_CANCELLED: "Subscription.Cancelled",
  SUBSCRIPTION_EXPIRED: "Subscription.Expired",

  // Payment events
  PAYMENT_RECEIVED: "Payment.Received",
  PAYMENT_APPROVED: "Payment.Approved",
  PAYMENT_REJECTED: "Payment.Rejected",
  PAYMENT_REFUNDED: "Payment.Refunded",

  // Plan events
  PLAN_CHANGED: "Plan.Changed",
} as const;

export type DomainEvent = (typeof DomainEvents)[keyof typeof DomainEvents];
