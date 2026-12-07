# Patch 112 — Correctif sprint, cache v137
Le bloc « Sprint tricot » ne s'affichait pas (il manquait un `return` dans `sprHtml`). Corrigé ; testé dans un navigateur : durée → compte à rebours, rangs comptés via +1, fenêtre « Combien de rangs ? » si aucun rang, historique. Placé sous la carte Chrono / Compteur.
