#!/usr/bin/env python3
"""Audit CSS v2 (patch 86) : usage mesuré des anciennes feuilles (styles.css, styles-late.css, themes/*.css) sur un PARCOURS LARGE
(6 thèmes × 3 largeurs × ~60 états : onglets, fiches, onglets de fiche, sections, sélection Idées, outils, réglages…), + captures d'écran.
Usage : python3 tools/css-audit2.py <dossier-projet> <sortie.json> [--shots <dossier>] [--themes bliss,circus] [--widths 390,1280]
Sortie : même format que css-coverage.py (utilisable par css-prune.py). Les états :hover/:focus/@media print restent « à garder »."""
import sys, os, json, re, subprocess, time
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
SHOTS = arg('--shots'); THEMES = arg('--themes', 'bliss,baroque,aero,pearl,ethereal,circus').split(','); WIDTHS = [int(x) for x in arg('--widths', '390,834,1280').split(',')]
SEED = open(os.path.join(ROOT, 'tests', 'e2e', 'seed.js')).read(); PORT = 8452
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
used = {}; texts = {}
def clk(pg, sel, n=0):
    l = pg.locator(sel)
    if l.count() > n:
        try: l.nth(n).evaluate('e=>e.click()'); pg.wait_for_timeout(110); return True
        except Exception: return False
    return False
def tab(pg, v): return clk(pg, '[data-act="tab"][data-v="%s"]' % v)
def states(pg, shot):
    for v in ['lib', 'pj', 'idea', 'calc', 'doc', 'set']: tab(pg, v); shot('tab-' + v)
    tab(pg, 'lib')
    for g in ['folder', 'garment', 'author', 'all']:
        if clk(pg, '[data-act="grp"][data-v="%s"]' % g): shot('lib-grp-' + g)
    if clk(pg, '[data-act="folderOpen"]'): shot('lib-folder-open')
    for s in ['wip', 'attente', 'termine', 'all']:
        if clk(pg, '[data-act="fStatus"][data-v="%s"]' % s): shot('lib-status-' + s)
    if clk(pg, '[data-act="open"]'):
        shot('detail')
        for t in ['fiche', 'photos', 'texte', 'checks']:
            if clk(pg, '[data-act="sub"][data-v="%s"]' % t): shot('detail-' + t)
    tab(pg, 'pj'); shot('pj-list')
    for i in range(3):
        tab(pg, 'pj')
        if clk(pg, '[data-act="openPj"]', i):
            shot('fiche-%d' % i)
            for t in ['notes', 'suivi']:
                if clk(pg, '[data-act="pjTabSet"][data-v="%s"]' % t): shot('fiche-%d-%s' % (i, t))
            for f in ['stitch', 'mat', 'fin', 'gauge']:
                if clk(pg, '[data-act="pjFold"][data-id="%s"]' % f): shot('fiche-%d-fold-%s' % (i, f))
            for a in ['pjRateTog', 'pjCoverTog', 'pjFinTog', 'pjCAdd']:
                if clk(pg, '[data-act="%s"]' % a): shot('fiche-%d-%s' % (i, a))
            if clk(pg, '[data-act="pjDelEntry"]'): shot('fiche-%d-delentry' % i)
    tab(pg, 'idea'); shot('idea')
    if clk(pg, '[data-act="pinPick"]'): shot('idea-sel')
    if clk(pg, '[data-act="pinMore"]'): shot('idea-sel-more')
    for v in ['calc', 'doc', 'set']:
        for i in range(8):
            tab(pg, v)
            ls = pg.locator('#app [data-act]:not([data-act="tab"])')
            if ls.count() > i:
                try: ls.nth(i).evaluate('e=>e.click()'); pg.wait_for_timeout(110); shot('%s-act%d' % (v, i))
                except Exception: pass
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    for th in THEMES:
        for w in WIDTHS:
            ctx = b.new_context(viewport={'width': w, 'height': 900 if w < 900 else 800}, service_workers='block'); pg = ctx.new_page()
            pg.clock.install(time=1700000000000)
            pg.add_init_script("Math.random=(function(){var s=7;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}})();")
            pg.add_init_script("if(!localStorage.getItem('__seeded')){" + SEED + ";localStorage.setItem('__seeded','1');localStorage.setItem('carnet.themeId', JSON.stringify('%s'))}" % th)
            pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
            cdp = ctx.new_cdp_session(pg); sheets = {}
            cdp.on('CSS.styleSheetAdded', lambda ev: sheets.__setitem__(ev['header']['styleSheetId'], ev['header']['sourceURL']))
            cdp.send('DOM.enable'); cdp.send('CSS.enable'); cdp.send('CSS.startRuleUsageTracking')
            pg.goto('http://localhost:%d/index.html' % PORT, wait_until='domcontentloaded'); pg.wait_for_timeout(900)
            def shot(name):
                if SHOTS: pg.wait_for_timeout(60); pg.screenshot(path=os.path.join(SHOTS, '%s_%d_%s.png' % (th, w, name)))
            try: states(pg, shot)
            except Exception as e: print('état interrompu', th, w, str(e)[:100])
            for r in cdp.send('CSS.stopRuleUsageTracking')['ruleUsage']:
                sid = r['styleSheetId']; u = sheets.get(sid, '').split('/')[-1].split('?')[0]
                if not u.endswith('.css'): continue
                if u not in texts:
                    try: texts[u] = cdp.send('CSS.getStyleSheetText', {'styleSheetId': sid})['text']
                    except Exception: continue
                s2 = used.setdefault(u, set())
                if r['used']: s2.add(r['startOffset'])
            ctx.close(); print('ok', th, w, flush=True)
    b.close()
srv.terminate()
def toprules(t):
    out = []; depth = 0; start = 0; i = 0; n = len(t)
    while i < n:
        c = t[i]
        if c == '{': depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0: out.append((start, i + 1)); start = i + 1
        elif c == ';' and depth == 0: start = i + 1
        i += 1
    return out
rep = {}
for u, t in texts.items():
    if u in ('tokens.css', 'fonts.css', 'components.css', 'theme-test.css') or not u.endswith('.css'): continue
    rules = toprules(t); keep = []; unused = []; state = []
    for a, bnd in rules:
        body = t[a:bnd]; lead = len(body) - len(re.sub(r'^(\s|/\*.*?\*/)*', '', body, flags=re.S)); txt = body[lead:].strip(); head = txt.split('{')[0].strip()
        off = a + lead; hit = any(k in used.get(u, ()) for k in range(off - 2, off + 3)) or ('@media' in head and any(off < k < bnd for k in used.get(u, ())))
        if hit: keep.append(head)
        elif re.search(r':hover|:focus|:active|:disabled|:checked|::-|@media print|@keyframes|:focus-visible|prefers-', txt): state.append(head)
        else: unused.append({'head': head[:200], 'size': bnd - a, 'start': a, 'end': bnd})
    rep[u] = {'bytes': len(t), 'rules': len(rules), 'used': len(keep), 'state': len(state), 'unused': len(unused), 'unused_bytes': sum(x['size'] for x in unused), 'unused_rules': unused}
json.dump(rep, open(OUT, 'w'), ensure_ascii=False)
for u, r in rep.items(): print(u, {k: v for k, v in r.items() if k != 'unused_rules'})
