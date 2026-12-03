import type { Config } from "tailwindcss";

/**
 * Four colour environments (design tokens). Each environment governs a set of
 * sections. The exact hex values come from the V2 spec and must not be changed.
 *
 *   Organic Future   — Hero                          (bg, accent, warm, light)
 *   Cosmic Editorial — About + Journey               (bg, accent, coral, mist)
 *   Neo-Industrial   — Projects + Skills              (bg, acid, orange, chalk)
 *   Deep Ocean       — Contact + Footer               (bg, aqua, amber, ice)
 *
 * Section-semantic tokens (hero, about, journey, projects, skills, contact,
 * footer) are aliases that point at the environment which governs them, so
 * markup can use e.g. `bg-projects-bg` / `text-hero-accent` directly.
 */

const organic = {
  bg: "#101C1A",
  accent: "#B6F09C",
  warm: "#D6BFA4",
  light: "#E9E7DF",
} as const;

const cosmic = {
  bg: "#171322",
  accent: "#A78BFA",
  coral: "#FF8C69",
  mist: "#E8E0F5",
} as const;

const neo = {
  bg: "#111315",
  acid: "#D5FF00",
  orange: "#FF704F",
  chalk: "#F1F0E8",
} as const;

const ocean = {
  bg: "#101B2D",
  aqua: "#6EE7D8",
  amber: "#F2B880",
  ice: "#E6ECF4",
} as const;

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./styles/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Colour environments
        organic,
        cosmic,
        neo,
        ocean,
        // Section-semantic mapping (each governed by its environment)
        hero: organic,
        about: cosmic,
        journey: cosmic,
        projects: neo,
        skills: neo,
        contact: ocean,
        footer: ocean,
      },
      fontFamily: {
        // Phase 3 wires these via next/font (Space Grotesk + Playfair Display).
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
