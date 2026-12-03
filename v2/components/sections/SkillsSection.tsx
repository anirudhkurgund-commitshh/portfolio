"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE, STAGGER } from "@/lib/animations/motion";

type SkillLevel = "experienced" | "familiar" | "learning";

interface Skill {
  label: string;
  level: SkillLevel;
}

interface SkillCategory {
  name: string;
  skills: Skill[];
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    name: "Development",
    skills: [
      { label: "TypeScript",          level: "experienced" },
      { label: "React",               level: "experienced" },
      { label: "Next.js",             level: "experienced" },
      { label: "Node.js",             level: "experienced" },
      { label: "Android (Java/Kotlin)",level: "experienced" },
      { label: "SQL",                 level: "experienced" },
      { label: "Tailwind CSS",        level: "familiar"    },
      { label: "React Three Fiber",   level: "familiar"    },
      { label: "GSAP",                level: "familiar"    },
      { label: "Rust",                level: "learning"    },
      { label: "Go",                  level: "learning"    },
    ],
  },
  {
    name: "Product",
    skills: [
      { label: "Product Strategy", level: "experienced" },
      { label: "User Research",    level: "experienced" },
      { label: "Wireframing",      level: "experienced" },
      { label: "No-code Tools",    level: "familiar"    },
    ],
  },
  {
    name: "Tools",
    skills: [
      { label: "Git",      level: "experienced" },
      { label: "Figma",    level: "experienced" },
      { label: "Supabase", level: "experienced" },
      { label: "Vercel",   level: "experienced" },
      { label: "Docker",   level: "familiar"    },
    ],
  },
  {
    name: "Business",
    skills: [
      { label: "Entrepreneurship Basics", level: "familiar" },
      { label: "Market Research",         level: "familiar" },
    ],
  },
  {
    name: "Currently Learning",
    skills: [
      { label: "AI/ML Fundamentals", level: "learning" },
      { label: "System Design",      level: "learning"  },
    ],
  },
];

// Visual size/weight per proficiency level
const LEVEL_STYLE: Record<SkillLevel, { fontSize: string; opacity: number; weight: number }> = {
  experienced: { fontSize: "clamp(1.1rem, 2.2vw, 1.6rem)", opacity: 1,    weight: 600 },
  familiar:    { fontSize: "clamp(0.9rem, 1.6vw, 1.2rem)", opacity: 0.65, weight: 400 },
  learning:    { fontSize: "clamp(0.75rem,1.2vw, 0.95rem)", opacity: 0.4, weight: 400 },
};

interface SkillsSectionProps {
  id?: string;
}

export default function SkillsSection({ id }: SkillsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const categoriesRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        categoriesRef.current.forEach((cat) => {
          if (!cat) return;

          const heading = cat.querySelector<HTMLElement>("[data-cat-heading]");
          const skills  = cat.querySelectorAll<HTMLElement>("[data-skill]");

          if (heading) {
            gsap.from(heading, {
              xPercent: -15,
              opacity: 0,
              duration: DURATION.sectionEntrance,
              ease: EASE.out,
              scrollTrigger: { trigger: cat, start: "top 86%", once: true },
            });
          }

          if (skills.length) {
            gsap.from(skills, {
              y: 20,
              opacity: 0,
              duration: 0.6,
              ease: EASE.out,
              stagger: STAGGER.chars,
              delay: 0.1,
              scrollTrigger: { trigger: cat, start: "top 84%", once: true },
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
        padding: "clamp(5rem, 10vw, 9rem) clamp(1.5rem, 6vw, 5rem)",
        overflow: "hidden",
      }}
    >
      {/* Subtle accent glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "1px",
          background: "linear-gradient(to right, transparent, rgba(213,255,0,0.15), transparent)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* Section label */}
        <p
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.65rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(241,240,232,0.3)",
            marginBottom: "clamp(3rem, 6vw, 5rem)",
          }}
        >
          Skills & Capabilities
        </p>

        {/* Category blocks */}
        <div style={{ display: "flex", flexDirection: "column", gap: "clamp(3rem, 6vw, 5rem)" }}>
          {SKILL_CATEGORIES.map((category, i) => (
            <div
              key={category.name}
              ref={(el) => { categoriesRef.current[i] = el; }}
              style={{
                display: "grid",
                gridTemplateColumns: "160px 1fr",
                gap: "clamp(1.5rem, 4vw, 4rem)",
                alignItems: "start",
                paddingBottom: "clamp(2.5rem, 5vw, 4rem)",
                borderBottom: i < SKILL_CATEGORIES.length - 1
                  ? "1px solid rgba(241,240,232,0.05)"
                  : "none",
              }}
              className="skill-category-row"
            >
              {/* Category heading */}
              <div data-cat-heading>
                <h2
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.65rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "#D5FF00",
                    margin: 0,
                    paddingTop: "0.5rem",
                    opacity: 0.7,
                  }}
                >
                  {category.name}
                </h2>
              </div>

              {/* Skill names — typographic wall */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "baseline",
                  gap: "0.5rem 1.2rem",
                }}
              >
                {category.skills.map((skill) => {
                  const style = LEVEL_STYLE[skill.level];
                  return (
                    <span
                      key={skill.label}
                      data-skill
                      title={skill.level}
                      style={{
                        fontFamily: "var(--font-sans, system-ui)",
                        fontSize: style.fontSize,
                        fontWeight: style.weight,
                        color: "#F1F0E8",
                        opacity: style.opacity,
                        lineHeight: 1.3,
                        cursor: "default",
                        transition: "opacity 0.2s ease",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = String(style.opacity); }}
                    >
                      {skill.label}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div
          style={{
            marginTop: "clamp(2rem, 4vw, 3rem)",
            display: "flex",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          {(["experienced", "familiar", "learning"] as SkillLevel[]).map((level) => (
            <span
              key={level}
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: "0.6rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "rgba(241,240,232,0.25)",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "rgba(241,240,232,0.25)",
                  opacity: level === "experienced" ? 1 : level === "familiar" ? 0.6 : 0.35,
                }}
              />
              {level}
            </span>
          ))}
        </div>
      </div>

      {/* Mobile layout */}
      <style>{`
        @media (max-width: 640px) {
          .skill-category-row {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
          }
        }
      `}</style>
    </section>
  );
}
