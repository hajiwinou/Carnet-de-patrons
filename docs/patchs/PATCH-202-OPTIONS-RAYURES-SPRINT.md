# Patch 202 — Options de rayures + ±1 min au sprint
Fichiers : app.js, tool-rayures.js, theme/components.css, sw.js (cache v278). Cumulatif avec 197–201.
- Rayures : `knitos.stripes` contient maintenant `designs[]` + `cur` (l'ancien motif est migré en « Option 1 » ; seq/times/target gardés aussi pour compatibilité). Carrousel à défilement magnétique, la sélection suit le défilement.
- Sprint plein écran : `sprAdjust(±1)` ajoute/retire 60 s à `dur` et `end` (le temps écoulé ne change pas).
