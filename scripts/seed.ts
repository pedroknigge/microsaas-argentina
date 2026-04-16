import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { plans } from "../src/db/schema/plans";

const connectionString = process.env.DATABASE_URL_DIRECT || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL or DATABASE_URL_DIRECT is required");
  process.exit(1);
}

const client = postgres(connectionString, { max: 1 });
const db = drizzle(client);

async function seed() {
  console.log("🌱 Seeding database...\n");

  // ── Plans ───────────────────────────────────────────
  const seedPlans = [
    {
      id: "free",
      name: "Gratis",
      description: "Para empezar",
      priceArs: 0,
      currency: "ARS",
      interval: "month" as const,
      features: ["Funciones básicas", "1 usuario", "Soporte por email"],
      yearlyDiscountPercent: 0,
      maxInstallments: 1,
      isActive: true,
      sortOrder: 0,
    },
    {
      id: "pro",
      name: "Pro",
      description: "Para crecer",
      priceArs: 999900, // $9.999
      currency: "ARS",
      interval: "month" as const,
      features: [
        "Todas las funciones",
        "Usuarios ilimitados",
        "Soporte prioritario",
        "Cuotas disponibles",
      ],
      yearlyDiscountPercent: 20,
      maxInstallments: 6,
      isActive: true,
      sortOrder: 1,
    },
    {
      id: "enterprise",
      name: "Empresa",
      description: "Para escalar",
      priceArs: 2999900, // $29.999
      currency: "ARS",
      interval: "month" as const,
      features: [
        "Todo lo de Pro",
        "SLA garantizado",
        "Soporte dedicado",
        "Facturación personalizada",
      ],
      yearlyDiscountPercent: 25,
      maxInstallments: 12,
      isActive: true,
      sortOrder: 2,
    },
  ];

  for (const plan of seedPlans) {
    await db
      .insert(plans)
      .values(plan)
      .onConflictDoUpdate({
        target: plans.id,
        set: {
          name: plan.name,
          description: plan.description,
          priceArs: plan.priceArs,
          features: plan.features,
          yearlyDiscountPercent: plan.yearlyDiscountPercent,
          maxInstallments: plan.maxInstallments,
          isActive: plan.isActive,
          sortOrder: plan.sortOrder,
        },
      });
    console.log(`  ✅ Plan: ${plan.id} (${plan.name})`);
  }

  console.log("\n🎉 Seed complete!\n");
  console.log("Tip: To create an admin user, register normally then run:");
  console.log("  UPDATE profiles SET role = 'admin' WHERE id = '<your-user-id>';");

  await client.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
