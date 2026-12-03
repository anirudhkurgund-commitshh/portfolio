/**
 * scripts/seed-admin.ts
 *
 * Hashes the test admin password and upserts the admin user into Supabase.
 * Run with: npm run seed
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to be set
 * in .env.local (or the environment).
 *
 * WARNING: This script is for development/initial setup only.
 * Change the TEST_PASSWORD or pass a custom one via ADMIN_SEED_PASSWORD env var.
 */

// Load .env.local
import { config } from "dotenv";
config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";

const TEST_PASSWORD = process.env.ADMIN_SEED_PASSWORD ?? "admin_test_2025!";
const ADMIN_EMAIL = process.env.ADMIN_SEED_EMAIL ?? "admin@anirudhkurgund.dpdns.org";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
        "Copy .env.example to .env.local and fill in your Supabase credentials."
    );
    process.exit(1);
  }

  console.log(`Hashing password for ${ADMIN_EMAIL}...`);
  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase
    .from("admin_users")
    .upsert({ email: ADMIN_EMAIL, password_hash: passwordHash }, { onConflict: "email" });

  if (error) {
    console.error("Failed to upsert admin user:", error.message);
    process.exit(1);
  }

  console.log(`Admin user seeded: ${ADMIN_EMAIL}`);
  console.log("Login with the password you configured (ADMIN_SEED_PASSWORD or 'admin_test_2025!').");
  console.log("Change the password before deploying to production.");
}

main();
