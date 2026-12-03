"use client";

import { useRef, useEffect, useState } from "react";
import gsap from "gsap";
import { z } from "zod";
import { registerGSAP } from "@/lib/animations/gsap";
import { DURATION, EASE } from "@/lib/animations/motion";
import { cn } from "@/lib/utils/cn";
import dynamic from "next/dynamic";

const LocalTime = dynamic(() => import("@/components/ui/LocalTime"), { ssr: false });

const contactSchema = z.object({
  name:    z.string().min(1, "Name is required"),
  email:   z.string().email("Please enter a valid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormData = z.infer<typeof contactSchema>;
type FieldErrors = Partial<Record<keyof ContactFormData, string>>;

interface ContactSectionProps {
  id?: string;
}

export default function ContactSection({ id }: ContactSectionProps) {
  const sectionRef  = useRef<HTMLElement>(null);
  const leftRef     = useRef<HTMLDivElement>(null);
  const formRef     = useRef<HTMLDivElement>(null);

  const [formData,    setFormData]    = useState<ContactFormData>({ name: "", email: "", message: "" });
  const [honeypot,    setHoneypot]    = useState("");
  const [errors,      setErrors]      = useState<FieldErrors>({});
  const [submitting,  setSubmitting]  = useState(false);
  const [submitted,   setSubmitted]   = useState(false);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    registerGSAP();
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (leftRef.current) {
          gsap.from(leftRef.current, {
            x: -40,
            opacity: 0,
            duration: DURATION.sectionEntrance,
            ease: EASE.out,
            scrollTrigger: { trigger: sectionRef.current, start: "top 82%", once: true },
          });
        }
        if (formRef.current) {
          gsap.from(formRef.current, {
            x: 40,
            opacity: 0,
            duration: DURATION.sectionEntrance,
            ease: EASE.out,
            delay: 0.1,
            scrollTrigger: { trigger: sectionRef.current, start: "top 82%", once: true },
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = contactSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof ContactFormData;
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setSubmitting(true);
    setServerError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, website: honeypot }),
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle = (hasError: boolean): React.CSSProperties => ({
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.03)",
    border: `1px solid ${hasError ? "rgba(239,68,68,0.5)" : "rgba(110,231,216,0.12)"}`,
    borderRadius: "2px",
    padding: "0.85rem 1rem",
    fontFamily: "var(--font-sans, system-ui)",
    fontSize: "0.9rem",
    color: "#E6ECF4",
    outline: "none",
    transition: "border-color 0.2s ease",
    boxSizing: "border-box" as const,
  });

  return (
    <section
      id={id}
      ref={sectionRef}
      data-env="ocean"
      style={{
        position: "relative",
        width: "100%",
        backgroundColor: "#101B2D",
        padding: "clamp(5rem, 10vw, 9rem) clamp(1.5rem, 6vw, 5rem)",
        overflow: "hidden",
      }}
    >
      {/* Ocean depth background */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 60% 50% at 20% 50%, rgba(110,231,216,0.03) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          position: "relative",
          display: "grid",
          gridTemplateColumns: "1fr 1.1fr",
          gap: "clamp(3rem, 6vw, 7rem)",
          alignItems: "start",
        }}
        className="contact-grid"
      >
        {/* ── Left: Statement + social ──────────────────────────────────── */}
        <div ref={leftRef} style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          <p
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: "0.65rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(110,231,216,0.4)",
              margin: 0,
            }}
          >
            Contact
          </p>

          <h2
            style={{
              fontFamily: "var(--font-display, Georgia, serif)",
              fontSize: "clamp(2rem, 4vw, 3.5rem)",
              fontWeight: 700,
              color: "#E6ECF4",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
              margin: 0,
            }}
          >
            Let&apos;s build something{" "}
            <em style={{ fontStyle: "italic", color: "#6EE7D8" }}>
              meaningful.
            </em>
          </h2>

          <p
            style={{
              fontFamily: "var(--font-sans, system-ui)",
              fontSize: "clamp(0.9rem, 1.1vw, 0.95rem)",
              lineHeight: 1.75,
              color: "rgba(230,236,244,0.55)",
              margin: 0,
            }}
          >
            Have a project in mind, want to collaborate, or just want to say hello?
            I&apos;m open to interesting conversations.
          </p>

          {/* Availability */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.5rem 0",
            }}
          >
            <span
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                backgroundColor: "#22c55e",
                flexShrink: 0,
                animation: "contactPulse 2.5s ease-in-out infinite",
              }}
            />
            <span
              style={{
                fontFamily: "var(--font-mono, monospace)",
                fontSize: "0.7rem",
                letterSpacing: "0.1em",
                color: "rgba(110,231,216,0.7)",
              }}
            >
              Open to opportunities
            </span>
          </div>

          {/* Local time */}
          <LocalTime />

          {/* Social links — moved to footer */}
        </div>

        {/* ── Right: Form ───────────────────────────────────────────────── */}
        <div ref={formRef}>
          {submitted ? (
            <div
              style={{
                padding: "2.5rem",
                border: "1px solid rgba(110,231,216,0.2)",
                borderRadius: "2px",
                backgroundColor: "rgba(110,231,216,0.03)",
                textAlign: "center",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-sans, system-ui)",
                  fontSize: "1rem",
                  fontWeight: 500,
                  color: "#6EE7D8",
                }}
              >
                Message sent &mdash; I&apos;ll get back to you soon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {/* Honeypot */}
              <input
                name="website"
                tabIndex={-1}
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ display: "none" }}
                aria-hidden="true"
                autoComplete="off"
              />

              {/* Name */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <label
                  htmlFor="contact-name"
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "rgba(230,236,244,0.4)",
                  }}
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  style={inputStyle(!!errors.name)}
                  placeholder="Your name"
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(110,231,216,0.4)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = errors.name ? "rgba(239,68,68,0.5)" : "rgba(110,231,216,0.12)"; }}
                />
                {errors.name && <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "#f87171", margin: 0 }}>{errors.name}</p>}
              </div>

              {/* Email */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <label
                  htmlFor="contact-email"
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "rgba(230,236,244,0.4)",
                  }}
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  style={inputStyle(!!errors.email)}
                  placeholder="you@example.com"
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(110,231,216,0.4)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = errors.email ? "rgba(239,68,68,0.5)" : "rgba(110,231,216,0.12)"; }}
                />
                {errors.email && <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "#f87171", margin: 0 }}>{errors.email}</p>}
              </div>

              {/* Message */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <label
                  htmlFor="contact-message"
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.6rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "rgba(230,236,244,0.4)",
                  }}
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  style={{ ...inputStyle(!!errors.message), resize: "none" }}
                  placeholder="What's on your mind?"
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(110,231,216,0.4)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = errors.message ? "rgba(239,68,68,0.5)" : "rgba(110,231,216,0.12)"; }}
                />
                {errors.message && <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "#f87171", margin: 0 }}>{errors.message}</p>}
              </div>

              {serverError && <p style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "#f87171", margin: 0 }}>{serverError}</p>}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  marginTop: "0.5rem",
                  width: "100%",
                  padding: "0.9rem 1.5rem",
                  backgroundColor: "#6EE7D8",
                  color: "#101B2D",
                  border: "none",
                  borderRadius: "2px",
                  fontFamily: "var(--font-sans, system-ui)",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  cursor: submitting ? "not-allowed" : "pointer",
                  opacity: submitting ? 0.6 : 1,
                  transition: "opacity 0.2s, transform 0.15s",
                }}
                onMouseEnter={(e) => { if (!submitting) e.currentTarget.style.opacity = "0.85"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = submitting ? "0.6" : "1"; }}
              >
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>

      <style>{`
        @keyframes contactPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @media (max-width: 768px) {
          .contact-grid {
            grid-template-columns: 1fr !important;
            gap: 3rem !important;
          }
        }
      `}</style>
    </section>
  );
}
