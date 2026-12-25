# Tworzy ikony PNG i zrzuty wszystkich rysunków (folder zrzuty/)
import pathlib
from playwright.sync_api import sync_playwright
K = pathlib.Path(__file__).resolve().parent.parent; Z = K / 'zrzuty'; Z.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); s = b.new_page()
    svg = (K / 'ikony/ikona.svg').read_text('utf8')
    for nazwa, r, maska in (('ikona-180', 180, 1), ('ikona-192', 192, 0), ('ikona-512', 512, 0), ('ikona-maska-512', 512, 1)):
        x = svg.replace('rx="104"', '') if maska else svg
        if nazwa == 'ikona-maska-512':
            x = x.replace('<path', '<g transform="translate(56 56) scale(.78)"><path', 1).replace('</svg>', '</g></svg>')
        s.set_viewport_size({'width': r, 'height': r})
        s.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{r}px;height:{r}px}}</style>{x}')
        s.screenshot(path=str(K / f'ikony/{nazwa}.png'), omit_background=True)
    s.set_viewport_size({'width': 1300, 'height': 900}); s.goto((K / 'index.html').as_uri())
    ids = s.evaluate('Object.keys(DANE.CW)')
    for n in range(0, len(ids), 10):
        s.evaluate('''ids=>{document.body.className='';document.body.style.cssText='display:block;height:auto;overflow:visible';
          document.body.innerHTML=ids.map(id=>'<div style="display:flex;gap:6px;margin:4px;align-items:center"><b style="width:110px">'+id+'</b>'+
          RYSUNKI.RUCH[id].k.map((_,i)=>'<div class="rys" style="width:270px">'+RYSUNKI.klatka(id,i)+'</div>').join('')+'</div>').join('')}''', ids[n:n + 10])
        s.screenshot(path=str(Z / f'rysunki-{n // 10 + 1}.png'), full_page=True)
    b.close()
