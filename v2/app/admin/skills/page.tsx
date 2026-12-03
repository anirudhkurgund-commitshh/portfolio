"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Skill {
  id: string;
  name: string;
  category: string;
  level: "experienced" | "familiar" | "learning";
  order: number;
}

const LEVELS = ["experienced", "familiar", "learning"] as const;

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", category: "", level: "experienced" as Skill["level"], order: 0 });

  async function fetchSkills() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/skills");
      const json = await res.json();
      setSkills(json.data ?? []);
    } catch { setError("Failed to load"); } finally { setLoading(false); }
  }

  useEffect(() => { fetchSkills(); }, []);

  function openCreate() {
    setEditId(null);
    setForm({ name: "", category: "", level: "experienced", order: 0 });
    setShowForm(true);
  }

  function openEdit(s: Skill) {
    setEditId(s.id);
    setForm({ name: s.name, category: s.category, level: s.level, order: s.order });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const method = editId ? "PATCH" : "POST";
    const body = editId ? { id: editId, ...form } : form;
    const res = await fetch("/api/admin/skills", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) { setError("Save failed"); return; }
    setShowForm(false);
    fetchSkills();
  }

  async function handleDelete(id: string) {
    const res = await fetch("/api/admin/skills", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) { setError("Delete failed"); return; }
    fetchSkills();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Skills</h1>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm transition">
          <Plus size={14} /> Add Skill
        </button>
      </div>
      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3 max-w-md">
          <h2 className="font-semibold text-sm">{editId ? "Edit Skill" : "New Skill"}</h2>
          {[
            { label: "Name", key: "name", type: "text" },
            { label: "Category", key: "category", type: "text" },
            { label: "Order", key: "order", type: "number" },
          ].map(({ label, key, type }) => (
            <div key={key} className="flex flex-col gap-1">
              <label className="text-xs opacity-60">{label}</label>
              <input
                type={type}
                required={key !== "order"}
                value={String(form[key as keyof typeof form])}
                onChange={(e) => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) : e.target.value })}
                className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40"
              />
            </div>
          ))}
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-60">Level</label>
            <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value as Skill["level"] })} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none">
              {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-2 text-sm transition">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-white/10 px-4 py-2 text-sm opacity-60 hover:opacity-100 transition">Cancel</button>
          </div>
        </form>
      )}

      {loading ? <p className="text-sm opacity-50">Loading...</p> : (
        <ul className="flex flex-col gap-2">
          {skills.map((s) => (
            <li key={s.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <span className="font-medium">{s.name}</span>
                <span className="ml-2 text-xs opacity-50">{s.category}</span>
                <span className="ml-2 text-xs rounded-full border border-white/10 px-2 py-0.5">{s.level}</span>
              </div>
              <div className="flex gap-2">
                <button title="Edit" onClick={() => openEdit(s)} className="p-1 rounded hover:bg-white/10"><Pencil size={13} /></button>
                <button title="Delete" onClick={() => handleDelete(s.id)} className="p-1 rounded hover:bg-red-500/20 text-red-400"><Trash2 size={13} /></button>
              </div>
            </li>
          ))}
          {skills.length === 0 && <li className="text-sm opacity-40 text-center py-6">No skills yet.</li>}
        </ul>
      )}
    </div>
  );
}
