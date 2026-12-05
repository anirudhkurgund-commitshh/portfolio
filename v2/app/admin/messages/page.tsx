"use client";

import { useEffect, useState } from "react";
import { Mail, MailOpen, X } from "lucide-react";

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
  const [selected, setSelected] = useState<Message | null>(null);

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

  async function openMessage(msg: Message) {
    setSelected(msg);
    if (!msg.read) {
      await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: msg.id, read: true }),
      });
      fetchMessages();
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-8">Messages</h1>
      {error && <p className="text-red-400 text-sm mb-4" role="alert">{error}</p>}

      {/* Message detail modal */}
      {selected && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{ background: "#1a1d21", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "2rem", maxWidth: "540px", width: "100%", position: "relative" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              style={{ position: "absolute", top: "1rem", right: "1rem", background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer" }}
            >
              <X size={18} />
            </button>
            <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: "0.5rem" }}>From</p>
            <p style={{ fontWeight: 600, marginBottom: "0.25rem", color: "#e8e8e0" }}>{selected.name}</p>
            <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.4)", marginBottom: "1.5rem" }}>{selected.email}</p>
            <p style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: "0.5rem" }}>Message</p>
            <p style={{ color: "#e8e8e0", lineHeight: 1.7, whiteSpace: "pre-wrap", marginBottom: "1.5rem" }}>{selected.message}</p>
            <p style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.3)" }}>{new Date(selected.created_at).toLocaleString()}</p>
            <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem" }}>
              <a
                href={`mailto:${selected.email}`}
                style={{ padding: "0.5rem 1rem", background: "rgba(99,206,196,0.15)", border: "1px solid rgba(99,206,196,0.3)", borderRadius: "6px", color: "#63cec4", fontSize: "0.85rem", textDecoration: "none" }}
              >
                Reply via Email
              </a>
              <button
                onClick={() => { toggleRead(selected); setSelected(null); }}
                style={{ padding: "0.5rem 1rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "6px", color: "rgba(255,255,255,0.5)", fontSize: "0.85rem", cursor: "pointer" }}
              >
                {selected.read ? "Mark Unread" : "Mark Read"}
              </button>
            </div>
          </div>
        </div>
      )}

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
                <tr
                  key={m.id}
                  className={`border-b border-white/5 hover:bg-white/3 transition cursor-pointer ${m.read ? "opacity-50" : ""}`}
                  onClick={() => openMessage(m)}
                >
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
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
