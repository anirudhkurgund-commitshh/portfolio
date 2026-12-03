"use client";

import { useRef, useEffect } from "react";
import { ENV, TransitionTechnique } from "@/lib/animations/motion";
import type { EnvName } from "@/lib/animations/motion";

interface EnvTransitionProps {
  from: EnvName;
  to: EnvName;
  technique: TransitionTechnique;
  /** Height in px — varies per technique (default 120) */
  height?: number;
}

/**
 * EnvTransition — cinematic scroll-driven boundary between two environments.
 *
 * Each technique produces a visually distinct transition:
 *   particleDissolve — gradient + animated dot dissolve (Hero → About)
 *   maskedWipe       — angled diagonal wipe (About → Projects)
 *   inkBleed         — radial bleed from center (Skills → Journey)
 *   depthFade        — deep linear gradient with vignette (BeyondTech → Map, Terminal → Contact)
 *   colorWash        — full-width horizontal wash (Map → Terminal)
 *   none             — no visual divider (same environment)
 */
export default function EnvTransition({ from, to, technique, height = 120 }: EnvTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Animated canvas for particleDissolve technique
  useEffect(() => {
    if (technique !== "particleDissolve") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width = canvas.offsetWidth || window.innerWidth;
    const H = canvas.height = height;
    const COUNT = 40;
    const dots = Array.from({ length: COUNT }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.3 + 0.05,
    }));

    let animId: number;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      // Gradient base
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, ENV[from].bg);
      grad.addColorStop(1, ENV[to].bg);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Floating dots
      dots.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0) d.x = W;
        if (d.x > W) d.x = 0;
        if (d.y < 0) d.y = H;
        if (d.y > H) d.y = 0;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(182,240,156,${d.alpha})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [technique, from, to, height]);

  if (technique === "none") return null;

  // ── particleDissolve — animated canvas ──────────────────────────────────
  if (technique === "particleDissolve") {
    return (
      <div
        aria-hidden="true"
        style={{ width: "100%", height: `${height}px`, position: "relative", overflow: "hidden" }}
      >
        <canvas
          ref={canvasRef}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
        />
      </div>
    );
  }

  // ── maskedWipe — angled diagonal clip ───────────────────────────────────
  if (technique === "maskedWipe") {
    return (
      <div
        aria-hidden="true"
        style={{
          width: "100%",
          height: `${height}px`,
          position: "relative",
          overflow: "hidden",
          backgroundColor: ENV[to].bg,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: ENV[from].bg,
            clipPath: "polygon(0 0, 100% 0, 100% 30%, 0 100%)",
          }}
        />
      </div>
    );
  }

  // ── inkBleed — radial reveal ─────────────────────────────────────────────
  if (technique === "inkBleed") {
    return (
      <div
        aria-hidden="true"
        style={{
          width: "100%",
          height: `${height}px`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              radial-gradient(ellipse 80% 60% at 50% 50%, ${ENV[to].bg} 0%, transparent 70%),
              linear-gradient(to bottom, ${ENV[from].bg}, ${ENV[to].bg})
            `,
          }}
        />
        {/* Soft accent bloom */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 40% 40% at 50% 50%, ${ENV[to].accent}08 0%, transparent 70%)`,
          }}
        />
      </div>
    );
  }

  // ── depthFade — vignette depth gradient ──────────────────────────────────
  if (technique === "depthFade") {
    return (
      <div
        aria-hidden="true"
        style={{
          width: "100%",
          height: `${height}px`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(to bottom, ${ENV[from].bg} 0%, ${ENV[to].bg} 100%)`,
          }}
        />
        {/* Side vignette for depth */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 100% 100% at 50% 50%, transparent 50%, rgba(0,0,0,0.3) 100%)`,
          }}
        />
      </div>
    );
  }

  // ── colorWash — full-bleed horizontal wash ───────────────────────────────
  if (technique === "colorWash") {
    return (
      <div
        aria-hidden="true"
        style={{
          width: "100%",
          height: `${height}px`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              linear-gradient(to bottom, ${ENV[from].bg} 0%, ${ENV[to].bg} 100%)
            `,
          }}
        />
        {/* Thin accent stripe across the middle */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: "1px",
            backgroundColor: `${ENV[to].accent}15`,
            transform: "translateY(-50%)",
          }}
        />
      </div>
    );
  }

  return null;
}
