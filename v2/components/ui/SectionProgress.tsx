"use client";

import { useEffect, useRef, useState } from "react";

const SECTIONS = [
  { id: "hero",               label: "Home" },
  { id: "about",              label: "About" },
  { id: "projects",           label: "Projects" },
  { id: "currently-building", label: "Building" },
  { id: "skills",             label: "Skills" },
  { id: "journey",            label: "Journey" },
  { id: "beyond-tech",        label: "Beyond Tech" },
  { id: "contact",            label: "Contact" },
];
/**
 * Vertical right-edge progress indicator.
 * Shows which section is currently in view as a slim dot column.
 */
export default function SectionProgress() {
  const [active, setActive] = useState("hero");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show only after hero sequence (1.8s)
    const showTimer = setTimeout(() => setVisible(true), 1800);

    const observers: IntersectionObserver[] = [];
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActive(id); },
        { threshold: 0.4 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      clearTimeout(showTimer);
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  return (
    <nav
      aria-label="Section progress"
      style={{
        position: "fixed",
        right: "1.5rem",
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 60,
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.6s ease",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      {SECTIONS.map(({ id, label }) => {
        const isActive = active === id;
        return (
          <a
            key={id}
            href={`#${id}`}
            aria-label={`Go to ${label}`}
            title={label}
            style={{
              width: isActive ? "20px" : "6px",
              height: "6px",
              borderRadius: "3px",
              backgroundColor: isActive
                ? "rgba(182,240,156,0.9)"
                : "rgba(233,231,223,0.2)",
              transition: "width 0.3s cubic-bezier(0.16,1,0.3,1), background-color 0.3s ease",
              display: "block",
              textDecoration: "none",
            }}
          />
        );
      })}
    </nav>
  );
}
