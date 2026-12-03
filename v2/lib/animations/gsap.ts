/**
 * gsap.ts — GSAP registration and shared utilities.
 * Client-side only. Call registerGSAP() inside useEffect.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DURATION, EASE, STAGGER, SCROLL } from "./motion";

let registered = false;

export function registerGSAP(): void {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;

  // Global reduced-motion override
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.globalTimeline.timeScale(0);
  });
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.globalTimeline.timeScale(1);
  });
}

// ---------------------------------------------------------------------------
// Reusable from-presets (use with gsap.from / gsap.fromTo)
// ---------------------------------------------------------------------------

/** Standard section content fade-up */
export const fromBelow = (delay = 0): gsap.TweenVars => ({
  y: 48,
  opacity: 0,
  duration: DURATION.sectionEntrance,
  ease: EASE.out,
  delay,
});

/** Cinematic image reveal — scale + fade */
export const fromImage = (delay = 0): gsap.TweenVars => ({
  scale: 1.06,
  opacity: 0,
  duration: DURATION.imageReveal,
  ease: EASE.imageReveal,
  delay,
});

/** Large heading entrance — from slight below */
export const fromHeading = (delay = 0): gsap.TweenVars => ({
  y: 60,
  opacity: 0,
  duration: DURATION.largeType,
  ease: EASE.cinematic,
  delay,
});

/** Slide in from left */
export const fromLeft = (delay = 0): gsap.TweenVars => ({
  x: -48,
  opacity: 0,
  duration: DURATION.sectionEntrance,
  ease: EASE.out,
  delay,
});

/** Staggered children entrance */
export const staggerFrom = (
  vars: gsap.TweenVars,
  stagger: number = STAGGER.items,
): gsap.TweenVars => ({ ...vars, stagger });

// ---------------------------------------------------------------------------
// ScrollTrigger factory helpers
// ---------------------------------------------------------------------------

/** Once-only scroll trigger — fires when element enters viewport */
export function onceTrigger(
  trigger: Element | string,
  start: string = SCROLL.sectionStart,
): ScrollTrigger.Vars {
  return { trigger, start, once: true };
}

/** Scrub-linked scroll trigger for parallax/progress effects */
export function scrubTrigger(
  trigger: Element | string,
  scrub: number = 1,
  start = "top bottom",
  end = "bottom top",
): ScrollTrigger.Vars {
  return { trigger, start, end, scrub };
}

// ---------------------------------------------------------------------------
// Masked text reveal helper
// Wraps each line's content in an overflow:hidden container so the text
// slides up from behind a clip rather than appearing in place.
// ---------------------------------------------------------------------------

/**
 * Animate an array of text elements with a masked reveal (clip from bottom).
 * Elements must already exist in the DOM.
 */
export function maskedReveal(
  elements: Element[],
  scrollTrigger?: ScrollTrigger.Vars,
): gsap.core.Tween {
  return gsap.from(elements, {
    yPercent: 110,
    opacity: 0,
    duration: DURATION.largeType,
    ease: EASE.cinematic,
    stagger: STAGGER.words,
    scrollTrigger,
  });
}

// Re-export tokens for convenience
export { DURATION, EASE, STAGGER, SCROLL };
