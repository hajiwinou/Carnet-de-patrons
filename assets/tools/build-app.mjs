#!/usr/bin/env node
// Construit app.js à partir de app-src/ : core.js (repères « @include ») + un fichier par domaine (segments).
// L'ordre du code d'app.js est conservé à l'identique. Aucune dépendance.
// Usage : node tools/build-app.mjs          → écrit app.js
//         node tools/build-app.mjs --check  → sortie 1 si app.js n'est pas à jour (utilisé par tests/build.test.mjs)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function build() {
  const cache = {}; const used = new Set(); const all = new Set();
  const seg = (f, id) => {
    if (!cache[f]) { const parts = fs.readFileSync(path.join(root, f), 'utf8').split(/\/\* @segment (\d+) \*\//); cache[f] = {}; for (let i = 1; i < parts.length; i += 2) { cache[f][parts[i]] = parts[i + 1].replace(/\n$/, ''); all.add(f + '#' + parts[i]); } }
    if (!(id in cache[f])) throw new Error('segment introuvable : ' + f + '#' + id); return cache[f][id];
  };
  const out = fs.readFileSync(path.join(root, 'app-src/core.js'), 'utf8').replace(/\/\* @include (app-src\/[\w-]+\.js)#(\d+) \*\//g, (m, f, id) => {
    if (used.has(f + '#' + id)) throw new Error('segment inclus deux fois : ' + f + '#' + id); used.add(f + '#' + id); return seg(f, id);
  });
  for (const f of fs.readdirSync(path.join(root, 'app-src')).filter((x) => x !== 'core.js' && x.endsWith('.js'))) { try { seg('app-src/' + f, '0'); } catch (e) { /* seul le chargement des segments compte ici */ } }
  const lost = [...all].filter((x) => !used.has(x)); if (lost.length) throw new Error('segments non inclus dans core.js : ' + lost.join(', '));
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = build(); const cur = fs.existsSync(path.join(root, 'app.js')) ? fs.readFileSync(path.join(root, 'app.js'), 'utf8') : '';
  if (process.argv.includes('--check')) { if (out !== cur) { console.error("app.js n'est pas à jour : lance node tools/build-app.mjs"); process.exit(1); } console.log('app.js à jour'); }
  else { fs.writeFileSync(path.join(root, 'app.js'), out); console.log('app.js construit :', (out.length / 1024) | 0, 'Ko'); }
}
