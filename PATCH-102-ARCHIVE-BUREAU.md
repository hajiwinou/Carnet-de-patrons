# PATCH 102 — Archive Bureau / Pin Papers

## Contenu
- Conservation du jeu de rangement des patrons dans la Bibliothèque, avec accès explicite « Ranger mes patrons ».
- Ajout de « Ranger mes pins » dans Outils.
- Nouveau guichet Pin Papers : catégorie + sélection multiple de tableaux, possibilité de ne choisir aucun tableau.
- Suggestions locales basées sur le titre et la note ; aucune suggestion n'est appliquée sans validation.
- Historique persistant séparé pour patrons et pins.
- Sessions persistantes : reprise automatique après rechargement / retour dans l'onglet.
- Annulation du dernier classement des pins avec restauration de la catégorie, des tableaux et du marqueur de traitement.
- Mode calme : aucune limite de temps ni pénalité.
- Sons non imposés : aucune lecture audio automatique ajoutée.
- CSS responsive : pile verticale mobile, panneau double colonne sur grands écrans.
- Cache Service Worker incrémenté en v126.

## Données et compatibilité
- Les pins et médias restent dans les collections existantes.
- Le marqueur `archiveFiledAt` est ajouté uniquement aux pins traités par Pin Papers afin de ne pas retraiter indéfiniment les mêmes épingles.
- L'historique et les sessions utilisent des clés `carnet.archiveBureau.*` distinctes.
- Aucune migration IndexedDB ni modification de schéma historique.

## Vérifications
- `node --check app.js`
- Tests de régression `patch97.test.mjs` et `jalon6_1.test.mjs`
- Tests de structure Archive Bureau.
