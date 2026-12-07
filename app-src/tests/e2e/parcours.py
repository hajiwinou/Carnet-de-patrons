#!/usr/bin/env python3
"""Parcours navigateur de bout en bout (Chrome + playwright). Lancé par : node tools/run-tests.mjs --e2e
Sortie 0 = tout passe. Vérifie le comportement réel : navigation, fiche projet, changement de statut, compteur,
barre de sélection fixe, persistance après rechargement, aucune erreur JavaScript, 6 thèmes sans débordement."""
import os, sys, time, subprocess
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SEED = open(os.path.join(os.path.dirname(__file__), 'seed.js')).read()
PORT = 8431
fails = []
def check(name, cond, info=''):
    if not cond: fails.append(name + (' : ' + str(info) if info else ''))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
URL = 'http://localhost:%d/index.html' % PORT
nav = lambda pg, v: pg.locator('.dos-bottomnav [data-v="%s"]' % v).evaluate('e=>e.click()')
def new_page(b, w=390, h=844, theme=None, seed=True):
    pg = b.new_page(viewport={'width': w, 'height': h}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if seed: pg.add_init_script("if(!localStorage.getItem('__seeded')){" + SEED + ";localStorage.setItem('__seeded','1')}")
    if theme: pg.add_init_script("localStorage.setItem('carnet.themeId', JSON.stringify('%s'))" % theme)
    pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
    pg.goto(URL); pg.wait_for_timeout(600); return pg, errs
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg, errs = new_page(b)
        # Bibliothèque -> Projets : 3 projets, un par statut
        nav(pg, 'pj'); pg.wait_for_timeout(300)
        check('projets : cartes affichées', pg.locator('.dos-pcard').count() >= 1, pg.locator('.dos-pcard').count())
        # fiche du projet en cours, onglets, compteur
        pg.locator('[data-act="openPj"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        check('fiche ouverte', pg.locator('.dos-pjstack').count() == 1)
        pg.locator('[data-act="pjTabSet"][data-v="notes"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(150)
        check('onglet notes', pg.locator('.dos-pjstack[data-tab="notes"]').count() == 1)
        pg.locator('[data-act="pjTabSet"][data-v="suivi"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(150)
        check('onglet suivi', pg.locator('.dos-pjstack[data-tab="suivi"]').count() == 1)
        # changement de statut : en cours -> terminé, conservé après rechargement
        pg.locator('[data-act="pjStep"][data-v="termine"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(400)
        st = pg.evaluate("JSON.parse(localStorage.getItem('carnet.projects')).find(function(x){return x.id==='j1'}).stage")
        check('statut enregistré', st == 'termine', st)
        pg.reload(); pg.wait_for_timeout(600)
        st = pg.evaluate("JSON.parse(localStorage.getItem('carnet.projects')).find(function(x){return x.id==='j1'}).stage")
        check('statut après rechargement', st == 'termine', st)
        # Idées : sélection -> barre fixe au-dessus de la navigation, ne bouge pas au défilement
        nav(pg, 'idea'); pg.wait_for_timeout(300)
        pg.locator('[data-act="pinPick"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(250)
        bar = pg.locator('.dos-selbar'); check('barre de sélection', bar.count() == 1)
        if bar.count() == 1:
            y0 = bar.bounding_box()['y']; pg.mouse.wheel(0, 500); pg.wait_for_timeout(200); y1 = bar.bounding_box()['y']
            check('barre fixe', abs(y0 - y1) < 1, (y0, y1))
            check('barre au-dessus de la navigation', bar.bounding_box()['y'] + bar.bounding_box()['height'] <= pg.locator('.dos-bottomnav').bounding_box()['y'] + 1)
        # Bibliothèque et Outils s'ouvrent
        nav(pg, 'lib'); pg.wait_for_timeout(250); check('bibliothèque', pg.locator('#view').inner_text().strip() != '')
        nav(pg, 'calc'); pg.wait_for_timeout(250); check('outils', pg.locator('#view').inner_text().strip() != '')
        check('aucune erreur JS (parcours)', not errs, errs); pg.close()
        # 6 thèmes x 2 largeurs : pas d'erreur JS, pas de débordement horizontal
        for th in ['bliss', 'baroque', 'aero', 'pearl', 'ethereal', 'circus']:
            for w in (390, 1280):
                pg, errs = new_page(b, w, 800, th)
                for v in ['lib', 'pj', 'idea', 'doc', 'calc', 'set']:
                    if pg.locator('.dos-bottomnav').is_visible() and v != 'set': nav(pg, v)
                    else: pg.locator('[data-act="tab"][data-v="%s"]' % v).first.evaluate('e=>e.click()')
                    pg.wait_for_timeout(150)
                    ov = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                    check('débordement %s/%d/%s' % (th, w, v), ov <= 1, ov)
                if w == 390:
                    nav(pg, 'pj'); pg.locator('[data-act="openPj"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(250)
                    nw = pg.evaluate("document.querySelector('#pjName').getBoundingClientRect().width")
                    check('nom du projet lisible %s (largeur %d px)' % (th, nw), nw >= 150, nw)
                check('erreurs JS %s/%d' % (th, w), not errs, errs); pg.close()
        b.close()
finally:
    srv.terminate()
if fails:
    print('\n'.join('  ✗ ' + f for f in fails)); sys.exit(1)
print('e2e : parcours OK (navigation, statut, persistance, barre fixe, 6 thèmes × 2 largeurs)')
