// Garde-fous de structure : pas de fonction en double, pas de code mort dans app.js.
// Un échec ici veut dire : une fonction du même nom existe déjà (réutilise-la) ou une fonction n'est jamais appelée (supprime-la ou branche-la).
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const others = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === 'node_modules' || e.name === 'tests' || e.name === 'docs' || e.name.startsWith('.')) continue; const f = path.join(d, e.name);
  if (e.isDirectory()) walk(f); else if (/\.(html|js|mjs)$/.test(e.name) && f !== path.join(root, 'app.js')) others.push(fs.readFileSync(f, 'utf8')); } })(root);
const rest = others.join('\n');
const decl = [...app.matchAll(/^( {2,4})function ([A-Za-z_$][\w$]*)\(/gm)].map((m) => [m[1].length, m[2]]);
const byName = {}; decl.forEach(([ind, n]) => { if (ind === 2) (byName[n] ||= []).push(n); });
const dups = Object.entries(byName).filter(([, v]) => v.length > 1).map(([n]) => n);
assert.deepEqual(dups, [], 'fonctions déclarées plusieurs fois : ' + dups.join(', '));
const ALLOW = { islandExit: 'WIP Island : intouchable, testée par jalon4_6e' };
const dead = [];
for (const [ind, n] of decl) { if (ind !== 2 || ALLOW[n]) continue; const re = new RegExp('(?<![\\w$])' + n.replace(/\$/g, '\\$') + '(?![\\w$])', 'g'); if ((app.match(re) || []).length === 1 && !re.test(rest)) dead.push(n); }
assert.deepEqual(dead, [], 'fonctions jamais appelées (code mort) : ' + dead.join(', '));
console.log('structure OK :', Object.keys(byName).length, 'fonctions, aucun doublon, aucun code mort');
