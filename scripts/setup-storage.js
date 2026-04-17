/**
 * Creates the invoices Storage bucket (private) if missing.
 * Run: node scripts/setup-storage.js
 */
require("dotenv").config({ path: ".env.local" });
const { createClient } = require("@supabase/supabase-js");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_INVOICE_BUCKET || "invoices";

if (!url || !serviceKey) {
  console.error("❌ NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

async function main() {
  console.log(`📦 Checking bucket: ${bucket}`);
  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (listErr) {
    console.error("❌ listBuckets failed:", listErr.message);
    process.exit(1);
  }

  if (buckets.some((b) => b.name === bucket)) {
    console.log(`  ✅ bucket "${bucket}" already exists`);
    return;
  }

  const { error } = await supabase.storage.createBucket(bucket, {
    public: false,
    fileSizeLimit: 10 * 1024 * 1024, // 10 MB
    allowedMimeTypes: ["application/pdf"],
  });
  if (error) {
    console.error(`❌ createBucket failed:`, error.message);
    process.exit(1);
  }
  console.log(`  ✅ created bucket "${bucket}" (private)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
