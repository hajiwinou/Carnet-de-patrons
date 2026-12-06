import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
test('Archive Bureau exposes separate patron and pin entry points', () => {
  assert.match(app, /data-act="kxGoSort">Ranger mes patrons/);
  assert.match(app, /data-act="kxPinStart">.*Ranger mes pins/);
  assert.match(app, /S\.tab === 'lib'.*viewArchiveHistory/s);
  assert.match(app, /S\.tab === 'idea'.*viewArchiveHistory/s);
});
test('Pin Papers supports category, multiple boards, suggestions and undo', () => {
  assert.match(app, /function kxPinSortSuggest/);
  assert.match(app, /function kxPinSortAct/);
  assert.match(app, /selectedBoards\.push/);
  assert.match(app, /data-act="kxPinUndo"/);
  assert.match(app, /archiveFiledAt/);
});
test('Archive sessions and histories persist independently', () => {
  assert.match(app, /carnet\.archiveBureau\./);
  assert.match(app, /function kxArchiveHistory/);
  assert.match(app, /kxArchiveSave\('patterns'/);
  assert.match(app, /kxPinSortSave/);
});
test('Desktop and mobile Pin Papers layouts are defined', () => {
  assert.match(css, /\.dos-pinpapers__layout/);
  assert.match(css, /@media\(max-width:720px\)/);
});
