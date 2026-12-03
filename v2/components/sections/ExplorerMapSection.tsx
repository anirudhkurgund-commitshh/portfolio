"use client";

import { useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE } from "@/lib/animations/motion";

const LeafletMap = dynamic(() => import("@/components/ui/LeafletMap"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: "420px",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0d1522",
        border: "1px solid rgba(110,231,216,0.1)",
        borderRadius: "2px",
      }}
      aria-label="Map loading"
    >
      <span
        style={{
          fontFamily: "var(--font-mono, monospace)",
          fontSize: "0.65rem",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          color: "rgba(110,231,216,0.3)",
        }}
      >
        Loading map&hellip;
      </span>
    </div>
  ),
});

interface ExplorerMapSectionProps {
  id?: string;
}

export default function ExplorerMapSection({ id }: ExplorerMapSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (contentRef.current) {
          gsap.from(contentRef.current, {
            y: 32,
            opacity: 0,
            duration: DURATION.sectionEntrance,
            ease: EASE.out,
            scrollTrigger: { trigger: sectionRef.current, start: "top 82%", once: true },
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
      data-env="ocean"
      style={{
        position: "relative",
        width: "100%",
        backgroundColor: "#101B2D",
        padding: "clamp(5rem, 10vw, 9rem) clamp(1.5rem, 6vw, 5rem)",
        overflow: "hidden",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 50% 40% at 50% 100%, rgba(110,231,216,0.03) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div ref={contentRef} style={{ maxWidth: "1000px", margin: "0 auto", position: "relative" }}>
        {/* Header */}
        <div style={{ marginBottom: "clamp(2rem, 4vw, 3rem)" }}>
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(110,231,216,0.4)",
              marginBottom: "1rem",
            }}
          >
            Explorer Map
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display, Georgia, serif)",
              fontSize: "clamp(1.8rem, 3.5vw, 3rem)",
              fontWeight: 700,
              color: "#E6ECF4",
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              margin: "0 0 0.75rem",
            }}
          >
            Places I call home.
          </h2>
          <p
            style={{
              fontFamily: "var(--font-sans, system-ui)",
              fontSize: "clamp(0.85rem, 1.1vw, 0.9rem)",
              color: "rgba(230,236,244,0.45)",
              margin: 0,
            }}
          >
            Cities visited, routes taken and places yet to explore.
          </p>
        </div>

        {/* Map */}
        <div
          style={{
            overflow: "hidden",
            borderRadius: "2px",
            border: "1px solid rgba(110,231,216,0.1)",
          }}
        >
          <LeafletMap />
        </div>

        {/* Legend */}
        <div
          style={{
            marginTop: "1.25rem",
            display: "flex",
            gap: "1.5rem",
            flexWrap: "wrap",
          }}
        >
          {[
            { color: "#6EE7D8", label: "Home" },
            { color: "#A78BFA", label: "Visited" },
            { color: "#F2B880", label: "Want to visit" },
          ].map(({ color, label }) => (
            <span
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                fontFamily: "var(--font-mono, monospace)",
                fontSize: "0.6rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "rgba(230,236,244,0.35)",
              }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: color,
                  flexShrink: 0,
                }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
