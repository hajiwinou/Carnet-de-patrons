#!/usr/bin/env node
// Veille des nouveaux patrons : sources officielles publiques, sans API privée ni dépendance.
// Types : shopify (catalogue public), rss (RSS/Atom), ravelry (page publique de créatrice).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'tools/veille-sources.json');
const outPath = path.join(root, 'nouveautes.json');
const headers = { 'user-agent': 'knittingOS-pattern-watch/2.0 (+https://github.com/)' };

function canonical(value) {
  try { const u = new URL(value); u.hash = ''; u.search = ''; return u.href.replace(/\/$/, ''); }
  catch { return ''; }
}
function clean(value = '') {
  return String(value).replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ').trim();
}
function firstImage(html) {
  const m = html.match(/<(?:img|media:content|enclosure)[^>]*(?:src|url)=["']([^"']+)["'][^>]*>/i)
    || html.match(/<(?:img|media:content|enclosure)[^>]*(?:data-src)=["']([^"']+)["'][^>]*>/i);
  return m ? absolute(m[1], 'https://www.ravelry.com/') : '';
}
function absolute(value, base) {
  try { return new URL(value, base).href; } catch { return ''; }
}
// Langue : une boutique publie souvent un produit par langue (« Isa Vest - Dansk », « Isa Vest - English »).
// On ne garde que l'anglais et on retire le nom de la langue, quand il termine le titre, pour que la carte n'affiche plus la langue.
const LANG = '(?:english|anglais|norsk|norwegian|norv[ée]gien|dansk|danish|danois|svenska|swedish|su[ée]dois|suomi|finnish|deutsch|german|allemand|fran[çc]ais|french|espa[ñn]ol|spanish|espagnol|italiano|italian|italien|nederlands|dutch|n[ée]erlandais|portugu[êe]s|portuguese|polski|polish|[ií]slenska|icelandic|eesti|estonian|[čc]e[šs]tina|czech|magyar|hungarian|t[üu]rk[çc]e|turkish)';
const LANGS = `${LANG}(?:(?:\\s*(?:[,/&+·|]|\\band\\b|\\bet\\b|\\bog\\b|\\bund\\b)\\s*|\\s+)${LANG})*`;
const LANG_TAIL = new RegExp(`(?:\\s*[(\\[\\-–—|/:·,]\\s*|\\s+)(${LANGS})(?:\\s+(?:version|edition|pattern))?\\s*[)\\]]?\\s*$`, 'i');
const LANG_ONE = new RegExp(LANG, 'gi');
export function languageOf(item) {
  const titre = String(item.titre || '');
  const m = LANG_TAIL.exec(titre);
  if (!m) return { skip: false, titre };
  const words = (m[1].match(LANG_ONE) || []).map((x) => x.toLowerCase());
  return { skip: !words.includes('english') && !words.includes('anglais'), titre: titre.slice(0, m.index).replace(/[\s(\[\-–—|/:·,]+$/, '') || titre };
}
// Garde une seule version (anglaise) par patron et par créatrice, dans l'ordre reçu.
const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function tidy(rows) {
  const keys = new Set();
  const out = [];
  for (const row of rows) {
    const lang = languageOf(row);
    if (lang.skip) continue;
    const next = { ...row, titre: lang.titre };
    const key = `${plain(row.designer)}|${plain(lang.titre)}`;
    if (lang.titre && keys.has(key)) continue;
    keys.add(key);
    out.push(next);
  }
  return out;
}
async function get(url, accept = '*/*') {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { ...headers, accept } });
  if (!response.ok) throw new Error(`HTTP ${response.status} (${url})`);
  return response;
}
function isPatternProduct(product) {
  const type = String(product.product_type || '').toLowerCase();
  if (type) return /pattern|opskrift|strikke|knitting|crochet|digital/.test(type);
  const title = String(product.title || '').toLowerCase();
  return !/(\byarn\b|\bgarn\b|needles?|aiguilles?|accessor(?:y|ies)|gift ?card|merchandise|stitch markers?)/.test(title);
}
async function readShopify({ nom, url }) {
  const base = url.replace(/\/+$/, '');
  const response = await get(`${base}/products.json?limit=100&sort_by=created-descending`, 'application/json');
  const data = await response.json();
  if (!Array.isArray(data.products)) throw new Error('réponse Shopify sans liste products');
  return data.products.filter(isPatternProduct).map((p) => ({
    designer: nom,
    titre: clean(p.title) || 'Nouveau patron',
    lien: `${base}/products/${encodeURIComponent(p.handle || '')}`,
    image: (p.images && p.images[0] && (p.images[0].src || p.images[0].url)) || '',
    date: p.published_at || p.created_at || ''
  }));
}
function readFeed(xml, nom, base) {
  const entries = xml.match(/<(item|entry)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi) || [];
  return entries.slice(0, 40).map((entry) => {
    const title = (entry.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/i) || [])[1] || '';
    const linkTag = (entry.match(/<link\b[^>]*>/i) || [])[0] || '';
    const linkText = (entry.match(/<link(?:\s[^>]*)?>([\s\S]*?)<\/link>/i) || [])[1] || '';
    const href = (linkTag.match(/href=["']([^"']+)["']/i) || [])[1] || clean(linkText);
    const date = (entry.match(/<(?:pubDate|published|updated|dc:date)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated|dc:date)>/i) || [])[1] || '';
    return { designer: nom, titre: clean(title), lien: absolute(href, base), image: firstImage(entry), date: clean(date) };
  }).filter((p) => p.titre && p.lien);
}
async function readRavelry({ nom, url }) {
  const response = await get(url, 'text/html,application/xhtml+xml');
  const html = await response.text();
  const base = 'https://www.ravelry.com/';
  const matches = [...html.matchAll(/<a\b[^>]*href=["'](https?:\/\/www\.ravelry\.com)?(\/patterns\/library\/[^"'#?]+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  const rows = [];
  const byLink = new Map();
  for (const match of matches) {
    const link = absolute((match[1] || '') + match[2], base);
    if (!link) continue;
    const text = clean(match[3]);
    const known = byLink.get(link);
    if (known) { if (!known.text && text) { known.row.titre = text; known.text = text; } continue; }
    if (rows.length >= 40) break;
    const at = match.index || 0;
    const context = html.slice(Math.max(0, at - 900), Math.min(html.length, at + 1800));
    const title = text || decodeURIComponent(match[2].split('/').filter(Boolean).pop().replace(/-/g, ' '));
    const date = (context.match(/<time\b[^>]*datetime=["']([^"']+)["']/i) || [])[1] || '';
    const row = { designer: nom, titre: title, lien: link, image: firstImage(context), date };
    rows.push(row); byLink.set(link, { row, text });
  }
  if (!rows.length) throw new Error('aucun patron détecté sur la page publique Ravelry (structure modifiée ou accès refusé)');
  return rows;
}
async function readSource(source) {
  if (source.type === 'shopify') return readShopify(source);
  if (source.type === 'ravelry') return readRavelry(source);
  if (source.type === 'rss') {
    const response = await get(source.url, 'application/rss+xml, application/atom+xml, application/xml, text/xml');
    return readFeed(await response.text(), source.nom, source.url);
  }
  throw new Error(`type de source inconnu : ${source.type}`);
}

async function main() {
  const SOURCES = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
  const previous = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : [];
  const oldRows = Array.isArray(previous) ? previous : [];
  const seen = new Set(oldRows.map((p) => canonical(p.lien)).filter(Boolean));
  const discovered = [];
  const report = [];
  for (const source of SOURCES) {
    if (!source.url) { report.push(`– ${source.nom} : adresse manquante`); continue; }
    try {
      const rows = await readSource(source);
      let added = 0;
      let otherLang = 0;
      for (const item of rows) {
        const link = canonical(item.lien);
        if (!link || !/^https:\/\//i.test(link) || seen.has(link) || !item.titre) continue;
        item.lien = link;
        if (languageOf(item).skip) { otherLang++; continue; }
        item.image = /^https:\/\//i.test(item.image || '') ? item.image : '';
        item.detecte = new Date().toISOString();
        if (Array.isArray(source.alias) && source.alias.length) item.alias = source.alias;
        discovered.push(item); seen.add(link); added++;
      }
      report.push(`✓ ${source.nom} : ${rows.length} entrée(s), ${added} nouvelle(s)${otherLang ? `, ${otherLang} autre(s) langue(s) ignorée(s)` : ''}`);
    } catch (error) {
      report.push(`✗ ${source.nom} : ${error.message}`);
    }
  }
  // tidy() retire aussi les anciennes entrées dans une autre langue et les doublons déjà présents dans le fichier.
  const all = tidy(discovered.concat(oldRows)).slice(0, 300);
  fs.writeFileSync(outPath, JSON.stringify(all, null, 2) + '\n');
  console.log(report.join('\n'));
  console.log(`${discovered.length} nouveauté(s) ajoutée(s), ${all.length} au total → nouveautes.json`);
  if (report.every((line) => line.startsWith('✗') || line.startsWith('–'))) process.exitCode = 1;
}
export { readSource, readRavelry };
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
