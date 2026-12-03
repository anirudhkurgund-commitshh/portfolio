"use client";

import { useEffect, useState } from "react";

interface SeoData {
  seo_title: string;
  seo_description: string;
  og_image: string;
}

export default function AdminSeoPage() {
  const [data, setData] = useState<SeoData>({ seo_title: "", seo_description: "", og_image: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/admin/seo")
      .then((r) => r.json())
      .then((json) => {
        const rows: { key: string; value: string }[] = json.data ?? [];
        const mapped: Partial<SeoData> = {};
        for (const row of rows) {
          if (row.key === "seo_title") mapped.seo_title = row.value;
          if (row.key === "seo_description") mapped.seo_description = row.value;
          if (row.key === "og_image") mapped.og_image = row.value;
        }
        setData((prev) => ({ ...prev, ...mapped }));
      })
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Save failed");
      setSuccess(true);
    } catch { setError("Failed to save"); } finally { setSaving(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-8">SEO Settings</h1>
      {loading ? <p className="text-sm opacity-50">Loading...</p> : (
        <form onSubmit={handleSave} className="flex flex-col gap-4 max-w-2xl">
          {[
            { label: "SEO Title", key: "seo_title", type: "text" },
            { label: "OG Image URL", key: "og_image", type: "text" },
          ].map(({ label, key, type }) => (
            <div key={key} className="flex flex-col gap-1">
              <label htmlFor={key} className="text-sm font-medium opacity-60">{label}</label>
              <input
                id={key}
                type={type}
                value={data[key as keyof SeoData]}
                onChange={(e) => setData({ ...data, [key]: e.target.value })}
                className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40"
              />
            </div>
          ))}
          <div className="flex flex-col gap-1">
            <label htmlFor="seo_description" className="text-sm font-medium opacity-60">SEO Description</label>
            <textarea
              id="seo_description"
              rows={3}
              value={data.seo_description}
              onChange={(e) => setData({ ...data, seo_description: e.target.value })}
              className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm outline-none focus:border-white/40"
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
