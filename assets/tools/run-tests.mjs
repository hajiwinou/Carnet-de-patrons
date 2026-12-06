#!/usr/bin/env node
// Lance TOUS les tests et décide du résultat sur le CODE DE SORTIE (0 = passé). Sortie : 1 si un seul échoue.
// Usage : node tools/run-tests.mjs [--e2e] [--snap] [filtre]   (--e2e : parcours navigateur ; --snap : instantanés HTML identiques à la référence — pour les refactorisations ; Chrome + playwright requis)
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); const e2e = args.includes('--e2e'); const snap = args.includes('--snap'); const filter = args.find((a) => !a.startsWith('--'));
const files = fs.readdirSync(path.join(root, 'tests')).filter((f) => f.endsWith('.test.mjs') && (!filter || f.includes(filter))).sort();
const SKIP = { 'phase2_8_backup_format.test.mjs': 'jszip absent' };
let ok = 0; const bad = []; const skipped = [];
for (const f of files) {
  const r = spawnSync('node', [path.join('tests', f)], { cwd: root, encoding: 'utf8' });
  if (r.status === 0) { ok++; continue; }
  if (SKIP[f] && /Cannot find (module|package)/.test(r.stderr || '')) { skipped.push(f + ' (' + SKIP[f] + ')'); continue; }
  bad.push(f); console.log('ÉCHEC ' + f + '\n' + String(r.stderr || r.stdout).split('\n').filter((l) => /Error|test\.mjs:/.test(l)).slice(0, 3).join('\n'));
}
if (e2e) {
  for (const f of ['parcours.py', 'backup.py', 'audio.py']) {
    const r = spawnSync('python3', ['tests/e2e/' + f], { cwd: root, encoding: 'utf8' });
    if (r.status === 0) { ok++; console.log(r.stdout.trim()); }
    else if (r.status === 2) skipped.push('e2e/' + f + ' (' + r.stdout.trim() + ')');
    else { bad.push('e2e/' + f); console.log('ÉCHEC e2e/' + f + '\n' + (r.stdout + r.stderr).split('\n').filter((l) => l.trim() && !/agent-proxy|^Allowed|^Use the/.test(l)).slice(-8).join('\n')); }
  }
}
if (snap) {
  const r = spawnSync('python3', ['tests/snap/snap.py', '--check'], { cwd: root, encoding: 'utf8' });
  if (r.status === 0) { ok++; console.log(r.stdout.trim()); } else { bad.push('snap/snap.py'); console.log('ÉCHEC instantanés\n' + r.stdout.split('\n').slice(0, 6).join('\n')); }
}
console.log(`\n${ok} réussis · ${bad.length} échoués · ${skipped.length} ignorés${skipped.length ? ' : ' + skipped.join(', ') : ''}`);
process.exit(bad.length ? 1 : 0);
