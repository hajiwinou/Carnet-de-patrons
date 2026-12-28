# Carte de knittingOS (patch 329)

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
2269: Patch 182 : plusieurs modes d'affichage des projets (liste,
2317: v32 : journal daté, fils multiples, statistiques configurabl
2386: v33 : WIP island
2399: WIP island masqué pour l'instant : tous les WIP restent dans
2422: Appelée juste avant qu'une modification fasse sortir un WIP
2483: Chronomètre
2499: Patch 187 : un chrono par partie. pr.timer = chrono affiché
2539: Dernier signe d'activité depuis le démarrage du chrono : der
2577: appui en dehors de la barre : le menu se ferme
2596: Aiguilles
2636: Projets terminés : infos figées + notes en étoiles
2674: Couleurs de fil : on choisit au lieu d'écrire
2728: Inspiration d'un projet (tableau façon Pinterest)
2838: Choix du patron : liste déroulante avec une case de recherch
2871: Matériel & finitions (champs optionnels : pr.extras {zip,btn
2899: WIP : bloc repliable (fermé par défaut) = zip, boutons, fils
2912: Gauge (champ optionnel pr.gauge {pat:{st,r}, me:{st,r}}) ; p
2941: Sections repliables : S.pjFold[id] (true = ouverte). open =
2949: Patch 142 : sélecteur de taille à onglets (Patron / Lettres
2974: Aiguilles multiples (patch 113) : pr.needleList = [{size, ty
2990: Compteurs supplémentaires (champ optionnel pr.counters : [{i
3014: Fenêtres du projet (couverture, chrono, compteurs) : S.pjPop
3031: Tableur → formulaire (tableur.js, chargé à la demande)
3044: Exporter un lot de patrons pour les envoyer à Claude (zip :
3197: Patch 195 — relations de la fiche patron : projets liés + au
3256: Auteurs connus
3286: Doublons
3359: « Copyright », « All rights reserved »… ne sont pas des aute
3445: Extraction IA
3745: Import PDF, Miniatures et Visionneuse
3920: dreamOS 3.10 : les calculs purs du lecteur PDF (page courant
3923: Données du lecteur (Jalon 4.8) : module engagé → écriture et
4012: Rotation des pages (⟲ ⟳) : mémorisée par patron, s'ajoute à
4108: Objectif de rangs (compteur précis)
4186: Compteur de rangs sur le PDF
4207: l'ancien bouton « Recentrer le compteur » de l'en-tête a été
4451: Zoom (pincement / Ctrl+molette / boutons sur PC)
4496: Page figée sur iPhone : pas de zoom de la page par pincement
4499: Écran allumé pendant la lecture
4510: Repère du rang, surlignage, mode sombre
4531: Patch 290 : calculette flottante, le PDF reste visible et ut
4552: Patch 288 : loupe, chercher un mot dans le PDF
4728: Export & Sauvegarde
5133: Outils Tricot : 1) Calculateur de Rangs Raccourcis & 2) Conv
5196: Patch 145 : assistant « normes » des rangs raccourcis
5200: lv : [libellé, cm conseillés, repère mini, repère maxi]
5346: Outil : patron sur mesure depuis une photo
5377: Outil : grilles de points
5449: Patch 230 : éditeur simplifié (gomme, glisser pour peindre,
5525: Outil : vidéo Instagram -> MP4 (via un service compatible Co
5531: dreamOS 3.7 : la logique réseau de l'outil (client Cobalt) e
5663: Notes de WIP depuis les outils
5723: Outil : calculatrice
5874: Boutons − / + autour des champs numériques (maquette, règles
5951: Outil « Photos Instagram » (tool-photos.js), chargé à la pre
5983: Patch 146 : outils en feuille, raccourcis du projet, notes d
5993: Page entière : outils de création (ébauche, photo, grilles,
6015: Échantillon du projet → outils
6022: Remplit l'outil avec la gauge du projet (la mienne d'abord,
6050: Feuille d'outil
6123: Hub « Outils » : grandes cartes par intention, favoris éping
6158: Onglet Documentation (Blog Multimédia)
6162: Patch 189 : journal façon bullet journal, cartes de tarot, c
6178: Patch 190 : pages bujo du Journal (Level 10 Life, habitudes,
6194: Restauration : on ajoute ce qui manque, sans écraser ce qui
6225: Level 10 en bocaux : le bocal se remplit d'étoiles (10 tranc
6232: Habitudes en barres (style « besoins ») : jours faits / jour
6240: Patch 191 : mood tracker, un style au choix par mois. Nouvea
6280: Patch 192 : éprouvettes, microbes, clavier, ciel étoilé, pla
6304: Patch 195 : jus d'orange, néon diner, boulangerie.
6316: Patch 196 : Sims, sushi, Mario, potions.
6468: Ce qui s'est passé un jour : articles du blog + entrées du j
6527: Onglet Idées (Tableau Pinterest + Bloc-note rapide)
6574: dreamOS 3.6 : recherche, filtres d'épingles et de documentat
6671: Plein écran : glisser pour changer de photo, pincer pour zoo
6798: Patch 322 : épingles classées par date ou par tableau, en gr
6881: Onglet Réglages (Apparence, Police, Fond d'écran, Sécurité,
7025: Composants existants (Patrons, Fiche, Ajout)
7044: Aperçu Bliss : fenêtre des maquettes PC (barre de titre colo
7089: Jalon 5.5a : lecteur PDF en aperçu Bliss. Même éléments (mêm
7367: « À classer » = les patrons sans dossier. Toujours la premiè
7386: Accueil de la bibliothèque : récents + 4 gros boutons ; coll
7392: Patch 329 : créer / remplir une collection depuis partout, a
7583: Rangement des patrons en swipant (patch 96) : le jeu « Paper
7587: Valeurs affichées sur le dossier : celles du patron, ou cell
7590: Les patrons d'un même auteur (ou d'une même pièce) se suiven
7603: Deux tampons par dossier : AUTEUR et PIÈCE. Le tampon AUTEUR
7614: Le dossier est rangé dès que chaque case renseignée est tamp
7625: Droite = ranger : pose les deux tampons d'un coup (les cases
7680: Rangement IA avec Gemini (patch 170)
7699: IA au choix pour le rangement et le centre de laine
7747: Un appel IA avec petites attentes automatiques (limite par m
7810: Étape 2 : trouver l'auteur et la pièce (fiche, sinon heurist
8090: Sauvegarde automatique Dropbox (patch 174)
8281: Pin Papers : rangement des épingles
8378: Barre du jeu (patch 107) : une seule ligne compacte (retour,
8387: Envol de la carte quand on appuie sur un bouton (comme au gl
8461: Glisser l'image : droite = ranger, gauche = plus tard (souri
8509: Patron Match (patch 169) : jeu « Tinder » de la Bibliothèque
8521: Fil en stock : pour l'instant un simple repère à toucher sur
8534: Patrons proposés selon les réglages ; « ignore » = ensemble
8631: Duels : insertion dichotomique. Deux étages (super likes, pu
8672: Projets « En attente » depuis le classement
8675: Actions
8761: Envol de la carte (boutons et clavier) : même mouvement que
8779: Vues
8813: Couverture + photos du résultat tricoté (5 au plus) : on les
8944: Petite carte dans la Bibliothèque : le prochain patron du de
8953: Make 9 (patch 215) : grilles 3×3 personnalisables
8977: Suggestions Patron Match : le dernier classement, sans les t
9044: Patch 282 : Favori, En attente et Make 9 depuis la fiche pat
9084: Bandeau « Mes Make 9 » en tête des projets en attente + filt
9091: Bouton « 🎯 » du Patron Match : ajoute / retire un patron du
9163: Glisser la carte (↑ → ← ↓) et glisser entre deux patrons en
9237: Wishlist (patch 97) : cœur à côté des favoris, deux rubrique
9297: Centre de laine + patrons combinés (patch 178)
9329: Centre de laine + mode développeur (patch 232)
9349: src : chemin du site, ou clé « yarn_… » d'une photo stockée
9364: Miniature = gros plan du centre de la grande photo.
9413: Accueil laine, stock et menu (patch 248)
9421: Déduit du stock les pelotes comptées depuis la dernière fois
9444: Code-barres : lu sur l'appareil ; l'étiquette inconnue est l
9477: Remplir la fiche projet avec les infos d'une laine du centre
9491: Recopie dans la fiche ce qui a été rangé sur le patron lié ;
9626: Centre de laine : aide Gemini + export (patch 245)
9632: Ajoute sans rien écraser : complète les vides et les nouvell
9656: Capture d'écran : Gemini repère les laines et les couleurs,
9766: Patch 273 : répare la marque « ' + esc(brand) + ' » créée pa
9781: Patch 273 : lance le robot GitHub depuis l’appli (le navigat
9829: Au premier affichage : reprend le laines.json publié avec le
9975: Patch 187 : Défi tricot (finir un WIP endormi, ou mesurer sa
10030: Sets de WIP (patch 97) : un set = un nom + des WIP (champ «
10037: Patch 107 : en mode « Lier en set », on touche directement l
10327: Patch 185 : éditeur de patron v2 (stylet, pages, polices, co
10478: Stylet : saisie
10544: Export : page en image (modèle + texte + dessin)
10749: Événements
10756: knittingOS (patch 94) : accueil, menu « + », veille des nouv
10820: Patch 116 : accueil vivant (pastilles cliquables, Reprendre,
10828: Patch 203 : un seul compagnon gratuit (celui de départ, modi
10932: Patch 117 : Nouveautés interactives + compagnon dans le Spri
10944: Une boutique publie souvent un produit par langue (« Isa Ves
11017: Patch 143 : accueil allégé — « Reprendre » juste sous l'en-t
11098: Patch 108 : Sprint tricot (WIP). Durée choisie → compte à re
11101: Patch 130 : animations des compagnons. Images numérotées ass
11133: Patch 129 : jeu — XP, niveaux, pelotes 🧶. Gagnés en tricotan
11163: Patch 132 : Mon compagnon — console tamagotchi (soins, humeu
11323: Patch 150 : mode histoire (histoire.js), chargé à la premièr
11355: Patch 198 : l'histoire s'ouvre aussi dans le plein écran du
11396: Patch 127 : musique de fin au choix (Réglages) : dreams | ch
11406: Patch 239 : ne plus couper la musique des autres applis (Spo
11410: Patch 203 : Réglages > Mon compagnon (départ gratuit, compag
11467: Patch 204 : sprints « ouverts » (par rangs / jusqu'au procha
11482: Patch 196 : chaque appui affiche aussi le temps mis pour ce(
11505: Patch 204 : Sprint branché sur le compteur de rangs
11534: Patch 220 : rangs restants jusqu'à X cm, d'après la mesure d
11622: Le compteur du sprint (si l'affichage en est resté sur un au
11631: Objectif de rangs atteint, rang spécial (alerte + pause auto
11672: Choix de la durée, dans la fenêtre flottante
11695: Patch 195 : récap de fin de sprint (arrêté ou terminé) : cor
11698: Compteur de rangs (Répétitions) qui correspond au projet : s
11809: Patch 121 : fenêtre flottante du Sprint (compagnon + chrono)
11825: Patch 203 : onglet Soins (Manger/Jouer contre des 🧶, Câlin g
11848: Patch 234 : petite pelote toujours visible sur le Sprint (pl
11874: Retirer un rang compté par erreur pendant le sprint : on ann
11996: Patch 136/138 : jeu « Répétitions » (câbles, diminutions/aug
12001: Patch 139 : un rang peut cumuler plusieurs choses (câble + a
12011: Un compteur par projet : REP.key = id du projet ('' = compte
12014: Patch 291 : compteur dont le motif a été posé une seule fois
12055: Couleur de fil de chaque rang (null = pas de rayure).
12061: Patch 302 : retire la rayure d'un rang (marque, nom de coule
12096: Patch 205 : boutons Pelotes / PDF du WIP dans le compteur
12109: Patch 144 : « ✓ Rang fait » compte aussi dans le projet. REP
12118: Patch 243 : les pelotes s'ouvrent en fenêtre, les rangs rest
12125: Patch 263 : « Plus » remplacé par « Ajouter » et « Options »
12135: Patch 306 : copies du compteur gardées par les instantanés d
12223: Prochain rang spécial (skip = 1 : on ne regarde pas le rang
12232: Ce qu'il faut faire sur un rang : pastilles lisibles (câble,
12238: Vue d'ensemble de la répétition : une case par rang (faits,
12269: Modification directe d'un rang : on touche sa case, tout est
12277: Numéro affiché : repart à 1 après une étape « rs » ; REP.row
12281: Patch 290 : colorier un seul rang avec les couleurs des rayu
12295: Patch 297 : sélectionner plusieurs rangs pour les colorier d
12302: Patch 298 : prévenir avant un changement de fil.
12312: Patch 299 : manche jumelle et départ de manche (mailles sous
12376: Étape de patron : « un motif de L rangs, T fois », avec acti
12382: Étape sans motif enregistré : on le retrouve d'après les ran
12420: Patch 230 : rang du motif en toutes lettres (à plat : les ra
12447: Un toucher : la grille va sur l'étape en cours, sinon une ét
12466: Grille de points liée à l'étape en cours : le rang courant d
12478: Patch 206 : cocher les mailles du rang sur la grille liée, a
12510: Patch 207 : formulaire diminutions / augmentations / rangs r
12513: Patch 212 : grille qui se dessine toute seule à partir du fo
12534: Patch 225 : augmentations / diminutions en une phrase, aperç
12603: Glisser le doigt sur les mailles pour les cocher d'un coup (
12634: Patch 236 : « + Étape » au style de la maquette (4 parties,
12640: Patch 309 : partie en cours, progression, fin du prévu.
12685: Numérotation choisie : « 1 » repart à 1, « z » repart à 0 (m
12732: Insère (d = 1) ou retire (d = -1) le rang à l'index « at » e
12861: ajoute une note / faute / marqueur sur le rang en cours ; co
12901: Éditeur du rang sélectionné : on peut cocher plusieurs chose
12943: Patch 211 : le compteur de rang de la fiche projet et le com
12960: Ouvrir un autre projet = afficher SON compteur (créé au beso
12968: Patch 306 : des parties ou des mailles notées après le derni
13026: Patch 304 : hauteur réglable du panneau (poignée ↕), mémoris
13217: Appui long (iPhone) ou survol : bulle d'aide des boutons [da
13246: Patch 114 : fenêtre « Classer l'épingle » (choisir directeme
14551: Support clavier Entrée/Espace sur les en-têtes de dossiers p
14560: Glisser-déposer PDF & Photos
14597: préchauffe pdf.js quand le navigateur est au repos (ouvertur
14723: Patch 308 : taille, noms de couleurs, photo.
