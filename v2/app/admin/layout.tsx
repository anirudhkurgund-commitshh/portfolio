"use client";

import {
  LayoutDashboard, FolderOpen, User, Wrench, Clock, Hammer,
  Map, MessageSquare, BarChart2, Settings, HardDrive, Image,
  Monitor, LogOut, FileText, Lightbulb,
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import AdminFetchPatch from "@/components/admin/AdminFetchPatch";

const NAV_ITEMS = [
  { href: "/admin/dashboard",          label: "Dashboard",          Icon: LayoutDashboard },
  { href: "/admin/projects",           label: "Projects",           Icon: FolderOpen },
  { href: "/admin/about",              label: "About",              Icon: User },
  { href: "/admin/skills",             label: "Skills",             Icon: Wrench },
  { href: "/admin/timeline",           label: "Timeline",           Icon: Clock },
  { href: "/admin/currently-building", label: "Currently Building", Icon: Hammer },
  { href: "/admin/behind-the-screen",  label: "Behind the Screen",  Icon: Monitor },
  { href: "/admin/notes",              label: "A Note From Me",     Icon: FileText },
  { href: "/admin/ideas",              label: "Idea Vault",          Icon: Lightbulb },
  { href: "/admin/explorer-map",       label: "Explorer Map",        Icon: Map },
  { href: "/admin/messages",           label: "Messages",           Icon: MessageSquare },
  { href: "/admin/analytics",          label: "Analytics",          Icon: BarChart2 },
  { href: "/admin/seo",                label: "SEO / Theme",        Icon: Settings },
  { href: "/admin/backup",             label: "Backup",             Icon: HardDrive },
  { href: "/admin/media",              label: "Media",              Icon: Image },
] as const;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE", credentials: "include" });
    router.push("/");
  }

  // Don't show sidebar on login page
  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage) {
    return (
      <div style={{ background: "#0a0f1e", minHeight: "100vh" }}>
        <AdminFetchPatch />
        {children}
      </div>
    );
  }

  return (
    <div className="admin-panel flex min-h-screen" style={{ background: "#111315", color: "#e8e8e0" }}>
      <AdminFetchPatch />

      {/* Sidebar */}
      <aside
        className="w-56 shrink-0 flex flex-col border-r border-white/10 py-6 px-3"
        aria-label="Admin navigation"
        style={{ position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}
      >
        {/* Logo */}
        <div className="px-3 pb-5 flex items-center justify-between">
          <a
            href="/"
            className="text-xs font-semibold uppercase tracking-widest opacity-40 hover:opacity-80 transition"
            title="Go to home page"
          >
            AK
          </a>
          <a
            href="/"
            className="text-xs opacity-30 hover:opacity-70 transition"
            title="View website"
          >
            &#8599; Site
          </a>
        </div>

        {/* Nav links */}
        <nav className="flex flex-col gap-0.5 flex-1">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                style={{
                  backgroundColor: active ? "rgba(255,255,255,0.08)" : "transparent",
                  color: active ? "#e8e8e0" : "rgba(232,232,224,0.55)",
                }}
              >
                <Icon size={15} strokeWidth={1.5} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Logout button */}
        <div className="mt-4 pt-4 border-t border-white/10 px-1">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-red-500/10 hover:text-red-400"
            style={{ color: "rgba(232,232,224,0.4)" }}
          >
            <LogOut size={15} strokeWidth={1.5} aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto px-8 py-8">{children}</main>
    </div>
  );
}
