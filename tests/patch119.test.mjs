// Patch 119 : accueil qui ne dépasse plus de l'écran, nouveautés en anglais seulement, trois créatrices de plus.
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { languageOf, tidy, readSource } from '../tools/veille.mjs';

// 1) CSS : la colonne de l'accueil peut rétrécir (sans cela, un contenu large l'élargit et tout est coupé à droite sur téléphone)
const css = fs.readFileSync('theme/components.css', 'utf8');
assert.match(css, /\.dos-home \{ display: grid; grid-template-columns: minmax\(0, 1fr\);/);
assert.ok(!/\.dos-home \{[^}]*!important/.test(css), 'pas de !important');

// 2) veille : une seule version par patron, en anglais, sans le nom de la langue
const L = (titre, lien = 'https://x.test/p') => languageOf({ titre, lien });
assert.deepEqual(L('Isa Vest - Dansk'), { skip: true, titre: 'Isa Vest' });
assert.deepEqual(L('Isa Vest - English'), { skip: false, titre: 'Isa Vest' });
assert.deepEqual(L('SANDOK Tank top English'), { skip: false, titre: 'SANDOK Tank top' });
assert.deepEqual(L('SANDOK Tank top Norsk'), { skip: true, titre: 'SANDOK Tank top' });
assert.deepEqual(L('Tank top (English)'), { skip: false, titre: 'Tank top' });
assert.deepEqual(L('Tank top [Deutsch]'), { skip: true, titre: 'Tank top' });
assert.deepEqual(L('Tank top | Svenska'), { skip: true, titre: 'Tank top' });
assert.deepEqual(L('Tank top - Français version'), { skip: true, titre: 'Tank top' });
assert.deepEqual(L('Cardigan – English / Norsk'), { skip: false, titre: 'Cardigan' }, 'bilingue avec anglais : gardé');
assert.deepEqual(L('Cardigan English Norsk'), { skip: false, titre: 'Cardigan' }, 'bilingue sans séparateur : gardé');
assert.deepEqual(L('French Braid Cardigan'), { skip: false, titre: 'French Braid Cardigan' }, 'une langue au milieu du titre n’est pas touchée');
assert.deepEqual(L('English'), { skip: false, titre: 'English' }, 'titre réduit à un nom de langue : inchangé');
assert.deepEqual(L('Blouse 1 rose'), { skip: false, titre: 'Blouse 1 rose' });
const rows = tidy([
  { designer: 'Mathilde Knits', titre: 'Isa Vest - Dansk', lien: 'https://m.test/isa-vest-dansk' },
  { designer: 'Mathilde Knits', titre: 'Isa Vest - English', lien: 'https://m.test/isa-vest-english' },
  { designer: 'Mathilde Knits', titre: 'Isa Vest', lien: 'https://m.test/isa-vest' },
  { designer: 'Autre', titre: 'Isa Vest', lien: 'https://a.test/isa-vest' },
  { designer: 'X', titre: '', lien: 'https://a.test/1' }, { designer: 'X', titre: '', lien: 'https://a.test/2' }]);
assert.deepEqual(rows.map((r) => r.lien), ['https://m.test/isa-vest-english', 'https://a.test/isa-vest', 'https://a.test/1', 'https://a.test/2'], 'dédoublonné par créatrice + titre, entrées sans titre conservées');

// boutique Shopify simulée : un produit par langue -> une seule carte
const realFetch = globalThis.fetch;
const reply = (body, type) => ({ ok: true, status: 200, json: async () => body, text: async () => body, headers: { get: () => type } });
globalThis.fetch = async (url) => {
  if (String(url).includes('/products.json')) return reply({ products: [
    { title: 'Tank top Norsk', handle: 'tank-top-norsk', product_type: 'Knitting pattern', images: [], published_at: '2026-12-01T10:00:00Z' },
    { title: 'Tank top English', handle: 'tank-top-english', product_type: 'Knitting pattern', images: [], published_at: '2026-12-01T10:00:00Z' }] });
  return reply('<ul>' +
    '<li><a href="/patterns/library/caro-top"><img src="/x.jpg"></a><a href="/patterns/library/caro-top">Caro Top</a></li>' +
    '<li><a href="https://www.ravelry.com/patterns/library/sophia-off-shoulder"><img src="/y.jpg"></a><a href="/patterns/library/sophia-off-shoulder">Sophia Off Shoulder</a></li></ul>', 'text/html');
};
try {
  const shop = tidy(await readSource({ nom: 'Tuva Sandok', type: 'shopify', url: 'https://sandok.co' }));
  assert.deepEqual(shop.map((r) => r.titre), ['Tank top'], 'Shopify : seule la version anglaise reste, sans le nom de la langue');
  const rav = await readSource({ nom: 'Mathilde Knits', type: 'ravelry', url: 'https://www.ravelry.com/patterns/sources/mathilde-knits-website' });
  assert.deepEqual(rav.map((r) => r.titre), ['Caro Top', 'Sophia Off Shoulder'], 'Ravelry : le titre vient du lien avec du texte, pas de l’adresse (la photo n’a pas de texte)');
  assert.equal(rav.length, 2, 'un patron = une entrée même avec deux liens (photo + titre)');
} finally { globalThis.fetch = realFetch; }

// 3) sources : les trois créatrices demandées, avec leurs autres façons d'écrire le nom
const sources = JSON.parse(fs.readFileSync('tools/veille-sources.json', 'utf8'));
for (const [nom, alias] of [['Mathilde Knits', 'MathildeKnits'], ['madebyrosh', 'Made by Rosh'], ['Wool & Beyond', 'Wool and Beyond']]) {
  const s = sources.find((x) => x.nom === nom); assert.ok(s, nom); assert.ok(/^https:\/\/www\.ravelry\.com\//.test(s.url)); assert.equal(s.type, 'ravelry'); assert.ok(s.alias.includes(alias), `${nom} : alias ${alias}`);
}

// 4) application : mêmes règles sur les nouveautés déjà enregistrées dans nouveautes.json (code réel d'app.js, sans navigateur)
const app = fs.readFileSync('app.js', 'utf8');
const blk = (start, endStr) => { const i = app.indexOf(start), j = app.indexOf(endStr, i); assert.ok(i > 0 && j > i, start); return app.slice(i, j + endStr.length); };
const ui = blk('var KX = {', "else if (a.indexOf('kxSet') === 0) kxSetAct(a, b, v);\n  }").replace(/document\.addEventListener\([^\n]*\n/g, '\n');
const mk = (S) => {
  const norm = (s) => String(s || '').trim(), gkey = (s) => norm(s).toLowerCase(); let wished = 0;
  const stubs = { load: (k, d) => d, keep() {}, S, esc: (x) => String(x == null ? '' : x).replace(/[&<>"]/g, ''), $: () => null, render() {}, toast() {}, getBlobUrl: () => '',
    coverImgHtml: () => '', normAuthor: norm, gkey, pjStageOf: (p) => p.stage, pjCoverId: () => '', lastActivity: () => 0, isFavA: () => false, ico: () => '', blissIco: () => '', dz: (h) => h, dzp: (h) => h,
    uid: () => 'u' + (++wished), wishSave() {}, DLG: null, document: { querySelector: () => null, querySelectorAll: () => [] }, window: { scrollTo() {} }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, fetch: () => Promise.reject(new Error('x')) };
  const names = Object.keys(stubs);
  return new Function(...names, ui + ';return {KX,viewHome,kxNewsAct};')(...names.map((n) => stubs[n]));
};
const S = () => ({ tab: 'home', projects: [], ideas: [], folders: [], patterns: [], wish: { patterns: [] } });
const now = new Date().toISOString();
const state = S(), api = mk(state);
api.KX.news = [
  { designer: 'Mathilde Knits', titre: 'Isa Vest - Dansk', lien: 'https://m.test/isa-vest-dansk', date: now },
  { designer: 'Mathilde Knits', titre: 'Isa Vest - English', lien: 'https://m.test/isa-vest-english', date: now },
  { designer: 'Tuva Sandok', titre: 'SANDOK Tank top Norsk', lien: 'https://s.test/tank-top-norsk', date: now },
  { designer: 'Tuva Sandok', titre: 'SANDOK Tank top English', lien: 'https://s.test/tank-top-english', date: now },
  { designer: 'MFTK', titre: 'Blouse 1', lien: 'https://f.test/blouse-1', date: now }];
const home = api.viewHome();
const cardTitles = [...home.matchAll(/<article class="dos-newscard">[\s\S]*?<b>([^<]*)<\/b>/g)].map((m) => m[1]);
assert.deepEqual(cardTitles, ['Isa Vest', 'SANDOK Tank top', 'Blouse 1'], 'une carte par patron, en anglais, sans nom de langue');
assert.ok(!/Dansk|Norsk|English/.test(home.slice(home.indexOf('hmN'))), 'plus aucun nom de langue dans les nouveautés');
assert.match(home, /aria-label="3 à découvrir"/, 'le compteur ne compte que les cartes affichées');
api.kxNewsAct('kxNewsWish', null, 'https://m.test/isa-vest-english');
assert.equal(state.wish.patterns[0].title, 'Isa Vest', 'la wishlist reçoit le titre sans la langue');
console.log('Patch 119 : accueil sans débordement, nouveautés en anglais seulement, 10 créatrices suivies OK');
