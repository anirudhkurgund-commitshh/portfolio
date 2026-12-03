/**
 * lib/admin/guard.ts — SERVER ONLY
 * requireAdminSession reads admin_session cookie and verifies it.
 * Throws 401 Response on failure.
 */
import { verifySessionToken } from "@/lib/admin/auth";
import { cookies } from "next/headers";

export function requireAdminSession(req?: Request): { email: string } {
  let token: string | undefined;

  // Try Next.js cookies() first (works in App Router route handlers)
  try {
    const cookieStore = cookies();
    token = cookieStore.get("admin_session")?.value;
  } catch {
    // Fall back to parsing the Request header
  }

  // Fallback: parse from Request header
  if (!token && req) {
    const cookieHeader = req.headers.get("cookie") ?? "";
    token = parseCookie(cookieHeader, "admin_session") ?? undefined;
  }

  if (!token) {
    throw new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    throw new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  return payload;
}

function parseCookie(cookieHeader: string, name: string): string | null {
  for (const pair of cookieHeader.split(";")) {
    const [key, ...rest] = pair.trim().split("=");
    if (key?.trim() === name) return rest.join("=").trim() || null;
  }
  return null;
}
