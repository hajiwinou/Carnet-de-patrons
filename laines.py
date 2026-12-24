#!/usr/bin/env python3
"""Ajoute des fiches LindeHobby à laines.json.  Usage : laines.py LIEN [LIEN…]"""
import html, json, re, sys, time, urllib.request

def lire(url):
    if not re.match(r'https://(www\.)?lindehobby\.be/', url):
        raise ValueError('pas un lien lindehobby.be')
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (knittingOS)', 'Accept-Language': 'fr'})
    return urllib.request.urlopen(req, timeout=60).read().decode('utf-8', 'replace')

def analyser(h, url):
    def un(motif):
        m = re.search(motif, h, re.S)
        return html.unescape(m.group(1)).replace('\xa0', ' ').strip() if m else ''
    nom = un(r'<h1[^>]*>(.*?)</h1>')
    marque = un(r'class="a-brand"[^>]*>([^<]+)<') or nom.split(' ')[0]
    if nom.lower().startswith(marque.lower() + ' '):
        nom = nom[len(marque) + 1:]
    infos = {}
    for ligne in un(r'property="og:description" content="([^"]*)"').split('\n'):
        k, _, v = ligne.partition(':')
        infos[k.strip().lower()] = v.strip()
    def info(*debuts):
        return next((v for k, v in infos.items() if k.startswith(debuts)), '')
    pid = (re.search(r'-p(\d+)', url) or [0, str(int(time.time()))])[1]
    couleurs, vues = [], set()
    for titre, img, pos in re.findall(r'<button type="button" data-v="\d+" title="[^"]*" aria-label="([^"]+)"[^>]*>\s*<span style="background-image:\s*url\(&quot;(.*?)&quot;\);\s*background-position:\s*([\d.]+% [\d.]+%)', h):
        titre, img = html.unescape(titre), html.unescape(img)
        if titre in vues or '/product-images/' not in img:
            continue
        vues.add(titre)
        couleurs.append({'id': f'lc{pid}_{len(couleurs)}', 'name': titre, 'sw': img,
                         'img': img.replace('small_product_image_thumb', 'product_info_main_thumb'), 'z': 0, 'p': pos})
    # les couleurs repliées (« +11 ») sont sous une autre forme
    for titre, img in re.findall(r'class="p27-swatch"[^>]*?aria-label="([^"]+)"[^>]*>\s*<img src="([^"]+)"', h):
        titre, img = html.unescape(titre), html.unescape(img)
        if titre not in vues and '/product-images/' in img:
            vues.add(titre)
            couleurs.append({'id': '', 'name': titre, 'sw': img, 'img': img.replace('small_product_image_thumb', 'product_info_main_thumb'),
                             'z': 0, 'p': couleurs[0]['p'] if couleurs else '65.4% 50%'})
    couleurs.sort(key=lambda c: c['name'])
    for i, c in enumerate(couleurs):
        c['id'] = f'lc{pid}_{i}'
    if not nom or not couleurs:
        raise ValueError('page non reconnue (nom ou couleurs introuvables)')
    prix = un(r'"price":\s*([\d.]+)')
    return marque, {'id': 'lylh' + pid, 'name': nom, 'wl': info('poids').replace('= env.', '·').replace('= env', '·'),
        'price': f'{float(prix):.2f} €'.replace('.', ',') if prix else '', 'desc': '',
        'comp': info('composition', 'matière', 'matériau'), 'needles': info('aiguilles'),
        'gauge': info('échantillon', 'jauge'), 'care': info('entretien', 'lav'), 'url': url.split('?')[0],
        'img': un(r'property="og:image" content="([^"]+)"').replace('fb_image_thumb', 'product_info_main_thumb'),
        'colors': couleurs}

def ajouter(d, marque, y):
    b = next((b for b in d['brands'] if b['name'].lower() == marque.lower()), None)
    if not b:
        b = {'id': 'lb' + re.sub(r'\W', '', marque.lower()), 'name': marque, 'img': ''}
        d['brands'].append(b)
    y['brand'] = b['id']
    for i, x in enumerate(d['yarns']):
        if x.get('url') == y['url']:
            y['id'] = x['id']
            d['yarns'][i] = y
            return
    d['yarns'].append(y)

if __name__ == '__main__':
    try:
        d = json.load(open('laines.json', encoding='utf-8'))
    except FileNotFoundError:
        d = {'v': 1, 'brands': [], 'yarns': []}
    ok, rate = 0, 0
    for url in re.findall(r'https://[^\s,]+', ' '.join(sys.argv[1:])):
        try:
            marque, y = analyser(lire(url), url)
            ajouter(d, marque, y)
            ok += 1
            print(f"OK {marque} {y['name']} : {len(y['colors'])} couleurs")
        except Exception as e:
            rate += 1
            print(f'ÉCHEC {url} : {e}')
    if ok:
        d['stamp'] = int(time.time() * 1000)
        json.dump(d, open('laines.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    sys.exit(1 if rate or not ok else 0)
