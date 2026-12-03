"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";

const AstronautScene = dynamic(() => import("@/components/3d/astronaut/AstronautScene"), {
  ssr: false,
  loading: () => null,
});

interface AstronautSectionProps {
  id?: string;
}

/**
 * AstronautSection — replaces the Explorer Map section.
 * Contains the final mountain 3D scene.
 * The astronaut itself is a persistent overlay that spans the entire page
 * (see layout.tsx for the global overlay).
 */
export default function AstronautSection({ id }: AstronautSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id={id}
      ref={sectionRef}
      data-env="ocean"
      style={{
        position: "relative",
        width: "100%",
        backgroundColor: "#080E18",
        minHeight: "100vh",
        overflow: "hidden",
      }}
    >
      {/* 3D mountain scene */}
      <AstronautScene showMountain />

      {/* Text overlay */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "600px",
          padding: "clamp(5rem,10vw,9rem) clamp(1.5rem,6vw,5rem)",
          pointerEvents: "none",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-mono,monospace)",
            fontSize: "0.6rem",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "rgba(110,231,216,0.4)",
            marginBottom: "1rem",
          }}
        >
          End of the journey
        </p>
        <h2
          style={{
            fontFamily: "var(--font-display,Georgia,serif)",
            fontSize: "clamp(1.8rem,3.5vw,3rem)",
            fontWeight: 700,
            color: "#E6ECF4",
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
            margin: "0 0 1rem",
          }}
        >
          The view from up here.
        </h2>
        <p
          style={{
            fontFamily: "var(--font-sans,system-ui)",
            fontSize: "clamp(0.85rem,1.1vw,0.92rem)",
            color: "rgba(230,236,244,0.4)",
            lineHeight: 1.7,
            margin: 0,
          }}
        >
          Every journey needs a resting point.
          <br />
          Move your cursor — the astronaut is watching.
        </p>

        {/* Placeholder notice */}
        <p
          style={{
            marginTop: "2rem",
            fontFamily: "var(--font-mono,monospace)",
            fontSize: "0.55rem",
            letterSpacing: "0.12em",
            color: "rgba(110,231,216,0.2)",
            textTransform: "uppercase",
          }}
        >
          Placeholder astronaut — real GLB model pending
        </p>
      </div>
    </section>
  );
}
