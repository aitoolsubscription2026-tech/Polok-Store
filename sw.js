/* পলক স্টোর: অফলাইনে চালানোর জন্য ক্যাশ (v2: ?v=2 ইত্যাদি বাদ দিয়ে একই ফাইল ধরে, সবসময় নতুন সংস্করণ আগে আনে) */
const V = 'polok-store-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const clean = (url) => { const u = new URL(url); u.search = ''; u.hash = ''; return u.href; };
const indexUrl = () => new URL('./index.html', self.registration.scope).href;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((p) => fetch(new URL(p, self.registration.scope).href, { cache: 'reload' }).then((res) => res.ok && c.put(new URL(p, self.registration.scope).href, res)).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== V + '-fonts').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    const key = clean(r.url);
    e.respondWith(
      fetch(key, { cache: 'no-cache' }).then((res) => {
        if (res.ok) {
          const c1 = res.clone(), c2 = res.clone();
          caches.open(V).then((c) => {
            c.put(key, c1);
            if (r.mode === 'navigate' || /\/$/.test(u.pathname) || /\/index\.html$/.test(u.pathname)) c.put(indexUrl(), c2);
          });
        }
        return res;
      }).catch(() => caches.match(key).then((m) => m || caches.match(indexUrl())))
    );
  } else if (/(^|\.)googleapis\.com$|(^|\.)gstatic\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(V + '-fonts').then((c) => c.match(r).then((m) => {
      const f = fetch(r).then((res) => { c.put(r, res.clone()); return res; }).catch(() => m);
      return m || f;
    })));
  }
});
