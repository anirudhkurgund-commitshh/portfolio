/**
 * GET    /api/admin/projects/[id] — single project
 * PATCH  /api/admin/projects/[id] — update project
 * DELETE /api/admin/projects/[id] — delete project
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const PatchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  long_description: z.string().optional(),
  status: z.enum(["active", "in-development", "completed", "preview"]).optional(),
  featured: z.boolean().optional(),
  cover_image: z.string().optional(),
  tech_stack: z.array(z.string()).optional(),
  links: z.record(z.string()).optional(),
  is_draft: z.boolean().optional(),
  published_at: z.string().nullable().optional(),
});

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    requireAdminSession(req);
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", params.id)
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    requireAdminSession(req);
    const body = await req.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .update(parsed.data)
      .eq("id", params.id)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    requireAdminSession(req);
    const supabase = getSupabaseServerClient();
    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", params.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
