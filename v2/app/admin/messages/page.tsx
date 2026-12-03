"use client";

import { useEffect, useState } from "react";
import { Mail, MailOpen } from "lucide-react";

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
  read: boolean;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchMessages() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages");
      const json = await res.json();
      setMessages(json.data ?? []);
    } catch { setError("Failed to load"); } finally { setLoading(false); }
  }

  useEffect(() => { fetchMessages(); }, []);

  async function toggleRead(msg: Message) {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: msg.id, read: !msg.read }),
    });
    if (!res.ok) { setError("Update failed"); return; }
    fetchMessages();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-8">Messages</h1>
      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}
      {loading ? <p className="text-sm opacity-50">Loading...</p> : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10 bg-white/5">
              <tr>
                {["", "Name", "Email", "Message", "Date", "Read"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide opacity-50">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {messages.map((m) => (
                <tr key={m.id} className={`border-b border-white/5 hover:bg-white/3 transition ${m.read ? "opacity-50" : ""}`}>
                  <td className="px-4 py-3">
                    <button title={m.read ? "Mark unread" : "Mark read"} onClick={() => toggleRead(m)} className="p-1 rounded hover:bg-white/10">
                      {m.read ? <MailOpen size={14} /> : <Mail size={14} />}
                    </button>
                  </td>
                  <td className="px-4 py-3 font-medium">{m.name}</td>
                  <td className="px-4 py-3 text-xs">{m.email}</td>
                  <td className="px-4 py-3 text-xs max-w-sm truncate opacity-70">{m.message}</td>
                  <td className="px-4 py-3 text-xs opacity-50">{new Date(m.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-xs">{m.read ? "Yes" : "No"}</td>
                </tr>
              ))}
              {messages.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm opacity-40">No messages yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
