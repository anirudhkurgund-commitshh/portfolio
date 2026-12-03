"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface TimelineItem {
  id: string;
  year: number;
  title: string;
  description: string;
  type: string;
  order: number;
}

export default function AdminTimelinePage() {
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ year: new Date().getFullYear(), title: "", description: "", type: "", order: 0 });

  async function fetchItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/timeline");
      const json = await res.json();
      setItems(json.data ?? []);
    } catch { setError("Failed to load"); } finally { setLoading(false); }
  }

  useEffect(() => { fetchItems(); }, []);

  function openCreate() { setEditId(null); setForm({ year: new Date().getFullYear(), title: "", description: "", type: "", order: 0 }); setShowForm(true); }
  function openEdit(i: TimelineItem) { setEditId(i.id); setForm({ year: i.year, title: i.title, description: i.description ?? "", type: i.type ?? "", order: i.order }); setShowForm(true); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const method = editId ? "PATCH" : "POST";
    const body = editId ? { id: editId, ...form } : form;
    const res = await fetch("/api/admin/timeline", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) { setError("Save failed"); return; }
    setShowForm(false); fetchItems();
  }

  async function handleDelete(id: string) {
    const res = await fetch("/api/admin/timeline", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (!res.ok) { setError("Delete failed"); return; }
    fetchItems();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Timeline</h1>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm transition">
          <Plus size={14} /> Add Item
        </button>
      </div>
      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3 max-w-md">
          <h2 className="font-semibold text-sm">{editId ? "Edit Item" : "New Item"}</h2>
          {[
            { label: "Year", key: "year", type: "number" },
            { label: "Title", key: "title", type: "text" },
            { label: "Type", key: "type", type: "text" },
            { label: "Order", key: "order", type: "number" },
          ].map(({ label, key, type }) => (
            <div key={key} className="flex flex-col gap-1">
              <label className="text-xs opacity-60">{label}</label>
              <input
                type={type}
                required={key === "year" || key === "title"}
                value={String(form[key as keyof typeof form])}
                onChange={(e) => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) : e.target.value })}
                className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40"
              />
            </div>
          ))}
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-60">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-2 text-sm transition">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-white/10 px-4 py-2 text-sm opacity-60 hover:opacity-100 transition">Cancel</button>
          </div>
        </form>
      )}

      {loading ? <p className="text-sm opacity-50">Loading...</p> : (
        <ul className="flex flex-col gap-2">
          {items.map((i) => (
            <li key={i.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <span className="font-mono text-xs opacity-50 mr-3">{i.year}</span>
                <span className="font-medium">{i.title}</span>
                {i.type && <span className="ml-2 text-xs opacity-50">{i.type}</span>}
              </div>
              <div className="flex gap-2">
                <button title="Edit" onClick={() => openEdit(i)} className="p-1 rounded hover:bg-white/10"><Pencil size={13} /></button>
                <button title="Delete" onClick={() => handleDelete(i.id)} className="p-1 rounded hover:bg-red-500/20 text-red-400"><Trash2 size={13} /></button>
              </div>
            </li>
          ))}
          {items.length === 0 && <li className="text-sm opacity-40 text-center py-6">No items yet.</li>}
        </ul>
      )}
    </div>
  );
}
