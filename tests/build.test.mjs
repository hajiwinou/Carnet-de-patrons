// app.js doit être EXACTEMENT ce que produit `node tools/build-app.mjs` à partir de app-src/.
// Échec = tu as édité app.js à la main (modifie app-src/<domaine>.js puis relance la construction), ou oublié de reconstruire.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { build } from '../tools/build-app.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
assert.equal(fs.readFileSync(path.join(root, 'app.js'), 'utf8') === build(), true, "app.js n'est pas à jour : node tools/build-app.mjs");
console.log('build OK : app.js = construction de app-src/');
