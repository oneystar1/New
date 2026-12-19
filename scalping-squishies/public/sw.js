// Offline-first service worker so the web build installs as a PWA and opens
// without a network connection (idle games must open instantly).
//  - same-origin only: the API (/v1/), ads, fonts and analytics are never intercepted
//  - hashed /assets/ files: cache-first (immutable by name)
//  - navigations and the shell: network-first, cached copy when offline
const CACHE = 'camp-the-line-v3'; // bump when the strategy changes; old caches are dropped on activate
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API, ad SDKs, fonts: straight to the network
  if (url.pathname.includes('/v1/') || url.pathname.includes('/api/')) return;
  const put = (res) => { if (res && res.ok && res.type === 'basic') caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {}); return res; };
  if (url.pathname.includes('/assets/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(put)));
    return;
  }
  e.respondWith(
    fetch(req).then(put).catch(() => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))),
  );
});
