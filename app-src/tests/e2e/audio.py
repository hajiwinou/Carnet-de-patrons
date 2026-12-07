#!/usr/bin/env python3
"""Notes vocales du journal, avec un FAUX micro (Chrome --use-fake-device-for-media-stream) : maintenir -> parler, relâcher -> arrêt,
réécoute avant ajout, ajout au journal (entry.audio = {id:'pja_…', ms}), persistance après rechargement, présence dans le ZIP de
sauvegarde, suppression du média avec l'entrée. Un vrai micro n'est PAS testé ici. Sortie 0 = OK."""
import os, sys, time, json, zipfile, tempfile, subprocess
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); PORT = 8434
SEED = open(os.path.join(os.path.dirname(__file__), 'seed.js')).read()
fails = []
def check(n, c, i=''):
    if not c: fails.append(n + (' : ' + str(i) if i else ''))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
GET = """async (id) => { const db = await new Promise((ok, ko) => { const r = indexedDB.open('carnet_patrons_db', 1); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  const bl = await new Promise((ok) => { const q = db.transaction('blobs').objectStore('blobs').get(id); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); db.close(); return bl ? { size: bl.size, type: bl.type } : null; }"""
PUT = """async () => { const db = await new Promise((ok, ko) => { const r = indexedDB.open('carnet_patrons_db', 1); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  await Promise.all(['pdf_main', 'pdf_x1', 'pdf_x2'].map(k => new Promise((ok, ko) => { const t = db.transaction('blobs', 'readwrite'); t.objectStore('blobs').put(new Blob(['%PDF-1.4 test'], {type: 'application/pdf'}), k); t.oncomplete = ok; t.onerror = () => ko(t.error); }))); db.close(); }"""
def hold(pg, ms):
    bt = pg.locator('[data-act="pjRecHold"]').first; bt.evaluate('e=>e.scrollIntoView({block:"center"})'); pg.wait_for_timeout(150); box = bt.bounding_box()
    pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.mouse.down(); pg.wait_for_timeout(ms); return bt
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
        ctx = b.new_context(accept_downloads=True, service_workers='block', viewport={'width': 390, 'height': 900}, permissions=['microphone']); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("if(!localStorage.getItem('__seeded')){" + SEED + ";localStorage.setItem('__seeded','1')}")
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
        pg.goto('http://localhost:%d/index.html' % PORT); pg.wait_for_timeout(700)
        pg.locator('.dos-bottomnav [data-v="pj"]').evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="openPj"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="pjTabSet"][data-v="notes"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(200)
        check('bouton « Maintenir pour parler »', pg.locator('[data-act="pjRecHold"]').count() == 1)
        n0 = json.loads(pg.evaluate("localStorage.getItem('carnet.projects')"))[0]['log'].__len__()
        # 1) appui trop court : rien n'est gardé
        hold(pg, 120); pg.mouse.up(); pg.wait_for_timeout(600)
        check('appui court : pas de note prête', pg.locator('.dos-aud[data-st="ready"]').count() == 0)
        # 2) maintenir ~1,5 s : pendant l'enregistrement le bouton est « en cours », au relâchement la note est prête
        bt = hold(pg, 1500)
        check('pendant : bouton en enregistrement', 'is-rec' in (bt.get_attribute('class') or '') and pg.locator('.dos-recbtn__on').first.is_visible(), bt.get_attribute('class'))
        check('pendant : chrono visible', pg.locator('#pjRecLive:not([hidden])').count() == 1)
        pg.mouse.up(); pg.wait_for_selector('.dos-aud[data-st="ready"]', timeout=5000)
        au = pg.locator('.dos-aud[data-st="ready"] audio'); check('note prête : lecteur audio', au.count() == 1)
        check('note prête : source blob', (au.first.get_attribute('src') or '').startswith('blob:'))
        check('note prête : boutons refaire / supprimer', pg.locator('[data-act="pjAudRedo"]').count() == 1 and pg.locator('[data-act="pjAudDel"]').count() == 1)
        # 3) refaire puis supprimer
        pg.locator('[data-act="pjAudRedo"]').evaluate('e=>e.click()'); pg.wait_for_timeout(200)
        check('refaire : retour au bouton', pg.locator('[data-act="pjRecHold"]').count() == 1 and pg.locator('.dos-aud[data-st="ready"]').count() == 0)
        # 4) nouvelle note + texte, ajout au journal
        hold(pg, 1300); pg.mouse.up(); pg.wait_for_selector('.dos-aud[data-st="ready"]', timeout=5000)
        pg.fill('#pjDraft', 'note du jour'); pg.locator('[data-act="pjAddNote"]').evaluate('e=>e.click()'); pg.wait_for_timeout(800)
        pj = json.loads(pg.evaluate("localStorage.getItem('carnet.projects')"))[0]; e0 = pj['log'][0]
        check('entrée ajoutée', len(pj['log']) == n0 + 1, (n0, len(pj['log'])))
        check('entrée : texte + audio', e0.get('text') == 'note du jour' and str((e0.get('audio') or {}).get('id', '')).startswith('pja_') and (e0['audio'].get('ms') or 0) >= 500, e0)
        aid = (e0.get('audio') or {}).get('id', '')
        blob = pg.evaluate(GET, aid); check('média enregistré (audio, non vide)', bool(blob) and blob['size'] > 500 and (blob['type'] or '').startswith('audio/'), blob)
        check('journal : lecteur audio de l\'entrée', pg.locator('.dos-aud--entry audio').count() >= 1)
        check('composer remis à zéro', pg.locator('.dos-aud[data-st="idle"]').count() == 1)
        # 5) persistance après rechargement : le média se recharge et se lit
        pg.reload(); pg.wait_for_timeout(900)
        pg.locator('.dos-bottomnav [data-v="pj"]').evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="openPj"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="pjTabSet"][data-v="notes"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(600)
        a2 = pg.locator('.dos-aud--entry audio').first; check('rechargement : lecteur présent', a2.count() == 1)
        a2.evaluate('e=>e.scrollIntoView({block:"center"})')
        pg.wait_for_function("() => { var a = document.querySelector('.dos-aud--entry audio'); return a && a.src && a.src.startsWith('blob:'); }", timeout=5000)
        check('rechargement : audio lisible (durée connue)', pg.evaluate("new Promise(r => { var a = document.querySelector('.dos-aud--entry audio'); if (a.readyState >= 1) return r(true); a.addEventListener('loadedmetadata', () => r(true)); a.addEventListener('error', () => r(false)); a.load(); setTimeout(() => r(false), 4000); })"))
        # 6) sauvegarde ZIP : la note y est
        pg.locator('[data-act="tab"][data-v="set"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.evaluate(PUT)   # la sauvegarde refuse un ZIP s'il manque un média référencé : on fournit les 3 PDF du jeu de test
        pg.locator('[data-act="fullBackup"]').first.evaluate('e=>e.click()'); pg.wait_for_selector('[data-act="backupDownload"]', timeout=60000, state='attached')
        with pg.expect_download(timeout=30000) as d: pg.locator('[data-act="backupDownload"]').first.evaluate('e=>e.click()')
        zp = os.path.join(tempfile.mkdtemp(), 's.zip'); d.value.save_as(zp); z = zipfile.ZipFile(zp)
        check('ZIP : contient la note vocale', ('blobs/' + aid) in z.namelist() and len(z.read('blobs/' + aid)) == blob['size'], [n for n in z.namelist() if 'pja' in n])
        check('ZIP : type conservé', 'audio/' in z.read('blobs/types.json').decode() if 'blobs/types.json' in z.namelist() else 'audio/' in z.read('types.json').decode() if 'types.json' in z.namelist() else False)
        # 7) suppression de l'entrée : le média disparaît
        pg.locator('.dos-bottomnav [data-v="pj"]').evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="openPj"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="pjTabSet"][data-v="notes"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="pjDelEntry"][data-id="%s"]' % e0['id']).evaluate('e=>e.click()'); pg.wait_for_timeout(200)
        pg.locator('[data-act="pjDelEntryYes"]').evaluate('e=>e.click()'); pg.wait_for_timeout(800)
        check('suppression : média retiré', pg.evaluate(GET, aid) is None)
        check('aucune erreur JS', not errs, errs); b.close()
finally:
    srv.terminate()
if fails: print('\n'.join('  ✗ ' + f for f in fails)); sys.exit(1)
print('audio : maintenir/relâcher, réécoute, ajout au journal, persistance, ZIP, suppression (faux micro)')
