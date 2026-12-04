#!/usr/bin/env python3
"""Patch 86 : retire des anciennes feuilles les règles réservées aux thèmes ANCIENS « dreamos » et « dark ».
Ces thèmes ne peuvent plus être activés : applyAppearance() pose toujours data-theme = l'un des 6 thèmes actuels (retour anticipé).
Une règle est supprimée seulement si TOUS ses sélecteurs visent data-theme="dreamos" ou "dark" ; @media/@supports vidés sont retirés.
Usage : python3 tools/css-prune-theme.py <dossier-projet> [--write]  (sans --write : simulation)"""
import sys, re, os
root = os.path.abspath(sys.argv[1]); write = '--write' in sys.argv
DEAD = re.compile(r'data-theme\s*=\s*["\']?(dreamos|dark)["\']?')
def split_blocks(t, i=0, end=None):
    """Découpe t[i:end] en éléments de premier niveau : (début, fin, tête, corps_ou_None). Gère commentaires et chaînes."""
    out = []; n = len(t) if end is None else end; start = i; k = i
    while k < n:
        c = t[k]
        if c == '/' and t[k:k+2] == '/*':
            e = t.find('*/', k + 2); k = (n if e < 0 else e + 2); continue
        if c in '"\'':
            q = c; k += 1
            while k < n and t[k] != q: k += 2 if t[k] == '\\' else 1
            k += 1; continue
        if c == ';':
            out.append((start, k + 1, t[start:k].strip(), None)); start = k + 1
        elif c == '{':
            head_end = k; depth = 1; k += 1
            while k < n and depth:
                d = t[k]
                if d == '/' and t[k:k+2] == '/*': e = t.find('*/', k + 2); k = n if e < 0 else e + 2; continue
                if d in '"\'':
                    q = d; k += 1
                    while k < n and t[k] != q: k += 2 if t[k] == '\\' else 1
                if d == '{': depth += 1
                elif d == '}': depth -= 1
                k += 1
            out.append((start, k, t[start:head_end].strip(), (head_end + 1, k - 1))); start = k; continue
        k += 1
    return out
def strip_comments(s): return re.sub(r'/\*.*?\*/', '', s, flags=re.S).strip()
def selectors(head): return [x.strip() for x in strip_comments(head).split(',') if x.strip()]
def prune(t, i=0, end=None):
    """Renvoie (nouveau_texte, octets_retirés, règles_retirées) pour t[i:end]."""
    res = []; last = i; removed = 0; count = 0; n = len(t) if end is None else end
    for a, b, head, body in split_blocks(t, i, n):
        h = strip_comments(head)
        if body is None: continue
        if h.startswith('@keyframes') or h.startswith('@font-face') or not h: continue
        if h.startswith('@'):   # @media / @supports : élaguer l'intérieur
            inner, rm, c = prune(t, body[0], body[1])
            if rm:
                if not strip_comments(inner):   # bloc vidé
                    res.append(t[last:a]); last = b; removed += b - a; count += c
                else:
                    res.append(t[last:body[0]]); res.append(inner); last = body[1]; removed += rm; count += c
        else:
            sels = selectors(head)
            if sels and all(DEAD.search(s) for s in sels):
                res.append(t[last:a]); last = b; removed += b - a; count += 1
    res.append(t[last:n]); return ''.join(res), removed, count
tot = 0
for name in ['styles.css', 'styles-late.css', 'themes/bliss.css']:
    p = os.path.join(root, name); t = open(p, encoding='utf8').read(); new, rm, c = prune(t)
    new = re.sub(r'\n{3,}', '\n\n', new); tot += rm
    print('%-18s %6d -> %6d octets  (%d règles retirées)' % (name, len(t.encode()), len(new.encode()), c))
    if write: open(p, 'w', encoding='utf8').write(new)
print('total retiré :', tot, 'octets', '(écrit)' if write else '(simulation)')
