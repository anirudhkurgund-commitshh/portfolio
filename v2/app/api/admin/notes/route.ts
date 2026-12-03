/**
 * GET    /api/admin/notes  — list all notes
 * POST   /api/admin/notes  — create note
 * PATCH  /api/admin/notes  — update note
 * DELETE /api/admin/notes  — delete note
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const Schema = z.object({
  content:            z.string().min(1).max(2000),
  optional_title:     z.string().max(200).optional(),
  optional_signature: z.string().max(100).optional(),
  published:          z.boolean().default(false),
  show_date:          z.boolean().default(true),
  note_date:          z.string().nullable().optional(),
});

const PatchSchema = Schema.partial().extend({ id: z.string().uuid() });
const DeleteSchema = z.object({ id: z.string().uuid() });

export async function GET() {
  try {
    requireAdminSession();
    if (!isSupabaseConfigured()) return NextResponse.json({ data: [] });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("notes_from_me")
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
    const parsed = Schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("notes_from_me")
      .insert({ ...parsed.data, updated_at: new Date().toISOString() })
      .select().single();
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
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    const { id, ...updates } = parsed.data;
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("notes_from_me")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id).select().single();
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
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    const supabase = getSupabaseServerClient();
    const { error } = await supabase.from("notes_from_me").delete().eq("id", parsed.data.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
