/**
 * GET /api/behind-the-screen
 * Public endpoint — returns all published behind_the_screen items.
 * No auth required (anon read policy on the table).
 */
import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("behind_the_screen")
      .select("*")
      .eq("is_published", true)
      .order("order", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
