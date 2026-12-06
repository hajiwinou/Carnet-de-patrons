#!/usr/bin/env python3
"""Injecte dans theme/tokens.css les jetons de décor (--deco-*) de chaque thème, entre /* deco */ … /* /deco */."""
import re, os, math, random, urllib.parse
random.seed(7)
import sys; sys.path.insert(0, os.path.dirname(__file__))
import theme_art as A
P = os.path.join(os.path.dirname(__file__), '../theme/tokens.css')
def uri(svg): return 'url("data:image/svg+xml,' + svg.replace('#', '%23').replace('"', "'") + '")'
def flip(inner, w, h, fx, fy): return f"<g transform='translate({w if fx else 0} {h if fy else 0}) scale({-1 if fx else 1} {-1 if fy else 1})'>{inner}</g>"

lace = uri("<svg xmlns='http://www.w3.org/2000/svg' width='60' height='26'><path d='M0 0H60V8Q50 26 40 8Q30 26 20 8Q10 26 0 8z' fill='%235a0f1e' opacity='.9'/><g fill='%23f8eed9'><circle cx='10' cy='7' r='2.200'/><circle cx='30' cy='7' r='2.200'/><circle cx='50' cy='7' r='2.200'/><circle cx='20' cy='14' r='1.600'/><circle cx='40' cy='14' r='1.600'/></g></svg>")
swans = uri("<svg xmlns='http://www.w3.org/2000/svg' width='180' height='110'><g stroke='%231c1014' stroke-width='2.500' stroke-linejoin='round' stroke-linecap='round'><path d='M10 82q10-30 40-28 18 2 36 14-6 22-40 22-26 0-36-8z' fill='%23f3e6c8'/><path d='M170 82q-10-30-40-28-18 2-36 14 6 22 40 22 26 0 36-8z' fill='%23f3e6c8'/><path d='M60 66C40 40 42 12 62 10c12 0 18 12 12 24' fill='none' stroke-width='10' stroke='%23f3e6c8'/><path d='M120 66c20-26 18-54-2-56-12 0-18 12-12 24' fill='none' stroke-width='10' stroke='%23f3e6c8'/><path d='M60 66C40 40 42 12 62 10c12 0 18 12 12 24M120 66c20-26 18-54-2-56-12 0-18 12-12 24' fill='none'/></g><path d='M92 22c-6-12-20-12-20 0 0 12 20 24 20 24s20-12 20-24c0-12-14-12-20 0z' fill='%238a1226' opacity='.55'/><path d='M76 12l-8 4 8 2zM104 12l8 4-8 2z' fill='%23b8902f'/></svg>")
def star(cx,cy,R,r): return 'M'+'L'.join(f"{cx+(R if i%2==0 else r)*math.sin(i*math.pi/8):.1f} {cy-(R if i%2==0 else r)*math.cos(i*math.pi/8):.1f}" for i in range(16))+'Z'
# BAROQUE : loge dorée — damas noir et rouge, or, velours capitonné, chandeliers
G = '#b8902f'; K = '#1c1014'
def star4(x, y, r, fill='%23f3d27a', op=1): return f"<path d='M{x} {y-r}Q{x} {y} {x+r} {y}Q{x} {y} {x} {y+r}Q{x} {y} {x-r} {y}Q{x} {y} {x} {y-r}Z' fill='{fill}' opacity='{op}'/>"
corner = (f"<g fill='none' stroke='{G}' stroke-width='4' stroke-linecap='round'><path d='M5 118V42Q5 5 42 5H118'/><path d='M24 24q32-3 32 22t-26 22q-15-2-12-17t18-7' stroke-width='3'/><path d='M24 24q-3 32 22 32t22-26q-2-15-17-12t-7 18' stroke-width='3'/></g>"
          f"<path d='M13 118V46Q13 13 46 13H118' fill='none' stroke='%23f3d27a' stroke-width='1' opacity='.7'/><g fill='%23fff6e0' stroke='{G}' stroke-width='1.200'><circle cx='5' cy='70' r='3'/><circle cx='70' cy='5' r='3'/><circle cx='5' cy='100' r='3'/><circle cx='100' cy='5' r='3'/><circle cx='24' cy='24' r='4'/></g>")
def cs(fx, fy): return uri(f"<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>{flip(corner,120,120,fx,fy)}</svg>")
swag = uri(f"<svg xmlns='http://www.w3.org/2000/svg' width='120' height='54'><path d='M0 0H120V8Q90 40 60 8Q30 40 0 8z' fill='%236d0f22'/><path d='M0 8Q30 40 60 8Q90 40 120 8' fill='none' stroke='{G}' stroke-width='3.500'/><path d='M0 3Q30 30 60 3Q90 30 120 3' fill='none' stroke='%23f3d27a' stroke-width='1' opacity='.8'/><path d='M60 10l-14-9v18zM60 10l14-9v18z' fill='%239a1730' stroke='{G}' stroke-width='1.500'/><circle cx='60' cy='10' r='4' fill='{G}'/><path d='M58 14l-3 16M62 14l3 16' stroke='{G}' stroke-width='2'/><circle cx='55' cy='32' r='3' fill='{G}'/><circle cx='65' cy='32' r='3' fill='{G}'/></svg>")
velvet = uri(f"<svg xmlns='http://www.w3.org/2000/svg' width='48' height='36'><rect width='48' height='36' fill='%236d0f22'/><path d='M0 18L24 0L48 18L24 36z' fill='%23871428' stroke='%23400813' stroke-width='1.200'/><circle cx='24' cy='18' r='2' fill='%23f3d27a'/><circle cx='0' cy='0' r='2' fill='%23f3d27a'/><rect y='0' width='48' height='3' fill='{G}'/><g fill='%23fff6e0'><circle cx='6' cy='6' r='1.500'/><circle cx='18' cy='6' r='1.500'/><circle cx='30' cy='6' r='1.500'/><circle cx='42' cy='6' r='1.500'/></g></svg>")
def candle(x, h, fl): return f"<rect x='{x-3}' y='{h}' width='6' height='{58-h}' fill='%23fff1d6' stroke='%23b8902f' stroke-width='1'/><ellipse cx='{x}' cy='{h-5}' rx='3' ry='6' fill='%23ffd36a'/><circle cx='{x}' cy='{h-6}' r='12' fill='url(%23f)'/>"
cand = lambda: ("<svg xmlns='http://www.w3.org/2000/svg' width='80' height='120'><defs><radialGradient id='f'><stop offset='0' stop-color='%23ffd36a' stop-opacity='.55'/><stop offset='1' stop-color='%23ffd36a' stop-opacity='0'/></radialGradient></defs>"
  + candle(14,22,0) + candle(40,12,0) + candle(66,22,0)
  + f"<g fill='none' stroke='{G}' stroke-width='3' stroke-linecap='round'><path d='M14 58q0 14 26 14q26 0 26-14M40 58v44'/></g><path d='M30 102h20l4 12H26z' fill='{G}'/><path d='M20 116h40' stroke='{G}' stroke-width='4'/><circle cx='40' cy='82' r='5' fill='{G}'/></svg>")
candle_svg = uri(cand())
dm = ''.join(f"<path d='M{x} {y-14}L{x+10} {y}L{x} {y+14}L{x-10} {y}Z' fill='none' stroke='%23401322' stroke-width='1.500'/><circle cx='{x}' cy='{y}' r='2.500' fill='%23401322'/>" for x,y in [(35,35),(105,35),(35,105),(105,105),(70,70)])
dam_stars = star4(70,20,6,'%23f3d27a',.8)+star4(20,70,4,'%23f3d27a',.6)+star4(120,100,5,'%23f3d27a',.7)+''.join(f"<path d='{star(x,y,9,3.200)}' fill='%237f93c0' stroke='%23b8902f' stroke-width='1' opacity='.75'/>" for x,y in [(70,118)])
damask = f"<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'>{dm}{dam_stars}</svg>"
baroque = dict(img=', '.join([swag, candle_svg, candle_svg, velvet]),
  pos='left top, left 4px bottom 26px, right 4px bottom 26px, left bottom', size='120px 54px, 70px 105px, 70px 105px, 48px 36px', rep='repeat-x, no-repeat, no-repeat, repeat-x', ctrl='none', pad='40px', empty=swans, emptyh='96px', bg=uri(damask))

# AERO : monde Frutiger Aero — ciel, nuages, colline, vague, globe, pousse, poissons, bulles
def bub2(x,y,r): return f"<circle cx='{x}' cy='{y}' r='{r}' fill='url(%23b)' stroke='%23ffffff' stroke-opacity='.9' stroke-width='1.500'/><ellipse cx='{x-r*.35}' cy='{y-r*.4}' rx='{r*.28}' ry='{r*.16}' fill='%23ffffff' opacity='.95'/>"
aero_bubbles = uri("<svg xmlns='http://www.w3.org/2000/svg' width='220' height='260'><defs><radialGradient id='b' cx='.5' cy='.6' r='.6'><stop offset='.6' stop-color='%23ffffff' stop-opacity='.05'/><stop offset='1' stop-color='%23ffffff' stop-opacity='.65'/></radialGradient></defs>"+bub2(40,50,26)+bub2(110,30,12)+bub2(80,120,16)+bub2(170,90,9)+bub2(30,190,12)+bub2(150,200,20)+bub2(195,150,6)+"</svg>")
aero_hill = uri("<svg xmlns='http://www.w3.org/2000/svg' width='600' height='90' preserveAspectRatio='none'><defs><linearGradient id='h' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23a6e87a'/><stop offset='1' stop-color='%234fae45'/></linearGradient></defs><path d='M0 50Q150 5 300 45T600 38V90H0z' fill='url(%23h)'/><path d='M0 62Q180 30 340 60T600 55V90H0z' fill='%2378d160' opacity='.8'/><path d='M0 50Q150 5 300 45T600 38' fill='none' stroke='%23e6ffd2' stroke-width='2' opacity='.8'/></svg>")
aero_wave = uri("<svg xmlns='http://www.w3.org/2000/svg' width='400' height='70' preserveAspectRatio='none'><defs><linearGradient id='w' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23ffffff' stop-opacity='.85'/><stop offset='.3' stop-color='%2388d4f5' stop-opacity='.85'/><stop offset='1' stop-color='%231e88c8' stop-opacity='.9'/></linearGradient></defs><path d='M0 36Q50 4 100 30T200 28T300 30T400 24V70H0z' fill='url(%23w)'/><path d='M0 46Q60 20 120 44T240 42T400 40' fill='none' stroke='%23ffffff' stroke-width='2' opacity='.7'/></svg>")
aero_cloud = uri("<svg xmlns='http://www.w3.org/2000/svg' width='320' height='80'><defs><linearGradient id='c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23ffffff'/><stop offset='1' stop-color='%23dff3fb'/></linearGradient></defs><g fill='url(%23c)' opacity='.92'><circle cx='40' cy='40' r='22'/><circle cx='72' cy='34' r='28'/><circle cx='106' cy='42' r='20'/><circle cx='200' cy='46' r='18'/><circle cx='228' cy='36' r='26'/><circle cx='262' cy='44' r='18'/><rect x='30' y='46' width='90' height='16' rx='8'/><rect x='190' y='50' width='86' height='14' rx='7'/></g></svg>")
globe = ("<defs><radialGradient id='o' cx='.35' cy='.3' r='.9'><stop offset='0' stop-color='%23bdf0ff'/><stop offset='.6' stop-color='%232b9ad8'/><stop offset='1' stop-color='%23125a96'/></radialGradient></defs>"
         "<circle cx='50' cy='50' r='44' fill='url(%23o)' stroke='%23ffffff' stroke-width='2.500'/><path d='M22 38q10-14 24-8t6 14q-14 6-20 14t-10-20zM58 56q12-8 20 2t-4 18q-12 2-16-6t0-14z' fill='%2388dd62' stroke='%23e8ffd8' stroke-width='1.500'/><ellipse cx='36' cy='26' rx='22' ry='11' fill='%23ffffff' opacity='.55' transform='rotate(-25 36 26)'/>")
aero_globe = uri(A.svg(100,100,globe))
sprout = ("<g stroke='%23ffffff' stroke-width='1.500'><path d='M50 96V50' stroke='%23459a3a' stroke-width='4' stroke-linecap='round'/><path d='M50 56C30 56 14 44 12 26c20-2 36 8 38 30z' fill='%2394dd6c'/><path d='M50 46C66 46 84 36 90 16c-22-2-40 10-40 30z' fill='%23b4ee86'/></g>")
aero_sprout = uri(A.svg(100,100,sprout))
fishes = ''.join(f"<g transform='translate({x} {y})'><path d='M0 8Q16-5 34 8Q16 21 0 8z' fill='url(%23fb)' stroke='%23ffffff' stroke-width='1.200'/><path d='M32 8l12-9v18z' fill='%236ec3ee' stroke='%23ffffff' stroke-width='1.200'/><circle cx='8' cy='6' r='1.600' fill='%23123a66'/></g>" for x,y in [(30,14),(52,42),(18,60)])
head_aero = uri(A.svg(120,100,"<defs><linearGradient id='fb' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23a8e2fa'/><stop offset='1' stop-color='%232a86c8'/></linearGradient></defs>"+"<g transform='translate(-6 8) scale(.52)'>"+globe+"</g>"+fishes+A.star4(100,14,6,'%23ffffff')+f"<circle cx='104' cy='60' r='7' fill='none' stroke='%23ffffff' stroke-width='2'/><circle cx='96' cy='76' r='4' fill='none' stroke='%23ffffff' stroke-width='2'/>"))
aero = dict(img=', '.join([aero_sprout, aero_globe, aero_bubbles, aero_cloud, aero_wave, aero_hill]),
  pos='left 6px bottom 40px, right 8px bottom 48px, right top, left top, left bottom 12px, left bottom',
  size='64px 64px, 80px 80px, 210px 250px, 320px 80px, 400px 70px, 100% 90px',
  rep='no-repeat, no-repeat, no-repeat, repeat-x, repeat-x, repeat-x', ctrl='"–   ▢   ✕"', pad='34px', head=head_aero, headw='110px', headh='92px', empty=head_aero, emptyh='96px')

# ROSE PIXEL (id bliss) : monde pixel-art rose — nuages, cœurs, étincelles, prairie
PX = {'X':'%23ffffff','W':'%23ffe9f3','P':'%23ffffff','Y':'%23f7d34a','G':'%2358b86a','B':'%237fb6f0','E':'%23222222'}
cloud_px = uri(A.pixsvg(A.CLOUD, {'X':'%23ffffff'}, 5, '%23d98fb6'))
heart_px = A.pix(A.HEART, {'X':'%23e0457b','W':'%23ffd0e2'}, 8, '%23603048')
spark_px = A.pix(A.SPARK, {'X':'%23ffe27a'}, 4, '%23c9962a')
grass_px = uri(A.pixsvg(A.GRASS + [], {'G':'%2358b86a'}, 6, '%232f7a43').replace("<g shape","<rect width='72' height='6' fill='none'/><g shape"))
flower_px = A.pix(A.FLOWER, {'P':'%23ff9ac2','Y':'%23f7d34a','G':'%2358b86a'}, 6, '%23603048')
head_bliss = uri(A.svg(120,100, f"<g transform='translate(10 14)'>{heart_px[0]}</g><g transform='translate(88 6)'>{spark_px[0]}</g><g transform='translate(4 4)'>{A.pix(A.SPARK, {'X':'%23ffffff'}, 3, '%23d98fb6')[0]}</g><g transform='translate(84 58) scale(.9)'>{A.pix(A.CLOUD, {'X':'%23ffffff'}, 4, '%23d98fb6')[0]}</g>"))
tile_px = uri("<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' opacity='.55'>"+A.pix(A.SPARK,{'X':'%23ffffff'},3,'%23e7a6c6')[0].replace("<g ","<g transform='translate(20 20)' ")+A.pix(A.HEART,{'X':'%23ffffff','W':'%23ffe9f3'},4,'%23e7a6c6')[0].replace("<g ","<g transform='translate(96 70)' ")+A.pix(A.SPARK,{'X':'%23ffffff'},3,'%23e7a6c6')[0].replace("<g ","<g transform='translate(60 120)' ")+"</svg>")
flower_row = uri("<svg xmlns='http://www.w3.org/2000/svg' width='96' height='54'><rect y='40' width='96' height='14' fill='%2358b86a'/><rect y='40' width='96' height='4' fill='%23a6e08a'/>"+A.pix(A.FLOWER,{'P':'%23ff9ac2','Y':'%23f7d34a','G':'%2358b86a'},4,'%23603048')[0].replace("<g ","<g transform='translate(8 4)' ")+A.pix(A.FLOWER,{'P':'%23ffffff','Y':'%23f7d34a','G':'%2358b86a'},4,'%23603048')[0].replace("<g ","<g transform='translate(56 6)' ")+"</svg>")
cloud_row = uri("<svg xmlns='http://www.w3.org/2000/svg' width='200' height='56'>"+A.pix(A.CLOUD,{'X':'%23ffffff'},4,'%23d98fb6')[0].replace("<g ","<g transform='translate(0 2)' ")+A.pix(A.CLOUD,{'X':'%23ffffff'},3,'%23d98fb6')[0].replace("<g ","<g transform='translate(120 10)' ")+"</svg>")
bliss = dict(img=', '.join([flower_row, cloud_row]), pos='left bottom, left top', size='96px 54px, 200px 56px', rep='repeat-x, repeat-x', ctrl='"_  □  ×"', pad='38px',
  head=head_bliss, headw='100px', headh='84px', empty=head_bliss, emptyh='84px', bg=tile_px,
  extra="--bg-image: var(--deco-bg), linear-gradient(180deg, #fbdcea 0%, #f4cbe0 55%, #eebad6 100%); --bar-image: repeating-linear-gradient(90deg, rgba(255,255,255,.35) 0 2px, rgba(255,255,255,0) 2px 4px), linear-gradient(180deg, #ffe6f1, #f8cfe3); --title-shadow: 1px 1px 0 #ffffff;")

# ETHEREAL (nuit) : théâtre céleste — ciel nocturne, étoiles dorées suspendues, nuages rose barbe à papa, lune
st4 = A.star4
hang = ''
for x,l,r in [(14,90,6),(40,150,9),(66,60,5),(92,120,7),(118,185,10),(144,80,5),(168,135,7),(188,50,4)]:
    hang += f"<path d='M{x} 0V{l}' stroke='%23d9b25f' stroke-width='1' opacity='.7'/><circle cx='{x}' cy='{l}' r='{r*2.2}' fill='url(%23g)'/>" + st4(x,l,r)
eth_hang = uri(f"<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><defs><radialGradient id='g'><stop offset='0' stop-color='%23ffe9a0' stop-opacity='.7'/><stop offset='1' stop-color='%23ffe9a0' stop-opacity='0'/></radialGradient></defs>{hang}</svg>")
cl = ''.join(f"<circle cx='{x}' cy='{y}' r='{r}' fill='url(%23k)'/>" for x,y,r in [(30,95,32),(80,80,38),(140,92,30),(195,70,40),(255,90,32),(310,78,36),(365,95,30)])
sp = ''.join(f"<circle cx='{x}' cy='{y}' r='1.500' fill='%23ffffff' opacity='.9'/>" for x,y in [(40,70),(90,55),(150,75),(200,45),(260,70),(320,55),(370,80),(120,95),(230,90)])
eth_cloud = uri(f"<svg xmlns='http://www.w3.org/2000/svg' width='400' height='130'><defs><linearGradient id='k' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23f3c4de'/><stop offset='1' stop-color='%23a77ab8'/></linearGradient></defs><rect x='0' y='95' width='400' height='40' fill='%23a77ab8'/>{cl}{sp}</svg>")
eth_swag = uri("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='52'><path d='M0 0H120V10Q90 44 60 10Q30 44 0 10z' fill='%232a5568'/><path d='M0 0H120V6Q90 30 60 6Q30 30 0 6z' fill='%23d98fae'/><path d='M0 10Q30 44 60 10Q90 44 120 10' fill='none' stroke='%23d9b25f' stroke-width='2.500'/><g fill='%23f6d77f'><circle cx='15' cy='28' r='1.800'/><circle cx='30' cy='33' r='1.800'/><circle cx='45' cy='28' r='1.800'/><circle cx='75' cy='28' r='1.800'/><circle cx='90' cy='33' r='1.800'/><circle cx='105' cy='28' r='1.800'/></g></svg>")
eth_moon = uri("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><defs><linearGradient id='m' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23fff7e6'/><stop offset='1' stop-color='%23e2c7d6'/></linearGradient></defs><path d='M80 12a50 50 0 1 0 0 96a40 40 0 0 1 0-96z' fill='url(%23m)'/><path d='M46 52q6-5 12 0' stroke='%238a4a68' stroke-width='2.500' fill='none' stroke-linecap='round'/><path d='M44 76q6 4 12 0' stroke='%23c2405f' stroke-width='3' fill='none' stroke-linecap='round'/><circle cx='42' cy='64' r='6' fill='%23f0a0b8' opacity='.5'/></svg>")
eth_dust = uri("<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>"+''.join(f"<circle cx='{random.randint(4,156)}' cy='{random.randint(4,156)}' r='{random.choice([.8,1,1.2,1.6])}' fill='%23ffffff' opacity='{random.choice([.5,.7,.9])}'/>" for _ in range(26))+st4(30,40,5)+st4(120,110,4)+"</svg>")
ethereal = dict(img=', '.join([eth_moon, eth_swag, eth_hang, eth_cloud]),
  pos='right 12px bottom 76px, left top, left top 40px, left bottom', size='84px 84px, 120px 52px, 200px 200px, 400px 130px', rep='no-repeat, repeat-x, repeat-x, repeat-x', ctrl='none', pad='54px', bg=eth_dust)

# CIRCUS : scène de cirque ancien — arlequin rouge/bleu étoilé, auvent à festons, chapiteaux, damier
RED='%23c21d33'; CRM='%23fff3d6'; BLU='%231f3fa8'; GLD='%23e6b94a'
harl = ("<svg xmlns='http://www.w3.org/2000/svg' width='60' height='90'><rect width='60' height='90' fill='"+RED+"'/><path d='M30 0L60 45L30 90L0 45Z' fill='"+BLU+"'/>"
        + f"<path d='{A.star(30,45,13,4.5)}' fill='{GLD}' stroke='%237a5a10' stroke-width='.8'/>"
        + ''.join(f"<path d='{A.star(x,y,9,3.200)}' fill='{GLD}' stroke='%237a5a10' stroke-width='.8'/>" for x,y in [(0,0),(60,0),(0,90),(60,90)]) + "</svg>")
awning = uri("<svg xmlns='http://www.w3.org/2000/svg' width='60' height='34'><path d='M0 0H30V18A15 14 0 0 1 0 18Z' fill='"+RED+"'/><path d='M30 0H60V18A15 14 0 0 1 30 18Z' fill='"+CRM+"'/><rect width='60' height='4' fill='"+GLD+"'/><path d='M0 18A15 14 0 0 0 30 18A15 14 0 0 0 60 18' fill='none' stroke='"+GLD+"' stroke-width='2'/></svg>")
floor = uri("<svg xmlns='http://www.w3.org/2000/svg' width='48' height='28'><rect width='48' height='28' fill='"+CRM+"'/><rect width='24' height='14' fill='"+RED+"'/><rect x='24' y='14' width='24' height='14' fill='"+RED+"'/><rect width='48' height='3' fill='"+GLD+"'/></svg>")
tent_l = uri(A.svg(90,100,A.tent(0,2,1)))
tent_r = tent_l
head_circus = uri(A.svg(120,100, A.tent(-4,6,.95) + A.tent(52,18,.6,a='%231f3fa8') + A.butterfly(100,14,.6,'%23f3c4de') + A.star4(108,62,6,GLD) + A.star4(50,10,5,GLD)))
circus = dict(img=', '.join([awning, tent_l, tent_r, floor]),
  pos='left top, left 4px bottom 24px, right 4px bottom 24px, left bottom', size='60px 34px, 80px 90px, 80px 90px, 48px 28px', rep='repeat-x, no-repeat, no-repeat, repeat-x',
  ctrl='none', pad='36px', bg=uri(harl), head=head_circus, headw='110px', headh='92px', empty=head_circus, emptyh='96px')

# ETHEREAL CLAIR (id pearl) : blanc cassé, rideaux lilas, fontaine, chats, papillons
def curtain(fx):
    return uri(f"<svg xmlns='http://www.w3.org/2000/svg' width='80' height='400' preserveAspectRatio='none'><defs><linearGradient id='c' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='%23d9d0bd'/><stop offset='.35' stop-color='%23f3ecdd'/><stop offset='.6' stop-color='%23d3c9b4'/><stop offset='1' stop-color='%23f1eadb' stop-opacity='0'/></linearGradient></defs><g transform='{'translate(80 0) scale(-1 1)' if fx else ''}'><path d='M0 0H62Q48 100 60 200T56 400H0z' fill='url(%23c)'/><path d='M14 0Q26 200 12 400M30 0Q42 200 28 400M46 0Q56 200 44 400' stroke='%23ffffff' stroke-opacity='.35' stroke-width='2' fill='none'/></g></svg>")
pearl_swag = uri("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='46'><path d='M0 0H120V10Q90 46 60 10Q30 46 0 10z' fill='%23e6dcc6' opacity='.95'/><path d='M0 10Q30 46 60 10Q90 46 120 10' fill='none' stroke='%23c9a95a' stroke-width='2'/><circle cx='60' cy='12' r='2.500' fill='%23e4cf94'/></svg>")
pearl_iron = ("<svg xmlns='http://www.w3.org/2000/svg' width='130' height='130'><g fill='none' stroke='%2362585a' stroke-width='2' stroke-linecap='round'><path d='M4 126Q4 20 60 8q-30 20-24 50T8 100M18 126q0-60 40-90M4 100q22-4 22-26t-18-18'/><circle cx='60' cy='8' r='3' fill='%2362585a'/></g><g fill='%23ffffff' stroke='%2362585a' stroke-width='1.200'><circle cx='30' cy='92' r='6'/><circle cx='22' cy='70' r='4.500'/><circle cx='44' cy='64' r='5'/></g></svg>")
pearl_iron_l = uri(pearl_iron)
pearl_iron_r = uri(pearl_iron.replace("<g fill='none'","<g transform='translate(130 0) scale(-1 1)'><g fill='none'",1).replace("</svg>","</g></svg>"))
head_pearl = uri(A.svg(120,100, A.fountain(34,2,.66) + A.butterfly(100,16,.55,'%23ffffff') + A.butterfly(16,14,.45,'%23d8d3cc') + A.star4(14,60,5,'%23e6b94a') + A.star4(104,64,6,'%23e6b94a')))
pearl_bg = uri("<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150'>" + A.star4(24,28,9,'%23ffffff') + A.star4(100,64,6,'%23f4eef8') + A.star4(62,118,8,'%23f3e3b0') + A.butterfly(122,24,.4,'%23d8d3cc').replace("stroke-width='1.200'","stroke-width='1.200' opacity='.7'") + "<circle cx='70' cy='34' r='1.600' fill='%23ffffff'/><circle cx='118' cy='108' r='1.600' fill='%23ffffff'/></svg>")
pearl = dict(img=', '.join([pearl_swag, curtain(0), curtain(1), pearl_iron_l, pearl_iron_r]),
  pos='left top, left top, right top, left bottom, right bottom', size='120px 46px, 70px 100%, 70px 100%, 100px 100px, 100px 100px', rep='repeat-x, no-repeat, no-repeat, no-repeat, no-repeat',
  ctrl='none', pad='50px', bg=pearl_bg, head=head_pearl, headw='110px', headh='92px', empty=swans, emptyh='96px')

# Têtes de page : chats couronnés (baroque), chat sur la lune (ethereal)
baroque['head'] = swans
baroque['headw'] = '110px'; baroque['headh'] = '68px'
ethereal['head'] = uri(A.svg(120,100, "<path d='M86 8a44 44 0 1 0 6 80a36 36 0 0 1-6-80z' fill='%23fff1d8' stroke='%23d9b25f' stroke-width='2'/>" + A.star4(30,22,8) + A.star4(104,50,6) + A.star4(80,88,4) + A.star4(22,70,5)))
ethereal['headw'] = '108px'; ethereal['headh'] = '90px'

TH = {'bliss': bliss, 'baroque': baroque, 'aero': aero, 'ethereal': ethereal, 'circus': circus, 'pearl': pearl}
s = open(P, encoding='utf-8').read()
s = re.sub(r'\n  /\* deco \*/.*?/\* /deco \*/', '', s, flags=re.S)
for th, d in TH.items():
    a = s.index(f'[data-theme="{th}"] {{'); b = s.index('\n}\n', a)
    blk = (f"\n  /* deco */\n  --deco-img: {d['img']};\n  --deco-pos: {d['pos']};\n  --deco-size: {d['size']};\n  --deco-rep: {d['rep']};\n  --win-ctrl: {d['ctrl']};\n  --deco-pad: {d['pad']};\n  --deco-bg: {d.get('bg','none')};\n  {d.get('extra','')}\n  --head-img: {d.get('head','none')}; --head-w: {d.get('headw','0px')}; --head-h: {d.get('headh','0px')};\n  --empty-img: {d.get('empty','none')}; --empty-h: {d.get('emptyh','0px')};\n  /* /deco */")
    s = s[:b] + blk + s[b:]
if '--deco-img: none' not in s:
    s = s.replace("  --title-shadow: none; /* ombre des titres */", "  --title-shadow: none; /* ombre des titres */\n  --deco-img: none;     /* décor fixe en arrière-plan (coins, rideaux, guirlandes) */\n  --deco-pos: 0 0; --deco-size: auto; --deco-rep: no-repeat;\n  --deco-bg: none;      /* motif de fond (tuile) du thème */\n  --head-img: none; --head-w: 0px; --head-h: 0px; /* vignette en haut à droite des pages */\n  --deco-pad: 0px;      /* marge haute réservée au décor */\n  --empty-img: none; --empty-h: 0px; /* illustration des écrans vides */\n  --win-ctrl: none;     /* boutons factices dans la barre de titre */", 1)
open(P, 'w', encoding='utf-8').write(s)
print('ok', len(s))
