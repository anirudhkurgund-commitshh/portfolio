import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware:
 *  1. Generate a per-request CSP nonce and pass it via x-nonce header.
 *  2. Gate /admin/* behind an admin_session cookie with HMAC-SHA256 verification.
 *
 * The Edge runtime cannot run Node.js crypto or bcryptjs, so we use Web Crypto
 * (crypto.subtle) for HMAC verification. The token format set by lib/admin/auth.ts
 * is: <hmac-sha256-hex>.<base64-json-payload>
 */
const ADMIN_PREFIX = "/admin";
const TOKEN_SEPARATOR = ".";

/** Hex-encode a Uint8Array. */
function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Constant-time string equality to prevent timing attacks. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verify an admin_session cookie value using Web Crypto (HMAC-SHA256).
 * Returns true only when the HMAC is valid and the token has not expired.
 * Returns false (never throws) on any error so the middleware stays safe.
 */
async function verifyAdminToken(token: string): Promise<boolean> {
  try {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret) return false;

    const sepIdx = token.indexOf(TOKEN_SEPARATOR);
    if (sepIdx === -1) return false;

    const hmacHex = token.slice(0, sepIdx);
    const payload = token.slice(sepIdx + 1);

    const keyMaterial = new TextEncoder().encode(secret);
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyMaterial,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const payloadBytes = new TextEncoder().encode(payload);
    const signatureBuf = await crypto.subtle.sign("HMAC", cryptoKey, payloadBytes);
    const expectedHex = toHex(signatureBuf);

    if (!safeEqual(hmacHex, expectedHex)) return false;

    const parsed = JSON.parse(
      Buffer.from(payload, "base64").toString("utf8")
    ) as { email: string; exp: number };

    if (parsed.exp < Math.floor(Date.now() / 1000)) return false;

    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Generate a fresh nonce for every request.
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const isDev = process.env.NODE_ENV === "development";

  // Skip CSP in dev — Next.js Fast Refresh needs unsafe-eval
  // and nonce threading adds complexity without dev benefit.
  if (isDev) {
    const res = NextResponse.next();
    res.headers.set("x-nonce", nonce);

    // Admin protection still applies in dev
    if (pathname !== `${ADMIN_PREFIX}/login` && pathname.startsWith(`${ADMIN_PREFIX}/`)) {
      const sessionToken = req.cookies.get("admin_session")?.value;
      const valid = sessionToken ? await verifyAdminToken(sessionToken) : false;
      if (!valid) {
        return NextResponse.redirect(new URL(`${ADMIN_PREFIX}/login`, req.url));
      }
    }

    return res;
  }

  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "object-src 'none'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    // In development Next.js Fast Refresh uses eval(); allow it only then.
    `script-src 'self' 'nonce-${nonce}' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    // Dev HMR websocket connects to localhost.
    `connect-src 'self' https://*.supabase.co wss://*.supabase.co${isDev ? " ws://localhost:* http://localhost:*" : ""}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "upgrade-insecure-requests",
  ].join("; ");

  // Admin route protection
  if (pathname !== `${ADMIN_PREFIX}/login` && pathname.startsWith(`${ADMIN_PREFIX}/`)) {
    const sessionToken = req.cookies.get("admin_session")?.value;

    const valid = sessionToken ? await verifyAdminToken(sessionToken) : false;

    if (!valid) {
      const loginUrl = new URL(`${ADMIN_PREFIX}/login`, req.url);
      const redirectRes = NextResponse.redirect(loginUrl);
      redirectRes.headers.set("x-nonce", nonce);
      redirectRes.headers.set("Content-Security-Policy", csp);
      return redirectRes;
    }
  }

  const res = NextResponse.next();
  res.headers.set("x-nonce", nonce);
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files and Next.js internals.
     * Nonce is generated for all matched paths; admin protection applies to /admin/*.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf|eot)).*)",
  ],
};
