import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    // Use direct connection (port 5432) — the pooler strips metadata that
    // drizzle-kit's introspector relies on, causing crashes on push.
    url: process.env.DATABASE_URL_DIRECT || process.env.DATABASE_URL!,
  },
});
