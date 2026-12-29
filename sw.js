// Service worker: aplikasi tetap terbuka saat tidak ada sinyal.
const CACHE = "bukukas-v8";
const SHELL = ["./", "index.html", "config.js", "kalimat.js", "demo.js", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("bukukas-") && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Tanya server dulu, jangan pakai salinan browser (GitHub Pages menyuruh browser menyimpannya 10 menit).
const fresh = q => q.mode === "navigate" ? fetch(q.url, { cache: "no-cache" }).then(r => r.redirected ? fetch(q) : r) : fetch(q, { cache: "no-cache" });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Halaman login Firebase (/__/auth, /__/firebase) jangan disentuh service worker.
  if (u.pathname.startsWith("/__/")) return;
  // Data Firebase tidak lewat cache ini (Firestore punya penyimpanan luring sendiri).
  if (/googleapis\.com$|firebaseapp\.com$/.test(u.hostname) && !u.hostname.startsWith("fonts.")) return;
  if (u.origin === location.origin) {
    // Utamakan versi terbaru; pakai cache bila luring.
    e.respondWith(fresh(e.request).then(r => { const c = r.clone(); if (r.ok) caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
  } else if (/fonts\.(googleapis|gstatic)\.com$|gstatic\.com$/.test(u.hostname)) {
    // Font dan pustaka Firebase: pakai cache dulu.
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; })));
  }
});
