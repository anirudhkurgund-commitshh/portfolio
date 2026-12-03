"use client";

import { useEffect, useState, useRef } from "react";
import gsap from "gsap";

interface Note {
  id: string;
  content: string;
  optional_title: string | null;
  optional_signature: string | null;
  show_date: boolean;
  note_date: string | null;
}

export default function NoteFromMe() {
  const [note, setNote]       = useState<Note | null>(null);
  const [open, setOpen]       = useState(false);
  const [loaded, setLoaded]   = useState(false);
  const overlayRef            = useRef<HTMLDivElement>(null);
  const cardRef               = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/notes")
      .then(r => r.json())
      .then(({ data }) => { setNote(data ?? null); setLoaded(true); });
  }, []);

  useEffect(() => {
    if (!open || !overlayRef.current || !cardRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
    gsap.fromTo(cardRef.current, { y: 24, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.4)" });
  }, [open]);

  if (!loaded || !note) return null;

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Read a note from Anirudh"
        style={{
          position: "fixed",
          bottom: "1.5rem",
          left: "1.5rem",
          zIndex: 80,
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.45rem 0.9rem",
          backgroundColor: "rgba(13,21,33,0.85)",
          border: "1px solid rgba(167,139,250,0.25)",
          borderRadius: "20px",
          backdropFilter: "blur(8px)",
          cursor: "pointer",
          transition: "border-color 0.2s, background-color 0.2s",
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(167,139,250,0.5)"; e.currentTarget.style.backgroundColor = "rgba(13,21,33,0.95)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(167,139,250,0.25)"; e.currentTarget.style.backgroundColor = "rgba(13,21,33,0.85)"; }}
      >
        {/* Feather quill icon */}
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,0.7)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/>
          <line x1="16" y1="8" x2="2" y2="22"/>
          <line x1="17.5" y1="15" x2="9" y2="15"/>
        </svg>
        <span style={{
          fontFamily: "var(--font-mono,monospace)",
          fontSize: "0.56rem",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "rgba(167,139,250,0.65)",
        }}>
          A note from me
        </span>
      </button>

      {/* Overlay */}
      {open && (
        <div
          ref={overlayRef}
          onClick={e => { if (e.target === overlayRef.current) setOpen(false); }}
          role="dialog"
          aria-modal="true"
          aria-label="A note from Anirudh"
          style={{
            position: "fixed", inset: 0, zIndex: 9000,
            backgroundColor: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "clamp(1rem,4vw,3rem)",
          }}
        >
          <div
            ref={cardRef}
            style={{
              width: "100%",
              maxWidth: "480px",
              backgroundColor: "#0F1419",
              border: "1px solid rgba(167,139,250,0.2)",
              borderRadius: "8px",
              padding: "clamp(1.5rem,4vw,2.5rem)",
              position: "relative",
            }}
          >
            {/* Close */}
            <button
              onClick={() => setOpen(false)}
              aria-label="Close note"
              style={{
                position: "absolute", top: "1rem", right: "1rem",
                background: "none", border: "none", cursor: "pointer",
                color: "rgba(232,224,245,0.3)", padding: "4px",
                transition: "color 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.color = "rgba(167,139,250,0.7)"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "rgba(232,224,245,0.3)"; }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>

            {/* Header */}
            <p style={{
              fontFamily: "var(--font-mono,monospace)",
              fontSize: "0.55rem", letterSpacing: "0.2em",
              textTransform: "uppercase", color: "rgba(167,139,250,0.4)",
              marginBottom: "1.25rem",
            }}>
              {note.optional_title || "A Note From Me"}
            </p>

            {/* Content */}
            <p style={{
              fontFamily: "var(--font-display,Georgia,serif)",
              fontSize: "clamp(1rem,2vw,1.15rem)",
              lineHeight: 1.75,
              color: "rgba(232,224,245,0.85)",
              fontStyle: "italic",
              margin: 0,
            }}>
              &ldquo;{note.content}&rdquo;
            </p>

            {/* Footer */}
            <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "0.5rem" }}>
              {note.optional_signature && (
                <span style={{
                  fontFamily: "var(--font-mono,monospace)",
                  fontSize: "0.65rem", letterSpacing: "0.1em",
                  color: "rgba(167,139,250,0.5)",
                }}>
                  {note.optional_signature}
                </span>
              )}
              {note.show_date && note.note_date && (
                <span style={{
                  fontFamily: "var(--font-mono,monospace)",
                  fontSize: "0.58rem", letterSpacing: "0.08em",
                  color: "rgba(232,224,245,0.2)",
                }}>
                  {new Date(note.note_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              )}
            </div>

            {/* Decorative corner */}
            <div aria-hidden="true" style={{
              position: "absolute", bottom: "1rem", right: "1.25rem",
              width: "20px", height: "20px",
              borderRight: "1px solid rgba(167,139,250,0.1)",
              borderBottom: "1px solid rgba(167,139,250,0.1)",
            }} />
          </div>
        </div>
      )}
    </>
  );
}
