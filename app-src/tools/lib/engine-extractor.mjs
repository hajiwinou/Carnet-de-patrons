// Extraction VERBATIM de fonctions et constantes d'app.js, avec l'analyseur TypeScript (Phases 3.8 et 3.9).
// Utilisé par tools/gen-patterns-engine.mjs et tools/gen-projects-engine.mjs.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const ts = require('typescript');

/**
 * @param {string} text contenu d'app.js
 * @param {{consts:string[], funcs:string[], populate?:(src:string)=>boolean, hookRe:RegExp}} cfg
 * @param {boolean} strip retirer les lignes de délégation (var xx = host(); if (xx) return …;)
 */
export function collect(text, cfg, strip = true) {
  const sf = ts.createSourceFile('app.js', text, ts.ScriptTarget.ES2020, true);
  let iife = null;
  sf.forEachChild((n) => { if (ts.isExpressionStatement(n)) { let e = n.expression; while (ts.isParenthesizedExpression(e) || ts.isCallExpression(e)) e = e.expression; if (ts.isFunctionExpression(e)) iife = e; } });
  if (!iife) throw new Error('IIFE introuvable');
  const found = new Map(); const extra = [];
  for (const st of iife.body.statements) {
    let src = text.slice(st.getStart(sf), st.end);
    if (strip) src = src.replace(cfg.hookRe, '');
    const item = { pos: st.getStart(sf), src };
    if (ts.isVariableStatement(st)) { for (const d of st.declarationList.declarations) if (cfg.consts.includes(d.name.text)) found.set(d.name.text, item); }
    else if (ts.isFunctionDeclaration(st) && cfg.funcs.includes(st.name.text)) found.set(st.name.text, item);
    else if (cfg.populate && ts.isExpressionStatement(st) && cfg.populate(src)) extra.push(item);
  }
  const missing = [...cfg.consts, ...cfg.funcs].filter((n) => !found.has(n));
  if (missing.length) throw new Error('éléments introuvables : ' + missing);
  if (cfg.populate && !extra.length) throw new Error('instruction de remplissage introuvable');
  return { found, ordered: [...found.values(), ...extra].sort((a, b) => a.pos - b.pos).map((x) => x.src), FUNCS: cfg.funcs, CONSTS: cfg.consts };
}

export function generate(text, cfg) {
  const { found, ordered, FUNCS, CONSTS } = collect(text, cfg, true);
  const items = ordered.map((x) => x.replace(/^var /, 'const ').replace(/^/gm, '  '));
  const out = `${cfg.header}
export function ${cfg.factory}({ ${cfg.deps.join(', ')} }) {
${cfg.deps.map((d) => `  if (typeof ${d} !== 'function') throw new TypeError('${cfg.factory} : ${d} requis.');`).join('\n')}
${items.join('\n\n')}

  return Object.freeze({
    ${CONSTS.join(', ')},
    ${FUNCS.join(', ')}
  });
}
`;
  return { out, count: found.size };
}
