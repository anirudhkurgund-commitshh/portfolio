/**
 * GET   /api/admin/site-content — get all site_content rows
 * PATCH /api/admin/site-content — upsert by key
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const PatchSchema = z.object({
  key: z.string().min(1).max(200),
  value: z.string(),
});

export async function GET(req: Request) {
  try {
    requireAdminSession(req);
    if (!isSupabaseConfigured()) return NextResponse.json({ data: [] });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_content")
      .select("*")
      .order("key");
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    requireAdminSession(req);
    const body = await req.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_content")
      .upsert({ key: parsed.data.key, value: parsed.data.value, updated_at: new Date().toISOString() }, { onConflict: "key" })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
