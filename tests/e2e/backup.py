#!/usr/bin/env python3
"""Sauvegarde ZIP complète puis restauration, avec 3 vrais PDF (1 patron + 2 documents liés), dans un navigateur.
Vérifie : la fiche d'un patron à 3 PDF liste ses 2 documents (le lecteur PDF lui-même n'est pas testé : pdf.js vient d'un CDN) ; le ZIP contient data.json + les 3 PDF identiques octet pour octet ; après effacement total puis restauration,
projets/patrons/documents sont revenus et les 3 PDF aussi (mêmes octets). Nécessite jszip en local (JSZIP=chemin, défaut /opt/npm-tools).
Sortie 0 = OK, 2 = ignoré (jszip introuvable), 1 = échec. Le lecteur PDF (pdf.js) n'est pas testé ici : il vient d'un CDN."""
import os, sys, time, json, zipfile, base64, subprocess, tempfile, hashlib
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
JSZIP = os.environ.get('JSZIP', '/opt/npm-tools/node_modules/jszip/dist/jszip.min.js')
if not os.path.exists(JSZIP): print('ignoré : jszip introuvable (' + JSZIP + ')'); sys.exit(2)
SEED = open(os.path.join(os.path.dirname(__file__), 'seed.js')).read(); PORT = 8433
def pdf(text):
    s = 'BT /F1 18 Tf 40 100 Td (%s) Tj ET' % text; o = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
        '<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', '<</Length %d>>\nstream\n%s\nendstream' % (len(s), s), '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>']
    b = b'%PDF-1.4\n'; offs = []
    for i, x in enumerate(o): offs.append(len(b)); b += ('%d 0 obj\n%s\nendobj\n' % (i + 1, x)).encode()
    x = len(b); b += ('xref\n0 %d\n0000000000 65535 f \n' % (len(o) + 1)).encode() + ''.join('%010d 00000 n \n' % f for f in offs).encode()
    return b + ('trailer\n<</Size %d/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF' % (len(o) + 1, x)).encode()
PDFS = {'pdf_main': pdf('Cardigan vague - patron principal'), 'pdf_x1': pdf('Schema epaule'), 'pdf_x2': pdf('Errata')}
sha = lambda b: hashlib.sha256(b).hexdigest()
fails = []
def check(n, c, i=''):
    if not c: fails.append(n + (' : ' + str(i) if i else ''))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
URL = 'http://localhost:%d/index.html' % PORT
def route(r):
    u = r.request.url
    if u.startswith('http://localhost'): return r.continue_()
    if 'jszip' in u: return r.fulfill(path=JSZIP, content_type='application/javascript', headers={'access-control-allow-origin': '*'})
    return r.abort()
def newpage(b, seed):
    ctx = b.new_context(accept_downloads=True, service_workers='block', viewport={'width': 390, 'height': 900}); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if seed: pg.add_init_script("if(!localStorage.getItem('__seeded')){" + SEED + ";localStorage.setItem('__seeded','1')}")
    pg.route('**/*', route); pg.goto(URL); pg.wait_for_timeout(700); return pg, errs
PUT = """async (o) => { const db = await new Promise((ok, ko) => { const r = indexedDB.open('carnet_patrons_db', 1); r.onupgradeneeded = () => r.result.createObjectStore('blobs'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  await Promise.all(Object.entries(o).map(([k, b64]) => new Promise((ok, ko) => { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const t = db.transaction('blobs', 'readwrite'); t.objectStore('blobs').put(new Blob([bin], {type: 'application/pdf'}), k); t.oncomplete = ok; t.onerror = () => ko(t.error); })));
  db.close(); }"""
GET = """async (keys) => { const db = await new Promise((ok, ko) => { const r = indexedDB.open('carnet_patrons_db', 1); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); const out = {};
  for (const k of keys) { const bl = await new Promise((ok) => { const q = db.transaction('blobs').objectStore('blobs').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); });
    out[k] = bl ? btoa(String.fromCharCode(...new Uint8Array(await bl.arrayBuffer()))) : null; } db.close(); return out; }"""
settings = lambda pg: pg.locator('[data-act="tab"][data-v="set"]').first.evaluate('e=>e.click()')
try:
    tmp = tempfile.mkdtemp()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
        # 1) état de départ + 3 PDF, puis sauvegarde complète
        pg, errs = newpage(b, True)
        pg.evaluate(PUT, {k: base64.b64encode(v).decode() for k, v in PDFS.items()}); pg.reload(); pg.wait_for_timeout(800)
        # PDF multi-documents : la fiche du Cardigan propose le patron principal + 2 documents
        pg.locator('.dos-bottomnav [data-v="lib"]').evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        pg.locator('[data-act="grp"][data-v="all"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(300)
        vb = pg.locator('[data-act="viewPdf"][data-id="p3"]'); check('patron à 3 PDF : bouton « Voir le PDF »', vb.count() >= 1, vb.count())
        op = pg.locator('[data-act="open"][data-id="p3"]'); check('patron à 3 PDF : fiche détail', op.count() >= 1, op.count())
        if op.count() >= 1:
            op.first.evaluate('e=>e.click()'); pg.wait_for_timeout(500); pg.locator('[data-act="sub"][data-v="texte"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(400); txt = pg.evaluate("document.querySelector('#app').innerText")
            check('détail : documents « Schéma épaule » et « Errata » listés', 'Schéma épaule' in txt and 'Errata' in txt, txt[:200].replace(chr(10), ' / '))
            vd = pg.locator('[data-act="viewDoc"]'); check('détail : un bouton Ouvrir par document (2)', vd.count() == 2, vd.count())
        settings(pg); pg.wait_for_timeout(300)
        btn = pg.locator('[data-act="fullBackup"]').first; check('bouton sauvegarde complète', btn.count() == 1)
        btn.evaluate('e=>e.click()')
        pg.wait_for_selector('[data-act="backupDownload"]', timeout=60000, state='attached')
        with pg.expect_download(timeout=30000) as d: pg.locator('[data-act="backupDownload"]').first.evaluate('e=>e.click()')
        zp = os.path.join(tmp, 'sauvegarde.zip'); d.value.save_as(zp)
        z = zipfile.ZipFile(zp); names = z.namelist()
        check('ZIP : data.json', 'data.json' in names, names[:8])
        for k, v in PDFS.items(): check('ZIP : ' + k + ' identique', ('blobs/' + k) in names and sha(z.read('blobs/' + k)) == sha(v), k)
        data = json.loads(z.read('data.json')); n_pj, n_pat, n_doc = len(data['projects']), len(data['patterns']), len(data['docs'])
        check('ZIP : 3 projets', n_pj == 3, n_pj); check('ZIP : 3 patrons', n_pat == 3, n_pat)
        check('aucune erreur JS (sauvegarde)', not errs, errs); pg.context.close()
        # 2) appareil vierge : restauration
        pg, errs = newpage(b, False)
        check('appareil vierge : pas de projets', (pg.evaluate("localStorage.getItem('carnet.projects')") or '[]') in ('[]', 'null'))
        settings(pg); pg.wait_for_timeout(300)
        inp = pg.locator('#restoreIn, #restoreIn2'); check('champ de restauration', inp.count() >= 1)
        inp.first.set_input_files(zp); pg.wait_for_timeout(4000)
        pj = json.loads(pg.evaluate("localStorage.getItem('carnet.projects')") or '[]'); pat = json.loads(pg.evaluate("localStorage.getItem('carnet.patterns')") or '[]')
        check('restauré : 3 projets', len(pj) == n_pj, len(pj)); check('restauré : 3 patrons', len(pat) == n_pat, len(pat))
        check('restauré : stades conservés', sorted(x.get('stage') for x in pj) == sorted(x.get('stage') for x in data['projects']))
        got = pg.evaluate(GET, list(PDFS))
        for k, v in PDFS.items(): check('restauré : ' + k + ' identique', got.get(k) is not None and sha(base64.b64decode(got[k])) == sha(v), k)
        check('aucune erreur JS (restauration)', not errs, errs); pg.context.close(); b.close()
finally:
    srv.terminate()
if fails: print('\n'.join('  ✗ ' + f for f in fails)); sys.exit(1)
print('backup : ZIP complet (3 PDF) sauvegardé puis restauré à l\'identique')
