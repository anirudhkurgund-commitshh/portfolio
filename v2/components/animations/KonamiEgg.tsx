"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";

const Terminal = dynamic(() => import("@/components/terminal/Terminal"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: "320px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "rgba(241,240,232,0.3)",
        fontFamily: "var(--font-mono, monospace)",
        fontSize: "0.75rem",
        letterSpacing: "0.1em",
      }}
    >
      Loading terminal...
    </div>
  ),
});

const KONAMI = [
  "ArrowUp","ArrowUp","ArrowDown","ArrowDown",
  "ArrowLeft","ArrowRight","ArrowLeft","ArrowRight",
  "b","a",
];

/**
 * KonamiEgg — Terminal Easter Egg.
 *
 * Access methods:
 *   1. Keyboard: Konami code ↑↑↓↓←→←→BA
 *   2. Touch/hidden: tap the AK monogram 5 times quickly
 *
 * The terminal is removed from the main page scroll and lives exclusively here.
 */
export default function KonamiEgg() {
  const [open, setOpen] = useState(false);
  const bufferRef = useRef<string[]>([]);

  // Keyboard listener
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") { setOpen(false); return; }

      bufferRef.current = [...bufferRef.current, e.key].slice(-KONAMI.length);
      if (
        bufferRef.current.length === KONAMI.length &&
        bufferRef.current.every((k, i) => k === KONAMI[i])
      ) {
        setOpen(true);
        bufferRef.current = [];
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Touch trigger: attach to AK monogram via custom event
  useEffect(() => {
    function handleTrigger() { setOpen((v) => !v); }
    window.addEventListener("ak:terminal-toggle", handleTrigger);
    return () => window.removeEventListener("ak:terminal-toggle", handleTrigger);
  }, []);

  // Terminal opens only via Konami code (↑↑↓↓←→←→BA)
  // AK tap trigger removed — AK 7x tap is reserved for admin access

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Terminal"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9000,
        backgroundColor: "rgba(17,19,21,0.96)",
        backdropFilter: "blur(16px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(1.5rem, 4vw, 3rem)",
        animation: "terminalIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards",
      }}
    >
      <style>{`
        @keyframes terminalIn {
          from { opacity: 0; transform: scale(0.97) translateY(16px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div
        style={{
          width: "100%",
          maxWidth: "680px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.6rem",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "rgba(213,255,0,0.4)",
          }}
        >
          Terminal &mdash; Easter Egg
        </span>
        <button
          onClick={() => setOpen(false)}
          aria-label="Close terminal"
          style={{
            background: "none",
            border: "1px solid rgba(241,240,232,0.1)",
            borderRadius: "2px",
            padding: "0.3rem 0.7rem",
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.6rem",
            letterSpacing: "0.1em",
            color: "rgba(241,240,232,0.4)",
            cursor: "pointer",
            transition: "color 0.2s, border-color 0.2s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#F1F0E8"; e.currentTarget.style.borderColor = "rgba(241,240,232,0.3)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(241,240,232,0.4)"; e.currentTarget.style.borderColor = "rgba(241,240,232,0.1)"; }}
        >
          ESC / Close
        </button>
      </div>

      {/* Terminal */}
      <div style={{ width: "100%", maxWidth: "680px" }}>
        <Terminal />
      </div>

      {/* Hint */}
      <p
        style={{
          marginTop: "1rem",
          fontFamily: "var(--font-mono, monospace)",
          fontSize: "0.58rem",
          letterSpacing: "0.1em",
          color: "rgba(241,240,232,0.2)",
          textAlign: "center",
        }}
      >
        Type <span style={{ color: "rgba(213,255,0,0.5)" }}>help</span> to see available commands
      </p>
    </div>
  );
}
