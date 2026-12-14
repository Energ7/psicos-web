// Funcionamiento sin internet: guarda la app en el dispositivo y la actualiza en segundo plano
const CACHE = 'psicos-v4';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/util.js', 'js/gen-atencion.js', 'js/gen-verbal.js', 'js/gen-logico.js', 'js/gen-abstracto.js', 'js/gen-extra.js', 'js/consejos.js', 'js/store.js', 'js/charts.js', 'js/app.js', 'datos/verbal.json', 'datos/clases.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/maskable-512.png', 'icons/favicon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((r) => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || c.match('index.html');
  }));
});
