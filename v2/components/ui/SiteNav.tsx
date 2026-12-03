"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import dynamic from "next/dynamic";

const NavOverlay = dynamic(() => import("./NavOverlay"), { ssr: false });
const SectionProgress = dynamic(() => import("./SectionProgress"), { ssr: false });

export default function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(false);
  const [barVisible, setBarVisible] = useState(true);
  const lastYRef = useRef(0);
  const akTapCount = useRef(0);
  const akTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleAkClick(e: React.MouseEvent) {
    // 7 rapid taps = go to admin
    akTapCount.current += 1;
    if (akTapTimer.current) clearTimeout(akTapTimer.current);
    akTapTimer.current = setTimeout(() => { akTapCount.current = 0; }, 2000);
    if (akTapCount.current >= 7) {
      akTapCount.current = 0;
      e.preventDefault();
      window.location.href = "/admin/login";
    }
  }

  useEffect(() => {
    const t = setTimeout(() => setNavVisible(true), 1600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 80 || y < lastYRef.current) {
        setBarVisible(true);
      } else {
        setBarVisible(false);
      }
      lastYRef.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <>
      <header
        aria-label="Site header"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1.1rem clamp(1.5rem, 4vw, 3rem)",
          opacity: navVisible && barVisible ? 1 : 0,
          transform: navVisible && barVisible ? "translateY(0)" : "translateY(-10px)",
          transition: "opacity 0.4s ease, transform 0.4s ease",
          pointerEvents: navVisible && barVisible ? "auto" : "none",
        }}
      >
        <a
          href="#hero"
          aria-label="Anirudh Kurgund — back to top"
          onClick={handleAkClick}
          style={{
            fontFamily: "var(--font-display, Georgia, serif)",
            fontSize: "1.1rem",
            fontWeight: 700,
            color: "#B6F09C",
            textDecoration: "none",
            letterSpacing: "-0.02em",
            transition: "opacity 0.2s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.7"; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
        >
          AK
        </a>

        <button
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            padding: "0.4rem",
            transition: "opacity 0.2s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.6"; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
        >
          <span style={{ display: "block", width: "22px", height: "1.5px", backgroundColor: "#E9E7DF" }} />
          <span style={{ display: "block", width: "14px", height: "1.5px", backgroundColor: "#E9E7DF" }} />
        </button>
      </header>

      <NavOverlay open={menuOpen} onClose={closeMenu} />
      <SectionProgress />
    </>
  );
}
