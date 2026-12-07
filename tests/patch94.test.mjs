// Patch 94 : accueil, menu « + », éditeur de patron, bureau de rangement (extrait le vrai code d'app.js, sans navigateur).
import assert from 'node:assert/strict'; import fs from 'node:fs';
const app = fs.readFileSync('app.js', 'utf8'), idx = fs.readFileSync('index.html', 'utf8'), css = fs.readFileSync('theme/components.css', 'utf8');
const blk = (start, endStr) => { const i = app.indexOf(start), j = app.indexOf(endStr, i); assert.ok(i > 0 && j > i, start); return app.slice(i, j + endStr.length); };
const ui = blk('var KX = {', "else if (a.indexOf('kxSet') === 0) kxSetAct(a, b, v);\n  }");
const ed = blk('/* ============ knittingOS (patch 94) : éditeur', "document.addEventListener('change', kxWrField);");
const sort = blk('/* ============ Rangement des patrons en swipant (patch 96)', "return '<div class=\"dos-sort' + (ph === 'card' ? ' dos-sort--play' : '') + '\">' + top + hud + body + '</div>';\n  }");
const body = ui.replace(/document\.addEventListener\([^\n]*\n/g, '\n') + ed.replace(/document\.addEventListener\('input'[^\n]*\n?/, '') + sort;
const mk = (S) => {
  const calls = { toast: [], opened: [] }, els = {}; let saved = null;
  const norm = (s) => String(s || '').trim(), gkey = (s) => norm(s).toLowerCase();
  const stubs = {
    load: (k, d) => d, keep() {}, S, esc: (x) => String(x == null ? '' : x).replace(/[&<>"]/g, ''), $: (q) => els[q] || null, render() {}, toast: (m) => calls.toast.push(m), getBlobUrl: () => '',
    coverImgHtml: () => '<span class="ph">x</span>', normAuthor: norm, gkey, pjStageOf: (p) => p.stage, pjCoverId: () => '', lastActivity: () => 0, isFavA: (k) => k === 'mftk', ico: () => '', blissIco: () => '', dz: (h) => h, dzp: (h) => h,
    newPattern: (title, raw, source) => ({ id: 'n' + S.patterns.length, title, raw, source, created: Date.now(), f: {}, ai: {} }),
    patSetFact: (p, k, v) => { p.f[k] = v; }, patternsPrepend: (p) => S.patterns.unshift(p), persist() {}, resumeCardHtml: () => '', openP: (id) => calls.opened.push(id), askConfirm: async () => true,
    unfiledPatterns: () => S.patterns.filter((p) => !p.folder), realAuthor: (p) => (/^copyright/i.test(norm(p.f.designer)) ? '' : norm(p.f.designer)), isFakeAuthor: (x) => /^copyright/i.test(norm(x)),
    folderFor: (name) => { let f = S.folders.find((x) => gkey(x.name) === gkey(name)); if (!f) { f = { id: 'd' + S.folders.length, name }; S.folders.push(f); } return f; },
    patSetFolder: (p, id) => { p.folder = id; }, patSetFolderField: (p, v) => { if (v) p.folder = v; else delete p.folder; }, foldersRemoveAt: (i) => S.folders.splice(i, 1), saveFolders() {},
    DLG: null, document: { querySelector: () => null, querySelectorAll: () => [] }, window: { scrollTo() {} },
    localStorage: { getItem: () => saved, setItem: (k, v) => { saved = v; }, removeItem: () => { saved = null; } }, fetch: () => Promise.reject(new Error('x')),
  };
  const names = Object.keys(stubs);
  const f = new Function(...names, body + ';return {KX,viewHome,viewWrite,kxWrAct,kxWrInit,kxSortStart,kxSortAct,kxSortCur,viewSortGame,WR_SEC,WR_BG};');
  return { api: f(...names.map((n) => stubs[n])), calls, els };
};
const S = () => ({ tab: 'home', projects: [{ stage: 'wip' }, { stage: 'termine' }], ideas: [{ title: 'Épingle A', tag: 'Inspiration' }], folders: [], patterns: [
  { id: 'a', title: 'Pull A', created: 1, f: { designer: 'Mftk', garment: 'Pull' } }, { id: 'b', title: 'Bonnet B', created: 3, f: { garment: 'Bonnet' } }, { id: 'c', title: 'Cardi C', created: 2, f: { designer: 'Petiteknit' } }] });

// accueil : derniers patrons (récents d'abord), épingles, nouveautés, compteurs
{ const { api } = mk(S()); api.KX.news = []; const h = api.viewHome();
  assert.ok(h.indexOf('Bonnet B') < h.indexOf('Cardi C') && h.indexOf('Cardi C') < h.indexOf('Pull A'), 'ordre récent → ancien');
  assert.match(h, /Dernières épingles[\s\S]*Épingle A/); assert.match(h, /Nouveautés de mes créatrices/); assert.match(h, /<b>3<\/b> patrons/); assert.match(h, /<b>1<\/b> WIP/); assert.match(h, /<b>3<\/b> à ranger/); assert.match(h, /data-act="kxHmGo" data-v="lib"/); assert.match(h, /kxHmRand/); assert.match(h, /data-hmpal/);
  api.KX.news = [{ designer: 'mftk', titre: 'Nouveau', lien: 'https://x.test/p', image: 'javascript:alert(1)', date: new Date().toISOString() }, { titre: 'Piégé', lien: 'javascript:alert(1)' }];
  const n = api.viewHome(); assert.match(n, /href="https:\/\/x\.test\/p"/); assert.ok(!/javascript:/.test(n), 'seules les adresses http(s) passent'); assert.ok(!n.includes('Piégé')); assert.match(n, /dos-newscard__new/); assert.match(n, /data-act="kxNewsWish"/); assert.match(n, /data-act="kxNewsOpen"/);
  api.KX.news = [{ designer: 'Autre', titre: 'Hors favorites', lien: 'https://x.test/q', date: new Date().toISOString() }]; const sf = S(); sf.favAuthors = ['mftk']; const m2 = mk(sf); m2.api.KX.news = api.KX.news; const hf = m2.api.viewHome(); assert.match(hf, /Rien de neuf chez tes créatrices favorites/); assert.match(hf, /data-act="kxNewsAllCre"/);
  const sa = S(); sa.favAuthors = ['my favourite things knitwear']; const m3 = mk(sa); m3.api.KX.news = [{ designer: 'MFTK', alias: ['My Favourite Things Knitwear'], titre: 'Alias OK', lien: 'https://x.test/a', date: new Date().toISOString() }]; assert.match(m3.api.viewHome(), /Alias OK/); }
// éditeur : sections, enregistrement, champs pris en compte
{ const s = S(), { api, calls, els } = mk(s); api.kxWrInit(); assert.equal(api.KX.wr.bg, 'papier'); assert.ok(api.WR_SEC.length >= 8 && api.WR_BG.length >= 5);
  assert.match(api.viewWrite(), /Insérer une section/);
  const ta = { value: 'Début', selectionEnd: 5, focus() {}, selectionStart: 0 }; els['#wrText'] = ta; api.kxWrAct('kxWrSec', {}, '1'); assert.match(ta.value, /^Début\n\nMATÉRIEL/); assert.equal(api.KX.wr.text, ta.value);
  api.kxWrAct('kxWrSave', {}, ''); assert.match(calls.toast[0], /titre/);
  Object.assign(api.KX.wr, { title: 'Mon pull', designer: 'Moi', garment: 'Pull' }); api.kxWrAct('kxWrSave', {}, '');
  assert.equal(s.patterns[0].title, 'Mon pull'); assert.equal(s.patterns[0].f.designer, 'Moi'); assert.equal(s.patterns[0].f.garment, 'Pull'); assert.deepEqual(s.patterns[0].source, { written: 1 }); assert.equal(calls.opened.length, 1); assert.equal(api.KX.wr, null, 'brouillon vidé'); }
// rangement en swipant : dossier proposé, dossier existant réutilisé (jamais recréé), annuler, de côté, choix d'un dossier existant
{ const s = S(); s.folders.push({ id: 'dP', name: 'petiteknit' }); const { api } = mk(s); api.KX.sort = { day: 0, total: 0, mode: 'author', phase: 'intro' };
  assert.match(api.viewSortGame(), /deux tampons[\s\S]*Par auteur[\s\S]*Ouvrir le guichet/); api.kxSortStart(); const k = api.KX.sort; assert.equal(k.queue.length, 3); assert.equal(k.phase, 'card');
  assert.deepEqual(k.queue, ['a', 'c', 'b'], 'même auteur côte à côte, sans auteur en dernier');
  let h = api.viewSortGame(); assert.match(h, /data-swipe="1"/); assert.match(h, /AUTEUR[\s\S]*Mftk/); assert.match(h, /PIÈCE[\s\S]*Pull/); assert.match(h, /data-act="kxSortStamp" data-v="a"/); assert.match(h, /kxSortYes/);
  // un seul tampon ne range pas ; les deux tampons rangent
  api.kxSortAct('kxSortStamp', {}, 'a'); assert.equal(s.patterns[0].folder, undefined); assert.match(api.viewSortGame(), /AUTEUR ✓/);
  api.kxSortAct('kxSortStamp', {}, 'a'); assert.ok(!/AUTEUR ✓/.test(api.viewSortGame()), 'tampon retiré');
  api.kxSortAct('kxSortStamp', {}, 'a'); api.kxSortAct('kxSortStamp', {}, 'g'); assert.equal(s.patterns[0].folder, 'd1'); assert.equal(s.folders.length, 2); assert.equal(k.ok, 1); assert.match(api.viewSortGame(), /CLASSÉ/);
  api.kxSortAct('kxSortUndo', {}, ''); assert.equal(s.patterns[0].folder, undefined); assert.equal(s.folders.length, 1, 'dossier créé puis annulé : retiré'); assert.equal(k.ok, 0); assert.equal(api.kxSortCur().id, 'a');
  // droite = ranger : les deux tampons d'un coup
  api.kxSortAct('kxSortYes', {}, ''); assert.equal(s.patterns[0].folder, 'd1'); assert.equal(api.kxSortCur().id, 'c'); h = api.viewSortGame(); assert.match(h, /Choisir…/, 'pièce inconnue : à choisir');
  api.kxSortAct('kxSortYes', {}, ''); assert.equal(s.patterns.find((p) => p.id === 'c').folder, 'dP'); assert.equal(s.folders.length, 2, 'aucun doublon de dossier');
  h = api.viewSortGame(); assert.equal(api.kxSortCur().id, 'b'); assert.match(h, /Bonnet/);
  api.kxSortAct('kxSortNo', {}, ''); assert.equal(k.aside, 1); assert.equal(k.phase, 'end'); assert.match(api.viewSortGame(), /Fin de journée 1[\s\S]*Grade/); assert.equal(s.patterns.find((p) => p.id === 'b').folder, undefined, 'mis de côté : pas rangé');
  api.kxSortAct('kxSortUndo', {}, ''); assert.equal(k.phase, 'card'); assert.equal(k.aside, 0);
  // auteur / pièce choisis dans les listes ; faux auteur « Copyright » jamais proposé
  const t = { tab: 'lib', projects: [], ideas: [], folders: [], patterns: [{ id: 'x', title: 'X', created: 3, f: { designer: 'Anna', garment: 'Pull' } }, { id: 'z', title: 'Z', created: 1, f: { designer: 'Copyright' } }, { id: 'y', title: 'Y', created: 2, f: {} }] };
  const m = mk(t); m.api.KX.sort = { day: 0, total: 0, mode: 'author', phase: 'intro' }; m.api.kxSortStart(); m.api.kxSortAct('kxSortYes', {}, ''); assert.equal(t.folders.length, 1); assert.equal(m.api.kxSortCur().id, 'z'); assert.match(m.api.viewSortGame(), /inconnu/);
  m.api.kxSortAct('kxSortYes', {}, ''); assert.equal(m.api.KX.sort.phase, 'pick'); h = m.api.viewSortGame(); assert.match(h, /Anna/); assert.ok(!/Copyright<\/span>/.test(h), 'faux auteur non proposé');
  m.api.kxSortAct('kxSortFolder', {}, 'Anna'); assert.equal(t.patterns[1].f.designer, 'Anna'); assert.equal(t.patterns[1].folder, t.folders[0].id); assert.equal(t.folders.length, 1, 'dossier existant réutilisé');
  m.api.kxSortAct('kxSortOther', {}, 'g'); assert.equal(m.api.KX.sort.phase, 'pick'); assert.equal(m.api.KX.sort.pk, 'g'); m.els['#sortNew'] = { value: ' pull ' }; m.api.kxSortAct('kxSortNew', {}, ''); assert.equal(t.patterns[2].f.garment, 'Pull', 'orthographe existante reprise'); assert.equal(t.folders.length, 2); }
// faux auteur « Copyright » : jamais deviné, jamais un auteur
{ const fk = new Function('gkey', blk('function isFakeAuthor(s)', '\n') + ';return isFakeAuthor;')((x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim());
  for (const x of ['Copyright', 'copyright 2021', '© Copyright', 'All rights reserved', 'Tous droits réservés']) assert.ok(fk(x), x); for (const x of ['Anna Dupont', 'Mftk', 'Copy Cat Knits'.replace('Copy ', 'Coco ')]) assert.ok(!fk(x), x); }
{ const { createPatternsEngine } = await import('../dreamOS/patterns/patterns-engine.js'); const eng = createPatternsEngine({ uid: () => 'u' });
  assert.equal(eng.guessAuthor('Pull raglan\n© Copyright 2021 Tous droits réservés'), ''); assert.equal(eng.guessAuthor('© Copyright 2021 Anna Dupont'), 'Anna Dupont'); assert.equal(eng.guessAuthor('Designed by Copyright Holder\n© 2020 Mia Roy'), 'Mia Roy'); assert.equal(eng.guessAuthor('Designed by Léa Martin'), 'Léa Martin'); }
// câblage : marque, navigation, outil, CSS, veille
assert.match(app, /knittingOS<\/button>/); assert.match(idx, /<title>knittingOS<\/title>/); assert.ok(!/>dreamOS<\/button>/.test(app));
assert.match(app, /tab: 'home'/); assert.match(app, /\['doc', 'Journal', 'nav-journal', 'Journal'\]/); assert.match(app, /\['set', 'Réglages', 'nav-settings', 'Réglages'\]/);
assert.ok(!/\['sort', 'Bureau de rangement'/.test(app), 'le jeu n’est plus dans les Outils'); assert.match(app, /data-act="kxSortOpen"/); assert.match(app, /data-act="kxAdd"/); assert.ok(!/data-act="tab" data-v="add"/.test(app));
assert.match(css, /grid-template-columns: repeat\(6, 1fr\)/); assert.ok(!/!important/.test(css.slice(css.indexOf('patch 94')).split('/* PATCH 103')[0].split('\n').filter(l=>!/themecard|pagehead::before/.test(l)).join('\n')), 'aucun !important'); assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(css.slice(css.indexOf('patch 94')).split('/* PATCH 103')[0].split('\n').filter(l=>!/themecard|pagehead::before/.test(l)).join('\n')), 'aucune couleur en dur');
assert.ok(fs.existsSync('tools/veille.mjs') && Array.isArray(JSON.parse(fs.readFileSync('tools/veille-sources.json', 'utf8'))));
console.log('patch94 ok');
