"use client";

import { useRef, useEffect } from "react";
import { MapPin, TreePine, Dumbbell, Compass, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE, STAGGER } from "@/lib/animations/motion";

interface Interest {
  title: string;
  description: string;
  icon: LucideIcon;
}

const INTERESTS: Interest[] = [
  {
    title: "Travel",
    icon: MapPin,
    description:
      "Exploring new cities and cultures keeps me curious and grounded — every place has a different way of solving the same human problems.",
  },
  {
    title: "Nature",
    icon: TreePine,
    description:
      "Time outdoors resets perspective. Mountains, trails and open skies are where I do some of my best thinking.",
  },
  {
    title: "Gym",
    icon: Dumbbell,
    description:
      "Consistency in physical training mirrors the discipline required in long product cycles — small efforts compound over time.",
  },
  {
    title: "Exploration",
    icon: Compass,
    description:
      "Whether it is a new framework, a niche book, or an unfamiliar neighbourhood — I am drawn to discovering things just outside my current map.",
  },
  {
    title: "Personal Finance",
    icon: TrendingUp,
    description:
      "Understanding money systems and investing has shaped how I think about products, sustainability and long-term value.",
  },
];

interface BeyondTechSectionProps {
  id?: string;
}

export default function BeyondTechSection({ id }: BeyondTechSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        cardRefs.current.forEach((el, i) => {
          if (!el) return;
          gsap.from(el, {
            y: 36,
            opacity: 0,
            duration: DURATION.sectionEntrance,
            ease: EASE.out,
            delay: i * STAGGER.cards,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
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
      data-env="cosmic"
      style={{
        position: "relative",
        width: "100%",
        backgroundColor: "#171322",
        padding: "clamp(5rem, 10vw, 9rem) clamp(1.5rem, 6vw, 5rem)",
        overflow: "hidden",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 60% 40% at 90% 60%, rgba(167,139,250,0.03) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative" }}>
        {/* Header */}
        <div style={{ marginBottom: "clamp(3rem, 6vw, 5rem)" }}>
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(167,139,250,0.4)",
              marginBottom: "1rem",
            }}
          >
            Beyond Technology
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display, Georgia, serif)",
              fontSize: "clamp(1.8rem, 3.5vw, 3rem)",
              fontWeight: 700,
              color: "#E8E0F5",
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              margin: 0,
            }}
          >
            What shapes how I think.
          </h2>
        </div>

        {/* Interest cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "1px",
            border: "1px solid rgba(167,139,250,0.08)",
            borderRadius: "2px",
            overflow: "hidden",
          }}
        >
          {INTERESTS.map((interest, i) => {
            const Icon = interest.icon;
            return (
              <div
                key={interest.title}
                ref={(el) => { cardRefs.current[i] = el; }}
                style={{
                  backgroundColor: "#171322",
                  padding: "clamp(1.5rem, 3vw, 2rem)",
                  borderRight: "1px solid rgba(167,139,250,0.06)",
                  borderBottom: "1px solid rgba(167,139,250,0.06)",
                  transition: "background-color 0.3s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1c1630"; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#171322"; }}
              >
                {/* Icon */}
                <div
                  style={{
                    marginBottom: "1rem",
                    color: "rgba(167,139,250,0.4)",
                  }}
                >
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                </div>

                {/* Title */}
                <h3
                  style={{
                    fontFamily: "var(--font-sans, system-ui)",
                    fontSize: "clamp(0.95rem, 1.3vw, 1.05rem)",
                    fontWeight: 600,
                    color: "#E8E0F5",
                    margin: "0 0 0.6rem",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {interest.title}
                </h3>

                {/* Description */}
                <p
                  style={{
                    fontFamily: "var(--font-sans, system-ui)",
                    fontSize: "clamp(0.82rem, 1vw, 0.88rem)",
                    lineHeight: 1.7,
                    color: "rgba(232,224,245,0.5)",
                    margin: 0,
                  }}
                >
                  {interest.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
