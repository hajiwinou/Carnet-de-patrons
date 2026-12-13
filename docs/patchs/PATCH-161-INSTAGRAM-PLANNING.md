# PATCH 161 : Photos Instagram, carrousels modifiables, idées et planning

<<<<<<< HEAD
Fichiers : `tool-photos.js`, `sw.js` (cache v194).
=======
Fichiers : `tool-photos.js`, `sw.js` (cache v185).
>>>>>>> f08fef6ecfbbca4428738d45d966363813a76324

- Modifier un carrousel : choisir une photo de la bande, la déplacer (← →), la mettre en 1re, la retirer (annulable 6 s), ajouter des photos avec le + (20 max).
- Aperçu : rendu type Instagram, diapos qui défilent, compteur, points, légende tronquée.
- Idée sans photo : post sans `ph`, avec titre et légende. Ajouter des photos la transforme en post « Prêt ».
- Statuts Idée / Prêt / Publié (`st`), titre (`title`), date et heure prévues (`at`). Anciens posts migrés à la lecture (`done` conservé).
- Vue Planning : filtres, sections En retard / À venir / Sans date / Publiés.
- Bouton « Ajouter au calendrier » : fichier .ics avec alerte 15 min avant.

Limites : pas de notification push (le calendrier du téléphone fait le rappel) ; Planning en liste, pas en grille mensuelle ; testé sur Chromium 390 px, pas sur iPhone/Safari.

## Ajout : Photos Instagram en page entière
`app.js` : nouvelle liste `TOOL_PAGE = ['feed']`. Ces outils s'ouvrent comme une page (retour en haut) au lieu de la feuille du patch 146. Pour un autre outil lourd, ajouter son id à `TOOL_PAGE`. Cache `sw.js` v186.
<<<<<<< HEAD

## Ajout : plus de boutons
Grille : rangée « Photos / Idée / Choisir ». Sélection : Carrousel, Prêt, Publié, Supprimer. Détail : post précédent/suivant, « Avancer / Reculer dans la grille », « Avant / Après / En couverture / Retirer » pour les photos, « Ajouter des photos (n/20) », raccourcis de date (Aujourd'hui, Demain, Samedi, Lundi) et d'heure (9 h, 12 h, 18 h, 20 h). Cache v194.
=======
>>>>>>> f08fef6ecfbbca4428738d45d966363813a76324
