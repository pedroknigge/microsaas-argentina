import { pgTable, uuid, text, timestamp, jsonb } from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(), // references auth.users.id
  fullName: text("full_name"),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
  role: text("role", { enum: ["user", "admin"] })
    .default("user")
    .notNull(),
  locale: text("locale").default("es").notNull(),
  timezone: text("timezone").default("America/Argentina/Buenos_Aires").notNull(),
  // Onboarding
  onboardingSteps: jsonb("onboarding_steps").$type<Record<string, boolean>>().default({}),
  // Tax info (Argentina)
  cuit: text("cuit"),
  razonSocial: text("razon_social"),
  condicionIva: text("condicion_iva", {
    enum: ["responsable_inscripto", "monotributista", "consumidor_final", "exento"],
  }),
  direccionFiscal: text("direccion_fiscal"),
  // Timestamps
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
