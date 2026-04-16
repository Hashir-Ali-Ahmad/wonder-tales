import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable the "N / 1 Issue" dev indicator badge + its blocking overlay.
  // Next.js 16's dev indicator renders a click-blocking overlay via shadow DOM
  // for non-critical warnings (hydration hints, strict mode, etc.) that
  // makes the app unusable during development. The warnings still appear
  // in the browser console — just the overlay is suppressed.
  devIndicators: false,

  experimental: {
    // Disabled: Turbopack's persistent filesystem cache triggers
    // Windows OS error 1224 ("user-mapped section open") when antivirus,
    // OneDrive, or another process holds file handles on .next/cache.
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
