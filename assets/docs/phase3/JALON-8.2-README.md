# Jalon 8.2 — Retrait du repli `?bliss=0` + lot 2 de CSS
- `BLISS` est une constante vraie : Bliss est le seul rendu. `?bliss=0` n'a plus d'effet (l'ancienne clé `wp_bliss_preview` est effacée).
- Lot 2 : 85 règles de l'ancienne barre du bas (`.tabbar`) et du cadre dream (`.dream-*`) supprimées (≈ 18,5 Ko), mesurées inutilisées. `styles.css` 63,8 → 51,6 Ko ; `styles-late.css` 74,4 → 68,1 Ko.
- Contrôle : 75 captures avant/après identiques ; suite de tests verte.
- Reste (JS) : les branches `if (BLISS)` / else deviennent du code mort (ancienne barre du bas, cadre dream dans app.js). Leur retrait est un refactor séparé (lot 3), avec tests.
5.33.0, cache v79. Retour arrière : fichiers du PATCH-50.
