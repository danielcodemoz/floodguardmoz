/* Offline-first shell for FloodGuard — must not interfere with Next.js assets. */

const CACHE_NAME = "floodguard-shell-v4";
const OFFLINE_PATH = "/offline";

function isSameOrigin(url) {
  return url.origin === self.location.origin;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.add(new Request(OFFLINE_PATH, { cache: "reload" }));
      } catch {
        /* offline page may be unavailable during install */
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!isSameOrigin(url)) return;

  if (url.pathname.startsWith("/_next/") || url.pathname.startsWith("/api/")) {
    event.respondWith(fetch(request));
    return;
  }

  const isNav =
    request.mode === "navigate" || (request.destination && request.destination === "document");

  if (isNav) {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            try {
              const cache = await caches.open(CACHE_NAME);
              await cache.put(request, response.clone());
            } catch {
              /* ignore cache write errors */
            }
          }
          return response;
        })
        .catch(async () => {
          const fromCache = await caches.match(request);
          if (fromCache) return fromCache;
          const fallback = await caches.match(OFFLINE_PATH);
          if (fallback) return fallback;
          return new Response("", { status: 503 });
        }),
    );
    return;
  }

  event.respondWith(fetch(request));
});
