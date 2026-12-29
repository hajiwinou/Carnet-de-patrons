# Carte de knittingOS (patch 334)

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
| dreamOS/ | modules (stockage, sauvegarde, projets, patrons…) |
| tool-video.js | montage vidéo, galerie (base kos_montage) |
| tool-photos.js | photos Instagram |
| tool-rayures.js | rayures |
| tool-ebauche.js | patron depuis une ébauche |
| tool-dessin.js | dessiner une inspo |
| tool-rangs.js | rangs raccourcis guidés |
| tool-mesures.js | mes mesures |
| chart-photo.js | photo vers grille |
| tableur.js | tableur vers formulaire |
| gauge.js | adapter à ma gauge |
| doublons.js | détection des doublons |
| sewing.js | sewingOS (couture) |
| bujo-plus.js | pages du journal |
| histoire.js | mode histoire |
| tools/ | scripts (veille, carte.py) |

## Où trouver quoi (derniers patchs)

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
235: Les médias stockés en IndexedDB ne sont lus qu'à l'approche
273: Schéma des données Patrons
435: Persistance localStorage
452: Patch 277 : la wishlist et le Centre de laine vivent dans In
619: Réglages (Jalon 4.9a) : module engagé → il écrit lui-même le
627: Valeurs des réglages (Jalon 4.9b) : module engagé → commande
660: dreamOS 4.1 : quand le module Documentation est engagé, il e
673: dreamOS 4.2 : mêmes règles pour les médias d'articles (docm_
678: dreamOS 4.3 : Library devient l'autorité d'écriture des idée
703: dreamOS 4.5 : Downloads devient l'autorité d'écriture de la
706: dreamOS 4.4 : Tools devient l'autorité d'écriture des grille
722: OmniRoute : configuré dès qu'une adresse est saisie (la clé
737: ChatGPT : clés essayées une par une. Gemini plein ou en pann
775: Application dynamique du Thème, Couleurs, Police & Fond d'éc
892: Fond d'écran personnalisé (bloc historique déplacé tel quel,
916: Verrou de l'application (PBKDF2 + sel)
932: Anciens formats (SHA-256 simple, hash de secours) : lus une
1065: dreamOS: bibliothèque d'icônes pixel-art intégrée (aucun fic
1120: Persistance
1232: Fenêtres intégrées (remplacent prompt / confirm du navigateu
1269: Patch 208 : questionnaire de projet (rayures, dentelle, câbl
1299: Suppressions annulables
1367: Traitement du texte & Chunks
1396: dreamOS 3.8 : le moteur pur de Patterns (nettoyage de texte,
1400: dreamOS 4.7a : liste des patrons et des dossiers = magasin d
1429: dreamOS 4.7b : médias de patrons (pdf_ / th_ / img_) = passe
1435: Plusieurs PDF : p.source.docs = [{ id, name }] en plus du pa
1454: dreamOS 4.7c : modifications directes d'un patron = commande
1579: PDF & Images
1660: Moteur Multi-IA
1670: Limite Gemini : délai conseillé (limite par minute) et limit
1887: Heuristiques & Contrôles
1921: Projets
1925: dreamOS 4.6a : Projects devient l'autorité d'écriture de la
1947: dreamOS 4.6b : même règle pour les médias de projets (pjc_ /
1953: dreamOS 4.6c : modifications du journal, des photos et de la
1971: Notes vocales du journal (patch 85) : on MAINTIENT le bouton
2033: J-04 : médias d'une entrée en cours de modification. Les ret
2058: Enregistre la note prête (s'il y en a une) et la rattache à
2105: dreamOS 3.9 : le moteur pur de Projects (étape, fils et pelo
2139: Couverture : 1) la première page du PDF si on l'a choisie, 2
2176: Au passage « En attente » → WIP : les pelotes prévues devien
2212: Ordre manuel (Classer) : pr.order (nombre) ; sans ordre -> a
2273: Patch 182 : plusieurs modes d'affichage des projets (liste,
2321: v32 : journal daté, fils multiples, statistiques configurabl
2390: v33 : WIP island
2403: WIP island masqué pour l'instant : tous les WIP restent dans
2426: Appelée juste avant qu'une modification fasse sortir un WIP
2487: Chronomètre
2503: Patch 187 : un chrono par partie. pr.timer = chrono affiché
2543: Dernier signe d'activité depuis le démarrage du chrono : der
2581: appui en dehors de la barre : le menu se ferme
2600: Aiguilles
2640: Projets terminés : infos figées + notes en étoiles
2678: Couleurs de fil : on choisit au lieu d'écrire
2732: Inspiration d'un projet (tableau façon Pinterest)
2842: Choix du patron : liste déroulante avec une case de recherch
2875: Matériel & finitions (champs optionnels : pr.extras {zip,btn
2884: Ce qui empêche de dire « vraiment fini » : tout sauf le bloc
2917: WIP : bloc repliable (fermé par défaut) = zip, boutons, fils
2930: Gauge (champ optionnel pr.gauge {pat:{st,r}, me:{st,r}}) ; p
2959: Sections repliables : S.pjFold[id] (true = ouverte). open =
2967: Patch 142 : sélecteur de taille à onglets (Patron / Lettres
2992: Aiguilles multiples (patch 113) : pr.needleList = [{size, ty
3008: Compteurs supplémentaires (champ optionnel pr.counters : [{i
3032: Fenêtres du projet (couverture, chrono, compteurs) : S.pjPop
3049: Tableur → formulaire (tableur.js, chargé à la demande)
3062: Exporter un lot de patrons pour les envoyer à Claude (zip :
3216: Patch 195 — relations de la fiche patron : projets liés + au
3276: Auteurs connus
3306: Doublons
3379: « Copyright », « All rights reserved »… ne sont pas des aute
3465: Extraction IA
3765: Import PDF, Miniatures et Visionneuse
3940: dreamOS 3.10 : les calculs purs du lecteur PDF (page courant
3943: Données du lecteur (Jalon 4.8) : module engagé → écriture et
4032: Rotation des pages (⟲ ⟳) : mémorisée par patron, s'ajoute à
4128: Objectif de rangs (compteur précis)
4206: Compteur de rangs sur le PDF
4227: l'ancien bouton « Recentrer le compteur » de l'en-tête a été
4471: Zoom (pincement / Ctrl+molette / boutons sur PC)
4516: Page figée sur iPhone : pas de zoom de la page par pincement
4519: Écran allumé pendant la lecture
4530: Repère du rang, surlignage, mode sombre
4551: Patch 290 : calculette flottante, le PDF reste visible et ut
4572: Patch 288 : loupe, chercher un mot dans le PDF
4748: Export & Sauvegarde
5153: Outils Tricot : 1) Calculateur de Rangs Raccourcis & 2) Conv
5216: Patch 145 : assistant « normes » des rangs raccourcis
5220: lv : [libellé, cm conseillés, repère mini, repère maxi]
5366: Outil : patron sur mesure depuis une photo
5397: Outil : grilles de points
5469: Patch 230 : éditeur simplifié (gomme, glisser pour peindre,
5545: Outil : vidéo Instagram -> MP4 (via un service compatible Co
5551: dreamOS 3.7 : la logique réseau de l'outil (client Cobalt) e
5683: Notes de WIP depuis les outils
5743: Outil : calculatrice
5894: Boutons − / + autour des champs numériques (maquette, règles
5971: Outil « Photos Instagram » (tool-photos.js), chargé à la pre
6003: Patch 146 : outils en feuille, raccourcis du projet, notes d
6013: Page entière : outils de création (ébauche, photo, grilles,
6035: Échantillon du projet → outils
6042: Remplit l'outil avec la gauge du projet (la mienne d'abord,
6070: Feuille d'outil
6143: Hub « Outils » : grandes cartes par intention, favoris éping
6178: Onglet Documentation (Blog Multimédia)
6182: Patch 189 : journal façon bullet journal, cartes de tarot, c
6198: Patch 190 : pages bujo du Journal (Level 10 Life, habitudes,
6214: Restauration : on ajoute ce qui manque, sans écraser ce qui
6245: Level 10 en bocaux : le bocal se remplit d'étoiles (10 tranc
6252: Habitudes en barres (style « besoins ») : jours faits / jour
6260: Patch 191 : mood tracker, un style au choix par mois. Nouvea
6300: Patch 192 : éprouvettes, microbes, clavier, ciel étoilé, pla
6324: Patch 195 : jus d'orange, néon diner, boulangerie.
6336: Patch 196 : Sims, sushi, Mario, potions.
6488: Ce qui s'est passé un jour : articles du blog + entrées du j
6547: Onglet Idées (Tableau Pinterest + Bloc-note rapide)
6594: dreamOS 3.6 : recherche, filtres d'épingles et de documentat
6691: Plein écran : glisser pour changer de photo, pincer pour zoo
6818: Patch 322 : épingles classées par date ou par tableau, en gr
6864: Patch 341 : en-tête des pins en une seule rangée d’icônes.
6909: Onglet Réglages (Apparence, Police, Fond d'écran, Sécurité,
6932: Patch 335/337 : le zip complet est gardé sur le téléphone, o
6965: dossier qui contient index.html / app.js / sw.js ; à défaut,
7133: Composants existants (Patrons, Fiche, Ajout)
7152: Aperçu Bliss : fenêtre des maquettes PC (barre de titre colo
7197: Jalon 5.5a : lecteur PDF en aperçu Bliss. Même éléments (mêm
7475: « À classer » = les patrons sans dossier. Toujours la premiè
7489: Patch 344 : créer / renommer / supprimer un dossier depuis l
7507: Accueil de la bibliothèque : récents + 4 gros boutons ; coll
7513: Patch 329 : créer / remplir une collection depuis partout, a
7705: Rangement des patrons en swipant (patch 96) : le jeu « Paper
7709: Valeurs affichées sur le dossier : celles du patron, ou cell
7712: Les patrons d'un même auteur (ou d'une même pièce) se suiven
7725: Deux tampons par dossier : AUTEUR et PIÈCE. Le tampon AUTEUR
7736: Le dossier est rangé dès que chaque case renseignée est tamp
7747: Droite = ranger : pose les deux tampons d'un coup (les cases
7802: Rangement IA avec Gemini (patch 170)
7821: IA au choix pour le rangement et le centre de laine
7869: Un appel IA avec petites attentes automatiques (limite par m
7932: Étape 2 : trouver l'auteur et la pièce (fiche, sinon heurist
8212: Sauvegarde automatique Dropbox (patch 174)
8403: Pin Papers : rangement des épingles
8502: Barre du jeu (patch 107) : une seule ligne compacte (retour,
8511: Envol de la carte quand on appuie sur un bouton (comme au gl
8584: Glisser l'image : droite = ranger, gauche = plus tard (souri
8632: Patron Match (patch 169) : jeu « Tinder » de la Bibliothèque
8644: Fil en stock : pour l'instant un simple repère à toucher sur
8657: Patrons proposés selon les réglages ; « ignore » = ensemble
8754: Duels : insertion dichotomique. Deux étages (super likes, pu
8795: Projets « En attente » depuis le classement
8798: Actions
8884: Envol de la carte (boutons et clavier) : même mouvement que
8902: Vues
8936: Couverture + photos du résultat tricoté (5 au plus) : on les
9067: Petite carte dans la Bibliothèque : le prochain patron du de
9076: Make 9 (patch 215) : grilles 3×3 personnalisables
9100: Suggestions Patron Match : le dernier classement, sans les t
9167: Patch 282 : Favori, En attente et Make 9 depuis la fiche pat
9207: Bandeau « Mes Make 9 » en tête des projets en attente + filt
9214: Bouton « 🎯 » du Patron Match : ajoute / retire un patron du
9286: Glisser la carte (↑ → ← ↓) et glisser entre deux patrons en
9360: Wishlist (patch 97) : cœur à côté des favoris, deux rubrique
9420: Centre de laine + patrons combinés (patch 178)
9452: Centre de laine + mode développeur (patch 232)
9472: src : chemin du site, ou clé « yarn_… » d'une photo stockée
9487: Miniature = gros plan du centre de la grande photo.
9536: Accueil laine, stock et menu (patch 248)
9544: Déduit du stock les pelotes comptées depuis la dernière fois
9567: Code-barres : lu sur l'appareil ; l'étiquette inconnue est l
9600: Remplir la fiche projet avec les infos d'une laine du centre
9614: Recopie dans la fiche ce qui a été rangé sur le patron lié ;
9670: Patch 343 : marques en vignettes (photo de la marque, sinon
9757: Centre de laine : aide Gemini + export (patch 245)
9763: Ajoute sans rien écraser : complète les vides et les nouvell
9787: Capture d'écran : Gemini repère les laines et les couleurs,
9897: Patch 273 : répare la marque « ' + esc(brand) + ' » créée pa
9912: Patch 273 : lance le robot GitHub depuis l’appli (le navigat
9960: Au premier affichage : reprend le laines.json publié avec le
10106: Patch 187 : Défi tricot (finir un WIP endormi, ou mesurer sa
10116: Patch 331 : roue du défi, une autre façon de choisir le WIP
10191: Sets de WIP (patch 97) : un set = un nom + des WIP (champ «
10198: Patch 107 : en mode « Lier en set », on touche directement l
10488: Patch 185 : éditeur de patron v2 (stylet, pages, polices, co
10639: Stylet : saisie
10705: Export : page en image (modèle + texte + dessin)
10910: Événements
10917: knittingOS (patch 94) : accueil, menu « + », veille des nouv
10981: Patch 116 : accueil vivant (pastilles cliquables, Reprendre,
10989: Patch 203 : un seul compagnon gratuit (celui de départ, modi
11093: Patch 117 : Nouveautés interactives + compagnon dans le Spri
11105: Une boutique publie souvent un produit par langue (« Isa Ves
11178: Patch 143 : accueil allégé — « Reprendre » juste sous l'en-t
11262: Patch 108 : Sprint tricot (WIP). Durée choisie → compte à re
11265: Patch 130 : animations des compagnons. Images numérotées ass
11297: Patch 129 : jeu — XP, niveaux, pelotes 🧶. Gagnés en tricotan
11327: Patch 132 : Mon compagnon — console tamagotchi (soins, humeu
11487: Patch 150 : mode histoire (histoire.js), chargé à la premièr
11519: Patch 198 : l'histoire s'ouvre aussi dans le plein écran du
11560: Patch 127 : musique de fin au choix (Réglages) : dreams | ch
11570: Patch 239 : ne plus couper la musique des autres applis (Spo
11574: Patch 203 : Réglages > Mon compagnon (départ gratuit, compag
11631: Patch 204 : sprints « ouverts » (par rangs / jusqu'au procha
11646: Patch 196 : chaque appui affiche aussi le temps mis pour ce(
11669: Patch 204 : Sprint branché sur le compteur de rangs
11698: Patch 220 : rangs restants jusqu'à X cm, d'après la mesure d
11786: Le compteur du sprint (si l'affichage en est resté sur un au
11795: Objectif de rangs atteint, rang spécial (alerte + pause auto
11836: Choix de la durée, dans la fenêtre flottante
11859: Patch 195 : récap de fin de sprint (arrêté ou terminé) : cor
11862: Compteur de rangs (Répétitions) qui correspond au projet : s
11991: Patch 121 : fenêtre flottante du Sprint (compagnon + chrono)
12007: Patch 203 : onglet Soins (Manger/Jouer contre des 🧶, Câlin g
12030: Patch 234 : petite pelote toujours visible sur le Sprint (pl
12056: Retirer un rang compté par erreur pendant le sprint : on ann
12178: Patch 136/138 : jeu « Répétitions » (câbles, diminutions/aug
12183: Patch 139 : un rang peut cumuler plusieurs choses (câble + a
12193: Un compteur par projet : REP.key = id du projet ('' = compte
12196: Patch 291 : compteur dont le motif a été posé une seule fois
12237: Couleur de fil de chaque rang (null = pas de rayure).
12243: Patch 302 : retire la rayure d'un rang (marque, nom de coule
12278: Patch 205 : boutons Pelotes / PDF du WIP dans le compteur
12291: Patch 144 : « ✓ Rang fait » compte aussi dans le projet. REP
12300: Patch 243 : les pelotes s'ouvrent en fenêtre, les rangs rest
12307: Patch 263 : « Plus » remplacé par « Ajouter » et « Options »
12317: Patch 306 : copies du compteur gardées par les instantanés d
12405: Prochain rang spécial (skip = 1 : on ne regarde pas le rang
12414: Ce qu'il faut faire sur un rang : pastilles lisibles (câble,
12420: Vue d'ensemble de la répétition : une case par rang (faits,
12428: Patch 338 : sélectionner des rangs et les déplacer sous un a
12503: Modification directe d'un rang : on touche sa case, tout est
12511: Numéro affiché : repart à 1 après une étape « rs » ; REP.row
12515: Patch 290 : colorier un seul rang avec les couleurs des rayu
12529: Patch 297 : sélectionner plusieurs rangs pour les colorier d
12536: Patch 298 : prévenir avant un changement de fil.
12546: Patch 299 : manche jumelle et départ de manche (mailles sous
12610: Étape de patron : « un motif de L rangs, T fois », avec acti
12616: Étape sans motif enregistré : on le retrouve d'après les ran
12654: Patch 230 : rang du motif en toutes lettres (à plat : les ra
12681: Un toucher : la grille va sur l'étape en cours, sinon une ét
12700: Grille de points liée à l'étape en cours : le rang courant d
12712: Patch 206 : cocher les mailles du rang sur la grille liée, a
12744: Patch 207 : formulaire diminutions / augmentations / rangs r
12747: Patch 212 : grille qui se dessine toute seule à partir du fo
12768: Patch 225 : augmentations / diminutions en une phrase, aperç
12837: Glisser le doigt sur les mailles pour les cocher d'un coup (
12868: Patch 236 : « + Étape » au style de la maquette (4 parties,
12874: Patch 309 : partie en cours, progression, fin du prévu.
12919: Numérotation choisie : « 1 » repart à 1, « z » repart à 0 (m
12966: Insère (d = 1) ou retire (d = -1) le rang à l'index « at » e
13095: ajoute une note / faute / marqueur sur le rang en cours ; co
13135: Éditeur du rang sélectionné : on peut cocher plusieurs chose
13179: Patch 211 : le compteur de rang de la fiche projet et le com
13196: Ouvrir un autre projet = afficher SON compteur (créé au beso
13204: Patch 306 : des parties ou des mailles notées après le derni
13262: Patch 304 : hauteur réglable du panneau (poignée ↕), mémoris
13459: Appui long (iPhone) ou survol : bulle d'aide des boutons [da
13488: Patch 114 : fenêtre « Classer l'épingle » (choisir directeme
14797: Support clavier Entrée/Espace sur les en-têtes de dossiers p
14806: Glisser-déposer PDF & Photos
14843: préchauffe pdf.js quand le navigateur est au repos (ouvertur
14969: Patch 308 : taille, noms de couleurs, photo.
