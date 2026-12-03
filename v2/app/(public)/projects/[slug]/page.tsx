import type { Metadata } from "next";
import { notFound } from "next/navigation";

// ── Static project data (mirrors ProjectsSection) ─────────────────────────
// When CMS is fully wired, this will fetch from Supabase.
// For now static data ensures the case study pages render correctly.

interface CaseStudy {
  slug: string;
  title: string;
  tagline: string;
  year: string;
  role: string;
  status: string;
  statusLabel: string;
  description: string;
  challenge: string;
  outcome: string;
  tech: string[];
  features: string[];
  accentColor: string;
  links: { label: string; href: string }[];
}

const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "nexledger",
    title: "NexLedger",
    tagline: "Personal finance, offline-first.",
    year: "2023",
    role: "Solo — Android Development, Product Design",
    status: "completed",
    statusLabel: "Live on Play Store",
    description:
      "A personal finance management Android app that helps users track income, expenses and budgets with an intuitive dashboard. Features transaction categorisation, monthly reports, local data storage and an offline-first architecture — no account required.",
    challenge:
      "Most finance apps require cloud accounts and constant connectivity, creating friction for users who want simple, private money tracking. The challenge was to build a fully-featured finance tool that works entirely on-device without sacrificing usability.",
    outcome:
      "NexLedger launched on the Google Play Store in 2023, completing the full product cycle from idea to live users. The offline-first architecture means zero backend costs and complete user privacy.",
    tech: ["Android", "Java", "Kotlin", "SQLite", "MVVM", "Room Database", "Material Design"],
    features: [
      "Transaction tracking — income and expenses with categories",
      "Monthly budget reports with visual breakdowns",
      "Offline-first — all data stored locally on device",
      "No account required — zero friction onboarding",
      "MVVM architecture with Room database",
      "Material Design UI for familiar Android experience",
    ],
    accentColor: "#B6F09C",
    links: [
      { label: "Play Store", href: "https://play.google.com/store" },
    ],
  },
  {
    slug: "sutra",
    title: "Sutra",
    tagline: "Society management, reimagined.",
    year: "2024–Present",
    role: "Solo — Full-Stack Development, Product Strategy",
    status: "in-development",
    statusLabel: "In Development",
    description:
      "A society management platform built to digitise the operations of residential communities. Covers resident onboarding, maintenance request tracking, notice boards, visitor management and committee communications — replacing WhatsApp groups and paper registers.",
    challenge:
      "Residential societies in India still rely on WhatsApp groups and paper registers for critical operations — maintenance tracking, visitor logs, resident directories and committee communication. This creates chaos, lost records and no accountability. Building a product that replaces these habits required understanding real operations, not just technology.",
    outcome:
      "Sutra is actively in development with a working platform covering core society operations. The architecture is multi-tenant, designed to serve multiple residential communities from a single deployment.",
    tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "React", "PostgreSQL"],
    features: [
      "Resident onboarding and directory management",
      "Maintenance request tracking with status updates",
      "Digital notice board replacing WhatsApp broadcasts",
      "Visitor management and entry logs",
      "Committee communication tools",
      "Multi-tenant architecture for multiple societies",
    ],
    accentColor: "#D5FF00",
    links: [],
  },
];

// ── Metadata ────────────────────────────────────────────────────────────────

export async function generateStaticParams() {
  return CASE_STUDIES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const study = CASE_STUDIES.find((s) => s.slug === params.slug);
  if (!study) return { title: "Project Not Found" };

  return {
    title: `${study.title} — ${study.tagline}`,
    description: study.description,
    openGraph: {
      title: `${study.title} — Anirudh Kurgund`,
      description: study.description,
      url: `https://anirudhkurgund.dpdns.org/projects/${study.slug}`,
      type: "website",
    },
    alternates: {
      canonical: `https://anirudhkurgund.dpdns.org/projects/${study.slug}`,
    },
  };
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const study = CASE_STUDIES.find((s) => s.slug === params.slug);
  if (!study) notFound();

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#111315",
        color: "#F1F0E8",
        paddingTop: "5rem",
      }}
    >
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "clamp(3rem, 8vw, 7rem) clamp(1.5rem, 6vw, 5rem) clamp(2rem, 5vw, 4rem)",
        }}
      >
        {/* Back link */}
        <a
          href="/#projects"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.65rem",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "rgba(241,240,232,0.35)",
            textDecoration: "none",
            marginBottom: "3rem",
            transition: "color 0.2s",
          }}
        >
          <span aria-hidden="true">&#8592;</span> All Projects
        </a>

        {/* Year + status */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
          <span
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: `${study.accentColor}60`,
            }}
          >
            {study.year}
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.6rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: study.accentColor,
              padding: "0.2rem 0.6rem",
              border: `1px solid ${study.accentColor}30`,
              borderRadius: "2px",
            }}
          >
            {study.statusLabel}
          </span>
        </div>

        {/* Title */}
        <h1
          style={{
            fontFamily: "var(--font-display, Georgia, serif)",
            fontSize: "clamp(3rem, 8vw, 7rem)",
            fontWeight: 700,
            color: "#F1F0E8",
            letterSpacing: "-0.03em",
            lineHeight: 1.0,
            margin: "0 0 1rem",
          }}
        >
          {study.title}
        </h1>

        {/* Tagline */}
        <p
          style={{
            fontFamily: "var(--font-sans, system-ui)",
            fontSize: "clamp(1.1rem, 2vw, 1.4rem)",
            color: study.accentColor,
            margin: "0 0 2rem",
            fontWeight: 500,
          }}
        >
          {study.tagline}
        </p>

        {/* Role */}
        <p
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.72rem",
            letterSpacing: "0.08em",
            color: "rgba(241,240,232,0.35)",
            margin: 0,
          }}
        >
          {study.role}
        </p>
      </section>

      {/* ── Visual placeholder ────────────────────────────────────────── */}
      <section
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "0 clamp(1.5rem, 6vw, 5rem) clamp(3rem, 6vw, 5rem)",
        }}
      >
        <div
          style={{
            width: "100%",
            paddingBottom: "56.25%",
            position: "relative",
            overflow: "hidden",
            borderRadius: "2px",
            backgroundColor: "#0d0f11",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(135deg, #0d1208 0%, #111315 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-display, Georgia, serif)",
                fontSize: "clamp(4rem, 10vw, 9rem)",
                fontWeight: 700,
                color: `${study.accentColor}08`,
                letterSpacing: "-0.04em",
                lineHeight: 1,
              }}
            >
              {study.title}
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: "0.6rem",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: `${study.accentColor}30`,
              }}
            >
              Screenshots pending upload
            </span>
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              border: `1px solid ${study.accentColor}12`,
              borderRadius: "2px",
              pointerEvents: "none",
            }}
          />
        </div>
      </section>

      {/* ── Content ───────────────────────────────────────────────────── */}
      <section
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "0 clamp(1.5rem, 6vw, 5rem) clamp(5rem, 10vw, 9rem)",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "clamp(3rem, 6vw, 6rem)",
        }}
        className="case-study-grid"
      >
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
          {/* Overview */}
          <div>
            <h2 style={sectionHeading(study.accentColor)}>Overview</h2>
            <p style={bodyText}>{study.description}</p>
          </div>

          {/* Challenge */}
          <div>
            <h2 style={sectionHeading(study.accentColor)}>The Challenge</h2>
            <p style={bodyText}>{study.challenge}</p>
          </div>

          {/* Outcome */}
          <div>
            <h2 style={sectionHeading(study.accentColor)}>Outcome</h2>
            <p style={bodyText}>{study.outcome}</p>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
          {/* Features */}
          <div>
            <h2 style={sectionHeading(study.accentColor)}>Features</h2>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {study.features.map((f) => (
                <li
                  key={f}
                  style={{
                    fontFamily: "var(--font-sans, system-ui)",
                    fontSize: "0.9rem",
                    lineHeight: 1.6,
                    color: "rgba(241,240,232,0.65)",
                    paddingLeft: "1rem",
                    borderLeft: `2px solid ${study.accentColor}30`,
                  }}
                >
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Tech stack */}
          <div>
            <h2 style={sectionHeading(study.accentColor)}>Technologies</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {study.tech.map((t) => (
                <span
                  key={t}
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.65rem",
                    letterSpacing: "0.08em",
                    color: "rgba(241,240,232,0.5)",
                    padding: "0.3rem 0.75rem",
                    border: "1px solid rgba(241,240,232,0.1)",
                    borderRadius: "2px",
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Links */}
          {study.links.length > 0 && (
            <div>
              <h2 style={sectionHeading(study.accentColor)}>Links</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {study.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontFamily: "var(--font-sans, system-ui)",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      letterSpacing: "0.05em",
                      color: study.accentColor,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.4rem",
                      transition: "opacity 0.2s",
                    }}
                  >
                    {link.label} <span aria-hidden="true">&#8599;</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Mobile grid */}
      <style>{`
        @media (max-width: 768px) {
          .case-study-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}

// ── Style helpers ────────────────────────────────────────────────────────────

function sectionHeading(accent: string): React.CSSProperties {
  return {
    fontFamily: "var(--font-mono, monospace)",
    fontSize: "0.65rem",
    letterSpacing: "0.2em",
    textTransform: "uppercase" as const,
    color: `${accent}70`,
    marginBottom: "1rem",
    marginTop: 0,
  };
}

const bodyText: React.CSSProperties = {
  fontFamily: "var(--font-sans, system-ui)",
  fontSize: "clamp(0.9rem, 1.1vw, 0.95rem)",
  lineHeight: 1.8,
  color: "rgba(241,240,232,0.65)",
  margin: 0,
};
