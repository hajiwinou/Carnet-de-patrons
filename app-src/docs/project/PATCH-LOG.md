# PATCH-LOG

| Id | Date | Contenu | Base | Empreintes |
|---|---|---|---|---|
| **BASE-4.6.4** | 2026-11-20 | Base ZIP complète (code, tests, docs, outils). **Hors `assets/` et pack de thème, absents** (voir PROJECT-STATUS). | — | `docs/project/BASE-MANIFEST.sha256` |

Les livraisons suivantes sont des **patches** : fichiers nouveaux ou modifiés uniquement, avec `PATCH-MANIFEST.md` (modèle : `docs/project/PATCH-MANIFEST.template.md`), README d'intégration, résultats de tests et retour arrière. Avant application : `node tools/manifest.mjs verify docs/project/BASE-MANIFEST.sha256` doit être propre (ou ne différer que par les patches déjà appliqués).
| **PATCH-1** | 2026-11-21 | Documentation seule : `WIP-DATA-MODEL-AUDIT.md`, statut mis à jour. Aucun code. | BASE-4.6.4 | `PATCH-MANIFEST.md` |
| **PATCH-2** | 2026-11-21 | Jalon 4.7a : Patterns possède la liste des patrons et des dossiers (`patterns-store.js`), 4.7.0, cache v32. | BASE-4.6.4 + PATCH-1 | `PATCH-MANIFEST.md` |
| **PATCH-3** | 2026-11-21 | Documentation seule : ordre des travaux décidé (terminer le Jalon 4, puis reprendre le plan d'avant). Aucun code. | PATCH-2 | `PATCH-MANIFEST.md` |
| **PATCH-4** | 2026-11-21 | Jalon 4.7b : Patterns possède les médias de patrons (`patterns-media.js`), 4.7.1, cache v33. | PATCH-3 | `PATCH-MANIFEST.md` |
| **PATCH-5** | 2026-11-21 | Jalon 4.7c : Patterns modifie lui-même les champs d'un patron (`patterns-commands.js`), 4.7.2, cache v34. | PATCH-4 | `PATCH-MANIFEST.md` |
| **PATCH-6** | 2026-11-21 | Jalon 4.7d : Patterns crée patrons / dossiers, enregistre l'analyse par IA et les préférences d'affichage, 4.7.3, cache v35. | PATCH-5 | `PATCH-MANIFEST.md` |
| **PATCH-7** | 2026-11-21 | Jalon 4.8 : PDF Reader possède l'écriture de ses données (`pdf-reader-store.js`, `pdf-reader-commands.js`), 4.8.0, cache v36. | PATCH-6 | `PATCH-MANIFEST.md` |
| **PATCH-8** | 2026-11-21 | Jalon 4.9a : Settings écrit les réglages et le fond d'écran wp_* (`dreamOS/settings/`), 4.9.0, cache v37. | PATCH-7 | `PATCH-MANIFEST.md` |
| **PATCH-9** | 2026-11-21 | Jalon 4.9b : Settings modifie les valeurs de réglages (`settings-commands.js`), 4.9.1, cache v38. | PATCH-8 | `PATCH-MANIFEST.md` |
| **PATCH-10** | 2026-11-21 | Jalon 4.10 : bilan du Jalon 4 (documentation seule, aucun code). | PATCH-9 | `PATCH-MANIFEST.md` |
| **PATCH-11** | 2026-11-22 | Jalon 5.0 : porte de préparation (assets, thème, icônes, polices, page de test interne, décisions), 5.0.0, cache v39. Application non modifiée. | PATCH-10 | `PATCH-MANIFEST.md` |
| **PATCH-12** | 2026-11-22 | Jalon 5.0.1 : DM Sans hébergée, `themes/bliss/` retiré du précache, décisions du 22 nov. consignées, 5.0.1, cache v40. | PATCH-11 | `PATCH-MANIFEST.md` |
| **PATCH-13** | 2026-11-22 | Jalon 5.1 : `index.html` charge `theme/tokens.css` et `theme/fonts.css` (avant l'ancien CSS). Aucun écran modifié. 5.1.0, cache v41. | PATCH-12 | `PATCH-MANIFEST.md` |
| **PATCH-14** | 2026-11-22 | Jalon 5.2 : barre du haut Bliss en aperçu opt-in (`?bliss=1`), barre du bas mobile, 5.2.0, cache v42. Affichage par défaut inchangé. | PATCH-13 | `PATCH-MANIFEST.md` |
| **PATCH-15** | 2026-11-22 | Jalon 5.3a : écran Bibliothèque en aperçu Bliss (en-tête, statistiques, compteurs de projets, recherche, filtres, cartes patron, états vides). Défaut inchangé. 5.3.0, cache v43. | PATCH-14 | `PATCH-MANIFEST.md` |
| **PATCH-16** | 2026-11-22 | Jalon 5.3b : groupes de la bibliothèque (Pièces / Auteurs / Dossiers : en-têtes, plier / déplier, favori d'auteur, renommer / supprimer un dossier) en aperçu Bliss. Défaut inchangé. 5.3.1, cache v44. | PATCH-15 | `PATCH-MANIFEST.md` |
| **PATCH-17** | 2026-11-22 | Jalon 5.4a : liste des projets (En attente / En cours (WIP) / Terminé, cartes, état vide) en aperçu Bliss. WIP Island et espace projet inchangés. 5.4.0, cache v45. | PATCH-16 | `PATCH-MANIFEST.md` |
| **PATCH-18** | 2026-11-23 | Jalon 5.4b : espace projet (en-tête, patron lié, infos, avancement, photos, compteur de rangs, journal) en aperçu Bliss ; décision WIP « A » consignée. 5.4.1, cache v46. | PATCH-17 | `PATCH-MANIFEST.md` |
| **PATCH-19** | 2026-11-23 | Jalon 5.4c : cartes de l'espace projet (couverture, statistiques, taille, aiguilles, marqueurs, chronomètre, avis, suppression) en aperçu Bliss via un convertisseur de classes testé. 5.4.2, cache v47. | PATCH-18 | `PATCH-MANIFEST.md` |
| **PATCH-20** | 2026-11-23 | Jalon 5.4d : fils, palette de couleurs, couleurs prévues, inspirations, patron lié et liens d'objectif de rangs en aperçu Bliss. Espace projet entièrement converti (hors WIP Island). 5.4.3, cache v48. | PATCH-19 | `PATCH-MANIFEST.md` |
| **PATCH-21** | 2026-11-23 | Jalon 5.5a : lecteur PDF en aperçu Bliss — barre du haut et compteur de rangs flottant (menu, objectif, sous-compteur). Mêmes id et actions. 5.5.0, cache v49. | PATCH-20 | `PATCH-MANIFEST.md` |
| **PATCH-22** | 2026-11-24 | Jalon 5.5b : volet « Mes outils » et feuille de note du lecteur PDF en aperçu Bliss (en-tête, poignée, panneau). Contenu des outils inchangé (→ 5.7). 5.5.1, cache v50. | PATCH-21 | `PATCH-MANIFEST.md` |
| **PATCH-23** | 2026-11-24 | Jalon 5.6 : onglet Idées en aperçu Bliss (bloc-note, formulaire d'épingle, tableaux/filtres, épingles, barre de sélection). Mêmes id et actions. 5.6.0, cache v51. | PATCH-22 | `PATCH-MANIFEST.md` |
| **PATCH-24** | 2026-11-24 | Jalon 5.7 : onglet Outils en aperçu Bliss (hub, pages d'outils, calculatrice, résultats, grilles). Règles de compatibilité `.hub/.hubt` retirées. 5.7.0, cache v52. | PATCH-23 | `PATCH-MANIFEST.md` |
| **PATCH-25** | 2026-11-24 | Jalon 5.8 : Réglages en aperçu Bliss (titre, sections, cartes IA ; section Apparence masquée en aperçu, aucune donnée supprimée). 5.8.0, cache v53. | PATCH-24 | `PATCH-MANIFEST.md` |
| **PATCH-26** | 2026-11-24 | Jalon 5.9 : écrans restants en aperçu Bliss (Favoris, Recherche, Ajout de patron, Documentation, fiche patron, boîtes de dialogue). 5.9.0, cache v54. | PATCH-25 | `PATCH-MANIFEST.md` |
| **PATCH-27** | 2026-11-24 | Jalon 5.10 : audit des classes restantes en aperçu Bliss (état d'avertissement `.dos-note.warn`) ; constat sur sélecteur de document / « PDF illisible ». 5.9.1, cache v55. | PATCH-26 | `PATCH-MANIFEST.md` |
| **PATCH-28** | 2026-11-25 | Jalon 5.11 : en aperçu Bliss, les couleurs, polices et fond du thème l'emportent enfin sur l'ancien habillage (accent framboise, fond rose, DM Sans) ; cadre de fenêtre « dream » retiré en aperçu. 5.10.0, cache v56. | PATCH-27 | `PATCH-MANIFEST.md` |
| **PATCH-29** | 2026-11-25 | Jalon 5.12 : fenêtre Bliss des maquettes PC (barre de titre colorée) autour de Fiche patron, Ajout, Documentation, Favoris, Espace projet, Outils, Réglages ; masquée sur téléphone. 5.11.0, cache v57. | PATCH-28 | `PATCH-MANIFEST.md` |
| **PATCH-30** | 2026-11-25 | Jalon 5.13 : barre du haut (champ de recherche sur PC, onglets pleine largeur, colonne centrée) et tuiles de projets avec icônes. 5.12.0, cache v58. | PATCH-29 | `PATCH-MANIFEST.md` |
| **PATCH-31** | 2026-11-25 | Jalon 5.14 : fiches projet à bandeau coloré, en-têtes de pages dégagés des onglets, Idées avec colonne « Tableaux » et grille (aperçu Bliss). 5.13.0, cache v59. | PATCH-30 | `PATCH-MANIFEST.md` |
| **PATCH-32** | 2026-11-25 | Jalon 5.15 : espace projet sur téléphone selon le prototype iPhone (barre colorée avec statut, ordre statut → patron → compteur → journal → photos, barre du haut masquée). 5.14.0, cache v60. | PATCH-31 | `PATCH-MANIFEST.md` |
| **PATCH-33** | 2026-11-25 | Jalon 5.16 : mobile pleine largeur (fin de l'ancien remplissage), tuiles de projets verticales, hub d'outils en liste avec pastilles colorées, titre « Ma boîte à outils ». 5.15.0, cache v61. | PATCH-32 | `PATCH-MANIFEST.md` |
| **PATCH-34** | 2026-11-25 | Jalon 5.17 : touches de la calculatrice (police, opérateurs en accent) et titre Documentation (aperçu Bliss). 5.16.0, cache v62. | PATCH-33 | `PATCH-MANIFEST.md` |
| **PATCH-35** | 2026-11-26 | Jalon 5.18 : Favoris en liste compacte dans une fenêtre étroite (aperçu Bliss). 5.17.0, cache v63. | PATCH-34 | `PATCH-MANIFEST.md` |
| **PATCH-36** | 2026-11-26 | Jalon 5.19 : fiche patron dans l'ordre de la maquette (aperçu Bliss). 5.18.0, cache v64. | PATCH-35 | `PATCH-MANIFEST.md` |
| **PATCH-37** | 2026-11-26 | Jalon 5.20 : page Ajout, import en premier et sauvegarde en bas (aperçu Bliss). 5.19.0, cache v65. | PATCH-36 | `PATCH-MANIFEST.md` |
| **PATCH-38** | 2026-11-26 | Jalon 5.21 : Documentation, suppression discrète (aperçu Bliss). 5.20.0, cache v66. | PATCH-37 | `PATCH-MANIFEST.md` |
| **PATCH-39** | 2026-11-26 | Jalon 6.1 : Documentation, recherche et filtres de catégorie (aperçu Bliss). 5.21.0, cache v67. | PATCH-38 | `PATCH-MANIFEST.md` |
| **PATCH-40** | 2026-11-26 | Jalon 6.2 : icônes Article/Vidéo dans la Documentation (aperçu Bliss). 5.22.0, cache v68. | PATCH-39 | `PATCH-MANIFEST.md` |
| **PATCH-41** | 2026-11-26 | Jalon 6.3 : recherche dans Outils (aperçu Bliss). 5.23.0, cache v69. | PATCH-40 | `PATCH-MANIFEST.md` |
| **PATCH-42** | 2026-11-26 | Jalon 6.4 : carte REPRENDRE et Récemment utilisés dans Outils (aperçu Bliss). Nouvelle clé carnet.toolRecent. 5.24.0, cache v70. | PATCH-41 | `PATCH-MANIFEST.md` |
| **PATCH-43** | 2026-11-26 | Jalon 6.5 : grille de dossiers et page Dossier (aperçu Bliss). 5.25.0, cache v71. | PATCH-42 | `PATCH-MANIFEST.md` |
| **PATCH-44** | 2026-11-26 | Jalon 6.6 : réglages d'accessibilité (taille du texte, animations, contraste, ombres) en aperçu Bliss. Nouvelle clé carnet.a11y. 5.26.0, cache v72. | PATCH-43 | `PATCH-MANIFEST.md` |
| **PATCH-45** | 2026-11-26 | Jalon 6.7 : fiche patron allégée (L'essentiel + sections repliées) en aperçu Bliss. 5.27.0, cache v73. | PATCH-44 | `PATCH-MANIFEST.md` |
| **PATCH-46** | 2026-11-26 | Jalon 6.8 : barre et onglets tablette (aperçu Bliss). 5.28.0, cache v74. | PATCH-45 | `PATCH-MANIFEST.md` |
| **PATCH-47** | 2026-11-26 | Jalon 6.9 : Mes dossiers dans la Bibliothèque et tuiles d'outils tablette (aperçu Bliss). 5.29.0, cache v75. | PATCH-46 | `PATCH-MANIFEST.md` |
| **PATCH-48** | 2026-11-26 | Jalon 6.10 : plusieurs PDF par patron (p.source.docs), sélecteur dans le lecteur. 5.30.0, cache v76. | PATCH-47 | `PATCH-MANIFEST.md` |
| **PATCH-49** | 2026-11-26 | Jalon 6.11 : Bliss par défaut (validé), repli ?bliss=0. 5.31.0, cache v77. | PATCH-48 | `PATCH-MANIFEST.md` |
| **PATCH-50** | 2026-11-26 | Jalon 8.1 : audit mesuré de l'ancien CSS, lot 1 supprimé (−36 Ko), outils css-coverage/prune/shots. 5.32.0, cache v78. | PATCH-49 | `PATCH-MANIFEST.md` |
| **PATCH-51** | 2026-11-27 | Jalon 8.2 : repli ?bliss=0 retiré, lot 2 CSS (tabbar, dream-). 5.33.0, cache v79. | PATCH-50 | `PATCH-MANIFEST.md` |
| **PATCH-52** | 2026-11-27 | Jalon 8.3 : retrait du cadre dream et de l'ancienne barre du bas dans app.js. 5.35.0, cache v81. | PATCH-51 | `PATCH-MANIFEST.md` |

## PATCH-53 — Jalon 7.0 thèmes (5.36.0, cache v82)
Baroque, Frutiger Aero, Ethereal ; Bliss renommé « Rose Pixel » ; clé carnet.themeId. Voir docs/phase3/JALON-7.0-README.md

## PATCH-54 — icônes par thème (5.37.0, cache v83)
Sprites icones/themes/*, blissIco par thème. Voir JALON-7.0-README.

## PATCH-55 — décor et icônes enrichis par thème (5.38.0, cache v84)
Voir JALON-7.0-README.

## PATCH-56 — Baroque refait (5.39.0, cache v85)
Voir JALON-7.0-README.

## PATCH-57 — dentelle et cygnes Baroque (5.40.0, cache v86)

## PATCH-58 — Ethereal et Baroque en mondes immersifs (5.41.0, cache v87)

## PATCH-59 — Circus, Ethereal clair, chats (5.42.0, cache v88)

## PATCH-60 — chats retirés, Ethereal blanc cassé, Circus clair (5.43.0, cache v89)

## PATCH-61 — Frutiger Aero et Rose Pixel en mondes (5.44.0, cache v90)

## PATCH-62 — Jalon 9.0 validation : contraste des 6 thèmes (5.45.0, cache v91)

## PATCH-63 — lisibilité des boutons principaux (Aero/Ethereal), « NaN j » masqué (5.46.0, cache v92)

## PATCH-64 — Circus plus doux (5.47.0, cache v93)

## PATCH-80 — PROJECT-STATUS mis à jour au patch 79 (docs seulement)

## PATCH-81 — outillage qualité (v5.63.0, cache v109)
- `tools/run-tests.mjs` : lance tous les tests, résultat par code de sortie (`--e2e` ajoute le parcours navigateur).
- `tests/e2e/parcours.py` : parcours réel (navigation, statut + persistance, barre Idées fixe, 6 thèmes × 2 largeurs, erreurs JS). Vérifié : détecte une barre non fixe.
- `tests/structure.test.mjs` : refuse doublons de fonctions et code mort. A trouvé 5 fonctions mortes laissées par le patch 72 (sizeSelectHtml, roFieldHtml, genericColorsHtml, dreamColorsHtml, folderTools) : supprimées.
- `tools/app-map.mjs` → docs/project/APP-JS-MAP.md (index des fonctions d'app.js).
- CODING-RULES.md : section « Règles pour les agents ».
- Non fait : déplacer pj*/pin* hors d'app.js (voir message : risque trop élevé sans refonte du chargement).

## PATCH-82 — app.js découpé en sources par domaine (v5.64.0, cache v110)
- Le code d'`app.js` vit maintenant dans `app-src/` : `core.js` + projects, ideas, patterns, tools, docs, settings, pdf-reader, downloads. `node tools/build-app.mjs` reconstruit `app.js`.
- **Preuve que rien ne change** : `app.js` reconstruit est IDENTIQUE à l'octet près à celui du patch 81 ; 78 instantanés HTML de l'interface identiques avant/après ; 48 tests + parcours navigateur OK.
- `tests/build.test.mjs` : échoue si `app.js` a été édité à la main. `tests/snap/snap.py` : instantanés HTML (--write / --check) pour toute refactorisation.
- Limite : `core.js` contient encore ~65 % du code (sauvegarde, thème, Island, utilitaires…) ; à découper ensuite de la même façon. Ce n'est PAS une migration vers des modules ES (les fonctions dépendent de l'état interne d'`app.js`) : c'est une réorganisation des sources, sans aucun changement à l'exécution.

## PATCH-83 — découpage de core.js : 13 domaines (v5.65.0, cache v111)
- `app-src/` passe de 9 à 14 fichiers : + theme, security, ai, storage, ui. `core.js` : 331 Ko → 147 Ko (état, gestionnaires d'événements, initialisation, WIP Island, utilitaires).
- Preuve : `app.js` reconstruit IDENTIQUE à l'octet près à celui du patch 82 ; 78 instantanés HTML identiques ; 49 tests + parcours OK.
- Reste volontairement dans core : WIP Island (intouchable), gestionnaires d'événements, initialisation.

## PATCH-84 — test de sauvegarde/restauration ZIP avec PDF (v5.66.0, cache v112)
- `tests/e2e/backup.py` : 3 vrais PDF (patron + 2 documents liés) ; la fiche liste bien les 2 documents ; sauvegarde complète ZIP → contenu vérifié (data.json + 3 PDF identiques) ; appareil vierge → restauration → projets, patrons, stades et 3 PDF revenus à l'identique. Nécessite jszip local (sinon test ignoré, code 2).
- `tools/run-tests.mjs --e2e` lance maintenant parcours.py + backup.py ; un test ignoré est signalé, jamais compté comme réussi.
- Non testé : le lecteur PDF lui-même (pdf.js est chargé depuis un CDN, inaccessible ici) et le sélecteur de document du lecteur.
- Constat (non modifié) : si la restauration échoue pour n'importe quelle raison (réseau, lib ZIP non chargée…), le message affiché est toujours « Fichier invalide. » (settings.js, restoreBackup).

## PATCH-85 — notes vocales du journal (v5.67.0, cache v113)
- **Comportement** : dans la boîte du journal, bouton « Maintenir pour parler » (appui = enregistre, relâcher = arrête, 2 min max, < 0,5 s ignoré). La note apparaît avec un lecteur (réécoute), « Refaire » et ✕ ; on peut écrire du texte puis « Ajouter l'entrée ». Aussi prise en compte quand on ajoute des photos. Une note prête n'appartient qu'au projet où elle a été enregistrée.
- **Donnée (validée par l'utilisatrice)** : champ OPTIONNEL `entry.audio = { id: 'pja_…', ms }` ; média `pja_*` dans IndexedDB comme les photos. Anciennes entrées inchangées.
- **Intégré** : module Projects Media (préfixe `pja_`, `referenced`), commande `removeLogEntry` (le média est supprimé avec l'entrée), manifeste, sauvegarde ZIP (type audio conservé), contrôle des références de la sauvegarde/restauration.
- **CORRECTION d'un défaut du patch 67** : dans l'onglet « Notes » de la fiche, les ENTRÉES du journal étaient masquées (seul le champ de saisie apparaissait). Les entrées s'affichent maintenant dans « Notes » (et restent masquées dans « Suivi », comme le champ).
- Tests : `tests/e2e/audio.py` (faux micro : appui court ignoré, enregistrement, réécoute, refaire, ajout, persistance après rechargement, ZIP, suppression) ; jalon4_6b/6c mis à jour (préfixe `pja_`, retour de `removeLogEntry`). Instantanés des fiches : seules différences = ajout du bouton vocal + entrées visibles.
- NON TESTÉ : un vrai micro (iPhone/Android), la lecture sur un autre appareil, l'autorisation du micro par le navigateur.

## PATCH-86 — retrait de l'ancien CSS des thèmes « dreamos » / « dark » et de `themes/` (v5.68.0, cache v114) — CONSIGNÉ APRÈS COUP
- **Origine** : ces modifications ont été trouvées dans le dossier du projet le 2 décembre 2026 (fichiers datés du 1er décembre 20:05–20:16), après le patch 85. Elles n'ont pas été faites par la session qui a écrit les patchs 65 à 85 ; la session qui les a faites n'a laissé aucune entrée dans ce journal. Cette entrée décrit ce qui a été CONSTATÉ, pas l'intention.
- **Constaté** (comparaison avec le patch 85) : `tools/css-prune-theme.py` ajouté (retire les règles visant data-theme « dreamos » ou « dark », thèmes devenus inactivables) ; `styles.css` 51 Ko → 16 Ko ; `styles-late.css` 68 Ko → 3,4 Ko ; dossier `themes/` (themes.css, bliss.css) supprimé et plus chargé par `index.html` ; `sw.js` (cache v114), `dreamOS/bootstrap.js` (5.68.0) et tests `jalon5_0`, `jalon5_1`, `phase2_8_precache` adaptés. Aucun autre fichier modifié.
- **Vérifié le 2 décembre** : 51 tests sur 51 (parcours navigateur, sauvegarde/restauration ZIP, notes vocales compris) ; 78 instantanés HTML identiques ; plus aucune règle `dreamos`/`dark` ; plus aucune référence à `themes/*.css` (les sprites `icones/themes/` sont autre chose et restent). **Comparaison visuelle** : 864 captures (6 thèmes × 3 largeurs × ~48 écrans) de l'arbre du patch 85 contre l'arbre actuel : 744 identiques, 120 avec de petits écarts localisés (≤ 33/255). Deux passages sur le MÊME arbre donnent le même niveau d'écarts (31 captures sur 96, ≤ 33/255) : ce sont des animations de thème, pas un effet de la suppression.
- **Non vérifié** : écrans que le parcours ne peut pas ouvrir (lecteur PDF, boîtes de dialogue, messages d'état, WIP Island) et un vrai téléphone.

## PATCH-87 — audit CSS mesuré, sans suppression (outil + conclusions)
- `tools/css-audit2.py` : mesure l'usage des anciennes feuilles sur un parcours large (6 thèmes × 3 largeurs × ~60 états) et prend des captures (`--shots`) pour comparer avant/après. Même format de sortie que `css-coverage.py` (utilisable par `css-prune.py`).
- Résultat sur l'arbre 5.68.0 : il reste ~19,5 Ko d'ancien CSS (`styles.css` 16 Ko, `styles-late.css` 3,4 Ko). 92 règles jamais vues (71 + 21), dont 88 appartiennent à des familles protégées (lecteur PDF, boîtes de dialogue, messages, WIP Island) que le parcours ne peut pas ouvrir : conservées volontairement. Seules 4 règles (470 octets) étaient supprimables : conservées aussi.
- Décision : l'ancien CSS restant n'est pas supprimé tant que ces écrans n'ont pas été vérifiés sur un vrai appareil.

## PATCH-88 — titre du projet tronqué sur téléphone (v5.69.0, cache v115)
- **Bug** (vu en émulant un iPhone 390 px, pas sur un vrai téléphone) : dans la fiche projet, le nom était écrasé (« Mon p… », 40 px) par le bouton retour, la pastille de statut et l'illustration du thème.
- **Correctif** : `theme/components.css`, fin de fichier : la bande passe à la ligne ; retour + statut en haut, nom en dessous sur toute la largeur (230–244 px mesurés sur bliss, circus, baroque, pearl).
- **Test** : `tests/e2e/parcours.py` vérifie que le nom fait ≥ 150 px sur les 6 thèmes à 390 px. Les 78 instantanés HTML restent identiques (changement CSS seul).
- **Non vérifié** : vrai téléphone ; boîte de confirmation de suppression, WIP Island, écran verrouillé (non ouverts par l'émulation).
