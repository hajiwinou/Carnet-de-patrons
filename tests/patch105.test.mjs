import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
test('PDF viewer exposes a download action', () => {
  assert.match(read('../index.html'), /data-act="vdownload"[^>]*>↓ Télécharger/);
  assert.match(read('../app-src/core.js'), /a === 'vdownload'[\s\S]*?downloadCurrentPdf\(\)/);
  assert.match(read('../app-src/pdf-reader.js'), /async function downloadCurrentPdf\(\)/);
});
test('PDF download resolves the currently opened attachment or main PDF', () => {
  const s = read('../app-src/pdf-reader.js');
  assert.match(s, /var blobId = V\.docId \|\| \(p\.source && p\.source\.pdf\)/);
  assert.ok(s.includes("a.download = base + '.pdf'"));
});
test('PDF rank counter is compact on small screens', () => {
  const s = read('../styles.css');
  assert.match(s, /#vrc \.vrc-bar \{ max-width: 164px/);
  assert.match(s, /#vrc \.vrc-b \{ width: 40px; height: 42px/);
});
test('pattern and WIP thumbnails preserve image proportions', () => {
  const s = read('../theme/components.css');
  assert.match(s, /\.dos-pcard__cover img \{[^}]*object-fit: contain/);
  assert.match(s, /\.dos-pcard__thumb img \{[^}]*object-fit: contain/);
  assert.match(s, /\.dos-pjhead__cover img \{[^}]*object-fit: contain/);
});
