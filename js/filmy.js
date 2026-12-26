/* Filmy z ćwiczeniami: zapętlone, bez dźwięku. Zanim film się wczyta, widać plakat (pierwszą klatkę). */
(function (root) {
  'use strict';
  const BEZ_RUCHU = ['deska', 'dziecko', 'oddech', 'klatkaroz'];   // tu druga pozycja wygląda tak samo
  const spokojnie = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const nazwa = function (id) { return root.DANE.CW[id].n; };
  function plik(id, co) { return 'filmy/' + id + (co || '.mp4'); }
  function obraz(id, co, opis) { return '<img src="' + plik(id, co) + '" alt="' + opis + '" loading="lazy" decoding="async">'; }
  function mini(id) { return obraz(id, '-m.webp', ''); }
  function para(id) {
    return BEZ_RUCHU.includes(id) ? '' : '<div class="pary"><div><div class="film">' + obraz(id, '.webp', nazwa(id) + ', pozycja 1') + '</div>Pozycja 1</div><div><div class="film">' + obraz(id, '-2.webp', nazwa(id) + ', pozycja 2') + '</div>Pozycja 2</div></div>';
  }
  function rusz(el) {
    const v = el.querySelector('video'), p = v.play();
    if (p) p.then(function () { el.classList.remove('stoi'); }, function (e) { if (e.name === 'NotAllowedError') el.classList.add('stoi'); });
  }
  /* Film nagrano prawą ręką; lewa strona to lustrzane odbicie. */
  function ozyw(el, id, strona, stop) {
    let v = el.querySelector('video');
    if (!v) {
      el.innerHTML = '<i class="rozmyte"></i><video muted loop playsinline disablepictureinpicture disableremoteplayback preload="auto"></video><button class="odtworz" type="button">Pokaż ruch</button>';
      v = el.querySelector('video'); v.muted = true; v.defaultMuted = true;
      el.querySelector('.odtworz').addEventListener('click', function () { el.dataset.chce = '1'; rusz(el); });
    }
    el.classList.toggle('odbicie', strona === 'lewa');
    if (el.dataset.id !== id) {
      el.dataset.id = id; v.poster = plik(id, '.webp'); el.querySelector('.rozmyte').style.backgroundImage = 'url(' + plik(id, '.webp') + ')'; v.setAttribute('aria-label', 'Film: ' + nazwa(id)); v.src = plik(id);
      if (spokojnie.matches) { delete el.dataset.chce; el.classList.add('stoi'); }
    }
    if (stop) v.pause(); else if (!spokojnie.matches || el.dataset.chce) rusz(el);
  }
  root.FILMY = { mini: mini, para: para, ozyw: ozyw, plik: plik, BEZ_RUCHU: BEZ_RUCHU };
})(typeof window !== 'undefined' ? window : globalThis);
