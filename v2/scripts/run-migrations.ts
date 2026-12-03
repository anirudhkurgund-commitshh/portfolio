/**
 * scripts/run-migrations.ts
 * Run all SQL migrations via Supabase Management API.
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import * as fs from "fs";
import * as path from "path";
import * as https from "https";

const PROJECT_REF = "wllcwnfphuvjmfrhzgcm";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const MIGRATIONS = [
  "supabase/migrations/001_initial_schema.sql",
  "supabase/migrations/002_asset_slots.sql",
  "supabase/migrations/003_behind_the_screen.sql",
];

function httpPost(url: string, body: string, headers: Record<string, string>): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = https.request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: "POST",
      headers: { ...headers, "Content-Length": Buffer.byteLength(body) },
    }, (res) => {
      let data = "";
      res.on("data", (chunk) => data += chunk);
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: data }));
    });
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function runSQL(sql: string): Promise<{ success: boolean; error?: string }> {
  const body = JSON.stringify({ query: sql });
  const result = await httpPost(
    `https://${PROJECT_REF}.supabase.co/rest/v1/`,
    body,
    {
      "apikey": SERVICE_KEY,
      "Authorization": `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
    }
  );

  // Try Management API
  const mgmtResult = await httpPost(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    body,
    {
      "Authorization": `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
    }
  );

  if (mgmtResult.status === 200 || mgmtResult.status === 201) {
    return { success: true };
  }
  return { success: false, error: mgmtResult.body };
}

async function main() {
  console.log("Testing Supabase connection...");

  // Test with a simple query via Management API
  const testResult = await httpPost(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    JSON.stringify({ query: "SELECT 1 as test;" }),
    {
      "Authorization": `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
    }
  );

  console.log(`Management API status: ${testResult.status}`);
  console.log(`Response: ${testResult.body.slice(0, 200)}`);
}

main().catch(console.error);
