// Manifeste SHA-256 d'une arborescence : `node tools/manifest.mjs write <sortie>` | `verify <manifeste>` | `diff <manifeste-ancien>` (liste ajoutés / modifiés / supprimés par rapport au dossier courant)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const root = process.cwd(); const SKIP = new Set(['node_modules', '.git']); const SKIP_FILES = /^(BASE-MANIFEST\.sha256|.*\.zip)$/;
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else if (!SKIP_FILES.test(e.name)) out.push(p); } return out; };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const current = () => Object.fromEntries(walk(root).map((f) => [path.relative(root, f).split(path.sep).join('/'), sha(f)]));
const read = (f) => Object.fromEntries(fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { const i = l.indexOf('  '); return [l.slice(i + 2), l.slice(0, i)]; }));
const [cmd, file] = process.argv.slice(2);
if (cmd === 'write') { const m = current(); fs.writeFileSync(file, Object.entries(m).map(([p, h]) => h + '  ' + p).join('\n') + '\n'); console.log(Object.keys(m).length + ' fichiers → ' + file); }
else if (cmd === 'verify' || cmd === 'diff') {
  const old = read(file), now = current(), added = Object.keys(now).filter((p) => !(p in old)), removed = Object.keys(old).filter((p) => !(p in now)), changed = Object.keys(now).filter((p) => p in old && old[p] !== now[p]);
  if (cmd === 'diff') { console.log(JSON.stringify({ ajoutés: added, modifiés: changed, supprimés: removed }, null, 2)); }
  else { console.log(`${Object.keys(old).length} fichiers de référence : ${changed.length} modifié(s), ${added.length} ajouté(s), ${removed.length} supprimé(s)`); process.exit(changed.length || added.length || removed.length ? 1 : 0); }
} else { console.error('usage : write <sortie> | verify <manifeste> | diff <manifeste>'); process.exit(2); }
