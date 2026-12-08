# Patch 129 — Jeu : XP, niveaux, pelotes (cache v154)
- +1 XP par rang compté (compteur, lecteur PDF, sprint) ; +1 🧶 tous les 10 rangs ; sprint terminé : +25 XP et +3 🧶 ; niveau gagné : +5 🧶, petit jingle.
- Niveau n → n+1 : 40 + 10×n XP. Barre « Niv. · XP · 🧶 » sur l'Accueil ; bulle « +1 XP » animée (calme si animations réduites).
- Stockage : localStorage `knitos.game`. Code : `app-src/ui.js` (jeu), `app-src/projects.js` (rowsApply → rowsApplyRaw).
