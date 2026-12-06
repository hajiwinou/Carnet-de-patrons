# Patch 101 — confort PC et défilement souris

## Objectifs
- Rétablir un défilement vertical naturel à la molette sur les écrans desktop.
- Élargir la zone de travail sur PC et supprimer la sensation de contenu enfermé dans une colonne étroite.
- Préserver intégralement la mise en page mobile/iPhone : les règles sont confinées aux écrans d'au moins 1000 px avec pointeur précis.

## Modifications
- Ajout de règles desktop dans `styles-late.css` : overflow vertical du document, propagation naturelle du défilement, largeur de travail jusqu'à 1680/1760 px.
- Élargissement des fenêtres principales et des grilles sur PC ; conservation des fenêtres explicitement étroites.
- Incrément du cache Service Worker pour forcer le chargement des styles actualisés.
- Aucun changement JavaScript, aucune migration de données, aucun changement de stockage.

## Vérifications conseillées
- [ ] Sur PC, faire défiler les pages longues avec la molette.
- [ ] Faire défiler une zone interne (fiche, panneau, liste) puis vérifier que le document reprend le défilement à la fin de cette zone.
- [ ] Vérifier les vues Bibliothèque, Projets, Idées, Journal, Outils et Réglages en largeur PC.
- [ ] Vérifier l'affichage iPhone : il doit rester identique au patch 100.
- [ ] Recharger le site après déploiement pour récupérer le nouveau cache.
