"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE, STAGGER } from "@/lib/animations/motion";
import { cn } from "@/lib/utils/cn";

interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  role: string;
  status: "completed" | "in-development";
  statusLabel: string;
  tech: string[];
  links: { label: string; href: string }[];
  accentColor: string;
  year: string;
}

const PROJECTS: Project[] = [
  {
    slug: "nexledger",
    title: "NexLedger",
    tagline: "Personal finance, offline-first.",
    description:
      "An Android finance app that helps users track income, expenses and budgets with an intuitive dashboard. Features transaction categorisation, monthly reports, local data storage and an offline-first architecture — no account required.",
    role: "Solo — Android Development, Product Design",
    status: "completed",
    statusLabel: "Live on Play Store",
    tech: ["Android", "Java", "Kotlin", "SQLite", "MVVM"],
    links: [
      { label: "Play Store", href: "https://play.google.com/store" },
    ],
    accentColor: "#B6F09C",
    year: "2023",
  },
  {
    slug: "sutra",
    title: "Sutra",
    tagline: "Society management, reimagined.",
    description:
      "A web platform built to digitise the operations of residential communities. Covers resident onboarding, maintenance request tracking, notice boards, visitor management and committee communications — replacing WhatsApp groups and paper registers.",
    role: "Solo — Full-Stack Development, Product Strategy",
    status: "in-development",
    statusLabel: "In Development",
    tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "React"],
    links: [],
    accentColor: "#D5FF00",
    year: "2024–Present",
  },
];

interface ProjectsSectionProps {
  id?: string;
}

export default function ProjectsSection({ id }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        panelRefs.current.forEach((panel) => {
          if (!panel) return;

          const visual = panel.querySelector<HTMLElement>("[data-visual]");
          const year = panel.querySelector<HTMLElement>("[data-year]");
          const title = panel.querySelector<HTMLElement>("[data-title]");
          const meta = panel.querySelectorAll<HTMLElement>("[data-meta]");
          const tech = panel.querySelectorAll<HTMLElement>("[data-tech]");

          // Visual panel — scale reveal
          if (visual) {
            gsap.from(visual, {
              scale: 1.04,
              opacity: 0,
              duration: DURATION.imageReveal,
              ease: EASE.imageReveal,
              scrollTrigger: { trigger: panel, start: "top 82%", once: true },
            });
          }

          // Year number
          if (year) {
            gsap.from(year, {
              xPercent: -20,
              opacity: 0,
              duration: DURATION.sectionEntrance,
              ease: EASE.out,
              scrollTrigger: { trigger: panel, start: "top 80%", once: true },
            });
          }

          // Title — cinematic
          if (title) {
            gsap.from(title, {
              y: 50,
              opacity: 0,
              duration: DURATION.largeType,
              ease: EASE.cinematic,
              delay: 0.1,
              scrollTrigger: { trigger: panel, start: "top 80%", once: true },
            });
          }

          // Meta lines stagger
          if (meta.length) {
            gsap.from(meta, {
              y: 20,
              opacity: 0,
              duration: DURATION.sectionEntrance,
              ease: EASE.out,
              stagger: STAGGER.items,
              delay: 0.2,
              scrollTrigger: { trigger: panel, start: "top 78%", once: true },
            });
          }

          // Tech tags
          if (tech.length) {
            gsap.from(tech, {
              y: 12,
              opacity: 0,
              duration: 0.5,
              ease: EASE.snap,
              stagger: STAGGER.chars,
              delay: 0.35,
              scrollTrigger: { trigger: panel, start: "top 78%", once: true },
            });
          }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      data-env="neo"
      style={{
        position: "relative",
        width: "100%",
        backgroundColor: "#111315",
        padding: "clamp(5rem, 10vw, 9rem) 0",
        overflow: "hidden",
      }}
    >
      {/* Section header */}
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 clamp(1.5rem, 6vw, 5rem)",
          marginBottom: "clamp(3rem, 6vw, 5rem)",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.65rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(241,240,232,0.35)",
            margin: 0,
          }}
        >
          Selected Projects
        </p>
        <p
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.65rem",
            letterSpacing: "0.1em",
            color: "rgba(241,240,232,0.2)",
            margin: 0,
          }}
        >
          {PROJECTS.length} projects
        </p>
      </div>

      {/* Project panels */}
      <div style={{ display: "flex", flexDirection: "column", gap: "clamp(5rem, 10vw, 9rem)" }}>
        {PROJECTS.map((project, i) => (
          <ProjectPanel
            key={project.slug}
            project={project}
            index={i}
            ref={(el) => { panelRefs.current[i] = el; }}
          />
        ))}
      </div>
    </section>
  );
}

// ── Individual project panel ───────────────────────────────────────────────

import { forwardRef } from "react";

const ProjectPanel = forwardRef<HTMLDivElement, { project: Project; index: number }>(
  ({ project, index }, ref) => {
    const isEven = index % 2 === 0;

    return (
      <div
        ref={ref}
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 clamp(1.5rem, 6vw, 5rem)",
          display: "grid",
          gridTemplateColumns: isEven ? "1.1fr 1fr" : "1fr 1.1fr",
          gap: "clamp(2.5rem, 5vw, 6rem)",
          alignItems: "center",
        }}
        className="project-panel-grid"
      >
        {/* Visual — left on even, right on odd */}
        <div style={{ order: isEven ? 0 : 1 }}>
          <a
            href={`/projects/${project.slug}`}
            data-cursor="project"
            style={{ display: "block", textDecoration: "none" }}
          >
            <div
              data-visual
              style={{
                position: "relative",
                width: "100%",
                paddingBottom: "70%",
                overflow: "hidden",
                borderRadius: "2px",
                backgroundColor: "#0d0f11",
              }}
            >
              {/* Cinematic placeholder visual */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: project.status === "completed"
                    ? "linear-gradient(135deg, #0d1a0f 0%, #0a1208 50%, #111315 100%)"
                    : "linear-gradient(135deg, #131a0d 0%, #0f1a06 50%, #111315 100%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "1rem",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-display, Georgia, serif)",
                    fontSize: "clamp(3rem, 7vw, 6rem)",
                    fontWeight: 700,
                    color: `${project.accentColor}10`,
                    letterSpacing: "-0.04em",
                    lineHeight: 1,
                    userSelect: "none",
                  }}
                >
                  {project.title[0]}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.55rem",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: `${project.accentColor}30`,
                  }}
                >
                  Screenshot pending
                </span>
              </div>

              {/* Accent border */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  border: `1px solid ${project.accentColor}15`,
                  borderRadius: "2px",
                  pointerEvents: "none",
                }}
              />

              {/* Status badge — top left */}
              <div
                style={{
                  position: "absolute",
                  top: "1rem",
                  left: "1rem",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.3rem 0.75rem",
                  borderRadius: "2px",
                  backgroundColor: "rgba(0,0,0,0.6)",
                  backdropFilter: "blur(8px)",
                  border: `1px solid ${project.accentColor}25`,
                }}
              >
                {project.status === "in-development" && (
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      backgroundColor: "#22c55e",
                      flexShrink: 0,
                    }}
                    className="live-dot"
                  />
                )}
                <span
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: project.accentColor,
                  }}
                >
                  {project.statusLabel}
                </span>
              </div>
            </div>
          </a>
        </div>

        {/* Text content */}
        <div
          style={{
            order: isEven ? 1 : 0,
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          {/* Year */}
          <span
            data-year
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: `${project.accentColor}50`,
            }}
          >
            {project.year}
          </span>

          {/* Title */}
          <h2
            data-title
            style={{
              fontFamily: "var(--font-display, Georgia, serif)",
              fontSize: "clamp(2.5rem, 5vw, 4.5rem)",
              fontWeight: 700,
              color: "#F1F0E8",
              letterSpacing: "-0.03em",
              lineHeight: 1.0,
              margin: 0,
            }}
          >
            {project.title}
          </h2>

          {/* Tagline */}
          <p
            data-meta
            style={{
              fontFamily: "var(--font-sans, system-ui)",
              fontSize: "clamp(1rem, 1.4vw, 1.1rem)",
              color: `${project.accentColor}`,
              margin: 0,
              letterSpacing: "0.01em",
              fontWeight: 500,
            }}
          >
            {project.tagline}
          </p>

          {/* Description */}
          <p
            data-meta
            style={{
              fontFamily: "var(--font-sans, system-ui)",
              fontSize: "clamp(0.9rem, 1.1vw, 0.95rem)",
              lineHeight: 1.75,
              color: "rgba(241,240,232,0.6)",
              margin: 0,
            }}
          >
            {project.description}
          </p>

          {/* Role */}
          <p
            data-meta
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.7rem",
              letterSpacing: "0.08em",
              color: "rgba(241,240,232,0.35)",
              margin: 0,
              paddingTop: "0.25rem",
              borderTop: "1px solid rgba(241,240,232,0.06)",
            }}
          >
            {project.role}
          </p>

          {/* Tech stack */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {project.tech.map((t) => (
              <span
                key={t}
                data-tech
                style={{
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "0.65rem",
                  letterSpacing: "0.08em",
                  color: "rgba(241,240,232,0.5)",
                  padding: "0.25rem 0.65rem",
                  border: "1px solid rgba(241,240,232,0.1)",
                  borderRadius: "2px",
                }}
              >
                {t}
              </span>
            ))}
          </div>

          {/* Links */}
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "0.25rem" }}>
            <a
              href={`/projects/${project.slug}`}
              style={{
                fontFamily: "var(--font-sans, system-ui)",
                fontSize: "0.8rem",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: project.accentColor,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.7"; }}
              onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
            >
              View Case Study
              <span aria-hidden="true" style={{ fontSize: "0.9em" }}>&#8599;</span>
            </a>
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontFamily: "var(--font-sans, system-ui)",
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "rgba(241,240,232,0.4)",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  transition: "color 0.2s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = "#F1F0E8"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(241,240,232,0.4)"; }}
              >
                {link.label}
                <span aria-hidden="true" style={{ fontSize: "0.9em" }}>&#8599;</span>
              </a>
            ))}
          </div>
        </div>

        {/* Mobile stacking */}
        <style>{`
          @media (max-width: 768px) {
            .project-panel-grid {
              grid-template-columns: 1fr !important;
            }
            .project-panel-grid > div {
              order: unset !important;
            }
          }
          .live-dot {
            animation: livePulse 2s ease-in-out infinite;
          }
          @keyframes livePulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
        `}</style>
      </div>
    );
  }
);
ProjectPanel.displayName = "ProjectPanel";
