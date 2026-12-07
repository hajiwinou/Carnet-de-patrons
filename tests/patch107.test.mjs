// Patch 107 : bureau de rangement refait (patrons + pins). Extrait le vrai code d'app.js, sans navigateur.
import assert from 'node:assert/strict'; import fs from 'node:fs';
const app = fs.readFileSync('app.js', 'utf8'), css = fs.readFileSync('theme/components.css', 'utf8');
const blk = (start, endStr) => { const i = app.indexOf(start), j = app.indexOf(endStr, i); assert.ok(i > 0 && j > i, start); return app.slice(i, j + endStr.length); };
const ui = blk('var KX = {', "else if (a.indexOf('kxSet') === 0) kxSetAct(a, b, v);\n  }");
const game = blk('/* ============ Rangement des patrons en swipant (patch 96)', "' + top + hud + body + '</div>';\n  }");
const code = ui.replace(/document\.addEventListener\([^\n]*\n/g, '\n') + game;
const mk = (S) => {
  const store = {}, norm = (s) => String(s || '').trim(), gkey = (s) => norm(s).toLowerCase();
  const stubs = {
    S, esc: (x) => String(x == null ? '' : x).replace(/[&<>"]/g, ''), $: () => null, render() {}, toast() {}, getBlobUrl: () => '', coverImgHtml: () => '<span class="ph">x</span>',
    normAuthor: norm, gkey, unfiledPatterns: () => S.patterns.filter((p) => !p.folder), realAuthor: (p) => norm(p.f.designer), isFakeAuthor: () => false,
    folderFor: (name) => { let f = S.folders.find((x) => gkey(x.name) === gkey(name)); if (!f) { f = { id: 'd' + S.folders.length, name }; S.folders.push(f); } return f; },
    patSetFolder: (p, id) => { p.folder = id; }, patSetFolderField() {}, foldersRemoveAt: (i) => S.folders.splice(i, 1), saveFolders() {}, persist() {}, saveIdeas() {},
    ideaTags: () => ['Inspiration', 'Point / Motif', 'Association Fils', 'Coupe / Col', 'Projet Futur'], pinBoardIds: (it) => (it.boards || []).slice(),
    load: (k, d) => (k in store ? store[k] : d), keep: (k, v) => { store[k] = v; }, DLG: null, blissIco: () => '', ico: () => '', dz: (h) => h, dzp: (h) => h, pjStageOf: () => '', resumeCardHtml: () => '',
    document: { querySelector: () => null, querySelectorAll: () => [] }, window: { scrollTo() {}, innerWidth: 390 }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, fetch: () => Promise.reject(new Error('x')),
  };
  const names = Object.keys(stubs);
  return { api: new Function(...names, code + ';return {KX,viewSortGame,viewPinSortGame,kxSortStart,kxSortAct,kxPinSortStart,kxPinSortAct};')(...names.map((n) => stubs[n])), store };
};
const S = () => ({ tab: 'idea', folders: [], boards: [{ id: 'b1', name: 'Cols' }, { id: 'b2', name: 'Couleurs' }],
  patterns: [{ id: 'a', title: 'Pull A', created: 1, f: { designer: 'Mftk', garment: 'Pull' } }, { id: 'b', title: 'Bonnet B', created: 3, f: { garment: 'Bonnet' } }],
  ideas: [{ id: 'i1', title: 'Col bateau', note: 'raglan', tag: 'Inspiration' }, { id: 'i2', title: 'Fil mohair', note: '', tag: 'Inspiration' }] });

// patrons : barre compacte, carte + dossier annoncé + boutons dans le même écran, Ranger fonctionne, le son se coupe
{ const s = S(), { api, store } = mk(s); api.KX.sort = { day: 0, total: 0, mode: 'author', phase: 'intro' }; api.kxSortStart();
  let h = api.viewSortGame();
  assert.match(h, /^<div class="dos-sort dos-sort--play">/); assert.match(h, /class="dos-gbar"/); assert.match(h, /Journée 1 · 1\/2/); assert.match(h, /class="dos-desk"/);
  assert.match(h, /Dossier : <b>Mftk<\/b>/); assert.match(h, /data-act="kxSortYes"/); assert.match(h, /data-swipe="1"/); assert.ok(!/>Historique</.test(h), 'plus de grosse barre Historique');
  api.kxSortAct('kxSortYes', {}, ''); assert.equal(s.patterns[0].folder, 'd0'); assert.match(api.viewSortGame(), /CLASSÉ/);
  api.kxSortAct('kxSortSound', {}, ''); assert.equal(store['carnet.archiveBureau.sound.enabled'], false); assert.match(api.viewSortGame(), /🔇/);
  api.kxSortAct('kxSortSound', {}, ''); assert.equal(store['carnet.archiveBureau.sound.enabled'], true); }
// pins : catégorie suggérée marquée ✦, tableaux facultatifs, glisser/ranger, annuler, plus tard, fin de journée
{ const s = S(), { api, store } = mk(s); api.kxPinSortStart(); api.KX.pinSortOn = true;
  let h = api.viewPinSortGame();
  assert.match(h, /dos-sort dos-pinpapers dos-sort--play/); assert.match(h, /data-swipe="pin"/); assert.match(h, /✦ Coupe \/ Col/); assert.match(h, /data-act="kxPinBoard" data-v="b1"/); assert.match(h, /data-act="kxPinFile"[^>]*>Ranger →/);
  api.kxPinSortAct('kxPinTag', {}, 'Coupe / Col'); api.kxPinSortAct('kxPinBoard', {}, 'b1'); api.kxPinSortAct('kxPinFile', {}, '');
  assert.equal(s.ideas[0].tag, 'Coupe / Col'); assert.deepEqual(s.ideas[0].boards, ['b1']); assert.ok(s.ideas[0].archiveFiledAt); assert.equal(api.KX.pinSort.i, 1);
  assert.match(api.viewPinSortGame(), /data-act="kxPinUndo"/);
  api.kxPinSortAct('kxPinUndo', {}, ''); assert.equal(s.ideas[0].tag, 'Inspiration'); assert.ok(!s.ideas[0].archiveFiledAt); assert.equal(api.KX.pinSort.i, 0);
  api.kxPinSortAct('kxPinLater', {}, ''); api.kxPinSortAct('kxPinFile', {}, ''); assert.equal(api.KX.pinSort.phase, 'end'); assert.match(api.viewPinSortGame(), /Fin de journée 1/);
  api.kxPinSortAct('kxPinSound', {}, ''); assert.equal(store['carnet.archiveBureau.sound.enabled'], false); }
// styles : une seule ligne d'en-tête, la carte occupe la hauteur disponible
for (const c of ['.dos-gbar', '.dos-desk', '.dos-chipbtn', '.dos-sort--play']) assert.ok(css.includes(c), c);
assert.match(fs.readFileSync('sw.js', 'utf8'), /atelier-tricot-v1(3[2-9]|4\d)/);
console.log('patch107 ok');
