"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderOpen, MessageSquare, Wrench, Clock, Eye, Image, AlertCircle } from "lucide-react";

interface Stats {
  totalProjects: number;
  draftProjects: number;
  unreadMessages: number;
  totalSkills: number;
  totalTimeline: number;
}

interface MediaAsset {
  slot_key: string | null;
  url: string;
  is_active: boolean;
}

const TOTAL_SLOTS = 17; // mirrors SLOT_REGISTRY in media/page.tsx

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [pendingSlots, setPendingSlots] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAll() {
      try {
        const [projectsRes, messagesRes, skillsRes, timelineRes, mediaRes] =
          await Promise.all([
            fetch("/api/admin/projects",  { credentials: "include" }),
            fetch("/api/admin/messages",  { credentials: "include" }),
            fetch("/api/admin/skills",    { credentials: "include" }),
            fetch("/api/admin/timeline",  { credentials: "include" }),
            fetch("/api/admin/media",     { credentials: "include" }),
          ]);

        if (!projectsRes.ok || !messagesRes.ok || !skillsRes.ok || !timelineRes.ok) {
          throw new Error("Failed to fetch stats");
        }

        const [projects, messages, skills, timeline, media] = await Promise.all([
          projectsRes.json(),
          messagesRes.json(),
          skillsRes.json(),
          timelineRes.json(),
          mediaRes.json(),
        ]);

        const projectList: { is_draft: boolean }[] = projects.data ?? [];
        const messageList: { read: boolean }[] = messages.data ?? [];
        const mediaList: MediaAsset[] = media.data ?? [];

        const filledSlots = mediaList.filter(
          (a) => a.slot_key && a.is_active && a.url !== "__pending__"
        ).length;

        setStats({
          totalProjects: projectList.length,
          draftProjects: projectList.filter((p) => p.is_draft).length,
          unreadMessages: messageList.filter((m) => !m.read).length,
          totalSkills: (skills.data ?? []).length,
          totalTimeline: (timeline.data ?? []).length,
        });
        setPendingSlots(TOTAL_SLOTS - filledSlots);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    }
    fetchAll();
  }, []);

  const statCards = stats
    ? [
        { label: "Total Projects", value: stats.totalProjects, Icon: FolderOpen, href: "/admin/projects" },
        { label: "Draft Projects",  value: stats.draftProjects,  Icon: Eye,          href: "/admin/projects" },
        { label: "Unread Messages", value: stats.unreadMessages, Icon: MessageSquare, href: "/admin/messages" },
        { label: "Skills",          value: stats.totalSkills,    Icon: Wrench,        href: "/admin/skills" },
        { label: "Timeline Items",  value: stats.totalTimeline,  Icon: Clock,         href: "/admin/timeline" },
      ]
    : [];

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-8">Dashboard</h1>

      {error && (
        <p className="text-red-400 text-sm mb-6" role="alert">{error}</p>
      )}

      {!stats && !error && (
        <p className="text-sm opacity-50">Loading...</p>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 mb-8">
        {statCards.map(({ label, value, Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="rounded-xl border border-white/10 bg-white/5 p-5 flex flex-col gap-3 hover:bg-white/8 transition-colors"
          >
            <Icon size={20} strokeWidth={1.5} aria-hidden="true" className="opacity-60" />
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs opacity-50 mt-0.5">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Pending assets widget */}
      {pendingSlots !== null && (
        <div
          className={`rounded-xl border p-6 flex items-start justify-between gap-6 ${
            pendingSlots === 0
              ? "border-green-500/20 bg-green-500/5"
              : "border-amber-500/20 bg-amber-500/5"
          }`}
        >
          <div className="flex items-start gap-4">
            <div className={`mt-0.5 ${pendingSlots === 0 ? "text-green-400" : "text-amber-400"}`}>
              {pendingSlots === 0 ? (
                <Image size={22} strokeWidth={1.5} />
              ) : (
                <AlertCircle size={22} strokeWidth={1.5} />
              )}
            </div>
            <div>
              <p className="font-semibold text-sm">
                {pendingSlots === 0
                  ? "All asset slots filled"
                  : `${pendingSlots} asset slot${pendingSlots !== 1 ? "s" : ""} pending`}
              </p>
              <p className="text-xs opacity-50 mt-1">
                {pendingSlots === 0
                  ? "Every section has a real image. Great work."
                  : "Upload photographs and screenshots to complete the website's visual content."}
              </p>
            </div>
          </div>
          {pendingSlots > 0 && (
            <Link
              href="/admin/media"
              className="shrink-0 text-xs font-medium border border-amber-500/30 text-amber-400 rounded-lg px-3 py-1.5 hover:bg-amber-500/10 transition-colors"
            >
              Upload Assets
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
