#!/usr/bin/env python3
"""Audit mesuré de l'ancien CSS (Jalon 8) : quelles règles de styles.css / styles-late.css / themes.css sont réellement utilisées par Bliss.
Usage : python3 tools/css-coverage.py <dossier-projet> <seed.js> [sortie.json]
Limites : les états :hover/:focus/:active/:disabled, @media print et les écrans non parcourus ne sont pas vus => règles listées « à garder (état) »."""
import sys, json, subprocess, time, re, os
from playwright.sync_api import sync_playwright
ROOT = sys.argv[1]; SEED = open(sys.argv[2]).read(); OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/css-cov.json'
PORT = 8391
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
TABS = ['lib', 'pj', 'idea', 'calc', 'doc', 'add', 'set', 'fav', 'find']
def click(sel): return "var e=document.querySelector(%s);if(e)e.click();" % json.dumps(sel)
SCEN = [click('[data-act="tab"][data-v="%s"]' % t) for t in TABS]
SCEN += [click('[data-act="tab"][data-v="calc"]') + "setTimeout(function(){" + click('[data-act="toolSub"][data-v="%s"]' % v) + "},150)" for v in ['calc', 'short', 'conv', 'rule3', 'grid', 'ig', 'photo']]
SCEN += ["document.querySelectorAll('[data-act=\"toggleGrp\"]').forEach(function(b){b.click()});setTimeout(function(){var b=[].slice.call(document.querySelectorAll('[data-act=\"open\"]'))[0];if(b)b.click();setTimeout(function(){var s=document.querySelector('[data-act=\"sub\"][data-v=\"%s\"]');if(s)s.click()},200)},300)" % v for v in ['fiche', 'photos', 'texte', 'gest']]
SCEN += ["document.querySelectorAll('[data-act=\"toggleGrp\"]').forEach(function(b){b.click()});setTimeout(function(){var b=document.querySelector('[data-act=\"open\"]');if(b)b.click();setTimeout(function(){" + click('[data-act="toggleEdit"]') + "},200)},300)"]
SCEN += [click('[data-act="tab"][data-v="pj"]') + "setTimeout(function(){" + click('[data-act="openPj"]') + "},200)"]
SCEN += [click('[data-act="tab"][data-v="idea"]') + "setTimeout(function(){" + click('[data-act="ideaNew"]') + click('[data-act="addIdea"]') + "},200)"]
SCEN += [click('[data-act="tab"][data-v="lib"]') + "setTimeout(function(){" + click('[data-act="grp"][data-v="folder"]') + click('[data-act="folderOpen"]') + "},200)"]
SCEN += [click('[data-act="tab"][data-v="add"]') + "setTimeout(function(){" + click('[data-act="delAsk"]') + "},200)"]
used = {}; texts = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w, h in [(390, 844), (834, 1112), (1280, 800)]:
        for q in ['', '?bliss=0'] if os.environ.get('LEGACY') else ['']:
            for i, st in enumerate(SCEN):
                ctx = b.new_context(viewport={'width': w, 'height': h}); pg = ctx.new_page()
                pg.add_init_script(SEED); pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
                cdp = ctx.new_cdp_session(pg); sheets = {}
                cdp.on('CSS.styleSheetAdded', lambda ev: sheets.__setitem__(ev['header']['styleSheetId'], ev['header']['sourceURL']))
                cdp.send('DOM.enable'); cdp.send('CSS.enable'); cdp.send('CSS.startRuleUsageTracking')
                try:
                    pg.goto('http://localhost:%d/index.html%s' % (PORT, q), wait_until='domcontentloaded'); pg.wait_for_timeout(700)
                    pg.evaluate("function(){" + st + "}"); pg.wait_for_timeout(500)
                except Exception as e: pass
                try:
                    ru = cdp.send('CSS.stopRuleUsageTracking')['ruleUsage']
                    for r in ru:
                        sid = r['styleSheetId']; u = sheets.get(sid, '').split('/')[-1].split('?')[0]
                        if not u.endswith('.css'): continue
                        if u not in texts:
                            try: texts[u] = cdp.send('CSS.getStyleSheetText', {'styleSheetId': sid})['text']
                            except Exception: continue
                        s2 = used.setdefault(u, set())
                        if r['used']: s2.update([r['startOffset']])
                except Exception: pass
                ctx.close()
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
