# Jalon 6.11 — Bliss devient le rendu par défaut (validé le 2026-11-26)
- Sans paramètre, l'application s'ouvre en Bliss. Ceux qui avaient `?bliss=1` : inchangé.
- Repli temporaire : `?bliss=0` (ancien rendu, mémorisé) ; `?bliss=1` revient à Bliss. Le repli disparaît au Jalon 8.
- Rien n'est supprimé dans ce patch : `styles.css`, `styles-late.css`, `themes/themes.css`, ancienne barre du bas et cadre dream sont toujours présents (Bliss s'appuie encore sur certaines règles de base). 
**Suite (Jalon 8)** : audit mesuré des règles d'ancien CSS réellement utilisées par Bliss, puis suppression par lots avec captures avant/après, puis retrait du repli `?bliss=0`.
5.31.0, cache v77.
