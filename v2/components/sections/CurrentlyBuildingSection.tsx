"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE, STAGGER } from "@/lib/animations/motion";

interface BuildItem {
  title: string;
  description: string;
  status: "Building" | "In Development" | "Exploring";
}

const BUILDING_ITEMS: BuildItem[] = [
  {
    title: "Portfolio V2",
    description:
      "This site — a full-stack Next.js rebuild with GSAP animations, an interactive terminal, a custom CMS and a cinematic editorial design.",
    status: "Building",
  },
  {
    title: "Sutra — Society Management Platform",
    description:
      "A web platform to digitise residential society operations: maintenance requests, resident directories, visitor logs and notice boards — replacing paper and WhatsApp groups.",
    status: "In Development",
  },
  {
    title: "AI-Assisted Product Workflows",
    description:
      "Exploring how AI tools can accelerate the product development cycle — from idea validation to prototype shipping — without sacrificing quality or intent.",
    status: "Exploring",
  },
];

const STATUS_COLOR: Record<BuildItem["status"], string> = {
  "Building":      "#D5FF00",
  "In Development":"#F97316",
  "Exploring":     "rgba(241,240,232,0.4)",
};

interface CurrentlyBuildingSectionProps {
  id?: string;
}

export default function CurrentlyBuildingSection({ id }: CurrentlyBuildingSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        itemRefs.current.forEach((el, i) => {
          if (!el) return;
          gsap.from(el, {
            y: 32,
            opacity: 0,
            duration: DURATION.sectionEntrance,
            ease: EASE.out,
            delay: i * STAGGER.cards,
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          });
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
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "clamp(2.5rem, 5vw, 4rem)",
            flexWrap: "wrap",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(241,240,232,0.3)",
              margin: 0,
            }}
          >
            Currently Building
          </p>

          {/* Live pulse indicator */}
          <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              style={{
                position: "relative",
                display: "inline-flex",
                width: "8px",
                height: "8px",
              }}
              aria-hidden="true"
            >
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  backgroundColor: "#22c55e",
                  opacity: 0.75,
                  animation: "livePing 2s ease-in-out infinite",
                }}
              />
              <span
                style={{
                  position: "relative",
                  display: "inline-flex",
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#22c55e",
                }}
              />
            </span>
            <span
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: "0.6rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#22c55e",
                opacity: 0.8,
              }}
            >
              Active
            </span>
          </span>
        </div>

        {/* Build items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
          {BUILDING_ITEMS.map((item, i) => (
            <div
              key={item.title}
              ref={(el) => { itemRefs.current[i] = el; }}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: "1.5rem 2rem",
                alignItems: "start",
                padding: "clamp(1.5rem, 3vw, 2rem) 0",
                borderBottom: "1px solid rgba(241,240,232,0.05)",
                cursor: "default",
              }}
              className="build-item"
            >
              <div>
                <h3
                  style={{
                    fontFamily: "var(--font-display, Georgia, serif)",
                    fontSize: "clamp(1.1rem, 2vw, 1.5rem)",
                    fontWeight: 600,
                    color: "#F1F0E8",
                    letterSpacing: "-0.02em",
                    margin: "0 0 0.6rem",
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    fontFamily: "var(--font-sans, system-ui)",
                    fontSize: "clamp(0.85rem, 1.1vw, 0.9rem)",
                    lineHeight: 1.7,
                    color: "rgba(241,240,232,0.5)",
                    margin: 0,
                    maxWidth: "580px",
                  }}
                >
                  {item.description}
                </p>
              </div>

              {/* Status badge */}
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "0.6rem",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: STATUS_COLOR[item.status],
                  padding: "0.3rem 0.75rem",
                  border: `1px solid ${STATUS_COLOR[item.status]}30`,
                  borderRadius: "2px",
                  whiteSpace: "nowrap",
                  marginTop: "0.3rem",
                }}
              >
                {item.status === "Building" && (
                  <span
                    style={{
                      width: "5px",
                      height: "5px",
                      borderRadius: "50%",
                      backgroundColor: "#D5FF00",
                      animation: "livePing 2s ease-in-out infinite",
                      flexShrink: 0,
                    }}
                  />
                )}
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes livePing {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.4); }
        }
        @media (max-width: 540px) {
          .build-item {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}
