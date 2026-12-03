"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const NAV_LINKS = [
  { href: "#hero",               label: "Home",           num: "01" },
  { href: "#about",              label: "About",          num: "02" },
  { href: "#projects",           label: "Projects",       num: "03" },
  { href: "#currently-building", label: "Building",       num: "04" },
  { href: "#skills",             label: "Skills",         num: "05" },
  { href: "#journey",            label: "Journey",        num: "06" },
  { href: "#beyond-tech",        label: "Beyond Tech",    num: "07" },
  { href: "#behind-the-screen",  label: "Behind Screen",  num: "08" },
  { href: "#contact",            label: "Contact",        num: "09" },
];

interface NavOverlayProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Full-screen cinematic navigation overlay.
 * Large typographic links, staggered entrance animation.
 */
export default function NavOverlay({ open, onClose }: NavOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  // Entrance / exit animation
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;

    if (open) {
      el.style.pointerEvents = "auto";
      el.style.visibility = "visible";
      // Overlay fade in
      requestAnimationFrame(() => {
        el.style.transition = "opacity 0.4s cubic-bezier(0.16,1,0.3,1)";
        el.style.opacity = "1";
      });
      // Stagger links in
      itemRefs.current.forEach((item, i) => {
        if (!item) return;
        item.style.opacity = "0";
        item.style.transform = "translateY(30px)";
        setTimeout(() => {
          item.style.transition = `opacity 0.5s cubic-bezier(0.16,1,0.3,1), transform 0.5s cubic-bezier(0.16,1,0.3,1)`;
          item.style.opacity = "1";
          item.style.transform = "translateY(0)";
        }, 80 + i * 55);
      });
    } else {
      el.style.transition = "opacity 0.3s ease";
      el.style.opacity = "0";
      setTimeout(() => {
        el.style.pointerEvents = "none";
        el.style.visibility = "hidden";
      }, 320);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        backgroundColor: "rgba(16,17,19,0.97)",
        backdropFilter: "blur(16px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "clamp(2rem, 6vw, 6rem)",
        opacity: 0,
        visibility: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        aria-label="Close navigation"
        style={{
          position: "absolute",
          top: "1.5rem",
          right: "1.5rem",
          background: "none",
          border: "none",
          color: "rgba(233,231,223,0.5)",
          cursor: "pointer",
          padding: "0.5rem",
          transition: "color 0.2s",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = "#B6F09C"; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(233,231,223,0.5)"; }}
      >
        <X size={24} strokeWidth={1.5} />
      </button>

      {/* Nav links */}
      <nav>
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: "0.1rem",
          }}
        >
          {NAV_LINKS.map(({ href, label, num }, i) => (
            <li key={href}>
              <a
                ref={(el) => { itemRefs.current[i] = el; }}
                href={href}
                onClick={onClose}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1.2rem",
                  textDecoration: "none",
                  padding: "0.4rem 0",
                  opacity: 0,
                  transform: "translateY(30px)",
                  transition: "color 0.2s",
                  minHeight: "44px",
                }}
                onMouseEnter={(e) => {
                  const label = e.currentTarget.querySelector(".nav-label") as HTMLElement | null;
                  if (label) label.style.color = "#B6F09C";
                  const num = e.currentTarget.querySelector(".nav-num") as HTMLElement | null;
                  if (num) num.style.color = "#B6F09C";
                }}
                onMouseLeave={(e) => {
                  const label = e.currentTarget.querySelector(".nav-label") as HTMLElement | null;
                  if (label) label.style.color = "#E9E7DF";
                  const num = e.currentTarget.querySelector(".nav-num") as HTMLElement | null;
                  if (num) num.style.color = "rgba(233,231,223,0.3)";
                }}
              >
                <span
                  className="nav-num"
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.7rem",
                    color: "rgba(233,231,223,0.3)",
                    letterSpacing: "0.1em",
                    minWidth: "2rem",
                    transition: "color 0.2s",
                  }}
                >
                  {num}
                </span>
                <span
                  className="nav-label"
                  style={{
                    fontFamily: "var(--font-display, Georgia, serif)",
                    fontSize: "clamp(2rem, 5vw, 4rem)",
                    fontWeight: 700,
                    color: "#E9E7DF",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.1,
                    transition: "color 0.2s",
                  }}
                >
                  {label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer row */}
      <div
        style={{
          position: "absolute",
          bottom: "2rem",
          left: "clamp(2rem, 6vw, 6rem)",
          right: "clamp(2rem, 6vw, 6rem)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.65rem",
            color: "rgba(233,231,223,0.25)",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
          }}
        >
          Anirudh Kurgund
        </span>
        <span
          style={{
            fontFamily: "var(--font-mono, monospace)",
            fontSize: "0.65rem",
            color: "rgba(233,231,223,0.25)",
            letterSpacing: "0.1em",
          }}
        >
          Building ideas into products.
        </span>
      </div>
    </div>
  );
}