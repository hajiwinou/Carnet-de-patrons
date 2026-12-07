#!/usr/bin/env node
// Veille des nouveaux patrons : sources officielles publiques, sans API privée ni dépendance.
// Types : shopify (catalogue public), rss (RSS/Atom), ravelry (page publique de créatrice).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'tools/veille-sources.json');
const outPath = path.join(root, 'nouveautes.json');
const SOURCES = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const previous = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : [];
const seen = new Set(Array.isArray(previous) ? previous.map((p) => canonical(p.lien)).filter(Boolean) : []);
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
  const used = new Set();
  for (const match of matches) {
    const link = absolute((match[1] || '') + match[2], base);
    if (!link || used.has(link)) continue;
    used.add(link);
    const at = match.index || 0;
    const context = html.slice(Math.max(0, at - 900), Math.min(html.length, at + 1800));
    const title = clean(match[3]) || decodeURIComponent(match[2].split('/').filter(Boolean).pop().replace(/-/g, ' '));
    const date = (context.match(/<time\b[^>]*datetime=["']([^"']+)["']/i) || [])[1] || '';
    rows.push({ designer: nom, titre: title, lien: link, image: firstImage(context), date });
    if (rows.length >= 40) break;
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

const discovered = [];
const report = [];
for (const source of SOURCES) {
  if (!source.url) { report.push(`– ${source.nom} : adresse manquante`); continue; }
  try {
    const rows = await readSource(source);
    let added = 0;
    for (const item of rows) {
      const link = canonical(item.lien);
      if (!link || !/^https:\/\//i.test(link) || seen.has(link) || !item.titre) continue;
      item.lien = link;
      item.image = /^https:\/\//i.test(item.image || '') ? item.image : '';
      item.detecte = new Date().toISOString();
      if (Array.isArray(source.alias) && source.alias.length) item.alias = source.alias;
      discovered.push(item); seen.add(link); added++;
    }
    report.push(`✓ ${source.nom} : ${rows.length} entrée(s), ${added} nouvelle(s)`);
  } catch (error) {
    report.push(`✗ ${source.nom} : ${error.message}`);
  }
}
const oldRows = Array.isArray(previous) ? previous : [];
const all = discovered.concat(oldRows).slice(0, 300);
fs.writeFileSync(outPath, JSON.stringify(all, null, 2) + '\n');
console.log(report.join('\n'));
console.log(`${discovered.length} nouveauté(s) ajoutée(s), ${all.length} au total → nouveautes.json`);
if (report.every((line) => line.startsWith('✗') || line.startsWith('–'))) process.exitCode = 1;
