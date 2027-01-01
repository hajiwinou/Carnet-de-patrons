# Carte de knittingOS (patch 385)

À chaque patch : `APP_VERSION` (app.js), `CACHE` (sw.js), une ligne ci-dessous, puis `python3 tools/carte.py`.

## Fichiers

| Fichier | Rôle |
|---|---|
| app.js | cœur de l'appli (repères plus bas) |
| index.html, styles.css, styles-late.css, theme/ | page et apparence |
| sw.js | hors-ligne ; augmenter CACHE à chaque patch |
| app-late.js | appui visible sur les boutons du haut |
| err.js | journal des erreurs |
| models.js | liste des modèles Gemini |
| laines.py, .github/workflows/laines*.yml | robot des laines (lit les boutiques, écrit laines.json) |
| dreamOS/ | modules (stockage, sauvegarde, projets, patrons…) |
| tool-video.js | montage vidéo, galerie (base kos_montage) |
| tool-photos.js | photos Instagram |
| tool-rayures.js | rayures |
| tool-ebauche.js | patron depuis une ébauche |
| tool-dessin.js | dessiner une inspo |
| tool-rangs.js | rangs raccourcis guidés |
| tool-mesures.js | mes mesures |
| tool-communaute.js, commu-config.js, supabase.sql | onglet Communauté |
| chart-photo.js | photo vers grille |
| tableur.js | tableur vers formulaire |
| gauge.js | adapter à ma gauge |
| doublons.js | détection des doublons |
| sewing.js | sewingOS (couture) |
| bujo-plus.js | pages du journal |
| histoire.js | mode histoire |
| tools/ | scripts (veille, carte.py) |

## Où trouver quoi (derniers patchs)

- 385 : calendrier (couleurs, texte, modifier, recherche) = CAL_COL, calFound, journalDayHtml.
- 384 : lecteur YouTube sous les liens des notes et du calendrier = ytPlayer (app.js).
- 383 : calendrier du carnet avec ajouts par jour (knitos.bujo.days) = journalDayHtml, kxBjDayAdd.
- 382 : liens cliquables dans le Journal de progression = linkify (app.js).
- 381 : « Ma page » = posts + options (view, options, pick dans tool-page.js) ; photos réparées.
- 380 : Journal rangé en 3 cases (viewDocs), carnet en grille + calendrier (journalBujoHome).
- 379 : « Ma page » façon Neopets et Journal > Découvrir (list_pages) = tool-page.js, supabase-pages.sql.
- 378 : Journal à 4 grosses cases = viewDocs (app.js) ; « Ma page » en 3 étapes = view (tool-page.js).
- 377 : « Ma page » affiche le bujo et le blog = collect, widget, SRC (tool-page.js).
- 376 : « Ma page » sans Supabase (ONLINE = false) : plein écran et export .html = tool-page.js.
- 375 : « Ma page » libre façon Skyblog (styles, couleurs, fond, blocs) = tool-page.js.
- 374 : Journal > « Ma page » (page publique Y2K) = tool-page.js, page.html, supabase-pages.sql ; journalPageHtml (app.js).
- 373 : robot Sandnes / Malabrigo / Isager / Holst = laines.py (malabrigo, sandnes, isager, holst, site_liste) ; liens acceptés = botRun (app.js).
- 372 : motifs avant / après / redémarrer = repKcUse, repKcAdd, REP.kcs (repKcSel, repKcQ) ; pop-up ⋯ = repPopHtml, repMoreHtml, dialog.rep__plus (app.js, theme/components.css).
- 371 : bouton ⋯ dans l’en-tête plein écran = .rep__hmore.
- 370 : « Mes motifs » = repKcMenu, repKcLib (clé carnet.kcLib), import [data-kcfile].
- 369 : icônes sprint et PDF sous la répétition = repKcIcons.
- 368 : vues texte / motif / les deux = repKcSeg, repKcMode.
- 367 : rond rang x/y et endroit/envers = repKcRing.
- 366 : motif dessiné = repKcChart, repKcZoom.
- 365 : sprint relié aux mailles = repKcSpr, repKcMark.
- 360 à 364 : compteur maille par maille (.json) = repKcHtml, repKcTip ; une couleur par geste = repKcKind.
- 361 : devoirs sous la taille tricotée (fiche projet).
- 357 à 359 : Communauté en haut à la place du cœur ; wishlist retirée (données gardées), accès par Favoris.
- 355, 356 : compteur et chrono dans les tuiles de la fiche WIP ; devoirs compacts sur l’accueil.
- 354 : onglet Commu = viewCommu (app.js), tool-communaute.js, supabase.sql ; .cm- (theme/components.css).
- 353 : « ⏱ Sprint » toujours sous « Rang fait » (repSprBtn) ; plus de devoirs au compteur.
- 352 : « Déplacer des rangs » = repMvLinks, dans le ✎ d’un titre (repRpHtml) ; plus de finitions au compteur.
- 351 : finitions et devoirs dans le compteur = repLinkHtml ; « Déplacer des rangs » = flex:none (repMvBar).
- 350 : carte devoirs = hwHtml, anneau = hwRingHtml, hwRepHtml (compteur) ; .hw__ring ; ordre par .dos-pjstack > .hw.
- 349 : compteur à moitié blanc sur iPhone = fin de theme/components.css (.rep__bartop non collant, calques).
- 348 : zip = zpKeep, zpLoad, zpChange (kos_zip : base, prev) ; bandeaux = storageBanner, backupBanner, lastSaved ; IDB.put réessaie, #storageFailure.
- 347 : page En attente = pjWaitHtml, pwBox (app.js) ; .pw (theme/components.css).
- 346 : devoirs sur l’accueil = hwHomeHtml (app.js).
- 345 : devoirs d’un WIP = hwHtml, hwState, hwClick (app.js), pr.hw ; .hw (theme/components.css).
- 344 : dossiers : tuile foldNew et crayon foldEdit (foldersSectionHtml).
- 343 : Laine = onglets .lz-tiles, marques en vignettes (lsBrandTiles).
- 342 : défilement du Défi (#dlg .box est en flex : enfants flex 0 0 auto).
- 341 : en-tête pins = .pintools (kxPinForm, kxPinOpts) ; zip : plusieurs patchs.
- 340 : panneau zip visuel (ZP, zpShow, classes .zp).
- 339 : rangs prévus au sprint (sprPlanHtml, E.plan do/extra dans sprRepCommit) ; CSS rep__c--done et data-sized (components.css).
- 338 : nouveau titre en fin de sprint (dest new, E.title) ; compteur : repMvBar, repMvApply (déplacer des rangs entre titres).
- 337 : mise à jour du zip simplifiée (base gardée dans IndexedDB kos_zip, zpStore ; #zpFile).
- 336 : montage YouTube = formats yt, short (FMT) et miniature (galAct « thumb ») dans tool-video.js.
- 335 : Défi tricot réparé (les data-act de kxAct doivent commencer par « kx ») ; Réglages > Appliquer un patch = zipPatchPanel, zipPatchRun (app.js).
- 334 : apparence du montage = bloc « Patch 334 » de tool-video.js.
- 333 : jeu de rangement : PDF (.kos-pdf), paniers = basketsHtml, dossier toujours par auteur.
- 332 : finitions = FIN_ACC, pjTodo, finChips, pjFinishHtml, .kos-todo ; défi à onglets avec photos (app.js, theme/components.css).
- 331 : roue du Défi tricot = wheelHtml, wheelSpin (app.js) ; .kos-wheel (theme/components.css).
- 330 : fenêtre qui ne défilait pas = .dos-pjpop (theme/components.css).
- 329 : collections partout = collFiche, addBarHtml, addPick, paniers du jeu = basketsHtml (app.js) ; .kos-add, .kos-basket (theme/components.css).
- 328 : montage : bruitages = SFX, wav, addSound, rangés dans voices (tool-video.js).
- 327 : filigrane du montage = watermark, clé carnet.filigrane (tool-video.js).
- 326 : montage « Mon premier reel » = PLANS, firstReel (tool-video.js).
- 325 : montage : zones Instagram, polices/styles, calage musique (beatStart), reel express (express) = tool-video.js.
- 324 : Knitting for Olive = KFO_FILS, ajouter_kfo (laines.py) ; lien accepté par botRun.
- 322 : épingles par date / tableau en grille de 3 = pinGroupsHtml, pinViewBar, S.ui.pinv (app.js) ; .pingroup, .pinrow (theme/components.css).
- 321 : moteur des hauts (pull, cardigan, robe ; à plat, raglan, empiècement) = tool-ebauche.js ; test : node tools/test-ebauche.js.
- 320 : sans manches, camisole, col carré = sleeveless() dans tool-ebauche.js.
- 319 : pull en raglan de haut en bas (raglan) et épaules en pente = tool-ebauche.js.
- 318 : numéro affiché = APP_VERSION (app.js), à augmenter à chaque patch.
- 317 : voix off, calques déplaçables, fondu enchaîné, couverture, modèles (tool-video.js ; AtelierBridge.projects dans app.js).
- 316 : galerie « Mes vidéos » (tool-video.js) et envoi vers Instagram (Photos.addVideo, p.vid, tool-photos.js).
- 315 : options du montage (onglets, vitesse, filtres, fondu, brouillon kos_montage) = tool-video.js.
- 314 : montage vidéo = tool-video.js (viewToolVideo dans app.js).
- 309 : en-tête du compteur = repPartHtml, menu ⋯ = repMenuHtml (app.js).
- 308 : photo vers grille = chart-photo.js ; rangs prévus = REP.plan (app.js).
- 306 : copies du compteur = repBackLoad ; rangs cachés = repUncut (app.js).
- 304 : taille du panneau = repSize, repResize (.rep__grip) ; formulaire aug./dim. = repShapeHtml (.rep__stp, data-shviz).
- 303 : partie « Montage » automatique = repNew, REP.mt.
- 302 : jersey uni en couleur = repOffBox, REP.offc ; effacer les rayures = qrzdel, repRzDrop.
- 299 : manche jumelle = repSlvBox, repTwin, repSlvAlert, REP.slv.
- 298 : alerte changement de fil = repYarnAlert (app.js).
- 297 : repPick / repSel (colorier plusieurs rangs), REP.off = rayures arrêtées.
- 296 : fiche d’un rang = pop-up à onglets repQuick / repTab (.rep__tabs).
- 294 : panneau des rangs = bande à toucher repEdBox (.rzl), actions qsel/qcs/qat.
- 293 : Rayures plein écran = R.openOverlay / closeOv, carrousel .rz-car (tool-rayures.js).
- 292 : calculette déplaçable partout (vcToggle) ; panneau des rangs = repEdBox, repQuick, fin de theme/components.css.
- 290 : couleur d’un rang = REP.tint, repTintBox ; calculette du PDF = vcToggle (app.js).
- 288 : loupe du lecteur PDF = VF, vfSearch, vfPaint (app.js), #vfind (index.html).
- 286 : rayures du compteur = repRzGrow, repRzColors, repRzTab (app.js) ; R.options, R.addOption (tool-rayures.js).
- Plein écran du Sprint : JS vers « sprPopSync » ; style dans theme/components.css (.sprfull__*).

<!-- auto -->
## Repères de app.js (ligne : sujet)
Lire seulement la zone utile.

5: Jalon 8.2 : le thème Bliss est le seul rendu (le repli ?blis
12: Convertit des fragments d'ancien HTML (classes seulement) ve
22: Bibliothèques lourdes chargées seulement au premier usage
44: Polices standard + CMaps : sans eux, le texte de nombreux PD
53: Catalogue des Polices & Thèmes
72: Catalogue des fournisseurs IA
128: Stockage IndexedDB pour PDF, Photos, Vidéos & Fond d'écran
251: Les médias stockés en IndexedDB ne sont lus qu'à l'approche
289: Schéma des données Patrons
451: Persistance localStorage
468: Patch 277 : la wishlist et le Centre de laine vivent dans In
635: Réglages (Jalon 4.9a) : module engagé → il écrit lui-même le
643: Valeurs des réglages (Jalon 4.9b) : module engagé → commande
676: dreamOS 4.1 : quand le module Documentation est engagé, il e
689: dreamOS 4.2 : mêmes règles pour les médias d'articles (docm_
694: dreamOS 4.3 : Library devient l'autorité d'écriture des idée
719: dreamOS 4.5 : Downloads devient l'autorité d'écriture de la
722: dreamOS 4.4 : Tools devient l'autorité d'écriture des grille
738: OmniRoute : configuré dès qu'une adresse est saisie (la clé
753: ChatGPT : clés essayées une par une. Gemini plein ou en pann
791: Application dynamique du Thème, Couleurs, Police & Fond d'éc
908: Fond d'écran personnalisé (bloc historique déplacé tel quel,
932: Verrou de l'application (PBKDF2 + sel)
948: Anciens formats (SHA-256 simple, hash de secours) : lus une
1081: dreamOS: bibliothèque d'icônes pixel-art intégrée (aucun fic
1136: Persistance
1251: Fenêtres intégrées (remplacent prompt / confirm du navigateu
1288: Patch 208 : questionnaire de projet (rayures, dentelle, câbl
1318: Suppressions annulables
1386: Traitement du texte & Chunks
1415: dreamOS 3.8 : le moteur pur de Patterns (nettoyage de texte,
1419: dreamOS 4.7a : liste des patrons et des dossiers = magasin d
1448: dreamOS 4.7b : médias de patrons (pdf_ / th_ / img_) = passe
1454: Plusieurs PDF : p.source.docs = [{ id, name }] en plus du pa
1473: dreamOS 4.7c : modifications directes d'un patron = commande
1598: PDF & Images
1679: Moteur Multi-IA
1689: Limite Gemini : délai conseillé (limite par minute) et limit
1906: Heuristiques & Contrôles
1940: Projets
1944: dreamOS 4.6a : Projects devient l'autorité d'écriture de la
1966: dreamOS 4.6b : même règle pour les médias de projets (pjc_ /
1972: dreamOS 4.6c : modifications du journal, des photos et de la
1990: Notes vocales du journal (patch 85) : on MAINTIENT le bouton
2052: J-04 : médias d'une entrée en cours de modification. Les ret
2077: Enregistre la note prête (s'il y en a une) et la rattache à
2124: dreamOS 3.9 : le moteur pur de Projects (étape, fils et pelo
2158: Couverture : 1) la première page du PDF si on l'a choisie, 2
2195: Au passage « En attente » → WIP : les pelotes prévues devien
2231: Ordre manuel (Classer) : pr.order (nombre) ; sans ordre -> a
2292: Patch 182 : plusieurs modes d'affichage des projets (liste,
2340: v32 : journal daté, fils multiples, statistiques configurabl
2409: v33 : WIP island
2422: WIP island masqué pour l'instant : tous les WIP restent dans
2445: Appelée juste avant qu'une modification fasse sortir un WIP
2506: Chronomètre
2522: Patch 187 : un chrono par partie. pr.timer = chrono affiché
2562: Dernier signe d'activité depuis le démarrage du chrono : der
2600: appui en dehors de la barre : le menu se ferme
2619: Aiguilles
2659: Projets terminés : infos figées + notes en étoiles
2697: Couleurs de fil : on choisit au lieu d'écrire
2751: Inspiration d'un projet (tableau façon Pinterest)
2861: Choix du patron : liste déroulante avec une case de recherch
2894: Matériel & finitions (champs optionnels : pr.extras {zip,btn
2903: Ce qui empêche de dire « vraiment fini » : tout sauf le bloc
2937: WIP : bloc repliable (fermé par défaut) = zip, boutons, fils
2950: Gauge (champ optionnel pr.gauge {pat:{st,r}, me:{st,r}}) ; p
2979: Sections repliables : S.pjFold[id] (true = ouverte). open =
2987: Patch 142 : sélecteur de taille à onglets (Patron / Lettres
3012: Aiguilles multiples (patch 113) : pr.needleList = [{size, ty
3028: Compteurs supplémentaires (champ optionnel pr.counters : [{i
3038: Patch 355 : en WIP, les tuiles « rangs » et « tricoté » port
3066: Fenêtres du projet (couverture, chrono, compteurs) : S.pjPop
3083: Tableur → formulaire (tableur.js, chargé à la demande)
3096: Exporter un lot de patrons pour les envoyer à Claude (zip :
3196: Patch 347 : page « En attente » : la fiche, « Démarrer », pu
3265: Patch 195 — relations de la fiche patron : projets liés + au
3325: Auteurs connus
3355: Doublons
3428: « Copyright », « All rights reserved »… ne sont pas des aute
3514: Extraction IA
3814: Import PDF, Miniatures et Visionneuse
3989: dreamOS 3.10 : les calculs purs du lecteur PDF (page courant
3992: Données du lecteur (Jalon 4.8) : module engagé → écriture et
4081: Rotation des pages (⟲ ⟳) : mémorisée par patron, s'ajoute à
4177: Objectif de rangs (compteur précis)
4192: Patch 345 : devoirs d'un WIP. pr.hw = { n, u:'r'|'m', off:[j
4236: Patch 350 : anneau des devoirs, sur la page du projet et dan
4241: Patch 346 : devoirs sur l'accueil (à faire d'abord, puis rep
4337: Compteur de rangs sur le PDF
4358: l'ancien bouton « Recentrer le compteur » de l'en-tête a été
4602: Zoom (pincement / Ctrl+molette / boutons sur PC)
4647: Page figée sur iPhone : pas de zoom de la page par pincement
4650: Écran allumé pendant la lecture
4661: Repère du rang, surlignage, mode sombre
4682: Patch 290 : calculette flottante, le PDF reste visible et ut
4703: Patch 288 : loupe, chercher un mot dans le PDF
4879: Export & Sauvegarde
5284: Outils Tricot : 1) Calculateur de Rangs Raccourcis & 2) Conv
5347: Patch 145 : assistant « normes » des rangs raccourcis
5351: lv : [libellé, cm conseillés, repère mini, repère maxi]
5497: Outil : patron sur mesure depuis une photo
5528: Outil : grilles de points
5600: Patch 230 : éditeur simplifié (gomme, glisser pour peindre,
5676: Outil : vidéo Instagram -> MP4 (via un service compatible Co
5682: dreamOS 3.7 : la logique réseau de l'outil (client Cobalt) e
5814: Notes de WIP depuis les outils
5874: Outil : calculatrice
6025: Boutons − / + autour des champs numériques (maquette, règles
6102: Outil « Photos Instagram » (tool-photos.js), chargé à la pre
6121: Patch 354 : onglet Communauté (tool-communaute.js), chargé à
6145: Patch 146 : outils en feuille, raccourcis du projet, notes d
6155: Page entière : outils de création (ébauche, photo, grilles,
6177: Échantillon du projet → outils
6184: Remplit l'outil avec la gauge du projet (la mienne d'abord,
6212: Feuille d'outil
6285: Hub « Outils » : grandes cartes par intention, favoris éping
6320: Onglet Documentation (Blog Multimédia)
6324: Patch 189 : journal façon bullet journal, cartes de tarot, c
6340: Patch 190 : pages bujo du Journal (Level 10 Life, habitudes,
6356: Restauration : on ajoute ce qui manque, sans écraser ce qui
6387: Level 10 en bocaux : le bocal se remplit d'étoiles (10 tranc
6394: Habitudes en barres (style « besoins ») : jours faits / jour
6402: Patch 191 : mood tracker, un style au choix par mois. Nouvea
6442: Patch 192 : éprouvettes, microbes, clavier, ciel étoilé, pla
6466: Patch 195 : jus d'orange, néon diner, boulangerie.
6478: Patch 196 : Sims, sushi, Mario, potions.
6630: Ce qui s'est passé un jour : articles du blog + entrées du j
6689: Onglet Idées (Tableau Pinterest + Bloc-note rapide)
6736: dreamOS 3.6 : recherche, filtres d'épingles et de documentat
6833: Plein écran : glisser pour changer de photo, pincer pour zoo
6960: Patch 322 : épingles classées par date ou par tableau, en gr
7006: Patch 341 : en-tête des pins en une seule rangée d’icônes.
7051: Onglet Réglages (Apparence, Police, Fond d'écran, Sécurité,
7074: Patch 335/337 : le zip complet est gardé sur le téléphone, o
7100: Patch 348 : 'base' = zip actuel, 'prev' = les 3 versions d'a
7116: remplace le zip actuel et range l'ancien dans l'historique
7167: dossier qui contient index.html / app.js / sw.js ; à défaut,
7335: Composants existants (Patrons, Fiche, Ajout)
7354: Aperçu Bliss : fenêtre des maquettes PC (barre de titre colo
7399: Jalon 5.5a : lecteur PDF en aperçu Bliss. Même éléments (mêm
7654: Patch 348 : la sauvegarde du PC / Dropbox compte, et « Plus
7681: « À classer » = les patrons sans dossier. Toujours la premiè
7695: Patch 344 : créer / renommer / supprimer un dossier depuis l
7713: Accueil de la bibliothèque : récents + 4 gros boutons ; coll
7719: Patch 329 : créer / remplir une collection depuis partout, a
7911: Rangement des patrons en swipant (patch 96) : le jeu « Paper
7915: Valeurs affichées sur le dossier : celles du patron, ou cell
7918: Les patrons d'un même auteur (ou d'une même pièce) se suiven
7931: Deux tampons par dossier : AUTEUR et PIÈCE. Le tampon AUTEUR
7942: Le dossier est rangé dès que chaque case renseignée est tamp
7953: Droite = ranger : pose les deux tampons d'un coup (les cases
8008: Rangement IA avec Gemini (patch 170)
8027: IA au choix pour le rangement et le centre de laine
8075: Un appel IA avec petites attentes automatiques (limite par m
8138: Étape 2 : trouver l'auteur et la pièce (fiche, sinon heurist
8418: Sauvegarde automatique Dropbox (patch 174)
8609: Pin Papers : rangement des épingles
8708: Barre du jeu (patch 107) : une seule ligne compacte (retour,
8717: Envol de la carte quand on appuie sur un bouton (comme au gl
8790: Glisser l'image : droite = ranger, gauche = plus tard (souri
8838: Patron Match (patch 169) : jeu « Tinder » de la Bibliothèque
8850: Fil en stock : pour l'instant un simple repère à toucher sur
8863: Patrons proposés selon les réglages ; « ignore » = ensemble
8960: Duels : insertion dichotomique. Deux étages (super likes, pu
9001: Projets « En attente » depuis le classement
9004: Actions
9090: Envol de la carte (boutons et clavier) : même mouvement que
9108: Vues
9142: Couverture + photos du résultat tricoté (5 au plus) : on les
9273: Petite carte dans la Bibliothèque : le prochain patron du de
9282: Make 9 (patch 215) : grilles 3×3 personnalisables
9306: Suggestions Patron Match : le dernier classement, sans les t
9373: Patch 282 : Favori, En attente et Make 9 depuis la fiche pat
9413: Bandeau « Mes Make 9 » en tête des projets en attente + filt
9420: Bouton « 🎯 » du Patron Match : ajoute / retire un patron du
9492: Glisser la carte (↑ → ← ↓) et glisser entre deux patrons en
9566: Wishlist (patch 97) : cœur à côté des favoris, deux rubrique
9626: Centre de laine + patrons combinés (patch 178)
9658: Centre de laine + mode développeur (patch 232)
9678: src : chemin du site, ou clé « yarn_… » d'une photo stockée
9693: Miniature = gros plan du centre de la grande photo.
9742: Accueil laine, stock et menu (patch 248)
9750: Déduit du stock les pelotes comptées depuis la dernière fois
9773: Code-barres : lu sur l'appareil ; l'étiquette inconnue est l
9806: Remplir la fiche projet avec les infos d'une laine du centre
9820: Recopie dans la fiche ce qui a été rangé sur le patron lié ;
9876: Patch 343 : marques en vignettes (photo de la marque, sinon
9963: Centre de laine : aide Gemini + export (patch 245)
9969: Ajoute sans rien écraser : complète les vides et les nouvell
9993: Capture d'écran : Gemini repère les laines et les couleurs,
10103: Patch 273 : répare la marque « ' + esc(brand) + ' » créée pa
10118: Patch 273 : lance le robot GitHub depuis l’appli (le navigat
10166: Au premier affichage : reprend le laines.json publié avec le
10312: Patch 187 : Défi tricot (finir un WIP endormi, ou mesurer sa
10322: Patch 331 : roue du défi, une autre façon de choisir le WIP
10397: Sets de WIP (patch 97) : un set = un nom + des WIP (champ «
10404: Patch 107 : en mode « Lier en set », on touche directement l
10694: Patch 185 : éditeur de patron v2 (stylet, pages, polices, co
10845: Stylet : saisie
10911: Export : page en image (modèle + texte + dessin)
11117: Événements
11124: knittingOS (patch 94) : accueil, menu « + », veille des nouv
11188: Patch 116 : accueil vivant (pastilles cliquables, Reprendre,
11196: Patch 203 : un seul compagnon gratuit (celui de départ, modi
11300: Patch 117 : Nouveautés interactives + compagnon dans le Spri
11312: Une boutique publie souvent un produit par langue (« Isa Ves
11385: Patch 143 : accueil allégé — « Reprendre » juste sous l'en-t
11470: Patch 108 : Sprint tricot (WIP). Durée choisie → compte à re
11473: Patch 130 : animations des compagnons. Images numérotées ass
11505: Patch 129 : jeu — XP, niveaux, pelotes 🧶. Gagnés en tricotan
11535: Patch 132 : Mon compagnon — console tamagotchi (soins, humeu
11695: Patch 150 : mode histoire (histoire.js), chargé à la premièr
11727: Patch 198 : l'histoire s'ouvre aussi dans le plein écran du
11768: Patch 127 : musique de fin au choix (Réglages) : dreams | ch
11778: Patch 239 : ne plus couper la musique des autres applis (Spo
11782: Patch 203 : Réglages > Mon compagnon (départ gratuit, compag
11839: Patch 204 : sprints « ouverts » (par rangs / jusqu'au procha
11854: Patch 196 : chaque appui affiche aussi le temps mis pour ce(
11877: Patch 204 : Sprint branché sur le compteur de rangs
11906: Patch 220 : rangs restants jusqu'à X cm, d'après la mesure d
11994: Le compteur du sprint (si l'affichage en est resté sur un au
12003: Objectif de rangs atteint, rang spécial (alerte + pause auto
12044: Choix de la durée, dans la fenêtre flottante
12067: Patch 195 : récap de fin de sprint (arrêté ou terminé) : cor
12070: Compteur de rangs (Répétitions) qui correspond au projet : s
12199: Patch 121 : fenêtre flottante du Sprint (compagnon + chrono)
12215: Patch 203 : onglet Soins (Manger/Jouer contre des 🧶, Câlin g
12238: Patch 234 : petite pelote toujours visible sur le Sprint (pl
12264: Retirer un rang compté par erreur pendant le sprint : on ann
12386: Patch 136/138 : jeu « Répétitions » (câbles, diminutions/aug
12391: Patch 139 : un rang peut cumuler plusieurs choses (câble + a
12401: Un compteur par projet : REP.key = id du projet ('' = compte
12404: Patch 291 : compteur dont le motif a été posé une seule fois
12445: Couleur de fil de chaque rang (null = pas de rayure).
12451: Patch 302 : retire la rayure d'un rang (marque, nom de coule
12486: Patch 205 : boutons Pelotes / PDF du WIP dans le compteur
12499: Patch 144 : « ✓ Rang fait » compte aussi dans le projet. REP
12508: Patch 243 : les pelotes s'ouvrent en fenêtre, les rangs rest
12515: Patch 263 : « Plus » remplacé par « Ajouter » et « Options »
12525: Patch 306 : copies du compteur gardées par les instantanés d
12614: Prochain rang spécial (skip = 1 : on ne regarde pas le rang
12623: Ce qu'il faut faire sur un rang : pastilles lisibles (câble,
12629: Vue d'ensemble de la répétition : une case par rang (faits,
12637: Patch 338 : sélectionner des rangs et les déplacer sous un a
12711: Modification directe d'un rang : on touche sa case, tout est
12719: Numéro affiché : repart à 1 après une étape « rs » ; REP.row
12723: Patch 290 : colorier un seul rang avec les couleurs des rayu
12737: Patch 297 : sélectionner plusieurs rangs pour les colorier d
12744: Patch 298 : prévenir avant un changement de fil.
12754: Patch 299 : manche jumelle et départ de manche (mailles sous
12818: Étape de patron : « un motif de L rangs, T fois », avec acti
12824: Étape sans motif enregistré : on le retrouve d'après les ran
12862: Patch 230 : rang du motif en toutes lettres (à plat : les ra
12889: Un toucher : la grille va sur l'étape en cours, sinon une ét
12908: Grille de points liée à l'étape en cours : le rang courant d
12919: Patch 364 : une couleur par geste, et les mailles faites (to
12927: Patch 366 : le motif dessiné (rang 1 en bas, vu côté endroit
12930: Patch 368 : trois vues (texte, motif, les deux).
12934: Patch 369 : sprint et PDF du projet en icônes.
12941: Motif agrandi : le rang en cours (touchable) entre les 2 ran
12962: Un rang (numéro r) dessiné vu côté endroit.
12986: Patch 367 : le rond porte rang x/y et endroit/envers.
13010: Patch 370 : bibliothèque de motifs importés (gardée sur l'ap
13019: Patch 372 : plusieurs motifs à la suite dans un compteur. RE
13023: Rang à l'intérieur du motif en cours (0 = mise en place).
13073: Patch 372 : menu ⋯ et choix du motif en pop-up.
13111: Patch 206 : cocher les mailles du rang sur la grille liée, a
13146: Patch 207 : formulaire diminutions / augmentations / rangs r
13149: Patch 212 : grille qui se dessine toute seule à partir du fo
13170: Patch 225 : augmentations / diminutions en une phrase, aperç
13239: Glisser le doigt sur les mailles pour les cocher d'un coup (
13270: Patch 236 : « + Étape » au style de la maquette (4 parties,
13276: Patch 309 : partie en cours, progression, fin du prévu.
13323: Numérotation choisie : « 1 » repart à 1, « z » repart à 0 (m
13370: Insère (d = 1) ou retire (d = -1) le rang à l'index « at » e
13500: ajoute une note / faute / marqueur sur le rang en cours ; co
13540: Éditeur du rang sélectionné : on peut cocher plusieurs chose
13584: Patch 211 : le compteur de rang de la fiche projet et le com
13601: Ouvrir un autre projet = afficher SON compteur (créé au beso
13609: Patch 306 : des parties ou des mailles notées après le derni
13672: Patch 304 : hauteur réglable du panneau (poignée ↕), mémoris
13884: Appui long (iPhone) ou survol : bulle d'aide des boutons [da
13913: Patch 114 : fenêtre « Classer l'épingle » (choisir directeme
15225: Support clavier Entrée/Espace sur les en-têtes de dossiers p
15234: Glisser-déposer PDF & Photos
15271: préchauffe pdf.js quand le navigateur est au repos (ouvertur
15397: Patch 308 : taille, noms de couleurs, photo.
