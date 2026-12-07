# Jalon 8.1 — Audit mesuré de l'ancien CSS + lot 1 de suppression
**Mesure** (`tools/css-coverage.py`) : 25 écrans/états × 3 tailles (téléphone, tablette, PC) avec données de test, en Bliss. Résultat : sur 549 règles de `styles.css`, 46 sont utilisées ; sur 172 règles de `styles-late.css`, 3. Le reste est soit mort, soit lié à un état non parcouru (survol, focus, lecteur PDF, boîtes de dialogue, toasts, île…), qu'on **garde**.
**Lot 1** (`tools/css-prune.py`) : 274 règles supprimées (≈ 36,6 Ko) : `styles.css` 88,5 → 63,8 Ko ; `styles-late.css` 86,2 → 74,4 Ko. Familles protégées : lecteur/VRC, dialogues, toasts, sauvegarde, IA, états (:hover/:focus/…), @keyframes, @font-face, :root/body.
**Contrôle** (`tools/css-shots.py`) : 75 captures avant/après comparées : identiques (un seul écart de 1 niveau de gris sur 14 pixels, anti-crénelage). Suite de tests : verte.
**Attention** : le repli `?bliss=0` (ancien rendu) peut être légèrement abîmé : il n'a pas été vérifié. Il disparaît au lot final.
**Suite** : lot 2 après mesure du lecteur PDF, des dialogues et des toasts (scénarios à ajouter), puis suppression de l'ancienne barre du bas / cadre dream (JS) et du repli.
5.32.0, cache v78. Retour arrière : fichiers du PATCH-49.
