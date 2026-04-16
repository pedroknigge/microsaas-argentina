/**
 * Validates that all required environment variables are set.
 * Run: node scripts/validate-env.js
 */

require("dotenv").config({ path: ".env.local" });

const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "DATABASE_URL",
  "MERCADOPAGO_ACCESS_TOKEN",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
];

const optional = [
  "DATABASE_URL_DIRECT",
  "MERCADOPAGO_WEBHOOK_SECRET",
  "NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY",
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_APP_NAME",
  "LOG_LEVEL",
  "CRON_SECRET",
];

let hasError = false;

console.log("");
console.log("Variables requeridas:");
for (const key of required) {
  const value = process.env[key];
  if (!value || value.includes("xxxx") || value.includes("eyJ...")) {
    console.log(`  ❌ ${key} — no configurada`);
    hasError = true;
  } else {
    const masked = value.substring(0, 8) + "..." + value.substring(value.length - 4);
    console.log(`  ✅ ${key} (${masked})`);
  }
}

console.log("");
console.log("Variables opcionales:");
for (const key of optional) {
  const value = process.env[key];
  if (value && !value.includes("xxxx")) {
    console.log(`  ✅ ${key}`);
  } else {
    console.log(`  ⚪ ${key} — no configurada (opcional)`);
  }
}

console.log("");

if (hasError) {
  console.log("⚠️  Completá las variables faltantes en .env.local");
  process.exit(1);
} else {
  console.log("✅ Todas las variables requeridas están configuradas");
  process.exit(0);
}
