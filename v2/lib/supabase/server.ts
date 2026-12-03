import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server Supabase client using the service role key. SERVER ONLY — never
 * import this from a client component or expose the key to the browser.
 * Used by admin API routes and server actions.
 *
 * Lazily created so importing never throws when env vars are absent.
 */
let serverClient: SupabaseClient | null = null;

const PLACEHOLDER_PATTERNS = ["your-project", "placeholder", "example.supabase.co"];

/** Returns true when NEXT_PUBLIC_SUPABASE_URL is set and not a placeholder. */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return false;
  for (const pattern of PLACEHOLDER_PATTERNS) {
    if (url.includes(pattern)) return false;
  }
  return true;
}

export function getSupabaseServerClient(): SupabaseClient {
  if (serverClient) return serverClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase server env vars. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local"
    );
  }

  serverClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return serverClient;
}
