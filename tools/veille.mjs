#!/usr/bin/env node
// Veille des nouveaux patrons : lit tools/veille-sources.json et écrit nouveautes.json (lu par l'accueil de knittingOS).
// Types : "shopify" (boutique : <url>/products.json) ou "rss" (flux RSS/Atom d'un blog, Substack, etc.). Remplir "url" ; vide = ignoré.
// Usage : node tools/veille.mjs      (Node 18+, aucune dépendance)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = JSON.parse(fs.readFileSync(path.join(root, 'tools/veille-sources.json'), 'utf8'));
const OUT = path.join(root, 'nouveautes.json');
const vus = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : [];
const ids = new Set(vus.map((p) => p.lien));
const get = (u) => fetch(u, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'knittingOS-veille/1.0' } });
const tag = (s, t) => ((s.match(new RegExp('<' + t + '[^>]*>([\\s\\S]*?)</' + t + '>')) || [])[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
async function lire({ nom, type, url }) {
  const base = url.replace(/\/+$/, '');
  if (type === 'shopify') {
    const j = await (await get(base + '/products.json?limit=30')).json();
    return j.products.map((p) => ({ designer: nom, titre: p.title, lien: base + '/products/' + p.handle, image: (p.images && p.images[0] && p.images[0].src) || '', date: p.published_at }));
  }
  const xml = await (await get(url)).text();
  return (xml.match(/<(item|entry)[\s\S]*?<\/\1>/g) || []).slice(0, 20).map((e) => ({
    designer: nom, titre: tag(e, 'title').replace(/<[^>]+>/g, ''),
    lien: tag(e, 'link') || (e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '',
    image: (e.match(/<img[^>]+src="([^"]+)"/) || e.match(/<media:content[^>]+url="([^"]+)"/) || e.match(/<enclosure[^>]+url="([^"]+)"/) || [])[1] || '',
    date: tag(e, 'pubDate') || tag(e, 'published') || tag(e, 'updated'),
  }));
}
const nouveaux = [];
for (const s of SOURCES) {
  if (!s.url) { console.warn('– ' + s.nom + ' : pas d’adresse (à remplir dans tools/veille-sources.json)'); continue; }
  try {
    for (const p of await lire(s)) if (/^https?:\/\//.test(p.lien) && !ids.has(p.lien)) { p.detecte = new Date().toISOString(); nouveaux.push(p); ids.add(p.lien); }
  } catch (e) { console.warn('✗ ' + s.nom + ' : ' + e.message); }
}
const tout = nouveaux.concat(vus).slice(0, 300);
fs.writeFileSync(OUT, JSON.stringify(tout, null, 1));
console.log(nouveaux.length + ' nouveauté(s), ' + tout.length + ' au total → nouveautes.json');
