# PATCH 166 : Échantillon & règle de 3, plus ergonomique

Fichiers : `app.js` (viewToolGauge + actions gaSet/gaAdd/gaSwap/gaEven/gaClear), `theme/components.css` (classes `ga__*`), `sw.js` (cache v191).

- 4 gros onglets en grille 2×2 : cm → mailles, mailles → cm, Adapter un patron, Règle de 3.
- Vraie règle de 3 libre (A ↔ B, C → ?) avec bouton « Inverser A et B » (ex. longueur de fil ↔ poids).
- Valeurs rapides plus grandes (10 à 100 cm) et boutons −5 −1 +1 +5 pour la mesure ; ils ne rechargent plus la page (pas de saut de scroll).
- Mailles « exactes / paires » : deux boutons clairs au lieu d'une case.
- « Copier le résultat » et « Effacer » en gros boutons sous le résultat.
Limite : testé sur Chromium 390 px, pas sur iPhone/Safari.

## Feuille ou page, outil par outil
- Feuille (calculs rapides, utilisables par-dessus un projet) : Calculatrice (mi-hauteur), Rangs raccourcis et Échantillon & règle de 3 (hauteur pleine).
- Page entière : À partir d'une ébauche, Depuis une photo, Grilles de points, Photos Instagram, Télécharger une vidéo.
Réglage : `TOOL_PAGE` (page) et `TOOL_BIG` (feuille pleine hauteur) dans `app.js`. Cache v194.
