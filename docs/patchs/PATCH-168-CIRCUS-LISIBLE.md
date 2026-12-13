# PATCH 168 : thème Circus lisible

Fichiers : `theme/tokens.css` (bloc circus), `theme/components.css` (fin du fichier), `icones/themes/sprite-circus.svg`, `sw.js` (cache v194).

- Cause : la règle « iPhone » de components.css met le fond en `background-size: cover`. La tuile d'arlequin de 60 px était agrandie sur tout l'écran, avec un voile crème par-dessus : fond sale et texte peu lisible.
- Le fond circus est maintenant : rayures de chapiteau crème et rose très douces, auvent rouge et crème sous la barre du haut, damier au-dessus de la barre du bas. Le texte foncé est net partout. Tailles et places de chaque couche : fin de components.css (sans couleur). Couleurs : tokens.css.
- Icônes du menu du bas (accueil, atelier, idées, journal, outils, réglages) : elles étaient magenta en dur, donc peu visibles sur le bleu. Elles suivent maintenant `--ic-stroke` (crème sur la barre, foncé sur l'onglet actif).
- `--deco-pad` passe à 46 px pour que les titres ne touchent plus l'auvent.
Limite : seul le thème Circus est touché. La règle `cover` cache aussi les décors des autres thèmes ; à regarder si tu veux les retrouver.
