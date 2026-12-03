"use client";

import { useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";

// Terminal requires client-side state; dynamic import keeps the bundle clean.
const Terminal = dynamic(() => import("@/components/terminal/Terminal"), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-[320px] items-center justify-center rounded-xl border border-neo-acid/20 bg-[#111315]"
      aria-label="Terminal loading"
    >
      <span className="font-mono text-xs text-neo-chalk/30">Loading terminal&hellip;</span>
    </div>
  ),
});

interface TerminalSectionProps {
  id?: string;
}

export default function TerminalSection({ id }: TerminalSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!contentRef.current) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(contentRef.current!, {
          y: 30,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: contentRef.current,
            start: "top 80%",
            once: true,
          },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      data-env="neo"
      className="relative w-full bg-skills-bg py-24 px-6"
    >
      <div className="mx-auto max-w-3xl">
        <h2 className="font-display text-3xl font-bold text-neo-chalk mb-4 sm:text-4xl">
          Interactive Terminal
        </h2>
        <p className="font-sans text-sm text-neo-chalk/60 mb-10">
          Try commands like{" "}
          <code className="rounded bg-neo-chalk/10 px-1.5 py-0.5 text-neo-acid font-mono text-xs">
            help
          </code>
          ,{" "}
          <code className="rounded bg-neo-chalk/10 px-1.5 py-0.5 text-neo-acid font-mono text-xs">
            about
          </code>
          ,{" "}
          <code className="rounded bg-neo-chalk/10 px-1.5 py-0.5 text-neo-acid font-mono text-xs">
            projects
          </code>
          .
        </p>
        <div ref={contentRef}>
          <Terminal />
        </div>
      </div>
    </section>
  );
}
