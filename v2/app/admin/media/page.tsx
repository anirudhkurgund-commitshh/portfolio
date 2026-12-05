"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Upload, Trash2, CheckCircle, Clock, ChevronDown, ChevronUp } from "lucide-react";

interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  alt: string;
  caption: string;
  size: number;
  created_at: string;
  slot_key: string | null;
  section_key: string | null;
  is_active: boolean;
}

// All predefined slots — mirrors 002_asset_slots.sql seed data
const SLOT_REGISTRY: { slot_key: string; section_key: string; label: string }[] = [
  { slot_key: "about.portrait",          section_key: "about",       label: "Portrait Photograph" },
  { slot_key: "journey.2019",            section_key: "journey",     label: "2019 — CS Fundamentals" },
  { slot_key: "journey.2021",            section_key: "journey",     label: "2021 — First Android App" },
  { slot_key: "journey.2022",            section_key: "journey",     label: "2022 — Freelance Projects" },
  { slot_key: "journey.2023",            section_key: "journey",     label: "2023 — NexLedger Launch" },
  { slot_key: "journey.2024",            section_key: "journey",     label: "2024 — Started Sutra" },
  { slot_key: "journey.2025",            section_key: "journey",     label: "2025 — V2 & AI Products" },
  { slot_key: "projects.nexledger.cover",  section_key: "projects",  label: "NexLedger — Cover Image" },
  { slot_key: "projects.nexledger.screen1",section_key: "projects",  label: "NexLedger — Screenshot 1" },
  { slot_key: "projects.nexledger.screen2",section_key: "projects",  label: "NexLedger — Screenshot 2" },
  { slot_key: "projects.sutra.cover",      section_key: "projects",  label: "Sutra — Cover Image" },
  { slot_key: "projects.sutra.screen1",    section_key: "projects",  label: "Sutra — Screenshot 1" },
  { slot_key: "projects.sutra.screen2",    section_key: "projects",  label: "Sutra — Screenshot 2" },
  { slot_key: "beyond.travel",           section_key: "beyond-tech", label: "Travel" },
  { slot_key: "beyond.nature",           section_key: "beyond-tech", label: "Nature" },
  { slot_key: "beyond.gym",             section_key: "beyond-tech",  label: "Gym" },
  { slot_key: "beyond.exploration",     section_key: "beyond-tech",  label: "Exploration" },
  { slot_key: "beyond.finance",         section_key: "beyond-tech",  label: "Personal Finance" },
];

const SECTION_LABELS: Record<string, string> = {
  "about":      "About",
  "journey":    "Journey",
  "projects":   "Projects",
  "beyond-tech":"Beyond Tech",
};

export default function AdminMediaPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null); // slot_key being uploaded
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    about: true,
    journey: true,
    projects: true,
    "beyond-tech": true,
  });
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media");
      const json = await res.json();
      setAssets(json.data ?? []);
    } catch {
      setError("Failed to load assets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAssets(); }, [fetchAssets]);

  function getSlotAsset(slotKey: string): MediaAsset | null {
    return assets.find((a) => a.slot_key === slotKey && a.is_active) ?? null;
  }

  function isPending(slotKey: string): boolean {
    const asset = getSlotAsset(slotKey);
    return !asset || asset.url === "__pending__";
  }

  function completionStats() {
    const total = SLOT_REGISTRY.length;
    const filled = SLOT_REGISTRY.filter((s) => !isPending(s.slot_key)).length;
    return { total, filled, pct: Math.round((filled / total) * 100) };
  }

  async function handleSlotUpload(slotKey: string, sectionKey: string, file: File) {
    setUploading(slotKey);
    setError(null);
    setSuccess(null);

    // Confirm if replacing an existing real asset
    const current = getSlotAsset(slotKey);
    if (current && current.url !== "__pending__") {
      const slot = SLOT_REGISTRY.find((s) => s.slot_key === slotKey);
      const confirmed = window.confirm(
        `Replace the existing image for "${slot?.label}"?\n\nThe current image will be deactivated.`
      );
      if (!confirmed) {
        setUploading(null);
        return;
      }
    }

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", file.name);
      fd.append("slot_key", slotKey);
      fd.append("section_key", sectionKey);

      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Upload failed");
        return;
      }

      const slotLabel = SLOT_REGISTRY.find((s) => s.slot_key === slotKey)?.label ?? slotKey;
      setSuccess(`"${slotLabel}" updated successfully.`);
      await fetchAssets();
    } catch {
      setError("Upload failed — please try again.");
    } finally {
      setUploading(null);
      const inp = fileRefs.current[slotKey];
      if (inp) inp.value = "";
    }
  }

  async function handleDelete(id: string, slotKey: string | null) {
    if (slotKey) {
      setError("Cannot delete the active slot asset. Upload a replacement to replace it.");
      return;
    }
    if (!window.confirm("Delete this asset? This cannot be undone.")) return;

    const res = await fetch("/api/admin/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Delete failed");
      return;
    }
    await fetchAssets();
  }

  const stats = completionStats();
  const sections = [...new Set(SLOT_REGISTRY.map((s) => s.section_key))];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold">Asset Manager</h1>
          <p className="text-sm opacity-40 mt-1">
            Upload images to specific slots — changes go live instantly.
          </p>
        </div>

        {/* Completion indicator */}
        <div className="text-right">
          <p className="text-2xl font-bold">{stats.filled}<span className="text-sm font-normal opacity-40">/{stats.total}</span></p>
          <p className="text-xs opacity-40 mt-0.5">slots filled</p>
          <div className="mt-1 w-32 h-1 rounded-full bg-white/10">
            <div
              className="h-1 rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <p className="text-red-400 text-sm mb-4 p-3 rounded-lg border border-red-500/20 bg-red-500/5" role="alert">
          {error}
          <button className="ml-3 opacity-50 hover:opacity-100" onClick={() => setError(null)}>&#x2715;</button>
        </p>
      )}
      {success && (
        <p className="text-green-400 text-sm mb-4 p-3 rounded-lg border border-green-500/20 bg-green-500/5 flex items-center gap-2" role="status">
          <CheckCircle size={14} /> {success}
          <button className="ml-auto opacity-50 hover:opacity-100" onClick={() => setSuccess(null)}>&#x2715;</button>
        </p>
      )}

      {loading ? (
        <p className="text-sm opacity-40">Loading assets...</p>
      ) : (
        <div className="flex flex-col gap-6">
          {sections.map((sectionKey) => {
            const slots = SLOT_REGISTRY.filter((s) => s.section_key === sectionKey);
            const sectionFilled = slots.filter((s) => !isPending(s.slot_key)).length;
            const isExpanded = expandedSections[sectionKey] ?? true;

            return (
              <div key={sectionKey} className="rounded-xl border border-white/8 bg-white/3 overflow-hidden">
                {/* Section header */}
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/4 transition-colors"
                  onClick={() => setExpandedSections((p) => ({ ...p, [sectionKey]: !isExpanded }))}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm">{SECTION_LABELS[sectionKey] ?? sectionKey}</span>
                    <span className="text-xs opacity-40 font-mono">
                      {sectionFilled}/{slots.length} filled
                    </span>
                    {sectionFilled < slots.length && (
                      <span className="flex items-center gap-1 text-xs text-amber-400/70">
                        <Clock size={11} /> Pending
                      </span>
                    )}
                    {sectionFilled === slots.length && (
                      <span className="flex items-center gap-1 text-xs text-green-400/70">
                        <CheckCircle size={11} /> Complete
                      </span>
                    )}
                  </div>
                  {isExpanded ? <ChevronUp size={14} className="opacity-40" /> : <ChevronDown size={14} className="opacity-40" />}
                </button>

                {/* Slots grid */}
                {isExpanded && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 border-t border-white/6">
                    {slots.map((slot) => {
                      const asset = getSlotAsset(slot.slot_key);
                      const pending = isPending(slot.slot_key);
                      const isUploading = uploading === slot.slot_key;

                      return (
                        <div
                          key={slot.slot_key}
                          className="rounded-lg border border-white/8 bg-white/3 overflow-hidden flex flex-col"
                        >
                          {/* Preview */}
                          <div className="relative aspect-video bg-white/4 flex items-center justify-center overflow-hidden">
                            {pending ? (
                              <div className="flex flex-col items-center gap-1 text-center p-3">
                                <Clock size={18} className="opacity-25" />
                                <span className="text-xs opacity-30 font-mono">Pending Asset</span>
                              </div>
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={asset!.url}
                                alt={asset!.alt || slot.label}
                                className="w-full h-full object-cover"
                              />
                            )}

                            {/* Delete button (only for real non-slot assets) */}
                            {!pending && asset && !asset.slot_key && (
                              <button
                                onClick={() => handleDelete(asset.id, asset.slot_key)}
                                className="absolute top-1 right-1 p-1 rounded bg-black/60 text-red-400 opacity-0 group-hover:opacity-100 hover:opacity-100 transition"
                                title="Delete"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>

                          {/* Info + upload */}
                          <div className="p-3 flex flex-col gap-2 flex-1">
                            <p className="text-xs font-medium leading-tight">{slot.label}</p>
                            <p className="text-xs opacity-30 font-mono truncate">{slot.slot_key}</p>

                            {!pending && asset && (
                              <p className="text-xs text-green-400/60 flex items-center gap-1">
                                <CheckCircle size={10} /> Active
                                {asset.size ? ` · ${(asset.size / 1024).toFixed(0)} KB` : ""}
                              </p>
                            )}

                            {/* Upload button */}
                            <button
                              type="button"
                              onClick={() => { fileRefs.current[slot.slot_key]?.click(); }}
                              disabled={isUploading !== null}
                              style={{ position: "relative", overflow: "hidden" }}
                              className={`mt-auto flex items-center justify-center gap-1.5 cursor-pointer rounded border px-2 py-1.5 text-xs font-medium transition-colors ${
                                isUploading
                                  ? "opacity-50 cursor-not-allowed border-white/10 text-white/40"
                                  : pending
                                  ? "border-amber-500/30 text-amber-400/80 hover:bg-amber-500/5"
                                  : "border-white/15 text-white/50 hover:bg-white/5"
                              }`}
                            >
                              <Upload size={11} />
                              {isUploading ? "Uploading..." : pending ? "Upload Image" : "Replace"}
                              <input
                                ref={(el) => { fileRefs.current[slot.slot_key] = el; }}
                                type="file"
                                accept="image/*"
                                disabled={isUploading !== null}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleSlotUpload(slot.slot_key, slot.section_key, file);
                                }}
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  opacity: 0,
                                  cursor: "pointer",
                                  width: "100%",
                                  height: "100%",
                                }}
                              />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Unslotted media library */}
          <div className="rounded-xl border border-white/8 bg-white/3 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/6 flex items-center justify-between">
              <div>
                <span className="font-semibold text-sm">General Media Library</span>
                <p className="text-xs opacity-40 mt-0.5">Unslotted uploads — not tied to a specific section</p>
              </div>
              <button
                type="button"
                onClick={() => { document.getElementById('general-upload-input')?.click(); }}
                className="flex items-center gap-2 rounded border border-white/15 bg-white/5 hover:bg-white/8 px-3 py-1.5 text-xs font-medium transition"
              >
                <Upload size={12} />
                Upload
              </button>
              <input
                id="general-upload-input"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading("__general__");
                  setError(null);
                  try {
                    const fd = new FormData();
                    fd.append("file", file);
                    fd.append("alt", file.name);
                    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
                    if (!res.ok) { const j = await res.json(); setError(j.error ?? "Upload failed"); }
                    else await fetchAssets();
                  } catch { setError("Upload failed"); }
                  finally { setUploading(null); }
                }}
              />
            </div>

            <div className="p-4">
              {(() => {
                const unslotted = assets.filter((a) => !a.slot_key && a.url !== "__pending__");
                if (unslotted.length === 0) {
                  return <p className="text-sm opacity-30 text-center py-8">No general media uploaded yet.</p>;
                }
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {unslotted.map((a) => (
                      <div key={a.id} className="group relative rounded-lg overflow-hidden border border-white/8 bg-white/4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.url} alt={a.alt ?? a.filename} className="w-full aspect-square object-cover" />
                        <div className="p-2">
                          <p className="text-xs font-mono opacity-40 truncate">{a.filename}</p>
                        </div>
                        <button
                          onClick={() => handleDelete(a.id, a.slot_key)}
                          className="absolute top-1.5 right-1.5 p-1 rounded bg-black/70 text-red-400 opacity-0 group-hover:opacity-100 transition"
                          title="Delete"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
