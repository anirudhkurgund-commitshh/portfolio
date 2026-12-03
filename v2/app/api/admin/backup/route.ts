/**
 * GET /api/admin/backup — stream JSON export of all tables
 */
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const TABLES = [
  "projects",
  "project_images",
  "skills",
  "timeline_items",
  "currently_building",
  "explorer_locations",
  "contact_messages",
  "site_content",
  "analytics_events",
  "media_assets",
] as const;

export async function GET(req: Request) {
  try {
    requireAdminSession(req);
    const supabase = getSupabaseServerClient();
    const backup: Record<string, unknown[]> = {};

    for (const table of TABLES) {
      const { data, error } = await supabase.from(table).select("*");
      if (error) {
        backup[table] = [];
      } else {
        backup[table] = data ?? [];
      }
    }

    const json = JSON.stringify({ exported_at: new Date().toISOString(), tables: backup }, null, 2);

    return new NextResponse(json, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="backup-${Date.now()}.json"`,
      },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
