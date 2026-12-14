# PATCH 172 - Audit : stockage, modèles, accessibilité, CSS
1. Stockage : pourcentage utilisé (Réglages) + bandeau d'alerte à 80 % ou si le stockage n'est pas protégé (>= 20 patrons) avec bouton « Sauvegarder maintenant ».
2. Modèles Gemini : un seul fichier `models.js` (pro/flash/lite + anciens noms). Si un modèle est retiré (404 / « no longer available »), l'appli bascule seule sur Flash puis Flash-Lite. Anciens réglages 2.x convertis.
5. Accessibilité : zoom autorisé (viewport), boutons « sm » et cases à cocher >= 44 px, noms accessibles ajoutés automatiquement (app-late.js) aux champs/boutons sans nom.
6. CSS : 0 `!important` dans components.css ; 74 `style=""` statiques de app.js passés en classes `u-*` (restent seulement les styles dynamiques : largeurs %, positions, couleurs calculées). styles.css / styles-late.css gardent leurs !important (hidden, mouvement réduit, mode lecture).
Cache v210. Nouveau fichier : models.js.
