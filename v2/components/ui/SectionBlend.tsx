"use client";

/**
 * SectionBlend — a thin gradient strip that blends two section background
 * colours so the boundary between them feels intentional rather than abrupt.
 *
 * Usage:
 *   <SectionBlend from="#101C1A" to="#171322" />
 *
 * The strip is purely visual (aria-hidden) and has no interactive surface.
 */
interface SectionBlendProps {
  from: string;
  to: string;
  /** Height in pixels (default 80) */
  height?: number;
}

export default function SectionBlend({ from, to, height = 80 }: SectionBlendProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: "100%",
        height: `${height}px`,
        background: `linear-gradient(to bottom, ${from}, ${to})`,
        display: "block",
        pointerEvents: "none",
      }}
    />
  );
}
