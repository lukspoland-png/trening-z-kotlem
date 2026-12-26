# Tworzy ikony PNG z ikona.svg
import pathlib
from playwright.sync_api import sync_playwright
K = pathlib.Path(__file__).resolve().parent.parent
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
    b.close()
