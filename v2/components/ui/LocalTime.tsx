"use client";

import { useEffect, useState } from "react";

function getBelagaviTime() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date()).toUpperCase();
}

export default function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    setTime(getBelagaviTime());
    const interval = setInterval(() => setTime(getBelagaviTime()), 60000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return null;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "0.4rem",
      paddingTop: "0.5rem",
      borderTop: "1px solid rgba(110,231,216,0.08)",
    }}>
      {/* Location */}
      <span style={{
        fontFamily: "var(--font-mono,monospace)",
        fontSize: "0.7rem",
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        color: "rgba(110,231,216,0.4)",
      }}>
        Belagavi, India
      </span>

      {/* Time — big display */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
      }}>
        {/* Pulse dot */}
        <span
          aria-hidden="true"
          style={{
            display: "inline-block",
            width: "7px",
            height: "7px",
            borderRadius: "50%",
            backgroundColor: "#22c55e",
            flexShrink: 0,
            animation: "timePulse 2.5s ease-in-out infinite",
          }}
        />

        <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
          {/* "LOCAL TIME" label */}
          <span style={{
            fontFamily: "var(--font-mono,monospace)",
            fontSize: "0.65rem",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: "rgba(110,231,216,0.35)",
          }}>
            Local Time
          </span>

          {/* Separator */}
          <span style={{ color: "rgba(110,231,216,0.2)", fontSize: "0.7rem" }}>·</span>

          {/* Time value — display font, prominent */}
          <span style={{
            fontFamily: "var(--font-display,Georgia,serif)",
            fontSize: "clamp(1.1rem,2vw,1.4rem)",
            fontWeight: 600,
            color: "rgba(230,236,244,0.75)",
            letterSpacing: "0.04em",
            lineHeight: 1,
          }}>
            {time}
          </span>
        </div>
      </div>

      <style>{`
        @keyframes timePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
}
