/**
 * WonderTales Service Worker
 * - Caches static app shell for instant load
 * - Caches API responses (stories, books) for offline reading
 * - Falls back to cache when offline
 * - Uses stale-while-revalidate for most resources
 */

const CACHE_NAME = "wondertales-v1";
const STATIC_CACHE = "wondertales-static-v1";
const API_CACHE = "wondertales-api-v1";

// App shell — minimal files needed for offline.
const STATIC_ASSETS = [
  "/",
  "/child/dashboard",
  "/child/stories",
  "/child/learn",
  "/child/quiz",
  "/child/books",
];

// Install: pre-cache static assets.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {
        // Non-fatal: some pages may need auth, skip them.
      });
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== API_CACHE && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: intercept requests.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET, websocket, and chrome-extension requests.
  if (request.method !== "GET") return;
  if (url.protocol === "chrome-extension:") return;
  if (url.pathname.startsWith("/api/auth")) return; // Never cache auth.

  // API requests: network-first, cache fallback.
  if (url.pathname.startsWith("/api/child/stories") || url.pathname.startsWith("/api/child/books")) {
    event.respondWith(networkFirstThenCache(request, API_CACHE));
    return;
  }

  // Page/static requests: stale-while-revalidate.
  if (request.headers.get("accept")?.includes("text/html") || url.pathname.startsWith("/_next/")) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }
});

/**
 * Network-first: try network, cache response, fall back to cache if offline.
 * Best for API data that should be fresh but available offline.
 */
async function networkFirstThenCache(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response(JSON.stringify({ error: "You are offline", offline: true }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}

/**
 * Stale-while-revalidate: serve from cache instantly, update in background.
 * Best for app shell / static resources.
 */
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const fetchPromise = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  return cached || (await fetchPromise) || new Response("Offline", { status: 503 });
}
