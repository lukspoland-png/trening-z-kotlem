# Użycie: python testy/wszystkie-dni.py latwy|sredni|mocny — siedem treningów od startu do zapisu, odcinek po odcinku
import pathlib, threading, functools, http.server, datetime, sys
from playwright.sync_api import sync_playwright
K = pathlib.Path(__file__).resolve().parent.parent; Z = K / 'zrzuty'; Z.mkdir(exist_ok=True); P = sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(K))); threading.Thread(target=srv.serve_forever, daemon=True).start()
zle = []
UKLAD = """()=>{const q=[...document.querySelectorAll('.trening>*')].map(e=>e.getBoundingClientRect()),f=document.querySelector('footer').getBoundingClientRect().top+1;
 return q.every((a,i)=>a.right<=innerWidth&&a.bottom<=f&&(!i||a.top>=q[i-1].bottom-1))&&[...document.querySelectorAll('.trening button,.tnazwa,.tcue,.tfaza')].every(e=>e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display==='inline')&&document.querySelector('.tscena').clientHeight>150}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 360, 'height': 800}, is_mobile=True, has_touch=True, locale='pl-PL', service_workers='block', reduced_motion='reduce')  # bez animacji = szybciej; ruch sprawdza filmy.py
    s = c.new_page()
    s.on('console', lambda m: m.type in ('error', 'warning') and 'blocked by Playwright' not in m.text and zle.append(m.text)); s.on('pageerror', lambda e: zle.append(str(e)))
    s.clock.install(time=datetime.datetime(2027, 1, 4, 17, 0)); s.clock.pause_at(datetime.datetime(2027, 1, 4, 17, 30));  # zegar rusza tylko na polecenie testu
    U = f'http://127.0.0.1:{srv.server_port}/'
    s.goto(U); s.locator('[data-a=witaj]').click(); s.locator(f'[data-a=poziom][data-id={P}]').click(); widok = set()
    for n in range(7):
        teraz = datetime.datetime(2027, 1, 4 + n, 18, 0); s.clock.pause_at(teraz); s.goto(U); d = (n + 1) % 7; ile0 = len(zle)
        l = s.evaluate('([d,p])=>DANE.ulozTrening(d,p).map(o=>({...o,n:DANE.CW[o.id].n}))', [d, P]); nazwa = s.locator('h1').inner_text()
        s.locator('[data-a=start]').click(); s.wait_for_selector('.trening'); s.clock.run_for(100)
        for i, o in enumerate(l):
            w = s.evaluate("()=>['.tnazwa','.tfaza','.tczas'].map(x=>document.querySelector(x).textContent)"); gdzie = f"{nazwa} {P} odcinek {i}"
            if w[0] != o['n'] or w[2] != str(o['s']): zle.append(f'{gdzie}: {w}, a powinno być {o["n"]} {o["s"]}')
            if o['typ'] == 'praca' and f"Runda {o['runda']} z {o['rundy']}" not in w[1]: zle.append(f'{gdzie}: {w[1]}')
            if o.get('strona') and o['typ'] == 'praca' and o['strona'] + ' ręka' not in w[1]: zle.append(f'{gdzie}: ręka {w[1]}')
            if s.evaluate("document.querySelector('.tscena video').getAttribute('src')") != f"filmy/{o['id']}.mp4": zle.append(f'{gdzie}: zły film')
            if not s.evaluate(UKLAD): zle.append(f'{gdzie}: układ {w}')
            if P == 'mocny' and o['typ'] == 'praca' and o['id'] not in widok: widok.add(o['id']); s.screenshot(path=str(Z / f"cw-{o['id']}.png"))
            s.clock.run_for(o['s'] * 1000)
        s.wait_for_selector('.liczby'); t = s.locator('.liczby').inner_text().split(); s.reload()
        h = s.evaluate("JSON.parse(localStorage['kociol-trening-v1']).historia[0]"); serie = 4 * l[[o['typ'] for o in l].index('praca')]['rundy']; razem = sum(o['s'] for o in l)
        if not (h['zrobione'] == h['wszystkie'] == serie and h['dzien'] == d and h['poziom'] == P and h['data'] == teraz.strftime('%Y-%m-%d') and abs(h['min'] - razem / 60) <= .51 and f'{n + 1}' in t): zle.append(f'{nazwa} {P}: zapis {h} {t}')
        print(f"{'OK  ' if len(zle) == ile0 else 'BŁĄD'} {P:7} {nazwa:18} {razem // 60}:{razem % 60:02}  serie {h['zrobione']}/{h['wszystkie']}  dni z rzędu {n + 1}")
    b.close()
print('BŁĘDY:\n' + '\n'.join(zle[:20]) if zle else f'{P}: WSZYSTKO OK'); sys.exit(bool(zle))
