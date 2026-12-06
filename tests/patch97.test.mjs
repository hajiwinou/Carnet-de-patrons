// Patch 97 : wishlist, sets de WIP, un seul « + Ajouter un patron » dans l'en-tête (extrait le vrai code d'app.js, sans navigateur).
import assert from 'node:assert/strict'; import fs from 'node:fs';
const app = fs.readFileSync('app.js', 'utf8'), css = fs.readFileSync('theme/components.css', 'utf8'), sw = fs.readFileSync('sw.js', 'utf8');
const i = app.indexOf('/* ============ Wishlist (patch 97)'), j = app.indexOf('  function kxSetAct(a, b, v) {'), end = app.indexOf('\n    render();\n  }', j) + '\n    render();\n  }'.length;
assert.ok(i > 0 && j > i && end > j);
const seedFn = app.slice(app.indexOf('  function wishSeed()'), app.indexOf('  function wishSave()'));
const code = app.slice(i, end);
const mk = (S) => {
  const toasts = [], els = {}; let saved = 0, projSaves = 0;
  const gkey = (s) => String(s || '').trim().toLowerCase();
  const stubs = { S, KX: {}, esc: (x) => String(x == null ? '' : x).replace(/[&<>"]/g, ''), $: (q) => els[q] || null, render() {}, toast: (m) => toasts.push(m), gkey, blissIco: () => '', uid: () => 'u' + (++saved), keep() { saved++; }, saveProjects() { projSaves++; }, pjStageOf: (p) => p.stage, pjCardHtml: (p) => '<i>' + p.name + '</i>' };
  const names = Object.keys(stubs);
  const f = new Function(...names, code + ';return {wishSeed,viewWish,kxWishAct,setGroups,setPanelHtml,setSectionsHtml,kxSetAct};');
  return { api: f(...names.map((n) => stubs[n])), toasts, els, stubs };
};
{ const S = { wish: { yarns: [], patterns: [] }, projects: [] }; const { api, toasts, els, stubs } = mk(S); S.wish.yarns = api.wishSeed();
  let h = api.viewWish(); assert.match(h, /Ma wishlist/); assert.match(h, /Laines \(1\)[\s\S]*Patrons \(0\)/); assert.match(h, /Cool Wool Baby/); assert.match(h, /LANA GROSSA|Lana Grossa/); assert.match(h, /6,15 €/); assert.match(h, /50 g · 220 m/); assert.match(h, /\+43/);
  assert.equal((h.match(/class="dos-swatch"/g) || []).length, 19);
  api.kxWishAct('kxWishAdd', {}, 'y'); assert.match(stubs.KX.wishForm, /y/); api.kxWishAct('kxWishSave', {}, 'y'); assert.match(toasts[0], /nom/);
  els['#wyName'] = { value: 'Merino X' }; els['#wyUrl'] = { value: 'javascript:alert(1)' }; api.kxWishAct('kxWishSave', {}, 'y'); assert.equal(S.wish.yarns.length, 2); assert.equal(S.wish.yarns[1].url, '', 'seules les adresses http(s) passent');
  api.kxWishAct('kxWishDel', { dataset: { id: S.wish.yarns[1].id } }, 'y'); assert.equal(S.wish.yarns.length, 1);
  api.kxWishAct('kxWishTab', {}, 'patron'); assert.match(api.viewWish(), /Aucun patron/); api.kxWishAct('kxWishAdd', {}, 'p'); els['#wpTitle'] = { value: 'Pull raglan' }; els['#wpUrl'] = { value: 'https://x.test/p' }; api.kxWishAct('kxWishSave', {}, 'p');
  h = api.viewWish(); assert.match(h, /Pull raglan/); assert.match(h, /href="https:\/\/x\.test\/p"/); }
{ const S = { wish: { yarns: [], patterns: [] }, projects: [{ id: 'a', name: 'A', stage: 'wip' }, { id: 'b', name: 'B', stage: 'wip' }, { id: 'c', name: 'C', stage: 'wip' }, { id: 'd', name: 'D', stage: 'attente' }] };
  const { api, toasts, els, stubs } = mk(S);
  api.kxSetAct('kxSetMode', {}, ''); assert.equal(stubs.KX.setMode, true);
  api.kxSetAct('kxSetTog', { dataset: { id: 'a' } }, ''); els['#setName'] = { value: 'Printemps' }; api.kxSetAct('kxSetCreate', {}, ''); assert.match(toasts.pop(), /deux WIP/, 'un set lie au moins deux WIP');
  api.kxSetAct('kxSetTog', { dataset: { id: 'b' } }, ''); api.kxSetAct('kxSetCreate', {}, ''); assert.equal(S.projects[0].wipSet, 'Printemps'); assert.equal(S.projects[1].wipSet, 'Printemps'); assert.equal(S.projects[2].wipSet, undefined); assert.equal(stubs.KX.setMode, false);
  const g = api.setGroups(S.projects.filter((p) => p.stage === 'wip')); assert.equal(g.sets.length, 1); assert.equal(g.sets[0].items.length, 2); assert.equal(g.rest.length, 1);
  assert.match(api.setSectionsHtml(g.sets, { n: 0 }), /Printemps[\s\S]*2 WIP[\s\S]*kxSetDissolve[\s\S]*kxSetOut/);
  // un nom déjà utilisé ajoute au set existant (même avec un seul WIP coché)
  api.kxSetAct('kxSetMode', {}, ''); api.kxSetAct('kxSetTog', { dataset: { id: 'c' } }, ''); els['#setName'] = { value: ' printemps ' }; api.kxSetAct('kxSetCreate', {}, ''); assert.equal(S.projects[2].wipSet, 'Printemps');
  api.kxSetAct('kxSetOut', { dataset: { id: 'c' } }, ''); assert.equal(S.projects[2].wipSet, undefined);
  api.kxSetAct('kxSetDissolve', {}, 'Printemps'); assert.ok(S.projects.every((p) => !p.wipSet), 'délier : les WIP restent'); }
// câblage : cœur à côté des favoris, un seul « + Ajouter un patron » dans l'en-tête de la bibliothèque, images en précache
assert.match(app, /data-v="wish" aria-label="Wishlist"/); assert.match(app, /else if \(S\.tab === 'wish'\) h = viewWish\(\);/); assert.match(app, /data-act="kxSetMode"/);
assert.ok(!/dos-libadd/.test(app), 'doublon « + Ajouter un patron » retiré de l’en-tête'); assert.ok(app.indexOf('data-act="kxAdd" aria-label="Ajouter un patron"') > 0, 'le « + » de la barre du haut reste');
for (const f of fs.readdirSync('assets/wish')) assert.ok(sw.includes("'assets/wish/" + f + "'"), 'précache ' + f);
assert.ok(/wishSeed/.test(seedFn) && /carnet\.wish/.test(app) && /wish:S\.wish/.test(app), 'sauvegarde ZIP');
assert.ok(/\.dos-yarn\b/.test(css) && /\.dos-set\b/.test(css));
console.log('patch97 : ok');
