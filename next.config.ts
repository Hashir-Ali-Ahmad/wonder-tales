import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Disabled: Turbopack's persistent filesystem cache triggers
    // Windows OS error 1224 ("user-mapped section open") when antivirus,
    // OneDrive, or another process holds file handles on .next/cache.
    // Symptoms: "Persisting failed: Unable to write meta file" and random
    // route 404s after the first successful compile.
    // In-memory caching stays on; only disk persistence is disabled.
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
