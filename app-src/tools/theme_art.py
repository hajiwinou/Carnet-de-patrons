"""Petites illustrations SVG (chats, cygnes, papillons, fontaine, chapiteau…) pour les thèmes. Coordonnées 100x100."""
import math
OL = '%232a1117'
def star(cx, cy, R, r, n=8):
    pts = []
    for i in range(2 * n):
        rad = R if i % 2 == 0 else r
        a = i * math.pi / n
        pts.append(f"{cx + rad * math.sin(a):.1f} {cy - rad * math.cos(a):.1f}")
    return 'M' + 'L'.join(pts) + 'Z'
def star4(x, y, r, fill='%23f6d77f', op=1):
    return f"<path d='M{x} {y-r}Q{x} {y} {x+r} {y}Q{x} {y} {x} {y+r}Q{x} {y} {x-r} {y}Q{x} {y} {x} {y-r}Z' fill='{fill}' opacity='{op}'/>"
def cat(x=0, y=0, s=1, body='%23f6ead2', eye='%236aa0c8', outline=OL, crown=False, bow=False, tabby=False):
    g = f"<g transform='translate({x} {y}) scale({s})' stroke='{outline}' stroke-width='2' stroke-linejoin='round' stroke-linecap='round'>"
    g += f"<path d='M70 90q24-2 17-30' fill='none' stroke-width='9'/><path d='M70 90q24-2 17-30' fill='none' stroke='{body}' stroke-width='5'/>"
    g += f"<path d='M30 94Q25 60 50 56Q75 60 70 94Z' fill='{body}'/>"
    g += f"<path d='M33 34L35 13L48 25Z' fill='{body}'/><path d='M67 34L65 13L52 25Z' fill='{body}'/><path d='M38 27l1-8 5 5zM62 27l-1-8-5 5z' fill='%23f2a7b6' stroke='none'/>"
    g += f"<ellipse cx='50' cy='41' rx='19' ry='16' fill='{body}'/>"
    if tabby: g += "<path d='M44 27v6M50 25v6M56 27v6M31 40h6M31 45h5M69 40h-6M69 45h-5' fill='none' stroke-width='2'/>"
    g += f"<ellipse cx='42' cy='41' rx='3.200' ry='3.800' fill='{eye}'/><ellipse cx='58' cy='41' rx='3.200' ry='3.800' fill='{eye}'/><ellipse cx='42' cy='41' rx='1' ry='3' fill='%23000' stroke='none'/><ellipse cx='58' cy='41' rx='1' ry='3' fill='%23000' stroke='none'/>"
    g += "<path d='M48 47h4l-2 2.500z' fill='%23e58a9b' stroke='none'/><path d='M50 49.500q-3 4-6 2M50 49.500q3 4 6 2M38 48l-13-2M38 50l-13 3M62 48l13-2M62 50l13 3' fill='none' stroke-width='1'/>"
    g += f"<ellipse cx='41' cy='93' rx='8' ry='4' fill='{body}'/><ellipse cx='59' cy='93' rx='8' ry='4' fill='{body}'/>"
    if bow: g += "<path d='M50 60l-10-6v12zM50 60l10-6v12z' fill='%23b3182c' stroke-width='1.500'/><circle cx='50' cy='60' r='3.500' fill='%238a1226' stroke-width='1.500'/>"
    if crown: g += "<path d='M39 25l2-11 9 6 9-6 2 11z' fill='%23e6b94a' stroke-width='1.500'/><circle cx='50' cy='16' r='2' fill='%23b3182c' stroke='none'/>"
    return g + '</g>'
def butterfly(x, y, s, c='%23f3c4de'):
    return (f"<g transform='translate({x} {y}) scale({s})' stroke='{OL}' stroke-width='1.200'><path d='M0 0C-14-18-28-8-19 5C-25 11-14 19 0 6z' fill='{c}'/>"
            f"<path d='M0 0C14-18 28-8 19 5C25 11 14 19 0 6z' fill='{c}'/><path d='M0-5V9' stroke-width='2' stroke-linecap='round'/></g>")
def fountain(x=0, y=0, s=1):
    f = '%23f6f1f7'; o = '%23584e7e'
    return (f"<g transform='translate({x} {y}) scale({s})' stroke='{o}' stroke-width='2' stroke-linejoin='round' fill='{f}'>"
            "<path d='M10 86Q50 102 90 86L85 74H15z'/><rect x='45' y='48' width='10' height='28'/><path d='M26 54Q50 70 74 54L69 45H31z'/><rect x='47' y='34' width='6' height='12'/><path d='M38 36Q50 46 62 36L59 28H41z'/>"
            "<path d='M50 26C42 6 22 12 16 40M50 26C58 6 78 12 84 40' fill='none' stroke-dasharray='2 4' stroke-linecap='round'/></g>")
def tent(x=0, y=0, s=1, a='%23c21d33', b='%23fff3d6'):
    t = f"<g transform='translate({x} {y}) scale({s})' stroke='{OL}' stroke-width='2' stroke-linejoin='round'>"
    for i in range(6):
        x1 = 12 + i * 12.67; x2 = x1 + 12.67
        t += f"<path d='M50 12L{x1:.1f} 80L{x2:.1f} 80Z' fill='{a if i % 2 == 0 else b}'/>"
    t += f"<path d='M12 80H88' stroke-width='3'/>"
    for i in range(6): t += f"<path d='M{12+i*12.67:.1f} 80a6.300 7 0 0 0 12.670 0z' fill='{b if i % 2 == 0 else a}'/>"
    t += f"<path d='M42 87q8-20 16 0z' fill='%231b1330'/><path d='M50 12V-2' stroke-width='2.500'/><path d='M50-2l14 4-14 5z' fill='%23e6b94a' stroke-width='1.500'/></g>"
    return t
def svg(w, h, inner): return f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}'>{inner}</svg>"

def pix(rows, cmap, s=4, outline='%23603048'):
    """Sprite pixel-art : rows = lignes ASCII ('.' = vide), cmap = lettre → couleur. Contour automatique."""
    h = len(rows); w = max(len(r) for r in rows)
    g = {(x, y): c for y, r in enumerate(rows) for x, c in enumerate(r) if c != '.'}
    cells = dict(g)
    if outline:
        for (x, y) in list(g):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in g: cells[(x + dx, y + dy)] = 'O'
    cm = dict(cmap); cm['O'] = outline
    out = ''
    for y in range(-1, h + 1):
        x = -1
        while x <= w:
            c = cells.get((x, y))
            if c is None: x += 1; continue
            x2 = x
            while cells.get((x2 + 1, y)) == c: x2 += 1
            out += f"<rect x='{(x+1)*s}' y='{(y+1)*s}' width='{(x2-x+1)*s}' height='{s}' fill='{cm[c]}'/>"
            x = x2 + 1
    return f"<g shape-rendering='crispEdges'>{out}</g>", (w + 2) * s, (h + 2) * s
def pixsvg(rows, cmap, s=4, outline='%23603048'):
    g, w, h = pix(rows, cmap, s, outline); return svg(w, h, g)
HEART = ['.XX.XX.', 'XWXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']
CLOUD = ['......XXXX........', '...XXXXXXXXX.XXX..', '.XXXXXXXXXXXXXXXX.', 'XXXXXXXXXXXXXXXXXX', '.XXXXXXXXXXXXXXXX.']
SPARK = ['..X..', '..X..', 'XXXXX', '..X..', '..X..']
FLOWER = ['.PP.', 'PYYP', 'PYYP', '.PP.', '.G..', 'GG..']
GRASS = ['..G....G..', '.GG.G..GG.', 'GGGGGGGGGG']
FISH = ['..GGG.....', '.GBBBG..G.', 'GBEBBBGGGG', 'GBBGBBBGGG', '.GBBBG..G.', '..GGG.....']
