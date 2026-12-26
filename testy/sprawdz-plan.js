// node testy/sprawdz-plan.js — czasy treningów, regeneracja, kompletność opisów i filmów
require('../js/dane.js'); require('../js/filmy.js'); const fs = require('fs'), W = require('./wersja.js');
const D = globalThis.DANE; let zle = 0;
const blad = t => { zle++; console.log('BŁĄD: ' + t); };
console.log('| Dzień | Trening | Łatwy | Średni | Mocny |\n|---|---|---|---|---|');
for (const i of [1, 2, 3, 4, 5, 6, 0]) {
  const w = Object.keys(D.POZIOMY).map(l => {
    const s = D.czas(D.ulozTrening(i, l));
    if (s < 900 || s > 1500) blad(`${D.PLAN[i].d} ${l}: ${s} s`);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  console.log(`| ${D.PLAN[i].d} | ${D.PLAN[i].n} | ${w.join(' | ')} |`);
  const n = D.PLAN[(i + 1) % 7];
  for (const l in D.POZIOMY) {
    const partie = d => new Set(D.PLAN[d].lekki ? [] : D.bloki(d, l).flat().flatMap(x => D.CW[x].p));
    const a = partie(i), b = partie((i + 1) % 7);
    for (const p of a) if (b.has(p)) blad(`${p} dzień po dniu: ${D.PLAN[i].d} → ${n.d}`);
    for (const p of D.PLAN[i].partie) if (!a.has(p)) blad(`${D.PLAN[i].d}: brak ćwiczeń na ${p}`);
  }
}
for (const id in D.CW) {
  const c = D.CW[id];
  if (!(c.n && c.c && c.l && c.t.length >= 2 && c.b.length >= 2)) blad('niepełny opis: ' + id);
}
const te = (a, b) => [...a].sort().join() === [...b].sort().join();
if (!te(W.ruchy(), Object.keys(D.CW))) blad('lista filmów w sw.js różni się od listy ćwiczeń');
if (!te(W.bezDrugiej(), globalThis.FILMY.BEZ_RUCHU)) blad('sw.js i filmy.js różnią się listą bez drugiej pozycji');
let bajty = 0;
for (const p of W.pliki()) {
  if (!fs.existsSync(__dirname + '/../' + p)) { blad('brak pliku: ' + p); continue; }
  const b = fs.readFileSync(__dirname + '/../' + p); bajty += b.length;
  if (p.endsWith('.mp4') && (b.includes('soun') || b.indexOf('moov') > b.indexOf('mdat'))) blad(p + ': ma dźwięk albo nie startuje od razu');
}
for (const p of fs.readdirSync(__dirname + '/../filmy')) if (!W.pliki().includes('filmy/' + p)) blad('zbędny plik: ' + p);
if (bajty > 15e6) blad('filmy ważą za dużo');
console.log(`filmy i plakaty: ${(bajty / 1e6).toFixed(1)} MB`);
if (!W.aktualna()) blad('sw.js ma starą wersję, uruchom: node testy/wersja.js');
console.log(zle ? `Błędów: ${zle}` : `OK: ${Object.keys(D.CW).length} ćwiczeń, wszystkie dni 15–25 minut`); process.exit(zle ? 1 : 0);
