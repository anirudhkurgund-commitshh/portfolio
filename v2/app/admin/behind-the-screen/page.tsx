"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Eye, EyeOff, ChevronUp, ChevronDown, Pencil, Check, X } from "lucide-react";

type Category = "building" | "learning" | "exploring" | "thinking";

interface BtsItem {
  id: string;
  category: Category;
  title: string;
  detail: string | null;
  link_url: string | null;
  link_label: string | null;
  is_published: boolean;
  order: number;
  updated_at: string;
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "building",  label: "Currently Building"  },
  { value: "learning",  label: "Currently Learning"  },
  { value: "exploring", label: "Currently Exploring" },
  { value: "thinking",  label: "Currently Thinking"  },
];

const EMPTY: Omit<BtsItem, "id" | "updated_at" | "order"> = {
  category: "building",
  title: "",
  detail: "",
  link_url: "",
  link_label: "",
  is_published: true,
};

export default function BehindTheScreenAdminPage() {
  const [items,    setItems]    = useState<BtsItem[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [success,  setSuccess]  = useState<string | null>(null);
  const [editId,   setEditId]   = useState<string | "new" | null>(null);
  const [form,     setForm]     = useState<typeof EMPTY>({ ...EMPTY });
  const [saving,   setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/behind-the-screen");
      const json = await res.json();
      setItems(json.data ?? []);
    } catch { setError("Failed to load"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  function startEdit(item: BtsItem) {
    setEditId(item.id);
    setForm({
      category: item.category,
      title: item.title,
      detail: item.detail ?? "",
      link_url: item.link_url ?? "",
      link_label: item.link_label ?? "",
      is_published: item.is_published,
    });
  }

  function startNew() {
    setEditId("new");
    setForm({ ...EMPTY });
  }

  function cancelEdit() { setEditId(null); }

  async function save() {
    if (!form.title.trim()) { setError("Title is required"); return; }
    setSaving(true); setError(null);
    try {
      const payload = {
        ...form,
        link_url: form.link_url || null,
        link_label: form.link_label || null,
        detail: form.detail || null,
      };
      const res = editId === "new"
        ? await fetch("/api/admin/behind-the-screen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        : await fetch("/api/admin/behind-the-screen", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...payload }) });
      if (!res.ok) { const j = await res.json(); setError(j.error ?? "Save failed"); return; }
      setSuccess(editId === "new" ? "Item created." : "Item updated.");
      setEditId(null);
      await load();
    } catch { setError("Save failed"); }
    finally { setSaving(false); }
  }

  async function del(id: string) {
    if (!confirm("Delete this item?")) return;
    const res = await fetch("/api/admin/behind-the-screen", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (!res.ok) { setError("Delete failed"); return; }
    setSuccess("Item deleted.");
    await load();
  }

  async function toggle(item: BtsItem) {
    await fetch("/api/admin/behind-the-screen", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, is_published: !item.is_published }) });
    await load();
  }

  async function move(item: BtsItem, dir: -1 | 1) {
    const sorted = [...items].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((i) => i.id === item.id);
    const swap = sorted[idx + dir];
    if (!swap) return;
    await Promise.all([
      fetch("/api/admin/behind-the-screen", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, order: swap.order }) }),
      fetch("/api/admin/behind-the-screen", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: swap.id, order: item.order }) }),
    ]);
    await load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold">Behind the Screen</h1>
          <p className="text-sm opacity-40 mt-1">Manage your personal status board content.</p>
        </div>
        <button onClick={startNew} className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm transition">
          <Plus size={14} /> Add Item
        </button>
      </div>

      {error   && <p className="text-red-400 text-sm mb-4 p-3 rounded border border-red-500/20 bg-red-500/5">{error} <button className="ml-2 opacity-50" onClick={() => setError(null)}>&#x2715;</button></p>}
      {success && <p className="text-green-400 text-sm mb-4 p-3 rounded border border-green-500/20 bg-green-500/5">{success} <button className="ml-2 opacity-50" onClick={() => setSuccess(null)}>&#x2715;</button></p>}

      {/* Edit / Create form */}
      {editId !== null && (
        <div className="rounded-xl border border-white/15 bg-white/5 p-6 mb-8">
          <h2 className="text-base font-semibold mb-5">{editId === "new" ? "New Item" : "Edit Item"}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Category</label>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as Category }))}
                style={{ background: "#1e2128", color: "#e8e8e0", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", padding: "8px 12px", fontSize: "0.875rem" }}>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Published</label>
              <select value={form.is_published ? "1" : "0"} onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.value === "1" }))}
                style={{ background: "#1e2128", color: "#e8e8e0", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", padding: "8px 12px", fontSize: "0.875rem" }}>
                <option value="1">Published</option>
                <option value="0">Hidden</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Title *</label>
              <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                style={{ background: "#1e2128", color: "#e8e8e0", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", padding: "8px 12px", fontSize: "0.875rem" }}
                placeholder="What are you currently doing?" />
            </div>
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Detail (expandable)</label>
              <textarea value={form.detail ?? ""} onChange={(e) => setForm((p) => ({ ...p, detail: e.target.value }))} rows={3}
                style={{ background: "#1e2128", color: "#e8e8e0", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", padding: "8px 12px", fontSize: "0.875rem", resize: "none" }}
                placeholder="Optional expanded description..." />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Link URL</label>
              <input value={form.link_url ?? ""} onChange={(e) => setForm((p) => ({ ...p, link_url: e.target.value }))}
                style={{ background: "#1e2128", color: "#e8e8e0", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", padding: "8px 12px", fontSize: "0.875rem" }}
                placeholder="https://..." />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Link Label</label>
              <input value={form.link_label ?? ""} onChange={(e) => setForm((p) => ({ ...p, link_label: e.target.value }))}
                style={{ background: "#1e2128", color: "#e8e8e0", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "6px", padding: "8px 12px", fontSize: "0.875rem" }}
                placeholder="View project" />
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={save} disabled={saving} className="flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-4 py-2 text-sm font-medium transition disabled:opacity-50">
              <Check size={13} /> {saving ? "Saving..." : "Save"}
            </button>
            <button onClick={cancelEdit} className="flex items-center gap-1.5 rounded-lg border border-white/10 px-4 py-2 text-sm opacity-60 hover:opacity-100 transition">
              <X size={13} /> Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? <p className="text-sm opacity-40">Loading...</p> : (
        <div className="flex flex-col gap-1">
          {[...items].sort((a, b) => a.order - b.order).map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-lg border border-white/8 bg-white/3 px-4 py-3 hover:bg-white/5 transition">
              <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs opacity-30 font-mono uppercase">{item.category}</span>
                  {!item.is_published && <span className="text-xs text-amber-400/60 border border-amber-400/20 px-1.5 py-0.5 rounded">Hidden</span>}
                </div>
                <p className="text-sm font-medium truncate">{item.title}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => move(item, -1)} className="p-1.5 rounded hover:bg-white/8 opacity-40 hover:opacity-100 transition" title="Move up"><ChevronUp size={13} /></button>
                <button onClick={() => move(item,  1)} className="p-1.5 rounded hover:bg-white/8 opacity-40 hover:opacity-100 transition" title="Move down"><ChevronDown size={13} /></button>
                <button onClick={() => toggle(item)} className="p-1.5 rounded hover:bg-white/8 opacity-40 hover:opacity-100 transition" title={item.is_published ? "Hide" : "Publish"}>
                  {item.is_published ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
                <button onClick={() => startEdit(item)} className="p-1.5 rounded hover:bg-white/8 opacity-40 hover:opacity-100 transition" title="Edit"><Pencil size={13} /></button>
                <button onClick={() => del(item.id)} className="p-1.5 rounded hover:bg-red-500/10 text-red-400/60 hover:text-red-400 opacity-60 hover:opacity-100 transition" title="Delete"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="text-sm opacity-30 text-center py-12">No items yet. Add one above.</p>}
        </div>
      )}
    </div>
  );
}
