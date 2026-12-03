"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";

interface SectionRevealProps {
  children: React.ReactNode;
  /** Extra Tailwind/class string on the wrapper div */
  className?: string;
  /** Delay in seconds before the animation starts (default 0) */
  delay?: number;
  /** y offset to animate from (default 48) */
  distance?: number;
}

/**
 * Wraps any section in a fade-up reveal triggered when the element
 * enters the viewport.  Uses GSAP ScrollTrigger with once:true so it
 * fires only once per page load.
 */
export default function SectionReveal({
  children,
  className,
  delay = 0,
  distance = 48,
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!ref.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(ref.current!, {
          y: distance,
          opacity: 0,
          duration: 0.75,
          delay,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, ref);

    return () => ctx.revert();
  }, [delay, distance]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
