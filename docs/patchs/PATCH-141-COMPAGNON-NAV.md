# Patch 141 — Bug : le compagnon passait par-dessus la barre du bas (cache v165)
Cumulatif : contient les patchs 137 à 140 (Sprint, Répétitions cumulables + notes, bouton ✕ supprimer le projet).

Cause : dans « Mon compagnon », la pelote (.dos-pal__img, z-index 1) et ses bulles (z-index 2-3) n'avaient pas de contexte d'empilement propre ; comme la barre du bas (.dos-bottomnav, fixe) n'a pas de z-index, elles passaient devant au défilement.
Correctif : .dos-pal__screen { isolation: isolate } — les z-index internes restent dans l'écran du compagnon.

Fichiers : theme/components.css, sw.js (app.js inchangé depuis le 140).
