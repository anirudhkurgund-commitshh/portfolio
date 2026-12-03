"use client";

import { useEffect, useRef } from "react";
import { Github, Instagram, Mail } from "lucide-react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE } from "@/lib/animations/motion";

const NAV_LINKS = [
  { href: "#about",              label: "About" },
  { href: "#projects",           label: "Projects" },
  { href: "#currently-building", label: "Building" },
  { href: "#skills",             label: "Skills" },
  { href: "#journey",            label: "Journey" },
  { href: "#contact",            label: "Contact" },
];

export default function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGSAP();
    if (!footerRef.current) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(footerRef.current, {
          opacity: 0,
          y: 24,
          duration: DURATION.sectionEntrance,
          ease: EASE.out,
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 92%",
            once: true,
          },
        });
      });
    }, footerRef);
    return () => ctx.revert();
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer
      ref={footerRef}
      data-env="ocean"
      style={{
        backgroundColor: "#0C1522",
        borderTop: "1px solid rgba(110,231,216,0.06)",
        padding: "clamp(3rem, 7vw, 6rem) clamp(1.5rem, 6vw, 5rem)",
        position: "relative",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* Large name */}
        <div style={{ marginBottom: "clamp(2rem, 4vw, 3.5rem)" }}>
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.6rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(110,231,216,0.3)",
              marginBottom: "0.75rem",
            }}
          >
            Anirudh Kurgund
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display, Georgia, serif)",
              fontSize: "clamp(2.5rem, 6vw, 5rem)",
              fontWeight: 700,
              color: "rgba(230,236,244,0.9)",
              letterSpacing: "-0.03em",
              lineHeight: 1,
              margin: 0,
            }}
          >
            Building ideas
            <br />
            <span style={{ color: "rgba(110,231,216,0.6)" }}>into products.</span>
          </h2>
        </div>

        {/* Middle row — nav + social */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "2rem",
            flexWrap: "wrap",
            paddingTop: "clamp(1.5rem, 3vw, 2.5rem)",
            borderTop: "1px solid rgba(110,231,216,0.06)",
            marginBottom: "clamp(2rem, 4vw, 3rem)",
          }}
        >
          {/* Nav links */}
          <nav aria-label="Footer navigation">
            <ul
              style={{
                listStyle: "none",
                margin: 0,
                padding: 0,
                display: "flex",
                flexWrap: "wrap",
                gap: "0.4rem 1.5rem",
              }}
            >
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    style={{
                      fontFamily: "var(--font-sans, system-ui)",
                      fontSize: "0.82rem",
                      color: "rgba(230,236,244,0.4)",
                      textDecoration: "none",
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = "#6EE7D8"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(230,236,244,0.4)"; }}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social links */}
          <div style={{ display: "flex", gap: "1.25rem", alignItems: "center" }}>
            <a href="https://github.com/anirudhkurgund-commitshh" target="_blank" rel="noopener noreferrer" aria-label="GitHub"
              style={{ color: "rgba(230,236,244,0.35)", transition: "color 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#6EE7D8"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(230,236,244,0.35)"; }}
            ><Github size={18} strokeWidth={1.5} /></a>
            <a href="https://instagram.com/anirudh_kurgund_1298" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
              style={{ color: "rgba(230,236,244,0.35)", transition: "color 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#6EE7D8"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(230,236,244,0.35)"; }}
            ><Instagram size={18} strokeWidth={1.5} /></a>
            <a href="mailto:anirudhurgund15@gmail.com" aria-label="Email"
              style={{ color: "rgba(230,236,244,0.35)", transition: "color 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#6EE7D8"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(230,236,244,0.35)"; }}
            ><Mail size={18} strokeWidth={1.5} /></a>
          </div>
        </div>

        {/* Bottom row — copyright + back to top */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.6rem",
              letterSpacing: "0.1em",
              color: "rgba(230,236,244,0.2)",
              margin: 0,
            }}
          >
            &copy; {new Date().getFullYear()} Anirudh Kurgund. All rights reserved.
          </p>

          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            style={{
              background: "none",
              border: "1px solid rgba(110,231,216,0.15)",
              borderRadius: "2px",
              padding: "0.4rem 0.9rem",
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.6rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "rgba(110,231,216,0.4)",
              cursor: "pointer",
              transition: "border-color 0.2s, color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(110,231,216,0.4)";
              e.currentTarget.style.color = "#6EE7D8";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(110,231,216,0.15)";
              e.currentTarget.style.color = "rgba(110,231,216,0.4)";
            }}
          >
            Back to top &#8593;
          </button>
        </div>
      </div>
    </footer>
  );
}
