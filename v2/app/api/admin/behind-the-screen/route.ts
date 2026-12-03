/**
 * GET    /api/admin/behind-the-screen  — list all items (including unpublished)
 * POST   /api/admin/behind-the-screen  — create item
 * PATCH  /api/admin/behind-the-screen  — update item
 * DELETE /api/admin/behind-the-screen  — delete item
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const CATEGORIES = ["building", "learning", "exploring", "thinking"] as const;

const CreateSchema = z.object({
  category:    z.enum(CATEGORIES),
  title:       z.string().min(1).max(300),
  detail:      z.string().optional(),
  link_url:    z.string().url().optional().or(z.literal("")),
  link_label:  z.string().optional(),
  image_url:   z.string().optional(),
  is_published:z.boolean().default(true),
  order:       z.number().int().default(0),
});

const UpdateSchema = CreateSchema.partial().extend({
  id: z.string().uuid(),
});

const DeleteSchema = z.object({ id: z.string().uuid() });

export async function GET(req: Request) {
  try {
    requireAdminSession(req);
    if (!isSupabaseConfigured()) return NextResponse.json({ data: [] });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("behind_the_screen")
      .select("*")
      .order("order", { ascending: true });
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
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("behind_the_screen")
      .insert({ ...parsed.data, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    requireAdminSession(req);
    const body = await req.json();
    const parsed = UpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }
    const { id, ...updates } = parsed.data;
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("behind_the_screen")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    requireAdminSession(req);
    const body = await req.json();
    const parsed = DeleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const supabase = getSupabaseServerClient();
    const { error } = await supabase
      .from("behind_the_screen")
      .delete()
      .eq("id", parsed.data.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
