"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Eye, Globe } from "lucide-react";

interface Project {
  id: string;
  title: string;
  slug: string;
  status: string;
  is_draft: boolean;
  published_at: string | null;
  description: string;
  long_description: string;
  featured: boolean;
  cover_image: string;
  tech_stack: string[];
  links: Record<string, string>;
}

type FormMode = "hidden" | "create" | "edit";

const EMPTY_FORM: Omit<Project, "id" | "published_at"> = {
  title: "",
  slug: "",
  status: "in-development",
  is_draft: true,
  description: "",
  long_description: "",
  featured: false,
  cover_image: "",
  tech_stack: [],
  links: {},
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<FormMode>("hidden");
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM, tech_stack_raw: "", links_raw: "{}" });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function fetchProjects() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/projects");
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      setProjects(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchProjects(); }, []);

  function openCreate() {
    setEditId(null);
    setForm({ ...EMPTY_FORM, tech_stack_raw: "", links_raw: "{}" });
    setFormMode("create");
  }

  function openEdit(p: Project) {
    setEditId(p.id);
    setForm({
      title: p.title,
      slug: p.slug,
      status: p.status,
      is_draft: p.is_draft,
      description: p.description,
      long_description: p.long_description ?? "",
      featured: p.featured,
      cover_image: p.cover_image ?? "",
      tech_stack: p.tech_stack ?? [],
      links: p.links ?? {},
      tech_stack_raw: (p.tech_stack ?? []).join(", "),
      links_raw: JSON.stringify(p.links ?? {}, null, 2),
    });
    setFormMode("edit");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    let links: Record<string, string> = {};
    try { links = JSON.parse(form.links_raw); } catch { /* keep empty */ }
    const payload = {
      title: form.title,
      slug: form.slug || undefined,
      description: form.description,
      long_description: form.long_description,
      status: form.status,
      featured: form.featured,
      cover_image: form.cover_image,
      tech_stack: form.tech_stack_raw.split(",").map((s) => s.trim()).filter(Boolean),
      links,
      is_draft: form.is_draft,
    };

    const url = formMode === "edit" ? `/api/admin/projects/${editId}` : "/api/admin/projects";
    const method = formMode === "edit" ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Save failed");
      return;
    }
    setFormMode("hidden");
    fetchProjects();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (!res.ok) { setError("Delete failed"); return; }
    setConfirmDelete(null);
    fetchProjects();
  }

  async function requestPreview(id: string) {
    await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "preview" }),
    });
    fetchProjects();
  }

  async function publishProject(id: string) {
    await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_draft: false, published_at: new Date().toISOString(), status: "active" }),
    });
    fetchProjects();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm transition"
        >
          <Plus size={14} /> New Project
        </button>
      </div>

      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}

      {/* Form */}
      {formMode !== "hidden" && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-white/10 bg-white/5 p-6 flex flex-col gap-4"
        >
          <h2 className="font-semibold">{formMode === "create" ? "New Project" : "Edit Project"}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Title" required>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Slug (auto-generated if blank)">
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} placeholder="my-project" />
            </Field>
            <Field label="Description" required className="sm:col-span-2">
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Long Description" className="sm:col-span-2">
              <textarea rows={5} value={form.long_description} onChange={(e) => setForm({ ...form, long_description: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputCls}>
                <option value="in-development">In Development</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </Field>
            <Field label="Cover Image URL">
              <input value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Tech Stack (comma-separated)" className="sm:col-span-2">
              <input value={form.tech_stack_raw} onChange={(e) => setForm({ ...form, tech_stack_raw: e.target.value })} className={inputCls} placeholder="React, TypeScript, Supabase" />
            </Field>
            <Field label="Links (JSON)" className="sm:col-span-2">
              <textarea rows={3} value={form.links_raw} onChange={(e) => setForm({ ...form, links_raw: e.target.value })} className={inputCls} placeholder='{"github": "https://...", "live": "https://..."}' />
            </Field>
            <div className="flex items-center gap-2">
              <input
                id="is_draft"
                type="checkbox"
                checked={form.is_draft}
                onChange={(e) => setForm({ ...form, is_draft: e.target.checked })}
                className="w-4 h-4"
              />
              <label htmlFor="is_draft" className="text-sm">Is Draft</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="featured"
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4"
              />
              <label htmlFor="featured" className="text-sm">Featured</label>
            </div>
          </div>
          <div className="flex gap-3 mt-2">
            <button type="submit" className="rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 text-sm transition">
              Save
            </button>
            <button type="button" onClick={() => setFormMode("hidden")} className="rounded-lg border border-white/10 px-4 py-2 text-sm opacity-60 hover:opacity-100 transition">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      {loading ? (
        <p className="text-sm opacity-50">Loading...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10 bg-white/5">
              <tr>
                {["Title", "Slug", "Status", "Draft", "Published", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide opacity-50">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/3 transition">
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 font-mono text-xs opacity-60">{p.slug}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full px-2 py-0.5 text-xs border border-white/10 bg-white/5">{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">{p.is_draft ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-xs opacity-60">{p.published_at ? new Date(p.published_at).toLocaleDateString() : "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {p.is_draft && p.status !== "preview" && (
                        <button title="Request Preview" onClick={() => requestPreview(p.id)} className="p-1 rounded hover:bg-white/10 transition">
                          <Eye size={14} />
                        </button>
                      )}
                      {p.is_draft && (
                        <button title="Publish" onClick={() => publishProject(p.id)} className="p-1 rounded hover:bg-white/10 transition">
                          <Globe size={14} />
                        </button>
                      )}
                      <button title="Edit" onClick={() => openEdit(p)} className="p-1 rounded hover:bg-white/10 transition">
                        <Pencil size={14} />
                      </button>
                      <button title="Delete" onClick={() => setConfirmDelete(p.id)} className="p-1 rounded hover:bg-red-500/20 text-red-400 transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm opacity-40">No projects yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50" role="dialog" aria-modal="true">
          <div className="rounded-xl border border-white/10 bg-[#1a1d20] p-6 max-w-sm w-full mx-4">
            <h2 className="font-semibold mb-2">Delete project?</h2>
            <p className="text-sm opacity-60 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(confirmDelete)} className="rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 px-4 py-2 text-sm transition">
                Delete
              </button>
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-white/10 px-4 py-2 text-sm opacity-60 hover:opacity-100 transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls = "w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40 transition";

function Field({ label, children, required, className }: { label: string; children: React.ReactNode; required?: boolean; className?: string }) {
  return (
    <div className={`flex flex-col gap-1 ${className ?? ""}`}>
      <label className="text-xs font-medium opacity-60">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
