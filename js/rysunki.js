/* Własne rysunki: postać z odcinków o stałej długości, ruch liczony między pozami.
   Kąty kończyn: 0 = w dół, 90 = w przód (w prawo), 180 = w górę.
   Klucze pozy: h biodra, t pochylenie tułowia, hd głowa, c wygięcie pleców,
   ręce: h? punkt dłoni (z e? = punkt łokcia, skrót w głąb), p? [kąt, zasięg], u? [ramię, przedramię]
   nogi: a? punkt kostki, v? [udo, łydka]; f? kąt stopy, s? skrót uda (widok z przodu)
   k obrót kotła, z -1 = ręce i kocioł za głową. N = bliższa strona, F = dalsza. */
(function (root) {
  'use strict';
  const TUL = 50, UDO = 38, LYD = 38, RAM = 27, PRZ = 25, R = Math.PI / 180;
  const stoi = { h: [110, 99.3], aN: [112, 175], aF: [107, 175] };
  const przod = { h: [120, 99.6], aN: [134, 175], aF: [106, 175] };
  const lezy = { t: -90, h: [125, 172], aN: [166, 175], aF: [162, 175] };
  const dol = { h: [90, 143], aN: [110, 175], aF: [106, 175] };
  const klek = { h: [112, 140], aN: [60, 177], fN: 180, aF: [152, 175] };
  const m = Object.assign;
  const P = function () { return m.apply(null, [{}].concat([].slice.call(arguments))); };
  const obie = function (k, w) { const o = {}; o[k + 'N'] = w; o[k + 'F'] = w; return o; };

  /* w: widok S bok / F przód; kb: N jedna ręka / B obie; k: [poza, ms dojścia, ms postoju]; kl: poza do miniatury */
  const RUCH = {
    marsz: { w: 'S', kl: 0, k: [
      [P(stoi, { aN: [146, 140], uN: [-25, 40], uF: [35, 130] }), 330, 60],
      [P(stoi, { uN: [5, 85], uF: [5, 85] }), 330, 0],
      [P(stoi, { aF: [146, 140], uF: [-25, 40], uN: [35, 130] }), 330, 60],
      [P(stoi, { uN: [5, 85], uF: [5, 85] }), 330, 0]] },
    ramiona: { w: 'S', kl: 1, lin: 1, k: [
      [P(stoi, obie('p', [0, 51.7])), 0, 0], [P(stoi, obie('p', [135, 51.7])), 900, 0], [P(stoi, obie('p', [360, 51.7])), 1500, 0]] },
    sklon: { w: 'S', kl: 1, k: [
      [P(stoi, obie('h', [113, 92])), 1000, 300],
      [P(stoi, { h: [88, 109], t: 65 }, obie('h', [101, 104])), 1300, 300]] },
    przysiad0: { w: 'S', kl: 1, k: [
      [P(stoi, obie('u', [4, 10])), 1000, 300], [P(dol, { t: 28, hd: -14 }, obie('u', [88, 90])), 1300, 300]] },
    kot: { w: 'S', kl: 0, k: [
      [{ h: [82, 137], t: 80, c: -15, hd: 55, aN: [47, 177], aF: [47, 177], fN: 180, fF: 180, hN: [133, 178], hF: [128, 178] }, 1600, 400],
      [{ h: [82, 137], t: 80, c: 7, hd: -18, aN: [47, 177], aF: [47, 177], fN: 180, fF: 180, hN: [133, 178], hF: [128, 178] }, 1600, 400]] },

    wyciskanie: { w: 'F', kb: 'N', kl: 1, k: [
      [P(przod, { hN: [147, 54], uF: [-14, -4], k: -60 }), 1300, 350],
      [P(przod, { hN: [138, 0.5], uF: [-14, -4], k: -60 }), 900, 450]] },
    wycisknogi: { w: 'S', kb: 'N', kl: 2, k: [
      [P(stoi, { hN: [122, 51], hF: [116, 101], k: -60 }), 1100, 300],
      [P(stoi, { h: [109, 111], hN: [121, 61], hF: [115, 111], k: -60 }), 420, 40],
      [P(stoi, { hN: [112, 0], hF: [116, 101], k: 55 }), 520, 500]] },
    wyciskklek: { w: 'S', kb: 'N', kl: 1, k: [
      [P(klek, { hN: [124, 90], hF: [130, 135], k: -60 }), 1300, 350],
      [P(klek, { hN: [114, 39], hF: [130, 135], k: 55 }), 900, 450]] },
    halo: { w: 'F', kb: 'B', kl: 1, lin: 1, k: [
      [P(przod, { hN: [127, 72], hF: [113, 72], eN: [144, 86], eF: [96, 86], k: 180, z: 1 }), 700, 200],
      [P(przod, { hN: [153, 44], hF: [143, 47], eN: [159, 68], eF: [126, 68], k: 180, z: 1 }), 700, 0],
      [P(przod, { hN: [127, 30], hF: [113, 30], eN: [150, 34], eF: [90, 34], k: 180, z: -1 }), 700, 0],
      [P(przod, { hN: [97, 47], hF: [87, 44], eN: [114, 68], eF: [81, 68], k: 180, z: 1 }), 700, 0]] },

    pompki: { w: 'S', kl: 0, k: [
      [P({ h: [118, 144], t: 71.5, aN: [46, 168], aF: [46, 168], fN: 80, fF: 80 }, obie('h', [165, 179.5])), 900, 250],
      [P({ h: [121.8, 165], t: 88, aN: [46, 168], aF: [46, 168], fN: 80, fF: 80 }, obie('h', [165, 179.5])), 1300, 200]] },
    pompkikolana: { w: 'S', kl: 0, k: [
      [P({ h: [102.7, 155.6], t: 59.3, aN: [38, 157], aF: [38, 157], fN: 200, fF: 200 }, obie('h', [146, 178])), 900, 250],
      [P({ h: [107.6, 168], t: 84, aN: [38, 157], aF: [38, 157], fN: 200, fF: 200 }, obie('h', [146, 178])), 1300, 200]] },
    podloga: { w: 'S', kb: 'N', kl: 1, k: [
      [P(lezy, { hN: [99, 149], uF: [87, 90], k: 60 }), 1300, 300],
      [P(lezy, { hN: [79, 121], uF: [87, 90], k: 60 }), 900, 400]] },
    przenoszenie: { w: 'S', kb: 'B', kl: 1, k: [
      [P(lezy, obie('p', [180, 48]), { k: -180 }), 1300, 300],
      [P(lezy, obie('p', [246, 48]), { k: -246 }), 1700, 300]] },

    uginanie: { w: 'S', kb: 'B', kl: 1, k: [
      [P(stoi, obie('u', [2, 10]), { k: -10 }), 1700, 250], [P(stoi, obie('u', [0, 138]), { k: -138 }), 900, 350]] },
    uginanie1: { w: 'S', kb: 'N', kl: 1, k: [
      [P(stoi, { uN: [2, 10], uF: [-4, 4], k: 0 }), 1700, 250], [P(stoi, { uN: [0, 135], uF: [-4, 4], k: -25 }), 900, 350]] },
    uginanieprzysiad: { w: 'S', kb: 'B', kl: 0, k: [
      [P(dol, { t: 20, hd: -10 }, obie('u', [38, 68]), { k: -68 }), 1500, 250],
      [P(dol, { t: 20, hd: -10 }, obie('u', [38, 160]), { k: -160 }), 900, 350]] },
    wioslowanie: { w: 'S', kb: 'N', kl: 1, k: [
      [{ h: [90, 114], t: 62, hd: -8, aN: [57, 175], aF: [128, 175], uN: [0, 0], hF: [122, 133], k: 0 }, 1400, 250],
      [{ h: [90, 114], t: 62, hd: -8, aN: [57, 175], aF: [128, 175], uN: [-82, -4], hF: [122, 133], k: 0 }, 800, 350]] },

    deska: { w: 'S', kl: 0, k: [
      [P({ h: [121.3, 157.7], t: 82.3, c: 0, aN: [46, 168], aF: [46, 168], fN: 80, fF: 80 }, obie('u', [0, 90])), 1800, 100],
      [P({ h: [121.3, 157.7], t: 82.3, c: 2, aN: [46, 168], aF: [46, 168], fN: 80, fF: 80 }, obie('u', [0, 90])), 1800, 100]] },
    robak: { w: 'S', kl: 1, k: [
      [P(lezy, { aN: null, aF: null, fN: 0, fF: 0, pN: [180, 51], pF: [180, 51], vN: [180, 90], vF: [180, 90] }), 900, 150],
      [P(lezy, { aN: null, aF: null, fN: -60, fF: 0, pN: [180, 51], pF: [254, 51], vN: [102, 97], vF: [180, 90] }), 1200, 350],
      [P(lezy, { aN: null, aF: null, fN: 0, fF: 0, pN: [180, 51], pF: [180, 51], vN: [180, 90], vF: [180, 90] }), 900, 150],
      [P(lezy, { aN: null, aF: null, fN: 0, fF: -60, pN: [254, 51], pF: [180, 51], vN: [180, 90], vF: [102, 97] }), 1200, 350]] },
    spiecia: { w: 'S', kb: 'B', kl: 1, k: [
      [P(lezy, obie('h', [93, 135]), { k: 0, hd: 6 }), 1300, 250],
      [P(lezy, { t: -62, c: -6, hd: 14 }, obie('h', [113, 124]), { k: 28 }), 900, 450]] },
    nogiwgore: { w: 'S', kl: 1, k: [
      [{ t: -90, h: [112, 172], vN: [178, 168], vF: [178, 168], fN: -90, fF: -90, uN: [87, 90], uF: [87, 90] }, 1100, 250],
      [{ t: -90, h: [112, 172], vN: [116, 108], vF: [116, 108], fN: -60, fF: -60, uN: [87, 90], uF: [87, 90] }, 2000, 250]] },
    marszkociol: { w: 'F', kb: 'N', kl: 0, k: [
      [P(przod, { uN: [12, 8], uF: [-14, -4], k: 0, aN: [132, 148], sN: 0.3, sF: 1 }), 500, 250],
      [P(przod, { uN: [12, 8], uF: [-14, -4], k: 0, sN: 1, sF: 1 }), 500, 80],
      [P(przod, { uN: [12, 8], uF: [-14, -4], k: 0, aF: [108, 148], sN: 1, sF: 0.3 }), 500, 250],
      [P(przod, { uN: [12, 8], uF: [-14, -4], k: 0, sN: 1, sF: 1 }), 500, 80]] },

    przysiad: { w: 'S', kb: 'B', kl: 1, k: [
      [P(stoi, obie('h', [131, 60]), { k: 0 }), 1000, 300],
      [P(dol, { t: 22, hd: -12 }, obie('h', [133, 103]), { k: 0 }), 1500, 350]] },
    ciag: { w: 'S', kb: 'B', kl: 0, k: [
      [P(stoi, { h: [83, 128], t: 63, hd: -10 }, obie('p', [-13, 50.5]), { k: 0 }), 1400, 300],
      [P(stoi, obie('p', [5, 51]), { k: 0 }), 900, 350]] },
    wymach: { w: 'S', kb: 'B', za: 1, kl: 1, k: [
      [P(stoi, { h: [80, 113], t: 66, hd: -10 }, obie('p', [-48, 50]), { k: 48 }), 620, 40],
      [P(stoi, obie('p', [84, 51.7]), { k: -84 }), 620, 60]] },
    wykrok: { w: 'S', kb: 'B', kl: 1, k: [
      [{ h: [130, 99.3], aN: [132, 175], aF: [128, 175], fN: 0, fF: 0, hN: [151, 60], hF: [151, 60], k: 0 }, 900, 200],
      [{ h: [94, 137], t: 4, aN: [132, 175], aF: [44, 170], fN: 0, fF: 65, hN: [119, 98], hF: [119, 98], k: 0 }, 1200, 200],
      [{ h: [130, 99.3], aN: [132, 175], aF: [128, 175], fN: 0, fF: 0, hN: [151, 60], hF: [151, 60], k: 0 }, 900, 200],
      [{ h: [94, 137], t: 4, aN: [44, 170], aF: [130, 175], fN: 65, fF: 0, hN: [119, 98], hF: [119, 98], k: 0 }, 1200, 200]] },
    mostek: { w: 'S', kb: 'B', kl: 1, k: [
      [P({ h: [120, 173], t: -90, aN: [154, 175], aF: [150, 175] }, obie('h', [102, 148]), { k: -72 }), 1300, 250],
      [P({ h: [116.4, 154], t: -112, hd: 22, aN: [154, 175], aF: [150, 175] }, obie('h', [92, 136]), { k: -94 }), 900, 500]] },

    biodro: { w: 'S', kl: 1, k: [
      [P(klek, obie('h', [116, 132])), 1800, 400], [P(klek, { h: [121, 143] }, obie('h', [125, 135])), 1800, 1600]] },
    klatkaroz: { w: 'S', kl: 1, k: [
      [P(stoi, obie('p', [-14, 51])), 1600, 300], [P(stoi, { t: -3 }, obie('p', [-42, 51.7])), 1600, 1500]] },
    dziecko: { w: 'S', kl: 0, k: [
      [P({ h: [70, 147], t: 103, c: -3, hd: 14, aN: [66, 176], aF: [66, 176], fN: 180, fF: 180 }, obie('h', [168, 176])), 2200, 300],
      [P({ h: [70, 147], t: 103, c: -7, hd: 14, aN: [66, 176], aF: [66, 176], fN: 180, fF: 180 }, obie('h', [168, 176])), 2200, 300]] },
    oddech: { w: 'S', kl: 0, k: [
      [P(lezy, { c: 0, eN: [100, 174], hN: [113, 160], uF: [88, 90] }), 3000, 300], [P(lezy, { c: 5, eN: [100, 174], hN: [113, 156], uF: [88, 90] }), 2500, 300]] }
  };

  const DOMYSLNE = { t: 0, hd: 0, c: 0, fN: 0, fF: 0, sN: 1, sF: 1, k: 0, z: 1 };
  Object.keys(RUCH).forEach(function (id) { RUCH[id].k.forEach(function (x) { x[0] = P(DOMYSLNE, x[0]); }); });

  function kier(k, r) { return [Math.sin(k * R) * r, Math.cos(k * R) * r]; }
  function dod(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  /* Zgięcie w łokciu lub kolanie z dwóch stałych długości. blad = o ile cel był za daleko. */
  function zgiecie(a, b, l1, l2, znak) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.001;
    const max = l1 + l2 - 0.01, min = Math.abs(l1 - l2) + 0.01, blad = Math.max(0, d - max);
    dx /= d; dy /= d; d = Math.min(max, Math.max(min, d));
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), w = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * znak;
    return { s: [a[0] + dx * x + dy * w, a[1] + dy * x - dx * w], e: [a[0] + dx * d, a[1] + dy * d], blad: blad };
  }
  function lacz(a, b, u) {
    if (typeof a === 'number') return a + (b - a) * u;
    if (Array.isArray(a)) return a.map(function (x, i) { return lacz(x, b[i], u); });
    return a;
  }
  function pozaW(id, ms) {
    const r = RUCH[id], k = r.k, suma = k.reduce(function (s, x) { return s + x[1] + x[2]; }, 0);
    let t = ms % suma;
    for (let i = 0; i < k.length; i++) { // odcinek i: postój w pozie i, potem dojście do następnej
      const n = k[(i + 1) % k.length];
      if (t < k[i][2]) return k[i][0];
      t -= k[i][2];
      if (t < n[1]) {
        let u = t / n[1]; if (!r.lin) u = u * u * (3 - 2 * u);
        const o = {}, A = k[i][0], B = n[0];
        for (const q in A) o[q] = q === 'z' ? (u < 0.5 ? A.z : B.z) : (A[q] == null || B[q] == null ? A[q] : lacz(A[q], B[q], u));
        return o;
      }
      t -= n[1];
    }
    return k[0][0];
  }

  function uklad(id, p) {
    const F = RUCH[id].w === 'F', bark = dod(p.h, [Math.sin(p.t * R) * TUL, -Math.cos(p.t * R) * TUL]);
    const g = p.t + p.hd, glowa = dod(bark, [Math.sin(g * R) * 20, -Math.cos(g * R) * 20]);
    const o = { F: F, h: p.h, bark: bark, glowa: glowa, g: g, blad: 0 };
    ['N', 'F'].forEach(function (x) {
      const bok = F ? (x === 'N' ? 1 : -1) : 0, b = dod(bark, [bok * 16, 2 * Math.abs(bok)]), bi = dod(p.h, [bok * 8, 0]);
      let r, n;
      if (p['e' + x]) r = { s: p['e' + x], e: p['h' + x], blad: 0 };
      else if (p['u' + x]) { const u = p['u' + x], s = dod(b, kier(u[0], RAM)); r = { s: s, e: dod(s, kier(u[1], PRZ)), blad: 0 }; }
      else { const cel = p['p' + x] ? dod(b, kier(p['p' + x][0], p['p' + x][1])) : p['h' + x]; r = zgiecie(b, cel, RAM, PRZ, F ? -bok : -1); }
      if (p['v' + x]) { const v = p['v' + x], s = dod(bi, kier(v[0], UDO)); n = { s: s, e: dod(s, kier(v[1], LYD)), blad: 0 }; }
      else n = zgiecie(bi, p['a' + x], UDO * p['s' + x], LYD, F ? bok : 1);
      o['r' + x] = { a: b, s: r.s, e: r.e }; o['n' + x] = { a: bi, s: n.s, e: n.e };
      o.blad = Math.max(o.blad, r.blad, n.blad);
    });
    return o;
  }

  const f1 = function (a) { return a[0].toFixed(1) + ' ' + a[1].toFixed(1); };
  function konczyna(k, w, kolor) {
    const d = 'M' + f1(k.a) + 'L' + f1(k.s) + 'L' + f1(k.e);
    return '<path class="obr" stroke-width="' + (w + 4) + '" d="' + d + '"/><path stroke="' + kolor + '" stroke-width="' + w + '" d="' + d + '"/>';
  }
  function rysuj(id, p) {
    const u = uklad(id, p), T = '#20272b', D = u.F ? T : '#87928f', KOSZ = '#4b6a70', r = RUCH[id];
    const stopa = function (x, kol) {
      const e = u['n' + x].e;
      if (u.F) return '<path stroke="' + kol + '" stroke-width="8" d="M' + f1(e) + 'l' + (x === 'N' ? 4 : -4) + ' 3"/>';
      const a = p['f' + x] * R;
      const b = [e[0] + Math.cos(a) * 12, e[1] + Math.sin(a) * 12 + (Math.abs(p['f' + x]) < 1 ? 3 : 0)];
      return '<path stroke="' + kol + '" stroke-width="7" d="M' + f1(e) + 'L' + f1(b) + '"/>';
    };
    const noga = function (x, kol) { return konczyna(u['n' + x], 11, kol) + stopa(x, kol); };
    const reka = function (x, kol) { return konczyna(u['r' + x], 9, kol) + '<circle cx="' + u['r' + x].e[0].toFixed(1) + '" cy="' + u['r' + x].e[1].toFixed(1) + '" r="5.5" fill="' + kol + '"/>'; };
    let tulow;
    if (u.F) {
      const b = u.bark, h = u.h;
      tulow = '<path fill="' + KOSZ + '" stroke="' + KOSZ + '" stroke-width="8" d="M' + f1([b[0] - 14, b[1] + 2]) + 'L' + f1([b[0] + 14, b[1] + 2]) + 'L' + f1([h[0] + 8, h[1]]) + 'L' + f1([h[0] - 8, h[1]]) + 'Z"/>';
    } else {
      const s = [(u.h[0] + u.bark[0]) / 2 + Math.cos(p.t * R) * p.c * 2, (u.h[1] + u.bark[1]) / 2 + Math.sin(p.t * R) * p.c * 2];
      tulow = '<path stroke="' + KOSZ + '" stroke-width="19" d="M' + f1(u.h) + 'Q' + f1(s) + ' ' + f1(u.bark) + '"/>';
    }
    const nos = dod(u.glowa, [Math.cos(u.g * R) * 10, Math.sin(u.g * R) * 10]);
    const glowa = '<path stroke="' + T + '" stroke-width="8" d="M' + f1(u.bark) + 'L' + f1(u.glowa) + '"/><circle class="obr2" cx="' + u.glowa[0].toFixed(1) + '" cy="' + u.glowa[1].toFixed(1) + '" r="11" fill="' + T + '"/>' +
      (u.F ? '' : '<circle cx="' + nos[0].toFixed(1) + '" cy="' + nos[1].toFixed(1) + '" r="3" fill="' + T + '"/>');
    let kb = '';
    if (r.kb) {
      const c = r.kb === 'B' ? [(u.rN.e[0] + u.rF.e[0]) / 2, (u.rN.e[1] + u.rF.e[1]) / 2] : u.rN.e;
      kb = '<g class="kb" transform="translate(' + f1(c) + ') rotate(' + p.k.toFixed(1) + ')"><path class="ucho" d="M-8 13L-7 2Q-6.500-1 -3-1L3-1Q6.500-1 7 2L8 13"/><circle class="kula" cx="0" cy="17" r="11.500"/><circle class="blik" cx="0" cy="17" r="5"/></g>';
    }
    if (u.F) {
      const rk = kb + reka('F', T) + reka('N', T);
      return noga('F', T) + noga('N', T) + tulow + (p.z < 0 ? rk + glowa : glowa + rk);
    }
    return reka('F', D) + noga('F', D) + tulow + glowa + (r.za ? kb + noga('N', T) : noga('N', T) + kb) + reka('N', T);
  }

  /* odb = lustrzane odbicie; dla strony 'prawa' / 'lewa' dobierane z widoku */
  function odbicie(id, strona) { return RUCH[id].w === 'F' ? strona === 'prawa' : strona === 'lewa'; }
  function ramka(srodek, odb, opis) {
    return '<svg viewBox="0 -28 240 218" role="img" aria-label="' + opis + '"><path class="mata" d="M14 184.500H226"/><g class="postac" fill="none" stroke-linecap="round" stroke-linejoin="round"' +
      (odb ? ' transform="translate(240 0) scale(-1 1)"' : '') + '>' + srodek + '</g></svg>';
  }
  function klatka(id, nr, strona) {
    const r = RUCH[id], i = nr == null ? r.kl : nr;
    return ramka(rysuj(id, r.k[i][0]), odbicie(id, strona), 'Rysunek: ' + root.DANE.CW[id].n);
  }

  const zywe = new Map();
  let petla = 0;
  const spokojnie = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function krok(t) {
    zywe.forEach(function (x, el) {
      if (!el.isConnected) { zywe.delete(el); return; }
      if (x.stop) return;
      if (x.od == null) x.od = t;
      x.g.innerHTML = rysuj(x.id, pozaW(x.id, t - x.od));
    });
    petla = zywe.size ? requestAnimationFrame(krok) : 0;
  }
  function ozyw(el, id, strona) {
    const stary = zywe.get(el);
    if (stary && stary.id === id && stary.strona === strona) return;
    el.innerHTML = klatka(id, null, strona);
    if (spokojnie.matches) return;
    zywe.set(el, { id: id, strona: strona, g: el.querySelector('.postac'), od: null, stop: false });
    if (!petla) petla = requestAnimationFrame(krok);
  }
  function zatrzymaj(el, stop) { const x = zywe.get(el); if (x) x.stop = stop; }

  root.RYSUNKI = { RUCH: RUCH, klatka: klatka, ozyw: ozyw, zatrzymaj: zatrzymaj, uklad: uklad, pozaW: pozaW };
})(typeof window !== 'undefined' ? window : globalThis);
