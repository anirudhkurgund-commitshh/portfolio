"use client";

import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE, STAGGER } from "@/lib/animations/motion";
import { cn } from "@/lib/utils/cn";

interface Milestone {
  year: string;
  title: string;
  description: string;
  emphasis?: boolean; // important milestones get more visual weight
}

const MILESTONES: Milestone[] = [
  {
    year: "2019",
    title: "Started CS Fundamentals",
    description:
      "Fell in love with building things — wrote my first programs and realised software was the medium I wanted to work in.",
  },
  {
    year: "2021",
    title: "Built First Android App",
    description:
      "Shipped a working Android application for the first time, learning the full mobile development lifecycle from layout to deployment.",
    emphasis: true,
  },
  {
    year: "2022",
    title: "First Freelance Product Experiments",
    description:
      "Started taking on small product and development projects, learning how to scope, deliver and communicate with real clients.",
  },
  {
    year: "2023",
    title: "Launched NexLedger on Play Store",
    description:
      "Published NexLedger — a personal finance Android app — to the Google Play Store, completing the full product cycle from idea to live users.",
    emphasis: true,
  },
  {
    year: "2024",
    title: "Started Sutra",
    description:
      "Began building Sutra, a society management platform designed to replace the WhatsApp groups and paper-based systems that residential communities still rely on.",
    emphasis: true,
  },
  {
    year: "2025",
    title: "Building V2 Portfolio and Exploring AI Products",
    description:
      "Rebuilding this portfolio with a modern full-stack architecture while actively exploring how AI can be woven into real product development workflows.",
  },
];

interface JourneySectionProps {
  id?: string;
}

export default function JourneySection({ id }: JourneySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const milestoneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    // ── IntersectionObserver for active milestone highlight ───────────────
    const observers: IntersectionObserver[] = [];
    milestoneRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveIndex(idx); },
        { threshold: 0.55 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    // ── GSAP animations ───────────────────────────────────────────────────
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Timeline line draws itself
        if (lineRef.current) {
          gsap.from(lineRef.current, {
            scaleY: 0,
            transformOrigin: "top center",
            duration: DURATION.envTransition,
            ease: EASE.out,
            scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
          });
        }

        // Each milestone entrance
        milestoneRefs.current.forEach((el, i) => {
          if (!el) return;
          const isMajor = MILESTONES[i].emphasis;

          const year  = el.querySelector<HTMLElement>("[data-year]");
          const title = el.querySelector<HTMLElement>("[data-title]");
          const desc  = el.querySelector<HTMLElement>("[data-desc]");

          if (year) {
            gsap.from(year, {
              xPercent: isMajor ? -30 : -15,
              opacity: 0,
              duration: isMajor ? DURATION.largeType : DURATION.sectionEntrance,
              ease: EASE.cinematic,
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            });
          }
          if (title) {
            gsap.from(title, {
              y: isMajor ? 40 : 20,
              opacity: 0,
              duration: DURATION.largeType,
              ease: EASE.cinematic,
              delay: 0.1,
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            });
          }
          if (desc) {
            gsap.from(desc, {
              y: 16,
              opacity: 0,
              duration: DURATION.sectionEntrance,
              ease: EASE.out,
              delay: 0.2,
              scrollTrigger: { trigger: el, start: "top 83%", once: true },
            });
          }
        });
      });
    }, sectionRef);

    return () => {
      observers.forEach((o) => o.disconnect());
      ctx.revert();
    };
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
      {/* Cosmic background bloom */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 50% 60% at 10% 50%, rgba(167,139,250,0.03) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: "900px", margin: "0 auto", position: "relative" }}>
        {/* Section label */}
        <p
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.65rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(167,139,250,0.4)",
            marginBottom: "clamp(3rem, 6vw, 5rem)",
          }}
        >
          My Journey
        </p>

        {/* Timeline container */}
        <div style={{ position: "relative", display: "flex", gap: "clamp(2rem, 5vw, 4rem)" }}>
          {/* Self-drawing vertical line */}
          <div
            style={{
              position: "relative",
              flexShrink: 0,
              width: "1px",
              alignSelf: "stretch",
            }}
          >
            <div
              ref={lineRef}
              style={{
                position: "absolute",
                top: "8px",
                bottom: "8px",
                left: 0,
                width: "1px",
                background: "linear-gradient(to bottom, rgba(167,139,250,0.4), rgba(167,139,250,0.08))",
              }}
            />
          </div>

          {/* Milestones */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0" }}>
            {MILESTONES.map((milestone, i) => {
              const isActive = activeIndex === i;
              const isMajor  = milestone.emphasis;

              return (
                <div
                  key={milestone.year}
                  ref={(el) => { milestoneRefs.current[i] = el; }}
                  style={{
                    position: "relative",
                    paddingBottom: isMajor
                      ? "clamp(3rem, 6vw, 5rem)"
                      : "clamp(2rem, 4vw, 3.5rem)",
                  }}
                >
                  {/* Dot on the line */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: "calc(-1 * clamp(2rem, 5vw, 4rem) - 5px)",
                      top: isMajor ? "10px" : "6px",
                      width: isMajor ? "11px" : "7px",
                      height: isMajor ? "11px" : "7px",
                      borderRadius: "50%",
                      border: `2px solid ${isActive ? "#A78BFA" : "rgba(167,139,250,0.25)"}`,
                      backgroundColor: isActive ? "#A78BFA" : "#171322",
                      transition: "border-color 0.4s ease, background-color 0.4s ease",
                      transform: "translateX(-50%)",
                      marginLeft: "1px",
                    }}
                  />

                  {/* Year — oversized anchor */}
                  <span
                    data-year
                    style={{
                      display: "block",
                      fontFamily: "var(--font-mono, monospace)",
                      fontSize: isMajor
                        ? "clamp(2.5rem, 5vw, 4rem)"
                        : "clamp(1.3rem, 2.5vw, 2rem)",
                      fontWeight: 700,
                      color: isActive ? "rgba(167,139,250,0.5)" : "rgba(167,139,250,0.15)",
                      letterSpacing: "-0.03em",
                      lineHeight: 1,
                      marginBottom: "0.6rem",
                      transition: "color 0.4s ease",
                    }}
                  >
                    {milestone.year}
                  </span>

                  {/* Title */}
                  <h3
                    data-title
                    style={{
                      fontFamily: "var(--font-display, Georgia, serif)",
                      fontSize: isMajor
                        ? "clamp(1.3rem, 2.5vw, 2rem)"
                        : "clamp(1rem, 1.8vw, 1.3rem)",
                      fontWeight: isMajor ? 700 : 600,
                      color: isActive ? "#E8E0F5" : "rgba(232,224,245,0.65)",
                      letterSpacing: "-0.02em",
                      lineHeight: 1.2,
                      margin: "0 0 0.75rem",
                      transition: "color 0.4s ease",
                    }}
                  >
                    {milestone.title}
                  </h3>

                  {/* Description */}
                  <p
                    data-desc
                    style={{
                      fontFamily: "var(--font-sans, system-ui)",
                      fontSize: "clamp(0.85rem, 1.1vw, 0.95rem)",
                      lineHeight: 1.75,
                      color: "rgba(232,224,245,0.5)",
                      margin: 0,
                      maxWidth: "520px",
                    }}
                  >
                    {milestone.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
