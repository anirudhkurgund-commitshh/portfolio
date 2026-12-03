"use client";

import { useState, useEffect } from "react";

/**
 * Returns true when the user has requested reduced motion via their OS or
 * browser settings.  Safe for SSR — returns false on the server and updates
 * on the client once the media query resolves.
 */
export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reducedMotion;
}
