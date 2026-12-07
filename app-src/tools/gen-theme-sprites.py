#!/usr/bin/env python3
"""Génère icones/themes/sprite-<thème>.svg à partir de icones/icones-sprite.svg :
style de trait propre au thème + icônes clés redessinées. Relancer après modification."""
import re, os
root = os.path.join(os.path.dirname(__file__), '..')
base = open(os.path.join(root, 'icones/icones-sprite.svg'), encoding='utf-8').read()
F = 'style="fill:var(--ic-fill,#eea7cb)"'
W = 'stroke="#fff" opacity=".85"'
def f(d, extra=''): return f'<path d="{d}" {F} {extra}/>'
STYLE = {  # trait, extrémités, jointures
  'baroque': ('2.3', 'butt', 'miter'), 'aero': ('2.2', 'round', 'round'),
  'ethereal': ('1.6', 'round', 'round'), 'circus': ('3', 'round', 'round')}
ICONS = {
 'baroque': {
  'folder': f('M5 5h18a3 3 0 0 1 3 3v19H8a3 3 0 0 1-3-3z') + '<path d="M5 24a3 3 0 0 1 3-3h18M12 10h8M12 14h8"/>',
  'wip': f('M4 24l2-12 6 6 4-9 4 9 6-6 2 12z') + '<path d="M4 28h24"/>',
  'pin': f('M16 28C6 21 3 15 6 10c3-4 8-3 10 1 2-4 7-5 10-1 3 5 0 11-10 18z') + '<path d="M16 2v3M8 4l1.500 2.500M24 4l-1.500 2.500M2 14l3 1M30 14l-3 1"/>',
  'calc': f('M4 5h24v22H4z') + '<path d="M4 12h24M4 20h24"/><circle cx="9" cy="8.5" r="1.5"/><circle cx="14" cy="8.5" r="1.5"/><circle cx="20" cy="16" r="1.5"/><circle cx="15" cy="16" r="1.5"/><circle cx="12" cy="23.5" r="1.5"/><circle cx="18" cy="23.5" r="1.5"/>',
  'sun': '<circle cx="16" cy="16" r="6" '+F+'/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3.5 3.5M22.5 22.5L26 26M26 6l-3.5 3.5M9.5 22.5L6 26"/>',
  'search': '<circle cx="13" cy="13" r="8" '+F+'/><path d="M19 19l9 9M24 28l4-4"/>',
  'star': f('M16 2l3.5 8.5L28 8l-2.5 8.5L30 20l-8.5 1L20 30l-4-6-4 6-1.5-9L2 20l4.5-3.5L4 8l8.5 2.5z'),
  'doc': f('M8 4h16v20a4 4 0 0 0 4 4H12a4 4 0 0 1-4-4z') + '<path d="M12 10h8M12 15h8M12 20h6"/>',
  'chrono': '<circle cx="16" cy="18" r="10" '+F+'/><path d="M16 18v-5M16 18l4 2M13 4h6M16 4v4"/>'},
 'aero': {
  'folder': f('M3 8h9l3 3h14v16H3z') + f'<path d="M6 15h20" {W}/>'.replace(F, ''),
  'wip': '<circle cx="16" cy="16" r="12" '+F+'/><path d="M4 16h24M16 4c-5 6-5 18 0 24M16 4c5 6 5 18 0 24"/><path d="M9 9c3-2 6-2 8-1" '+W+'/>',
  'pin': f('M5 27C4 12 14 4 27 5c1 13-7 22-20 20z') + '<path d="M5 27L18 14"/>',
  'calc': '<rect x="6" y="3" width="20" height="26" rx="6" '+F+'/><rect x="10" y="7" width="12" height="6" rx="3" fill="#fff"/><circle cx="12" cy="19" r="1.6"/><circle cx="20" cy="19" r="1.6"/><circle cx="12" cy="24" r="1.6"/><circle cx="20" cy="24" r="1.6"/>',
  'sun': '<circle cx="16" cy="16" r="7" '+F+'/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M7 7l3 3M22 22l3 3M25 7l-3 3M10 22l-3 3"/><path d="M12 13a5 5 0 0 1 5-3" '+W+'/>',
  'search': '<circle cx="14" cy="14" r="9" '+F+'/><path d="M21 21l8 8" stroke-width="3.5"/><path d="M9 12a6 6 0 0 1 5-4" '+W+'/>',
  'star': f('M16 3l4 9 9 .5-7 6.5 2.5 9-8.5-5-8.5 5 2.5-9-7-6.5 9-.5z') + '<path d="M13 11l3-5" '+W+'/>',
  'doc': '<rect x="3" y="5" width="26" height="22" rx="4" '+F+'/><path d="M3 11h26M8 16h16M8 21h10"/><circle cx="7.5" cy="8" r=".9"/>',
  'chrono': f('M16 3C10 11 6 15 6 20a10 10 0 0 0 20 0c0-5-4-9-10-17z') + '<path d="M11 20a5 5 0 0 0 4 5" '+W+'/>'},
 'ethereal': {
  'folder': f('M16 8c-3-3-8-3-12-2v19c4-1 9-1 12 2 3-3 8-3 12-2V6c-4-1-9-1-12 2zM16 8v19'),
  'wip': f('M22 4a12 12 0 1 0 6 20A10 10 0 0 1 22 4z') + '<path d="M25 8l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  'pin': f('M26 4C14 4 7 12 7 22l-3 6 6-3c10 0 16-8 16-21z') + '<path d="M7 22L20 11"/>',
  'calc': '<circle cx="7" cy="22" r="2.2" '+F+'/><circle cx="14" cy="10" r="2.2" '+F+'/><circle cx="22" cy="18" r="2.2" '+F+'/><circle cx="26" cy="6" r="2.2" '+F+'/><path d="M8.5 20.5l4-8M16 11l5 6M23 16.5l2.5-8"/>',
  'sun': '<circle cx="16" cy="16" r="5" '+F+'/><path d="M16 2v6M16 24v6M2 16h6M24 16h6M7 7l2 2M23 23l2 2M25 7l-2 2M9 23l-2 2"/>',
  'search': '<circle cx="13" cy="13" r="8" '+F+'/><path d="M19 19l8 8"/><path d="M13 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
  'star': f('M16 2c1 8 3 11 12 14-9 3-11 6-12 14-1-8-3-11-12-14 9-3 11-6 12-14z'),
  'doc': '<rect x="4" y="7" width="24" height="18" rx="3" '+F+'/><path d="M4 9l12 9 12-9"/>',
  'chrono': f('M8 4h16M8 28h16M10 4c0 8 6 8 6 12s-6 4-6 12M22 4c0 8-6 8-6 12s6 4 6 12')},
 'circus': {
  'folder': f('M3 28L16 6l13 22z') + '<path d="M16 6V2l5 2-5 2M10 28l6-12 6 12"/>',
  'wip': '<circle cx="16" cy="16" r="12" '+F+'/><path d="M16 4c-7 6-7 18 0 24M16 4c7 6 7 18 0 24M4 16h24"/>',
  'pin': '<ellipse cx="16" cy="12" rx="8" ry="10" '+F+'/><path d="M16 22l-2 3h4zM16 25c-2 2 2 3 0 6"/>',
  'calc': '<rect x="4" y="12" width="24" height="16" rx="3" '+F+'/><rect x="8" y="4" width="16" height="8" rx="2" fill="#fff"/><path d="M9 19h4M15 19h4M21 19h2"/>',
  'sun': '<circle cx="16" cy="16" r="6" '+F+'/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3.5 3.5M22.5 22.5L26 26M26 6l-3.5 3.5M9.5 22.5L6 26"/>',
  'search': '<circle cx="13" cy="13" r="8" '+F+'/><path d="M19 19l9 9" stroke-width="4.5"/>',
  'star': f('M16 3l4 9 9 .5-7 6.5 2.5 9-8.5-5-8.5 5 2.5-9-7-6.5 9-.5z'),
  'doc': f('M3 9h26v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6z') + '<path d="M20 9v16" stroke-dasharray="2 3"/>',
  'chrono': '<circle cx="16" cy="18" r="10" '+F+'/><path d="M16 18v-6M12 4h8M16 4v4"/>'}}
DEFS = {
 'aero': '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/><stop offset=".52" stop-color="#0a4a7a" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient></defs>',
 'ethereal': '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#d9cdf0" stop-opacity=".6"/></linearGradient></defs>',
 'circus': '<defs><pattern id="g" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#fff" opacity=".75"/></pattern></defs>',
 'baroque': ''}
SPARK = '<path d="M26 1c.5 3 1.2 3.6 4.5 4.2-3.3.6-4 1.2-4.5 4.5-.5-3.300-1.200-3.900-4.500-4.500 3.300-.6 4-1.2 4.500-4.200z" fill="#fff" stroke="var(--ic-stroke,#2b2025)" stroke-width="1"/>'
def overlay(body, th):
    def one(m):
        t = m.group(0)
        if th == 'baroque':
            c = re.sub(r'style="[^"]*"', 'style="fill:none;stroke:#b8902f;stroke-width:.9"', t)
            return t + c.replace('/>', ' transform="translate(16 16) scale(.8) translate(-16 -16)"/>')
        c = re.sub(r'style="[^"]*"', 'style="fill:url(#g);stroke:none"', t)
        return t + c
    out = re.sub(r'<(?:path|circle|rect|ellipse|polygon)\b[^>]*var\(--ic-fill[^>]*/>', one, body)
    return out + (SPARK if th == 'ethereal' else '')
def sym(m, th):
    sw, cap, join = STYLE[th]
    tag = m.group(1)
    tag = re.sub(r'stroke-width="[^"]*"', f'stroke-width="{sw}"', tag)
    tag = re.sub(r'stroke-linecap="[^"]*"', f'stroke-linecap="{cap}"', tag)
    tag = re.sub(r'stroke-linejoin="[^"]*"', f'stroke-linejoin="{join}"', tag)
    n = re.search(r'id="ic-([^"]+)"', tag).group(1)
    body = ICONS[th].get(n, m.group(2))
    return tag + overlay(body, th) + '</symbol>'
os.makedirs(os.path.join(root, 'icones/themes'), exist_ok=True)
for th in ICONS:
    out = re.sub(r'(<symbol [^>]*>)(.*?)</symbol>', lambda m: sym(m, th), base, flags=re.S)
    out = out.replace(' style="display:none"', '', 1).replace('>', '>' + DEFS[th], 1) if False else out.replace(' style="display:none"', '', 1)
    out = re.sub(r'(<svg [^>]*>)', lambda m: m.group(1) + DEFS[th], out, count=1)
    open(os.path.join(root, f'icones/themes/sprite-{th}.svg'), 'w', encoding='utf-8').write(out)
    print(th, out.count('<symbol'))
    if th == 'ethereal': open(os.path.join(root, 'icones/themes/sprite-pearl.svg'), 'w', encoding='utf-8').write(out)
