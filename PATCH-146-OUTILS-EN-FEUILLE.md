# Patch 146 — Outils en feuille, raccourcis du projet, notes, hub par intention (cache v170)
Cumulatif : contient les patchs 137 à 145 (dont l'assistant « normes » des rangs raccourcis).

## 1. Un outil s'ouvre en feuille par-dessus la page
- Plus de nouvelle page : la feuille se pose sur la page courante (comme la bulle Répétitions). La page dessous n'est pas rechargée : à la fermeture on la retrouve à la même position.
- Fermer : bouton « Fermer » (toujours visible), touche Échap, ou appui sur le fond. Appui sur la poignée = agrandir / réduire.
- Calculatrice, Règle de 3 et Convertisseur s'ouvrent à mi-hauteur (le compteur reste en vue) ; Rangs raccourcis, Ébauche, Photo, Grilles et Vidéo en grand.
- Changer d'onglet ou verrouiller l'appli ferme la feuille. Le lecteur PDF garde son propre volet d'outils (inchangé).

## 2. Raccourcis sur la page projet (projets WIP)
- Rangée de 4 icônes sous le compteur de rang : Calcul, Règle de 3, Rangs raccourcis, Convertir.
- L'outil s'ouvre déjà rempli avec la gauge du projet (la mienne, à défaut celle du patron, signalée) :
  - Rangs raccourcis : « Mon échantillon : rangs pour 10 cm » ;
  - Règle de 3 : mailles et rangs pour 10 cm ;
  - Convertisseur : gauge du patron et mon échantillon ;
  - Depuis une photo : échantillon.
- Un bandeau rappelle le projet, sa taille, son échantillon et ce qui a été rempli. Sans échantillon, il invite à le saisir dans « Gauge ».

## 3. Ajouter aux notes du projet
- Bouton « Ajouter aux notes du projet » fixé en bas de chaque feuille liée à un projet (et directement sur le résultat des rangs raccourcis).
- Le résultat affiché part dans le journal du projet (onglet Notes), avec la taille. Pour les rangs raccourcis : la ligne de l'assistant (pièce, zone, effet, hauteur, rangs, allers-retours) puis les instructions rang par rang.
- Hors projet (feuille ouverte depuis l'onglet Outils), le choix du WIP reste proposé comme avant.

## 4. Onglet Outils remis en ordre
- Trois grandes cartes par intention : Calculer (Rangs raccourcis, Convertisseur, Règle de 3, Calculatrice) · Créer (Ébauche, Depuis une photo, Grilles) · Récupérer (Vidéo).
- ★ sur chaque outil : les favoris sont épinglés en haut (« Mes favoris »). Récemment utilisés et recherche conservés.
- Page d'outil (ancien affichage, lecteur PDF) : l'en-tête avec le retour reste collé en haut.
- Aucune fonction supprimée.

Fichiers : app.js, theme/components.css, sw.js.
Limite connue : l'outil « Ébauche » (tool-ebauche.js, absent de ce zip) n'est pas prérempli avec la taille du projet.
