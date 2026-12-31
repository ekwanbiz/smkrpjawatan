import json, random, functools, threading, http.server, pathlib, sys
from playwright.sync_api import sync_playwright
akar = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((akar/'data/jawatan.json').read_text())['guru']
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
# Dihidang di bawah /smkrpjawatan/ seperti GitHub Pages, untuk uji laluan relatif.
class P(S):
    def translate_path(self, p): return super().translate_path(p.replace('/smkrpjawatan', '', 1))
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(P, directory=str(akar)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/smkrpjawatan/'
gambar = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={'width': 375, 'height': 780}, timezone_id='Asia/Kuala_Lumpur', device_scale_factor=2)
    h = c.new_page(); ralat = []
    h.on('pageerror', lambda e: ralat.append(str(e))); h.on('console', lambda m: m.type == 'error' and ralat.append(m.text))
    h.clock.install(time='2026-12-30T14:00:00+08:00')
    rapat = lambda: h.evaluate('document.documentElement.scrollWidth<=innerWidth')
    h.goto(url); h.wait_for_selector('#buka:enabled')
    if gambar: h.screenshot(path=gambar/'0.png')
    assert not h.is_visible('#panel'); h.click('#buka')
    assert h.locator('#senarai a').count() == 181 and rapat()
    if gambar: h.screenshot(path=gambar/'1.png')
    assert h.evaluate("(s=>s.scrollHeight>s.clientHeight&&s.getBoundingClientRect().bottom<=innerHeight)(document.getElementById('senarai'))")
    h.keyboard.press('Escape'); assert not h.is_visible('#panel'); h.click('#buka')
    h.fill('#cari', 'zzzz'); assert 'Tiada nama' in h.inner_text('#bil')
    h.fill('#cari', 'khairul ikh'); assert h.locator('#senarai a').count() == 1
    h.click('#senarai a'); assert h.url.endswith('?id=117')
    assert h.locator('#minggu').count() == 0 and h.locator('#cetak').count() == 0
    assert h.inner_text('#guru-bertugas .t') == '11–15 Jan 2027'
    assert h.locator('section .ms').count() == h.locator('section').count() and h.inner_text('section .ms') == 'm/s'
    if gambar: h.screenshot(path=gambar/'2.png'); h.screenshot(path=gambar/'3.png', full_page=True); h.pdf(path=gambar/'c.pdf', format='A4')
    assert h.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>b.offsetHeight>=44)")
    h.locator('#pintas button').last.click(); h.wait_for_timeout(900); assert h.evaluate('scrollY')>300
    h.go_back(); assert h.is_visible('#buka')
    h.go_forward(); h.click('#tukar'); assert h.is_visible('#cari') and '?id' not in h.url
    banyak = max(data, key=lambda g: len(g['tugas']))
    for g in random.sample(data, 20) + [banyak] + [x for x in data if x['sesi'] == 'AKP'][:1]:
        h.goto(f"{url}?id={g['id']}"); h.wait_for_selector('#hasil:not([hidden])')
        assert h.inner_text('#nama') == g['nama']
        papar = sorted(h.locator('#utama .m, .tugas .m').all_inner_texts())
        assert papar == sorted(t['muka_surat'] for t in g['tugas']), g['nama']
        teks = h.evaluate("document.getElementById('hasil').textContent")
        assert all(t['tugas'] in teks for t in g['tugas']), g['nama']
        assert rapat(), g['nama']
    h.goto(url + '?id=9999'); h.wait_for_selector('#buka:enabled'); assert h.is_visible('#pilih')
    h.set_viewport_size({'width': 1280, 'height': 800}); h.goto(url + '?id=117'); h.wait_for_selector('#hasil:not([hidden])')
    if gambar: h.screenshot(path=gambar/'4.png'); h.click('#tukar'); h.screenshot(path=gambar/'5.png')
    # Ikon apabila laman ditambah ke skrin utama telefon.
    m = h.request.get(url + 'app.webmanifest').json(); assert m['name'] == 'RP Jawatan Guru'
    for fail in [i['src'] for i in m['icons']] + ['ikon-180.png']: assert h.request.get(url + fail).ok, fail
    assert not ralat, ralat
    h.route('**/jawatan.json', lambda r: r.abort()); h.goto(url); h.wait_for_function("document.getElementById('buka').textContent.includes('tidak dapat')")
    b.close()
print('E2E lulus')
