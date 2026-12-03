"use client";

import { useRef, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown } from "lucide-react";
import { detectMotionTier } from "@/lib/animations/motion";

const HeroScene = dynamic(() => import("@/components/3d/HeroScene"), {
  ssr: false,
  loading: () => null,
});

const NAME = "Anirudh Kurgund";
const TAGLINE = "Building ideas into products.";

interface HeroSectionProps {
  id?: string;
}

export default function HeroSection({ id }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const [sequenceDone, setSequenceDone] = useState(false);

  useEffect(() => {
    const tier = detectMotionTier();

    // Reduced-motion: skip sequence, show everything instantly
    if (tier === "minimal") {
      charRefs.current.forEach((el) => {
        if (el) { el.style.opacity = "1"; el.style.transform = "none"; }
      });
      [taglineRef.current, ctaRef.current, scrollHintRef.current].forEach((el) => {
        if (el) { el.style.opacity = "1"; el.style.transform = "none"; }
      });
      setSequenceDone(true);
      return;
    }

    // ── Character-by-character name reveal ────────────────────────────────
    const BASE_DELAY = 100;   // ms after mount
    const CHAR_STAGGER = 55;  // ms between each character
    const CHAR_DURATION = 600; // ms per character transition

    charRefs.current.forEach((el, i) => {
      if (!el) return;
      const delay = BASE_DELAY + i * CHAR_STAGGER;
      setTimeout(() => {
        el.style.transition = `opacity ${CHAR_DURATION}ms cubic-bezier(0.16,1,0.3,1), top ${CHAR_DURATION}ms cubic-bezier(0.16,1,0.3,1)`;
        el.style.opacity = "1";
        el.style.top = "0px";
      }, delay);
    });

    // Total name reveal duration
    const nameRevealEnd = BASE_DELAY + NAME.length * CHAR_STAGGER + CHAR_DURATION;

    // ── Tagline slides up ─────────────────────────────────────────────────
    const taglineDelay = nameRevealEnd - 100;
    setTimeout(() => {
      if (taglineRef.current) {
        taglineRef.current.style.transition = "opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 0.8s cubic-bezier(0.16,1,0.3,1)";
        taglineRef.current.style.opacity = "1";
        taglineRef.current.style.transform = "translateY(0)";
      }
    }, taglineDelay);

    // ── CTA fades in ──────────────────────────────────────────────────────
    setTimeout(() => {
      if (ctaRef.current) {
        ctaRef.current.style.transition = "opacity 0.7s ease 0s, transform 0.7s cubic-bezier(0.16,1,0.3,1) 0s";
        ctaRef.current.style.opacity = "1";
        ctaRef.current.style.transform = "translateY(0)";
      }
    }, taglineDelay + 300);

    // ── Scroll hint appears ───────────────────────────────────────────────
    setTimeout(() => {
      if (scrollHintRef.current) {
        scrollHintRef.current.style.transition = "opacity 0.6s ease";
        scrollHintRef.current.style.opacity = "1";
      }
      setSequenceDone(true);
    }, taglineDelay + 700);

  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        backgroundColor: "#101C1A",
      }}
    >
      {/* ── Particle background (full bleed) ─────────────────────────────── */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <HeroScene />
      </div>

      {/* ── Desktop split layout ──────────────────────────────────────────── */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "clamp(5rem, 10vh, 8rem) clamp(1.5rem, 5vw, 5rem)",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          alignItems: "center",
          gap: "clamp(2rem, 4vw, 6rem)",
          minHeight: "100vh",
        }}
        className="hero-grid"
      >
        {/* ── Left: Text content ──────────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
            minWidth: 0,
          }}
        >
          {/* Name — character by character */}
          <h1
            style={{
              fontFamily: "var(--font-display, Georgia, serif)",
              fontSize: "clamp(2rem, 4.5vw, 5rem)",
              fontWeight: 700,
              color: "#E9E7DF",
              letterSpacing: "-0.03em",
              lineHeight: 1.1,
              margin: 0,
              whiteSpace: "nowrap",
            }}
            aria-label={NAME}
          >
            {NAME.split("").map((char, i) => (
              <span
                key={i}
                ref={(el) => { charRefs.current[i] = el; }}
                aria-hidden="true"
                style={{
                  display: "inline",
                  opacity: 0,
                  position: "relative",
                  top: "8px",
                }}
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </h1>

          {/* Tagline */}
          <p
            ref={taglineRef}
            style={{
              fontFamily: "var(--font-sans, system-ui)",
              fontSize: "clamp(1rem, 1.8vw, 1.3rem)",
              color: "#D6BFA4",
              margin: 0,
              opacity: 0,
              transform: "translateY(20px)",
              letterSpacing: "0.01em",
            }}
          >
            {TAGLINE}
          </p>

          {/* CTA buttons */}
          <div
            ref={ctaRef}
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              opacity: 0,
              transform: "translateY(16px)",
              marginTop: "0.5rem",
            }}
          >
            <a
              href="#projects"
              style={{
                padding: "0.75rem 2rem",
                backgroundColor: "#B6F09C",
                color: "#101C1A",
                borderRadius: "3px",
                fontWeight: 600,
                fontSize: "0.85rem",
                textDecoration: "none",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                transition: "opacity 0.2s, transform 0.2s",
                display: "inline-block",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.85";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              View My Work
            </a>
            <a
              href="#contact"
              style={{
                padding: "0.75rem 2rem",
                backgroundColor: "transparent",
                color: "#E9E7DF",
                border: "1px solid rgba(233,231,223,0.35)",
                borderRadius: "3px",
                fontWeight: 600,
                fontSize: "0.85rem",
                textDecoration: "none",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                transition: "border-color 0.2s, transform 0.2s",
                display: "inline-block",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#B6F09C";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(233,231,223,0.35)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              Contact Me
            </a>
          </div>
        </div>

        {/* ── Right: particle environment (visual weight) ─────────────────── */}
        {/* On desktop the particle canvas already fills the whole bg.
            This right column acts as a visual spacer giving the composition
            its split feel — particles are naturally more visible on the right. */}
        <div
          style={{
            height: "clamp(300px, 50vh, 600px)",
            position: "relative",
          }}
          aria-hidden="true"
        />
      </div>

      {/* ── Scroll indicator ──────────────────────────────────────────────── */}
      <div
        ref={scrollHintRef}
        style={{
          position: "absolute",
          bottom: "2rem",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.4rem",
          color: "rgba(233,231,223,0.35)",
          zIndex: 1,
          opacity: 0,
        }}
        aria-hidden="true"
      >
        <span
          style={{
            fontSize: "0.6rem",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            fontFamily: "var(--font-mono, monospace)",
          }}
        >
          Scroll
        </span>
        <ChevronDown
          size={16}
          style={{
            animation: sequenceDone ? "heroScrollBounce 1.8s ease-in-out infinite" : "none",
          }}
        />
      </div>
    </section>
  );
}
