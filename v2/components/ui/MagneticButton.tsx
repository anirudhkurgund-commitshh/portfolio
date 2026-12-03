"use client";

import React, { useRef, useCallback } from "react";

interface MagneticButtonProps {
  children: React.ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  strength = 40,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const boundary = 60;
      if (dist < boundary) {
        const factor = (boundary - dist) / boundary;
        ref.current.style.transform = `translate(${dx * factor * (strength / 40)}px, ${dy * factor * (strength / 40)}px)`;
      }
    },
    [prefersReducedMotion, strength]
  );

  const handleMouseLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = "translate(0px, 0px)";
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ display: "inline-flex", transition: "transform 0.3s ease" }}
    >
      {children}
    </div>
  );
}

export default MagneticButton;
