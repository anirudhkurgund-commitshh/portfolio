/**
 * GET   /api/admin/seo — get SEO site_content keys
 * PATCH /api/admin/seo — upsert SEO keys
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const SEO_KEYS = ["seo_title", "seo_description", "og_image"] as const;

const PatchSchema = z.object({
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
  og_image: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    requireAdminSession(req);
    if (!isSupabaseConfigured()) return NextResponse.json({ data: [] });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_content")
      .select("*")
      .in("key", SEO_KEYS);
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
    const now = new Date().toISOString();
    const upserts = Object.entries(parsed.data)
      .filter(([, v]) => v !== undefined)
      .map(([key, value]) => ({ key, value: value as string, updated_at: now }));

    if (upserts.length === 0) {
      return NextResponse.json({ ok: true, updated: 0 });
    }

    const { data, error } = await supabase
      .from("site_content")
      .upsert(upserts, { onConflict: "key" })
      .select();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
