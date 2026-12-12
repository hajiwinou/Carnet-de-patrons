# PATCH 104 — Veille des nouveaux patrons

## Diagnostic corrigé
- Le script précédent avait sept sources déclarées, mais toutes les URL étaient vides.
- `nouveautes.json`, lu par l'accueil, n'était pas présent dans le dépôt.
- La liste de nouveautés n'était pas filtrée avec les créatrices favorites de knittingOS.

## Mise en place
- Configuration des cinq boutiques officielles publiques avec le connecteur Shopify JSON : MFTK, Moreca Knit, PetiteKnit, Cupidknits et Tuva Sandok.
- Surveillance des pages publiques Ravelry triées par date pour Handmade by Florence (Florence Miller) et Tamara Jordan.
- Adaptateurs RSS/Atom conservés pour permettre d'ajouter facilement d'autres créatrices.
- Déduplication des patrons par URL canonique, conservation des nouveautés précédentes et limite à 300 entrées.
- Création de `nouveautes.json` comme fichier initial valide.
- L'accueil filtre les résultats selon `carnet.favAuthors` ; si aucune créatrice favorite n'est configurée, il affiche les sources suivies.
- Actualisation manuelle sans cache HTTP ; exécution automatique quotidienne via GitHub Actions.
- Passage du workflow à Node.js 24 et cache Service Worker v128.

## Limites techniques
- Le workflow GitHub ne peut pas lire la base IndexedDB locale du navigateur. Les sources sont donc configurées dans `tools/veille-sources.json`, puis l'accueil applique localement le filtre des favorites.
- Les pages Ravelry et boutiques peuvent modifier leur HTML/API ou limiter les requêtes. Les erreurs sont consignées dans les logs GitHub Actions ; aucune donnée n'est inventée.
- Les créatrices supplémentaires doivent être ajoutées à `tools/veille-sources.json` avec une source publique compatible.

## Vérifications
- `node --check app.js`
- `node --check tools/veille.mjs`
- `node tests/veille.test.mjs`
- `node tests/patch103.test.mjs`
- Test local avec réponses réseau simulées pour Shopify, Ravelry et RSS/Atom.
