import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const app = fs.readFileSync('app.js', 'utf8');
const core = fs.readFileSync('app-src/core.js', 'utf8');
test('app.js reste identique à la construction depuis app-src (anti-régression patch 105)', async () => {
  const { build } = await import('../tools/build-app.mjs');
  assert.equal(build(), app);
});
test('les 8 thèmes sont acceptés', () => {
  assert.match(app, /v === 'backrooms' \|\| v === 'gothic'/);
  assert.match(app, /\['backrooms', 'Backrooms'\], \['gothic', 'Gothic'\]/);
});
test('Pin Papers est lancé depuis Idées uniquement', () => {
  assert.match(app, /function viewIdeas\(\) \{ if \(KX\.pinSortOn\) return viewPinSortGame\(\)/);
  assert.doesNotMatch(app, /dos-pinpapers__launch/);
  assert.doesNotMatch(app, /function viewTools\(\) \{ if \(KX\.pinSortOn\)/);
});
test('boutons Historique branchés', () => {
  assert.match(app, /a === 'kxSortHistory'/);
  assert.match(app, /a === 'kxPinHistory'/);
});
test('PDF : bouton Télécharger et repli si une page ne s’affiche pas', () => {
  assert.match(app, /a === 'vdownload'/);
  assert.match(app, /vrr-err/);
  assert.ok(fs.readFileSync('index.html', 'utf8').includes('data-act="vdownload"'));
});
