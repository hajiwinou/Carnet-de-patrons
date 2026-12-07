# Patch 117 — Nouveautés interactives + compagnon dans le Sprint (cache v142)
- **Nouveautés** (accueil) : badge « Nouveau » (moins de 14 jours, pas encore ouvert) et compteur dans le titre ; filtre par créatrice (pastilles) ; bouton **♡ Wishlist** sur chaque carte (ajoute/retire dans Wishlist > Patrons, par adresse) ; « Tout marquer vu » ; « Voir aussi les autres créatrices » quand le filtre des favorites masque des résultats. États vides avec le compagnon qui dort. Vus mémorisés dans `carnet.newsSeen` (300 max).
- **Sprint** : le compagnon est à côté du compte à rebours (pose « action », « happy » 2 s quand un rang est compté), avec barre d'avancement ; au repos, pose « idle » à côté des durées.
- Les adresses sont toujours filtrées (http/https seulement) ; `nouveautes.json` est vide dans le dépôt tant que le workflow GitHub n'a pas tourné, d'où l'état vide actuel.
- Fichiers : `app-src/ui.js`, `theme/components.css`, `sw.js`, `dreamOS/modules/{action-map,manifest}.js`, inventaire, tests (`patch94`, `veille`, `jalon5_0`).
- Tests : 55/55 hors parcours navigateur. Non essayé dans un navigateur ni sur téléphone.
