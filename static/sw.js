const C = 'fulusi-v12';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C && k !== 'fulusi-sim').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
let SIM = false; caches.has('fulusi-sim').then((v) => { SIM = v; });
const EXT = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (SIM && u.origin !== location.origin && !EXT.includes(u.hostname)) { e.respondWith(Response.error()); return; }
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    const isHtml = r.mode === 'navigate' || /\.html?$/.test(u.pathname) || u.pathname === '/' || u.pathname.endsWith('/');
    if (isHtml) {
      e.respondWith((SIM ? Promise.reject(new TypeError('off')) : fetch(r, { cache: 'no-store' })).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match('./') || caches.match('index.html'))));
      return;
    }
    const net = (SIM ? Promise.reject(new TypeError('off')) : fetch(r, { cache: 'no-cache' })).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; });
    net.catch(() => {});
    e.respondWith(caches.match(r, { ignoreSearch: true }).then((m) => m ? Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new TypeError('slow')), 4000))]).catch(() => m) : net));
  } else if (EXT.includes(u.hostname)) {
    e.respondWith(caches.match(r).then((m) => m || (SIM ? Promise.reject(new TypeError('off')) : fetch(r)).then((res) => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; })));
  }
});
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.t === 'sim') { SIM = !!d.on; e.waitUntil(d.on ? caches.open('fulusi-sim') : caches.delete('fulusi-sim')); return; }
  if (d.t !== 'warm' || !Array.isArray(d.urls)) return;
  e.waitUntil(caches.open(C).then((c) => Promise.all(d.urls.map((x) => { const h = new URL(x).hostname; return c.match(x).then((m) => m || (EXT.includes(h) || h === location.hostname ? fetch(x, { mode: h === location.hostname || h === 'www.gstatic.com' ? 'cors' : 'no-cors' }).then((res) => { if (res.ok || res.type === 'opaque') return c.put(x, res); }).catch(() => {}) : 0)); }))));
});
self.addEventListener('push', (e) => {
  let d = {}; try { const j = e.data.json(); d = j.data || j; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'فلوسي', { body: d.body || '', tag: d.tag || 'fulusi', dir: 'rtl', lang: 'ar', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => { for (const c of cs) if ('focus' in c) { c.navigate(u).catch(() => {}); return c.focus(); } return clients.openWindow(u); }));
});
