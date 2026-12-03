/**
 * GET    /api/admin/explorer-locations
 * POST   /api/admin/explorer-locations
 * PATCH  /api/admin/explorer-locations
 * DELETE /api/admin/explorer-locations
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const CreateSchema = z.object({
  name: z.string().min(1).max(200),
  lat: z.number(),
  lng: z.number(),
  type: z.enum(["visited", "future"]),
  description: z.string().optional(),
});

const PatchSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  type: z.enum(["visited", "future"]).optional(),
  description: z.string().optional(),
});

const DeleteSchema = z.object({ id: z.string().uuid() });

export async function GET(req: Request) {
  try {
    requireAdminSession(req);
    if (!isSupabaseConfigured()) return NextResponse.json({ data: [] });
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.from("explorer_locations").select("*").order("name");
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
    const { data, error } = await supabase.from("explorer_locations").insert(parsed.data).select().single();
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
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }
    const { id, ...rest } = parsed.data;
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase.from("explorer_locations").update(rest).eq("id", id).select().single();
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
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }
    const supabase = getSupabaseServerClient();
    const { error } = await supabase.from("explorer_locations").delete().eq("id", parsed.data.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
