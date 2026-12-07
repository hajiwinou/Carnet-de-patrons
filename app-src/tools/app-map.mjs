#!/usr/bin/env node
// Génère docs/project/APP-JS-MAP.md : où vit chaque famille de fonctions dans app.js (pour réutiliser avant de créer).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lines = fs.readFileSync(path.join(root, 'app.js'), 'utf8').split('\n');
const fam = {};
lines.forEach((l, i) => { const m = l.match(/^  function ([A-Za-z_$][\w$]*)\(/); if (!m) return; const n = m[1];
  const k = (n.match(/^(pj|pin|view|bliss|island|doc|tool|pat|dz|esc|is|get|set)/) || [, 'autres'])[1]; (fam[k] ||= []).push([n, i + 1]); });
let out = '# APP-JS-MAP — généré par `node tools/app-map.mjs` (ne pas éditer à la main)\n\nAvant de créer une fonction, cherche ici (et avec grep) si elle existe déjà.\n\n';
for (const [k, v] of Object.entries(fam).sort((a, b) => b[1].length - a[1].length)) out += `## ${k}* — ${v.length} fonctions (lignes ${v[0][1]}–${v[v.length - 1][1]})\n${v.map(([n, l]) => `${n}:${l}`).join(', ')}\n\n`;
fs.writeFileSync(path.join(root, 'docs/project/APP-JS-MAP.md'), out); console.log('APP-JS-MAP.md :', Object.values(fam).flat().length, 'fonctions');
