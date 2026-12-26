# Użycie: python testy/przegladarka.py maly|duzy|inne (części można uruchomić równocześnie)
# Pełne przejście w Chromium w rozmiarze telefonu, z przyspieszonym zegarem.
import pathlib, threading, functools, http.server, datetime, json, sys
from playwright.sync_api import sync_playwright
CZESC = sys.argv[1] if len(sys.argv) > 1 else ''
K = pathlib.Path(__file__).resolve().parent.parent; Z = K / 'zrzuty'; Z.mkdir(exist_ok=True)
zadane = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p):  # symuluje podfolder GitHub Pages
        zadane.append(p); return super().translate_path(p[len('/podfolder'):] if p.startswith('/podfolder/') else '/brak')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(K)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/podfolder/'
zle = []
def ok(w, opis):
    print(('OK   ' if w else 'BŁĄD ') + opis); w or zle.append(opis)
PON = datetime.datetime(2026, 12, 28, 18, 0)
with sync_playwright() as p:
    b = p.chromium.launch()
    for (sz, wy), osoba in (((360, 800), 'maly'), ((412, 915), 'duzy')):
        if CZESC not in ('', osoba): continue
        print(f'--- {sz}x{wy}, {osoba}')
        c = b.new_context(viewport={'width': sz, 'height': wy}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='pl-PL', accept_downloads=True)
        s = c.new_page(); log = []
        s.on('console', lambda m: m.type in ('error', 'warning') and log.append(m.text)); s.on('pageerror', lambda e: log.append(str(e)))
        s.clock.install(time=PON); s.goto(URL)
        zr = lambda n, pelny=False: s.screenshot(path=str(Z / f'{osoba}-{n}.png'))
        def bez_poziomego(n):
            ok(s.evaluate("document.documentElement.scrollWidth<=innerWidth && document.querySelector('#ekran').scrollWidth<=document.querySelector('#ekran').clientWidth"), f'{n}: nic nie wystaje w bok')
            ok(s.evaluate("(()=>{const f=document.querySelector('footer'),r=f.getBoundingClientRect();return Math.abs(r.bottom-innerHeight)<1&&f.textContent.trim()==='© 2026 VERSUSAI'&&f.querySelector('a').href==='https://www.versusai.pl/'})()"), f'{n}: podpis na samym dole')
        czekaj = lambda ms: s.clock.run_for(ms)
        czas = lambda: s.locator('.tczas').inner_text()
        faza = lambda: s.locator('.tfaza').inner_text()
        bez_poziomego('powitanie'); zr('1-powitanie')
        ok('renerk' not in s.content(), 'nie ma wyboru osoby'); s.locator('[data-a=witaj]').click(); s.wait_for_selector('.waga')
        s.evaluate("Promise.all([...document.querySelectorAll('.foto')].map(e=>{const i=new Image();i.src=getComputedStyle(e).backgroundImage.slice(5,-2);return i.decode()}))")
        bez_poziomego('dzień'); zr('2-dzien'); ok('Barki i brzuch' in s.locator('h1').inner_text(), 'poniedziałek: Barki i brzuch')
        s.evaluate("document.querySelector('#ekran').scrollTop=430"); zr('3-dzien-nizej')
        s.locator('[data-a=kg][data-o="1"]').click(); ok('14 kg' in s.locator('.waga b').inner_text(), 'zmiana wagi na 14 kg')
        s.locator('.poz[data-id=wyciskanie]').click(); zr('4-opis')
        s.locator('dialog [data-a=kgcw][data-o="-1"]').click(); s.locator('dialog [data-a=zamknij]').click()
        for e in ('tydzien', 'cwiczenia', 'postepy', 'ustawienia'):
            s.locator(f'#menu a[href="#{e}"]').click(); s.wait_for_selector('.tytul'); bez_poziomego(e); zr('5-' + e)
        s.locator('#menu a[href="#dzis"]').click(); s.locator('[data-a=start]').click(); s.wait_for_selector('.trening')
        bez_poziomego('trening'); zr('6-start'); ok(czas() == '10', 'start od 10 s')
        czekaj(4000); ok(czas() == '6', f'timer po 4 s: {czas()}')
        s.locator('[data-a=pauza]').click(); t = czas(); czekaj(60000); ok(czas() == t, 'pauza zatrzymuje czas'); zr('7-pauza')
        s.reload(); s.wait_for_selector('.trening'); ok(czas() == t, 'po odświeżeniu trening czeka w tym samym miejscu')
        s.locator('[data-a=pauza]').click(); czekaj(6500); ok(faza() == 'Rozgrzewka', 'po odliczeniu rozgrzewka'); zr('8-rozgrzewka')
        s.locator('[data-a=cwtr]').click(); t = czas(); czekaj(5000); ok(czas() == t, 'opis w treningu zatrzymuje czas'); s.locator('dialog [data-a=wroc]').click(); czekaj(2200); ok(int(czas()) < int(t), 'po zamknięciu opisu czas rusza')
        s.locator('[data-a=pomin]').click(); ok('ramion' in s.locator('.tnazwa').inner_text(), 'pomiń'); s.locator('[data-a=cofnij]').click(); ok('Marsz' in s.locator('.tnazwa').inner_text(), 'cofnij')
        # ekran zgaszony na 40 s: zegar skacze, timery nie działają
        s.clock.fast_forward(40000); czekaj(300); ok('ramion' in s.locator('.tnazwa').inner_text() and czas() in ('30', '29'), f'40 s ze zgaszonym ekranem policzone, zostało {czas()}')
        t = czas(); s.clock.fast_forward(20 * 60000); czekaj(300); ok(s.locator('.pauza').inner_text() == 'Dalej' and abs(int(czas()) - int(t)) <= 1, 'po 20 min nieobecności pauza w tym samym miejscu')
        s.locator('[data-a=pauza]').click(); widziane = {}; pelne = 0
        while s.locator('.trening').count() and pelne < 2000:
            f = faza(); n = s.locator('.tnazwa').inner_text()
            if (f, n) not in widziane:
                widziane[(f, n)] = 1
                r = s.evaluate("(()=>{const q=[...document.querySelectorAll('.trening>*')].map(e=>e.getBoundingClientRect());return q.every((a,i)=>a.right<=innerWidth&&a.bottom<=document.querySelector('footer').getBoundingClientRect().top+1&&(!i||a.top>=q[i-1].bottom-1))})()")
                if not r: zle.append(f'układ: {f} {n}'); print('BŁĄD układ', f, n)
                if f in ('Przerwa. Za chwilę:', 'Runda 1 z 3, prawa ręka, 12 kg', 'Rozciąganie') or n == 'Martwy robak': zr('9-' + ''.join(z for z in f + n if z.isalnum())[:40])
            czekaj(1000); pelne += 1
        ok(any('lewa ręka, 12 kg' in f for f, _ in widziane), 'obie ręce i osobna waga 12 kg'); print('     różnych ekranów treningu:', len(widziane), ', sekund:', pelne)
        s.wait_for_selector('.liczby'); bez_poziomego('koniec'); zr('A-koniec'); ok('12/12' in s.locator('.liczby').inner_text(), 'serie 12/12')
        s.locator('a[href="#postepy"].guzik').click(); s.reload(); s.wait_for_selector('.wpis'); ok('Barki i brzuch' in s.locator('.wpis').inner_text(), 'zapis widoczny po odświeżeniu'); ok(s.locator('.liczby b').first.inner_text() == '1', 'seria 1 dzień'); zr('B-postepy')
        with s.expect_download() as d: s.locator('[data-a=eksport]').click()
        plik = Z / f'kopia-{osoba}.json'; d.value.save_as(plik)
        s.locator('.wpis button').click(); s.locator('[data-a=usuntak]').click(); ok(s.locator('.wpis').count() == 0, 'usunięcie wpisu')
        s.set_input_files('#plik', str(plik)); s.locator('[data-a=importuj]').click(); ok(s.locator('.wpis').count() == 1, 'import kopii przywraca wpis')
        s.set_input_files('#plik', files=[{'name': 'x.json', 'mimeType': 'application/json', 'buffer': b'{"historia":"<b>"}'}]); s.wait_for_function("document.querySelector('#dymek').textContent.includes('nie jest kopia')"); ok(s.locator('.wpis').count() == 1, 'zły plik odrzucony')
        s.clock.set_system_time(PON + datetime.timedelta(days=1)); s.goto(URL); ok('Nogi i biceps' in s.locator('h1').inner_text(), 'następnego dnia inny plan')
        s.locator('[data-a=start]').click()
        for _ in range(8): s.locator('[data-a=pomin]').click()
        s.locator('[data-a=stop]').click(); zr('C-zakoncz'); s.locator('[data-a=koncz][data-o="0"]').click(); ok(s.evaluate("JSON.parse(localStorage['kociol-trening-v1']).historia.length") == 1, 'zakończenie bez zapisu nic nie dodaje')
        # offline
        s.evaluate('navigator.serviceWorker.ready.then(()=>1)'); s.wait_for_function('navigator.serviceWorker.controller!==null'); c.set_offline(True); s.goto(URL); s.wait_for_selector('.foto')
        w = s.evaluate("Promise.all(['kadr','caly','mini'].flatMap(r=>fetch('zdjecia/trener-'+r+'.webp').then(x=>x.ok))).then(a=>a.every(Boolean))")
        w = w and s.evaluate("Promise.all([...document.querySelectorAll('.film img')].map(i=>{i.loading='eager';return i.decode().then(()=>i.naturalWidth>100)})).then(a=>a.length>5&&a.every(Boolean))")
        ok(w, 'offline: aplikacja i zdjęcia się ładują'); s.locator('[data-a=start]').click(); czekaj(11000); ok(faza() == 'Rozgrzewka', 'offline: trening rusza')
        s.locator('[data-a=stop]').click(); s.locator('[data-a=koncz][data-o="0"]').click(); c.set_offline(False)
        ok(not log, f'konsola bez błędów {log}'); c.close()
    for (sz, wy) in ((360, 560), (740, 360)) if CZESC in ('', 'inne') else ():
        s = b.new_page(viewport={'width': sz, 'height': wy}); s.add_init_script("localStorage['kociol-trening-v1']=JSON.stringify({ust:{trener:'trener'},historia:[]})"); s.goto(URL); s.locator('[data-a=start]').click()
        for _ in range(7): s.locator('[data-a=pomin]').click()
        ok(s.evaluate("(()=>{const f=document.querySelector('footer').getBoundingClientRect().top+1;return [...document.querySelectorAll('.trening>*')].every(e=>e.getBoundingClientRect().bottom<=f)})()"), f'mały ekran {sz}x{wy}: wszystko się mieści'); s.screenshot(path=str(Z / f'maly-{sz}.png'))
    if CZESC in ('', 'inne'):
        s = b.new_page(viewport={'width': 412, 'height': 915}); bl = []; s.on('pageerror', lambda e: bl.append(str(e))); s.on('console', lambda m: m.type == 'error' and bl.append(m.text))
        s.goto((K / 'index.html').as_uri()); s.locator('[data-a=witaj]').click(); s.locator('[data-a=start]').click(); s.wait_for_timeout(1500); ok(not bl and s.locator('.tczas').inner_text() in ('9', '8'), f'otwarcie prosto z dysku {bl}')
    ok(not [x for x in zadane if 'zrodlowe' in x], 'oryginały zdjęć nie są pobierane'); b.close()
print('BŁĘDY: ' + '; '.join(zle) if zle else 'WSZYSTKO OK'); sys.exit(bool(zle))
