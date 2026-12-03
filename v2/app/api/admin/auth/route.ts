/**
 * POST /api/admin/auth — Login: validate credentials, set session cookie.
 * DELETE /api/admin/auth — Logout: clear session cookie.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyPassword, createSessionToken, setSessionCookie } from "@/lib/admin/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("admin_users")
      .select("password_hash")
      .eq("email", email)
      .maybeSingle();

    console.log("[AUTH] email:", email);
    console.log("[AUTH] db error:", error);
    console.log("[AUTH] data found:", !!data);

    if (error || !data) {
      console.log("[AUTH] No user found or DB error");
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = await verifyPassword(password, data.password_hash);
    console.log("[AUTH] password valid:", valid);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = createSessionToken(email);
    const res = NextResponse.json({ ok: true });
    setSessionCookie(res, token);
    return res;
  } catch (err) {
    console.error("Auth POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin_session", "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
  return res;
}
