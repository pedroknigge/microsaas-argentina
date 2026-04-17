import { pgTable, uuid, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const webhookEvents = pgTable("webhook_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  provider: text("provider").notNull(), // "mercadopago"
  eventType: text("event_type").notNull(), // "payment" | "subscription_preapproval"
  providerEventId: text("provider_event_id").notNull().unique(), // dataId from MP
  correlationId: text("correlation_id").notNull(),
  payload: jsonb("payload").notNull(),
  status: text("status", {
    enum: ["pending", "processing", "processed", "failed"],
  })
    .notNull()
    .default("pending"),
  attempts: text("attempts").default("0").notNull(),
  lastError: text("last_error"),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
