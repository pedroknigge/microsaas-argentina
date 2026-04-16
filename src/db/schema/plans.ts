import { pgTable, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const plans = pgTable("plans", {
  id: text("id").primaryKey(), // 'free', 'pro', 'enterprise'
  name: text("name").notNull(),
  description: text("description"),
  priceArs: integer("price_ars").notNull(), // centavos
  currency: text("currency").default("ARS").notNull(),
  interval: text("interval", { enum: ["month", "year"] }).default("month"),
  features: jsonb("features").$type<string[]>().default([]),
  yearlyDiscountPercent: integer("yearly_discount_percent").default(0).notNull(),
  maxInstallments: integer("max_installments").default(1),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
