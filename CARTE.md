# Carte de app.js (patch 280)
Patch 286 : rayures du compteur = repRzGrow, repRzColors, repRzTab (app.js) ; R.options, R.addOption (tool-rayures.js).
Patch 318 : numéro affiché = APP_VERSION (app.js), à augmenter à chaque patch.
Patch 317 : voix off, calques déplaçables, fondu enchaîné, couverture, modèles (tool-video.js ; AtelierBridge.projects dans app.js).
Patch 316 : galerie « Mes vidéos » (tool-video.js) et envoi vers Instagram (Photos.addVideo, p.vid, tool-photos.js).
Patch 315 : options du montage (onglets, vitesse, filtres, fondu, brouillon kos_montage) = tool-video.js.
Patch 314 : montage vidéo = tool-video.js (viewToolVideo dans app.js).
Patch 309 : en-tête du compteur = repPartHtml, menu ⋯ = repMenuHtml (app.js).
Patch 308 : photo vers grille = chart-photo.js ; rangs prévus = REP.plan (app.js).
Patch 306 : copies du compteur = repBackLoad ; rangs cachés = repUncut (app.js).
Patch 304 : taille du panneau = repSize, repResize (.rep__grip) ; formulaire aug./dim. = repShapeHtml (.rep__stp, data-shviz).
Patch 303 : partie « Montage » automatique = repNew, REP.mt.
Patch 302 : jersey uni en couleur = repOffBox, REP.offc ; effacer les rayures = qrzdel, repRzDrop.
Patch 299 : manche jumelle = repSlvBox, repTwin, repSlvAlert, REP.slv.
Patch 298 : alerte changement de fil = repYarnAlert (app.js).
Patch 297 : repPick / repSel (colorier plusieurs rangs), REP.off = rayures arrêtées.
Patch 296 : fiche d’un rang = pop-up à onglets repQuick / repTab (.rep__tabs).
Patch 294 : panneau des rangs = bande à toucher repEdBox (.rzl), actions qsel/qcs/qat.
Patch 293 : Rayures plein écran = R.openOverlay / closeOv, carrousel .rz-car (tool-rayures.js).
Patch 292 : calculette déplaçable partout (vcToggle) ; panneau des rangs = repEdBox, repQuick, fin de theme/components.css.
Patch 290 : couleur d’un rang = REP.tint, repTintBox ; calculette du PDF = vcToggle (app.js).
Patch 288 : loupe du lecteur PDF = VF, vfSearch, vfPaint (app.js), #vfind (index.html).
Ligne : sujet. Lire seulement la zone utile.
Plein écran du Sprint : JS vers « sprPopSync » ; style dans theme/components.css (.sprfull__*).

5: ---- Jalon 8.2 : le thème Bliss est le seul rendu (le repli 
12: Convertit des fragments d'ancien HTML (classes seulement) ve
22: Bibliothèques lourdes chargées seulement au premier usage
44: Polices standard + CMaps : sans eux, le texte de nombreux PD
53: Catalogue des Polices & Thèmes
72: Catalogue des fournisseurs IA
128: Stockage IndexedDB pour PDF, Photos, Vidéos & Fond d'écran
235: Les médias stockés en IndexedDB ne sont lus qu'à l'approche 
273: Schéma des données Patrons
275: Patch 142 : toutes les tailles proposables (lettres + numéro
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
1067: Icônes pixel-art DreamOS dédiées aux catégories de patrons e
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
1971: ---- Notes vocales du journal (patch 85) : on MAINTIENT le b
2033: J-04 : médias d'une entrée en cours de modification. Les ret
2058: Enregistre la note prête (s'il y en a une) et la rattache à 
2105: dreamOS 3.9 : le moteur pur de Projects (étape, fils et pelo
2139: Couverture : 1) la première page du PDF si on l'a choisie, 2
2176: Au passage « En attente » → WIP : les pelotes prévues devien
2212: Ordre manuel (Classer) : pr.order (nombre) ; sans ordre -> a
2269: Patch 182 : plusieurs modes d'affichage des projets (liste, 
2317: v32 : journal daté, fils multiples, statistiques configurabl
2386: v33 : WIP island
2387: Pour ajouter un animal : ajouter une ligne { id, name, img }
2399: WIP island masqué pour l'instant : tous les WIP restent dans
2422: Appelée juste avant qu'une modification fasse sortir un WIP 
2483: Chronomètre
2484: dreamOS 3.5 : logique du chronomètre et du compteur déléguée
2499: Patch 187 : un chrono par partie. pr.timer = chrono affiché 
2539: Dernier signe d'activité depuis le démarrage du chrono : der
2577: appui en dehors de la barre : le menu se ferme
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
4104: Objectif de rangs (compteur précis)
4182: Compteur de rangs sur le PDF
4203: l'ancien bouton « Recentrer le compteur » de l'en-tête a été
4447: Zoom (pincement / Ctrl+molette / boutons sur PC)
4492: Page figée sur iPhone : pas de zoom de la page par pincement
4495: Écran allumé pendant la lecture
4506: Repère du rang, surlignage, mode sombre
4616: Export & Sauvegarde
5021: Outils Tricot : 1) Calculateur de Rangs Raccourcis & 2) Conv
5084: Patch 145 : assistant « normes » des rangs raccourcis
5088: lv : [libellé, cm conseillés, repère mini, repère maxi]
5234: ---- Outil : patron sur mesure depuis une photo ----
5265: ---- Outil : grilles de points ----
5336: Patch 230 : éditeur simplifié (gomme, glisser pour peindre, 
5398: Outil : vidéo Instagram -> MP4 (via un service compatible Co
5404: dreamOS 3.7 : la logique réseau de l'outil (client Cobalt) e
5406: Adresse Tailscale sans port = serveur de sauvegarde : Cobalt
5536: Notes de WIP depuis les outils
5596: Outil : calculatrice
5748: Boutons − / + autour des champs numériques (maquette, règles
5750: Outil « À partir d'une ébauche » (tool-ebauche.js), chargé à
5809: Outil « Photos Instagram » (tool-photos.js), chargé à la pre
5828: Patch 146 : outils en feuille, raccourcis du projet, notes d
5838: Page entière : outils de création (ébauche, photo, grilles, 
5860: --- Échantillon du projet → outils ---
5867: Remplit l'outil avec la gauge du projet (la mienne d'abord, 
5895: --- Feuille d'outil ---
5968: --- Hub « Outils » : grandes cartes par intention, favoris é
6003: Onglet Documentation (Blog Multimédia)
6004: dreamOS 3.11 : la logique pure de Documentation (brouillon, 
6007: Patch 189 : journal façon bullet journal, cartes de tarot, c
6023: Patch 190 : pages bujo du Journal (Level 10 Life, habitudes,
6039: Restauration : on ajoute ce qui manque, sans écraser ce qui 
6040: Fusion générique : le local gagne sur les valeurs simples ; 
6069: Level 10 en bocaux : le bocal se remplit d'étoiles (10 tranc
6076: Habitudes en barres (style « besoins ») : jours faits / jour
6084: Patch 191 : mood tracker, un style au choix par mois. Nouvea
6124: Patch 192 : éprouvettes, microbes, clavier, ciel étoilé, pla
6148: Patch 195 : jus d'orange, néon diner, boulangerie.
6160: Patch 196 : Sims, sushi, Mario, potions.
6312: Ce qui s'est passé un jour : articles du blog + entrées du j
6371: Onglet Idées (Tableau Pinterest + Bloc-note rapide)
6418: dreamOS 3.6 : recherche, filtres d'épingles et de documentat
6515: Plein écran : glisser pour changer de photo, pincer pour zoo
6678: Onglet Réglages (Apparence, Police, Fond d'écran, Sécurité, 
6822: Composants existants (Patrons, Fiche, Ajout)
6841: Aperçu Bliss : fenêtre des maquettes PC (barre de titre colo
6886: Jalon 5.5a : lecteur PDF en aperçu Bliss. Même éléments (mêm
7157: « À classer » = les patrons sans dossier. Toujours la premiè
7176: ---- Accueil de la bibliothèque : récents + 4 gros boutons ;
7325: Rangement des patrons en swipant (patch 96) : le jeu « Paper
7329: Valeurs affichées sur le dossier : celles du patron, ou cell
7332: Les patrons d'un même auteur (ou d'une même pièce) se suiven
7345: Deux tampons par dossier : AUTEUR et PIÈCE. Le tampon AUTEUR
7356: Le dossier est rangé dès que chaque case renseignée est tamp
7367: Droite = ranger : pose les deux tampons d'un coup (les cases
7422: Rangement IA avec Gemini (patch 170)
7441: IA au choix pour le rangement et le centre de laine
7489: Un appel IA avec petites attentes automatiques (limite par m
7552: Étape 2 : trouver l'auteur et la pièce (fiche, sinon heurist
7832: Sauvegarde automatique Dropbox (patch 174)
8023: Pin Papers : rangement des épingles
8120: Barre du jeu (patch 107) : une seule ligne compacte (retour,
8129: Envol de la carte quand on appuie sur un bouton (comme au gl
8203: Glisser l'image : droite = ranger, gauche = plus tard (souri
8251: Patron Match (patch 169) : jeu « Tinder » de la Bibliothèque
8263: Fil en stock : pour l'instant un simple repère à toucher sur
8276: Patrons proposés selon les réglages ; « ignore » = ensemble 
8373: ---- Duels : insertion dichotomique. Deux étages (super like
8414: ---- Projets « En attente » depuis le classement ----
8417: ---- Actions ----
8503: Envol de la carte (boutons et clavier) : même mouvement que 
8521: ---- Vues ----
8555: Couverture + photos du résultat tricoté (5 au plus) : on les
8686: Petite carte dans la Bibliothèque : le prochain patron du de
8695: Make 9 (patch 215) : grilles 3×3 personnalisables
8719: Suggestions Patron Match : le dernier classement, sans les t
8792: Bandeau « Mes Make 9 » en tête des projets en attente + filt
8799: Bouton « 🎯 » du Patron Match : ajoute / retire un patron du 
8869: Glisser la carte (↑ → ← ↓) et glisser entre deux patrons en 
8943: Wishlist (patch 97) : cœur à côté des favoris, deux rubrique
9003: Centre de laine + patrons combinés (patch 178)
9004: Patrons combinés : dans la boîte « Patron lié », modifiables
9035: Centre de laine + mode développeur (patch 232)
9055: src : chemin du site, ou clé « yarn_… » d'une photo stockée 
9070: Miniature = gros plan du centre de la grande photo.
9119: Accueil laine, stock et menu (patch 248)
9127: Déduit du stock les pelotes comptées depuis la dernière fois
9150: Code-barres : lu sur l'appareil ; l'étiquette inconnue est l
9183: Remplir la fiche projet avec les infos d'une laine du centre
9197: Recopie dans la fiche ce qui a été rangé sur le patron lié ;
9332: Centre de laine : aide Gemini + export (patch 245)
9338: Ajoute sans rien écraser : complète les vides et les nouvell
9362: Capture d'écran : Gemini repère les laines et les couleurs, 
9472: Patch 273 : répare la marque « ' + esc(brand) + ' » créée pa
9487: Patch 273 : lance le robot GitHub depuis l’appli (le navigat
9535: Au premier affichage : reprend le laines.json publié avec le
9681: Patch 187 : Défi tricot (finir un WIP endormi, ou mesurer sa
9736: Sets de WIP (patch 97) : un set = un nom + des WIP (champ « 
9743: Patch 107 : en mode « Lier en set », on touche directement l
10032: Patch 185 : éditeur de patron v2 (stylet, pages, polices, co
10183: ---- Stylet : saisie ----
10249: ---- Export : page en image (modèle + texte + dessin) ----
10454: Événements
10461: knittingOS (patch 94) : accueil, menu « + », veille des nouv
10525: Patch 116 : accueil vivant (pastilles cliquables, Reprendre,
10533: Patch 203 : un seul compagnon gratuit (celui de départ, modi
10637: Patch 117 : Nouveautés interactives + compagnon dans le Spri
10649: Une boutique publie souvent un produit par langue (« Isa Ves
10722: Patch 143 : accueil allégé — « Reprendre » juste sous l'en-t
10723: Patch 162 : « Le Fil manquant » en carte visible sur l'accue
10803: Patch 108 : Sprint tricot (WIP). Durée choisie → compte à re
10806: Patch 130 : animations des compagnons. Images numérotées ass
10838: Patch 129 : jeu — XP, niveaux, pelotes 🧶. Gagnés en tricotan
10868: Patch 132 : Mon compagnon — console tamagotchi (soins, humeu
11028: Patch 150 : mode histoire (histoire.js), chargé à la premièr
11060: Patch 198 : l'histoire s'ouvre aussi dans le plein écran du 
11101: Patch 127 : musique de fin au choix (Réglages) : dreams | ch
11111: Patch 239 : ne plus couper la musique des autres applis (Spo
11115: Patch 203 : Réglages > Mon compagnon (départ gratuit, compag
11172: Patch 204 : sprints « ouverts » (par rangs / jusqu'au procha
11174: Patch 202 : − / + autour du temps (plein écran) : retire ou 
11187: Patch 196 : chaque appui affiche aussi le temps mis pour ce(
11210: Patch 204 : Sprint branché sur le compteur de rangs
11211: 3 modes : ⏱ temps (« j'ai une heure »), 🎯 rangs (« 17 fois p
11239: Patch 220 : rangs restants jusqu'à X cm, d'après la mesure d
11327: Le compteur du sprint (si l'affichage en est resté sur un au
11336: Objectif de rangs atteint, rang spécial (alerte + pause auto
11377: Choix de la durée, dans la fenêtre flottante
11400: Patch 195 : récap de fin de sprint (arrêté ou terminé) : cor
11403: Compteur de rangs (Répétitions) qui correspond au projet : s
11514: Patch 121 : fenêtre flottante du Sprint (compagnon + chrono)
11516: Patch 198 : dans le plein écran du Sprint, choix entre le co
11530: Patch 203 : onglet Soins (Manger/Jouer contre des 🧶, Câlin g
11553: Patch 234 : petite pelote toujours visible sur le Sprint (pl
11579: Retirer un rang compté par erreur pendant le sprint : on ann
11701: Patch 136/138 : jeu « Répétitions » (câbles, diminutions/aug
11706: Patch 139 : un rang peut cumuler plusieurs choses (câble + a
11716: Un compteur par projet : REP.key = id du projet ('' = compte
11733: Patch 205 : boutons Pelotes / PDF du WIP dans le compteur
11746: Patch 144 : « ✓ Rang fait » compte aussi dans le projet. REP
11747: Patch 238 : compteur rangé. Sur l'écran : ce qui sert en tri
11755: Patch 243 : les pelotes s'ouvrent en fenêtre, les rangs rest
11762: Patch 263 : « Plus » remplacé par « Ajouter » et « Options »
11830: Prochain rang spécial (skip = 1 : on ne regarde pas le rang 
11839: Ce qu'il faut faire sur un rang : pastilles lisibles (câble,
11845: Vue d'ensemble de la répétition : une case par rang (faits, 
11846: Patch 242 : une nouvelle étape replie celle juste avant.
11869: Modification directe d'un rang : on touche sa case, tout est
11870: Section en cours et dernier compte de mailles noté jusqu'au 
11877: Numéro affiché : repart à 1 après une étape « rs » ; REP.row
11879: Patch 240 : « Rangs » ouvre une fenêtre rien que pour ajoute
11904: Étape de patron : « un motif de L rangs, T fois », avec acti
11910: Étape sans motif enregistré : on le retrouve d'après les ran
11948: Patch 230 : rang du motif en toutes lettres (à plat : les ra
11975: Un toucher : la grille va sur l'étape en cours, sinon une ét
11994: Grille de points liée à l'étape en cours : le rang courant d
12006: Patch 206 : cocher les mailles du rang sur la grille liée, a
12007: Patch 209 : en plein écran, le compteur est organisé en ongl
12025: Patch 207 : formulaire diminutions / augmentations / rangs r
12028: Patch 212 : grille qui se dessine toute seule à partir du fo
12049: Patch 225 : augmentations / diminutions en une phrase, aperç
12116: Glisser le doigt sur les mailles pour les cocher d'un coup (
12147: Patch 236 : « + Étape » au style de la maquette (4 parties, 
12175: Numérotation choisie : « 1 » repart à 1, « z » repart à 0 (m
12222: Insère (d = 1) ou retire (d = -1) le rang à l'index « at » e
12327: ajoute une note / faute / marqueur sur le rang en cours ; co
12367: Éditeur du rang sélectionné : on peut cocher plusieurs chose
12409: Patch 211 : le compteur de rang de la fiche projet et le com
12426: Ouvrir un autre projet = afficher SON compteur (créé au beso
12632: Appui long (iPhone) ou survol : bulle d'aide des boutons [da
12661: Patch 114 : fenêtre « Classer l'épingle » (choisir directeme
13953: Support clavier Entrée/Espace sur les en-têtes de dossiers p
13962: Glisser-déposer PDF & Photos
13999: préchauffe pdf.js quand le navigateur est au repos (ouvertur
