// node testy/sprawdz-plan.js — czasy treningów, regeneracja, kompletność opisów i rysunków
require('../js/dane.js'); require('../js/rysunki.js');
const D = globalThis.DANE, R = globalThis.RYSUNKI; let zle = 0;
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
  if (!R.RUCH[id]) { blad('brak rysunku: ' + id); continue; }
  if (!!c.kociol !== !!R.RUCH[id].kb) blad('kocioł w opisie i na rysunku się różni: ' + id);
  for (let t = 0; t < 9000; t += 50) {
    const u = R.uklad(id, R.pozaW(id, t));
    if (u.blad > 2) { blad(`rysunek ${id}, ${t} ms: kończyna za krótka o ${u.blad.toFixed(1)}`); break; }
    if (id.startsWith('marsz') && Math.max(u.nN.e[1], u.nF.e[1]) < 172) { blad(`${id}, ${t} ms: obie stopy w powietrzu`); break; }
    const nisko = Math.max(u.nN.s[1], u.nF.s[1], u.nN.e[1], u.nF.e[1], u.rN.s[1], u.rN.e[1], u.rF.e[1]);
    if (nisko > 181 || Number.isNaN(nisko)) { blad(`rysunek ${id}, ${t} ms: pod podłogą ${nisko.toFixed(1)}`); break; }
  }
}
if (!require('./wersja.js').aktualna()) blad('sw.js ma starą wersję, uruchom: node testy/wersja.js');
console.log(zle ? `Błędów: ${zle}` : `OK: ${Object.keys(D.CW).length} ćwiczeń, wszystkie dni 15–25 minut`); process.exit(zle ? 1 : 0);
