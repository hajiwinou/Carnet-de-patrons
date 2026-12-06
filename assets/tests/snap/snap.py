#!/usr/bin/env python3
"""Instantanés HTML de tous les écrans. Usage : python3 tests/snap/snap.py --write | --check
--write : enregistre l'état de référence (tests/snap/baseline.json). --check : compare octet par octet, sortie 1 si différent.
Sert de filet de sécurité pour les refactorisations : le rendu ne doit PAS changer."""
import os, sys, json, time, subprocess, hashlib
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SEED = open(os.path.join(ROOT, 'tests', 'e2e', 'seed.js')).read()
BASE = os.path.join(HERE, 'baseline.json'); PORT = 8437
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
snaps = {}
def grab(pg, name):
    pg.wait_for_timeout(120)
    snaps[name] = pg.evaluate("document.getElementById('app') ? document.getElementById('app').innerHTML : document.body.innerHTML")
def clk(pg, sel, n=0):
    l = pg.locator(sel)
    if l.count() > n: l.nth(n).evaluate('e=>e.click()'); pg.wait_for_timeout(120); return True
    return False
def tab(pg, v): clk(pg, '[data-act="tab"][data-v="%s"]' % v)
def fresh(b, w=390):
    pg = b.new_page(viewport={'width': w, 'height': 900})
    pg.clock.install(time=1700000000000)
    pg.add_init_script("Math.random=(function(){var s=7;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}})();")
    pg.add_init_script("if(!localStorage.getItem('__seeded')){" + SEED + ";localStorage.setItem('__seeded','1')}")
    pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
    pg.goto('http://localhost:%d/index.html' % PORT); pg.wait_for_timeout(700); return pg
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        for w in (390, 1280):
            pg = fresh(b, w); k = 'w%d/' % w
            for v in ['lib', 'pj', 'idea', 'calc', 'doc', 'set']: tab(pg, v); grab(pg, k + 'tab-' + v)
            # Bibliothèque : regroupements et filtres
            tab(pg, 'lib')
            for g in ['folder', 'garment', 'author', 'all']:
                if clk(pg, '[data-act="grp"][data-v="%s"]' % g): grab(pg, k + 'lib-grp-' + g)
            for s in ['wip', 'attente', 'termine', 'all']:
                if clk(pg, '[data-act="fStatus"][data-v="%s"]' % s): grab(pg, k + 'lib-status-' + s)
            # Projets : liste + fiche de chaque statut, onglets, sections
            tab(pg, 'pj'); grab(pg, k + 'pj-list')
            for i in range(3):
                tab(pg, 'pj')
                if clk(pg, '[data-act="openPj"]', i):
                    grab(pg, k + 'fiche-%d' % i)
                    for t in ['notes', 'suivi']:
                        if clk(pg, '[data-act="pjTabSet"][data-v="%s"]' % t): grab(pg, k + 'fiche-%d-%s' % (i, t))
                    for f in ['stitch', 'mat', 'fin', 'gauge']:
                        if clk(pg, '[data-act="pjFold"][data-id="%s"]' % f): grab(pg, k + 'fiche-%d-fold-%s' % (i, f))
                    for a in ['pjRateTog', 'pjCoverTog', 'pjFinTog']:
                        if clk(pg, '[data-act="%s"]' % a): grab(pg, k + 'fiche-%d-%s' % (i, a))
                    if clk(pg, '[data-act="pjCAdd"]'): grab(pg, k + 'fiche-%d-counter-add' % i)
            # Idées : sélection, plus d'actions
            tab(pg, 'idea')
            if clk(pg, '[data-act="pinPick"]'): grab(pg, k + 'idea-sel')
            if clk(pg, '[data-act="pinMore"]'): grab(pg, k + 'idea-sel-more')
            # Outils / Documentation / Réglages : états par clic sur les 1ers boutons
            for v in ['calc', 'doc', 'set']:
                tab(pg, v)
                for i in range(6):
                    tab(pg, v)
                    ls = pg.locator('#app [data-act]:not([data-act="tab"])')
                    if ls.count() > i:
                        try: ls.nth(i).evaluate('e=>e.click()'); grab(pg, k + '%s-act%d' % (v, i))
                        except Exception: pass
            pg.close()
        b.close()
finally:
    srv.terminate()
if '--write' in sys.argv:
    json.dump(snaps, open(BASE, 'w'), ensure_ascii=False, indent=0, sort_keys=True); print('référence écrite :', len(snaps), 'instantanés,', sum(len(v) for v in snaps.values()) // 1024, 'Ko'); sys.exit(0)
ref = json.load(open(BASE)); diff = [n for n in sorted(set(ref) | set(snaps)) if ref.get(n) != snaps.get(n)]
if diff:
    print('DIFFÉRENCES (%d / %d) :' % (len(diff), len(ref)), ', '.join(diff[:15]))
    n = diff[0]; a, c = ref.get(n) or '', snaps.get(n) or ''; i = next((j for j in range(min(len(a), len(c))) if a[j] != c[j]), min(len(a), len(c)))
    print('1re différence dans', n, 'à', i, '\n  avant :', a[max(0, i - 60):i + 100], '\n  après :', c[max(0, i - 60):i + 100]); sys.exit(1)
print('instantanés identiques :', len(ref))
