# Patch 130 — Animations des compagnons, Chopard en premier (cache v155)
- Registre `SPR_ANIM` + `sprFrameSrc()` (ui.js) : si un compagnon a une animation, elle remplace l'image fixe ; sinon repli sur idle/action/happy/sleep.
- Sprint : pret (5 premières s) → tricote → encourage (à mi-parcours) → victoire (fenêtre de fin). Niveau gagné : animation « niveau » dans la bulle. Accueil : tricote pendant un sprint, fatigue la nuit.
- Chopard : 15 images `assets/companion/octo-<état>-<n>.png` (recadrées, 192 px de haut), ajoutées au cache hors-ligne.
