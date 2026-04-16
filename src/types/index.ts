export type {
  Profile,
  NewProfile,
  Plan,
  NewPlan,
  Subscription,
  NewSubscription,
  Payment,
  NewPayment,
} from "./database";

export type ActionResult<T = void> = { success: true; data: T } | { success: false; error: string };
