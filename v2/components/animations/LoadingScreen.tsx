"use client";

import { useEffect, useRef } from "react";
import { detectMotionTier } from "@/lib/animations/motion";

/**
 * LoadingScreen — cinematic AK monogram opener.
 *
 * Sequence:
 *  1. Deep near-black Organic bg with subtle drifting particles.
 *  2. "A" and "K" stroke-reveal in acid-green.
 *  3. Brief hold, then the whole screen dissolves into the Hero.
 *
 * Skipped on return visits (sessionStorage flag).
 * Reduced-motion: instant fade, no particles.
 * Low-performance devices: no particles, faster fade.
 */
export function LoadingScreen() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const aPathRef = useRef<SVGPathElement>(null);
  const kPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    // Skip on return visits
    const SKIP_KEY = "ak_loader_seen";
    if (sessionStorage.getItem(SKIP_KEY)) {
      el.style.display = "none";
      return;
    }
    sessionStorage.setItem(SKIP_KEY, "1");

    const tier = detectMotionTier();

    // Reduced-motion or minimal tier — instant fade
    if (tier === "minimal") {
      el.style.transition = "opacity 0.3s ease";
      el.style.opacity = "0";
      setTimeout(() => { el.style.display = "none"; }, 350);
      return;
    }

    // ── Particle canvas ────────────────────────────────────────────────────
    const canvas = canvasRef.current;
    let animId = 0;

    if (canvas && tier !== "reduced") {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        let W = canvas.width = window.innerWidth;
        let H = canvas.height = window.innerHeight;
        const COUNT = 60;
        const particles = Array.from({ length: COUNT }, () => ({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.2 + 0.3,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          alpha: Math.random() * 0.4 + 0.1,
        }));

        const drawParticles = () => {
          ctx.clearRect(0, 0, W, H);
          particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0) p.x = W;
            if (p.x > W) p.x = 0;
            if (p.y < 0) p.y = H;
            if (p.y > H) p.y = 0;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(182,240,156,${p.alpha})`;
            ctx.fill();
          });
          animId = requestAnimationFrame(drawParticles);
        };

        const onResize = () => {
          W = canvas.width = window.innerWidth;
          H = canvas.height = window.innerHeight;
        };
        window.addEventListener("resize", onResize);
        drawParticles();

        // cleanup captured in outer cleanup
        (canvas as HTMLCanvasElement & { _cleanup?: () => void })._cleanup = () => {
          cancelAnimationFrame(animId);
          window.removeEventListener("resize", onResize);
        };
      }
    }

    // ── SVG stroke animation ───────────────────────────────────────────────
    const aPath = aPathRef.current;
    const kPath = kPathRef.current;

    const animatePath = (path: SVGPathElement | null, delay: number) => {
      if (!path) return;
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      path.style.transition = `stroke-dashoffset 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s`;
      // Trigger
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          path.style.strokeDashoffset = "0";
        });
      });
    };

    // Start stroke after a tiny paint delay
    const strokeTimer = setTimeout(() => {
      animatePath(aPath, 0);
      animatePath(kPath, 0.15);
    }, 80);

    // ── Hold then dissolve ─────────────────────────────────────────────────
    // Total: ~80 stroke start + ~700ms draw + ~300ms hold + ~500ms fade
    const canvasEl = canvasRef.current as (HTMLCanvasElement & { _cleanup?: () => void }) | null;

    const dissolveTimer = setTimeout(() => {
      el.style.transition = "opacity 0.5s cubic-bezier(0.16,1,0.3,1)";
      el.style.opacity = "0";

      setTimeout(() => {
        el.style.display = "none";
        canvasEl?._cleanup?.();
      }, 520);
    }, 1100);

    return () => {
      clearTimeout(strokeTimer);
      clearTimeout(dissolveTimer);
      canvasEl?._cleanup?.();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        backgroundColor: "#0C1614",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: 1,
      }}
    >
      {/* Drifting particle canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          display: "block",
        }}
      />

      {/* AK monogram — SVG stroke reveal */}
      <svg
        viewBox="0 0 120 80"
        width="clamp(100px, 20vw, 180px)"
        height="auto"
        fill="none"
        style={{ position: "relative", zIndex: 1 }}
        aria-hidden="true"
      >
        {/*
          "A" — two diagonal strokes meeting at a peak with a crossbar.
          Path drawn as a continuous outline so stroke-dashoffset reveal works.
        */}
        <path
          ref={aPathRef}
          d="M4 72 L28 8 L52 72 M12 50 L44 50"
          stroke="#B6F09C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ fill: "none" }}
        />
        {/*
          "K" — vertical spine + upper diagonal + lower diagonal.
        */}
        <path
          ref={kPathRef}
          d="M68 8 L68 72 M68 40 L112 8 M68 40 L112 72"
          stroke="#B6F09C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ fill: "none" }}
        />
      </svg>

      {/* Subtle bottom label */}
      <span
        style={{
          position: "absolute",
          bottom: "2.5rem",
          left: "50%",
          transform: "translateX(-50%)",
          fontFamily: "var(--font-mono, ui-monospace, monospace)",
          fontSize: "0.6rem",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "rgba(182,240,156,0.3)",
          whiteSpace: "nowrap",
        }}
      >
        anirudh kurgund
      </span>
    </div>
  );
}

export default LoadingScreen;
