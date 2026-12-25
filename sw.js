/* Aplikacja działa bez internetu. Po każdej zmianie plików uruchom: node testy/wersja.js */
const PRZEDROSTEK = 'kociol-', WERSJA = PRZEDROSTEK + '85fc3a4c5a';
const PLIKI = ['./', 'index.html', 'manifest.webmanifest', 'css/styl.css', 'js/dane.js', 'js/rysunki.js', 'js/app.js',
  'ikony/ikona.svg', 'ikony/ikona-180.png', 'ikony/ikona-192.png', 'ikony/ikona-512.png', 'ikony/ikona-maska-512.png',
  'zdjecia/trener-kadr.webp', 'zdjecia/trener-caly.webp', 'zdjecia/trener-mini.webp',
  'zdjecia/trenerka-kadr.webp', 'zdjecia/trenerka-caly.webp', 'zdjecia/trenerka-mini.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(WERSJA)
  .then(c => c.addAll(PLIKI.map(p => new Request(p, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith(PRZEDROSTEK) && n !== WERSJA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(WERSJA).then(async c =>
    await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
