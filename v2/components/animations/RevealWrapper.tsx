"use client";

/**
 * RevealWrapper.tsx
 *
 * Clip-path reveal wrapper.
 *
 * Normal motion : clip-path inset(5% 0 5% 0) → inset(0% 0 0% 0) with scrub,
 *                 opacity 0.9 → 1.
 * Reduced motion: opacity 0 → 1, once:true (no clip-path).
 *
 * clip-path is applied to an inner div so the outer overflow:hidden wrapper
 * never causes layout shifts — the element still occupies its full flow space.
 */

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface RevealWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export default function RevealWrapper({ children, className }: RevealWrapperProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set(inner, { opacity: 0 });
        gsap.to(inner, {
          opacity: 1,
          duration: 0.6,
          scrollTrigger: {
            trigger: outer,
            start: "top 90%",
            once: true,
          },
        });
      } else {
        // Set initial state.
        gsap.set(inner, {
          clipPath: "inset(5% 0 5% 0)",
          opacity: 0.9,
        });

        gsap.to(inner, {
          clipPath: "inset(0% 0 0% 0)",
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: outer,
            start: "top 90%",
            end: "top 15%",
            scrub: 1,
          },
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <div ref={outerRef} className={className}>
      <div ref={innerRef} style={{ willChange: "clip-path, opacity" }}>
        {children}
      </div>
    </div>
  );
}
