"use server";

import { unstable_noStore as noStore } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { logStore, type LogEntry } from "@/lib/log-store";
import { DomainEvents } from "@/domain/events/types";
import { DependencyKeys } from "@/domain/dependencies/keys";
import { SUBSCRIPTION_SAGA_STEPS } from "@/domain/sagas/subscription-lifecycle";
import { eventBus } from "@/domain/event-bus";
import type { ActionResult } from "@/types";

// ── Logs ───────────────────────────────────────────────

export async function getLogs(filter?: {
  level?: string;
  search?: string;
  limit?: number;
}): Promise<ActionResult<LogEntry[]>> {
  noStore();
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  const logs = logStore.getAll(filter);
  return { success: true, data: logs };
}

export async function getLogStats(): Promise<
  ActionResult<{
    total: number;
    errors: number;
    warnings: number;
    last5min: number;
    errorsLast5min: number;
  }>
> {
  noStore();
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  return { success: true, data: logStore.getStats() };
}

export async function clearLogs(): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  logStore.clear();
  return { success: true, data: undefined };
}

// ── Domain Architecture ────────────────────────────────

export async function getDomainArchitecture(): Promise<
  ActionResult<{
    mermaid: string;
    events: Array<{ name: string; handlers: number; active: boolean }>;
    dependencies: string[];
    sagaSteps: Array<{ name: string; trigger: string }>;
  }>
> {
  noStore();
  const admin = await requireAdmin();
  if (admin.error) return { success: false, error: admin.error };

  // Read registered handlers dynamically from the event bus
  const registeredEvents = eventBus.getRegisteredEvents();
  const registeredMap = new Map(registeredEvents.map((e) => [e.event, e.handlerCount]));

  // All declared events with their handler status
  const events = Object.values(DomainEvents).map((name) => ({
    name,
    handlers: registeredMap.get(name) || 0,
    active: (registeredMap.get(name) || 0) > 0,
  }));

  const dependencies = Object.values(DependencyKeys);
  const sagaSteps = Object.values(SUBSCRIPTION_SAGA_STEPS).map((s) => ({
    name: s.name,
    trigger: s.trigger,
  }));

  const mermaid = generateDomainMermaid(events);

  return {
    success: true,
    data: { mermaid, events, dependencies, sagaSteps },
  };
}

function generateDomainMermaid(
  _events: Array<{ name: string; handlers: number; active: boolean }>
): string {
  return `graph TD
    subgraph "User Flow"
        REG[User.Registered] --> WE[Send Welcome Email]
        REG --> CP[Create Profile]
    end

    subgraph "Subscription Lifecycle"
        SC[Subscription.Created] --> CC[CreateCheckout]
        CC --> MP[MercadoPago]
        MP --> PR[Payment.Received]
        PR --> VP[VerifyPayment]
        VP -->|approved| PA[Payment.Approved]
        VP -->|rejected| PRJ[Payment.Rejected]
        PA --> SA[Subscription.Activated]
        SA --> SCE[Send Confirmation Email]
        SA --> SPR[Send Payment Receipt]
        PRJ --> SE[Subscription.Expired]
    end

    subgraph "Plan Management"
        PC[Plan.Changed] --> CSub[Cancel Old Subscription]
        CSub --> NSub[Create New Checkout]
    end

    subgraph "Cancellation"
        SCAN[Subscription.Cancelled] --> CMP[Cancel MP Preapproval]
        CMP --> SCEmail[Send Cancellation Email]
    end

    subgraph "Dependencies"
        SS[SubscriptionService]
        PP[PaymentProcessor / MercadoPago]
        ES[EmailSender / Resend]
        UPS[UserProfileService]
    end

    subgraph "Sync Jobs"
        CRON[Cron: sync-subscriptions] --> CHECK[Check MP Status]
        CHECK --> UPDATE[Update Local DB]
    end

    style PA fill:#22c55e,color:#fff
    style PRJ fill:#ef4444,color:#fff
    style SA fill:#22c55e,color:#fff
    style SE fill:#ef4444,color:#fff
    style SCAN fill:#f97316,color:#fff`;
}
