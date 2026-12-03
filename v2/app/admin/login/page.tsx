"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const passwordFieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!torchOn) return;
    const handleMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [torchOn]);

  function getRevealedPassword() {
    if (!torchOn || !passwordFieldRef.current || !password) return null;
    const rect = passwordFieldRef.current.getBoundingClientRect();
    const relX = mousePos.x - rect.left;
    const charWidth = rect.width / password.length;
    return password.split("").map((char, i) => ({
      char,
      visible: Math.abs(relX - (i + 0.5) * charWidth) < 70,
    }));
  }

  const revealedChars = getRevealedPassword();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) setError(json.error ?? "Login failed");
      else router.push("/admin/dashboard");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const BG = "#0C1017";
  const CARD_BG = "#141B25";
  const BORDER = "rgba(255,255,255,0.08)";
  const TEXT = "#E8F0FE";
  const MUTED = "rgba(232,240,254,0.45)";
  const INPUT_BG = "#1A2333";

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: BG,
      color: TEXT,
      cursor: torchOn ? "none" : "default",
    }}>

      {/* Torch vignette overlay */}
      {torchOn && (
        <div aria-hidden="true" style={{
          position: "fixed", inset: 0, zIndex: 9998, pointerEvents: "none",
          background: `radial-gradient(circle 90px at ${mousePos.x}px ${mousePos.y}px,
            transparent 0%, transparent 55%, rgba(0,0,0,0.96) 100%)`,
        }} />
      )}

      {/* Torch cursor ring */}
      {torchOn && (
        <div aria-hidden="true" style={{
          position: "fixed",
          left: mousePos.x - 12, top: mousePos.y - 12,
          width: 24, height: 24,
          borderRadius: "50%",
          border: "1.5px solid rgba(255,210,80,0.7)",
          boxShadow: "0 0 10px rgba(255,210,80,0.3)",
          pointerEvents: "none",
          zIndex: 9999,
        }} />
      )}

      {/* Card */}
      <div style={{
        width: "100%", maxWidth: "360px",
        margin: "1rem",
        padding: "2.5rem 2rem",
        backgroundColor: CARD_BG,
        border: `1px solid ${BORDER}`,
        borderRadius: "12px",
        position: "relative", zIndex: 1,
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Lock size={28} strokeWidth={1.5} style={{ margin: "0 auto 0.75rem", color: MUTED }} />
          <h1 style={{
            fontFamily: "var(--font-display, Georgia, serif)",
            fontSize: "1.3rem", fontWeight: 700,
            color: TEXT, margin: 0, letterSpacing: "-0.01em",
          }}>
            Admin Login
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          {/* Email */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label htmlFor="email" style={{
              fontSize: "0.72rem", fontWeight: 600,
              letterSpacing: "0.1em", textTransform: "uppercase",
              color: MUTED,
            }}>Email</label>
            <input
              id="email" type="email" autoComplete="email" required
              value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              style={{
                backgroundColor: INPUT_BG, border: `1px solid ${BORDER}`,
                borderRadius: "6px", padding: "0.65rem 0.9rem",
                fontSize: "0.88rem", color: TEXT,
                outline: "none", width: "100%", boxSizing: "border-box",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(110,231,216,0.4)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = BORDER; }}
            />
          </div>

          {/* Password with torch */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label htmlFor="password" style={{
              fontSize: "0.72rem", fontWeight: 600,
              letterSpacing: "0.1em", textTransform: "uppercase",
              color: MUTED,
            }}>Password</label>

            <div ref={passwordFieldRef} style={{ position: "relative" }}>
              {/* Actual input — hidden when torch is on */}
              {!torchOn && (
                <input
                  id="password" type="password" autoComplete="current-password"
                  required minLength={8}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    backgroundColor: INPUT_BG, border: `1px solid ${BORDER}`,
                    borderRadius: "6px", padding: "0.65rem 2.8rem 0.65rem 0.9rem",
                    fontSize: "0.88rem", color: TEXT,
                    outline: "none", width: "100%", boxSizing: "border-box",
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(110,231,216,0.4)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = BORDER; }}
                />
              )}

              {/* Torch reveal display */}
              {torchOn && (
                <div style={{
                  backgroundColor: INPUT_BG, border: `1px solid rgba(255,210,80,0.3)`,
                  borderRadius: "6px", padding: "0.65rem 2.5rem 0.65rem 0.9rem",
                  fontSize: "0.88rem", minHeight: "38px",
                  display: "flex", alignItems: "center",
                  fontFamily: "var(--font-mono, monospace)",
                  letterSpacing: "0.12em",
                  cursor: "none",
                }}>
                  {revealedChars && revealedChars.length > 0
                    ? revealedChars.map(({ char, visible }, i) => (
                        <span key={i} style={{
                          color: visible ? "#FFD250" : "rgba(255,255,255,0.1)",
                          textShadow: visible ? "0 0 8px rgba(255,210,80,0.5)" : "none",
                          transition: "color 0.08s, text-shadow 0.08s",
                        }}>{char}</span>
                      ))
                    : <span style={{ color: MUTED, fontSize: "0.75rem" }}>Type password first, then use torch</span>
                  }
                </div>
              )}

              {/* Torch toggle button — always visible */}
              <button
                type="button"
                onClick={() => setTorchOn(v => !v)}
                aria-label={torchOn ? "Turn off torch" : "Reveal password with torch"}
                title={torchOn ? "Turn off torch" : "Reveal password with torch"}
                style={{
                  position: "absolute", right: "0.6rem",
                  top: "50%", transform: "translateY(-50%)",
                  background: torchOn ? "rgba(255,210,80,0.15)" : "rgba(255,255,255,0.05)",
                  border: `1px solid ${torchOn ? "rgba(255,210,80,0.4)" : "rgba(255,255,255,0.1)"}`,
                  borderRadius: "4px",
                  cursor: "pointer", padding: "5px 6px",
                  color: torchOn ? "#FFD250" : "rgba(255,255,255,0.5)",
                  transition: "all 0.2s",
                  zIndex: 10,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  lineHeight: 0,
                }}
              >
                {/* Torch icon SVG */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 2h6l1 7H8L9 2z"/>
                  <path d="M8 9l-1 8h10l-1-8"/>
                  <line x1="12" y1="17" x2="12" y2="21"/>
                  <line x1="10" y1="21" x2="14" y2="21"/>
                  <line x1="12" y1="2" x2="12" y2="2"/>
                </svg>
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" style={{ fontSize: "0.8rem", color: "#f87171", margin: 0 }}>{error}</p>
          )}

          <button
            type="submit" disabled={loading}
            style={{
              marginTop: "0.5rem",
              width: "100%", padding: "0.75rem",
              backgroundColor: loading ? "rgba(110,231,216,0.3)" : "rgba(110,231,216,0.15)",
              border: "1px solid rgba(110,231,216,0.3)",
              borderRadius: "6px",
              fontSize: "0.85rem", fontWeight: 600,
              letterSpacing: "0.06em", textTransform: "uppercase",
              color: "#6EE7D8", cursor: loading ? "not-allowed" : "pointer",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "rgba(110,231,216,0.25)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = loading ? "rgba(110,231,216,0.3)" : "rgba(110,231,216,0.15)"; }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
