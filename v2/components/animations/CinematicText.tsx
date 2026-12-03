"use client";

/**
 * CinematicText.tsx
 *
 * Curtain-up text reveal.
 *
 * Normal motion : y:30 opacity:0 clip-path:inset(100% 0 0 0)
 *               → y:0 opacity:1 clip-path:inset(0% 0 0 0)
 *               duration 0.8s, ease power2.out, once:true
 * Reduced motion: set final state immediately.
 *
 * Not applied to any existing section — exported for future use.
 */

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface CinematicTextProps {
  children: React.ReactNode;
  /** Delay in seconds before the animation starts (default 0) */
  delay?: number;
  className?: string;
}

export default function CinematicText({ children, delay = 0, className }: CinematicTextProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const el = wrapperRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        // Instant reveal — set final state.
        gsap.set(el, { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)" });
        return;
      }

      gsap.set(el, {
        y: 30,
        opacity: 0,
        clipPath: "inset(100% 0 0 0)",
      });

      gsap.to(el, {
        y: 0,
        opacity: 1,
        clipPath: "inset(0% 0 0 0)",
        duration: 0.8,
        delay,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    });

    return () => ctx.revert();
  }, [delay]);

  return (
    <div ref={wrapperRef} className={className} style={{ overflow: "hidden" }}>
      {children}
    </div>
  );
}
