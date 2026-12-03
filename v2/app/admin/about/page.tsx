"use client";

import { useEffect, useState } from "react";

export default function AdminAboutPage() {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/admin/about")
      .then((r) => r.json())
      .then((json) => setValue(json.data?.value ?? ""))
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/admin/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (!res.ok) throw new Error("Save failed");
      setSuccess(true);
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-8">About Content</h1>
      {loading ? (
        <p className="text-sm opacity-50">Loading...</p>
      ) : (
        <form onSubmit={handleSave} className="flex flex-col gap-4 max-w-2xl">
          <div className="flex flex-col gap-1">
            <label htmlFor="about" className="text-sm font-medium opacity-60">About text</label>
            <textarea
              id="about"
              rows={12}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40 transition"
            />
          </div>
          {error && <p className="text-red-400 text-sm" role="alert">{error}</p>}
          {success && <p className="text-green-400 text-sm">Saved successfully.</p>}
          <button type="submit" disabled={saving} className="self-start rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-2 text-sm transition disabled:opacity-50">
            {saving ? "Saving..." : "Save"}
          </button>
        </form>
      )}
    </div>
  );
}
