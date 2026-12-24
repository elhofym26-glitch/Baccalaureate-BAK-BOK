/* BAK BOK service worker: التطبيق يفتح من غير إنترنت، وأي ملف جديد يظهر على طول */
const CACHE = "bakbok-v4";
const CORE = ["./", "index.html", "admin.html", "app.css", "app.js", "config.js", "data.js",
  "social.js", "manifest.json", "icon-192.png", "icon-512.png",
  "code.webp", "book.webp", "history.webp", "science.webp", "hero.webp",
  "english.webp", "chart.webp", "brain.webp", "business.webp",
  "eng.webp", "health.webp", "arts.webp"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()).catch(()=>{}));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.origin !== location.origin) return;            // فايربيز والخطوط: من النت على طول
  if (/\.(mp4)$/.test(url.pathname)) return;             // الفيديوهات مش بتتخزن
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(e.request, {cache: "no-store"});
      if (fresh && fresh.status === 200) cache.put(e.request, fresh.clone());
      return fresh;
    } catch {
      const hit = await cache.match(e.request, {ignoreSearch: true});
      return hit || (await cache.match("index.html")) || Response.error();
    }
  })());
});
