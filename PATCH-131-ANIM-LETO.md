# Patch 131 — Animations de Leto (cache v156)
- 15 images `assets/companion/turtle-<état>-<n>.png` (192 px de haut, même cadrage pour toutes les images, donc Leto ne saute pas) : pret 2, tricote 4, encourage 2, victoire 2, niveau 3, fatigue 2.
- `SPR_ANIM` : entrée `turtle` ajoutée (app.js et app-src/ui.js). Même comportement que Chopard : sprint, gain de niveau, accueil.
- Les images sont ajoutées au cache hors-ligne (sw.js, v156).
