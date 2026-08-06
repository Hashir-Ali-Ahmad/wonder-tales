import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,

  experimental: {
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
    // Inline the critical CSS needed to render the initial view
    // directly in the <head>. Kills the three render-blocking CSS
    // fetches Lighthouse flagged (25 KiB Tailwind + 4.8 KiB portal +
    // 1.8 KiB globals — ~1150 ms of blocked LCP on Slow 4G).
    inlineCss: true,
  },

  // External thumbnails (book covers, cartoon thumbnails) come from arbitrary
  // CDNs the admin pastes in. Whitelist HTTPS broadly so next/image can
  // optimize them; HTTP is rejected to keep SSRF surface minimal.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    formats: ["image/avif", "image/webp"],
  },

  async headers() {
    return [
      {
        // Security headers for all routes.
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // HSTS: force HTTPS for a year, include subdomains, and
          // opt-in to browser preload.
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          // Origin isolation for window.opener refs.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          // Permissions policy — turn off sensors + payment + USB.
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()",
          },
          // Content Security Policy — permissive enough to keep the
          // Next.js runtime (inline scripts + eval for hydration),
          // socket.io real-time, Pollinations story covers, YouTube
          // cartoon embeds, and Google TTS proxy all working, while
          // still blocking arbitrary third-party script injection.
          //
          // 'unsafe-inline' + 'unsafe-eval' on script-src are REQUIRED
          // by Next.js — removing them breaks hydration silently. A
          // stricter nonce-based CSP would need a middleware injecting
          // per-request nonces into every next/script — a real project
          // in its own right; deferred until post-FYP.
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              "connect-src 'self' https: wss: ws:",
              "media-src 'self' https: data: blob:",
              "frame-src 'self' https://www.youtube.com https://youtube.com",
              "worker-src 'self' blob:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
              // `upgrade-insecure-requests` intentionally omitted —
              // when the app is served over http://localhost (preview,
              // local staging, LAN tests) the browser would rewrite
              // stylesheet + script URLs to https:// and fail silently
              // since we're not terminating TLS in-process. In prod the
              // reverse-proxy (Vercel/Nginx) is already https-only, so
              // the directive would be redundant there anyway.
            ].join("; "),
          },
        ],
      },
      {
        // Long-cache the immutable Next build output. Filenames are
        // content-hashed by Next so it's safe to cache forever.
        source: "/_next/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Font files — same hashing story, safe to cache long.
        source: "/(.*)\\.(woff|woff2|ttf|otf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Public marketing routes: cache at the edge for an hour +
        // allow stale-while-revalidate for a day. Enables bfcache
        // restoration (Lighthouse flagged the page was blocked
        // from bfcache by no-store).
        source: "/(safety|demo)?",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        // Service worker must not be cached and must be served as JS.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
