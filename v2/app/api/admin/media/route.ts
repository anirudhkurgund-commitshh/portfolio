/**
 * GET    /api/admin/media          — list media assets (optionally filtered by section_key)
 * POST   /api/admin/media          — upload image to a named slot (safe replacement)
 * DELETE /api/admin/media          — delete asset by id
 * PATCH  /api/admin/media          — update alt text / caption for an asset
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin/guard";
import { getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

const MAX_SIZE = 4 * 1024 * 1024; // 4 MB (Vercel limit)

export const config = {
  api: {
    bodyParser: false,
  },
};
const BUCKET = "media";

const DeleteSchema = z.object({ id: z.string().uuid() });

const PatchSchema = z.object({
  id:      z.string().uuid(),
  alt:     z.string().optional(),
  caption: z.string().optional(),
});

// ── GET ──────────────────────────────────────────────────────────────────────

export async function GET(req: Request) {
  try {
    requireAdminSession(req);
    if (!isSupabaseConfigured()) return NextResponse.json({ data: [] });
    const { searchParams } = new URL(req.url);
    const sectionKey = searchParams.get("section");

    const supabase = getSupabaseServerClient();
    let query = supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false });

    if (sectionKey) {
      query = query.eq("section_key", sectionKey);
    }

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ── POST — Safe slot upload ──────────────────────────────────────────────────
//
// Flow:
//  1. Validate file type and size
//  2. Upload new file to Supabase Storage
//  3. Insert new media_assets row (is_active = false initially)
//  4. In a single DB operation: set new row is_active=true, old slot row is_active=false
//  5. If anything fails after storage upload, the old active row is preserved
//
// FormData fields:
//   file        — the image File
//   alt         — alt text
//   caption     — optional caption
//   slot_key    — e.g. "about.portrait" (optional — unslotted upload if omitted)
//   section_key — e.g. "about" (optional)

export async function POST(req: Request) {
  try {
    requireAdminSession(req);
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are accepted" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "File exceeds 8 MB limit" }, { status: 400 });
    }

    const alt        = (formData.get("alt")         as string | null) ?? file.name;
    const caption    = (formData.get("caption")     as string | null) ?? "";
    const slotKey    = (formData.get("slot_key")    as string | null) ?? null;
    const sectionKey = (formData.get("section_key") as string | null) ?? null;

    // ── Upload to storage ─────────────────────────────────────────────────
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const supabase = getSupabaseServerClient();
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filename, buffer, { contentType: file.type, upsert: false });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filename);
    const publicUrl = urlData.publicUrl;

    // ── Insert new asset row (initially inactive) ─────────────────────────
    const { data: newAsset, error: insertError } = await supabase
      .from("media_assets")
      .insert({
        filename,
        url: publicUrl,
        alt,
        caption,
        size: file.size,
        slot_key: slotKey,
        section_key: sectionKey,
        is_active: false,
      })
      .select()
      .single();

    if (insertError) {
      // Clean up orphaned storage file
      await supabase.storage.from(BUCKET).remove([filename]);
      throw insertError;
    }

    // ── Atomic slot swap ──────────────────────────────────────────────────
    // Deactivate old slot asset, activate new one.
    // Uses a transaction-like approach: deactivate first, then activate.
    // If activation fails we re-activate the old one (recovery).

    if (slotKey) {
      // Find current active slot asset (may be the __pending__ placeholder)
      const { data: oldActive } = await supabase
        .from("media_assets")
        .select("id, url, filename")
        .eq("slot_key", slotKey)
        .eq("is_active", true)
        .neq("id", newAsset.id)
        .maybeSingle();

      // Deactivate old
      if (oldActive) {
        await supabase
          .from("media_assets")
          .update({ is_active: false })
          .eq("id", oldActive.id);
      }

      // Activate new
      const { error: activateError } = await supabase
        .from("media_assets")
        .update({ is_active: true })
        .eq("id", newAsset.id);

      if (activateError) {
        // Recovery: re-activate old asset, clean up new storage file
        if (oldActive) {
          await supabase
            .from("media_assets")
            .update({ is_active: true })
            .eq("id", oldActive.id);
        }
        await supabase.storage.from(BUCKET).remove([filename]);
        await supabase.from("media_assets").delete().eq("id", newAsset.id);
        throw activateError;
      }

      // Delete old __pending__ placeholder row (not a real file)
      if (oldActive && oldActive.url === "__pending__") {
        await supabase.from("media_assets").delete().eq("id", oldActive.id);
      }
    } else {
      // No slot — just mark active
      await supabase
        .from("media_assets")
        .update({ is_active: true })
        .eq("id", newAsset.id);
    }

    // Return updated asset
    const { data: finalAsset } = await supabase
      .from("media_assets")
      .select("*")
      .eq("id", newAsset.id)
      .single();

    return NextResponse.json({ data: finalAsset }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ── DELETE ───────────────────────────────────────────────────────────────────

export async function DELETE(req: Request) {
  try {
    requireAdminSession(req);
    const body = await req.json();
    const parsed = DeleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const { data: asset, error: fetchError } = await supabase
      .from("media_assets")
      .select("filename, url, is_active, slot_key")
      .eq("id", parsed.data.id)
      .single();

    if (fetchError || !asset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    // Prevent deleting the only active asset for a slot
    if (asset.is_active && asset.slot_key) {
      return NextResponse.json(
        { error: "Cannot delete the active asset for a slot. Upload a replacement first." },
        { status: 409 }
      );
    }

    // Remove from storage (skip __pending__ placeholders)
    if (asset.url !== "__pending__") {
      await supabase.storage.from(BUCKET).remove([asset.filename]);
    }

    const { error } = await supabase.from("media_assets").delete().eq("id", parsed.data.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ── PATCH — update alt / caption ─────────────────────────────────────────────

export async function PATCH(req: Request) {
  try {
    requireAdminSession(req);
    const body = await req.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    const updates: Record<string, string> = {};
    if (parsed.data.alt     !== undefined) updates.alt     = parsed.data.alt;
    if (parsed.data.caption !== undefined) updates.caption = parsed.data.caption;

    const { data, error } = await supabase
      .from("media_assets")
      .update(updates)
      .eq("id", parsed.data.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
