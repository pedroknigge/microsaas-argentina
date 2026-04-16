import { runtime } from "dcouplr";
import { registerDomainDependencies } from "./dependencies/registrations";
import { registerEventHandlers } from "./handlers";
import { logger } from "@/lib/logger";

let initialized = false;

/**
 * Bootstrap the domain kernel.
 *
 * Initializes:
 * 1. dcouplr runtime (DI container)
 * 2. Domain dependency declarations
 * 3. Event handlers (pub/sub)
 *
 * Safe to call multiple times — only runs once.
 */
export function ensureKernelBootstrapped() {
  if (initialized) return;

  runtime.setupDcouplr({ charEncoding: "UTF-8" });
  const dcouplr = runtime.getDcouplr();

  // Register DI dependency declarations
  registerDomainDependencies(dcouplr);

  // Register domain event handlers
  registerEventHandlers();

  logger.info("Domain kernel bootstrapped");
  initialized = true;
}
