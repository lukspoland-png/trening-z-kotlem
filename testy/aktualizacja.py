# Czy nowa wersja dociera do osoby, która ma już aplikację w telefonie (na kopii plików, w folderze tymczasowym)
import pathlib, threading, functools, http.server, shutil, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
K = pathlib.Path(__file__).resolve().parent.parent; T = pathlib.Path(tempfile.mkdtemp()) / 'app'
shutil.copytree(K, T, ignore=shutil.ignore_patterns('.git', 'zrzuty', 'zdjecia-zrodlowe', 'RAPORT.md'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'max-age=600'); super().end_headers()  # jak GitHub Pages
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(T))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def wydaj(nr):
    f = T / 'js/dane.js'; t = f.read_text('utf8'); f.write_text(t.replace("n: 'Lekki dzień" + ('' if nr == 2 else ' 2'), f"n: 'Lekki dzień {nr}"), 'utf8'); subprocess.run(['node', str(T / 'testy/wersja.js')], check=True, stdout=subprocess.DEVNULL)
wersja = "DANE.PLAN[0].n"; zle = 0
def ok(w, o):
    global zle; print(('OK   ' if w else 'BŁĄD ') + o); zle += not w
with sync_playwright() as p:
    b = p.chromium.launch(); s = b.new_page(); s.goto(f'http://127.0.0.1:{srv.server_port}/'); s.locator('.osoba').first.click()
    s.wait_for_function('navigator.serviceWorker.controller!==null'); ok(s.evaluate(wersja) == 'Lekki dzień', 'stara wersja zainstalowana')
    wydaj(2); s.reload(); s.wait_for_function(wersja + "==='Lekki dzień 2'", timeout=10000); ok(True, 'zwykłe otwarcie pobiera nową wersję i samo ją pokazuje')
    ok(s.evaluate("JSON.parse(localStorage['kociol-trening-v1']).ust.trener") == 'trener', 'zapis zostaje po aktualizacji')
    wydaj(3); s.locator('[data-a=start]').click(); s.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); s.wait_for_timeout(2500)
    ok(s.evaluate(wersja) == 'Lekki dzień 2' and s.locator('.pauza').inner_text() == 'Pauza', 'w trakcie treningu nic się nie przeładowuje')
    s.locator('[data-a=stop]').click(); s.locator('[data-a=koncz][data-o="0"]').click(); s.wait_for_function(wersja + "==='Lekki dzień 3'", timeout=10000); ok(True, 'po wyjściu z treningu wchodzi nowa wersja')
    ok(len(s.evaluate('caches.keys()')) == 1, 'stara pamięć podręczna usunięta'); b.close()
srv.shutdown(); shutil.rmtree(T.parent, ignore_errors=True); sys.exit(bool(zle))
