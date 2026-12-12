# Patch 160 — Rangement du dépôt + correction des favoris d'outils (cache v184)

## Corrigé
- **Favoris ☆ de l'onglet Outils** : chaque appui levait « Settings Store : clé non gérée carnet.toolFav » (rien n'était enregistré, l'étoile ne changeait pas). La clé est maintenant déclarée dans dreamOS (settings-store.js, settings-host.js, modules/manifest.js).
- **Moteur « motifs » dreamOS** : il triait les tailles avec l'ancienne liste de 7 (XS–3XL) au lieu de SIZES_ALL (XXS…5XL, 1–12). Régénéré, SIZES_ALL est désormais recopiée par le générateur.
- Clés `carnet.srAdv`, `carnet.photosIg`, `carnet.palOpen` déclarées dans le manifeste dreamOS ; table d'actions complétée (outils, sprint, répétitions).
- sw.js : cache v184.

## Rangé
- Retiré de l'appli (conservé dans « knittingOS_range_a_part ») : Archive/, app-src/ (source périmée : ne reconstruit plus app.js), tests/, outils de développement de tools/, ancien dossier themes/, SVG d'icônes individuels (l'appli utilise la planche icones-sprite.svg), copies parasites dans assets/, fichiers .diff, pages de test du thème.
- Notes de patchs et de jalons déplacées de la racine vers docs/patchs et docs/jalons.
- La source de vérité du code est **app.js** (modifié directement par les patchs depuis le 146).

## Vérifié
Parcours automatique avant/après (8 thèmes × 6 onglets + 8 outils) : mêmes 81 fichiers demandés, 0 erreur HTTP, 0 erreur JS, 56 captures identiques au pixel.
