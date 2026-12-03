"use client";

import { useEffect, useRef, useCallback } from "react";
import { useReducedMotion } from "@/lib/utils/useReducedMotion";

/**
 * CustomCursor — contextual, environment-aware cursor system.
 *
 * States:
 *   idle      — small dot + lagging ring
 *   link      — ring expands + directional tint
 *   project   — ring expands + "VIEW" label
 *   image     — ring becomes a frame (larger square-ish)
 *   click     — compression scale on mousedown
 *
 * Environment colors (detected from data-env attribute on sections):
 *   organic   — acid-green  #B6F09C
 *   cosmic    — violet      #A78BFA
 *   neo       — acid-yellow #D5FF00
 *   ocean     — aqua        #6EE7D8
 */

type CursorState = "idle" | "link" | "project" | "image";

const ENV_COLORS: Record<string, string> = {
  organic: "#B6F09C",
  cosmic:  "#A78BFA",
  neo:     "#D5FF00",
  ocean:   "#6EE7D8",
  default: "rgba(255,255,255,0.8)",
};

function getEnvColor(el: Element | null): string {
  if (!el) return ENV_COLORS.default;
  let cur: Element | null = el;
  while (cur) {
    const env = cur.getAttribute("data-env");
    if (env && ENV_COLORS[env]) return ENV_COLORS[env];
    cur = cur.parentElement;
  }
  return ENV_COLORS.default;
}

function getCursorState(el: Element | null): CursorState {
  if (!el) return "idle";
  let cur: Element | null = el;
  while (cur) {
    if (cur.getAttribute("data-cursor") === "project") return "project";
    if (cur.getAttribute("data-cursor") === "image") return "image";
    const tag = cur.tagName.toLowerCase();
    if (tag === "a" || tag === "button" || cur.getAttribute("role") === "button") return "link";
    cur = cur.parentElement;
  }
  return "idle";
}

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number>(0);
  const enteredRef = useRef(false);
  const prefersReduced = useReducedMotion();

  // Lerped ring position
  const posRef = useRef({ mx: -100, my: -100, rx: -100, ry: -100 });
  const stateRef = useRef<CursorState>("idle");
  const colorRef = useRef(ENV_COLORS.default);

  const applyRingStyle = useCallback((state: CursorState, color: string) => {
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!ring) return;

    ring.style.borderColor = color;
    ring.style.transition = "width 0.25s cubic-bezier(0.16,1,0.3,1), height 0.25s cubic-bezier(0.16,1,0.3,1), border-color 0.3s ease, border-radius 0.25s ease, opacity 0.2s ease";

    switch (state) {
      case "project":
        ring.style.width = "72px";
        ring.style.height = "72px";
        ring.style.borderRadius = "50%";
        if (label) { label.style.opacity = "1"; label.style.color = color; }
        break;
      case "image":
        ring.style.width = "60px";
        ring.style.height = "60px";
        ring.style.borderRadius = "4px";
        if (label) label.style.opacity = "0";
        break;
      case "link":
        ring.style.width = "44px";
        ring.style.height = "44px";
        ring.style.borderRadius = "50%";
        if (label) label.style.opacity = "0";
        break;
      default: // idle
        ring.style.width = "28px";
        ring.style.height = "28px";
        ring.style.borderRadius = "50%";
        if (label) label.style.opacity = "0";
    }
  }, []);

  useEffect(() => {
    // Don't render on touch devices
    if (typeof window === "undefined") return;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const pos = posRef.current;

    const onMouseMove = (e: MouseEvent) => {
      pos.mx = e.clientX;
      pos.my = e.clientY;

      if (!enteredRef.current) {
        enteredRef.current = true;
        pos.rx = pos.mx;
        pos.ry = pos.my;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }

      // Dot tracks immediately
      dot.style.transform = `translate(${pos.mx - 4}px, ${pos.my - 4}px)`;

      // Update cursor state
      const target = e.target as Element | null;
      const newState = getCursorState(target);
      const newColor = getEnvColor(target);

      if (newState !== stateRef.current || newColor !== colorRef.current) {
        stateRef.current = newState;
        colorRef.current = newColor;
        applyRingStyle(newState, newColor);
        // Dot color
        dot.style.backgroundColor = newColor;
        dot.style.transition = "background-color 0.3s ease";
      }

      if (prefersReduced) {
        ring.style.transform = `translate(${pos.mx - 14}px, ${pos.my - 14}px)`;
      }
    };

    const onMouseDown = () => {
      if (dot) { dot.style.transform = `${dot.style.transform} scale(0.6)`; }
      if (ring) { ring.style.transform = `${ring.style.transform} scale(0.85)`; }
    };

    const onMouseUp = () => {
      // Restore — the next mousemove will reset transform
    };

    const animate = () => {
      if (!prefersReduced) {
        pos.rx += (pos.mx - pos.rx) * 0.12;
        pos.ry += (pos.my - pos.ry) * 0.12;

        const halfW = parseInt(ring.style.width || "28") / 2;
        const halfH = parseInt(ring.style.height || "28") / 2;

        ring.style.transform = `translate(${pos.rx - halfW}px, ${pos.ry - halfH}px)`;
        // Keep label centered on ring
        if (labelRef.current) {
          labelRef.current.style.transform = `translate(${pos.rx - 20}px, ${pos.ry - 8}px)`;
        }

        rafRef.current = requestAnimationFrame(animate);
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    if (!prefersReduced) {
      rafRef.current = requestAnimationFrame(animate);
    }

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReduced, applyRingStyle]);

  // On touch devices render nothing
  if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
    return null;
  }

  return (
    <>
      {/* Dot — tracks cursor exactly */}
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: ENV_COLORS.default,
          pointerEvents: "none",
          zIndex: 9999,
          willChange: "transform",
          opacity: 0,
          transform: "translate(-100px, -100px)",
        }}
      />
      {/* Ring — lags behind */}
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 28,
          height: 28,
          borderRadius: "50%",
          border: `1.5px solid ${ENV_COLORS.default}`,
          pointerEvents: "none",
          zIndex: 9998,
          willChange: "transform",
          opacity: 0,
          transform: "translate(-100px, -100px)",
        }}
      />
      {/* Contextual label — "VIEW" for projects */}
      <span
        ref={labelRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          fontFamily: "var(--font-mono, monospace)",
          fontSize: "0.5rem",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          color: ENV_COLORS.default,
          pointerEvents: "none",
          zIndex: 9999,
          opacity: 0,
          whiteSpace: "nowrap",
          transform: "translate(-100px, -100px)",
          transition: "opacity 0.2s ease",
          width: "40px",
          textAlign: "center",
        }}
      >
        VIEW
      </span>
    </>
  );
}

export default CustomCursor;
