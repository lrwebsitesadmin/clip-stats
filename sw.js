const BOX = "clip-stats-cloud-4";
self.addEventListener("install", e => e.waitUntil(caches.open(BOX).then(b => b.addAll(["./", "icon.png"])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== BOX).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("/live")) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX), old = await box.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) box.put(e.request, r.clone()); return r; });
    if (!old) return net;
    const r = await Promise.race([net.catch(() => null), new Promise(f => setTimeout(f, 4000))]);
    return r && r.ok ? r : old;
  })());
});
