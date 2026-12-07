# Jalon 8.3 — Nettoyage du code ancien (lot 3, partiel)
Retiré de `app.js` (≈ 4 Ko) : le cadre « dream window » (rendu et actions dreamMin / dreamMax / dreamClose), l'en-tête des anciens thèmes sans barre, l'ancienne barre du bas (`tabbar()` renvoie directement la barre Bliss). Contrôle : 75 captures identiques, suite de tests verte.
**Gardé volontairement** (pas de gain, risque de casser des tests) : les expressions `BLISS ? … : …` (BLISS est toujours vrai, aucune incidence), l'ancienne section « Apparence » des Réglages (masquée), les icônes pixel (encore utilisées par `ico()`), les règles CSS du lecteur PDF / dialogues / toasts.
5.35.0, cache v81. Retour arrière : fichiers du PATCH-51.
