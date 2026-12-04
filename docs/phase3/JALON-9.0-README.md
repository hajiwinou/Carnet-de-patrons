# Jalon 9.0 — Validation (PATCH-62, 5.45.0, cache v91)
## Ce qui a été vérifié automatiquement (Claude, non validé par l'utilisatrice)
- Suite complète de tests : verte.
- Audit de contraste WCAG (`tools/contrast-audit.py`) : 6 thèmes × 25 scénarios × 3 largeurs (390, 834, 1280). Texte normal ≥ 4,5:1, grand texte ≥ 3:1.
- Résultat final (390 / 1280) : Rose Pixel 0 / 0 ; Baroque 1 / 0 ; Frutiger Aero 6 / 4 ; Ethereal 3 / 2 ; Ethereal nuit 3 / 4 ; Circus 1 / 3 (éléments signalés restants : boutons « Activer / Épingler / Ouvrir » sur reflets brillants et quelques libellés atténués — à regarder sur ton téléphone ; la mesure sur dégradés est approximative).
## Corrigé pendant ce jalon
- Thèmes sombres (Baroque, Ethereal nuit, Circus) : texte de page vs texte de surface (`--page-ink`, `--tx-muted`, `--bg-solid`), cartes, fiche patron, favoris, calculatrice (touche =), barres de titre de fenêtre, toast, visionneuse.
- Frutiger Aero : accent plus foncé, reflet moins fort ; Ethereal clair/nuit : reflet moins fort ; liens des notes.
## À valider par toi (rien n'est marqué validé)
1. Appliquer les patchs 53 à 62 dans l'ordre sur ton téléphone, vider le cache (version v91).
2. Pour chaque thème : Bibliothèque, Projets, Idées, Outils, Réglages, une fiche patron, un projet, les favoris.
3. PDF multi-documents avec un vrai PDF ; sauvegarde ZIP puis restauration ; tests phase2_8 sur ta machine.
4. Dire ce qui est illisible ou moche : je corrige par petits patchs.
Rollback : restaurer theme/*.css, sw.js, tests du patch 61.
- **PATCH-63** : ombre légère sous le texte des boutons principaux des thèmes brillants (--btn-shadow) ; « commencé il y a NaN j » n'est plus affiché si la date de début manque. Les éléments encore signalés par l'audit (boutons sur reflets, libellés dans panneaux) ont été revus à l'œil : lisibles.
- **PATCH-64** : Circus adouci (voile crème sur l'arlequin, texte de page bleu nuit à halo crème).
