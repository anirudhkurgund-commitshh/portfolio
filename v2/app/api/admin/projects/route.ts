/**
 * GET  /api/admin/projects  — list all projects
 * POST /api/admin/projects  — create a project
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const CreateSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).optional(),
  description: z.string().min(1),
  long_description: z.string().optional(),
  status: z.enum(["active", "in-development", "completed"]).default("in-development"),
  featured: z.boolean().default(false),
  cover_image: z.string().optional(),
  tech_stack: z.array(z.string()).optional(),
  links: z.record(z.string()).optional(),
  is_draft: z.boolean().default(true),
});

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET(req: Request) {
  try {
    requireAdminSession(req);
    if (!isSupabaseConfigured()) return NextResponse.json({ data: [] });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    requireAdminSession(req);
    const body = await req.json();
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }
    const { slug: rawSlug, title, ...rest } = parsed.data;
    const slug = rawSlug ?? slugify(title);
    if (!isSupabaseConfigured()) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .insert({ slug, title, ...rest })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
