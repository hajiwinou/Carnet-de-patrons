# Patch 116 — Accueil vivant (cache v141)
- **Pastilles cliquables** : patrons → Bibliothèque, WIP → Projets, à ranger → jeu de rangement (`kxHmGo`).
- **Reprendre** : tous les WIP en cartes qu'on fait glisser (couverture, rang actuel, **+1 rang**, **Sprint 10 min** ou compte à rebours + Arrêter). `kxHmRow` met le chiffre à jour sans recharger l'accueil. L'ancienne `resumeCardHtml` reste dans le code.
- **Surprends-moi** : tire un patron ou une épingle au hasard, carte avec « Ouvrir » / « Une autre » / « Fermer » (`kxHmRand`, état non enregistré).
- **Compagnon** : sprites de `WIP-Island-avatar-sprites-v6` (18 compagnons × idle / happy / action / sleep) dans `assets/companion/`, précachés. Il dort la nuit, passe en « action » pendant un sprint, saute quand on le touche ou qu'on ajoute un rang. « Changer » ouvre le choix ; clé `carnet.companion` (à défaut, le profil de l'atelier avatar `wipProfileStudioV3`, puis Lemon).
- Fichiers : `app-src/ui.js`, `theme/components.css`, `sw.js`, `tools/action-rules.mjs`, `dreamOS/modules/{action-map,manifest}.js`, `docs/phase3/inventory.json`, tests mis à jour. Grille de raccourcis (idée 3) volontairement non faite.
- Tests : 55 fichiers, hors parcours navigateur. Non essayé dans un navigateur ni sur téléphone.
