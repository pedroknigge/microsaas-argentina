import { pgTable, uuid, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { profiles } from "./profiles";
import { subscriptions } from "./subscriptions";

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => profiles.id),
  subscriptionId: uuid("subscription_id").references(() => subscriptions.id),
  mpPaymentId: text("mp_payment_id").unique(),
  amount: integer("amount").notNull(), // centavos (total con IVA)
  netAmount: integer("net_amount"), // centavos (sin IVA)
  ivaAmount: integer("iva_amount"), // centavos (solo IVA)
  currency: text("currency").default("ARS").notNull(),
  status: text("status", {
    enum: ["pending", "approved", "rejected", "refunded", "in_process"],
  }).notNull(),
  installments: integer("installments").default(1),
  paymentMethodId: text("payment_method_id"),
  mpRawData: jsonb("mp_raw_data"),
  invoiceUrl: text("invoice_url"),
  invoiceNumber: text("invoice_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
