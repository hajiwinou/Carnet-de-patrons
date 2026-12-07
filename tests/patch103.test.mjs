import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('.');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
test('top bar exposes a home icon that returns to the home tab', () => {
  assert.match(app, /dos-topbar__homeicon[\s\S]*?data-v="set"[\s\S]*?blissIco\('nav-settings'\)/);
});
test('bottom navigation uses dedicated theme-specific icon symbols', () => {
  for (const id of ['nav-lib','nav-projects','nav-ideas','nav-journal','nav-tools','nav-settings']) {
    assert.ok(app.includes(`'${id}'`), `missing ${id} navigation symbol`);
  }
});
test('Pin Papers is reachable from Ideas and patron sorting remains in Library', () => {
  assert.match(app, /function viewIdeas\(\)[\s\S]*?data-act="kxPinStart"[\s\S]*?Ranger mes pins/);
  assert.match(app, /function viewLib\(\)[\s\S]*?data-act="kxGoSort"[\s\S]*?Ranger mes patrons/);
});
test('every theme sprite contains the custom navigation icon family', () => {
  const files = ['icones/icones-sprite.svg', ...['aero','ethereal','pearl','baroque','circus','backrooms','gothic'].map(x => `icones/themes/sprite-${x}.svg`)];
  for (const file of files) {
    const svg = fs.readFileSync(path.join(root, file), 'utf8');
    for (const id of ['home','nav-lib','nav-projects','nav-ideas','nav-journal','nav-tools','nav-settings','top-search','top-fav','top-wish','top-add','top-tools','top-settings']) {
      assert.ok(svg.includes(`id="ic-${id}"`), `${file} missing ${id}`);
    }
  }
});
