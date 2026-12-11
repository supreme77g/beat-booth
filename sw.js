// Lets VerseBack install as an app and open fast.
// Only the pages and icons are kept on the phone. Beats, recordings and
// everything from Supabase always come straight from the network.
const CACHE = "verseback-v1";
const SHELL = ["/studio", "/studio.html", "/", "/index.html", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.mode !== "navigate") return;
  // pages: network first so updates show right away, saved copy if the signal drops
  const key = url.pathname.startsWith("/studio") ? "/studio.html" : "/index.html";
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && (key === "/studio.html" || url.pathname === "/" || url.pathname === "/index.html")) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy));
      }
      return res;
    }).catch(() => caches.match(key).then(r => r || Response.error()))
  );
});
