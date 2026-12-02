// Service worker of the generator page (web-generator/): keeps the page and its files so the generator also starts without a connection.
// It only ever talks to its own origin and stores nothing but these files; the page itself has no network access (connect-src 'none').
const CACHE = 'kpnc-pass-v1';
const SCOPE = self.registration.scope;
const FILES = ['./', 'keepassnc-pass.js', 'keepassnc.css', 'pass.css', 'icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'manifest.webmanifest'];

// All or nothing: a half-filled cache would start the page without its script and look like a broken install.
self.addEventListener('install', (e) => e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((f) => new Request(new URL(f, SCOPE), { cache: 'reload' })));
    await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
})()));

const withTimeout = (p, ms) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (err) => { clearTimeout(t); reject(err); });
});

// Network first, so an update shows up as soon as there is a connection; the stored copy answers when there is none.
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin || !req.url.startsWith(SCOPE)) return;
    const key = new Request(url.origin + url.pathname); // without a query: one copy per file
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        try {
            const res = await withTimeout(fetch(req), 4000);
            if (res.ok && !res.redirected) { cache.put(key, res.clone()).catch(() => {}); return res; }
            if (res.status < 500 && res.status !== 0) return res; // a real answer from the server (404, ...)
        } catch { /* no connection: use the stored copy */ }
        return (await cache.match(key)) || (req.mode === 'navigate' ? await cache.match(new URL('./', SCOPE).href) : undefined) || fetch(req);
    })());
});
