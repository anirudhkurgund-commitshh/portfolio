"use client";

import { useEffect, useRef } from "react";

export function CursorClientWrapper() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const mouseX = useRef(-200);
  const mouseY = useRef(-200);
  const ringX = useRef(-200);
  const ringY = useRef(-200);
  const visible = useRef(false);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const onMove = (e: MouseEvent) => {
      mouseX.current = e.clientX;
      mouseY.current = e.clientY;

      if (!visible.current) {
        visible.current = true;
        ringX.current = e.clientX;
        ringY.current = e.clientY;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }

      dot.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
    };

    const loop = () => {
      ringX.current += (mouseX.current - ringX.current) * 0.12;
      ringY.current += (mouseY.current - ringY.current) * 0.12;
      ring.style.transform = `translate(${ringX.current - 14}px, ${ringY.current - 14}px)`;
      rafRef.current = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove);
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          pointerEvents: "none",
          zIndex: 99999,
          opacity: 0,
          transform: "translate(-200px,-200px)",
        }}
      />
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 28,
          height: 28,
          borderRadius: "50%",
          border: "1.5px solid rgba(255,255,255,0.7)",
          pointerEvents: "none",
          zIndex: 99998,
          opacity: 0,
          transform: "translate(-200px,-200px)",
        }}
      />
    </>
  );
}

export default CursorClientWrapper;
