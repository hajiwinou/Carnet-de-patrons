# PATCH 170 : Rangement IA avec Gemini (cache v197)

Fichiers : `app.js` (section « Rangement IA avec Gemini », juste avant Pin Papers ; petites retouches de `callSingleProvider` et `callAI`), `theme/components.css` (fin du fichier), `sw.js`.

## Où le trouver
- Bibliothèque : bouton « 🤖 Ranger avec Gemini » à côté de Patron Match.
- Dans « Ranger mes patrons » : bouton 🤖 dans la barre du haut.
- Page « À classer » : bouton « Laisser Gemini ranger ».
- Bandeau « Rangement IA en pause / en cours / terminé » dans la Bibliothèque quand un travail existe.

## Ce qu'il fait
1. Lit le texte de chaque patron, remplit la fiche avec les prompts existants (`prompt1`, option tableaux par taille `prompt2`). Il ne remplace jamais une valeur déjà écrite (`applyAI(..., over=false)`).
2. Trouve l'auteur et la pièce (fiche, sinon `guessAuthor` / `guessGarment`), range le patron dans le dossier de l'auteur ou de la pièce. Un dossier existant (même nom sans accents ni majuscules) est réutilisé ; sinon il est créé (désactivable). Les patrons déjà rangés ne sont jamais déplacés. Faux auteurs (« Copyright ») ignorés.
3. Réglages avant de lancer : patrons concernés (sans dossier / fiches incomplètes / tous), remplir les fiches, ranger, créer les dossiers, tableaux par taille, OCR des PDF scannés, dossier au nom de l'auteur ou de la pièce, modèle (Pro, Flash, ou celui des Réglages). Estimation du nombre d'appels et de la durée.

## Limite d'utilisation
- Seul Gemini est utilisé (`options.only = 'gemini'`) : jamais de bascule vers une IA plus faible.
- Pause automatique entre deux appels (13 s Pro, 6,5 s Flash, 4,5 s Lite) pour la limite par minute.
- Limite par minute (429 avec délai ≤ 90 s) : compte à rebours puis nouvel essai (3 fois). Serveur occupé (503) : 2 essais.
- Limite du jour (`PerDay`, délai > 90 s ou essais épuisés) : arrêt net. Le travail est enregistré avec une indication (« reprends demain vers 9 h 05, indicatif ») et la liste Fait / Pas encore fait / À revoir / Laissés de côté.
- Clé refusée, modèle introuvable, pas de connexion, 5 échecs d'affilée : arrêt avec explication.
- Reprise : « ▶ Reprendre » repart du premier patron non traité, même après fermeture de l'appli (état « interrompu »). « ↘ Finir avec Flash » est proposé après une limite sur un autre modèle.

## Confort et sécurité
- Pause à tout moment, écran gardé allumé (wake lock si disponible), copier le compte-rendu.
- « ↶ Annuler tout le rangement » (double appui) : remet dossier, auteur et pièce comme avant, supprime les dossiers créés s'ils sont vides. Les fiches remplies restent.
- Historique : chaque rangement est ajouté à l'historique du bureau de rangement (mode « IA »).
- Clé localStorage : `carnet.aiRanger` (travail en cours : `ids`, `st`, `log`, `undo`, `created`, `stats`, `opt`).

## Limites connues
- Testé avec un faux Gemini (réponses simulées, limite du jour simulée), pas avec la vraie API ni sur iPhone/Safari.
- Les noms de modèles par défaut sont `gemini-2.5-pro` et `gemini-2.5-flash` ; si Google les renomme, choisis « Mes Réglages » après avoir changé le modèle dans Réglages > IA.
- Le travail ne tourne que si l'appli reste ouverte (pas de tâche en arrière-plan).
- L'heure de reprise (≈ 9 h, heure belge) est indicative.

## Plusieurs clés Gemini (170b)
- Réglages > IA > Gemini : champ « Autres clés Gemini » (une par ligne). La clé principale + ces clés forment la liste.
- Quand une clé atteint sa limite (429), l'appli passe à la suivante (même modèle). Limite du jour : clé mise de côté jusqu'à ~9 h 05 ; limite par minute : quelques secondes.
- Le rangement ne s'arrête que quand TOUTES les clés sont épuisées (puis même trace fait / pas fait).
- Les clés restent sur l'appareil (localStorage `carnet.ai`), jamais affichées ni écrites dans le journal.
- Rappel : les quotas gratuits sont par projet Google Cloud ; deux clés du même projet partagent la même limite.
- Cache SW : v198.
