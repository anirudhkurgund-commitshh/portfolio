/**
 * lib/admin/auth.ts — SERVER ONLY
 *
 * Password hashing, session token creation/verification, and cookie helpers
 * for the admin CMS. This file imports Node.js built-ins (crypto) and bcryptjs
 * and must NEVER be imported from a 'use client' component.
 */
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

const SALT_ROUNDS = 12;
const TOKEN_SEPARATOR = ".";

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET is not set. Add it to .env.local"
    );
  }
  return secret;
}

/** Hash a plaintext password with bcrypt (12 rounds). */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/** Compare a plaintext password against a stored bcrypt hash. */
export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * Create a signed session token.
 * Format: <hmac-sha256-hex>.<base64-json-payload>
 */
export function createSessionToken(email: string): string {
  const exp = Math.floor(Date.now() / 1000) + 86400; // 24 h
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString(
    "base64"
  );
  const secret = getSecret();
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${hmac}${TOKEN_SEPARATOR}${payload}`;
}

/**
 * Verify a session token. Returns the payload on success, null on failure.
 */
export function verifySessionToken(
  token: string
): { email: string } | null {
  try {
    const idx = token.indexOf(TOKEN_SEPARATOR);
    if (idx === -1) return null;

    const hmac = token.slice(0, idx);
    const payload = token.slice(idx + 1);

    const secret = getSecret();
    const expectedHmac = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    // Constant-time comparison to prevent timing attacks
    if (
      hmac.length !== expectedHmac.length ||
      !crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(expectedHmac))
    ) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(payload, "base64").toString("utf8")) as {
      email: string;
      exp: number;
    };

    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null; // expired
    }

    return { email: parsed.email };
  } catch {
    return null;
  }
}

/**
 * Set the admin_session cookie on a NextResponse.
 * httpOnly, sameSite=strict, secure, maxAge=86400 (24 h).
 */
export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set("admin_session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 86400,
    path: "/",
  });
}
