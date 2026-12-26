# python testy/filmy.py — czy filmy naprawdę się ruszają: trening, pauza, lewa ręka, opis, brak internetu, ograniczenie animacji, stary zapis z drugą osobą
import pathlib, threading, functools, http.server, json, sys
from playwright.sync_api import sync_playwright
K = pathlib.Path(__file__).resolve().parent.parent; Z = K / 'zrzuty'; Z.mkdir(exist_ok=True); zle = 0
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except (ConnectionError, OSError): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(K))); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
def ok(w, o):
    global zle; print(('OK   ' if w else 'BŁĄD ') + o); zle += not w
STARY = json.dumps({'wersja': 1, 'ust': {'trener': 'trenerka', 'poziom': 'sredni', 'kg': 20, 'wagi': {'halo': 8}, 'dzwiek': False, 'wibracje': True}, 'historia': [{'id': 'a1', 'data': '2026-12-20', 'dzien': 0, 'poziom': 'sredni', 'kg': 20, 'wagi': {'halo': 8}, 'min': 18, 'zrobione': 12, 'wszystkie': 12}]})
with sync_playwright() as p:
    b = p.chromium.launch()
    def strona(**k): c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='pl-PL', **k); return c, c.new_page()
    c, s = strona(); log = []; s.on('pageerror', lambda e: log.append(str(e))); s.on('console', lambda m: m.type == 'error' and log.append(m.text))
    s.goto(U); s.evaluate('t=>localStorage.setItem("kociol-trening-v1",t)', STARY); s.reload(); s.wait_for_selector('.waga')
    ok('20 kg' in s.locator('.waga b').inner_text() and s.locator('[data-a=poziom][aria-pressed=true]').inner_text() == 'Średni', 'zapis z drugą osobą otwiera się bez pytań, ustawienia zostają'); s.goto(U + '#postepy'); ok(s.locator('.wpis').count() == 1 and 'renerk' not in s.content(), 'postępy zostają')
    gra = lambda q: s.evaluate("async q=>{const v=document.querySelector(q);for(let i=0;i<60&&!(v.readyState>2);i++)await new Promise(r=>setTimeout(r,100));const a=v.currentTime;await new Promise(r=>setTimeout(r,500));return v.currentTime!==a&&!v.paused&&v.videoWidth>0&&v.muted&&v.playsInline}", q)
    ids = s.evaluate('Object.keys(DANE.CW)'); s.goto(U + '#cwiczenia'); s.wait_for_selector('.poz'); ok(s.locator('.poz').count() >= 31, 'lista ćwiczeń')
    s.wait_for_timeout(400); s.screenshot(path=str(Z / 'film-lista.png')); zep = []
    for i in ids:
        s.locator(f'.poz[data-id={i}]').first.click(); s.wait_for_selector('dialog video')
        if not gra('dialog video'): zep.append(i)
        if i in ('przysiad', 'deska'): s.screenshot(path=str(Z / f'film-opis-{i}.png'))
        s.locator('dialog [data-a=zamknij]').click()
    ok(not zep, f'filmy grają w opisach wszystkich ćwiczeń {zep}')
    s.goto(U + '#dzien-1'); s.locator('[data-a=start]').click(); s.wait_for_selector('.tscena video'); ok(gra('.tscena video'), 'film gra w treningu'); prawa = lewa = None
    for _ in range(40):
        f = s.locator('.tfaza').inner_text(); o = s.evaluate("document.querySelector('.tscena .film').classList.contains('odbicie')")
        if f.startswith('Runda') and 'prawa' in f and prawa is None: prawa = o; s.wait_for_timeout(600); s.screenshot(path=str(Z / 'film-prawa.png'))
        if f.startswith('Runda') and 'lewa' in f: lewa = o; s.wait_for_timeout(600); s.screenshot(path=str(Z / 'film-lewa.png')); break
        s.locator('[data-a=pomin]').click()
    ok(prawa is False and lewa is True and gra('.tscena video'), 'lewa ręka to lustrzane odbicie i film dalej gra')
    s.locator('[data-a=pauza]').click(); ok(s.evaluate("document.querySelector('.tscena video').paused"), 'pauza zatrzymuje film'); s.locator('[data-a=pauza]').click(); ok(gra('.tscena video'), 'po pauzie film rusza')
    s.locator('[data-a=stop]').click(); s.locator('[data-a=koncz][data-o="0"]').click()
    s.goto(U + '#ustawienia'); s.wait_for_function("document.querySelector('#filmy-stan').textContent.includes('Wszystkie')", timeout=60000); ok('punkduck' in s.content() and 'CC BY 3.0' in s.content(), 'autor butów i licencja w Opcjach'); s.evaluate("document.querySelector('#ekran').scrollTop=9999"); s.screenshot(path=str(Z / 'film-opcje.png'))
    r = s.evaluate("fetch('filmy/halo.mp4',{headers:{Range:'bytes=100-299'}}).then(async o=>[o.status,(await o.arrayBuffer()).byteLength,o.headers.get('content-range')])"); ok(r[0] == 206 and r[1] == 200 and r[2].startswith('bytes 100-299/'), f'film z pamięci w kawałkach (iPhone) {r}')
    c.set_offline(True); srv.shutdown(); srv.server_close(); s.goto(U + '#cwiczenia'); s.reload(); s.wait_for_selector('.poz'); zep = []
    for i in ids:
        s.locator(f'.poz[data-id={i}]').first.click(); s.wait_for_selector('dialog video')
        if not gra('dialog video'): zep.append(i)
        s.locator('dialog [data-a=zamknij]').click()
    ok(not zep, f'bez internetu grają wszystkie filmy {zep}'); ok(not log, f'konsola bez błędów {log}'); c.close()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(K))); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
    c, s = strona(reduced_motion='reduce'); s.goto(U); s.locator('[data-a=witaj]').click(); s.goto(U + '#cwiczenia'); s.locator('.poz[data-id=przysiad]').first.click(); s.wait_for_timeout(700)
    ok(s.evaluate("document.querySelector('dialog video').paused") and s.locator('dialog .odtworz').is_visible(), 'ograniczenie animacji: stoi plakat i przycisk'); s.screenshot(path=str(Z / 'film-spokojnie.png')); s.locator('dialog .odtworz').click(); ok(gra('dialog video'), 'ruch po dotknięciu przycisku'); b.close()
print('BŁĘDY' if zle else 'WSZYSTKO OK'); sys.exit(bool(zle))
