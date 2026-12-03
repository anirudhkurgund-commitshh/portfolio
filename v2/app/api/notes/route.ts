/**
 * GET /api/notes — returns the single published note (public, no auth)
 */
import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("notes_from_me")
      .select("id, content, optional_title, optional_signature, show_date, note_date")
      .eq("published", true)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ data: null });
  }
}
