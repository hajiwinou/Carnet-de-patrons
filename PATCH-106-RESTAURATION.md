# Patch 106 — Restauration des patchs 99 à 104 + corrections PDF (cache v130)

**Cause du problème** : le patch 105 a relancé `node tools/build-app.mjs`, qui reconstruit `app.js` depuis `app-src/`. Or les patchs 99 à 104 avaient modifié `app.js` directement, sans toucher `app-src/` : la reconstruction a donc effacé les 8 thèmes, les icônes, la maison, les deux jeux de rangement, l'historique et la veille côté interface.

**Ce patch** : base = patch 104 (tout est de retour) + corrections du 105 + :
- `app-src/` resynchronisé : `app.js` est désormais strictement identique à la construction (test `patch106`).
- Pin Papers : lancé uniquement depuis Idées (raccourci Outils retiré) ; reprise automatique et historique dans Idées.
- Boutons « Historique » des deux jeux enfin branchés.
- Lecteur PDF : bouton ↓ Télécharger réellement présent dans l’en-tête (l’en-tête est reconstruit par `blissViewerInit`) ; compteur de rangs compact (148 × 44 px) ; une page qui ne s’affiche pas est réessayée à plus basse résolution puis signalée au lieu de rester blanche.
- Sauvegarde ZIP : les clés `carnet.archiveBureau.*` (sessions, historique, son) sont incluses.
- Aucun changement du schéma IndexedDB ni des données métier.

**Règle à retenir** : toute modification se fait dans `app-src/`, puis `node tools/build-app.mjs`.
