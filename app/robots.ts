import type { MetadataRoute } from "next";

/**
 * Machine-readable robots.txt served at /robots.txt. Allows search
 * engines to crawl the marketing surfaces, blocks the authenticated
 * app surfaces (kid + parent + admin + API) so a kid's dashboard or
 * a saved story never leaks into Google's index. Sitemap URL is
 * derived from NEXT_PUBLIC_SITE_URL when set (falls back to the
 * common Vercel deploy URL for FYP demo purposes).
 */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://wondertales.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/safety", "/demo"],
        disallow: [
          "/api/",
          "/child/",
          "/parent/",
          "/admin/",
          "/auth/",
          "/welcome/",
          "/story-print/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
