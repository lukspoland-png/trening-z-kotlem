# Użycie: python testy/zywa.py maly|duzy — sprawdza opublikowaną stronę
import pathlib, sys, hashlib, urllib.request
from playwright.sync_api import sync_playwright
U = 'https://lukspoland-png.github.io/trening-z-kotlem/'; K = pathlib.Path(__file__).resolve().parent.parent; O = sys.argv[1]; Z = K / 'zrzuty'; Z.mkdir(exist_ok=True)
zle = 0
def ok(w, o):
    global zle; print(('OK   ' if w else 'BŁĄD ') + o); zle += not w
with sync_playwright() as p:
    b = p.chromium.launch(); w, h = (360, 800) if O == 'maly' else (412, 915)
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='pl-PL'); s = c.new_page(); log = []
    s.on('console', lambda m: m.type in ('error', 'warning') and log.append(m.text)); s.on('pageerror', lambda e: log.append(str(e))); s.on('response', lambda r: r.status >= 400 and log.append(f'{r.status} {r.url}'))
    r = s.goto(U); ok(r.status == 200 and s.url.startswith('https://'), 'strona się ładuje po https')
    ok('noindex' in s.locator('meta[name=robots]').get_attribute('content'), 'noindex')
    zdj = "Promise.all(['kadr','caly','mini'].map(async r=>{const i=new Image();i.src='zdjecia/trener-'+r+'.webp';await i.decode();return i.naturalWidth})).then(a=>a.every(x=>x>100))"
    ok(s.evaluate(zdj), 'zdjęcia'); s.screenshot(path=str(Z / f'zywa-{O}-1.png'))
    cdp = c.new_cdp_session(s); m = cdp.send('Page.getAppManifest'); ok(not m['errors'] and 'Trening z kotłem' in m['data'], 'manifest')
    ok(s.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>Promise.all(m.icons.map(async x=>{const i=new Image();i.src=x.src;await i.decode();return i.naturalWidth+'x'+i.naturalHeight===x.sizes}))).then(a=>a.length===3&&a.every(Boolean))"), 'ikony mają właściwe rozmiary')
    s.wait_for_function('navigator.serviceWorker.controller!==null'); i = cdp.send('Page.getInstallabilityErrors')['installabilityErrors']; ok(not [x for x in i if x['errorId'] != 'in-incognito'], f'da się zainstalować {i}')
    ok('renerk' not in s.content(), 'nie ma wyboru osoby'); s.locator('[data-a=witaj]').click(); s.wait_for_selector('.waga'); s.wait_for_timeout(500); s.screenshot(path=str(Z / f'zywa-{O}-2.png'))
    a = s.locator('footer a'); ok(a.inner_text() == 'VERSUSAI' and a.get_attribute('href') == 'https://www.versusai.pl', 'link VERSUSAI w podpisie')
    s.locator('[data-a=start]').click(); s.wait_for_timeout(2500); ok(s.locator('.tczas').inner_text() in ('8', '7'), 'trening rusza, czas leci')
    s.screenshot(path=str(Z / f'zywa-{O}-3.png'))
    # jedna prawdziwa seria w normalnym tempie, reszta pominięta
    while not s.evaluate("document.body.classList.contains('praca')"): s.locator('[data-a=pomin]').click()
    t = s.evaluate("+document.querySelector('.tczas').textContent"); s.wait_for_timeout(t * 1000 + 1500)
    if 'Zmień' in s.locator('.tfaza').inner_text(): s.wait_for_timeout(26500)
    s.locator('[data-a=stop]').click(); s.locator('[data-a=koncz][data-o="1"]').click(); s.wait_for_selector('.liczby'); s.goto(U + '#postepy'); s.reload(); ok(s.locator('.wpis').count() == 1, 'zapis widoczny po odświeżeniu')
    s.goto(U + '#ustawienia'); s.wait_for_function("document.querySelector('#filmy-stan').textContent.includes('Wszystkie')", timeout=180000)
    gra = lambda: s.evaluate("async()=>{const v=document.querySelector('dialog video');for(let i=0;i<100&&!(v.readyState>2);i++)await new Promise(r=>setTimeout(r,100));const a=v.currentTime;await new Promise(r=>setTimeout(r,500));return v.currentTime!==a&&v.videoWidth>0}")
    def wszystkie(o):
        s.goto(U + '#cwiczenia'); s.wait_for_selector('.poz'); zep = []
        for i in s.evaluate('Object.keys(DANE.CW)'):
            s.locator(f'.poz[data-id={i}]').first.click(); s.wait_for_selector('dialog video'); gra() or zep.append(i)
            if i == 'przysiad': s.screenshot(path=str(Z / f'zywa-{O}-opis.png'))
            s.locator('dialog [data-a=zamknij]').click()
        ok(not zep, f'{o}: grają wszystkie filmy {zep}')
    wszystkie('z internetem'); c.set_offline(True); s.goto(U + '#cwiczenia'); s.reload(); wszystkie('bez internetu'); s.goto(U); s.wait_for_selector('.foto'); ok(s.evaluate(zdj), 'offline: strona i zdjęcia'); s.locator('[data-a=start]').click(); s.wait_for_timeout(1500); ok(s.locator('.tczas').inner_text() in ('9', '8'), 'offline: trening rusza'); c.set_offline(False)
    ok(not log, f'konsola bez błędów {log}')
    if O == 'maly':
        rozne = [f for f in ('index.html', 'sw.js', 'js/app.js', 'js/dane.js', 'js/filmy.js', 'css/styl.css') if urllib.request.urlopen(U + f).read() != (K / f).read_bytes().replace(b'\r', b'')]
        ok(not rozne, f'opublikowane pliki takie same jak lokalne {rozne}')
        for f in ('RAPORT.md', 'zdjecia-zrodlowe/trener.jpg', 'zrzuty/razem.png', 'zdjecia/trenerka-kadr.webp', 'js/rysunki.js', 'proby/RAPORT-3D.md', 'proba-3d.html', 'filmy-zrodlowe/'):
            try: urllib.request.urlopen(U + f); ok(False, f + ' jest publiczne!')
            except urllib.error.HTTPError as e: ok(e.code == 404, f + ' niedostępne')
        try: urllib.request.urlopen('https://www.versusai.pl', timeout=15); ok(True, 'versusai.pl odpowiada')
        except Exception as e: print('UWAGA versusai.pl:', e)
    b.close()
print('BŁĘDY' if zle else 'WSZYSTKO OK'); sys.exit(bool(zle))
