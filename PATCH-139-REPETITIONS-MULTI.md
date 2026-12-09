# Patch 139 — Répétitions : rangs cumulables + notes (cache v163)
Cumulatif : contient tout le patch 138 (rangs spéciaux, alerte, objectif, total) et le 137 (Sprint, bulles d'aide).

Nouveautés du jeu « Répétitions » :
- Un même rang peut cumuler plusieurs choses : ✕ câble, ↘ dim., ↗ aug., ❀ dentelle (nouveau) — par ex. câble + aug. sur le rang 5.
- Réglages (⚙) : touche une pastille de rang → un éditeur s'ouvre dessous avec 4 boutons à cocher (cumulables) + une note libre (24 car., ex. « C6F », « 2 jetés », « 1 jeté sur 2 »). « Rang normal » efface le rang.
- Un rang avec seulement une note compte aussi comme rang spécial (✎).
- Le tableau : bande de couleur multicolore à gauche du rang, icônes + note affichées dans l'étiquette ; le câble garde sa croix.
- L'alerte « ✕ ↗ câble + aug. dans 3 rangs » / « ⚠ Rang … maintenant ! » (et la vibration) fonctionne avec tous ces rangs ; la bulle réduite affiche les icônes + la note.
- Anciennes données migrées automatiquement (un rang = un seul code → liste de codes ; notes ajoutées).

Fichiers : app.js, theme/components.css, sw.js.
Rappel : le code du Sprint et des Répétitions est dans app.js mais pas dans app-src/ui.js — à reporter dans la source si app.js est régénéré.
