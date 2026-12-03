"use client";

import { useEffect, useState } from "react";

interface AnalyticsEvent {
  id: string;
  page: string;
  event: string;
  created_at: string;
}

export default function AdminAnalyticsPage() {
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then((json) => setEvents(json.data ?? []))
      .catch(() => setError("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  // Aggregate page view counts
  const pageCounts = events.reduce<Record<string, number>>((acc, ev) => {
    acc[ev.page] = (acc[ev.page] ?? 0) + 1;
    return acc;
  }, {});

  const sortedPages = Object.entries(pageCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-8">Analytics</h1>
      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}
      {loading ? (
        <p className="text-sm opacity-50">Loading...</p>
      ) : (
        <div className="flex flex-col gap-8">
          {/* Page view counts */}
          {sortedPages.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide opacity-50 mb-3">Page Views</h2>
              <ul className="flex flex-col gap-1">
                {sortedPages.map(([page, count]) => (
                  <li key={page} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm">
                    <span className="font-mono opacity-70">{page}</span>
                    <span className="font-semibold">{count}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Recent events */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide opacity-50 mb-3">Recent Events</h2>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-sm">
                <thead className="border-b border-white/10 bg-white/5">
                  <tr>
                    {["Page", "Event", "Date"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide opacity-50">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {events.slice(0, 100).map((ev) => (
                    <tr key={ev.id} className="border-b border-white/5 hover:bg-white/3 transition">
                      <td className="px-4 py-3 font-mono text-xs opacity-70">{ev.page}</td>
                      <td className="px-4 py-3 text-xs">{ev.event}</td>
                      <td className="px-4 py-3 text-xs opacity-50">{new Date(ev.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                  {events.length === 0 && (
                    <tr><td colSpan={3} className="px-4 py-8 text-center text-sm opacity-40">No events yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
