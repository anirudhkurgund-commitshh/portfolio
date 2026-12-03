"use client";

import { useState } from "react";
import { Download } from "lucide-react";

export default function AdminBackupPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError((json as { error?: string }).error ?? "Backup failed");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError("Download failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Backup</h1>
      <p className="text-sm opacity-50 mb-8">
        Download a full JSON export of all database tables. The file can be used to restore data or migrate to a new Supabase project.
      </p>
      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}
      <button
        onClick={handleDownload}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-4 py-2 text-sm transition disabled:opacity-50"
      >
        <Download size={14} />
        {loading ? "Preparing backup..." : "Download Backup"}
      </button>
    </div>
  );
}
