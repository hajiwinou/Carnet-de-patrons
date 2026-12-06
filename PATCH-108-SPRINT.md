# Patch 108 — Sprint tricot (fiche WIP), cache v133

Section « Sprint tricot » sous chrono/compteur d'un WIP : choix 5/10/20/30 min → compte à rebours. À la fin : rangs = différence du compteur (+1 pendant le sprint) ; si aucun rang compté, fenêtre « Combien de rangs ? » (ajoutés au compteur). Phrase `N rangs en X min · r rang/min · r×60 rangs/h` + historique (15 derniers) + record, dans `pr.sprints` (champ optionnel, 50 max). « Arrêter » termine avec le temps écoulé (ignoré sous 30 s). Sprint en cours conservé au rechargement (`knitos.sprint`).
Fichiers : `app-src/ui.js`, `app-src/projects.js`, `theme/components.css`, `sw.js`, `app.js` reconstruit.
