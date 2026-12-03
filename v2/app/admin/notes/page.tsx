"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Check, X } from "lucide-react";

interface Note {
  id: string;
  content: string;
  optional_title: string | null;
  optional_signature: string | null;
  published: boolean;
  show_date: boolean;
  note_date: string | null;
  updated_at: string;
}

const EMPTY = {
  content: "", optional_title: "", optional_signature: "",
  published: false, show_date: true, note_date: "",
};

export default function AdminNotesPage() {
  const [notes, setNotes]     = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId]   = useState<string | "new" | null>(null);
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/notes");
    const json = await res.json();
    setNotes(json.data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function startEdit(note: Note) {
    setEditId(note.id);
    setForm({
      content: note.content,
      optional_title: note.optional_title ?? "",
      optional_signature: note.optional_signature ?? "",
      published: note.published,
      show_date: note.show_date,
      note_date: note.note_date ?? "",
    });
  }

  async function save() {
    if (!form.content.trim()) { setError("Content is required"); return; }
    setSaving(true); setError(null);
    const payload = {
      ...form,
      optional_title: form.optional_title || null,
      optional_signature: form.optional_signature || null,
      note_date: form.note_date || null,
    };
    const res = editId === "new"
      ? await fetch("/api/admin/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/notes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...payload }) });
    if (!res.ok) { const j = await res.json(); setError(j.error ?? "Save failed"); setSaving(false); return; }
    setSuccess(editId === "new" ? "Note created." : "Note updated.");
    setEditId(null);
    setSaving(false);
    load();
  }

  async function del(id: string) {
    if (!confirm("Delete this note?")) return;
    await fetch("/api/admin/notes", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    setSuccess("Note deleted.");
    load();
  }

  async function togglePublish(note: Note) {
    await fetch("/api/admin/notes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: note.id, published: !note.published }) });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold">A Note From Me</h1>
          <p className="text-sm opacity-40 mt-1">Only one published note is shown publicly at a time.</p>
        </div>
        <button onClick={() => { setEditId("new"); setForm(EMPTY); }}
          className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm transition">
          <Plus size={14} /> New Note
        </button>
      </div>

      {error   && <p className="text-red-400 text-sm mb-4 p-3 rounded border border-red-500/20 bg-red-500/5">{error} <button className="ml-2 opacity-50" onClick={() => setError(null)}>&#x2715;</button></p>}
      {success && <p className="text-green-400 text-sm mb-4 p-3 rounded border border-green-500/20 bg-green-500/5">{success} <button className="ml-2 opacity-50" onClick={() => setSuccess(null)}>&#x2715;</button></p>}

      {editId !== null && (
        <div className="rounded-xl border border-white/15 bg-white/5 p-6 mb-8">
          <h2 className="text-base font-semibold mb-5">{editId === "new" ? "New Note" : "Edit Note"}</h2>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Title (optional)</label>
              <input value={form.optional_title} onChange={e => setForm(p => ({ ...p, optional_title: e.target.value }))}
                className="rounded bg-white/8 border border-white/15 px-3 py-2 text-sm" placeholder="A Small Thought" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs opacity-50 uppercase tracking-widest">Content *</label>
              <textarea rows={5} value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                className="rounded bg-white/8 border border-white/15 px-3 py-2 text-sm resize-none" placeholder="Write your note here..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs opacity-50 uppercase tracking-widest">Signature (optional)</label>
                <input value={form.optional_signature} onChange={e => setForm(p => ({ ...p, optional_signature: e.target.value }))}
                  className="rounded bg-white/8 border border-white/15 px-3 py-2 text-sm" placeholder="— Anirudh" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs opacity-50 uppercase tracking-widest">Date (optional)</label>
                <input type="date" value={form.note_date} onChange={e => setForm(p => ({ ...p, note_date: e.target.value }))}
                  className="rounded bg-white/8 border border-white/15 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.published} onChange={e => setForm(p => ({ ...p, published: e.target.checked }))} />
                Published
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.show_date} onChange={e => setForm(p => ({ ...p, show_date: e.target.checked }))} />
                Show date
              </label>
            </div>
            <div className="flex gap-3 mt-2">
              <button onClick={save} disabled={saving} className="flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-4 py-2 text-sm font-medium transition disabled:opacity-50">
                <Check size={13} /> {saving ? "Saving..." : "Save"}
              </button>
              <button onClick={() => setEditId(null)} className="flex items-center gap-1.5 rounded-lg border border-white/10 px-4 py-2 text-sm opacity-60 hover:opacity-100 transition">
                <X size={13} /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? <p className="text-sm opacity-40">Loading...</p> : (
        <div className="flex flex-col gap-2">
          {notes.map(note => (
            <div key={note.id} className="flex items-start gap-3 rounded-lg border border-white/8 bg-white/3 px-4 py-4">
              <div className="flex-1 min-w-0">
                {note.optional_title && <p className="text-xs opacity-40 mb-1 font-mono uppercase tracking-widest">{note.optional_title}</p>}
                <p className="text-sm leading-relaxed line-clamp-2 opacity-80">{note.content}</p>
                <p className="text-xs opacity-30 mt-1 font-mono">Updated {new Date(note.updated_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {note.published && <span className="text-xs text-green-400/70 border border-green-400/20 px-1.5 py-0.5 rounded mr-1">Live</span>}
                <button onClick={() => togglePublish(note)} className="p-1.5 rounded hover:bg-white/8 opacity-40 hover:opacity-100 transition" title={note.published ? "Unpublish" : "Publish"}>
                  {note.published ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
                <button onClick={() => startEdit(note)} className="p-1.5 rounded hover:bg-white/8 opacity-40 hover:opacity-100 transition"><Pencil size={13} /></button>
                <button onClick={() => del(note.id)} className="p-1.5 rounded text-red-400/60 hover:text-red-400 hover:bg-red-500/10 opacity-60 hover:opacity-100 transition"><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {notes.length === 0 && <p className="text-sm opacity-30 text-center py-12">No notes yet.</p>}
        </div>
      )}
    </div>
  );
}
