/**
 * AnimationController.ts
 *
 * Singleton that manages section-level GSAP contexts via IntersectionObserver
 * and handles ScrollTrigger.refresh() on resize.
 *
 * Each section keeps its own independent GSAP context — no massive shared timeline.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export class AnimationController {
  private static instance: AnimationController | null = null;

  /** section id → GSAP context */
  private contexts: Map<string, gsap.Context> = new Map();

  /** IntersectionObserver for tracking the active section */
  private observer: IntersectionObserver | null = null;

  /** Currently visible section id */
  private activeSection: string | null = null;

  /** ResizeObserver / resize handler cleanup */
  private resizeCleanup: (() => void) | null = null;

  private constructor() {}

  static getInstance(): AnimationController {
    if (!AnimationController.instance) {
      AnimationController.instance = new AnimationController();
    }
    return AnimationController.instance;
  }

  /** Call once on mount (client-side only). */
  init(): void {
    if (typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    this.startObserver();
    this.startResizeHandler();
  }

  // ---------------------------------------------------------------------------
  // Context registry
  // ---------------------------------------------------------------------------

  /**
   * Register a GSAP context scoped to a section.
   * Pass the context returned by gsap.context().
   */
  registerContext(sectionId: string, ctx: gsap.Context): void {
    // If a context already exists for this id, revert it first.
    const existing = this.contexts.get(sectionId);
    if (existing) existing.revert();
    this.contexts.set(sectionId, ctx);
  }

  /** Remove and revert a single section's context. */
  unregisterContext(sectionId: string): void {
    const ctx = this.contexts.get(sectionId);
    if (ctx) {
      ctx.revert();
      this.contexts.delete(sectionId);
    }
  }

  // ---------------------------------------------------------------------------
  // Active section tracking
  // ---------------------------------------------------------------------------

  getActiveSection(): string | null {
    return this.activeSection;
  }

  private startObserver(): void {
    if (!("IntersectionObserver" in window)) return;

    const options: IntersectionObserverInit = {
      root: null,
      rootMargin: "-40% 0px -40% 0px",
      threshold: 0,
    };

    this.observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = (entry.target as HTMLElement).id;
          if (id) this.activeSection = id;
        }
      }
    }, options);

    // Observe every element with an id inside main
    const sections = document.querySelectorAll("main [id]");
    sections.forEach((el) => this.observer!.observe(el));
  }

  // ---------------------------------------------------------------------------
  // Resize handling
  // ---------------------------------------------------------------------------

  private startResizeHandler(): void {
    let raf: number | null = null;

    const onResize = () => {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        raf = null;
      });
    };

    window.addEventListener("resize", onResize, { passive: true });

    this.resizeCleanup = () => {
      window.removeEventListener("resize", onResize);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  /** Revert all registered contexts and stop observers. */
  cleanup(): void {
    this.contexts.forEach((ctx) => ctx.revert());
    this.contexts.clear();

    this.observer?.disconnect();
    this.observer = null;

    this.resizeCleanup?.();
    this.resizeCleanup = null;

    this.activeSection = null;
  }

  /** Destroy singleton (use when you need a fresh instance in tests). */
  static reset(): void {
    AnimationController.instance?.cleanup();
    AnimationController.instance = null;
  }
}
