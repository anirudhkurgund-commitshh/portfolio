"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: "visited" | "future";
  description: string;
}

export default function AdminExplorerMapPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", lat: "", lng: "", type: "visited" as "visited" | "future", description: "" });

  async function fetchLocations() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/explorer-locations");
      const json = await res.json();
      setLocations(json.data ?? []);
    } catch { setError("Failed to load"); } finally { setLoading(false); }
  }

  useEffect(() => { fetchLocations(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/explorer-locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, lat: parseFloat(form.lat), lng: parseFloat(form.lng) }),
    });
    if (!res.ok) { setError("Save failed"); return; }
    setShowForm(false);
    setForm({ name: "", lat: "", lng: "", type: "visited", description: "" });
    fetchLocations();
  }

  async function handleDelete(id: string) {
    const res = await fetch("/api/admin/explorer-locations", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (!res.ok) { setError("Delete failed"); return; }
    fetchLocations();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold">Explorer Map Pins</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-2 text-sm transition">
          <Plus size={14} /> Add Pin
        </button>
      </div>
      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3 max-w-md">
          <h2 className="font-semibold text-sm">New Pin</h2>
          {[
            { label: "Name", key: "name", type: "text" },
            { label: "Latitude", key: "lat", type: "text" },
            { label: "Longitude", key: "lng", type: "text" },
          ].map(({ label, key, type }) => (
            <div key={key} className="flex flex-col gap-1">
              <label className="text-xs opacity-60">{label}</label>
              <input
                type={type}
                required
                value={form[key as keyof typeof form] as string}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40"
              />
            </div>
          ))}
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-60">Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "visited" | "future" })} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none">
              <option value="visited">Visited</option>
              <option value="future">Future</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-60">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40" />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-2 text-sm transition">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-white/10 px-4 py-2 text-sm opacity-60 hover:opacity-100 transition">Cancel</button>
          </div>
        </form>
      )}

      {loading ? <p className="text-sm opacity-50">Loading...</p> : (
        <ul className="flex flex-col gap-2">
          {locations.map((l) => (
            <li key={l.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <span className="font-medium">{l.name}</span>
                <span className="ml-2 text-xs font-mono opacity-50">{l.lat}, {l.lng}</span>
                <span className="ml-2 text-xs rounded-full border border-white/10 px-2 py-0.5">{l.type}</span>
              </div>
              <button title="Delete" onClick={() => handleDelete(l.id)} className="p-1 rounded hover:bg-red-500/20 text-red-400"><Trash2 size={13} /></button>
            </li>
          ))}
          {locations.length === 0 && <li className="text-sm opacity-40 text-center py-6">No pins yet.</li>}
        </ul>
      )}
    </div>
  );
}
