#!/usr/bin/env python3
"""Audit de contraste (WCAG) : 6 thèmes × scénarios. Usage : python3 tools/contrast-audit.py <projet> <seed.js> <sortie.json> [largeur]"""
import sys, os, json, io
src = open(os.path.join(os.path.dirname(__file__), 'css-coverage.py')).read()
ROOT, SEEDF, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; W = int(sys.argv[4]) if len(sys.argv) > 4 else 390
head = src.split("used = {}; texts = {}")[0].replace("ROOT = sys.argv[1]; SEED = open(sys.argv[2]).read(); OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/css-cov.json'", "SEED = open(SEEDF).read()").replace("PORT = 8391", "PORT = 8393")
exec(head)
from playwright.sync_api import sync_playwright
from PIL import Image
THEMES = ['bliss', 'baroque', 'aero', 'pearl', 'ethereal', 'circus']
JS = """() => { const out=[]; const sy=window.scrollY;
 const P=c=>{const m=c.match(/[\\d.]+/g).map(Number);return {r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(w.nextNode()){const n=w.currentNode; const t=n.textContent.trim(); if(!t) continue; const e=n.parentElement; if(!e||e.closest('script,style,svg')) continue;
  const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0) continue;
  const r=document.createRange(); r.selectNodeContents(n); const b=r.getBoundingClientRect(); if(b.width<2||b.height<2) continue;
  let bg=null, el=e, img=false; while(el){const s=getComputedStyle(el); const c=P(s.backgroundColor); if(s.backgroundImage!=='none'){img=true;break} if(c.a>=.95){bg=c;break} el=el.parentElement}
  let path=[]; for(let x=e;x&&path.length<3;x=x.parentElement) path.push(x.tagName.toLowerCase()+(x.className&&typeof x.className==='string'?'.'+x.className.trim().split(/\\s+/)[0]:''));
  out.push({t:t.slice(0,40),c:P(cs.color),bg:img?null:bg,img:img,x:b.x,y:b.y+sy,w:b.width,h:b.height,fs:parseFloat(cs.fontSize),fw:+cs.fontWeight,p:path.reverse().join('>')});}
 return out; }"""
def lum(c):
    f = lambda v: (v/255)/12.92 if v/255 <= .03928 else (((v/255)+.055)/1.055)**2.4
    return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2])
def ratio(a, b):
    la, lb = lum(a), lum(b); hi, lo = max(la, lb), min(la, lb); return (hi+.05)/(lo+.05)
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for th in THEMES:
        bad = {}; n = 0
        for i, st in enumerate(SCEN):
            ctx = br.new_context(viewport={'width': W, 'height': 844}); pg = ctx.new_page()
            pg.add_init_script(SEED); pg.add_init_script("localStorage.setItem('carnet.themeId', JSON.stringify('%s'))" % th)
            pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
            pg.add_init_script("Date.now=function(){return 1700000000000};Math.random=function(){return .5};")
            try:
                pg.goto('http://localhost:%d/index.html' % PORT, wait_until='domcontentloaded'); pg.wait_for_timeout(600)
                pg.evaluate("function(){" + st + "}"); pg.wait_for_timeout(500)
                pg.add_style_tag(content='*{animation:none!important;transition:none!important;caret-color:transparent!important}')
                items = pg.evaluate(JS); im = Image.open(io.BytesIO(pg.screenshot(full_page=True))).convert('RGB')
                for it in items:
                    fg = (it['c']['r'], it['c']['g'], it['c']['b'])
                    if it['bg']: bgc = (it['bg']['r'], it['bg']['g'], it['bg']['b'])
                    else:
                        x0, y0 = int(max(0, it['x'])), int(max(0, it['y'])); x1, y1 = int(min(im.width-1, it['x']+it['w'])), int(min(im.height-1, it['y']+it['h']))
                        if x1 <= x0 or y1 <= y0: continue
                        ring = []
                        for yy in (y0 - 3, y0 - 2, y1 + 2, y1 + 3):
                            if 0 <= yy < im.height: ring += [im.getpixel((xx, yy)) for xx in range(x0, x1, 2)]
                        for xx in (x0 - 3, x1 + 3):
                            if 0 <= xx < im.width: ring += [im.getpixel((xx, yy)) for yy in range(y0, y1, 2)]
                        if not ring: continue
                        ring.sort(key=lum); bgc = ring[len(ring)//2]
                    n += 1; r = ratio(fg, bgc); big = it['fs'] >= 24 or (it['fs'] >= 18.66 and it['fw'] >= 700)
                    if r < (3 if big else 4.5):
                        k = it['p'] + '|' + it['t']; bad.setdefault(k, {'ratio': round(r, 2), 'scen': [], 'fs': it['fs']})['scen'].append(i)
            except Exception as e: print('err', th, i, str(e)[:80])
            ctx.close()
        res[th] = {'checked': n, 'bad': sorted(((k, v['ratio'], v['fs'], v['scen'][:3]) for k, v in bad.items()), key=lambda x: x[1])}
        print(th, n, len(bad), flush=True)
    br.close()
srv.terminate()
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
