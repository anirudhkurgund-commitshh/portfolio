"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE, STAGGER } from "@/lib/animations/motion";
import PhotoParticles from "@/components/3d/PhotoParticles";

interface AboutSectionProps {
  id?: string;
}

/**
 * About — editorial portrait-driven visual story.
 *
 * Layout:
 *   - Left column: portrait photograph (cinematic placeholder until real photo uploaded)
 *   - Right column: oversized pull-quote + layered biography paragraphs
 *   - Lines reveal behind a clip mask as user scrolls
 *   - Cosmic environment (#171322 bg, #A78BFA accent)
 */
export default function AboutSection({ id }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLHeadingElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Photo — scale + fade reveal
        if (photoRef.current) {
          gsap.from(photoRef.current, {
            scale: 1.05,
            opacity: 0,
            duration: DURATION.imageReveal,
            ease: EASE.imageReveal,
            scrollTrigger: { trigger: photoRef.current, start: "top 85%", once: true },
          });
        }

        // Pull quote — masked slide up
        if (quoteRef.current) {
          gsap.from(quoteRef.current, {
            yPercent: 40,
            opacity: 0,
            duration: DURATION.largeType,
            ease: EASE.cinematic,
            scrollTrigger: { trigger: quoteRef.current, start: "top 88%", once: true },
          });
        }

        // Bio lines — staggered reveal
        if (linesRef.current) {
          const lines = linesRef.current.querySelectorAll<HTMLElement>("[data-line]");
          gsap.from(lines, {
            y: 24,
            opacity: 0,
            duration: DURATION.sectionEntrance,
            ease: EASE.out,
            stagger: STAGGER.items,
            scrollTrigger: { trigger: linesRef.current, start: "top 85%", once: true },
          });
        }

        // Tagline
        if (taglineRef.current) {
          gsap.from(taglineRef.current, {
            y: 16,
            opacity: 0,
            duration: DURATION.sectionEntrance,
            ease: EASE.out,
            delay: 0.3,
            scrollTrigger: { trigger: taglineRef.current, start: "top 88%", once: true },
          });
        }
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
      {/* Subtle cosmic background texture */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 60% 50% at 80% 50%, rgba(167,139,250,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          maxWidth: "1200px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.3fr)",
          gap: "clamp(2rem, 5vw, 6rem)",
          alignItems: "center",
        }}
        className="about-grid"
      >
        {/* ── Left: Portrait ───────────────────────────────────────────── */}
        <div
          ref={photoRef}
          style={{ position: "relative" }}
        >
          {/* AK monogram placeholder — replace with real photo via admin */}
          <div
            style={{
              position: "relative",
              width: "100%",
              paddingBottom: "125%",
              overflow: "hidden",
              borderRadius: "2px",
            }}
          >            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(160deg, #1e1530 0%, #0f0d1a 60%, #171322 100%)",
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
                  fontSize: "clamp(4rem, 8vw, 7rem)",
                  fontWeight: 700,
                  color: "rgba(167,139,250,0.15)",
                  letterSpacing: "-0.04em",
                  lineHeight: 1,
                  userSelect: "none",
                }}
              >
                AK
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono, monospace)",
                  fontSize: "0.6rem",
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "rgba(167,139,250,0.3)",
                }}
              >
                Portrait
              </span>
            </div>

            {/* Border overlay removed */}
          </div>

          {/* Accent tag below photo */}
          <p
            style={{
              marginTop: "1rem",
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "rgba(167,139,250,0.4)",
            }}
          >
            Anirudh Kurgund — Mangalore, India
          </p>
        </div>

        {/* ── Right: Text content ───────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "2.5rem",
          }}
        >
          {/* Section label */}
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(167,139,250,0.5)",
              margin: 0,
            }}
          >
            About
          </p>

          {/* Oversized pull quote */}
          <h2
            ref={quoteRef}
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
            A curious mind building ideas into{" "}
            <em
              style={{
                fontStyle: "italic",
                color: "#A78BFA",
              }}
            >
              real products.
            </em>
          </h2>

          {/* Bio paragraphs — staggered lines */}
          <div
            ref={linesRef}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1.1rem",
            }}
          >
            <p
              data-line
              style={{
                fontFamily: "var(--font-sans, system-ui)",
                fontSize: "clamp(0.95rem, 1.3vw, 1.05rem)",
                lineHeight: 1.75,
                color: "rgba(232,224,245,0.8)",
                margin: 0,
              }}
            >
              I&apos;m Anirudh &mdash; a Computer Science student exploring technology,
              product development, entrepreneurship and everything in between. I enjoy
              turning ideas into practical digital experiences.
            </p>
            <p
              data-line
              style={{
                fontFamily: "var(--font-sans, system-ui)",
                fontSize: "clamp(0.9rem, 1.2vw, 1rem)",
                lineHeight: 1.75,
                color: "rgba(232,224,245,0.6)",
                margin: 0,
              }}
            >
              Currently studying Computer Science while building real products on the side.
              I believe the best way to learn is by shipping &mdash; whether that&apos;s
              an Android app on the Play Store or a full-stack web platform from scratch.
            </p>
            <p
              data-line
              style={{
                fontFamily: "var(--font-sans, system-ui)",
                fontSize: "clamp(0.9rem, 1.2vw, 1rem)",
                lineHeight: 1.75,
                color: "rgba(232,224,245,0.6)",
                margin: 0,
              }}
            >
              My work sits at the intersection of software engineering and product thinking.
              I care deeply about user experience, clean architecture and sustainable
              business models.
            </p>
          </div>

          {/* Tagline / values strip */}
          <p
            ref={taglineRef}
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.75rem",
              letterSpacing: "0.08em",
              color: "rgba(167,139,250,0.5)",
              margin: 0,
              paddingTop: "0.5rem",
              borderTop: "1px solid rgba(167,139,250,0.1)",
            }}
          >
            Engineering &nbsp;&middot;&nbsp; Product &nbsp;&middot;&nbsp; Entrepreneurship
          </p>
        </div>
      </div>

      {/* Mobile layout override */}
      <style>{`
        @media (max-width: 768px) {
          .about-grid {
            grid-template-columns: 1fr !important;
            gap: 2.5rem !important;
          }
          .about-grid > div:first-child {
            max-width: 320px;
            margin: 0 auto;
          }
        }
      `}</style>
    </section>
  );
}
