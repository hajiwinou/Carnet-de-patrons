#!/usr/bin/env python3
"""Jalon 8 : retire d'un CSS les règles mesurées « jamais utilisées » (voir css-coverage.py), sauf familles protégées (écrans non parcourus).
Usage : python3 tools/css-prune.py <css-cov.json> <dossier-projet> [--write]"""
import sys, json, re
cov = json.load(open(sys.argv[1])); root = sys.argv[2]; write = '--write' in sys.argv
only = re.compile(sys.argv[sys.argv.index('--only') + 1], re.I) if '--only' in sys.argv else None
PROTECT = re.compile(r'#viewer|#vrc|#vscroll|#dlg|#dupe|#toast|#pdf|#busy|vhead|vtools|vrc|viewer|toast|busy|spinner|overlay|modal|sheet|dlg|dupe|island|wip-|offline|install|update|lock|pw-|password|:root|^body|^html|^\*|@font-face|@keyframes|@import|:hover|:focus|:active|:disabled|:checked|::|print|prefers-|\[hidden\]|\.hidden|\[disabled\]|sr-only|skip|\.pdf|\.pg\b|textlayer|wallpaper|error|empty|\.ok\b|\.bad\b|\.warn\b|\.note\b|\.dot\b|\.badge\b|\.pill\b|ai-|prov|\.sync|\.bk|backup|safety|recover|\.log\b', re.I)
for name, r in cov.items():
    path = root + '/' + name
    t = open(path).read(); cut = []; kept = 0
    for x in sorted(r['unused_rules'], key=lambda x: -x['start']):
        if only is not None:
            if not only.search(x['head']): continue
        elif PROTECT.search(x['head']): kept += 1; continue
        cut.append(x)
    freed = sum(x['size'] for x in cut)
    print(name, 'supprimables', len(cut), 'octets', freed, 'protégées', kept)
    if write:
        for x in cut: t = t[:x['start']] + t[x['end']:]
        open(path, 'w').write(t)
