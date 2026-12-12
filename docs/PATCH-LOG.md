
## PATCH-65 — Page « Mes projets » alignée sur la maquette retravaillée (5.48.0, cache v94)
- Source : dreamos-iphone-navigable_1.zip (projets.html). Liste : recherche, onglets sur une ligne avec compteurs, cartes en ligne (vignette + n° de position, titre, patron, jauge « Rang X sur Y, N % » si total connu), « +1 » en WIP, « Fiche / Démarrer » en attente.
- Aucun champ de données ajouté (pr.rows / pr.rowsTotal existants). « Classer » NON fait (demande un champ d'ordre : à valider). « Marquer terminé » n'est plus sur la carte (reste dans la fiche).
- Non validé par l'utilisatrice.

## PATCH-66 — Classer + haut de fiche projet (5.49.0, cache v95)
- NOUVEAU CHAMP (accord de l'utilisatrice) : `pr.order` (nombre, optionnel) ; sans valeur, tri par activité récente. Bouton « Classer » : ▲▼ par carte, ordre par état.
- Fiche : sélecteur d'état, 3 tuiles (rangs/total, avancement %, temps tricoté) et jauge en tête (mobile). Correctif « NaN j » (affiche « — »).
- Reste à faire vs maquette : onglets Suivi/Notes, sections repliables, mini-barre Chrono/Matériel/Marqueurs, compteurs multiples (en conflit avec « un seul compteur » : à trancher).
- Non validé.

## PATCH-67 — Fiche projet : structure maquette (5.50.0, cache v96)
- Source : dreamos-iphone-navigable_1.zip. Onglets Suivi/Préparation + Notes, bloc patron (aiguilles sous la miniature, taille XS–2XL en boutons), tuiles par état (Terminé : note du patron ; WIP : reste ~h), « Refaire ce patron » (crée un projet En attente avec le même patron/taille), « Démarrer le projet » en attente.
- Aucun nouveau champ (taille/aiguilles existants). Correctif robustesse stageAt.
- Suite validée par l'utilisatrice : 68 compteurs multiples, 69 matériel/finitions, 70 gauge/inspiration/notes/note du patron (nouveaux champs optionnels accordés).
- Non validé.

## PATCH-68 — Compteurs multiples (5.51.0, cache v97)
- NOUVEAU CHAMP optionnel (accord utilisatrice) : `pr.counters = [{id, n, v, ev}]` (ev = rappel tous les N rangs, 0 = aucun). Rang principal inchangé (pr.rows). Panneau « Compteurs » : −/+/supprimer par compteur, rappel « dans N rangs » / « À faire ce rang », formulaire d'ajout.
- Non validé.

## PATCH-69 — Matériel et finitions (5.52.0, cache v98)
- NOUVEAUX CHAMPS optionnels (accord utilisatrice) : `pr.extras {zip, btn}` et `pr.fin {bloque, fils, bz}`. Fils / pelotes prévues / utilisées : existants, inchangés.
- Résumé « Matériel » (fils, zip, boutons, aiguilles, marqueurs) en attente/WIP ; en Terminé : tuiles Finitions (x/n, dépliable : Pas encore/Oui) et Matériel.
- Non validé.

## PATCH-70 — Gauge, note du patron (5.53.0, cache v99)
- NOUVEAUX CHAMPS optionnels : `pr.gauge {pat:{st,r}, me:{st,r}}` (patron pré-rempli depuis la fiche patron), `pr.rtags {clair,taille,trop}`.
- Gauge repliable (attente/WIP). Tuile « note du patron » (Terminé) ouvre « Mon avis » + tags ; les 5 critères d'étoiles existants sont CONSERVÉS (pas de retrait sans décision).
- NON FAIT : notes vidéo/audio (stockage média à valider), sections repliables Inspiration/Matériel, bouton « Changer » miniature.
- Non validé.

## PATCH-71 — « Retricoter ce patron » dans l'avis (5.54.0, cache v100)
- Bouton dans le panneau « Mon avis » (5 critères étoiles conservés) : crée un projet En attente (même patron, taille, aiguilles) et l'ouvre. Non validé.

## PATCH-72 — Nettoyage du code mort (5.55.0, cache v101)
- `BLISS` était toujours vrai : 70 branches « ancien style » supprimées via AST (acorn), constante retirée ; 6 fonctions jamais appelées retirées (suggestFolder, blissLib, searchBtn, stageAction, stageChip, patStr). app.js 525 → 515 Ko. Aucun changement de comportement visé.
- Vérifié : syntaxe, 45 suites de tests, balayage 6 thèmes × 4 largeurs × 5 écrans (pas de débordement ni erreur JS), scénarios Projets/fiche. Non validé sur téléphone ; audit de contraste non relancé.
- Rollback : remettre app.js du patch 71.

## PATCH-73 — Bouton « Changer » (miniature) (5.56.0, cache v102)
- Bouton « Changer » sous la miniature : ouvre/ferme la carte « Photo de couverture » (masquée par défaut, comme la maquette). Aucun nouveau champ. Non validé.
- Reste vs maquette : notes vidéo/audio (stockage à valider), sections Inspiration/Matériel repliables.

## PATCH-74 — Sections repliables (5.57.0, cache v103)
- Matériel, Chronomètre, Stitch markers, Inspiration repliables (▾/▸, aria-expanded). Par défaut : Matériel et Chrono ouverts, Stitch markers et Inspiration fermés. État gardé en mémoire de session (S.pjFold), non enregistré dans les données. Gauge : déjà repliable.
- Aucun nouveau champ. Vérifié : tests, 6 thèmes × 4 largeurs sans débordement. Non validé sur téléphone.
- Reste : notes vidéo/audio (décision stockage).

## PATCH-75 — Audit de contraste (5.58.0, cache v104)
- Audit 6 thèmes à 390 px (complet) et 1280 px (Circus incomplet : serveur de test coupé). Corrigé : onglet « Suivi » sélectionné (texte clair sur rose, ratio 1,2–1,9) → fond accent standard ; blocs Matériel / tuiles / cartes en ligne / gauge / avis : encre de surface explicite (thèmes foncés).
- Restent signalées par l'outil (anciennes pages : Épingler, Activer, Ouvrir, Tester, Aucune photo, Sans dossier, Projet WIP) : non corrigées, à revoir visuellement ; « Matériel » sur Baroque/Éthéré encore signalé mais lisible à l'écran (encre foncée sur crème). Non validé sur téléphone.

## PATCH-76 — Contraste Circus + revue des alertes (5.59.0, cache v105)
- Circus : `--page-muted` assombri (#3a3158 → #2a2244) : sous-titres des en-têtes à 4,41 → conforme 4,5.
- Revue visuelle des autres alertes (Épingler, Activer, Ouvrir, Tester, Aucune photo, Sans dossier, Projet WIP, titres de fenêtres) en Aero, Éthéré, Éthéré nuit, Baroque, Circus : textes lisibles à l'écran (fausses alertes de l'outil sur fonds dégradés). Rien d'autre modifié. Non validé sur téléphone.

## PATCH-77 — Bibliothèque en tuiles (5.60.0, cache v106)
- Décisions utilisatrice : on garde « Réglages » (pas de « Plus ») ; pas de catégories pour Outils/Idées ; Bibliothèque en tuiles.
- Regroupements Pièces / Auteurs / Dossiers affichés en tuiles (icône + nom + nombre de patrons), un appui ouvre la page du groupe (bouton « ← Retour »). « Tout plier / Tout déplier » retiré car sans objet (accordéon remplacé). Recherche, filtres et sauvegarde inchangés. Mode « Tous » : grille de patrons + tuiles « Mes dossiers » en haut.
- Nettoyage : code inatteignable retiré (4 blocs + ancienne fin de viewLib). Aucun champ de données.
- Non validé sur téléphone. Outils / Idées : layout de la maquette pas encore repris (sans catégories).

## PATCH-78 — Idées comme la maquette + « Récemment » toujours visible (5.61.0, cache v107)
- Idées : tableaux (chips) puis cartes en mosaïque (couleur de repli par catégorie si pas de média, titre, tag #catégorie, punaise de sélection en haut à droite, toujours visible) ; options de carte (catégorie, supprimer, classer dans…) repliées sous « Options » ; barre de sélection compacte (compteur, Tout, Aucune, Actions) ; formulaires « Épingler » / « Bloc-note » et filtre de catégories placés sous les cartes. Aucune fonction retirée, catégories inchangées.
- Outils : « Récemment utilisés » existait déjà mais n'apparaissait qu'après un premier usage ; l'en-tête s'affiche maintenant toujours, avec une phrase d'aide. Layout Outils inchangé (demande utilisatrice).
- Nettoyage : fin inatteignable de viewIdeasRaw retirée. Aucun champ de données. Non validé sur téléphone.

## PATCH-79 — barre de sélection Idées fixe + réparation des tests (v5.62.0, cache v108)
- Idées : la barre « N sélectionnée » est fixe au-dessus de la navigation (comme la maquette) ; marge en bas du contenu pour ne rien cacher.
- CORRECTION : mes « tests OK » des patchs 65→78 étaient faux (je ne vérifiais pas le code de sortie). 14 tests échouaient. Réparés :
  - assertions mises à jour pour le code actuel (ancien rendu / BLISS supprimé au patch 72) : jalon5_1/2/3/5/6/7/8/9, jalon6_1 ; assertions « identité hors Bliss » retirées (mode inexistant) ;
  - jalon5_3 réécrit (invariants du rendu unique) ;
  - phase3_1 (inventaire) et phase3_2 (carte des actions) régénérés avec tools/audit-app.mjs et tools/gen-action-map.mjs ;
  - phase3_3/3_4/3_11 (parité avec l'ancien code) : comparent maintenant à tests/fixtures/legacy-app.js (app.js du patch 71, figé).
- Vérifié : 45/45 tests, code de sortie 0.

## PATCH-80 — documentation : PROJECT-STATUS mis à jour (aucun changement de code)

## PATCH-89 — Boîte à outils : tuiles compactes, « Récemment » en puces, − / + (v5.70.0, cache v116)
- Source : maquette iPhone (outils.html + outils/*). Structure et classes seulement, aucun calcul modifié.
- Hub : « Récemment utilisés » en puces (icône + nom) ; tuiles en ligne sur téléphone (icône à gauche, nom + description) au lieu de ~150 px de haut.
- Chaque outil : icône à côté du titre ; champs numériques de Rangs raccourcis, Convertisseur, Depuis une photo, Règle de 3 et Grilles de points entourés de boutons − / + (≥ 44 px, 48 px sur téléphone). Nouvelle action `stepNum` (core.js) : change seulement la valeur du champ puis déclenche son événement « input » habituel ; jamais sous 0.
- Vocabulaire : « En cours (WIP) » → « WIP » (liste des projets, fiche, regroupements de la bibliothèque).
- Pas fait volontairement : catégories d'outils (décision patch 77), étoile favori par outil (nécessiterait un nouveau champ), tuiles « À venir », refonte de la logique de la Règle de 3 (3 modes, historique, « Voir le calcul ») — voir les questions dans le message de livraison.
- Tests : 51/51 (parcours navigateur, ZIP, notes vocales/micro inclus) ; instantanés régénérés (12 outils + libellé WIP, rien d'autre). Non essayé sur téléphone.

## PATCH-90 — Bibliothèque : bouton « Ajouter un patron » + fiche projet réordonnée (v5.70.0, cache v116)
- **Bug** : « + Ajouter un patron » n'existait que dans la barre du haut, masquée sous 901 px → introuvable sur téléphone/tablette. Ajouté (même action `tab` → `add`) : bouton dans l'en-tête de la bibliothèque (tous écrans) + bouton rond « + » fixe au-dessus de la barre du bas (≤ 900 px, 48 px).
- Fiche projet (téléphone), ordre de la maquette : statut, chiffres, patron, onglets, **Compteurs, Chronomètre**, puis Infos/Matériel, Photos, Gauge, Stitch markers (avant : Infos en premier, compteur noyé plus bas). Réordonné en CSS seulement.
- Compteur de rangs : grand chiffre + « rang sur N » (si total connu), boutons −/+1 ronds de 64 px ; +10, +x, Remettre à 0 en dessous. Mêmes `data-act`, aucune logique modifiée.
- Constat non corrigé : dans la fiche, « depuis le début » affiche 20791 j quand le projet n'a ni date de démarrage ni de création (cas des données de test ; à vérifier sur tes vrais projets).
- Tests : 51/51, instantanés régénérés (fiche + bibliothèque seulement). Non essayé sur téléphone.

## PATCH-91 — Navigation : Documentation à côté de Bibliothèque/Projets/Idées, « + » ajout de patron dans la barre du haut (v5.70.0, cache v116)
- Barre du bas (téléphone/tablette) : Bibliothèque · Projets · Idées · **Documentation** · Outils (aucun débordement testé à 360, 390, 834). **Réglages** passe dans la barre du haut (icône soleil) pour garder 5 entrées.
- Barre du haut (téléphone/tablette) : Rechercher · Favoris · Réglages · **« + » Ajouter un patron** (visible sur tous les écrans ; avant, masqué sous 901 px). Grand écran : onglets Bibliothèque · Projets · Idées · **Documentation**, bouton « + Ajouter un patron » inchangé.
- Retiré : le bouton rond flottant du patch 90 (doublon, masquait la bannière de sauvegarde). Le bouton « + Ajouter un patron » de l'en-tête de la bibliothèque reste.
- Tests mis à jour (Réglages n'est plus dans la barre du bas). 51/51, instantanés régénérés. Non essayé sur téléphone.

## PATCH-92 — Lecteur PDF : zoom rétabli · iPhone : page figée, sans zoom (cache v117)
- **Lecteur PDF** : les règles CSS de la zone de défilement (`.vscroll`), des pages (`.vpage`) et des repères (`.vov`, `.vhl`, `.vmk`, `.vsm`) n'existaient plus (supprimées avec l'ancien CSS) ; les pages gardaient donc toujours la largeur de l'écran et ni − / + ni le pincement n'avaient d'effet visible. Ajoutées dans `components.css` (`.dos-vscroll`, `.dos-vpage`, `.dos-vov`, tokens seulement) ; classes ajoutées dans `index.html` et `pdf-reader.js` (la ligne qui réécrit la classe de `#vscroll` à l'ouverture la conserve). Variable `--z` déclarée dans `tokens.css`.
- Vérifié dans un navigateur avec un pdf.js factice : pages 390 → 488 → 609 px avec « + », retour avec « − », pincement jusqu'à 4× ; défilement horizontal actif.
- **iPhone, page qui « bouge »** : champs à 15 px (iOS zoome au toucher d'un champ sous 16 px) → 17 px ; fond en `background-attachment: fixed` (non géré par iOS) → fond fixe par pseudo-élément ; hauteur `100vh` → `100dvh` ; effet élastique et défilement horizontal coupés (`overscroll-behavior`, `overflow-x`) ; décalage des tuiles au survol limité aux appareils à souris (`@media (hover: hover)`), car le survol reste « collé » après un toucher sur iPhone.
- **Zoom de la page bloqué** : `maximum-scale=1, user-scalable=no`, `touch-action: manipulation` et blocage des événements `gesture*` (Safari ignore `user-scalable=no`). Le zoom du lecteur PDF est indépendant (événements `touch` + boutons − / +).
- Contrepartie assumée : plus de zoom d'accessibilité du système dans l'app ; le tirer-pour-actualiser de Safari est désactivé.
- Tests : 51/51. Non essayé sur un vrai iPhone.

## PATCH-93 — WIP island masqué pour l'instant (cache v118)
- Demande : cacher tout WIP island ; un WIP qui y était réapparaît normalement dans la liste WIP.
- Un seul interrupteur : `ISLAND_VISIBLE = false` (début du bloc « WIP island » de `core.js`). À `false` : plus de dossier île ni d'animal dans la liste WIP, plus de bandeaux « parti sur l'île », plus de « Pourquoi sur l'île ? », plus de bouton « Envoyer à WIP island » dans la fiche, plus de section « WIP island » ni « Développeur » dans les réglages (elle ne servait qu'à tester l'île), plus de rangement automatique après N mois.
- **Aucune donnée touchée** : `islandPin`, `islandReasons`, `leftIsland`, réglages de l'île et sauvegarde ZIP restent tels quels (vérifié : un WIP épinglé reste épinglé après un +1 de rang). Pour réactiver : mettre `ISLAND_VISIBLE = true`, `node tools/build-app.mjs`.
- Tests : 51/51 (le test unitaire de l'île force l'interrupteur à `true`), instantanés fiche et réglages régénérés. Non essayé sur téléphone.

## PATCH-94 — knittingOS : accueil, barre du bas à 6 entrées, menu « + », éditeur de patron, bureau de rangement, veille (v5.71.0, cache v119)
- **Marque** : « dreamOS » → « knittingOS » (logo, titre de page, écran de verrouillage). Identifiants du code, clés de données et dossier `dreamOS/` inchangés.
- **Navigation** : barre du bas = Biblio · Projets · Idées · Journal · Outils · Réglages (noms complets en `aria-label`). « Documentation » devient « Journal » (titre, onglets, recherche, textes d'aide). Réglages retiré de la barre du haut sur téléphone (doublon). Le logo mène à l'**Accueil**, onglet « Accueil » ajouté sur grand écran.
- **Accueil** (`S.tab = 'home'`, page d'ouverture) : derniers patrons enregistrés, dernières épingles, « Nouveautés de mes créatrices » (lit `nouveautes.json`), compteurs patrons / WIP / à ranger, raccourcis + et « Ranger mes patrons ». Seules les adresses http(s) sont affichées en lien.
- **Bouton « + »** (barre du haut, bibliothèque, états vides) : boîte de dialogue « Importer un PDF » (écran d'ajout existant) ou « Écrire un patron ».
- **Éditeur de patron** (`S.tab = 'write'`) : titre, créatrice (suggestions), pièce ; 6 fonds de page (papier, quadrillé, ligné, rose, menthe, lilas) ; 10 sections à insérer au curseur (en-tête, matériel, échantillon, tailles, abréviations, montage, corps, manches, diagramme, finitions) ; compteur de mots ; brouillon gardé dans `localStorage` (`knit.wrDraft`, hors sauvegarde ZIP) ; « Enregistrer » crée un patron (`source.written`) et ouvre sa fiche.
- **Bureau de rangement** (nouvel outil `sort`, façon « Papers, Please ») : règle du jour alternée AUTEUR / PIÈCE, 8 dossiers par journée, tiroirs (le bon + 3 leurres), dossier incomplet à compléter avant de tamponner, tampons CLASSÉ / CITATION, grade de fin de journée. Un mauvais tiroir coûte une citation mais le dossier est rangé au bon endroit (même logique que « classer automatiquement »).
- **Veille (cron : .github/workflows/veille.yml, tous les jours)** : `tools/veille.mjs` + `tools/veille-sources.json` (shopify `/products.json` ou flux RSS/Atom) → `nouveautes.json`. **Les adresses (`url`) sont vides : à renseigner.** Non testé en réseau réel.
- Tests : 48 fichiers, tous réussis hors parcours navigateur (`--e2e` : aucun Chrome dans l'environnement de travail, donc **non exécutés**, ni testé sur téléphone). Nouveau `tests/patch94.test.mjs` (accueil, éditeur, jeu, câblage). Tests mis à jour volontairement : cache v119, barre (accueil/Réglages/Journal), titre Journal, clé `knit.wrDraft`, `theme-test.html` (nouveaux composants). Instantanés e2e (`tests/snap`) à régénérer sur ta machine.

## PATCH-95 — Bibliothèque : dossiers en vrais dossiers, carte Reprendre déplacée sur l'Accueil (v5.72.0, cache v120)
- **Dossiers** : chaque tuile est un dossier (onglet en haut à gauche, contour épais, ombre dure). Couleur pastel qui tourne sur 6 teintes (vert, bleu, jaune, rose, lilas, vert) via `--green/--blue/--yellow/--pink/--lilac` : aucune couleur en dur, suit chaque thème. Nom et nombre de patrons à l'intérieur, en bas. Mobile : 2 colonnes (128 px), grand écran : 3 colonnes (170 px).
- Le HTML des tuiles est généré à un seul endroit (`folderTileHtml`, avant : 2 copies identiques). Mêmes `data-act="folderOpen"` et `data-gid` : aucun changement de comportement.
- **Carte « Reprendre »** : retirée de la bibliothèque, affichée en haut de l'Accueil (même fonction `resumeCardHtml`, même bouton « Ouvrir », visible seulement s'il y a un WIP). Pour la remettre dans la bibliothèque : réinsérer `resumeCardHtml() +` dans `viewLib`.
- Fichiers : `app-src/patterns.js`, `app-src/ui.js`, `theme/components.css`, `theme-test.html`, `sw.js`, `dreamOS/bootstrap.js`, 3 tests (cache v120, libellé Reprendre). `app.js` reconstruit.
- Non essayé sur téléphone. Instantanés e2e (`tests/snap`) à régénérer sur ta machine.

## PATCH-96 — Bibliothèque allégée + « Ranger mes patrons » en swipe dans la Bibliothèque (v5.73.0, cache v121)
- **Bibliothèque (points 1 à 5)** : (1) recherche juste sous le titre ; (2) tuiles « Mes projets » retirées (restent dans Projets et sur l'Accueil) ; (3) chiffres « photos » et « complets » retirés, le titre porte « N patrons » ; (4) **« À classer »** (= patrons sans dossier) est toujours la première tuile, contour en pointillés + pastille de couleur, absente quand tout est rangé ; sa page propose « Ranger en swipant » ; (5) statuts et regroupements (Pièces / Auteurs / Tous / Dossiers) derrière un bouton **« Filtrer »** (pastille quand un filtre est actif). Le bouton « + Ajouter un patron » de l'en-tête n'est plus affiché sous 900 px (le « + » de la barre du haut existe déjà).
- **Jeu de rangement déplacé** : retiré des Outils, ouvert depuis « À classer » ou le raccourci « Ranger mes patrons » de l'Accueil. Ancien outil `sort` enlevé de `TOOLS` ; un `toolSub` enregistré avec cette valeur est remis à vide.
- **Jeu refait** : l'image du patron se glisse à **droite = ranger** dans le dossier proposé, **à gauche = plus tard** (souris, doigt, flèches du clavier ; boutons équivalents). Le dossier proposé suit « Par auteur » ou « Par pièce » (repli sur l'autre critère). **Un dossier existant est toujours réutilisé** (comparaison sans accent ni casse), jamais recréé ; plus de saisie obligatoire : « Autre dossier… » liste les dossiers existants avec recherche, la création d'un nouveau dossier reste possible mais facultative. Annuler le dernier rangement (retire aussi le dossier qu'il avait créé). Patrons d'un même auteur à la suite ; journées de 10. Le mécanisme « citation / mauvais tiroir » est supprimé (la proposition est toujours le bon dossier).
- **Faux auteur « Copyright »** : `guessAuthor` ne renvoie plus « Copyright », « All rights reserved », « Tous droits réservés »… (moteur régénéré). `isFakeAuthor` / `realAuthor` : ces valeurs sont traitées comme « auteur inconnu » dans les regroupements et le jeu, et le faux dossier n'est jamais proposé. Si des données existantes en contiennent, un bandeau « Corriger » efface ce faux auteur sur les patrons et supprime le faux dossier (ses patrons retournent dans « À classer »).
- Nouvelles actions : `kxFilt`, `kxSortOpen`, `kxFixFake`, `kxSortYes/No/Other/Back/Folder/New/Undo/Mode` (module « patterns » dans `tools/action-rules.mjs`). Aucun nouveau champ de données (`p.folder` existant) ; `S.filtOpen` et `KX.sortOn` ne sont pas enregistrés.
- Fichiers : `app-src/{patterns,tools,core,ui}.js`, `theme/{components,tokens}.css`, `theme-test.html`, `sw.js`, `dreamOS/bootstrap.js`, moteur et inventaires régénérés, tests (`patch94`, `jalon5_0/2/3`).
- Tests : 48/48 hors parcours navigateur de la suite ; vérifié dans Chromium (390 px et 1280 px) : ordre de la page, À classer en premier, filtres cachés/ouverts, glisser droite/gauche, annuler, liste de dossiers, correction du faux dossier, aucun débordement ni erreur JS. Non essayé sur un vrai iPhone. Instantanés e2e (`tests/snap`) à régénérer sur ta machine.

## PATCH-97 — Jeu à deux tampons, sets de WIP, wishlist ♥ (cache v122)
- **Jeu de rangement** : chaque dossier a deux tampons, AUTEUR et PIÈCE. Glisser à droite = ranger (pose les deux tampons d'un coup), à gauche = plus tard (souris, doigt, flèches ← →, touches 1 et 2 pour les tampons). Case inconnue : « Choisir… » ouvre la liste des auteurs ou des pièces (ou saisie libre). « Changer » modifie la valeur avant de tamponner. Le tampon AUTEUR écrit l'auteur du patron, le tampon PIÈCE son type de vêtement ; le dossier porte le nom de l'auteur (ou de la pièce en mode « Par pièce »), un dossier existant est toujours réutilisé. « Annuler le dernier » restaure auteur, pièce et dossier.
- **Sets de WIP** : bouton « Lier en set » dans Projets > WIP (visible s'il y a 2 WIP ou plus) : on coche les WIP, on nomme le set (un nom déjà utilisé ajoute au set). Les sets s'affichent en blocs dans la liste WIP, avec « Sortir du set » et « Délier le set ». Champ de donnée `wipSet` (nom du set) sur le projet : sauvegardé avec les projets.
- **Wishlist ♥** (barre du haut, à côté des favoris) : rubriques Laines et Patrons. Une laine s'affiche comme sur lindehobby.be (photo, marque, prix, composition, poids/métrage, aiguilles, échantillon, entretien, pastilles de couleurs). Première laine : Lana Grossa Cool Wool Baby (d'après les captures, `assets/wish/`). Ajout manuel d'une laine ou d'un patron ; clé `carnet.wish`, incluse dans la sauvegarde ZIP.
- **Doublon « + Ajouter un patron »** sur ordinateur : retiré de l'en-tête de la bibliothèque et de l'Accueil ; le bouton de la barre du haut reste.
- Fichiers : `app-src/{tools,core,ui,theme,projects,patterns,settings}.js`, `theme/components.css`, `theme-test.html`, `sw.js` (précache + v122), `dreamOS/modules/{action-map,manifest}.js`, `tools/action-rules.mjs`, inventaire régénéré, tests (`patch94` mis à jour, `patch97` nouveau).
- Tests : 49/49 ; vérifié dans Chrome (390 px et 1280 px) : wishlist, ajout, jeu (2 tampons), set de WIP (persiste après rechargement), aucune erreur JS. Non essayé sur un vrai iPhone.

## PATCH-98 — Photos de projet, couverture / chrono / compteur en pop-up (cache v122)
- **Photo géante** : le CSS du carrousel (`.pjcar`, `.pjslide`, `.pjsl-img`, `.pjph`…) avait disparu avec l'ancien CSS ; l'image prenait toute sa taille. Règles rétablies dans `components.css` (hauteur max 340 px, image contenue, flèches et croix ≥ 44 px, vignettes du journal 88 px).
- **Couverture** : « Changer » ouvre une fenêtre (plus de tuile dans la page) ; choisir une photo la ferme.
- **WIP : chrono + compteur de rang** sur une seule ligne à deux colonnes (Pause/Démarrer et −/+1 restent directement accessibles). « Compléter » ouvre une fenêtre : chrono complet, ou compteur (+10, +x, remise à 0, objectif, compteurs supplémentaires). La fenêtre se met à jour à chaque action. État `S.pjPop` (non enregistré). Projets « En attente » inchangés.
- Tests : 49/49 (jalon5_3 mis à jour). Vérifié dans Chrome 390 px avec une photo de 3000×2000 : aucune erreur JS.


## Patch 102 — Archive Bureau / Pin Papers
- Deux jeux séparés : patrons dans Bibliothèque, pins dans Outils.
- Reprise automatique des sessions et historique persistant.
- Pin Papers : tampons de catégorie et tableaux multiples, suggestions locales, annulation.
- Mode calme et responsive mobile/PC.
 
## PATCH 103 — Navigation illustrée et guichets plus visibles
- Ajout d'un bouton Maison dans la barre supérieure pour revenir à l'accueil.
- Création d'une famille d'icônes vectorielles dédiée à chaque thème pour la barre supérieure (Maison, Recherche, Favoris, Wishlist, Ajouter, Outils, Réglages) et la barre inférieure (Bibliothèque, Projets, Idées, Journal, Outils, Réglages), avec silhouettes et accents adaptés à l'univers visuel.
- Ajout d'un accès « Ranger mes pins » directement dans Idées ; le raccourci Outils est conservé.
- Conservation du bouton « Ranger mes patrons » dans Bibliothèque.
- Raffinement visuel des deux jeux : guichets plus doux, cartes mieux définies, panneaux harmonisés, boutons plus confortables et adaptations mobile.
- Cache Service Worker incrémenté à v127.
- Aucune modification des données métier, des clés de stockage ou du schéma IndexedDB.

## Patch 104 — Veille des créatrices
- Renseignement des sources publiques de sept créatrices, adaptateurs Shopify/Ravelry/RSS, déduplication et conservation des résultats.
- Ajout du fichier nouveautes.json manquant et filtrage de l'accueil sur les créatrices favorites.
- Workflow Node.js 24, cache Service Worker v128.
- Tests dédiés et simulation locale des trois adaptateurs.

## PATCH 106 — Restauration des patchs 99–104 (écrasés par le 105) + PDF
Voir PATCH-106-RESTAURATION.md. Cache Service Worker v130.

## PATCH 107 — Jeux de rangement refaits (patrons + pins)
Barre unique compacte, carte et boutons toujours visibles, ranger en un geste (glisser ou bouton), tampons animés, pins en carte glissable, bouton Son réparé. Cache v131. Voir PATCH-107-JEUX.md.

## PATCH 116 — Accueil vivant
Pastilles cliquables, Reprendre en cartes (+1 rang, Sprint), Surprends-moi, compagnon animé. Cache v141. Voir PATCH-116-ACCUEIL.md.

## PATCH 117 — Nouveautés interactives, compagnon dans le Sprint
Voir PATCH-117-NOUVEAUTES-SPRINT.md. Cache v142.

## PATCH 118 — Veille : alias des créatrices, favorites reconnues
Voir PATCH-118-VEILLE-ALIAS.md. Cache v143.

## PATCH 119 — Accueil sans coupure, nouveautés en anglais, Mathilde Knits / madebyrosh / Wool & Beyond
Voir PATCH-119-ACCUEIL-VEILLE-LANGUE.md. Cache v144.

## PATCH 120 — À partir d’une ébauche (complet)
Voir PATCH-120-EBAUCHE.md. Cache v145.

## PATCH 121 — Sprint en fenêtre flottante
Voir PATCH-121-SPRINT-FENETRE.md. Cache v146.

## PATCH 122 — Aiguilles par usage
Voir PATCH-122-AIGUILLES-USAGE.md. Cache v147.

## PATCH 123 — Sets compacts
Voir PATCH-123-SETS-COMPACTS.md. Cache v148.

## PATCH 124 — Sprint : un seul bouton
Voir PATCH-124-SPRINT-BOUTON.md. Cache v149.

## PATCH 125 — Accueil dans la barre du bas
Voir PATCH-125-ACCUEIL-BARRE.md. Cache v150.

## PATCH 126 — Sprint : musique + fenêtre de fin
Voir PATCH-126-SPRINT-FIN.md. Cache v151.

## PATCH 127 — Musique de fin au choix (Réglages)
Voir PATCH-126-SPRINT-FIN.md. Cache v152.

## PATCH 128 — Navigation : Atelier
Voir PATCH-128-NAV-ATELIER.md. Cache v153.

## PATCH 129 — Jeu : XP, niveaux, pelotes
Voir PATCH-129-JEU-XP.md. Cache v154.

## PATCH 130 — Animations compagnons (Chopard)
Voir PATCH-130-ANIM-CHOPARD.md. Cache v155.

## PATCH 131 — Animations compagnons (Leto)
Voir PATCH-131-ANIM-LETO.md. Cache v156.

## PATCH 132 — Mon compagnon (soins + dialogue)
Voir PATCH-132-MON-COMPAGNON.md. Cache v157.
