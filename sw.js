/* Aplikacja działa bez internetu. Po każdej zmianie plików uruchom: node testy/wersja.js */
const PRZEDROSTEK = 'kociol-', WERSJA = PRZEDROSTEK + 'eeab8e322f', FILMY = PRZEDROSTEK + 'filmy-' + '7e765bb6c4';
const PLIKI = ['./', 'index.html', 'manifest.webmanifest', 'css/styl.css', 'js/dane.js', 'js/filmy.js', 'js/app.js',
  'ikony/ikona.svg', 'ikony/ikona-180.png', 'ikony/ikona-192.png', 'ikony/ikona-512.png', 'ikony/ikona-maska-512.png',
  'zdjecia/trener-kadr.webp', 'zdjecia/trener-caly.webp', 'zdjecia/trener-mini.webp'];
const RUCHY = ['marsz', 'ramiona', 'sklon', 'przysiad0', 'kot', 'wyciskanie', 'wycisknogi', 'wyciskklek', 'halo', 'pompki', 'pompkikolana', 'podloga', 'przenoszenie',
  'uginanie', 'uginanie1', 'uginanieprzysiad', 'wioslowanie', 'deska', 'robak', 'spiecia', 'nogiwgore', 'marszkociol', 'przysiad', 'ciag', 'wymach', 'wykrok', 'mostek',
  'biodro', 'klatkaroz', 'dziecko', 'oddech'];
const BEZ_DRUGIEJ = ['deska', 'dziecko', 'oddech', 'klatkaroz'];
/* Plakaty wchodzą razem z aplikacją. Filmy dociągają się potem, a przy zwykłej poprawce aplikacji nie pobierają się drugi raz. */
const PLAKATY = RUCHY.flatMap(r => ['.webp', '-m.webp'].concat(BEZ_DRUGIEJ.includes(r) ? [] : '-2.webp').map(k => 'filmy/' + r + k));
const film = r => 'filmy/' + r + '.mp4';
const swieze = p => new Request(p, { cache: 'reload' });

self.addEventListener('install', e => e.waitUntil(Promise.all([
  caches.open(WERSJA).then(c => c.addAll(PLIKI.map(swieze))),
  caches.open(FILMY).then(async c => { const b = []; for (const p of PLAKATY) if (!await c.match(p)) b.push(swieze(p)); return c.addAll(b); })
]).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith(PRZEDROSTEK) && n !== WERSJA && n !== FILMY).map(n => caches.delete(n)))).then(() => self.clients.claim())));

let praca = null;
async function dociagnij() {
  const c = await caches.open(FILMY); let jest = 0;
  for (const r of RUCHY) {
    try { if (!await c.match(film(r))) { const o = await fetch(swieze(film(r))); if (o.status !== 200) throw 0; await c.put(film(r), o); } jest++; } catch (x) { /* spróbuje przy następnym otwarciu */ }
    for (const k of await self.clients.matchAll()) k.postMessage({ filmy: jest, wszystkie: RUCHY.length });
  }
}
self.addEventListener('message', e => { if (e.data === 'filmy') e.waitUntil(praca = praca || dociagnij().finally(() => { praca = null; })); });

/* Telefony z iOS proszą o film kawałkami, więc z pamięci też trzeba oddać kawałek. */
async function kawalek(o, zakres) {
  const z = /^bytes=(\d*)-(\d*)$/.exec(zakres || ''); if (!z || (!z[1] && !z[2])) return o;
  const b = await o.blob(), n = b.size, od = z[1] ? Number(z[1]) : Math.max(0, n - Number(z[2])), k = z[1] && z[2] ? Math.min(Number(z[2]), n - 1) : n - 1;
  if (od > k) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(b.slice(od, k + 1), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Content-Length': k - od + 1, 'Content-Range': `bytes ${od}-${k}/${n}`, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    if (u.pathname.includes('/filmy/')) { const o = await (await caches.open(FILMY)).match(u.href); return o ? kawalek(o, e.request.headers.get('range')) : fetch(e.request); }
    const c = await caches.open(WERSJA);
    return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request);
  })());
});
