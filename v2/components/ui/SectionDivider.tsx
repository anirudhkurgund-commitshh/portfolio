"use client";

/**
 * SectionDivider.tsx
 *
 * A thin 1 px horizontal rule that draws itself from the center outward
 * as it enters the viewport, with a small pulsing center accent.
 *
 * Line color  : rgba(255, 255, 255, 0.06)
 * Animation   : scaleX 0 → 1, transform-origin center, 0.8 s
 * Trigger     : GSAP ScrollTrigger, once
 * Reduced-motion: line appears instantly, no animation
 *
 * Center accent: 2px × 40px vertical line, rgba(255,255,255,0.08)
 * CSS pulse: opacity 0.3 → 0.7 → 0.3, 3 s infinite
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SectionDivider() {
  const lineRef = useRef<HTMLHRElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;

    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      // Show instantly.
      gsap.set(el, { scaleX: 1, opacity: 1 });
      return;
    }

    // Start hidden.
    gsap.set(el, { scaleX: 0, opacity: 1 });

    const ctx = gsap.context(() => {
      gsap.to(el, {
        scaleX: 1,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", margin: 0, padding: 0 }}
    >
      <hr
        ref={lineRef}
        style={{
          border: "none",
          height: "1px",
          width: "100%",
          background: "rgba(255,255,255,0.06)",
          transformOrigin: "center",
          transform: "scaleX(0)",
          margin: 0,
          padding: 0,
          display: "block",
        }}
      />
      {/* Center accent: vertical pulse line */}
      <span
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: "2px",
          height: "40px",
          background: "rgba(255,255,255,0.08)",
          animation: "sectionDividerPulse 3s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />
      <style>{`
        @keyframes sectionDividerPulse {
          0%   { opacity: 0.3; }
          50%  { opacity: 0.7; }
          100% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
