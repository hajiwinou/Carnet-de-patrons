#!/usr/bin/env python3
"""Captures de contrôle (3 tailles × scénarios) pour comparer avant/après une suppression de CSS.
Usage : python3 tools/css-shots.py <dossier-projet> <seed.js> <dossier-sortie>"""
import sys, os, subprocess, time, json, importlib.util
spec = importlib.util.spec_from_file_location('cov', os.path.join(os.path.dirname(__file__), 'css-coverage.py'))
src = open(os.path.join(os.path.dirname(__file__), 'css-coverage.py')).read()
ROOT, SEEDF, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
head = src.split("used = {}; texts = {}")[0].replace("ROOT = sys.argv[1]; SEED = open(sys.argv[2]).read(); OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/css-cov.json'", "SEED = open(SEEDF).read()")
head = head.replace("PORT = 8391", "PORT = 8392")
exec(head)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w, h in [(390, 844), (834, 1112), (1280, 800)]:
        for i, st in enumerate(SCEN):
            ctx = b.new_context(viewport={'width': w, 'height': h}); pg = ctx.new_page()
            pg.add_init_script(SEED); pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
            pg.add_init_script("Date.now=function(){return 1700000000000};Math.random=function(){return .5};")
            try:
                pg.goto('http://localhost:%d/index.html' % PORT, wait_until='domcontentloaded'); pg.wait_for_timeout(700)
                pg.evaluate("function(){" + st + "}"); pg.wait_for_timeout(600)
                pg.add_style_tag(content='*{animation:none!important;transition:none!important;caret-color:transparent!important}')
                pg.screenshot(path='%s/%d_%02d.png' % (OUT, w, i), full_page=True)
            except Exception as e: print('err', w, i, e)
            ctx.close()
    b.close()
srv.terminate()
