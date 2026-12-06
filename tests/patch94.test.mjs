// Patch 94 : accueil, menu « + », éditeur de patron, bureau de rangement (extrait le vrai code d'app.js, sans navigateur).
import assert from 'node:assert/strict'; import fs from 'node:fs';
const app = fs.readFileSync('app.js', 'utf8'), idx = fs.readFileSync('index.html', 'utf8'), css = fs.readFileSync('theme/components.css', 'utf8');
const blk = (start, endStr) => { const i = app.indexOf(start), j = app.indexOf(endStr, i); assert.ok(i > 0 && j > i, start); return app.slice(i, j + endStr.length); };
const ui = blk('var KX = {', "else if (a.indexOf('kxSort') === 0) kxSortAct(a, b, v);\n  }");
const ed = blk('/* ============ knittingOS (patch 94) : éditeur', "document.addEventListener('change', kxWrField);");
const sort = blk('/* ============ knittingOS (patch 94) : Bureau', "return '<div class=\"dos-sort\">' + head + body + '</div>';\n  }");
const body = ui.replace(/document\.addEventListener\([^\n]*\n/g, '\n') + ed.replace(/document\.addEventListener\('input'[^\n]*\n?/, '') + sort;
const mk = (S) => {
  const calls = { toast: [], opened: [] }, els = {}; let saved = null;
  const norm = (s) => String(s || '').trim(), gkey = (s) => norm(s).toLowerCase();
  const stubs = {
    S, esc: (x) => String(x == null ? '' : x).replace(/[&<>"]/g, ''), $: (q) => els[q] || null, render() {}, toast: (m) => calls.toast.push(m), getBlobUrl: () => '',
    coverImgHtml: () => '<span class="ph">x</span>', normAuthor: norm, gkey, pjStageOf: (p) => p.stage, ico: () => '', blissIco: () => '', dz: (h) => h, dzp: (h) => h,
    newPattern: (title, raw, source) => ({ id: 'n' + S.patterns.length, title, raw, source, created: Date.now(), f: {}, ai: {} }),
    patSetFact: (p, k, v) => { p.f[k] = v; }, patternsPrepend: (p) => S.patterns.unshift(p), persist() {}, openP: (id) => calls.opened.push(id), askConfirm: async () => true,
    autoFile: (p, mode) => { const n = mode === 'author' ? p.f.designer : p.f.garment; if (!n || p.folder) return false; p.folder = 'd-' + n; return true; },
    DLG: null, document: { querySelector: () => null, querySelectorAll: () => [] }, window: { scrollTo() {} },
    localStorage: { getItem: () => saved, setItem: (k, v) => { saved = v; }, removeItem: () => { saved = null; } }, fetch: () => Promise.reject(new Error('x')),
  };
  const names = Object.keys(stubs);
  const f = new Function(...names, body + ';return {KX,viewHome,viewWrite,kxWrAct,kxWrInit,kxSortStart,kxSortAct,kxSortCur,viewToolSort,WR_SEC,WR_BG};');
  return { api: f(...names.map((n) => stubs[n])), calls, els };
};
const S = () => ({ tab: 'home', projects: [{ stage: 'wip' }, { stage: 'termine' }], ideas: [{ title: 'Épingle A', tag: 'Inspiration' }], folders: [], patterns: [
  { id: 'a', title: 'Pull A', created: 1, f: { designer: 'Mftk', garment: 'Pull' } }, { id: 'b', title: 'Bonnet B', created: 3, f: { garment: 'Bonnet' } }, { id: 'c', title: 'Cardi C', created: 2, f: { designer: 'Petiteknit' } }] });

// accueil : derniers patrons (récents d'abord), épingles, nouveautés, compteurs
{ const { api } = mk(S()); api.KX.news = []; const h = api.viewHome();
  assert.ok(h.indexOf('Bonnet B') < h.indexOf('Cardi C') && h.indexOf('Cardi C') < h.indexOf('Pull A'), 'ordre récent → ancien');
  assert.match(h, /Dernières épingles[\s\S]*Épingle A/); assert.match(h, /Nouveautés de mes créatrices/); assert.match(h, /3 patrons/); assert.match(h, /1 WIP/); assert.match(h, /3 à ranger/);
  api.KX.news = [{ designer: 'mftk', titre: 'Nouveau', lien: 'https://x.test/p', image: 'javascript:alert(1)', date: new Date().toISOString() }, { titre: 'Piégé', lien: 'javascript:alert(1)' }];
  const n = api.viewHome(); assert.match(n, /href="https:\/\/x\.test\/p"/); assert.ok(!/javascript:/.test(n), 'seules les adresses http(s) passent'); assert.ok(!n.includes('Piégé')); }
// éditeur : sections, enregistrement, champs pris en compte
{ const s = S(), { api, calls, els } = mk(s); api.kxWrInit(); assert.equal(api.KX.wr.bg, 'papier'); assert.ok(api.WR_SEC.length >= 8 && api.WR_BG.length >= 5);
  assert.match(api.viewWrite(), /Insérer une section/);
  const ta = { value: 'Début', selectionEnd: 5, focus() {}, selectionStart: 0 }; els['#wrText'] = ta; api.kxWrAct('kxWrSec', {}, '1'); assert.match(ta.value, /^Début\n\nMATÉRIEL/); assert.equal(api.KX.wr.text, ta.value);
  api.kxWrAct('kxWrSave', {}, ''); assert.match(calls.toast[0], /titre/);
  Object.assign(api.KX.wr, { title: 'Mon pull', designer: 'Moi', garment: 'Pull' }); api.kxWrAct('kxWrSave', {}, '');
  assert.equal(s.patterns[0].title, 'Mon pull'); assert.equal(s.patterns[0].f.designer, 'Moi'); assert.equal(s.patterns[0].f.garment, 'Pull'); assert.deepEqual(s.patterns[0].source, { written: 1 }); assert.equal(calls.opened.length, 1); assert.equal(api.KX.wr, null, 'brouillon vidé'); }
// bureau de rangement : champ manquant → à compléter ; bon tiroir = classé ; mauvais tiroir = citation, dossier rangé quand même
{ const s = S(), { api, els } = mk(s); api.kxSortStart(); const k = api.KX.sort; assert.equal(k.mode, 'author'); assert.equal(k.queue.length, 3);
  let guard = 0, ok = 0, bad = 0, fixed = 0;
  while (k.phase !== 'end' && guard++ < 30) {
    const p = api.kxSortCur(); const h = api.viewToolSort();
    if (k.need) { assert.match(h, /Dossier incomplet/); els['#sortFix'] = { value: 'Nouvelle Créatrice' }; api.kxSortAct('kxSortFix', {}, ''); assert.equal(p.f.designer, 'Nouvelle Créatrice'); fixed++; continue; }
    assert.equal(k.drawers.length, 4); assert.equal(new Set(k.drawers.map((d) => d.toLowerCase())).size, 4, 'tiroirs distincts');
    const good = k.drawers.findIndex((d) => d.toLowerCase() === p.f.designer.toLowerCase()); assert.ok(good >= 0, 'le bon tiroir existe');
    const wrong = (good + 1) % 4, useWrong = ok + bad === 1;
    api.kxSortAct('kxSortPick', {}, String(useWrong ? wrong : good)); assert.equal(k.phase, 'result'); assert.ok(p.folder, 'dossier rangé'); useWrong ? bad++ : ok++;
    assert.match(api.viewToolSort(), useWrong ? /CITATION/ : /CLASSÉ/); api.kxSortAct('kxSortNext', {}, '');
  }
  assert.equal(k.phase, 'end'); assert.equal(fixed, 1); assert.equal(k.ok, 2 + 0); assert.equal(k.err, 1); assert.match(api.viewToolSort(), /Fin de journée 1/);
  api.kxSortStart(); assert.equal(api.KX.sort.phase, 'end', 'plus rien à ranger'); assert.equal(api.KX.sort.day, 2); }
// câblage : marque, navigation, outil, CSS, veille
assert.match(app, /knittingOS<\/button>/); assert.match(idx, /<title>knittingOS<\/title>/); assert.ok(!/>dreamOS<\/button>/.test(app));
assert.match(app, /tab: 'home'/); assert.match(app, /\['doc', 'Journal', 'doc', 'Journal'\]/); assert.match(app, /\['set', 'Réglages', 'sun', 'Réglages'\]/);
assert.match(app, /\['sort', 'Bureau de rangement'/); assert.match(app, /data-act="kxAdd"/); assert.ok(!/data-act="tab" data-v="add"/.test(app));
assert.match(css, /grid-template-columns: repeat\(6, 1fr\)/); assert.ok(!/!important/.test(css.slice(css.indexOf('patch 94'))), 'aucun !important'); assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(css.slice(css.indexOf('patch 94'))), 'aucune couleur en dur');
assert.ok(fs.existsSync('tools/veille.mjs') && Array.isArray(JSON.parse(fs.readFileSync('tools/veille-sources.json', 'utf8'))));
console.log('patch94 ok');
