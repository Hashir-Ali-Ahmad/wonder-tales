import type { MetadataRoute } from "next";

/**
 * Machine-readable sitemap served at /sitemap.xml. Only the four
 * indexable public routes are listed — everything under /child,
 * /parent, /admin, and /api is intentionally excluded via
 * robots.ts so authenticated user surfaces stay out of search.
 *
 * `lastModified` uses the deploy time (build-time timestamp) so the
 * date isn't wrong when the site rebuilds without content changes.
 */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://wondertales.app";

// Stamped once at build/import time so every URL in the sitemap
// carries the same lastmod.
const BUILT_AT = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: BUILT_AT,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/demo`,
      lastModified: BUILT_AT,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/safety`,
      lastModified: BUILT_AT,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/auth/signin`,
      lastModified: BUILT_AT,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
