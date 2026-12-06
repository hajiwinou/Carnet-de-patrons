# CODING-RULES

## Données
- Une source de vérité et **une seule autorité d'écriture** par ressource ; pas de double écriture.
- Identifiants stables ; anciennes sauvegardes toujours restaurables ; pas de migration destructive non validée.
- Aucune modification du format de sauvegarde ni du modèle de données lors du seul habillage.
- Secrets (`carnet.ai`, `carnet.pwHash`) : jamais dans un événement, un journal ni un snapshot.

## Code
- Modules ES, dépendances importées explicitement ; une responsabilité par module ; pas de dépendance ajoutée sans accord.
- Toute étape = repli (code d'origine) + retour arrière (`?<module>=legacy`) + tests avec mutations vérifiées.
- Erreurs, chargements, états vides gérés explicitement.

## CSS / interface (intégration UX/UI)
- Aucune couleur ni ombre en dur, aucun `!important` ; composants préfixés `dos-` ; variables dans `tokens.css`.
- Cibles tactiles ≥ 44 px ; contraste ≥ 4,5:1 ; focus clavier visible ; pas d'emoji comme icône.
- Un seul socle responsive PC / tablette / iPhone (largeurs de référence 1280, 834, 390, 360 px).
- Ancien CSS conservé écran par écran jusqu'à validation ; retour `?skin=legacy` jusqu'à la fin de 5.10.
- WIP Island reste inchangée.

## Livraison
- Base ZIP complète une fois ; ensuite **patches uniquement** (PATCH-MANIFEST.md, fichiers complets, README, tests exécutés, CHANGELOG / PATCH-LOG / PROJECT-STATUS, retour arrière).
- Vérifier empreintes et chemins avant d'appliquer un patch (`node tools/manifest.mjs verify`).

## Règles pour les agents (ajoutées au patch 81)
1. **Lire d'abord** : PROJECT-STATUS.md, ce fichier, MODULE-MAP.md, ARCHITECTURE.md, PATCH-LOG.md, APP-JS-MAP.md.
2. **Pas de doublon** : avant d'ajouter une fonction, chercher son nom ET sa fonctionnalité (`grep`, APP-JS-MAP.md). Réutiliser l'existant. `tests/structure.test.mjs` refuse deux fonctions de même nom et toute fonction jamais appelée (seule exception listée : `islandExit`, WIP Island).
3. **Où mettre le code** : données et règles métier → `dreamOS/<module>/` (voir MODULE-MAP.md). Affichage → **`app-src/<domaine>.js`** (projects, ideas, patterns, tools, docs, settings, theme, security, ai, storage, ui, pdf-reader, downloads) ; `app-src/core.js` ne garde que l'état, les gestionnaires d'événements, l'initialisation, la WIP Island et quelques utilitaires. **`app.js` est GÉNÉRÉ : ne jamais l'éditer à la main**, puis `node tools/build-app.mjs` (`tests/build.test.mjs` échoue sinon). Nouvelle fonction d'un domaine = dans le dernier `@segment` de son fichier. Pas de nouveau fichier ni de dépendance sans accord de l'utilisatrice.
4. **Données** : aucun schéma inventé. Tout nouveau champ est optionnel, avec valeur par défaut, et validé par l'utilisatrice avant.
5. **Interface** : classes `dos-` seulement ; chaque classe de `components.css` figure dans `theme-test.html` ; couleurs par tokens ; vérifier les 6 thèmes et les largeurs 390 et 1280.
6. **Actions** : toute nouvelle `data-act` → `node tools/gen-action-map.mjs` et `node tools/audit-app.mjs`, puis commit des fichiers régénérés.
7. **Aucune suppression de fonctionnalité** sans décision de l'utilisatrice ; WIP Island inchangée.
8. **Tests** : `node tools/run-tests.mjs --e2e` (refactorisation : `python3 tests/snap/snap.py --write` AVANT, puis `node tools/run-tests.mjs --e2e --snap` APRÈS, le rendu doit rester identique) ; le résultat se lit sur le **code de sortie** (0 = passé), jamais sur un `grep`. Écrire « validé » seulement pour ce qui a réellement été exécuté ; dire clairement ce qui ne l'a pas été. Un test cassé par une évolution volontaire se met à jour, il ne se supprime pas en silence : le dire dans PATCH-LOG.
9. **Livraison** : inclure `app-src/` ET `app.js` reconstruit ; patchs uniquement (PATCH-MANIFEST.md, README, tests, retour arrière) ; mettre à jour PATCH-LOG.md, PROJECT-STATUS.md, version (`dreamOS/bootstrap.js`) et cache (`sw.js`) ; régénérer `node tools/app-map.mjs`.
10. **Réponses** : en français, courtes, résultat d'abord.
