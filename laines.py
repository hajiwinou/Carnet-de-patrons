#!/usr/bin/env python3
"""Ajoute des fiches à laines.json : LindeHobby, Knitting for Olive, Sandnes Garn, Malabrigo, Isager, Holst.

Usage : laines.py LIEN [LIEN…]
        laines.py --test   vérifie que la boutique se lit encore (n'écrit rien)
"""
import html, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request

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
           'Regia', 'Rico Design', 'Rowan', 'Sandnes Garn', 'Scheepjes', 'Svarta Fåret', 'Viking', 'Yarn and Colors', 'Isager', 'Holst Garn']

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

# Knitting for Olive : une fiche par fil, une couleur par coloris (fiches techniques relevées sur la boutique).
KFO = 'https://knittingforolive.com'
_LAVAGE = 'Lavage à la main à l’eau froide, séchage à plat'
KFO_FILS = [  # (collection, nom, composition, poids, aiguilles, échantillon)
    ('knitting-for-olives-merino', 'Merino', '100 % laine mérinos sans mulesing', '50 g · 250 m', '3 mm', '28 m × 38 rangs = 10 cm'),
    ('knitting-for-olives-heavy-merino', 'Heavy Merino', '100 % laine mérinos sans mulesing', '50 g · 125 m', '4,5 mm', '18 m × 30 rangs = 10 cm'),
    ('knitting-for-olive-soft-silk-mohair', 'Soft Silk Mohair', '70 % mohair, 30 % soie', '25 g · 225 m', '', ''),
    ('knitting-for-olives-pure-silk', 'Pure Silk', '100 % soie', '50 g · 250 m', '3 mm', '28 m × 38 rangs = 10 cm'),
    ('knitting-for-olive-cottonmerino', 'Cotton Merino', '70 % coton biologique, 30 % mérinos', '50 g · 250 m', '3 mm', '28 m × 38 rangs = 10 cm'),
    ('knitting-for-olive-no-waste-wool', 'No Waste Wool', '50 % laine recyclée, 50 % mérinos', '50 g · 225 m', '3 mm', '28 m × 38 rangs = 10 cm'),
    ('compatible-cashmere', 'Compatible Cashmere', '100 % cachemire', '25 g · 150 m', '', ''),
]

def kfo_produits(collection):
    produits = []
    for page in range(1, 10):
        lot = json.loads(lire(f'{KFO}/fr/collections/{collection}/products.json?limit=250&page={page}'))['products']
        produits += lot
        if len(lot) < 250:
            break
    return produits

def kfo_fiche(collection, nom, comp, wl, needles, gauge):
    couleurs, prix = [], ''
    for p in kfo_produits(collection):
        if not p.get('images'):
            continue
        titre = p['title'].strip()
        teinte = titre.split(' - ', 1)[1] if ' - ' in titre else re.sub('(?i)^' + re.escape(nom) + r'\W*', '', titre)
        src = p['images'][0]['src']
        lien = src + ('&' if '?' in src else '?') + 'width='
        couleurs.append({'id': f"kfo{p['id']}", 'name': teinte, 'sw': lien + '160', 'img': lien + '800', 'z': 0, 'p': '50% 50%'})
        prix = prix or p['variants'][0]['price']
    if not couleurs:
        raise ValueError('aucune couleur trouvée')
    return {'id': 'kfo_' + collection, 'name': nom, 'wl': wl, 'price': f'{float(prix):.2f} €'.replace('.', ','), 'desc': '',
            'comp': comp, 'needles': needles, 'gauge': gauge, 'care': _LAVAGE,
            'url': f'{KFO}/fr/collections/{collection}', 'img': couleurs[0]['img'], 'colors': couleurs}

def ajouter_kfo(d, bilan):
    """Un lien Knitting for Olive ajoute ou met à jour tous leurs fils."""
    ok = 0
    for fil in KFO_FILS:
        try:
            y = kfo_fiche(*fil)
            ajouter(d, 'Knitting for Olive', y)
            ok += 1
            bilan.append(f"OK Knitting for Olive {y['name']} : {len(y['colors'])} couleurs")
        except Exception as e:
            bilan.append(f'ÉCHEC Knitting for Olive {fil[1]} : {e}')
        time.sleep(1)
    return ok

def lire(url):
    if not re.match(r'https://(www\.)?(lindehobby\.be|knittingforolive\.com|sandnes-garn\.com|sandnesgarn\.no|malabrigoyarn\.com|isagerstrik\.dk|holst-garn\.de)/', url):
        raise ValueError('boutique non prise en charge')
    url = urllib.parse.quote(url, safe=':/?&=%#+,()!@;~')  # Highland-Handgefärbt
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
    """Ajoute ou met à jour une fiche, sans jamais perdre ce qui était déjà lu."""
    ranger(d, marque, y)
    for i, x in enumerate(d['yarns']):
        if x.get('url') == y['url']:
            y['id'] = x['id']
            gardes = [k for k, v in x.items() if v and not y.get(k)]
            for k in gardes:
                y[k] = x[k]
            # la moitié des couleurs a disparu : plus probablement une page mal lue qu'un vrai retrait
            if len(y['colors']) * 2 < len(x.get('colors', [])):
                y['colors'] = x['colors']
                gardes.append('couleurs')
            d['yarns'][i] = y
            return gardes
    d['yarns'].append(y)
    return []

# --- Sandnes Garn, Malabrigo, Isager, Holst -----------------------------------
MAX_SITE = 8  # nouvelles laines par lancement quand on donne la page d'un site entier
SITES = r'https://(www\.)?(sandnes-garn\.com|sandnesgarn\.no|malabrigoyarn\.com|isagerstrik\.dk|holst-garn\.de)(/|$)'

def rendu(url):
    """Page après exécution du JavaScript (Chrome est déjà installé sur la machine de GitHub)."""
    chrome = next((c for c in (os.environ.get('CHROME'), 'google-chrome', 'chromium-browser', 'chromium') if c and shutil.which(c)), None)
    if not chrome:
        raise ValueError('Chrome introuvable : ce site ne se lit qu’avec un navigateur')
    r = subprocess.run([chrome, '--headless=new', '--no-sandbox', '--disable-gpu', '--virtual-time-budget=25000', '--dump-dom', url],
                       capture_output=True, timeout=120)
    return r.stdout.decode('utf-8', 'replace')

def texte(h):
    h = re.sub(r'(?s)<(script|style)\b.*?</\1>', '', h)
    h = re.sub(r'</?(strong|b|em|i|span|sup|a)\b[^>]*>', '', h)
    h = html.unescape(re.sub(r'<[^>]+>', '\n', h)).replace('\xa0', ' ')
    return '\n'.join(l.strip() for l in h.split('\n') if l.strip())

def trouve(motif, t, defaut=''):
    m = re.search(motif, t, re.S | re.I)
    return re.sub(r'\s+', ' ', m.group(1)).strip() if m else defaut

def attr(balise, nom):
    m = re.search(r'(?<![\w-])' + nom + r'\s*=\s*("([^"]*)"|\'([^\']*)\')', balise)
    return html.unescape(m.group(2) if m.group(2) is not None else m.group(3)) if m else ''

def meta(h, cle):
    for b in re.findall(r'<meta\b[^>]*>', h):
        if cle in (attr(b, 'property'), attr(b, 'name')):
            return attr(b, 'content')
    return ''

def identifiant(url):
    return re.sub(r'\W+', '', url.split('//', 1)[1].lower())[-48:]

def couleur(pid, i, nom, sw, img):
    return {'id': f'{pid}_{i}', 'name': nom, 'sw': sw, 'img': img, 'z': 0, 'p': '50% 50%'}

def fiche(url, nom, couleurs, **infos):
    if not nom or not couleurs:
        raise ValueError('page non reconnue (nom ou couleurs introuvables)')
    y = {'id': 'w' + identifiant(url), 'name': nom, 'wl': '', 'price': '', 'desc': '', 'comp': '', 'needles': '',
         'gauge': '', 'care': '', 'url': url, 'img': couleurs[0]['img'], 'colors': couleurs}
    y.update({k: v for k, v in infos.items() if v})
    return y

def malabrigo(url):
    h = rendu(url)
    nom = trouve(r'property="og:title" content="malabrigo - ([^"]+)"', h) or url.rstrip('/').split('/')[-1].replace('-', ' ').title()
    pid = 'mal' + identifiant(url)
    couleurs, vus, image, titre = [], set(), '', ''
    # dans l'ordre de la page : photo(s), nom de la couleur, code (ex. RIO455)
    for img, h_, code in re.findall(r'<img\b[^>]*?\ssrc="(https://images\.prismic\.io/[^"]+)"|<h[1-6][^>]*>(.*?)</h[1-6]>|>\s*([A-Z]{2,8}\d{2,4})\s*<', h, re.S):
        if img:
            image = html.unescape(img).split('?')[0]
        elif h_:
            titre = html.unescape(re.sub(r'<[^>]+>', '', h_)).strip().rstrip('*').strip()
        elif code not in vus and image and titre:
            vus.add(code)
            couleurs.append(couleur(pid, len(couleurs), titre, image + '?auto=format,compress&w=160', image + '?auto=format,compress&w=800'))
            image = titre = ''
    t = texte(h)
    champ = lambda k: trouve(k + r'\s*:\s*\n?([^\n]+)', t)
    m, g = trouve(r'Yardage/Meters\s*:[^\n]*?\((\d+)\s*met', t), trouve(r'Skein Weight\s*:\s*\n?(\d+)\s*gram', t)
    return 'Malabrigo', fiche(url, nom, couleurs, wl=f'{g} g · {m} m' if g and m else '', comp=champ('Content'),
                              needles=champ('Needle Size'), gauge=champ('Gauge'), care=champ('Care'))

def sandnes(url):
    h = lire(url)
    nom = html.unescape(re.sub(r'<[^>]+>', '', trouve(r'<h1[^>]*>(.*?)</h1>', h)))
    principale = meta(h, 'og:image')
    gamme = trouve(r'/(\d{4})\d{4}_', urllib.parse.unquote(principale))  # les 4 premiers chiffres = la qualité
    def couleurs_de(page):
        vus = {}
        brut = page.replace('\\/', '/').replace('\\u002F', '/')
        for u in re.findall(r'https://[^"\'\s?\\<>)]+/media/catalog/product/[^"\'\s?\\<>)]+', brut):
            fichier = urllib.parse.unquote(u.split('/')[-1])
            m = re.match(r'(\d{4})(\d{4})[_-]([^.]*)', fichier)
            if not m or (gamme and m.group(1) != gamme):
                continue
            teinte = re.sub(r'(?i)[_-]*(300\s*dpi|noste|nøste).*$', '', m.group(3))
            teinte = re.sub(r'[_-]+', ' ', teinte).strip().title()
            u = re.sub(r'/cache/[0-9a-f]+', '', u)
            if m.group(2) not in vus or 'noste' in fichier.lower():
                vus[m.group(2)] = (f'{m.group(2)} {teinte}'.strip(), u)
        return vus
    vus = couleurs_de(h)
    if len(vus) < 2:  # couleurs chargées par JavaScript
        try:
            vus.update(couleurs_de(rendu(url)))
        except (ValueError, OSError, subprocess.SubprocessError):
            pass
    pid = 'san' + identifiant(url)
    reduit = '?quality=90&fit=bounds&height={0}&width={0}'
    couleurs = [couleur(pid, i, n, u + reduit.format(200), u + reduit.format(900)) for i, (_, (n, u)) in enumerate(sorted(vus.items()))]
    t = texte(h)
    m = re.search(r'Yardage\s*:\s*(?:Approx\.?\s*)?(\d+)\s*met\w*\s*per\s*(\d+)\s*gram', t, re.I)
    aig = trouve(r'Needle no\.?\s*([\d.,]+)', t)
    prix, devise = meta(h, 'product:price:amount'), meta(h, 'product:price:currency')
    return 'Sandnes Garn', fiche(url, nom, couleurs, comp=meta(h, 'og:description'), wl=f'{m.group(2)} g · {m.group(1)} m' if m else '',
                                 needles=aig + ' mm' if aig else '', gauge=trouve(r'Knitting tension\s*:\s*([^\n]+)', t),
                                 price=f'{prix} {devise}'.strip() if prix else '')

def isager_variation(produit, attribut, valeur):
    donnees = urllib.parse.urlencode({'product_id': produit, attribut: valeur}).encode()
    req = urllib.request.Request('https://isagerstrik.dk/en/?wc-ajax=get_variation', data=donnees,
                                 headers={'User-Agent': 'Mozilla/5.0 (knittingOS)', 'X-Requested-With': 'XMLHttpRequest'})
    return json.loads(urllib.request.urlopen(req, timeout=60).read().decode('utf-8'))

def isager(url):
    h = lire(url)
    nom = html.unescape(re.sub(r'<[^>]+>', '', trouve(r'<h1[^>]*>(.*?)</h1>', h)))
    choix = None
    for sel, options in re.findall(r'(<select\b[^>]*>)(.*?)</select>', h, re.S):
        if re.search(r'colou?r|farve', attr(sel, 'data-attribute_name') or attr(sel, 'name'), re.I):
            choix = (attr(sel, 'data-attribute_name') or attr(sel, 'name'),
                     [(attr(b, 'value'), html.unescape(l).strip()) for b, l in re.findall(r'(<option\b[^>]*>)(.*?)</option>', options, re.S) if attr(b, 'value')])
            break
    forme = re.search(r'<form\b[^>]*data-product_variations[^>]*>', h)
    if not choix or not forme:
        raise ValueError('page non reconnue (choix des couleurs introuvable)')
    attribut, options = choix
    libelles = dict(options)
    try:
        variations = json.loads(attr(forme.group(0), 'data-product_variations'))
    except ValueError:
        variations = False
    if not variations:  # plus de 30 couleurs : la boutique les donne une par une
        variations = []
        for valeur, _ in options:
            v = isager_variation(attr(forme.group(0), 'data-product_id'), attribut, valeur)
            if v:
                v.setdefault('attributes', {})[attribut] = valeur
                variations.append(v)
            time.sleep(0.3)
    pid = 'isa' + identifiant(url)
    couleurs, prix = [], ''
    for v in variations:
        valeur = v.get('attributes', {}).get(attribut, '')
        photo = v.get('image') or {}
        grande = photo.get('src') or photo.get('full_src') or photo.get('url')
        if not grande:
            continue
        couleurs.append(couleur(pid, len(couleurs), libelles.get(valeur, valeur), photo.get('gallery_thumbnail_src') or photo.get('thumb_src') or grande, grande))
        prix = prix or v.get('display_price') or ''
    t = texte(h)
    m = re.search(r'Meterage\s*:\s*(\d+)\s*m in (\d+)\s*g', t, re.I)
    aig = trouve(r'([\d.,]+)\s*mm needles', t)
    return 'Isager', fiche(url, nom, couleurs, wl=f'{m.group(2)} g · {m.group(1)} m' if m else '',
                           comp=trouve(r'\n(\d+\s*%[^\n]+)', t), needles=aig + ' mm' if aig else '',
                           gauge=trouve(r'mm needles\s*=\s*([^\n]+)', t),
                           price=f'{float(prix):.2f} €'.replace('.', ',') if prix else '')

MATIERES = {'Schurwolle': 'laine vierge', 'Baumwolle': 'coton', 'Wolle': 'laine', 'Seide': 'soie', 'Alpaka': 'alpaga', 'Polyamid': 'polyamide', 'Polyacryl': 'acrylique'}

def holst_base(url):
    """Un lien de couleur -> la page du fil : /Garne/Marque/Fil."""
    p = urllib.parse.unquote(url.split('#')[0].split('?')[0]).split('/')
    if len(p) < 6 or p[3] != 'Garne':
        raise ValueError('donne la page d’un fil, par exemple holst-garn.de/Garne/Holst-Garn/Supersoft')
    return '/'.join(p[:6])

def holst_liens(page, base):
    """Liens des couleurs d'un fil, avec leur vignette quand elle est là."""
    o = {}
    for balise, dedans in re.findall(r'(<a\b[^>]*>)(.*?)</a>', page, re.S):
        u = urllib.parse.unquote(urllib.parse.urljoin('https://holst-garn.de/', attr(balise, 'href'))).split('#')[0]
        if '?' in u or not u.startswith(base + '/'):
            continue
        img = re.search(r'<img\b[^>]*>', dedans)
        src = (attr(img.group(0), 'data-src') or attr(img.group(0), 'data-original') or attr(img.group(0), 'src')) if img else ''
        if 'vorschau' not in src:
            src = ''
        o[u] = o.get(u) or (urllib.parse.urljoin('https://holst-garn.de/', src) if src else '')
    return o

def holst(url):
    base = holst_base(url)
    liens = holst_liens(lire(base), base)
    if not liens:
        raise ValueError('page non reconnue (aucune couleur)')
    premiere = lire(next(iter(liens)))
    for u, v in holst_liens(premiere, base).items():  # la page d'une couleur montre toutes les vignettes
        liens[u] = v or liens.get(u, '')
    marque, fil = [p.replace('-', ' ') for p in base.split('/')[4:6]]
    pid, couleurs = 'hol' + identifiant(base), []
    for u, vignette in liens.items():
        grande = ''
        try:
            page = lire(u)
            grande = trouve(r'((?:https://holst-garn\.de/|/)?image/produkt/[^"\'>]+?\.(?:jpe?g|png|webp))', page)
            time.sleep(0.3)
        except OSError:
            pass
        grande = urllib.parse.urljoin('https://holst-garn.de/', grande) if grande else vignette
        if grande:
            couleurs.append(couleur(pid, len(couleurs), u.split('/')[-1].replace('-', ' '), vignette or grande, grande))
    t = texte(premiere)
    comp = trouve(r'\nZusammensetzung\n([^\n]+)', t)
    for de, fr in MATIERES.items():
        comp = comp.replace(de, fr)
    m, g = trouve(r'\nLauflänge / \d+\s*g\n(\d+)', t), trouve(r'\nLauflänge / (\d+)\s*g', t)
    aig = trouve(r'\nNadelstärke\n([^\n]+)', t)
    gauge = trouve(r'\nMaschenprobe\n(.*?)\nNadelstärke', t).replace('fädig', 'brin(s)').replace('Maschen für 10cm', 'mailles = 10 cm').replace('Nadeln', 'aiguilles')
    prix = trouve(r'(\d+,\d\d)\s*€\s*\n?[^\n]*pro 1 kg', t)
    return marque, fiche(base, fil, couleurs, wl=f'{g} g · {m} m' if g and m else '', comp=comp, needles=aig + ' mm' if aig else '',
                         gauge=gauge, price=prix + ' €' if prix else '')

def site_liste(url):
    """Page d'accueil ou liste d'un site -> ses fils. None si le lien est déjà un fil."""
    u = url.split('#')[0].split('?')[0].rstrip('/')
    chemin = re.sub(r'https://[^/]+', '', u)
    if 'malabrigoyarn' in u and chemin in ('', '/yarns'):
        return list(dict.fromkeys('https://malabrigoyarn.com' + x for x in re.findall(r'href="(?:https://malabrigoyarn\.com)?(/yarns/[\w-]+)"', rendu(u + '/'))))
    if 'sandnes' in u and chemin in ('', '/yarn'):
        page = lire('https://www.sandnes-garn.com/yarn')
        return list(dict.fromkeys(attr(b, 'href') for b in re.findall(r'<a\b[^>]*product-item[^>]*>', page) if attr(b, 'href').startswith('https://')))
    if 'isagerstrik' in u and (chemin in ('', '/en') or 'product-category' in chemin):
        page = lire('https://isagerstrik.dk/en/product-category/isager-yarn/')
        return list(dict.fromkeys(re.findall(r'href="(https://isagerstrik\.dk/en/product/[\w-]+/)"', page)))
    if 'holst-garn' in u and chemin in ('', '/index.php'):
        page = lire('https://holst-garn.de/')
        fils = re.findall(r'href="(?:https://holst-garn\.de)?/?(Garne/Holst-Garn/[^"/?#]+)"', page)
        return list(dict.fromkeys('https://holst-garn.de/' + f for f in fils if not re.search(r'Konen|Farbkarten|Shade-Bag', f)))
    return None

def ajouter_sites(d, liens, connus, bilan):
    ok = rate = 0
    lecteurs = (('malabrigoyarn', malabrigo), ('sandnes', sandnes), ('isagerstrik', isager), ('holst-garn', holst))
    a_lire = []
    for url in liens:
        try:
            liste = site_liste(url)
            if liste is None:
                a_lire.append(url)
                continue
            neuves = [u for u in liste if u not in connus and u.rstrip('/') not in connus]
            if not liste:
                raise ValueError('aucun fil trouvé sur cette page')
            bilan.append(f'OK site : {len(neuves)} nouvelles laines' + (f', {MAX_SITE} ajoutées, relance pour la suite' if len(neuves) > MAX_SITE else ''))
            a_lire += neuves[:MAX_SITE]
        except Exception as e:
            rate += 1
            bilan.append(f'ÉCHEC {url} : {e}')
    for url in a_lire:
        url = url.split('#')[0].split('?')[0]
        try:
            marque, y = next(f for cle, f in lecteurs if cle in url)(url)
            ajouter(d, marque, y)
            ok += 1
            bilan.append(f"OK {marque} {y['name']} : {len(y['colors'])} couleurs")
            if len(y['colors']) < 2:
                bilan.append('ATTENTION : une seule couleur lue, envoie ce bilan pour adapter le robot')
            vides = [k for k in ('wl', 'comp', 'needles', 'gauge') if not y[k]]
            if vides:
                bilan.append('ATTENTION : infos manquantes : ' + ', '.join(vides))
        except Exception as e:
            rate += 1
            bilan.append(f'ÉCHEC {url} : {e}')
    return ok, rate

def tester():
    """Relit 3 fiches déjà connues ; échoue si aucune n'est comprise."""
    d = json.load(open('laines.json', encoding='utf-8'))
    urls = [y['url'] for y in d['yarns'] if re.search(r'lindehobby\.be/.*-p\d+$', y.get('url') or '')][-3:]
    for url in urls:
        try:
            _, y = analyser(lire(url), url)
            if all(y[k] for k in ('wl', 'price', 'comp', 'img')):
                print(f"OK {y['name']}")
                return 0
            print(f'INCOMPLET {url}')
        except Exception as e:
            print(f'ÉCHEC {url} : {e}')
    if not urls:
        print('Aucune fiche à vérifier.')
        return 0
    print('LindeHobby ne se lit plus correctement : il faut adapter laines.py.')
    return 1

if __name__ == '__main__':
    if sys.argv[1:] == ['--test']:
        sys.exit(tester())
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
    liens = re.findall(r'https://[^\s,]+', ' '.join(sys.argv[1:]))
    if any('knittingforolive.com' in u for u in liens):
        ok += ajouter_kfo(d, bilan)
        liens = [u for u in liens if 'knittingforolive.com' not in u]
    sites = [u for u in liens if re.match(SITES, u)]
    if sites:
        n, r = ajouter_sites(d, sites, connus, bilan)
        ok, rate = ok + n, rate + r
        liens = [u for u in liens if u not in sites]
    for url in developper(liens, connus, bilan, auto):
        try:
            page = lire(url)
            marque, y = analyser(page, url)
            gardes = ajouter(d, marque, y)
            ok += 1
            time.sleep(1)
            bilan.append(f"OK {marque} {y['name']} : {len(y['colors'])} couleurs")
            if gardes:
                bilan.append('ATTENTION : mal relu, ancienne valeur gardée : ' + ', '.join(gardes))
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
    if not ok and (rate or pas_laines):
        bilan.append('ÉCHEC : aucune page lue. la boutique est peut-être en panne ou a changé sa présentation : '
                     'envoie ce bilan et le lien pour faire adapter le robot.')
    if not bilan:
        bilan.append('ÉCHEC : aucun lien de boutique trouvé')
    print('\n'.join(bilan))
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as s:
            s.write(''.join(f'- {l}\n' for l in bilan))
    # échec seulement si rien n'a pu être lu (ou aucun lien)
    sys.exit(1 if not ok and (rate or pas_laines or bilan[0].startswith('ÉCHEC')) else 0)
