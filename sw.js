// Serve from the cache at once (tube Wi-Fi can hang), and refresh it in the background.
// New stories therefore appear the next time the reader is opened.
const CACHE = "yomu-1";
const FILES = ["./", "stories.json", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  const cached = caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }));
  const fresh = fetch(e.request.mode === "navigate" ? "./" : e.request, { cache: "no-cache" }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(cached.then(r => r || fresh));
});
