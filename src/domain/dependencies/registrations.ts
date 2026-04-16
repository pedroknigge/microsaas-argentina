import type { IDcouplr } from "dcouplr";
import { DependencyKeys } from "./keys";

export function registerDomainDependencies(dcouplr: IDcouplr) {
  // Register subscription service dependency
  dcouplr.dependencyAdmission
    .declareIntent(DependencyKeys.SUBSCRIPTION_SERVICE)
    .addMandatoryInputFields({
      createSubscription: "function",
      cancelSubscription: "function",
      getSubscription: "function",
    })
    .addValidationPolicy()
    .addVerificationPolicy()
    .addFactoryMethod((input) => input)
    .register();

  // Register payment processor dependency
  dcouplr.dependencyAdmission
    .declareIntent(DependencyKeys.PAYMENT_PROCESSOR)
    .addMandatoryInputFields({
      createCheckout: "function",
      verifyPayment: "function",
    })
    .addValidationPolicy()
    .addVerificationPolicy()
    .addFactoryMethod((input) => input)
    .register();

  // Register email sender dependency
  dcouplr.dependencyAdmission
    .declareIntent(DependencyKeys.EMAIL_SENDER)
    .addMandatoryInputFields({
      send: "function",
    })
    .addValidationPolicy()
    .addVerificationPolicy()
    .addFactoryMethod((input) => input)
    .register();

  // Register user profile service dependency
  dcouplr.dependencyAdmission
    .declareIntent(DependencyKeys.USER_PROFILE_SERVICE)
    .addMandatoryInputFields({
      getProfile: "function",
      updateProfile: "function",
    })
    .addValidationPolicy()
    .addVerificationPolicy()
    .addFactoryMethod((input) => input)
    .register();
}
