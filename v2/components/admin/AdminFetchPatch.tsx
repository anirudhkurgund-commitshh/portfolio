"use client";

import { useEffect } from "react";

/**
 * Patches the global fetch in admin context to always include credentials.
 * This ensures admin_session cookie is sent with every API call.
 */
export default function AdminFetchPatch() {
  useEffect(() => {
    const original = window.fetch.bind(window);
    window.fetch = function(input, init) {
      // Only patch /api/admin/* calls
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (typeof url === "string" && url.startsWith("/api/admin")) {
        return original(input, { ...init, credentials: "include" });
      }
      return original(input, init);
    };
    return () => {
      window.fetch = original;
    };
  }, []);

  return null;
}
