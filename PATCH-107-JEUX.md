# Patch 107 — Les deux jeux de rangement refaits (patrons + pins), cache v131

**Problèmes constatés** : trois grosses barres (Retour / Historique / Son) mangeaient la moitié de l'écran téléphone, le bouton « Ranger » était hors écran, « Tamponner » n'était qu'un bouton, le jeu des pins était une longue page à faire défiler (image absente, suggestion à part, bouton tout en bas), et le bouton « Son » ne faisait rien.

## Ce qui change
- **Barre unique** (`kxGameBar`) : ← retour, journée + barre de progression, ✓/↷, ↶ annuler (si possible), 🕘 historique, 🔊/🔇 son. Une seule ligne de 44 px.
- **Tout tient dans l'écran** (`.dos-desk`) : la carte prend la hauteur disponible, les boutons « Plus tard / Ranger → » sont toujours visibles (téléphone et PC).
- **Patrons** : « Ranger mes patrons » ouvre directement le premier patron (plus d'écran d'intro quand il y a des patrons à classer) ; ligne « Dossier : <nom> » + bascule Auteur / Pièce sans quitter la partie ; deux tampons compacts (tampon + ✎ changer) ; ruban adhésif sur la carte, fond pointillé de bureau ; « CLASSÉ » s'affiche sur la carte puis s'efface.
- **Pins** : même mécanique que les patrons. Image entière dans la carte, glisser à droite = ranger, à gauche = plus tard (aussi flèches ← →). Catégories et tableaux sur une ligne défilante, la catégorie suggérée porte ✦ (toujours validée par toi, jamais appliquée seule) ; section Tableaux masquée s'il n'y en a pas.
- **Boutons = glisser** : « Ranger » et « Plus tard » font aussi voler la carte (`kxFly`).
- **Corrigé** : le bouton Son (`kxSortSound`, `kxPinSound`) bascule enfin `carnet.archiveBureau.sound.enabled`.
- Aucune donnée, clé de stockage ou schéma modifié. Mêmes actions `kxSort*` / `kxPin*`.

## Fichiers
`app-src/tools.js`, `app-src/ui.js`, `theme/components.css` (bloc « Patch 107 »), `sw.js` (v131), `app.js` reconstruit, inventaire régénéré (`docs/phase3/`, `APP-JS-MAP.md`), tests : `patch107.test.mjs` (nouveau), `patch94.test.mjs` (repère de fin de `viewSortGame` + stubs `load`/`keep`).

## Vérifications
- `node tools/build-app.mjs` + `node --check app.js` ; `node tools/run-tests.mjs` : 47 réussis, 8 échoués. **Ces 8 échecs existaient déjà dans le patch 106** (jalon4_3, jalon5_0/1/2/5/6, patch94, phase3_2 : attentes périmées, ex. cache v122) et ne sont pas liés aux jeux.
- Chromium 390, 360 et 1280 px : carte + boutons visibles, tampons, envol, glisser à la souris, aucune erreur JS. **Non essayé sur un vrai iPhone** ; pins avec vraie photo non essayés (seed sans image).

## Complément (cache v132) : fiches projet compactes + sets de WIP en sélection directe
- **Bandeau de la fiche projet** (WIP, En attente, Terminé) : une seule ligne de 40 px (← , nom, pastille d'état) au lieu d'un grand cadre sur deux lignes.
- **« Lier en set »** : plus de panneau avec liste de cases et texte. On touche directement les cartes WIP (coche ✓ + contour), et un petit bandeau en bas donne le nom du set, « Créer » et « Annuler ». Fonctionne aussi pour ajouter un WIP à un set existant.
