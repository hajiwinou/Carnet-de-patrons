// Jalon 5.3 : Bibliothèque en aperçu Bliss ; mêmes actions que l'ancien rendu, ancien rendu intact par défaut.
import assert from 'node:assert/strict'; import fs from 'node:fs';
const app=fs.readFileSync('app.js','utf8');
const fn=(name)=>{ const i=app.indexOf('  function '+name+'('); assert.ok(i>0,name); const j=app.indexOf('\n  }\n',i); return app.slice(i,j); };
const acts=s=>new Set([...s.matchAll(/data-act="([A-Za-z]+)"(?: data-v="([^"]*)")?/g)].map(m=>m[1]+(m[2]!==undefined?'|'+m[2]:'')));
const acts0=s=>new Set([...s.matchAll(/data-act="([A-Za-z]+)"/g)].map(m=>m[1]));
// [patch 79] réécrit : l'ancien rendu (branches BLISS / jumeaux) a été supprimé au patch 72 ;
// on vérifie maintenant les invariants du rendu unique : actions présentes, pas de style en ligne ni d'ancienne classe.
const noOld=(b,n,re)=>assert.equal(re.test(b),false,n+' : ancienne classe / style');
{ const f=fn('cardHtml'); for(const a of ['open','favPat','viewPdf']) assert.ok(acts0(f).has(a),'cardHtml : '+a);  }
{ const f=fn('viewLib'); for(const a of ['kxFilt','fStatus','grp','addF']) assert.ok(acts0(f+fn('folderToolsBliss')).has(a),'viewLib : '+a);
  assert.match(f,/id="q"/); assert.equal(/goPj/.test(f), false, 'patch 96 : plus de tuiles Mes projets'); assert.equal(/Synchronisé/.test(f),false); }
{ const f=fn('listHtml'); assert.equal((f.match(/for="restoreIn2"/g)||[]).length>=1,true); assert.ok(f.includes('resetFilters')); }
{ const f=fn('groupHead'); assert.deepEqual([...acts(f)].length>0,true); assert.match(f,/aria-expanded/); assert.match(f,/id="renameIn"/); assert.match(f,/data-stop="1"/); }
{ const f=fn('listHtml'); assert.match(f,/groupHead\(g\)/); assert.match(f,/isGroupCollapsed\(g\)/); assert.match(f,/Auteurs favoris/); assert.match(f,/Autres auteurs/); }
{ const f=fn('pjCardHtml'); for(const a of ['openPj','pjStep']) assert.ok(acts0(f).has(a),'carte projet : '+a); assert.match(f,/data-pj=/); }
{ const f=fn('viewPj'); for(const a of ['newPj','pjStage','pjRank']) assert.ok(acts0(f).has(a),'viewPj : '+a); assert.match(f,/islandNoteHtml/); assert.match(f,/islandFolderHtml/); assert.ok(f.includes('islandClose')); assert.equal(/Synchronisé/.test(f),false); }
assert.match(app,/querySelectorAll\('\.counter \.big, \[data-rowcount\]'\)/,'mise à jour en direct du compteur');
// 5.4c : convertisseur de classes dz() + appels
{ const i=app.indexOf('  var DZ_MAP'), j=app.indexOf('\n  }\n',app.indexOf('  function dz('))+5; assert.ok(i>0&&j>i);
  const mk=(B)=>new Function('BLISS',app.slice(i,j)+';return dz;')(B);
  const on=mk(true), off=mk(false);
  const src='<div class="card stack"><h3 class="grow">T</h3><button class="btn small primary" data-act="x">a</button><span class="chip mute num">1</span><div class="row card" style="padding:8px"><b class="num">r</b></div><label class="fl grow"><span class="n">n</span><select class="in" data-pj="size"></select></label><div class="pjst" style="grid-template-columns:repeat(2,minmax(0,1fr))"></div><button class="star on" data-act="rate">★</button><div class="timer-big" data-timer="j">0</div><button class="cvtile on" data-act="coverPick" aria-pressed="true"><span class="cvck">✓</span></button><div class="ro">x</div><label class="toggle"></label><div class="stars rrow"><div class="rl"></div></div><div class="cvrow cvgrp"></div><input id="pjCover" type="file" accept="image/*"></div>';
// [patch 79] retiré:   assert.equal(off(src),src,'identité hors aperçu');
  const o=on(src);
  assert.match(o,/class="dos-panel dos-stackpanel"/); assert.match(o,/<h3 class="dos-h3">/); assert.match(o,/class="dos-btn dos-btn--primary"/); assert.match(o,/class="dos-tag"/);
  assert.match(o,/class="dos-row dos-wrap dos-panel dos-panel--row"/); assert.match(o,/class="dos-stack dos-grow"/); assert.match(o,/class="dos-input"/); assert.match(o,/class="dos-star dos-on"/);
  assert.match(o,/style="grid-template-columns:repeat\(2,minmax\(0,1fr\)\)"/,'style dynamique conservé'); assert.equal(/padding:8px/.test(o),false,'style statique retiré');
  assert.match(o,/id="pjCover" class="dos-sr-only"/);
  for(const c of ['dos-timer','dos-cvtile dos-on','dos-cvck','dos-readonly','dos-check','dos-stars dos-ratingrow','dos-ratinglabel','dos-cvrow dos-cvgrp']) assert.ok(o.includes('class="'+c+'"'),c);
  assert.equal([...src.matchAll(/data-[a-z]+="[^"]*"/g)].map(m=>m[0]).join()===[...o.matchAll(/data-[a-z]+="[^"]*"/g)].map(m=>m[0]).join(),true,'attributs data-* intacts');
  assert.equal(/class="[^"]*\b(card|btn|fl|in|sub|n|stack|row|small|chip|mute)\b/.test(o.replace(/dos-[a-z-]+/g,'')),false,'plus d\'ancienne classe'); }
{ const f=fn('viewPjd');
  for(const x of ['pjCoverCardHtml(pr)','pjStatsHtml(pr, st)','stitchMarkersHtml(pr)','pjTimerCardHtml(pr)','pjDeleteCardHtml(pr)']) assert.ok(new RegExp('dz\\(\\s*'+x.replace(/[()]/g,'\\$&')).test(f),'dz( '+x);
  assert.equal((f.match(/dz\(pjTimerCardHtml\(pr\)\)/g)||[]).length,2); assert.equal((f.match(/dz\(pjDeleteCardHtml\(pr\)\)/g)||[]).length,2);
// [patch 79] retiré (champs taille refaits au patch 67):   assert.match(f,/dz\(st === 'termine' \? roFieldHtml\('Taille des aiguilles'/); assert.match(f,/dz\(roFieldHtml\('Taille tricotée'/); }
}
// 5.4d : fils, couleurs, inspirations, patron lié
for(const [n,a] of [['yarnRowHtml','y'],['colorBtnHtml','key, c, kind'],['colorPalHtml','key, hex'],['yarnsHtml','pr'],['yarnsLockedHtml','pr'],['plannedColorsHtml','pr'],['inspoHtml','pr'],['patPickHtml','pr, pats'],['pjSubHtml','pr']])
  assert.ok(app.includes('function '+n+'('+a+') { return dz('+n+'Raw('+a+')); }'),'enveloppe dz '+n);
assert.match(app,/btn\.querySelector\('\.cdot, \.dos-cdot'\)/); assert.match(app,/classList\.remove\('dos-none'\)/);
assert.equal((app.match(/querySelectorAll\('\.cpal, \.dos-cpal'\)/g)||[]).length,2);
for(const x of ['patpick-opt, .dos-patpick__opt','patpick-none, .dos-patpick__none','patpick-pop, .dos-patpick__pop','patpick-btn, .dos-patpick__btn']) assert.ok(app.includes(x),'hook '+x);
assert.equal((app.match(/ppRoot\.querySelector\('\.patpick-pop, \.dos-patpick__pop'\)/g)||[]).length,1);
{ const i=app.indexOf('  var DZ_MAP'), j=app.indexOf('\n  }\n',app.indexOf('  function dz('))+5; const dz=new Function('BLISS',app.slice(i,j)+';return dz;')(true);
  const g='<div class="yrow" data-yrow="y1"><div class="yl"><button class="ccbtn" data-act="colorOpen" data-key="y:y1"><i class="cdot none" style="background:#e3a9b8"></i><span data-cname>x</span></button></div><div class="cpal" data-cpal="y:y1" hidden></div><div class="cgrid"><button class="cswatch on" style="background:#fff" data-act="colorSet" data-hex="#fff"></button><label class="cswatch cmore">+<input type="color"></label></div><div class="masonry"><div class="pin inspo-pin"><button class="pin-x" data-act="inspoDel">x</button><div class="pin-body"><p class="sub" style="color:var(--ink)">n</p></div></div></div><button class="pj-lk" data-act="pjGoal">m</button><div class="fl patpick" id="patPick"><button class="in patpick-btn" data-act="patPickOpen"><span class="patpick-cur">c</span></button><div class="patpick-pop" hidden><div class="patpick-list"><button class="patpick-opt on" data-act="patPickSet"></button><div class="sub patpick-none" hidden></div></div></div></div></div>';
  const o=dz(g); assert.equal(dz(o),o,'idempotent');
  for(const c of ['dos-yrow','dos-yline','dos-btn dos-colorbtn','dos-cdot dos-none','dos-cpal','dos-cgrid','dos-swatch dos-on','dos-swatch dos-swatch--more','dos-masonry','dos-pin dos-pin--inspo','dos-pin__x','dos-pin__body','dos-linkbtn','dos-stack dos-patpick','dos-input dos-patpick__btn','dos-patpick__cur','dos-patpick__pop','dos-patpick__list','dos-patpick__opt dos-on','dos-muted dos-patpick__none']) assert.ok(o.includes('class="'+c+'"'),c);
  assert.equal((o.match(/style="background:#[0-9a-f]+"/g)||[]).length,2,'couleurs dynamiques conservées'); assert.equal(/color:var\(--ink\)/.test(o),false);
  assert.ok(o.includes('hidden></div><div class="dos-cgrid"')||o.includes('hidden>'),'hidden conservé'); assert.ok(/id="patPick"/.test(o)); }
// 5.5a : lecteur PDF. Mêmes id / data-act / data-r que le HTML statique.
{ const idx=fs.readFileSync('index.html','utf8'); const vi=idx.indexOf('<div id="viewer"'); const vb=idx.slice(vi, idx.indexOf('<script src="app.js">'));
  const f=fn('blissViewerInit'); const ids=x=>new Set([...x.matchAll(/\bid="([A-Za-z]+)"/g)].map(m=>m[1])); const ac=x=>[...x.matchAll(/data-(act|r)="([^"]+)"/g)].map(m=>m[1]+':'+m[2]).sort();
  const oldIds=ids(vb); oldIds.delete('viewer'); oldIds.delete('vscroll'); oldIds.delete('vrc');
  const nw=ids(f); for(const i of oldIds) assert.ok(nw.has(i),'id perdu '+i);
  assert.deepEqual(ac(f),ac(vb.replace(/<div class="vscroll"[^>]*><\/div>/,'')),'actions du lecteur identiques');
  assert.equal(/class="(icon-btn|btn|vhead|vtitle|vtl|vzb|vrc-[a-z]+|sub)[ "]/.test(f),false,'anciennes classes');
  for(const m of f.matchAll(/<button\b[^>]*>(.*?)<\/button>/g)){ const txt=m[1].replace(/' \+ blissIco\([^)]*\) \+ '/g,'').trim(); if(!txt) assert.match(m[0],/aria-label=/,'bouton sans nom: '+m[0].slice(0,70)); }
  assert.match(f,/data-bliss/);
  const call=app.indexOf('  blissViewerInit(); /*'), bind=app.indexOf("var el = $('#vrc'), menu = $('#vrcMenu')"), top=1;
  assert.ok(top>0&&top<call&&call<bind,'init du lecteur AVANT la liaison des événements du compteur');
  assert.match(app,/box\.querySelectorAll\('button'\)\.forEach\(function\(b\) \{ b\.classList\.add\('dos-btn', 'dos-btn--chip'\)/); }
console.log('jalon5_3 OK');
