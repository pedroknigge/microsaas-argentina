export const DependencyKeys = {
  SUBSCRIPTION_SERVICE: "App.Subscription.Service",
  PAYMENT_PROCESSOR: "App.Payment.Processor",
  EMAIL_SENDER: "App.Email.Sender",
  USER_PROFILE_SERVICE: "App.User.Profile.Service",
} as const;

export type DependencyKey = (typeof DependencyKeys)[keyof typeof DependencyKeys];
