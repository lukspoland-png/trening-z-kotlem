/* Ekrany, timer i zapis postępów. */
(function () {
  'use strict';
  const D = window.DANE, F = window.FILMY, CW = D.CW;
  const KLUCZ = 'kociol-trening-v1', KLUCZ_TRWA = 'kociol-trening-trwa';
  const WAGI = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40, 48];
  const DOPEL = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
  const MIES = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
  const KOLEJNOSC = [1, 2, 3, 4, 5, 6, 0];
  const $ = function (s, e) { return (e || document).querySelector(s); };
  const ekran = $('#ekran'), okno = $('#okno');

  /* ---------- daty ---------- */
  function dz(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function zDz(s) { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2], 12); }
  function plusDni(d, n) { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return x; }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function odmiana(n, a, b, c) { const j = n % 10, d = n % 100; return n + ' ' + (n === 1 ? a : j >= 2 && j <= 4 && (d < 12 || d > 14) ? b : c); }

  /* ---------- zapis ---------- */
  function nowyStan() { return { wersja: 1, ust: { trener: null, poziom: 'latwy', kg: 12, wagi: {}, dzwiek: true, wibracje: true }, historia: [] }; }
  /* Czyta tylko znane pola i typy. Ten sam filtr sprawdza zapis w telefonie i kopię z pliku. */
  function oczysc(x) {
    const s = nowyStan(), u = x && typeof x === 'object' && x.ust || {};
    if (!x || typeof x !== 'object' || !Array.isArray(x.historia)) return null;
    if (typeof u.trener === 'string') s.ust.trener = 'trener'; // zapis sprzed zmiany też prowadzi do trenera
    if (Object.hasOwn(D.POZIOMY, u.poziom)) s.ust.poziom = u.poziom;
    if (WAGI.includes(u.kg)) s.ust.kg = u.kg;
    if (u.wagi && typeof u.wagi === 'object') Object.keys(CW).forEach(function (id) { if (WAGI.includes(u.wagi[id])) s.ust.wagi[id] = u.wagi[id]; });
    s.ust.dzwiek = u.dzwiek !== false; s.ust.wibracje = u.wibracje !== false;
    const ids = new Set();
    x.historia.forEach(function (h) {
      if (!h || typeof h.id !== 'string' || !/^[\w-]{1,40}$/.test(h.id) || ids.has(h.id) || typeof h.data !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(h.data) || dz(zDz(h.data)) !== h.data) return;
      if (!D.PLAN[h.dzien] || !Object.hasOwn(D.POZIOMY, h.poziom)) return;
      const l = [h.min, h.zrobione, h.wszystkie, h.kg]; if (!l.every(function (n) { return Number.isFinite(n) && n >= 0 && n < 1000; }) || !h.wszystkie) return;
      ids.add(h.id);
      const w = {}; if (h.wagi && typeof h.wagi === 'object') Object.keys(CW).forEach(function (id) { if (WAGI.includes(h.wagi[id])) w[id] = h.wagi[id]; });
      s.historia.push({ id: h.id, data: h.data, dzien: Number(h.dzien), poziom: h.poziom, kg: h.kg, wagi: w, min: Math.round(h.min), zrobione: Math.min(h.zrobione, h.wszystkie), wszystkie: h.wszystkie });
    });
    s.historia.sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : a.id < b.id ? 1 : -1; });
    return s;
  }
  let zapisDziala = true;
  function wczytaj() {
    let t = null;
    try { t = localStorage.getItem(KLUCZ); } catch (e) { zapisDziala = false; return nowyStan(); }
    if (!t) return nowyStan();
    let s = null; try { s = oczysc(JSON.parse(t)); } catch (e) { /* uszkodzony zapis */ }
    if (!s) { try { localStorage.setItem(KLUCZ + '-uszkodzony', t); } catch (e) { /* brak miejsca */ } }
    return s || nowyStan();
  }
  let stan = wczytaj();
  function zapisz() {
    try { localStorage.setItem(KLUCZ, JSON.stringify(stan)); return true; }
    catch (e) { dymek('Nie udało się zapisać. Przeglądarka blokuje pamięć.'); return false; }
  }
  function wagaDla(id) { return stan.ust.wagi[id] || stan.ust.kg; }
  function liczySie(h) { return h.zrobione / h.wszystkie >= 0.5; }
  function dniZrobione() { return new Set(stan.historia.filter(liczySie).map(function (h) { return h.data; })); }
  function seria() {
    const z = dniZrobione(); let d = new Date(), n = 0;
    if (!z.has(dz(d))) d = plusDni(d, -1);
    while (z.has(dz(d))) { n++; d = plusDni(d, -1); }
    return n;
  }

  /* ---------- dźwięk, wibracje, ekran ---------- */
  let audio = null, blokada = null;
  function odblokujDzwiek() {
    if (!stan.ust.dzwiek) return;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume().catch(function () {}); } catch (e) { audio = null; }
  }
  function ton(hz, ile, za) {
    if (!stan.ust.dzwiek || !audio || audio.state !== 'running') return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + (za || 0);
    o.type = 'triangle'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.6, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + ile);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + ile + 0.02);
  }
  function drgaj(w) { if (stan.ust.wibracje && navigator.vibrate) navigator.vibrate(w); }
  function sygnal(typ) {
    if (typ === 'tik') ton(660, 0.13);
    else if (typ === 'praca') { ton(990, 0.5); drgaj(350); }
    else if (typ === 'koniec') { ton(660, 0.2); ton(880, 0.2, 0.2); ton(1180, 0.6, 0.4); drgaj([200, 100, 200, 100, 400]); }
    else { ton(520, 0.22); ton(390, 0.32, 0.2); drgaj([120, 80, 120]); }
  }
  async function nieGas() {
    if (!navigator.wakeLock || blokada || !T || T.pauza || document.hidden) return;
    try {
      const b = await navigator.wakeLock.request('screen');
      if (!T || T.pauza || blokada) { b.release(); return; }
      blokada = b; b.addEventListener('release', function () { if (blokada === b) blokada = null; });
    } catch (e) { /* np. tryb oszczędzania baterii */ }
  }
  function mozeszGasic() { if (blokada) { const b = blokada; blokada = null; b.release().catch(function () {}); } }

  /* ---------- drobiazgi ekranu ---------- */
  let dymekT = 0;
  function dymek(t) { const e = $('#dymek'); e.textContent = t; e.classList.add('jest'); clearTimeout(dymekT); dymekT = setTimeout(function () { e.classList.remove('jest'); }, 3200); }
  function foto(rodzaj) { return 'zdjecia/trener-' + rodzaj + '.webp'; }
  function tlo(rodzaj) { return ' style="background-image:url(' + foto(rodzaj) + ')"'; }
  function partie(p) { return p.lekki ? 'całe ciało, spokojnie' : p.partie.join(', '); }
  function minuty(d) { return Math.round(D.czas(D.ulozTrening(d, stan.ust.poziom)) / 60); }
  function opisSerii(d, id) {
    const p = D.parametry(d, stan.ust.poziom), c = CW[id];
    return p.rundy + ' × ' + (c.strona ? p.strona + ' s na rękę' : p.praca + ' s') + (c.kociol ? ' · ' + wagaDla(id) + ' kg' : '');
  }
  function pozycja(id, opis) {
    return '<li><button class="poz" data-a="cw" data-id="' + id + '"><span class="film">' + F.mini(id) + '</span><span><b>' + CW[id].n + '</b><span class="cichy maly">' + opis + '</span></span></button></li>';
  }
  function wagaHtml(a, kg) {
    return '<div class="waga"><button data-a="' + a + '" data-o="-1" aria-label="Mniej">−</button><b>' + kg + ' kg</b><button data-a="' + a + '" data-o="1" aria-label="Więcej">+</button></div>';
  }
  function zmienWage(kg, o) { return WAGI[Math.min(WAGI.length - 1, Math.max(0, WAGI.indexOf(kg) + o))]; }
  function wyborPoziomu() {
    return '<div class="wybor" role="group" aria-label="Poziom">' + Object.keys(D.POZIOMY).map(function (k) {
      return '<button data-a="poziom" data-id="' + k + '" aria-pressed="' + (stan.ust.poziom === k) + '">' + D.POZIOMY[k].n + '</button>'; }).join('') + '</div>';
  }

  /* ---------- ekrany ---------- */
  function ekranDnia(d) {
    const p = D.PLAN[d], dzis = new Date().getDay(), z = dniZrobione(), teraz = new Date();
    const b = D.bloki(d, stan.ust.poziom), pn = plusDni(teraz, -((dzis + 6) % 7)), trwa = d === dzis || (trwajacy() || {}).dzien === d ? trwajacy() : null;
    const gotowe = d === dzis && stan.historia.some(function (h) { return h.data === dz() && h.dzien === d && liczySie(h); });
    let h = '<div class="foto"' + tlo('kadr') + '><div><p class="nad">' + (d === dzis ? 'Dziś, ' + p.d.toLowerCase() + ' ' + teraz.getDate() + ' ' + DOPEL[teraz.getMonth()] : p.d) + '</p><h1>' + p.n + '</h1>' +
      '<p class="fakty"><span>' + minuty(d) + ' minut</span><span>' + odmiana(b[0].length + b[1].length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń') + '</span></p></div></div>';
    if (d === dzis) h += '<div class="pasek">' + KOLEJNOSC.map(function (i, n) {
      const data = plusDni(pn, n), ok = z.has(dz(data));
      return '<a href="#dzien-' + i + '" class="' + (i === dzis ? 'dzis ' : '') + (ok ? 'zrobione' : '') + '" aria-label="' + D.PLAN[i].d + (ok ? ', zrobione' : '') + '">' + D.PLAN[i].s + '<span class="kropka"></span></a>'; }).join('') + '</div>';
    h += '<div class="stos" style="margin-top:14px">';
    if (gotowe) h += '<p><b>Dzisiejszy trening zrobiony.</b> <span class="cichy">Seria: ' + odmiana(seria(), 'dzień', 'dni', 'dni') + '.</span></p>';
    if (trwa) h += '<button class="guzik glowny" data-a="wznow">Wróć do treningu</button><p class="cichy maly">Przerwany: ' + D.PLAN[trwa.dzien].n + '. Czeka tam, gdzie był.</p>';
    h += '<button class="guzik ' + (trwa || gotowe ? 'kontur' : 'glowny') + '" data-a="start" data-id="' + d + '">' + (trwa ? 'Zacznij od nowa' : gotowe ? 'Zrób jeszcze raz' : 'Zacznij trening') + '</button></div>';
    if (p.o) h += '<p style="margin-top:14px">' + p.o + '</p>';
    h += '<h2>Poziom</h2>' + wyborPoziomu() + '<h2>Twój kocioł</h2>' + wagaHtml('kg', stan.ust.kg) +
      '<p class="cichy maly" style="margin-top:8px">Dobierz taki, żeby ostatnie powtórzenia były trudne, ale równe. Inną wagę dla jednego ćwiczenia ustawisz po jego dotknięciu.</p>';
    h += '<p class="uwaga">Ból, zawroty głowy albo duszność? Przerwij trening. Przy chorobie, kontuzji lub w ciąży najpierw zapytaj lekarza. Zadbaj o wolne miejsce wokół siebie.</p>';
    h += '<h2>Rozgrzewka, 3 minuty</h2><ul class="lista">' + D.ROZGRZEWKA.map(function (id) { return pozycja(id, '35 s'); }).join('') + '</ul>';
    b.forEach(function (x, i) { h += '<h2>Część ' + (i + 1) + '</h2><p class="cichy maly" style="margin-bottom:10px">Te dwa ćwiczenia robisz na zmianę.</p><ul class="lista">' + x.map(function (id) { return pozycja(id, opisSerii(d, id)); }).join('') + '</ul>'; });
    h += '<h2>Rozciąganie, 2 minuty</h2><ul class="lista">' + D.KONIEC.map(function (id) { return pozycja(id, '30 s'); }).join('') + '</ul>';
    return h;
  }
  function ekranTygodnia() {
    const dzis = new Date().getDay();
    return '<h1 class="tytul">Plan tygodnia</h1><p class="cichy" style="margin:8px 0 18px">Ciężka praca na tę samą partię nie wypada dzień po dniu. Niedziela jest lżejsza.</p><ul class="lista">' + KOLEJNOSC.map(function (i) {
      const p = D.PLAN[i], cw = D.bloki(i, stan.ust.poziom);
      return '<li><a class="dzien ' + (i === dzis ? 'dzis' : '') + '" href="#dzien-' + i + '"><strong>' + p.s + '</strong><span><b>' + p.n + '</b><br><span class="cichy maly">' + cw[0].concat(cw[1]).map(function (id) { return CW[id].n; }).join(', ') + '</span></span><span>' + minuty(i) + ' min</span></a></li>'; }).join('') + '</ul>';
  }
  function ekranCwiczen() {
    const g = [['Barki', 'barki'], ['Klatka', 'klatka'], ['Biceps', 'biceps'], ['Brzuch', 'brzuch'], ['Nogi', 'nogi'], ['Rozgrzewka', 'rozgrzewka'], ['Rozciąganie', 'rozciąganie']];
    return '<h1 class="tytul">Ćwiczenia</h1><p class="cichy" style="margin-top:8px">Dotknij ćwiczenia, żeby zobaczyć ruch i opis.</p>' + g.map(function (x) {
      return '<h2>' + x[0] + '</h2><ul class="lista">' + Object.keys(CW).filter(function (id) { return CW[id].p[0] === x[1]; }).map(function (id) { return pozycja(id, CW[id].c); }).join('') + '</ul>'; }).join('');
  }
  let mies = 0;
  function ekranPostepow() {
    const h7 = dz(plusDni(new Date(), -6)), min7 = stan.historia.filter(function (h) { return h.data >= h7 && h.data <= dz(); }).reduce(function (a, h) { return a + h.min; }, 0);
    const t = new Date(), pierw = new Date(t.getFullYear(), t.getMonth() + mies, 1, 12), ile = new Date(pierw.getFullYear(), pierw.getMonth() + 1, 0).getDate();
    const pelne = dniZrobione(), jakies = new Set(stan.historia.map(function (h) { return h.data; }));
    let k = KOLEJNOSC.map(function (i) { return '<span class="dt">' + D.PLAN[i].s + '</span>'; }).join('');
    for (let i = (pierw.getDay() + 6) % 7; i > 0; i--) k += '<span></span>';
    for (let i = 1; i <= ile; i++) { const x = dz(new Date(pierw.getFullYear(), pierw.getMonth(), i, 12)); k += '<span class="' + (pelne.has(x) ? 'jest ' : jakies.has(x) ? 'czesc ' : '') + (x === dz() ? 'teraz' : '') + '">' + i + '</span>'; }
    const s = seria();
    return '<h1 class="tytul">Postępy</h1><div class="liczby"><div><b>' + s + '</b>' + (s === 1 ? 'dzień' : 'dni') + ' z rzędu</div><div><b>' + stan.historia.length + '</b>' + odmiana(stan.historia.length, 'trening', 'treningi', 'treningów').replace(/^\d+ /, '') + '</div><div><b>' + min7 + '</b>min w 7 dni</div></div>' +
      '<div class="miesiac"><button data-a="mies" data-o="-1" aria-label="Poprzedni miesiąc">‹</button><h2>' + MIES[pierw.getMonth()] + ' ' + pierw.getFullYear() + '</h2><button data-a="mies" data-o="1" aria-label="Następny miesiąc"' + (mies >= 0 ? ' disabled' : '') + '>›</button></div><div class="kal">' + k + '</div>' +
      '<p class="cichy maly" style="margin-top:10px">Do dni z rzędu liczy się trening zrobiony co najmniej w połowie.</p><h2>Historia</h2>' +
      (stan.historia.length ? '<ul class="lista">' + stan.historia.slice(0, 60).map(function (h) {
        const d = zDz(h.data), w = Object.values(h.wagi), zak = w.length ? (Math.min.apply(null, w) === Math.max.apply(null, w) ? w[0] : Math.min.apply(null, w) + '–' + Math.max.apply(null, w)) + ' kg' : 'bez kotła';
        return '<li class="wpis"><span><b>' + D.PLAN[h.dzien].n + '</b><br><span class="cichy maly">' + d.getDate() + ' ' + DOPEL[d.getMonth()] + ' ' + d.getFullYear() + ' · ' + h.min + ' min · ' + zak + '<br>' + D.POZIOMY[h.poziom].n + ' · serie ' + h.zrobione + ' z ' + h.wszystkie + '</span></span><button data-a="usun" data-id="' + h.id + '" aria-label="Usuń wpis">×</button></li>'; }).join('') + '</ul>'
        : '<p class="cichy">Tu pojawi się Twój pierwszy trening.</p>') +
      '<h2>Kopia postępów</h2><p class="cichy maly" style="margin-bottom:10px">Postępy są tylko w tym telefonie. Czyszczenie danych przeglądarki je usunie, dlatego co jakiś czas zapisz kopię.</p><div class="stos"><button class="guzik" data-a="eksport">Zapisz kopię do pliku</button><button class="guzik kontur" data-a="import">Wczytaj kopię z pliku</button></div><input type="file" id="plik" accept=".json,application/json" hidden>';
  }
  function przelacznik(k, n) { return '<button class="wiersz" role="switch" aria-checked="' + stan.ust[k] + '" data-a="przel" data-id="' + k + '"><span>' + n + '</span><span class="przel"></span></button>'; }
  let filmy = null; // ile filmów jest już zapisanych w telefonie
  function opisFilmow() {
    return !filmy ? 'Filmy zapisują się w telefonie po pierwszym otwarciu strony.' : filmy.filmy === filmy.wszystkie ? 'Wszystkie filmy są zapisane w telefonie.' : 'Zapisane w telefonie: ' + filmy.filmy + ' z ' + filmy.wszystkie + '.';
  }
  function ekranOpcji() {
    return '<h1 class="tytul">Opcje</h1><h2>Poziom</h2>' + wyborPoziomu() +
      '<p class="cichy maly" style="margin-top:8px">Łatwy ma dłuższe przerwy i prostsze wersje ćwiczeń. Mocny ma cztery rundy zamiast trzech.</p><h2>Twój kocioł</h2>' + wagaHtml('kg', stan.ust.kg) +
      '<h2>Sygnały</h2>' + przelacznik('dzwiek', 'Dźwięk') + przelacznik('wibracje', 'Wibracje') + '<button class="guzik kontur" data-a="proba">Sprawdź dźwięk</button>' +
      '<p class="cichy maly" style="margin-top:12px">Podczas treningu ekran nie gaśnie, jeśli przeglądarka na to pozwala.</p>' +
      '<h2>Filmy bez internetu</h2><p class="cichy maly" id="filmy-stan">' + opisFilmow() + '</p>' +
      '<h2>O aplikacji</h2><p class="cichy maly">Trener na filmach jest postacią 3D zrobioną na komputerze. Model butów: punkduck, MakeHuman Community, licencja <a href="https://creativecommons.org/licenses/by/3.0/deed.pl" target="_blank" rel="noopener">CC BY 3.0</a>, zmieniony. Ciało i skóra: zasoby MakeHuman Community (CC0). Filmy zrobione w programie Blender.</p>';
  }
  function ekranPowitania() {
    return '<div class="foto powitanie"' + tlo('caly') + '><div><h1>Trening z kotłem</h1><p>Codziennie 15–25 minut. Trener pokazuje każdy ruch, a telefon pilnuje czasu.</p><button class="guzik glowny" data-a="witaj">Zaczynamy</button></div></div>';
  }
  function ekranKonca() {
    const w = stan.historia.find(function (h) { return h.id === ostatni; });
    if (!w) { location.hash = '#dzis'; return ''; }
    return '<div class="foto"' + tlo('kadr') + '><div><p class="nad">' + D.PLAN[w.dzien].n + '</p><h1>' + (w.zrobione === w.wszystkie ? 'Trening zrobiony' : 'Trening zapisany') + '</h1></div></div><div class="liczby"><div><b>' + w.min + '</b>min</div><div><b>' + w.zrobione + '/' + w.wszystkie + '</b>serii</div><div><b>' + seria() + '</b>' + (seria() === 1 ? 'dzień' : 'dni') + ' z rzędu</div></div>' +
      '<p style="margin:18px 0">Napij się wody i odpocznij. Jutro: ' + D.PLAN[(new Date().getDay() + 1) % 7].n.toLowerCase() + '.</p><div class="stos"><a class="guzik glowny" href="#dzis">Gotowe</a><a class="guzik kontur" href="#postepy">Zobacz postępy</a></div>';
  }

  /* ---------- trening ---------- */
  /* T = {dzien, poziom, kg, wagi, lista, i, koniecO, zostalo, pauza, czasy[], data}
     Czas liczy się z zegara: koniecO to chwila końca odcinka. */
  let T = null, ostatni = null, tykacz = 0, ostatniTik = 0, ostatniZapis = 0, sek = null;
  const DLUGO = 5 * 60 * 1000;

  function trwajacy() {
    if (T) return T;
    try {
      const x = JSON.parse(localStorage.getItem(KLUCZ_TRWA));
      if (!x || x.data !== dz() || !D.PLAN[x.dzien] || !Object.hasOwn(D.POZIOMY, x.poziom) || !Array.isArray(x.czasy) || !WAGI.includes(x.kg)) return null;
      const l = D.ulozTrening(x.dzien, x.poziom);
      if (!Number.isInteger(x.i) || !l[x.i] || !(x.zostalo > 0) || x.zostalo > l[x.i].s * 1000) return null;
      return { dzien: x.dzien, poziom: x.poziom, kg: x.kg, wagi: x.wagi || {}, lista: l, i: x.i, zostalo: x.zostalo, pauza: true, czasy: l.map(function (o, n) { return Math.min(o.s, Math.max(0, Number(x.czasy[n]) || 0)); }), data: x.data };
    } catch (e) { return null; }
  }
  function zapamietaj() {
    if (!T) return; ostatniZapis = Date.now();
    try { localStorage.setItem(KLUCZ_TRWA, JSON.stringify({ dzien: T.dzien, poziom: T.poziom, kg: T.kg, wagi: T.wagi, i: T.i, zostalo: T.pauza ? T.zostalo : Math.max(1, T.koniecO - Date.now()), czasy: T.czasy, data: T.data })); } catch (e) { /* zapis wyłączony */ }
  }
  function zapomnij() { try { localStorage.removeItem(KLUCZ_TRWA); } catch (e) { /* zapis wyłączony */ } }

  function start(d) {
    const l = D.ulozTrening(d, stan.ust.poziom), w = {};
    l.forEach(function (o) { if (o.typ === 'praca' && CW[o.id].kociol) w[o.id] = wagaDla(o.id); });
    T = { dzien: d, poziom: stan.ust.poziom, kg: stan.ust.kg, wagi: w, lista: l, i: 0, zostalo: l[0].s * 1000, pauza: true, czasy: l.map(function () { return 0; }), data: dz() };
    location.hash = '#trening'; pokaz(); graj();
  }
  function graj() {
    if (!T || !T.pauza) return;
    odblokujDzwiek(); T.pauza = false; T.koniecO = Date.now() + T.zostalo; ostatniTik = Date.now(); sek = null;
    clearInterval(tykacz); tykacz = setInterval(tik, 200); nieGas(); zapamietaj(); odswiez(true);
  }
  function pauza() {
    if (!T || T.pauza) return;
    tik(); if (!T || T.pauza) return;
    T.zostalo = Math.max(1, T.koniecO - Date.now()); T.pauza = true; clearInterval(tykacz); mozeszGasic(); zapamietaj(); odswiez(true);
  }
  function licz(zost) { T.czasy[T.i] = Math.min(T.lista[T.i].s, Math.max(T.czasy[T.i], T.lista[T.i].s - Math.max(0, zost) / 1000)); }
  function tik() {
    if (!T || T.pauza) return;
    const t = Date.now(), luka = t - ostatniTik;
    if (luka > DLUGO || luka < -2000) { // długa nieobecność albo cofnięty zegar: czekaj w miejscu, gdzie był trening
      T.zostalo = Math.min(T.lista[T.i].s * 1000, Math.max(1, T.koniecO - ostatniTik)); T.pauza = true; clearInterval(tykacz); mozeszGasic(); zapamietaj(); odswiez(true);
      dymek('Trening czekał na Ciebie. Naciśnij Dalej.'); return;
    }
    ostatniTik = t; let zmiana = false;
    while (t >= T.koniecO) {
      licz(0);
      if (T.i === T.lista.length - 1) { sygnal('koniec'); zakoncz(true); return; }
      T.i++; T.koniecO += T.lista[T.i].s * 1000; zmiana = true;
    }
    const z = T.koniecO - t; licz(z);
    const s = Math.ceil(z / 1000);
    if (zmiana) sygnal(T.lista[T.i].typ === 'praca' ? 'praca' : 'inne');
    else if (s !== sek && s <= 3 && sek !== null) sygnal('tik');
    sek = s;
    if (zmiana || t - ostatniZapis > 3000) zapamietaj();
    odswiez(zmiana);
  }
  function skocz(o) {
    if (!T) return; tik(); if (!T) return;
    if (T.i + o >= T.lista.length) { zakoncz(true); return; }
    T.i = Math.max(0, T.i + o); T.zostalo = T.lista[T.i].s * 1000; sek = null;
    if (!T.pauza) T.koniecO = Date.now() + T.zostalo;
    zapamietaj(); odswiez(true);
  }
  /* Prawa i lewa ręka to razem jedna seria. */
  function serie() {
    const g = {};
    T.lista.forEach(function (o, i) { if (o.typ === 'praca') { const k = o.id + o.runda; g[k] = g[k] !== false && T.czasy[i] >= o.s * 0.7; } });
    const w = Object.values(g); return { a: w.filter(Boolean).length, b: w.length };
  }
  function zakoncz(zapis) {
    const s = serie(); clearInterval(tykacz); mozeszGasic(); zapomnij(); if (okno.open) okno.close();
    if (zapis && s.a) {
      const w = {}; T.lista.forEach(function (o, i) { if (o.typ === 'praca' && T.wagi[o.id] && T.czasy[i] >= o.s * 0.7) w[o.id] = T.wagi[o.id]; });
      ostatni = 't' + Date.now().toString(36);
      stan.historia.unshift({ id: ostatni, data: T.data, dzien: T.dzien, poziom: T.poziom, kg: T.kg, wagi: w, min: Math.max(1, Math.round(T.czasy.reduce(function (x, y) { return x + y; }, 0) / 60)), zrobione: s.a, wszystkie: s.b });
      T = null; zapisz(); location.replace('#koniec');
    } else { T = null; location.replace('#dzis'); if (zapis) dymek('Żadna seria nie była zrobiona, więc nic nie zapisano.'); }
  }
  function pytanieKoniec() {
    pauza(); if (!T) return; const s = serie();
    otworz('<h2>Zakończyć trening?</h2><p class="cichy">Zrobione serie: ' + s.a + ' z ' + s.b + '.</p><div class="stos" style="margin-top:16px"><button class="guzik glowny" data-a="wroc">Wróć do treningu</button>' +
      (s.a ? '<button class="guzik" data-a="koncz" data-o="1">Zapisz i zakończ</button>' : '') + '<button class="guzik kontur" data-a="koncz" data-o="0">Zakończ bez zapisu</button></div>');
  }
  function ekranTreningu() {
    return '<div class="trening"><div class="tgora"><button data-a="stop" aria-label="Zakończ trening">×</button><div class="tpasek"><i></i></div><span class="tzost"></span></div>' +
      '<p class="tfaza"></p><h1 class="tnazwa"></h1><div class="tscena"><div class="film"></div><div class="zdj"' + tlo('caly') + '></div></div>' +
      '<div class="twsk"><img class="mini" src="' + foto('mini') + '" alt=""><span class="tcue"></span><button data-a="cwtr">Opis</button></div>' +
      '<div class="tczas" role="timer"></div><p class="tnast"></p><div class="tprzyc"><button data-a="cofnij">Cofnij</button><button class="pauza" data-a="pauza"></button><button data-a="pomin">Pomiń</button></div></div>';
  }
  function odswiez(calosc) {
    if (!T || !$('.trening')) return;
    const o = T.lista[T.i], z = T.pauza ? T.zostalo : T.koniecO - Date.now(), s = Math.ceil(z / 1000), c = CW[o.id];
    const reszta = T.lista.slice(T.i + 1).reduce(function (a, x) { return a + x.s; }, 0) + z / 1000, cale = D.czas(T.lista);
    const tz = s >= 60 ? mmss(s) : String(Math.max(0, s));
    if ($('.tczas').textContent !== tz) $('.tczas').textContent = tz;
    $('.tzost').textContent = mmss(reszta); $('.tpasek i').style.transform = 'scaleX(' + Math.min(1, 1 - reszta / cale) + ')';
    if (!calosc) return;
    const praca = o.typ === 'praca', kg = T.wagi[o.id] ? ', ' + T.wagi[o.id] + ' kg' : '', reka = o.strona ? (o.strona === 'prawa' ? 'prawa ręka' : 'lewa ręka') : '';
    let faza = { start: 'Przygotuj się', rozgrzewka: 'Rozgrzewka', koniec: 'Rozciąganie', zmiana: 'Zmień rękę' }[o.typ] || o.opis || '';
    if (praca) faza = 'Runda ' + o.runda + ' z ' + o.rundy + (reka ? ', ' + reka : '') + kg;
    if (o.typ === 'przerwa') { const n = T.lista[T.i + 1]; faza = o.opis + '. Za chwilę' + (n.strona ? ' prawa ręka' : '') + kg + ':'; }
    if (o.typ === 'start') faza = 'Przygotuj się. Zaczynamy od:';
    $('.tfaza').textContent = faza.replace('chwilę, ', 'chwilę '); $('.tnazwa').textContent = c.n; $('.tcue').textContent = c.c;
    document.body.classList.toggle('praca', praca); document.body.classList.toggle('przerwa', !praca);
    $('.tscena .zdj').hidden = o.typ !== 'start';
    const n = T.lista[T.i + 1], strona = o.strona || (n && n.id === o.id ? n.strona : null);
    F.ozyw($('.tscena .film'), o.id, strona, T.pauza);
    const dalej = T.lista.slice(T.i + 1).find(function (x) { return x.id !== o.id; });
    $('.tnast').textContent = T.pauza ? 'Pauza. Czas stoi.' : dalej ? 'Potem: ' + CW[dalej.id].n : 'To ostatnie ćwiczenie';
    $('.pauza').textContent = T.pauza ? 'Dalej' : 'Pauza'; $('[data-a=cofnij]').disabled = T.i === 0;
  }

  /* ---------- okna ---------- */
  function otworz(h) { okno.innerHTML = h; if (!okno.open) okno.showModal(); okno.scrollTop = 0; }
  function oknoCwiczenia(id) {
    const c = CW[id], trening = !!(T && $('.trening'));
    otworz('<h2>' + c.n + '</h2><p class="cichy">' + c.p.join(', ') + '</p><div class="film duzy"></div>' + F.para(id) +
      '<h3>Jak to zrobić</h3><ol>' + c.t.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><h3>Typowe błędy</h3><ul>' + c.b.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><h3>Za trudno?</h3><p>' + c.l + '</p>' +
      (c.kociol ? '<h3>Waga w tym ćwiczeniu</h3>' + wagaHtml('kgcw', trening && T.wagi[id] || wagaDla(id)).replace('class="waga"', 'class="waga" data-id="' + id + '"') : '') +
      '<div class="dol"><button class="guzik glowny" data-a="zamknij">' + (trening ? 'Wróć do treningu' : 'Zamknij') + '</button></div>');
    F.ozyw($('.duzy', okno), id, null, false);
  }

  /* ---------- kopia ---------- */
  function eksport() {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(Object.assign({ aplikacja: 'trening-z-kotlem' }, stan), null, 1)], { type: 'application/json' }));
    a.href = u; a.download = 'trening-z-kotlem-' + dz() + '.json'; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    dymek('Kopia zapisana w pobranych plikach.');
  }
  let kopia = null;
  async function wczytajPlik(f) {
    kopia = null;
    try { if (f.size < 5e6) { const x = JSON.parse(await f.text()); if (x.aplikacja === 'trening-z-kotlem') kopia = oczysc(x); } } catch (e) { /* zły plik */ }
    if (!kopia) { dymek('To nie jest kopia z tej aplikacji.'); return; }
    otworz('<h2>Wczytać kopię?</h2><p>Treningi w pliku: ' + kopia.historia.length + '. Dołączą do tych, które już tu są. Ustawienia zostaną wzięte z pliku.</p><div class="stos" style="margin-top:16px"><button class="guzik glowny" data-a="importuj">Wczytaj</button><button class="guzik kontur" data-a="zamknij">Anuluj</button></div>');
  }

  /* ---------- przejścia ---------- */
  /* Nowa wersja aplikacji wchodzi sama, ale nigdy w trakcie treningu, na podsumowaniu ani przy otwartym oknie. */
  let nowaWersja = false;
  function mozeOdswiez() {
    if (!nowaWersja || T || okno.open || location.hash === '#trening' || location.hash === '#koniec') return false;
    nowaWersja = false; location.reload(); return true;
  }
  function pokaz() {
    let h = location.hash.slice(1) || 'dzis'; const d = /^dzien-([0-6])$/.exec(h);
    if (!stan.ust.trener) h = 'powitanie';
    if (h === 'trening' && !T) { T = trwajacy(); if (!T) { location.replace('#dzis'); return; } }
    if (h !== 'trening' && T) { pauza(); if (T) { zapamietaj(); T = null; } }
    const tr = h === 'trening';
    document.body.className = tr || h === 'powitanie' || h === 'koniec' ? 'pelny' : ''; ekran.className = tr ? 'tr' : '';
    ekran.innerHTML = tr ? ekranTreningu() : h === 'powitanie' ? ekranPowitania() : h === 'koniec' ? ekranKonca() : d ? ekranDnia(Number(d[1])) : h === 'tydzien' ? ekranTygodnia() : h === 'cwiczenia' ? ekranCwiczen() : h === 'postepy' ? ekranPostepow() : h === 'ustawienia' ? ekranOpcji() : ekranDnia(new Date().getDay());
    document.querySelectorAll('#menu a').forEach(function (a) { if (a.hash === '#' + (d ? 'tydzien' : h)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (tr) odswiez(true);
  }
  function odNowa() { const y = ekran.scrollTop; pokaz(); ekran.scrollTop = y; }
  window.addEventListener('hashchange', function () { if (okno.open) okno.close(); mies = 0; pokaz(); ekran.scrollTop = 0; mozeOdswiez(); });

  const AKCJE = {
    witaj: function () { stan.ust.trener = 'trener'; zapisz(); pokaz(); ekran.scrollTop = 0; },
    poziom: function (b) { stan.ust.poziom = b.dataset.id; zapisz(); odNowa(); },
    kg: function (b) { stan.ust.kg = zmienWage(stan.ust.kg, Number(b.dataset.o)); zapisz(); odNowa(); },
    kgcw: function (b) {
      const w = b.closest('.waga'), id = w.dataset.id, kg = zmienWage(T && T.wagi[id] || wagaDla(id), Number(b.dataset.o));
      stan.ust.wagi[id] = kg; if (T && T.wagi[id]) { T.wagi[id] = kg; zapamietaj(); odswiez(true); }
      zapisz(); $('b', w).textContent = kg + ' kg'; if (!T) odNowa();
    },
    przel: function (b) { stan.ust[b.dataset.id] = !stan.ust[b.dataset.id]; zapisz(); odNowa(); },
    proba: function () { odblokujDzwiek(); setTimeout(function () { sygnal('praca'); }, 120); if (!stan.ust.dzwiek) dymek('Dźwięk jest wyłączony.'); },
    cw: function (b) { oknoCwiczenia(b.dataset.id); },
    cwtr: function () { const szedl = !T.pauza; pauza(); if (T) { oknoCwiczenia(T.lista[T.i].id); if (szedl) $('.dol button', okno).dataset.a = 'wroc'; } },
    start: function (b) { start(Number(b.dataset.id)); },
    wznow: function () { T = trwajacy(); if (T) { location.hash = '#trening'; pokaz(); graj(); } else odNowa(); },
    pauza: function () { if (T.pauza) graj(); else pauza(); },
    cofnij: function () { odblokujDzwiek(); skocz(-1); }, pomin: function () { odblokujDzwiek(); skocz(1); },
    stop: pytanieKoniec, wroc: function () { okno.close(); graj(); },
    koncz: function (b) { zakoncz(b.dataset.o === '1'); },
    zamknij: function () { okno.close(); },
    mies: function (b) { mies = Math.min(0, mies + Number(b.dataset.o)); odNowa(); },
    eksport: eksport, import: function () { $('#plik').click(); },
    importuj: function () {
      const sum = oczysc({ ust: kopia.ust, historia: stan.historia.concat(kopia.historia) }); sum.ust.trener = 'trener';
      stan = sum; okno.close(); if (zapisz()) dymek('Kopia wczytana.'); odNowa();
    },
    usun: function (b) { otworz('<h2>Usunąć ten trening?</h2><p class="cichy">Zniknie z historii na stałe.</p><div class="stos" style="margin-top:16px"><button class="guzik" data-a="usuntak" data-id="' + b.dataset.id + '">Usuń</button><button class="guzik kontur" data-a="zamknij">Anuluj</button></div>'); },
    usuntak: function (b) { stan.historia = stan.historia.filter(function (h) { return h.id !== b.dataset.id; }); zapisz(); okno.close(); odNowa(); }
  };
  document.addEventListener('click', function (e) { const b = e.target.closest('[data-a]'); if (b && AKCJE[b.dataset.a]) AKCJE[b.dataset.a](b); });
  document.addEventListener('change', function (e) { if (e.target.id === 'plik' && e.target.files[0]) { wczytajPlik(e.target.files[0]); e.target.value = ''; } });
  let dzienOkna = dz();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { zapamietaj(); return; }
    if (T) { tik(); nieGas(); if (audio && !T.pauza) odblokujDzwiek(); } else if (dzienOkna !== dz() && !okno.open) pokaz();
    dzienOkna = dz();
  });
  window.addEventListener('pagehide', zapamietaj);

  $('#rok').textContent = new Date().getFullYear();
  if (location.hash === '#koniec') history.replaceState(null, '', '#dzis');
  if (stan.ust.trener && zapisDziala) zapisz(); // utrwala zapis przełożony ze starej wersji
  pokaz();
  if (!zapisDziala) dymek('Przeglądarka blokuje pamięć. Postępy się nie zapiszą.');
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const sw = navigator.serviceWorker, byla = !!sw.controller; // przy pierwszej instalacji nie ma czego odświeżać
    sw.addEventListener('controllerchange', function () { if (byla) { nowaWersja = true; mozeOdswiez(); } });
    sw.addEventListener('message', function (e) { if (e.data && e.data.wszystkie) { filmy = e.data; const p = $('#filmy-stan'); if (p) p.textContent = opisFilmow(); } });
    const dociagnij = function () { sw.ready.then(function (r) { if (r.active) r.active.postMessage('filmy'); }); };
    dociagnij(); window.addEventListener('online', dociagnij); sw.addEventListener('controllerchange', dociagnij);
    sw.register('sw.js').then(function (r) {
      document.addEventListener('visibilitychange', function () { if (!document.hidden) r.update().catch(function () {}); });
    }).catch(function () {});
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
})();
