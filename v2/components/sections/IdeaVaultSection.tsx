"use client";

import { useEffect, useRef, useState } from "react";

type IdeaStatus = "raw" | "exploring" | "shelved";

interface Idea {
  id: string;
  title: string;
  description: string;
  status: IdeaStatus;
  category: string;
  is_public: boolean;
}

const STATUS_LABELS: Record<IdeaStatus, string> = {
  raw: "Raw Idea",
  exploring: "Exploring",
  shelved: "Shelved",
};

const STATUS_COLORS: Record<IdeaStatus, { bg: string; text: string }> = {
  raw: { bg: "rgba(167,139,250,0.12)", text: "#A78BFA" },
  exploring: { bg: "rgba(96,165,250,0.12)", text: "#60A5FA" },
  shelved: { bg: "rgba(100,116,139,0.18)", text: "#94a3b8" },
};

const PLACEHOLDER_IDEAS: Idea[] = [
  {
    id: "p1",
    title: "Micro-Investment Platform",
    description:
      "A mobile-first app for first-time investors to put small amounts into curated portfolios with zero jargon.",
    status: "raw",
    category: "Fintech",
    is_public: true,
  },
  {
    id: "p2",
    title: "Local Travel Companion",
    description:
      "Offline-first travel app that surfaces hyperlocal experiences based on your current mood and energy level.",
    status: "exploring",
    category: "Travel",
    is_public: true,
  },
  {
    id: "p3",
    title: "Focus Accountability Tool",
    description:
      "Lightweight tool where you declare what you're working on for the next 90 minutes — public by default, no gamification.",
    status: "shelved",
    category: "Productivity",
    is_public: true,
  },
];

function IdeaCard({ idea }: { idea: Idea }) {
  const sc = STATUS_COLORS[idea.status];
  const short =
    idea.description.length > 100
      ? idea.description.slice(0, 100) + "…"
      : idea.description;

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(167,139,250,0.12)",
        borderRadius: "12px",
        padding: "1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        transition: "border-color 0.2s, background 0.2s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(167,139,250,0.3)";
        (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.05)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(167,139,250,0.12)";
        (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.03)";
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
        <h3
          style={{
            fontFamily: "var(--font-display, Georgia, serif)",
            fontSize: "1rem",
            fontWeight: 600,
            color: "rgba(230,236,244,0.9)",
            margin: 0,
            lineHeight: 1.3,
          }}
        >
          {idea.title}
        </h3>
        <span
          style={{
            flexShrink: 0,
            fontSize: "0.65rem",
            fontFamily: "var(--font-mono, monospace)",
            letterSpacing: "0.08em",
            padding: "0.2rem 0.6rem",
            borderRadius: "999px",
            background: sc.bg,
            color: sc.text,
            whiteSpace: "nowrap",
          }}
        >
          {STATUS_LABELS[idea.status]}
        </span>
      </div>

      <p
        style={{
          fontFamily: "var(--font-sans, system-ui)",
          fontSize: "0.82rem",
          color: "rgba(230,236,244,0.5)",
          margin: 0,
          lineHeight: 1.6,
        }}
      >
        {short}
      </p>

      <div style={{ marginTop: "auto", paddingTop: "0.25rem" }}>
        <span
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.6rem",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "rgba(167,139,250,0.5)",
            background: "rgba(167,139,250,0.08)",
            padding: "0.15rem 0.5rem",
            borderRadius: "4px",
          }}
        >
          {idea.category}
        </span>
      </div>
    </div>
  );
}

interface IdeaVaultSectionProps {
  id?: string;
}

export default function IdeaVaultSection({ id }: IdeaVaultSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [usePlaceholders, setUsePlaceholders] = useState(false);

  useEffect(() => {
    fetch("/api/ideas")
      .then((r) => r.json())
      .then((json) => {
        const list: Idea[] = json.data ?? [];
        if (list.length === 0) {
          setUsePlaceholders(true);
          setIdeas(PLACEHOLDER_IDEAS);
        } else {
          setIdeas(list);
        }
      })
      .catch(() => {
        setUsePlaceholders(true);
        setIdeas(PLACEHOLDER_IDEAS);
      });
  }, []);

  // Header fade-in via IntersectionObserver
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.transition = "opacity 0.8s ease, transform 0.8s ease";
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  void usePlaceholders; // suppress unused warning

  return (
    <section
      ref={sectionRef}
      id={id}
      data-env="cosmic"
      style={{
        width: "100%",
        backgroundColor: "#171322",
        padding: "clamp(5rem,10vw,9rem) clamp(1.5rem,6vw,5rem)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "clamp(300px,60vw,600px)",
          height: "clamp(200px,40vw,400px)",
          background: "radial-gradient(ellipse, rgba(167,139,250,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative" }}>
        {/* Header */}
        <div ref={headerRef} style={{ marginBottom: "clamp(2.5rem,5vw,4rem)" }}>
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.6rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "rgba(167,139,250,0.5)",
              marginBottom: "0.75rem",
            }}
          >
            Idea Vault
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display, Georgia, serif)",
              fontSize: "clamp(2rem,4vw,3rem)",
              fontWeight: 700,
              color: "rgba(230,236,244,0.95)",
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              margin: "0 0 0.75rem",
            }}
          >
            Idea Vault
          </h2>
          <p
            style={{
              fontFamily: "var(--font-sans, system-ui)",
              fontSize: "clamp(0.9rem,1.3vw,1rem)",
              color: "rgba(230,236,244,0.4)",
              margin: 0,
            }}
          >
            Raw ideas, half-formed concepts, and things worth exploring.
          </p>
        </div>

        {/* Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
            gap: "1.25rem",
          }}
        >
          {ideas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      </div>
    </section>
  );
}
