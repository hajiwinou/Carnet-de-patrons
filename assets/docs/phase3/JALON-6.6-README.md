# Jalon 6.6 — Accessibilité (aperçu `?bliss=1`)
Réglages > « Accessibilité » : taille du texte S / M / L, réduire les animations, contraste renforcé, ombres des fenêtres (oui/non). Appliqués par classes `a11y-*` sur `<body>` (blocs de variables dans components.css ; animations coupées par `.a11y-calm`).
**Nouvelle donnée, décidée avec toi** : `carnet.a11y` = `{ size: 's'|'m'|'l', motion, contrast, shadows }`, déclarée dans le module Settings (manifest, host, store). Valeurs invalides ramenées à M / non / non / oui. Non incluse dans la sauvegarde ZIP. Test jalon4_9a : 8 → 9 clés.
Rendu par défaut inchangé (réglages sans effet hors aperçu). 5.26.0, cache v72.
