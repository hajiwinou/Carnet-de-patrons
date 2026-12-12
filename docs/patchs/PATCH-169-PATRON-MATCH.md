# Patch 169 — Patron Match (jeu « Tinder » de la Bibliothèque) (cache v195)
Fichiers : app.js, theme/components.css, sw.js (cache v194 → v195).
- Nouveau bouton « 💘 Patron Match » à côté de « Ranger mes patrons » dans la Bibliothèque.
- Réglages : dossiers (plusieurs possibles), pièces (pull, robe…), filtres (pas déjà tricotés, pas déjà en cours, favoris seulement, cacher mes refus des 30 derniers jours), paquet de 20 / 40 / tous.
- Swipe : → oui, ← non, ↑ coup de cœur (aussi boutons et flèches du clavier), annulation, 👁 pour ouvrir le PDF, infos sur la carte (niveau, fil, déjà en attente).
- Mes matchs : retirer (✕) ou passer en coup de cœur (★) ; on peut continuer avec un autre paquet.
- Duels : « Lequel tu tricotes en premier ? » (toucher ou glisser). Insertion dichotomique : ≈ log2 n duels par patron ; les coups de cœur sont classés devant. Égalité possible, annulation possible.
- Classement : podium + liste, boutons ↑↓ pour ajuster, « ＋ Projet » (crée un projet « En attente ») ou « Créer les projets du top 3 ».
- Le classement est enregistré ; la Bibliothèque affiche « Prochain à tricoter » (1er patron du classement ni terminé ni en cours).
- Aucun champ ajouté aux patrons. Nouvelles clés localStorage : carnet.patronMatch.session / .active / .nopes / .ranking.
- Le bouton principal des écrans Réglages et Matchs est en position fixe (le <body> a overflow-x:hidden, « sticky » ne colle jamais).
- Non validé par l'utilisatrice.
