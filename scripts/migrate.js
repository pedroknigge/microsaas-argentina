/**
 * Applies database schema changes directly via SQL.
 * This avoids drizzle-kit push issues with Supabase constraints.
 * Run: node scripts/migrate.js
 */

require("dotenv").config({ path: ".env.local" });
const postgres = require("postgres");

const connectionString =
  process.env.DATABASE_URL_DIRECT || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("❌ DATABASE_URL or DATABASE_URL_DIRECT is required");
  process.exit(1);
}

const sql = postgres(connectionString, { max: 1 });

async function migrate() {
  console.log("🗄️  Aplicando migraciones...\n");

  // ── Table: profiles ─────────────────────────────────
  await sql`
    CREATE TABLE IF NOT EXISTS profiles (
      id UUID PRIMARY KEY,
      full_name TEXT,
      phone TEXT,
      avatar_url TEXT,
      role TEXT NOT NULL DEFAULT 'user',
      locale TEXT NOT NULL DEFAULT 'es',
      timezone TEXT NOT NULL DEFAULT 'America/Argentina/Buenos_Aires',
      onboarding_steps JSONB DEFAULT '{}'::jsonb,
      cuit TEXT,
      razon_social TEXT,
      condicion_iva TEXT,
      direccion_fiscal TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  console.log("  ✅ profiles");

  // ── Table: plans ────────────────────────────────────
  await sql`
    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      price_ars INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'ARS',
      "interval" TEXT DEFAULT 'month',
      features JSONB DEFAULT '[]'::jsonb,
      yearly_discount_percent INTEGER NOT NULL DEFAULT 0,
      max_installments INTEGER DEFAULT 1,
      is_active BOOLEAN NOT NULL DEFAULT true,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  console.log("  ✅ plans");

  // ── Table: subscriptions ────────────────────────────
  await sql`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL REFERENCES plans(id),
      status TEXT NOT NULL DEFAULT 'pending',
      mp_preapproval_id TEXT,
      mp_payer_id TEXT,
      current_period_start TIMESTAMPTZ,
      current_period_end TIMESTAMPTZ,
      cancelled_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  console.log("  ✅ subscriptions");

  // ── Table: payments ─────────────────────────────────
  await sql`
    CREATE TABLE IF NOT EXISTS payments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES profiles(id),
      subscription_id UUID REFERENCES subscriptions(id),
      mp_payment_id TEXT UNIQUE,
      amount INTEGER NOT NULL,
      net_amount INTEGER,
      iva_amount INTEGER,
      currency TEXT NOT NULL DEFAULT 'ARS',
      status TEXT NOT NULL,
      installments INTEGER DEFAULT 1,
      payment_method_id TEXT,
      mp_raw_data JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  console.log("  ✅ payments");

  // ── Add columns if missing (for existing DBs) ──────
  const addColumnIfMissing = async (table, column, type, dflt) => {
    try {
      const def = dflt ? `DEFAULT ${dflt}` : "";
      await sql.unsafe(
        `ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${column} ${type} ${def}`
      );
    } catch (e) {
      // Column already exists or other non-critical error
    }
  };

  await addColumnIfMissing("profiles", "onboarding_steps", "JSONB", "'{}'::jsonb");
  await addColumnIfMissing("profiles", "cuit", "TEXT");
  await addColumnIfMissing("profiles", "razon_social", "TEXT");
  await addColumnIfMissing("profiles", "condicion_iva", "TEXT");
  await addColumnIfMissing("profiles", "direccion_fiscal", "TEXT");
  await addColumnIfMissing("payments", "net_amount", "INTEGER");
  await addColumnIfMissing("payments", "iva_amount", "INTEGER");
  await addColumnIfMissing("payments", "invoice_url", "TEXT");
  await addColumnIfMissing("payments", "invoice_number", "TEXT");

  // ── Table: webhook_events ───────────────────────────
  await sql`
    CREATE TABLE IF NOT EXISTS webhook_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      provider TEXT NOT NULL,
      event_type TEXT NOT NULL,
      provider_event_id TEXT NOT NULL UNIQUE,
      correlation_id TEXT NOT NULL,
      payload JSONB NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      attempts TEXT NOT NULL DEFAULT '0',
      last_error TEXT,
      processed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_webhook_events_status ON webhook_events(status)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_webhook_events_created_at ON webhook_events(created_at DESC)`;
  await sql`ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY`;
  console.log("  ✅ webhook_events");

  // ── RLS Policies ────────────────────────────────────
  console.log("\n  Configurando RLS...");

  await sql`ALTER TABLE profiles ENABLE ROW LEVEL SECURITY`;
  await sql`ALTER TABLE plans ENABLE ROW LEVEL SECURITY`;
  await sql`ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY`;
  await sql`ALTER TABLE payments ENABLE ROW LEVEL SECURITY`;

  // Safe policy creation (drop if exists, then create)
  const policies = [
    {
      name: "Users can read own profile",
      table: "profiles",
      cmd: "SELECT",
      using: "auth.uid() = id",
    },
    {
      name: "Users can update own profile",
      table: "profiles",
      cmd: "UPDATE",
      using: "auth.uid() = id",
    },
    {
      name: "Anyone can read active plans",
      table: "plans",
      cmd: "SELECT",
      using: "is_active = true",
    },
    {
      name: "Users can read own subscriptions",
      table: "subscriptions",
      cmd: "SELECT",
      using: "auth.uid() = user_id",
    },
    {
      name: "Users can read own payments",
      table: "payments",
      cmd: "SELECT",
      using: "auth.uid() = user_id",
    },
    {
      name: "Admins can read all profiles",
      table: "profiles",
      cmd: "SELECT",
      using:
        "EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')",
    },
    {
      name: "Admins can read all subscriptions",
      table: "subscriptions",
      cmd: "SELECT",
      using:
        "EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')",
    },
    {
      name: "Admins can read all payments",
      table: "payments",
      cmd: "SELECT",
      using:
        "EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')",
    },
  ];

  for (const p of policies) {
    try {
      await sql.unsafe(`DROP POLICY IF EXISTS "${p.name}" ON ${p.table}`);
      await sql.unsafe(
        `CREATE POLICY "${p.name}" ON ${p.table} FOR ${p.cmd} USING (${p.using})`
      );
      console.log(`  ✅ RLS: ${p.name}`);
    } catch (e) {
      console.log(`  ⚠️  RLS: ${p.name} — ${e.message}`);
    }
  }

  // ── Trigger: auto-create profile on auth signup ─────
  console.log("\n  Configurando trigger de auto-creación de perfil...");
  try {
    await sql`
      CREATE OR REPLACE FUNCTION public.handle_new_user()
      RETURNS trigger AS $$
      BEGIN
        INSERT INTO public.profiles (id, full_name, locale, timezone)
        VALUES (
          new.id,
          new.raw_user_meta_data->>'full_name',
          'es',
          'America/Argentina/Buenos_Aires'
        );
        RETURN new;
      END;
      $$ LANGUAGE plpgsql SECURITY DEFINER
    `;
    // Drop trigger if exists, then recreate
    await sql`
      DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users
    `;
    await sql`
      CREATE TRIGGER on_auth_user_created
        AFTER INSERT ON auth.users
        FOR EACH ROW EXECUTE FUNCTION public.handle_new_user()
    `;
    console.log("  ✅ Trigger: on_auth_user_created");
  } catch (e) {
    console.log(`  ⚠️  Trigger: ${e.message}`);
  }

  console.log("\n🎉 Migraciones completas!\n");
  await sql.end();
}

migrate().catch((err) => {
  console.error("❌ Migración falló:", err.message);
  process.exit(1);
});
