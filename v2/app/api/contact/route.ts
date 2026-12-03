/**
 * POST /api/contact — public contact form submission
 *
 * Zod validation, honeypot check (website field must be empty),
 * per-IP rate limiting, Supabase insert into contact_messages.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const ContactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  message: z.string().min(10).max(2000),
  website: z.string().max(0).optional(), // honeypot — must be empty
});

/** In-memory rate limit store. Resets on server restart (acceptable for edge-less deployments). */
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const limit = parseInt(process.env.CONTACT_RATE_LIMIT ?? "5", 10);
  const windowSec = parseInt(process.env.CONTACT_RATE_LIMIT_WINDOW ?? "3600", 10);
  const now = Date.now();

  const entry = rateLimitStore.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + windowSec * 1000 });
    return true; // allowed
  }

  if (entry.count >= limit) {
    return false; // exceeded
  }

  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = ContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    // Honeypot check — if 'website' has any value, silently accept but don't save
    if (parsed.data.website) {
      return NextResponse.json({ ok: true });
    }

    const { name, email, message } = parsed.data;
    const supabase = getSupabaseServerClient();
    const { error } = await supabase
      .from("contact_messages")
      .insert({ name, email, message });

    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
