import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const sources = JSON.parse(fs.readFileSync('tools/veille-sources.json', 'utf8'));
assert.equal(sources.length, 7, 'les sept créatrices configurées sont conservées');
assert.ok(sources.every((s) => s.url && /^https:\/\//.test(s.url)), 'toutes les sources ont une URL HTTPS');
assert.ok(sources.some((s) => s.type === 'shopify'));
assert.ok(sources.some((s) => s.type === 'ravelry'));
assert.ok(sources.every((s) => ['shopify', 'ravelry', 'rss'].includes(s.type)));
assert.ok(!sources.some((s) => !s.url));
assert.ok(fs.existsSync('nouveautes.json'), 'le fichier lu par l’accueil doit exister dans le dépôt');
assert.deepEqual(JSON.parse(fs.readFileSync('nouveautes.json', 'utf8')), [], 'le fichier de départ est un JSON valide');
const script = fs.readFileSync('tools/veille.mjs', 'utf8');
for (const token of ['readShopify', 'readRavelry', 'readFeed', 'isPatternProduct', 'AbortSignal.timeout', 'nouveautes.json']) assert.ok(script.includes(token), `adaptateur présent : ${token}`);
const app = fs.readFileSync('app.js', 'utf8');
assert.match(app, /var fav = favOn \? all\.filter\(kxNewsFav\)/); assert.match(app, /function kxNewsFav\(n\)[\s\S]*?n\.alias/); assert.match(fs.readFileSync('tools/veille.mjs', 'utf8'), /item\.alias = source\.alias/);
assert.match(app, /La veille est momentanément indisponible/);
console.log('Veille : configuration, fichier public, adaptateurs et filtre favoris OK');
