/** @type {import('next').NextConfig} */

/**
 * Security headers applied to every route.
 *
 * NOTE: Content-Security-Policy is now generated per-request by middleware.ts
 * (Phase 9) so it can carry a unique nonce and avoid 'unsafe-inline' /
 * 'unsafe-eval' in script-src.  The static headers below cover the remaining
 * hardening directives.
 */
const staticSecurityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // three / R3F / drei ship ESM that benefits from transpilation under Next 14.
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: staticSecurityHeaders,
      },
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb',
    },
  },
};

module.exports = nextConfig;
