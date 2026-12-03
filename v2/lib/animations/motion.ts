/**
 * motion.ts — Unified motion design system
 *
 * All animation durations, easings, stagger timings and scroll configs
 * live here. Import from this file instead of hardcoding values in components.
 *
 * Three tiers:
 *   STRUCTURAL  — section entrances, image reveals, large typography (slow, cinematic)
 *   INTERACTIVE — hover, click, cursor, nav (fast, responsive)
 *   SPRING      — magnetic buttons, cursor morphs, physics-influenced elements
 */

// ---------------------------------------------------------------------------
// Duration tokens (seconds)
// ---------------------------------------------------------------------------
export const DURATION = {
  // Structural
  sectionEntrance: 1.0,
  imageReveal: 1.2,
  largeType: 1.0,
  envTransition: 1.4,
  projectReveal: 1.1,

  // Interactive
  buttonHover: 0.25,
  buttonClick: 0.15,
  navTransition: 0.3,
  cursorMorph: 0.2,
  uiTransition: 0.2,

  // Loader
  loaderStroke: 0.9,
  loaderHold: 0.3,
  loaderDissolve: 0.5,
} as const;

// ---------------------------------------------------------------------------
// Easing tokens
// ---------------------------------------------------------------------------
export const EASE = {
  // Structural — smooth deceleration
  out: "power3.out",
  inOut: "power2.inOut",
  cinematic: "power4.out",
  imageReveal: "power2.inOut",

  // Interactive — snappy
  snap: "power2.out",
  snapIn: "power2.in",

  // Spring — selective physics
  spring: "elastic.out(1, 0.4)",
  springLight: "back.out(1.2)",
  springMagnetic: "power3.out",

  // Env transitions
  envWash: "power3.inOut",
} as const;

// ---------------------------------------------------------------------------
// Stagger tokens (seconds between each child)
// ---------------------------------------------------------------------------
export const STAGGER = {
  chars: 0.03,
  words: 0.08,
  items: 0.1,
  cards: 0.15,
  milestones: 0.12,
} as const;

// ---------------------------------------------------------------------------
// ScrollTrigger defaults
// ---------------------------------------------------------------------------
export const SCROLL = {
  /** Section content enters viewport */
  sectionStart: "top 85%",
  /** Earlier trigger for large structural elements */
  earlyStart: "top 90%",
  /** Late trigger for elements that should appear when nearly centered */
  lateStart: "top 65%",
  /** Pin configuration */
  pinSnap: { snap: { snapTo: 1, duration: 0.3, ease: "power2.inOut" } },
} as const;

// ---------------------------------------------------------------------------
// Environment color tokens (match tailwind.config.ts exactly)
// ---------------------------------------------------------------------------
export const ENV = {
  organic: { bg: "#101C1A", accent: "#B6F09C" },
  cosmic: { bg: "#171322", accent: "#A78BFA" },
  neo: { bg: "#111315", accent: "#D5FF00" },
  ocean: { bg: "#101B2D", accent: "#6EE7D8" },
} as const;

export type EnvName = keyof typeof ENV;

// ---------------------------------------------------------------------------
// Environment transition configs
// Each boundary gets its own technique name consumed by EnvTransition component
// ---------------------------------------------------------------------------
export const ENV_TRANSITIONS: Record<string, { from: EnvName; to: EnvName; technique: TransitionTechnique }> = {
  "hero-about":        { from: "organic", to: "cosmic",  technique: "particleDissolve" },
  "about-projects":    { from: "cosmic",  to: "neo",     technique: "maskedWipe" },
  "skills-journey":    { from: "neo",     to: "cosmic",  technique: "inkBleed" },
  "journey-beyondtech":{ from: "cosmic",  to: "cosmic",  technique: "none" },
  "beyondtech-map":    { from: "cosmic",  to: "ocean",   technique: "depthFade" },
  "map-terminal":      { from: "ocean",   to: "neo",     technique: "colorWash" },
  "terminal-contact":  { from: "neo",     to: "ocean",   technique: "depthFade" },
} as const;

export type TransitionTechnique =
  | "particleDissolve"
  | "maskedWipe"
  | "inkBleed"
  | "depthFade"
  | "colorWash"
  | "none";

// ---------------------------------------------------------------------------
// Performance tier detection
// Used to decide animation complexity per device
// ---------------------------------------------------------------------------
export type MotionTier = "full" | "reduced" | "minimal";

/**
 * Detect appropriate motion tier at runtime.
 * Call only in a browser context (useEffect or event handler).
 */
export function detectMotionTier(): MotionTier {
  if (typeof window === "undefined") return "full";

  // User explicitly requested reduced motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "minimal";
  }

  // Low memory device heuristic
  const nav = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number };
  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;

  if (memory <= 1 || cores <= 2) return "reduced";
  if (memory <= 2 || cores <= 3) return "reduced";

  return "full";
}

// ---------------------------------------------------------------------------
// Particle counts per tier
// ---------------------------------------------------------------------------
export const PARTICLE_COUNT: Record<MotionTier, number> = {
  full: 180,
  reduced: 80,
  minimal: 0,
};
