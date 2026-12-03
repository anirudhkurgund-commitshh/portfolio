"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE } from "@/lib/animations/motion";

type Category = "building" | "learning" | "exploring" | "thinking";

interface BtsItem {
  id: string;
  category: Category;
  title: string;
  detail: string | null;
  link_url: string | null;
  link_label: string | null;
  updated_at: string;
}

const CATEGORY_META: Record<Category, { label: string; accent: string; index: string }> = {
  building:  { label: "Currently Building",  accent: "#D5FF00", index: "01" },
  learning:  { label: "Currently Learning",   accent: "#A78BFA", index: "02" },
  exploring: { label: "Currently Exploring",  accent: "#6EE7D8", index: "03" },
  thinking:  { label: "Currently Thinking",   accent: "#F2B880", index: "04" },
};

const CATEGORY_ORDER: Category[] = ["building", "learning", "exploring", "thinking"];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export default function BehindTheScreenSection({ id }: { id?: string }) {
  const sectionRef  = useRef<HTMLElement>(null);
  const headerRef   = useRef<HTMLDivElement>(null);
  const gridRef     = useRef<HTMLDivElement>(null);
  const [items, setItems]           = useState<BtsItem[]>([]);
  const [loading, setLoading]       = useState(true);
  const [expanded, setExpanded]     = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  useEffect(() => {
    fetch("/api/behind-the-screen")
      .then((r) => r.json())
      .then(({ data }) => {
        if (Array.isArray(data)) {
          setItems(data);
          // Most recently updated item timestamp
          const latest = data.reduce((max: string, item: BtsItem) =>
            item.updated_at > max ? item.updated_at : max, "");
          if (latest) setLastUpdated(formatDate(latest));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (loading || !sectionRef.current) return;
    registerGSAP();
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (headerRef.current) {
          gsap.from(headerRef.current, {
            y: 32, opacity: 0,
            duration: DURATION.sectionEntrance, ease: EASE.out,
            scrollTrigger: { trigger: sectionRef.current, start: "top 85%", once: true },
          });
        }
        if (gridRef.current) {
          const rows = gridRef.current.querySelectorAll<HTMLElement>("[data-row]");
          gsap.from(rows, {
            y: 24, opacity: 0,
            duration: DURATION.sectionEntrance, ease: EASE.out,
            stagger: 0.1,
            scrollTrigger: { trigger: gridRef.current, start: "top 82%", once: true },
          });
        }
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [loading]);

  // Group items by category
  const grouped = CATEGORY_ORDER.reduce<Record<Category, BtsItem[]>>((acc, cat) => {
    acc[cat] = items.filter((i) => i.category === cat);
    return acc;
  }, { building: [], learning: [], exploring: [], thinking: [] });

  return (
    <section
      id={id}
      ref={sectionRef}
      data-env="neo"
      style={{
        position: "relative",
        width: "100%",
        backgroundColor: "#0e1012",
        padding: "clamp(5rem,10vw,9rem) clamp(1.5rem,6vw,5rem)",
        overflow: "hidden",
      }}
    >
      {/* Background texture */}
      <div aria-hidden="true" style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "radial-gradient(circle at 20% 50%, rgba(213,255,0,0.025) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(110,231,216,0.02) 0%, transparent 50%)",
      }} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative" }}>

        {/* ── Header ───────────────────────────────────────────────────── */}
        <div ref={headerRef} style={{ marginBottom: "clamp(3rem,6vw,5rem)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
            <p style={{
              fontFamily: "var(--font-mono,monospace)",
              fontSize: "0.6rem", letterSpacing: "0.22em",
              textTransform: "uppercase", color: "rgba(241,240,232,0.3)", margin: 0,
            }}>
              Behind the Screen
            </p>
            {lastUpdated && (
              <span style={{
                fontFamily: "var(--font-mono,monospace)",
                fontSize: "0.58rem", letterSpacing: "0.1em",
                color: "rgba(241,240,232,0.18)",
                padding: "0.15rem 0.6rem",
                border: "1px solid rgba(241,240,232,0.07)",
                borderRadius: "2px",
              }}>
                Updated {lastUpdated}
              </span>
            )}
          </div>

          <h2 style={{
            fontFamily: "var(--font-display,Georgia,serif)",
            fontSize: "clamp(2rem,4.5vw,3.8rem)",
            fontWeight: 700, color: "#F1F0E8",
            letterSpacing: "-0.025em", lineHeight: 1.08, margin: 0,
          }}>
            A window into<br />
            <em style={{ fontStyle: "italic", color: "rgba(213,255,0,0.75)" }}>my current world.</em>
          </h2>
        </div>

        {/* ── Status grid ──────────────────────────────────────────────── */}
        {loading ? (
          <p style={{
            fontFamily: "var(--font-mono,monospace)", fontSize: "0.65rem",
            letterSpacing: "0.12em", color: "rgba(241,240,232,0.2)",
          }}>
            Loading...
          </p>
        ) : (
          <div ref={gridRef} style={{ display: "flex", flexDirection: "column" }}>
            {CATEGORY_ORDER.map((cat) => {
              const meta = CATEGORY_META[cat];
              const catItems = grouped[cat];
              if (catItems.length === 0) return null;

              return (
                <div
                  key={cat}
                  data-row
                  style={{
                    display: "grid",
                    gridTemplateColumns: "clamp(140px,20%,200px) 1fr",
                    gap: "0 clamp(2rem,4vw,4rem)",
                    padding: "clamp(1.5rem,3vw,2.25rem) 0",
                    borderBottom: "1px solid rgba(241,240,232,0.05)",
                  }}
                  className="bts-row"
                >
                  {/* Category label */}
                  <div style={{ paddingTop: "0.2rem" }}>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "0.5rem",
                    }}>
                      <span style={{
                        fontFamily: "var(--font-mono,monospace)",
                        fontSize: "0.55rem", letterSpacing: "0.18em",
                        textTransform: "uppercase", color: meta.accent, opacity: 0.7,
                      }}>
                        {meta.index}
                      </span>
                      <span style={{
                        fontFamily: "var(--font-mono,monospace)",
                        fontSize: "0.6rem", letterSpacing: "0.14em",
                        textTransform: "uppercase", color: "rgba(241,240,232,0.35)",
                      }}>
                        {meta.label.replace("Currently ", "")}
                      </span>
                    </span>
                  </div>

                  {/* Items */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                    {catItems.map((item) => {
                      const isOpen = expanded === item.id;
                      return (
                        <div key={item.id}>
                          {/* Title row */}
                          <div
                            style={{
                              display: "flex", alignItems: "baseline",
                              gap: "0.75rem", cursor: item.detail ? "pointer" : "default",
                            }}
                            onClick={() => item.detail && setExpanded(isOpen ? null : item.id)}
                          >
                            {/* Accent dot */}
                            <span style={{
                              width: "5px", height: "5px", borderRadius: "50%",
                              backgroundColor: meta.accent, opacity: 0.6,
                              flexShrink: 0, marginTop: "0.45em",
                            }} />

                            <span style={{
                              fontFamily: "var(--font-display,Georgia,serif)",
                              fontSize: "clamp(1rem,1.8vw,1.35rem)",
                              fontWeight: 600, color: "#F1F0E8",
                              letterSpacing: "-0.015em", lineHeight: 1.3,
                              transition: "color 0.2s",
                            }}
                            onMouseEnter={(e) => { if (item.detail) e.currentTarget.style.color = meta.accent; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = "#F1F0E8"; }}
                            >
                              {item.title}
                            </span>

                            {/* Expand toggle */}
                            {item.detail && (
                              <span style={{
                                fontFamily: "var(--font-mono,monospace)",
                                fontSize: "0.55rem", letterSpacing: "0.1em",
                                color: "rgba(241,240,232,0.25)",
                                marginLeft: "auto", flexShrink: 0,
                                transition: "color 0.2s",
                                userSelect: "none",
                              }}>
                                {isOpen ? "— less" : "+ more"}
                              </span>
                            )}
                          </div>

                          {/* Expandable detail */}
                          {item.detail && isOpen && (
                            <div style={{
                              marginTop: "0.65rem",
                              marginLeft: "1.1rem",
                              paddingLeft: "1rem",
                              borderLeft: `1px solid ${meta.accent}25`,
                            }}>
                              <p style={{
                                fontFamily: "var(--font-sans,system-ui)",
                                fontSize: "clamp(0.82rem,1vw,0.88rem)",
                                lineHeight: 1.75, color: "rgba(241,240,232,0.5)",
                                margin: "0 0 0.5rem",
                              }}>
                                {item.detail}
                              </p>
                              {item.link_url && (
                                <a
                                  href={item.link_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={{
                                    fontFamily: "var(--font-mono,monospace)",
                                    fontSize: "0.62rem", letterSpacing: "0.1em",
                                    textTransform: "uppercase",
                                    color: meta.accent, textDecoration: "none",
                                    display: "inline-flex", alignItems: "center", gap: "0.3rem",
                                    opacity: 0.75, transition: "opacity 0.2s",
                                  }}
                                  onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; }}
                                  onMouseLeave={(e) => { e.currentTarget.style.opacity = "0.75"; }}
                                >
                                  {item.link_label || "View"} &#8599;
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── CTA ──────────────────────────────────────────────────────── */}
        <div style={{
          marginTop: "clamp(3rem,6vw,5rem)",
          display: "flex", alignItems: "center",
          justifyContent: "space-between", flexWrap: "wrap", gap: "1.5rem",
        }}>
          <p style={{
            fontFamily: "var(--font-sans,system-ui)",
            fontSize: "clamp(0.85rem,1.2vw,1rem)",
            color: "rgba(241,240,232,0.35)", margin: 0,
          }}>
            See something interesting? Let&apos;s talk about it.
          </p>
          <a
            href="#contact"
            style={{
              fontFamily: "var(--font-mono,monospace)",
              fontSize: "0.7rem", letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#D5FF00", textDecoration: "none",
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              padding: "0.6rem 1.2rem",
              border: "1px solid rgba(213,255,0,0.2)",
              borderRadius: "2px",
              transition: "border-color 0.2s, background-color 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(213,255,0,0.5)";
              e.currentTarget.style.backgroundColor = "rgba(213,255,0,0.04)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(213,255,0,0.2)";
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            Let&apos;s build something together &#8599;
          </a>
        </div>
      </div>

      <style>{`
        @media (max-width: 600px) {
          .bts-row {
            grid-template-columns: 1fr !important;
            gap: 0.75rem 0 !important;
          }
        }
      `}</style>
    </section>
  );
}
