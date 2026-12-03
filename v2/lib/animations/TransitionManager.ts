/**
 * TransitionManager.ts
 *
 * Interpolates the --env-bg CSS custom property on :root as the user scrolls
 * between sections, using GSAP ScrollTrigger with scrub.
 *
 * Section → color mapping:
 *   #hero               → #101C1A  (Organic Future)
 *   #about              → #171322  (Cosmic Editorial)
 *   #projects           → #111315  (Neo-Industrial)
 *   #currently-building → #111315  (Neo-Industrial)
 *   #skills             → #111315  (Neo-Industrial)
 *   #journey            → #171322  (Cosmic Editorial)
 *   #beyond-tech        → #171322  (Cosmic Editorial)
 *   #explorer-map       → #101B2D  (Deep Ocean)
 *   #terminal           → #101B2D  (Deep Ocean)
 *   #contact            → #101B2D  (Deep Ocean)
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const SECTION_COLORS: Record<string, string> = {
  "hero": "#101C1A",
  "about": "#171322",
  "projects": "#111315",
  "currently-building": "#111315",
  "skills": "#111315",
  "journey": "#171322",
  "beyond-tech": "#171322",
  "explorer-map": "#101B2D",
  "terminal": "#101B2D",
  "contact": "#101B2D",
};

export class TransitionManager {
  private static instance: TransitionManager | null = null;

  private triggers: ScrollTrigger[] = [];
  private prefersReducedMotion = false;

  private constructor() {}

  static getInstance(): TransitionManager {
    if (!TransitionManager.instance) {
      TransitionManager.instance = new TransitionManager();
    }
    return TransitionManager.instance;
  }

  init(): void {
    if (typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    this.prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Set the initial background immediately.
    const heroEl = document.getElementById("hero");
    if (heroEl) {
      this.setColor(SECTION_COLORS["hero"], true);
    }

    this.buildTriggers();
  }

  private setColor(color: string, instant: boolean): void {
    if (instant || this.prefersReducedMotion) {
      document.documentElement.style.setProperty("--env-bg", color);
      return;
    }
    gsap.to(document.documentElement, {
      "--env-bg": color,
      duration: 0.5,
      ease: "power2.inOut",
      overwrite: "auto",
    } as gsap.TweenVars);
  }

  private buildTriggers(): void {
    const ids = Object.keys(SECTION_COLORS);

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const color = SECTION_COLORS[id];

      if (this.prefersReducedMotion) {
        // Instant switch — no scrub.
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top center",
          onEnter: () => this.setColor(color, true),
          onEnterBack: () => this.setColor(color, true),
        });
        this.triggers.push(st);
      } else {
        // Scrubbed interpolation as section enters viewport.
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top 80%",
          end: "top 20%",
          scrub: true,
          onEnter: () => {
            gsap.to(document.documentElement, {
              "--env-bg": color,
              duration: 0.6,
              ease: "power2.inOut",
              overwrite: "auto",
            } as gsap.TweenVars);
          },
          onEnterBack: () => {
            gsap.to(document.documentElement, {
              "--env-bg": color,
              duration: 0.6,
              ease: "power2.inOut",
              overwrite: "auto",
            } as gsap.TweenVars);
          },
        });
        this.triggers.push(st);
      }
    });
  }

  cleanup(): void {
    this.triggers.forEach((st) => st.kill());
    this.triggers = [];
  }

  static reset(): void {
    TransitionManager.instance?.cleanup();
    TransitionManager.instance = null;
  }
}
