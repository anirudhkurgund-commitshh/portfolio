"use client";

import { useEffect, useRef } from "react";
import { getDeviceTier } from "@/lib/utils/deviceCapability";

interface Particle {
  x: number;
  y: number;
  r: number;
  color: string;
  speed: number;
  twinkle: number;
  // drift velocity
  dvx: number;
  dvy: number;
  // morph target position
  tx: number;
  ty: number;
  // base (random) position for star formation
  bx: number;
  by: number;
}

type Formation = "stars" | "grid" | "orbit" | "wave";

/**
 * Particle field with:
 * - Slow random drift (wraps at edges)
 * - Constellation connection lines between nearby particles
 * - Mouse repulsion within 150px
 * - Scroll-driven formation morphing (grid, orbit, wave)
 * - Mobile: reduced count, no connection lines, no orbit/wave
 * - Adaptive rendering via device capability tier
 * - Bloom/glow effect on high-tier devices (Phase F)
 */
export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tier = getDeviceTier();

    // Low tier: draw 60 static particles once, no animation
    if (tier === "low") {
      let W = (canvas.width = window.innerWidth);
      let H = (canvas.height = window.innerHeight);
      const palette = ["#B6F09C", "#D6BFA4", "#ffffff"];
      for (let i = 0; i < 60; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const r = Math.random() * 1.2 + 0.4;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.globalAlpha = Math.random() * 0.5 + 0.3;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const onResize = () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < 60; i++) {
          ctx.beginPath();
          ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 1.2 + 0.4, 0, Math.PI * 2);
          ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
          ctx.globalAlpha = Math.random() * 0.5 + 0.3;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };
      window.addEventListener("resize", onResize, { passive: true });
      return () => window.removeEventListener("resize", onResize);
    }

    const isMobile = window.innerWidth < 768;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    // Tier-based settings
    const NUM = tier === "high" ? 180 : 100;
    const REPEL_STRENGTH = tier === "high" ? 1.8 : 0.9;
    const showConstellations = true; // both high and medium show lines
    const REPEL_RADIUS = 150;
    const DRIFT_SPEED = 0.25;
    const LERP_FACTOR = 0.04;
    const LERP_SNAP = 2; // px — resume drift when this close to target

    // Glow canvas setup (high tier only)
    const glowCanvas = glowCanvasRef.current;
    let glowCtx: CanvasRenderingContext2D | null = null;
    if (tier === "high" && glowCanvas) {
      glowCanvas.width = W;
      glowCanvas.height = H;
      glowCtx = glowCanvas.getContext("2d");
    }

    let mouseX = -9999;
    let mouseY = -9999;
    let t = 0;
    let currentFormation: Formation = "stars";

    const particles: Particle[] = Array.from({ length: NUM }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 0.5 + 0.3) * DRIFT_SPEED;
      const x = Math.random() * W;
      const y = Math.random() * H;
      return {
        x,
        y,
        r: Math.random() * 1.6 + 0.3,
        color: Math.random() > 0.4 ? "#B6F09C" : "#D6BFA4",
        speed: Math.random() * 0.4 + 0.05,
        twinkle: Math.random() * Math.PI * 2,
        dvx: Math.cos(angle) * speed,
        dvy: Math.sin(angle) * speed,
        tx: x,
        ty: y,
        bx: x,
        by: y,
      };
    });

    // ── Formation target calculators ──────────────────────────────────────

    function setTargetsStars() {
      for (let i = 0; i < NUM; i++) {
        const p = particles[i];
        p.tx = p.bx;
        p.ty = p.by;
      }
    }

    function setTargetsGrid() {
      const cols = Math.ceil(Math.sqrt(NUM));
      const rows = Math.ceil(NUM / cols);
      const spacing = Math.min(W, H) * 0.6 / cols;
      const centerX = W / 2;
      const centerY = H / 2;
      for (let i = 0; i < NUM; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        particles[i].tx = centerX + (col - cols / 2) * spacing;
        particles[i].ty = centerY + (row - rows / 2) * spacing;
      }
    }

    function setTargetsOrbit() {
      const minDim = Math.min(W, H);
      const radii = [
        minDim * 0.15,
        minDim * 0.28,
        minDim * 0.42,
      ];
      const centerX = W / 2;
      const centerY = H / 2;
      // Distribute particles across rings proportionally to circumference
      const ringCounts = [
        Math.round(NUM * 0.25),
        Math.round(NUM * 0.35),
        NUM - Math.round(NUM * 0.25) - Math.round(NUM * 0.35),
      ];
      let idx = 0;
      for (let ring = 0; ring < 3; ring++) {
        const count = ringCounts[ring];
        const radius = radii[ring];
        for (let j = 0; j < count && idx < NUM; j++, idx++) {
          const angle = (j / count) * Math.PI * 2;
          particles[idx].tx = centerX + radius * Math.cos(angle);
          particles[idx].ty = centerY + radius * Math.sin(angle);
        }
      }
    }

    function setTargetsWave() {
      const centerY = H / 2;
      for (let i = 0; i < NUM; i++) {
        particles[i].tx = (i / NUM) * W;
        particles[i].ty = centerY + Math.sin((i / NUM) * Math.PI * 4) * (H * 0.2);
      }
    }

    function applyFormation(f: Formation) {
      if (f === "stars") setTargetsStars();
      else if (f === "grid") setTargetsGrid();
      else if (f === "orbit") setTargetsOrbit();
      else if (f === "wave") setTargetsWave();
    }

    // ── Scroll → formation mapping ────────────────────────────────────────

    function getFormationForProgress(progress: number): Formation {
      if (isMobile) {
        // Mobile: only stars and grid
        if (progress < 0.15) return "stars";
        if (progress < 0.70) return "grid";
        return "stars";
      }
      if (progress < 0.15) return "stars";
      if (progress < 0.30) return "grid";
      if (progress < 0.50) return "orbit";
      if (progress < 0.70) return "wave";
      return "stars";
    }

    // ── Connection distance: tighter during formations ────────────────────

    function getConnectDist(f: Formation): number {
      return f === "stars" ? 120 : 80;
    }

    let animId: number;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      t += 0.012;

      // Read scroll progress
      const scrollMax = document.body.scrollHeight - window.innerHeight;
      const scrollProgress = scrollMax > 0 ? Math.min(1, window.scrollY / scrollMax) : 0;

      const newFormation = getFormationForProgress(scrollProgress);
      if (newFormation !== currentFormation) {
        currentFormation = newFormation;
        applyFormation(currentFormation);
      }

      const CONNECT_DIST = getConnectDist(currentFormation);
      const isStars = currentFormation === "stars";

      const mx = mouseX;
      const my = mouseY;

      // Update positions
      for (let i = 0; i < NUM; i++) {
        const p = particles[i];

        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        const distToTarget = Math.sqrt(dx * dx + dy * dy);

        if (isStars || distToTarget < LERP_SNAP) {
          // Near target (or in star formation) — apply drift
          p.x += p.dvx;
          p.y += p.dvy;

          // Keep base position in sync when drifting freely
          if (isStars) {
            p.bx = p.x;
            p.by = p.y;
            p.tx = p.x;
            p.ty = p.y;
          }

          // Wrap at edges
          if (p.x < -2) { p.x = W + 2; p.bx = p.x; }
          else if (p.x > W + 2) { p.x = -2; p.bx = p.x; }
          if (p.y < -2) { p.y = H + 2; p.by = p.y; }
          else if (p.y > H + 2) { p.y = -2; p.by = p.y; }
        } else {
          // Lerp toward target
          p.x += dx * LERP_FACTOR;
          p.y += dy * LERP_FACTOR;
        }

        // Mouse repulsion
        const mdx = p.x - mx;
        const mdy = p.y - my;
        const mdist2 = mdx * mdx + mdy * mdy;
        if (mdist2 < REPEL_RADIUS * REPEL_RADIUS) {
          const mdist = Math.sqrt(mdist2);
          if (mdist > 0) {
            const force = (REPEL_RADIUS - mdist) / REPEL_RADIUS;
            p.x += (mdx / mdist) * force * REPEL_STRENGTH;
            p.y += (mdy / mdist) * force * REPEL_STRENGTH;
          }
        }
      }

      // Draw connection lines (when tier supports it, desktop only)
      if (showConstellations && !isMobile) {
        for (let i = 0; i < NUM; i++) {
          const a = particles[i];
          if (a.x < -CONNECT_DIST || a.x > W + CONNECT_DIST) continue;
          if (a.y < -CONNECT_DIST || a.y > H + CONNECT_DIST) continue;

          for (let j = i + 1; j < NUM; j++) {
            const b = particles[j];
            const ddx = a.x - b.x;
            const ddy = a.y - b.y;
            if (Math.abs(ddx) > CONNECT_DIST || Math.abs(ddy) > CONNECT_DIST) continue;
            const dist = Math.sqrt(ddx * ddx + ddy * ddy);
            if (dist < CONNECT_DIST) {
              const opacity = (1 - dist / CONNECT_DIST) * 0.3;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = "#B6F09C";
              ctx.globalAlpha = opacity;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        }
      }

      // Draw particles
      for (let i = 0; i < NUM; i++) {
        const p = particles[i];
        const op = 0.35 + 0.4 * Math.sin(t * p.speed * 2 + p.twinkle);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = op;
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      // Glow layer: copy main canvas to glow canvas (high tier only)
      if (tier === "high" && glowCtx && glowCanvas) {
        glowCtx.clearRect(0, 0, W, H);
        glowCtx.drawImage(canvas, 0, 0);
      }

      animId = requestAnimationFrame(draw);
    };

    const onMouse = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const onMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      // Also resize glow canvas
      if (tier === "high" && glowCanvas) {
        glowCanvas.width = W;
        glowCanvas.height = H;
      }
      // Recalculate targets for current formation after resize
      if (currentFormation !== "stars") {
        applyFormation(currentFormation);
      }
    };

    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          display: "block",
        }}
      />
      <canvas
        ref={glowCanvasRef}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          display: "block",
          filter: "blur(6px) brightness(2)",
          opacity: 0.3,
          mixBlendMode: "screen" as const,
        }}
      />
    </>
  );
}
