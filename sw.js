const V = "cdc-202612291813";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("cdc-") && k !== V && k !== "cdc-gif").map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/gif/")) {
    e.respondWith(caches.open("cdc-gif").then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // la página: primero internet (para recibir actualizaciones), si no hay, la guardada
  e.respondWith(fetch(e.request).then((res) => { if (res.ok) caches.open(V).then((c) => c.put(e.request, res.clone())); return res; }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))));
});
