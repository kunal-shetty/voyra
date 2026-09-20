/*
 * PackPilot service worker.
 *
 * Strategy, deliberately conservative:
 *   - /_next/static/*  -> cache-first (immutable, content-hashed filenames)
 *   - /api/*           -> network only (never serve a stale packing list or
 *                         forecast; a cached AI response would be a bug)
 *   - navigations      -> network-first, falling back to cache when offline
 *   - other same-origin-> stale-while-revalidate
 *   - cross-origin     -> untouched (Open-Meteo, Groq, PostHog)
 *
 * A service worker that caches too aggressively is far worse to debug than one
 * that caches too little, so this errs toward the network.
 */

const VERSION = "v1";
const STATIC_CACHE = `packpilot-static-${VERSION}`;
const PAGE_CACHE = `packpilot-pages-${VERSION}`;
const RUNTIME_CACHE = `packpilot-runtime-${VERSION}`;

const PRECACHE = ["/", "/home", "/trips", "/discover", "/profile", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);
      // Individually, so one 404 doesn't abort the whole install.
      await Promise.all(
        PRECACHE.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null),
        ),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([STATIC_CACHE, PAGE_CACHE, RUNTIME_CACHE]);

  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Cross-origin: let the browser handle it as normal.
  if (url.origin !== self.location.origin) return;

  // Never cache API traffic — stale AI or weather data is worse than none.
  if (url.pathname.startsWith("/api/")) return;

  // Immutable build output.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // Page navigations: fresh when possible, cached when not.
  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function networkFirstNavigation(request) {
  const cache = await caches.open(PAGE_CACHE);

  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;

    // Last resort: any cached shell, so the user sees the app, not a dino.
    const shell = await cache.match("/home");
    if (shell) return shell;

    return new Response(
      `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
       <body style="background:#04060d;color:#f4f6fb;font-family:system-ui;padding:3rem 1.5rem;text-align:center">
       <h1 style="font-size:1.25rem">You're offline</h1>
       <p style="color:#ffffff88">Reconnect once to load PackPilot, then it works offline.</p>
       </body>`,
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  if (cached) return cached;

  const response = await network;
  return response ?? new Response("", { status: 504, statusText: "Offline" });
}
