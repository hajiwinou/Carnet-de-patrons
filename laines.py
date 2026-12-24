#!/usr/bin/env python3
"""Ajoute des fiches LindeHobby à laines.json.  Usage : laines.py LIEN [LIEN…]"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

# Traductions ratées de la boutique (danois « sort » = noir, « lilla » = violet).
CORRECTIONS = {'trier': 'Noir', 'petit': 'Violet'}

def corriger(nom):
    m = re.match(r'(.*?\d+\s+)(.+)$', nom)
    if m and m.group(2).strip().lower() in CORRECTIONS:
        return m.group(1) + CORRECTIONS[m.group(2).strip().lower()]
    return nom

def poids(texte):
    """« 50 g = environ 106 mètres » -> « 50 g · 106 mètres »."""
    return re.sub(r'\s*=\s*(?:environ\b|env\b\.?|ca\b\.?)?\s*', ' · ', re.sub(r'(\d)g\b', r'\1 g', texte))

MARQUES = ['BC Garn', 'Cewec', 'Dale Garn', 'DMC', 'DROPS', 'Du Store Alpakka', 'Erika Knight', 'Gjestal', 'Go Handmade',
           'Hjertegarn', 'Hoooked', 'Ístex', 'Järbo', 'Katia', 'Kremke Soul Wool', 'Lammy', 'Lana Grossa', 'Lang Yarns', 'LindeHobby',
           'Lion Brand', 'Malabrigo', 'Manos del Uruguay', 'Mayflower', 'Natural Club', 'Navia', 'ONION', 'Opal', 'Permin', 'Phildar',
           'Regia', 'Rico Design', 'Rowan', 'Sandnes Garn', 'Scheepjes', 'Svarta Fåret', 'Viking', 'Yarn and Colors']

def trouver_marque(nom, h=''):
    for m in sorted(MARQUES, key=len, reverse=True):
        if nom.lower().startswith(m.lower() + ' '):
            return m
    # les <script> de la page contiennent des modèles du genre ' + esc(brand) + ' : on les ignore
    m = re.search(r'class="a-brand"[^>]*>([^<]+)<', re.sub(r'<script.*?</script>', '', h, flags=re.S))
    if m and 'esc(' not in m.group(1) and m.group(1).strip():
        return html.unescape(m.group(1)).strip()
    return nom.split(' ')[0]

def reparer(d):
    """Corrige les fiches déjà enregistrées : marque cassée et noms de couleurs."""
    avant = json.dumps(d, sort_keys=True)
    casses = {b['id'] for b in d['brands'] if 'esc(' in b['name']}
    d['brands'] = [b for b in d['brands'] if b['id'] not in casses]
    for y in d['yarns']:
        if y.get('brand') in casses:
            marque = trouver_marque(y['name'])
            if y['name'].lower().startswith(marque.lower() + ' '):
                y['name'] = y['name'][len(marque) + 1:]
            ranger(d, marque, y)
        for c in y['colors']:
            c['name'] = corriger(c['name'])
    return json.dumps(d, sort_keys=True) != avant

def ranger(d, marque, y):
    b = next((b for b in d['brands'] if b['name'].lower() == marque.lower()), None)
    if not b:
        b = {'id': 'lb' + re.sub(r'\W', '', marque.lower()), 'name': marque, 'img': ''}
        d['brands'].append(b)
    y['brand'] = b['id']

def lire(url):
    if not re.match(r'https://(www\.)?lindehobby\.be/', url):
        raise ValueError('pas un lien lindehobby.be')
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (knittingOS)', 'Accept-Language': 'fr'})
    for essai in (1, 2, 3):
        try:
            return urllib.request.urlopen(req, timeout=60).read().decode('utf-8', 'replace')
        except OSError:
            if essai == 3:
                raise
            time.sleep(5 * essai)

def analyser(h, url):
    def un(motif):
        m = re.search(motif, h, re.S)
        return html.unescape(m.group(1)).replace('\xa0', ' ').strip() if m else ''
    nom = un(r'<h1[^>]*>(.*?)</h1>')
    marque = trouver_marque(nom, h)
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
        c['name'] = corriger(c['name'])
        c['id'] = f'lc{pid}_{i}'
    if not nom or not couleurs:
        raise ValueError('page non reconnue (nom ou couleurs introuvables)')
    prix = un(r'"price":\s*([\d.]+)')
    return marque, {'id': 'lylh' + pid, 'name': nom, 'wl': poids(info('poids')),
        'price': f'{float(prix):.2f} €'.replace('.', ',') if prix else '', 'desc': '',
        'comp': info('composition', 'contenu', 'contenance', 'matière', 'matériau'), 'needles': info('aiguilles'),
        'gauge': info('échantillon', 'jauge'), 'care': info('entretien', 'lav'), 'url': url.split('#')[0].split('?')[0],
        'img': un(r'property="og:image" content="([^"]+)"').replace('fb_image_thumb', 'product_info_main_thumb'),
        'colors': couleurs}

MAX_MARQUE = 40  # nouvelles laines par lancement

def liens_marque(url, connus):
    """Lien d'une page de marque -> les fiches pas encore enregistrées."""
    base = url.split('#')[0].split('?')[0].rstrip('/') + '/'
    slug = re.sub(r'-\d+$', '', base.split('/')[-2]) + '-'
    a_voir, vues, fiches = [base], set(), []
    while a_voir and len(vues) < 30:
        u = a_voir.pop(0)
        if u in vues:
            continue
        vues.add(u)
        for h in re.findall(r'href="([^"]+)"', lire(u)):
            v = urllib.parse.urljoin(u, html.unescape(h)).split('#')[0]
            if v.startswith(base + '?'):
                a_voir.append(v)
                continue
            v = v.split('?')[0]
            if re.match(r'https://(www\.)?lindehobby\.be/', v) and re.search(r'-p\d+$', v) \
                    and v.split('/')[-1].startswith(slug) and v not in connus and v not in fiches:
                fiches.append(v)
    return fiches

def developper(liens, connus, bilan, auto):
    for url in liens:
        if re.search(r'-p\d+', url):
            yield url
            continue
        try:
            fiches = liens_marque(url, connus)
        except Exception as e:
            bilan.append(f'ÉCHEC {url} : {e}')
            continue
        bilan.append(f'OK marque : {len(fiches)} nouvelles laines trouvées'
                     + (f', {MAX_MARQUE} ajoutées, relance pour la suite' if len(fiches) > MAX_MARQUE else ''))
        auto.update(fiches)
        yield from fiches[:MAX_MARQUE]

def ajouter(d, marque, y):
    ranger(d, marque, y)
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
    ok, rate, bilan = 0, 0, []
    repare = reparer(d)
    if repare:
        bilan.append('OK anciennes fiches réparées')
    connus = {y.get('url') for y in d['yarns']} | set(d.get('ignores', []))
    auto, pas_laines = set(), []
    for url in developper(re.findall(r'https://[^\s,]+', ' '.join(sys.argv[1:])), connus, bilan, auto):
        try:
            page = lire(url)
            marque, y = analyser(page, url)
            ajouter(d, marque, y)
            ok += 1
            time.sleep(1)
            bilan.append(f"OK {marque} {y['name']} : {len(y['colors'])} couleurs")
            annonce = re.search(r'(\d+)\s*couleurs\s*·\s*tout voir', page)
            if annonce and int(annonce.group(1)) != len(y['colors']):
                bilan.append(f"ATTENTION : la page annonce {annonce.group(1)} couleurs")
            vides = [k for k in ('wl', 'price', 'comp', 'needles', 'gauge', 'care', 'img') if not y[k]]
            if vides:
                bilan.append('ATTENTION : infos manquantes : ' + ', '.join(vides))
        except ValueError as e:
            if url in auto:
                pas_laines.append(url)
                bilan.append(f'IGNORÉ (pas une laine) {url}')
            else:
                rate += 1
                bilan.append(f'ÉCHEC {url} : {e}')
        except Exception as e:
            rate += 1
            bilan.append(f'ÉCHEC {url} : {e}')
    # on ne retient les pages ignorées que si la lecture marche (sinon le site a peut-être changé)
    if ok and pas_laines:
        d['ignores'] = sorted(set(d.get('ignores', [])) | set(pas_laines))
    if ok or repare:
        d['stamp'] = int(time.time() * 1000)
        json.dump(d, open('laines.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    if not bilan:
        bilan.append('ÉCHEC : aucun lien https://lindehobby.be trouvé')
    print('\n'.join(bilan))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as s:
            s.write(''.join(f'- {l}\n' for l in bilan))
    # échec seulement si rien n'a pu être lu (ou aucun lien)
    sys.exit(1 if not ok and (rate or pas_laines or bilan[0].startswith('ÉCHEC')) else 0)
