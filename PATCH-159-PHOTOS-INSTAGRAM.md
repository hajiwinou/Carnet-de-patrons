# Patch 159 — Outil « Photos Instagram » (cache v183)
Part de l'état du patch 158. Fichiers : tool-photos.js (nouveau), app.js, sw.js.

## L'outil (Outils › Créer › Photos Instagram)
- Ajouter plusieurs photos d'un coup ; chacune est réduite (1600 px) + une miniature (420 px) pour que la grille reste fluide même avec des dizaines de posts.
- Grille 3 colonnes au format 3:4 (celui du profil Instagram). Appui long puis glisser pour réordonner : la tuile se soulève, les autres s'écartent, la feuille défile seule près des bords. À la souris, on glisse directement.
- Toucher un post : cadrage (glisser la photo pour choisir ce qui apparaît dans la grille), légende (compteur 2 200 caractères, comme Instagram), « Publié », ← → pour le déplacer dans la grille, « Partager » collé en bas.
- Sélectionner : regrouper en carrousel (20 photos max), marquer plusieurs posts comme publiés, supprimer. Séparer un carrousel, choisir sa 1re photo.
- Suppression avec « Annuler » pendant 6 s. Barre de progression « publiés ».
- « Partager » ouvre le partage du téléphone avec les photos et copie la légende : il reste à choisir Instagram et à coller.

## Ce qui est branché dans l'appli
- app.js : outil `feed` dans TOOLS / groupe Créer / feuille en grand ; pont `window.AtelierBridge` (stockage des photos et de la liste, sans exposer le reste) ; chargement de tool-photos.js à la première ouverture ; pas de panneau « journal d'un WIP » sous cet outil.
- Sauvegarde ZIP : les photos étaient déjà incluses (tous les fichiers IndexedDB le sont) ; la liste, l'ordre et les légendes sont maintenant ajoutés à data.json (`photosIg`) et restaurés si la liste est vide. Libellé « photos Instagram » dans le détail de la sauvegarde.
- sw.js : tool-photos.js ajouté au cache hors-ligne, cache v183.

## Limites connues
- Instagram ne permet pas de publier depuis une autre appli : le partage passe par la feuille de partage du téléphone. Le comportement avec plusieurs photos dépend de la version d'Instagram (non testé).
- Icône de l'outil : réutilise « image » (le sprite d'icônes n'est pas dans ce zip).
- Testé dans Chromium (tactile émulé, 390 px) avec le vrai dz()/DZ_MAP d'app.js ; pas testé sur iPhone/Safari ni dans l'appli complète (index.html, app-late.js et dreamOS ne sont pas dans le zip).
