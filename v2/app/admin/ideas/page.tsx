"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

type IdeaStatus = "raw" | "exploring" | "shelved";

interface Idea {
  id: string;
  title: string;
  description: string;
  status: IdeaStatus;
  category: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

const STATUS_LABELS: Record<IdeaStatus, string> = {
  raw: "Raw Idea",
  exploring: "Exploring",
  shelved: "Shelved",
};

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "raw" as IdeaStatus,
  category: "",
  is_public: true,
};

export default function IdeasAdminPage() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadIdeas() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/ideas", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load ideas");
      const json = await res.json();
      setIdeas(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadIdeas(); }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowForm(true);
  }

  function openEdit(idea: Idea) {
    setEditingId(idea.id);
    setForm({
      title: idea.title,
      description: idea.description,
      status: idea.status,
      category: idea.category,
      is_public: idea.is_public,
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/ideas/${editingId}`, {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to update idea");
      } else {
        const res = await fetch("/api/admin/ideas", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (!res.ok) throw new Error("Failed to create idea");
      }
      closeForm();
      await loadIdeas();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this idea?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/ideas/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete idea");
      await loadIdeas();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setDeletingId(null);
    }
  }

  async function togglePublic(idea: Idea) {
    try {
      const res = await fetch(`/api/admin/ideas/${idea.id}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_public: !idea.is_public }),
      });
      if (!res.ok) throw new Error("Failed to update idea");
      await loadIdeas();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Idea Vault</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          style={{ background: "#A78BFA22", color: "#A78BFA", border: "1px solid #A78BFA44" }}
        >
          <Plus size={15} strokeWidth={1.5} />
          New Idea
        </button>
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-6" role="alert">{error}</p>
      )}

      {/* Form / Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="w-full max-w-lg rounded-xl p-6"
            style={{ background: "#1a1d20", border: "1px solid rgba(255,255,255,0.1)" }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">
                {editingId ? "Edit Idea" : "New Idea"}
              </h2>
              <button onClick={closeForm} className="opacity-50 hover:opacity-100 transition">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs opacity-50 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg px-3 py-2 text-sm"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#e8e8e0" }}
                />
              </div>

              <div>
                <label className="block text-xs opacity-50 mb-1">Description</label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg px-3 py-2 text-sm resize-none"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#e8e8e0" }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs opacity-50 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as IdeaStatus })}
                    className="w-full rounded-lg px-3 py-2 text-sm"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#e8e8e0" }}
                  >
                    <option value="raw">Raw Idea</option>
                    <option value="exploring">Exploring</option>
                    <option value="shelved">Shelved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs opacity-50 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg px-3 py-2 text-sm"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#e8e8e0" }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_public"
                  checked={form.is_public}
                  onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="is_public" className="text-sm opacity-70">Public (visible on site)</label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 text-sm rounded-lg opacity-50 hover:opacity-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg font-medium transition"
                  style={{ background: "#A78BFA22", color: "#A78BFA", border: "1px solid #A78BFA44" }}
                >
                  <Check size={14} />
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <p className="text-sm opacity-50">Loading...</p>
      ) : ideas.length === 0 ? (
        <p className="text-sm opacity-40">No ideas yet. Click New Idea to add one.</p>
      ) : (
        <div className="rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)" }}>
                <th className="text-left px-4 py-3 font-medium opacity-50 text-xs uppercase tracking-wide">Title</th>
                <th className="text-left px-4 py-3 font-medium opacity-50 text-xs uppercase tracking-wide">Description</th>
                <th className="text-left px-4 py-3 font-medium opacity-50 text-xs uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 font-medium opacity-50 text-xs uppercase tracking-wide">Category</th>
                <th className="text-left px-4 py-3 font-medium opacity-50 text-xs uppercase tracking-wide">Public</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {ideas.map((idea) => (
                <tr
                  key={idea.id}
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                >
                  <td className="px-4 py-3 font-medium" style={{ maxWidth: "180px" }}>
                    <span className="block truncate">{idea.title}</span>
                  </td>
                  <td className="px-4 py-3 opacity-60" style={{ maxWidth: "240px" }}>
                    <span className="block truncate">
                      {idea.description.length > 80
                        ? idea.description.slice(0, 80) + "…"
                        : idea.description}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-block text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background:
                          idea.status === "raw"
                            ? "rgba(167,139,250,0.15)"
                            : idea.status === "exploring"
                            ? "rgba(96,165,250,0.15)"
                            : "rgba(100,116,139,0.2)",
                        color:
                          idea.status === "raw"
                            ? "#A78BFA"
                            : idea.status === "exploring"
                            ? "#60A5FA"
                            : "#94a3b8",
                      }}
                    >
                      {STATUS_LABELS[idea.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 opacity-60 text-xs">{idea.category}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => togglePublic(idea)}
                      title={idea.is_public ? "Public — click to make private" : "Private — click to make public"}
                      className="transition"
                      style={{ color: idea.is_public ? "#4ade80" : "rgba(255,255,255,0.3)" }}
                    >
                      <Check size={15} strokeWidth={2} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => openEdit(idea)}
                        className="opacity-40 hover:opacity-100 transition"
                        title="Edit"
                      >
                        <Pencil size={14} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => handleDelete(idea.id)}
                        disabled={deletingId === idea.id}
                        className="opacity-40 hover:opacity-100 hover:text-red-400 transition"
                        title="Delete"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
