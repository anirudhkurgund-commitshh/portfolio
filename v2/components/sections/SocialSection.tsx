"use client";

import { useRef, useEffect, useState } from "react";

const INSTAGRAM_URL = "https://instagram.com/anirudh_kurgund_1298";
const GITHUB_URL    = "https://github.com/anirudhkurgund-commitshh";
const EMAIL         = "anirudhkurgund@gmail.com";
const LINKEDIN_URL  = "https://linkedin.com/in/anirudhkurgund";
const TELEGRAM_URL  = "https://t.me/Anirudh_kurgund_1298";
const SNAPCHAT_URL  = "https://snapchat.com/add/anirudh_kurgund";

type NodeId = "instagram" | "github" | "mail" | "linkedin" | "telegram" | "snapchat" | null;

const NODE_CFG = [
  {
    id: "instagram" as const,
    label: "Instagram",
    sub: "The Creative Side",
    action: "Explore ↗",
    href: INSTAGRAM_URL,
    target: "_blank" as const,
    color: "#A78BFA",
    orbitRadius: 130,
    orbitSpeed: 0.00018,
    orbitOffset: 0,
  },
  {
    id: "github" as const,
    label: "GitHub",
    sub: "The Builder Side",
    action: "Explore ↗",
    href: GITHUB_URL,
    target: "_blank" as const,
    color: "#E0E8FF",
    orbitRadius: 100,
    orbitSpeed: 0.00012,
    orbitOffset: (2 * Math.PI) / 3,
  },
  {
    id: "mail" as const,
    label: "Email",
    sub: "Direct Connection",
    action: "Send a message ↗",
    href: `mailto:${EMAIL}`,
    target: undefined,
    color: "#F2D084",
    orbitRadius: 165,
    orbitSpeed: 0.00009,
    orbitOffset: (4 * Math.PI) / 3,
  },
  {
    id: "linkedin" as const,
    label: "LinkedIn",
    sub: "Professional Network",
    action: "Connect ↗",
    href: LINKEDIN_URL,
    target: "_blank" as const,
    color: "#60A5FA",
    orbitRadius: 115,
    orbitSpeed: 0.00014,
    orbitOffset: Math.PI / 4,
  },
  {
    id: "telegram" as const,
    label: "Telegram",
    sub: "Message Me",
    action: "Chat ↗",
    href: TELEGRAM_URL,
    target: "_blank" as const,
    color: "#38BDF8",
    orbitRadius: 150,
    orbitSpeed: 0.00011,
    orbitOffset: (5 * Math.PI) / 4,
  },
  {
    id: "snapchat" as const,
    label: "Snapchat",
    sub: "The Fun Side",
    action: "Add me ↗",
    href: SNAPCHAT_URL,
    target: "_blank" as const,
    color: "#FDE047",
    orbitRadius: 135,
    orbitSpeed: 0.00016,
    orbitOffset: (3 * Math.PI) / 2,
  },
];

// Draw Instagram icon path on canvas (rounded rect + circle + dot)
function drawInstagram(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const s = size * 0.5;
  const r = s * 0.28;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - s, y - s, s * 2, s * 2, r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, s * 0.52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.6, y - s * 0.6, s * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

// Draw GitHub icon (octocat simplified as overlapping circles)
function drawGithub(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const s = size * 0.52;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  // Head circle
  ctx.beginPath();
  ctx.arc(x, y - s * 0.1, s * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  // Cat ears
  ctx.beginPath();
  ctx.moveTo(x - s * 0.45, y - s * 0.65);
  ctx.lineTo(x - s * 0.65, y - s * 1.0);
  ctx.lineTo(x - s * 0.2, y - s * 0.75);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + s * 0.45, y - s * 0.65);
  ctx.lineTo(x + s * 0.65, y - s * 1.0);
  ctx.lineTo(x + s * 0.2, y - s * 0.75);
  ctx.stroke();
  // Tail / body arc
  ctx.beginPath();
  ctx.moveTo(x - s * 0.3, y + s * 0.5);
  ctx.quadraticCurveTo(x, y + s * 1.1, x + s * 0.3, y + s * 0.5);
  ctx.stroke();
}

// Draw Mail icon
function drawMail(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const s = size * 0.5;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - s, y - s * 0.65, s * 2, s * 1.3, 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - s, y - s * 0.65);
  ctx.lineTo(x, y + s * 0.1);
  ctx.lineTo(x + s, y - s * 0.65);
  ctx.stroke();
}

// Draw LinkedIn icon — "in" in a rounded rect
function drawLinkedIn(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const s = size * 0.52;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.4;
  // Outer rounded rect
  ctx.beginPath();
  ctx.roundRect(x - s, y - s, s * 2, s * 2, s * 0.22);
  ctx.stroke();
  // "in" text approximation — vertical bar left
  const bw = s * 0.18;
  const bh = s * 0.9;
  ctx.fillRect(x - s * 0.52, y - s * 0.45, bw, bh);
  // Dot above left bar
  ctx.beginPath();
  ctx.arc(x - s * 0.52 + bw / 2, y - s * 0.62, bw * 0.6, 0, Math.PI * 2);
  ctx.fill();
  // Right "n" shape — vertical bar
  ctx.fillRect(x - s * 0.08, y - s * 0.2, bw, s * 0.65);
  // Top curve of "n"
  ctx.beginPath();
  ctx.arc(x + s * 0.12, y - s * 0.2, s * 0.22, Math.PI, 0);
  ctx.stroke();
  // Right bar of "n"
  ctx.fillRect(x + s * 0.22, y - s * 0.2, bw, s * 0.65);
}

// Draw Telegram icon — paper plane
function drawTelegram(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const s = size * 0.52;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.4;
  // Paper plane shape
  ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.3);       // tail left
  ctx.lineTo(x + s, y - s * 0.1);       // nose right
  ctx.lineTo(x - s * 0.1, y + s * 0.9); // bottom point
  ctx.lineTo(x - s * 0.1, y + s * 0.2); // fold line bottom
  ctx.moveTo(x + s, y - s * 0.1);       // back to nose
  ctx.lineTo(x - s * 0.1, y + s * 0.2); // fold line
  ctx.stroke();
  // Top wing fill
  ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.3);
  ctx.lineTo(x + s, y - s * 0.1);
  ctx.lineTo(x - s * 0.1, y + s * 0.2);
  ctx.closePath();
  ctx.globalAlpha = 0.25;
  ctx.fill();
  ctx.globalAlpha = 1;
}

// Draw Snapchat icon — ghost shape
function drawSnapchat(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const s = size * 0.5;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  // Ghost body — rounded top, wavy bottom
  ctx.beginPath();
  // Top dome
  ctx.arc(x, y - s * 0.1, s * 0.72, Math.PI, 0);
  // Right side down
  ctx.lineTo(x + s * 0.72, y + s * 0.5);
  // Right foot notch
  ctx.lineTo(x + s * 0.45, y + s * 0.3);
  ctx.lineTo(x + s * 0.2, y + s * 0.6);
  // Bottom center
  ctx.lineTo(x, y + s * 0.35);
  // Left foot notch
  ctx.lineTo(x - s * 0.2, y + s * 0.6);
  ctx.lineTo(x - s * 0.45, y + s * 0.3);
  ctx.lineTo(x - s * 0.72, y + s * 0.5);
  ctx.closePath();
  ctx.stroke();
  // Eyes
  ctx.beginPath();
  ctx.arc(x - s * 0.25, y - s * 0.1, s * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + s * 0.25, y - s * 0.1, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

interface ShootingStar {
  x: number; y: number; vx: number; vy: number;
  len: number; life: number; maxLife: number;
}

// Energy pulse travelling along a line
interface Pulse {
  nodeIdx: number;
  t: number; // 0 → 1 progress from core to node
  speed: number;
}

export default function SocialSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef  = useRef<HTMLDivElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const activeRef  = useRef<NodeId>(null);
  const [active, setActive] = useState<NodeId>(null);
  const nodePosRef = useRef<{ x: number; y: number }[]>([]);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    setPrefersReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Header fade-in via IntersectionObserver (no GSAP needed here)
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.style.transition = "opacity 0.8s ease, transform 0.8s ease";
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
        obs.disconnect();
      }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let W = 0, H = 0, cx = 0, cy = 0;

    const resize = () => {
      // Use the canvas element's own rendered size
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width  = w;
      canvas.height = h;
      W = w; H = h;
      cx = W / 2;
      cy = H / 2;
    };

    // Initial resize after paint
    requestAnimationFrame(resize);

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });

    // Background stars
    const BG_STARS = Array.from({ length: 100 }, () => ({
      x: Math.random(), y: Math.random(),
      r: Math.random() * 1.4 + 0.3,
      a: Math.random() * 0.5 + 0.1,
      ts: Math.random() * 0.002 + 0.0005,
      to: Math.random() * Math.PI * 2,
    }));

    // Shooting stars
    const shooting: ShootingStar[] = [];
    let nextShoot = 2000;

    // Energy pulses
    const pulses: Pulse[] = [];
    // Spawn one pulse per node at staggered intervals
    NODE_CFG.forEach((_, i) => {
      pulses.push({ nodeIdx: i, t: i / NODE_CFG.length, speed: 0.0004 + i * 0.0001 });
    });

    const angles = NODE_CFG.map(n => n.orbitOffset);
    let last = performance.now();

    const draw = (now: number) => {
      const dt = now - last;
      last = now;
      ctx.clearRect(0, 0, W, H);

      // ── BG stars ──────────────────────────────────────────────────────
      BG_STARS.forEach(s => {
        const tw = 0.4 + 0.6 * Math.sin(now * s.ts + s.to);
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(182,220,255,${s.a * tw})`;
        ctx.fill();
      });

      // ── Shooting stars ────────────────────────────────────────────────
      if (!prefersReduced && now > nextShoot) {
        const spd = Math.random() * 3 + 2.5;
        const ang = Math.random() * 0.3 + 0.1;
        shooting.push({
          x: Math.random() * W * 0.8, y: Math.random() * H * 0.3,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          len: Math.random() * 90 + 50, life: 0,
          maxLife: Math.random() * 55 + 35,
        });
        nextShoot = now + Math.random() * 3500 + 1800;
      }
      for (let i = shooting.length - 1; i >= 0; i--) {
        const ss = shooting[i];
        ss.x += ss.vx; ss.y += ss.vy; ss.life++;
        const p = ss.life / ss.maxLife;
        const a = p < 0.2 ? p / 0.2 : 1 - p;
        const spd = Math.sqrt(ss.vx * ss.vx + ss.vy * ss.vy);
        const tailX = ss.x - ss.vx * (ss.len / spd);
        const tailY = ss.y - ss.vy * (ss.len / spd);
        const g = ctx.createLinearGradient(ss.x, ss.y, tailX, tailY);
        g.addColorStop(0, `rgba(255,255,255,${a * 0.95})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.beginPath(); ctx.moveTo(ss.x, ss.y); ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.stroke();
        if (ss.life >= ss.maxLife) shooting.splice(i, 1);
      }

      // ── Advance orbits ────────────────────────────────────────────────
      if (!prefersReduced) {
        NODE_CFG.forEach((n, i) => { angles[i] += n.orbitSpeed * dt; });
      }

      // Compute node positions — scale orbit radii to canvas width
      const scale = Math.min(1, W / 400);
      const positions = NODE_CFG.map((n, i) => ({
        x: cx + n.orbitRadius * scale * Math.cos(angles[i]),
        y: cy + n.orbitRadius * scale * Math.sin(angles[i]),
      }));
      nodePosRef.current = positions;

      // ── Orbit rings ───────────────────────────────────────────────────
      NODE_CFG.forEach((n, i) => {
        const isActive = activeRef.current === n.id;
        ctx.beginPath();
        ctx.arc(cx, cy, n.orbitRadius * scale, 0, Math.PI * 2);
        ctx.strokeStyle = isActive ? `${n.color}20` : `${n.color}0A`;
        ctx.lineWidth = 0.5;
        ctx.setLineDash([2, 10]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // ── Connection lines (chain) + energy pulses ──────────────────────
      NODE_CFG.forEach((n, i) => {
        const pos = positions[i];
        const isActive = activeRef.current === n.id;

        // Chain line
        const lineGrad = ctx.createLinearGradient(cx, cy, pos.x, pos.y);
        lineGrad.addColorStop(0, `${n.color}${isActive ? "70" : "25"}`);
        lineGrad.addColorStop(0.5, `${n.color}${isActive ? "50" : "18"}`);
        lineGrad.addColorStop(1, `${n.color}${isActive ? "80" : "30"}`);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = isActive ? 1.8 : 1.0;
        ctx.setLineDash([4, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Chain link dots along the line
        const steps = 4;
        for (let s = 1; s < steps; s++) {
          const t = s / steps;
          const lx = cx + (pos.x - cx) * t;
          const ly = cy + (pos.y - cy) * t;
          ctx.beginPath();
          ctx.arc(lx, ly, isActive ? 1.8 : 1.2, 0, Math.PI * 2);
          ctx.fillStyle = `${n.color}${isActive ? "70" : "30"}`;
          ctx.fill();
        }
      });

      // Energy pulses travelling along lines
      if (!prefersReduced) {
        pulses.forEach(pulse => {
          pulse.t += pulse.speed * dt;
          if (pulse.t > 1.08) pulse.t = -0.08;

          const t = Math.max(0, Math.min(1, pulse.t));
          const pos = positions[pulse.nodeIdx];
          const n = NODE_CFG[pulse.nodeIdx];
          const px = cx + (pos.x - cx) * t;
          const py = cy + (pos.y - cy) * t;
          const edgeAlpha = t < 0.15 ? t / 0.15 : t > 0.85 ? (1 - t) / 0.15 : 1;

          // Pulse glow
          const pg = ctx.createRadialGradient(px, py, 0, px, py, 7);
          pg.addColorStop(0, `${n.color}${Math.round(edgeAlpha * 255).toString(16).padStart(2, "0")}`);
          pg.addColorStop(1, `${n.color}00`);
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fillStyle = pg;
          ctx.fill();

          // Pulse core dot
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${edgeAlpha * 0.9})`;
          ctx.fill();
        });
      }

      // ── Core ──────────────────────────────────────────────────────────
      const corePulse = 1 + 0.08 * Math.sin(now * 0.001);
      const coreG = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28 * corePulse);
      coreG.addColorStop(0, "rgba(110,231,216,0.3)");
      coreG.addColorStop(1, "rgba(110,231,216,0)");
      ctx.beginPath();
      ctx.arc(cx, cy, 28 * corePulse, 0, Math.PI * 2);
      ctx.fillStyle = coreG;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(110,231,216,${0.3 + 0.1 * Math.sin(now * 0.001)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = "rgba(110,231,216,0.9)";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("AK", cx, cy);

      // ── Nodes ─────────────────────────────────────────────────────────
      NODE_CFG.forEach((n, i) => {
        const pos = positions[i];
        const isActive = activeRef.current === n.id;
        const r = isActive ? 22 : 18;

        // Glow
        const gG = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, r * 2.2);
        gG.addColorStop(0, `${n.color}${isActive ? "35" : "18"}`);
        gG.addColorStop(1, `${n.color}00`);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = gG;
        ctx.fill();

        // Node circle bg
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? `${n.color}20` : "rgba(8,14,24,0.9)";
        ctx.fill();
        ctx.strokeStyle = isActive ? `${n.color}CC` : `${n.color}50`;
        ctx.lineWidth = isActive ? 1.8 : 1.2;
        ctx.stroke();

        // Icon inside node
        const iconSize = r * 0.8;
        const iconColor = isActive ? n.color : `${n.color}90`;
        ctx.save();
        if (n.id === "instagram") drawInstagram(ctx, pos.x, pos.y, iconSize, iconColor);
        else if (n.id === "github") drawGithub(ctx, pos.x, pos.y, iconSize, iconColor);
        else if (n.id === "linkedin") drawLinkedIn(ctx, pos.x, pos.y, iconSize, iconColor);
        else if (n.id === "telegram") drawTelegram(ctx, pos.x, pos.y, iconSize, iconColor);
        else if (n.id === "snapchat") drawSnapchat(ctx, pos.x, pos.y, iconSize, iconColor);
        else drawMail(ctx, pos.x, pos.y, iconSize, iconColor);
        ctx.restore();
      });

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animId); ro.disconnect(); window.removeEventListener("resize", resize); };
  }, [prefersReduced]);

  // Hit detection
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    // Scale for canvas resolution vs display
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let found: NodeId = null;
    nodePosRef.current.forEach((pos, i) => {
      const dx = mx * scaleX - pos.x;
      const dy = my * scaleY - pos.y;
      if (Math.sqrt(dx*dx + dy*dy) < 26) found = NODE_CFG[i].id;
    });
    activeRef.current = found;
    if (found !== active) setActive(found);
  };

  const handleMouseLeave = () => { activeRef.current = null; setActive(null); };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = touch.clientX - rect.left;
    const my = touch.clientY - rect.top;
    nodePosRef.current.forEach((pos, i) => {
      const dx = mx * scaleX - pos.x;
      const dy = my * scaleY - pos.y;
      if (Math.sqrt(dx*dx + dy*dy) < 32) {
        const n = NODE_CFG[i];
        activeRef.current = n.id;
        setActive(n.id);
        setTimeout(() => {
          if (n.target === "_blank") window.open(n.href, "_blank", "noopener,noreferrer");
          else window.location.href = n.href;
        }, 150);
      }
    });
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    nodePosRef.current.forEach((pos, i) => {
      const dx = mx * scaleX - pos.x;
      const dy = my * scaleY - pos.y;
      if (Math.sqrt(dx*dx + dy*dy) < 26) {
        const n = NODE_CFG[i];
        if (n.target === "_blank") window.open(n.href, "_blank", "noopener,noreferrer");
        else window.location.href = n.href;
      }
    });
  };

  return (
    <section
      ref={sectionRef}
      data-env="ocean"
      style={{
        width: "100%",
        backgroundColor: "#080E18",
        padding: "clamp(4rem,8vw,7rem) clamp(1.5rem,6vw,5rem)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <div ref={headerRef} style={{ marginBottom: "clamp(1.5rem,3vw,2.5rem)", textAlign: "center" }}>
          <p style={{
            fontFamily: "var(--font-mono,monospace)",
            fontSize: "0.6rem", letterSpacing: "0.22em",
            textTransform: "uppercase", color: "rgba(110,231,216,0.4)",
            marginBottom: "0.5rem",
          }}>Find Me Elsewhere</p>
          <p style={{
            fontFamily: "var(--font-sans,system-ui)",
            fontSize: "clamp(0.8rem,1.1vw,0.9rem)",
            color: "rgba(230,236,244,0.28)", margin: 0,
          }}>Every corner of the internet where I exist.</p>
        </div>

        {/* Canvas */}
        <div style={{ position: "relative", width: "100%", height: "clamp(300px,45vw,420px)" }}>
          <canvas
            ref={canvasRef}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
          />          {/* Interaction overlay */}
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleClick}
            onTouchStart={handleTouchStart}
            style={{
              position: "absolute", inset: 0,
              cursor: active ? "pointer" : "default",
            }}
            role="group"
            aria-label="Social links constellation"
          >
            {NODE_CFG.map(n => (
              <a key={n.id} href={n.href} target={n.target}
                rel={n.target === "_blank" ? "noopener noreferrer" : undefined}
                aria-label={`${n.label} — ${n.sub}`}
                style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)" }}
              >{n.label}</a>
            ))}
          </div>

          {/* Tooltip */}
          {active && (() => {
            const idx = NODE_CFG.findIndex(n => n.id === active);
            const n = NODE_CFG[idx];
            const rawPos = nodePosRef.current[idx];
            if (!rawPos || !canvasRef.current) return null;
            const canvas = canvasRef.current;
            const scaleX = canvas.offsetWidth / canvas.width;
            const scaleY = canvas.offsetHeight / canvas.height;
            const pctX = (rawPos.x * scaleX / canvas.offsetWidth) * 100;
            const pctY = (rawPos.y * scaleY / canvas.offsetHeight) * 100;
            const above = pctY > 55;
            return (
              <div aria-hidden="true" style={{
                position: "absolute",
                left: `${pctX}%`,
                top: `${pctY}%`,
                transform: above ? "translate(-50%, calc(-100% - 16px))" : "translate(-50%, 16px)",
                pointerEvents: "none",
                zIndex: 10,
              }}>
                <div style={{
                  backgroundColor: "rgba(8,14,24,0.95)",
                  border: `1px solid ${n.color}50`,
                  borderRadius: "4px",
                  padding: "0.4rem 0.75rem",
                  backdropFilter: "blur(8px)",
                  textAlign: "center",
                  animation: "ttFade 0.18s ease forwards",
                }}>
                  <p style={{ fontFamily: "var(--font-mono,monospace)", fontSize: "0.6rem", letterSpacing: "0.14em", textTransform: "uppercase", color: n.color, margin: "0 0 0.1rem" }}>{n.label}</p>
                  <p style={{ fontFamily: "var(--font-mono,monospace)", fontSize: "0.5rem", letterSpacing: "0.08em", color: "rgba(230,236,244,0.4)", margin: "0 0 0.2rem" }}>{n.sub}</p>
                  <p style={{ fontFamily: "var(--font-mono,monospace)", fontSize: "0.5rem", color: n.color + "CC", margin: 0 }}>{n.action}</p>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Mobile fallback */}
        <div style={{ display: "none", gap: "0.75rem", justifyContent: "center", marginTop: "1rem", flexWrap: "wrap" }} className="const-mobile">
          {NODE_CFG.map(n => (
            <a key={n.id} href={n.href} target={n.target}
              rel={n.target === "_blank" ? "noopener noreferrer" : undefined}
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                fontFamily: "var(--font-mono,monospace)", fontSize: "0.62rem",
                letterSpacing: "0.1em", textTransform: "uppercase",
                color: n.color, textDecoration: "none",
                padding: "0.45rem 0.9rem",
                border: `1px solid ${n.color}40`, borderRadius: "2px",
              }}>
              {n.label} &#8599;
            </a>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes ttFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @media (max-width: 520px) {
          .const-mobile { display: flex !important; }
        }
      `}</style>
    </section>
  );
}
