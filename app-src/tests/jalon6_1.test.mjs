import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
// 6.1 Documentation : recherche + filtres de catégorie, aperçu Bliss seulement, état non persisté
assert.ok(app.includes("docCat: ''"), 'état docCat');
assert.ok(app.includes("if ((S.docCat) && docCatOf(post) !== S.docCat) return false;"), 'filtre limité à Bliss');
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes("if (BLISS && S.docs.length) {"), 'ba
assert.ok(app.includes("a === 'docCat'"), 'action docCat');
assert.ok(!/save\w*\([^)]*docCat/.test(app), 'docCat non sauvegardé');
console.log('jalon6_1 OK');
assert.ok(app.includes("blissIco(vid ? 'video' : 'notebook')"), '6.2 icône Article/Vidéo');
// 6.3 Outils : recherche (Bliss seulement, état non persisté)
assert.ok(app.includes("toolQ: ''"), 'état toolQ');
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes("var tq = BLISS ? gkey(S.toolQ || '')
assert.ok(app.includes("t.id === 'toolQ'"), 'saisie toolQ');
// 6.4 REPRENDRE + Récemment utilisés (Outils)
assert.ok(app.includes('resumeCardHtml() +'), '6.4 carte Reprendre (maintenant sur l\u2019Accueil, plus dans la bibliothèque)');
assert.ok(app.includes("pjStageOf(p) === 'wip'"), '6.4 projets WIP seulement');
assert.ok(app.includes("setKeep('carnet.toolRecent'"), '6.4 outils récents enregistrés');
assert.ok(app.includes('Récemment utilisés'), '6.4 section récents');
// 6.5 Dossiers : grille puis page Dossier (Bliss seulement, état non persisté)
assert.ok(app.includes("fOpen: ''"), '6.5 état fOpen');
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes("if (BLISS && S.group === 'folder') {
assert.ok(app.includes("a === 'folderOpen'") && app.includes("a === 'folderBack'"), '6.5 actions');
assert.ok(app.includes('data-act="renF"') && app.includes('data-act="delF"'), '6.5 renommer/supprimer conservés');
// 6.6 Accessibilité (Bliss seulement)
assert.ok(app.includes("load('carnet.a11y', {})"), '6.6 état a11y');
assert.ok(app.includes("a === 'a11ySize'") && app.includes("a === 'a11yTog'"), '6.6 actions');
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes("(BLISS ? themePanel() + a11yPanel() 
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes('if (!BLISS || !document.body) return
// 6.7 Fiche patron allégée (Bliss seulement)
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes("open: BLISS ? {} : { ident: 1 },"), 
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes("var isDefaultOpen = !BLISS &&"), '6.
assert.ok(app.includes('L’essentiel') && app.includes("a === 'secAll'"), '6.7 essentiel + tout déplier/replier');
// 6.8 Tablette : barre complète (Bliss seulement : blissTopbar n'est appelée qu'en aperçu)
assert.ok(app.includes('dos-topbar__short') && app.includes('dos-topbar__lbl'), '6.8 libellés courts tablette');
// 6.9 Tablette : « Mes dossiers » dans la Bibliothèque + tuiles d'outils
assert.ok(app.includes('foldersSectionHtml() +') && app.includes('Mes dossiers'), '6.9 section Mes dossiers');
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes("if (BLISS && S.group !== 'folder') p
// 6.10 Plusieurs PDF par patron : p.source.docs = [{ id, name }]
import { readFileSync as rf } from 'node:fs';
const media = rf(new URL('../dreamOS/patterns/patterns-media.js', import.meta.url), 'utf8');
const cmds = rf(new URL('../dreamOS/patterns/patterns-commands.js', import.meta.url), 'utf8');
assert.ok(media.includes('p.source.docs.forEach'), '6.10 médias référencés (sauvegarde, nettoyage)');
assert.ok(cmds.includes('addDoc(p, id, name)') && cmds.includes('removeDoc(p, id)') && cmds.includes('renameDoc(p, id, name)'), '6.10 commandes');
assert.ok(app.includes("patmDiscard(d.id)") && app.includes('docsOf(p).some(function(d) { return d.id===k; })'), '6.10 suppression et récupération');
assert.ok(app.includes("a === 'vdocs'") && app.includes("a === 'viewDoc'") && app.includes("a === 'vdoc'"), '6.10 sélecteur dans le lecteur');
assert.ok(app.includes('V.pid = p.id'), '6.10 repères séparés par document');
// 6.11 Bliss par défaut ; repli ?bliss=0 conservé jusqu'au Jalon 8
// [patch 79] assertion retirée (BLISS supprimé, patch 72): assert.ok(app.includes('var BLISS = true;'), '8.2 Bliss seul
// Jalon 7.0 — thèmes
{ const fs=await import('node:fs'); const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
  for (const s of ['icones/themes/sprite-','themePanel','themePick','carnet.themeId','Rose Pixel','Frutiger Aero']) if(!a.includes(s)) throw new Error('FAIL jalon7 '+s);
  console.log('jalon7_0 ok'); }
