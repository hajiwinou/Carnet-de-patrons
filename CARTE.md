# Carte de app.js (patch 269)
Ligne : sujet. Lire seulement la zone utile.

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
595: Réglages (Jalon 4.9a) : module engagé → il écrit lui-même le
603: Valeurs des réglages (Jalon 4.9b) : module engagé → commande
636: dreamOS 4.1 : quand le module Documentation est engagé, il e
649: dreamOS 4.2 : mêmes règles pour les médias d'articles (docm_
654: dreamOS 4.3 : Library devient l'autorité d'écriture des idée
679: dreamOS 4.5 : Downloads devient l'autorité d'écriture de la 
682: dreamOS 4.4 : Tools devient l'autorité d'écriture des grille
698: OmniRoute : configuré dès qu'une adresse est saisie (la clé 
713: ChatGPT : clés essayées une par une. Gemini plein ou en pann
751: Application dynamique du Thème, Couleurs, Police & Fond d'éc
868: Fond d'écran personnalisé (bloc historique déplacé tel quel,
892: Verrou de l'application (PBKDF2 + sel)
908: Anciens formats (SHA-256 simple, hash de secours) : lus une 
1041: dreamOS: bibliothèque d'icônes pixel-art intégrée (aucun fic
1043: Icônes pixel-art DreamOS dédiées aux catégories de patrons e
1096: Persistance
1208: Fenêtres intégrées (remplacent prompt / confirm du navigateu
1245: Patch 208 : questionnaire de projet (rayures, dentelle, câbl
1275: Suppressions annulables
1343: Traitement du texte & Chunks
1372: dreamOS 3.8 : le moteur pur de Patterns (nettoyage de texte,
1376: dreamOS 4.7a : liste des patrons et des dossiers = magasin d
1405: dreamOS 4.7b : médias de patrons (pdf_ / th_ / img_) = passe
1411: Plusieurs PDF : p.source.docs = [{ id, name }] en plus du pa
1430: dreamOS 4.7c : modifications directes d'un patron = commande
1555: PDF & Images
1636: Moteur Multi-IA
1646: Limite Gemini : délai conseillé (limite par minute) et limit
1863: Heuristiques & Contrôles
1897: Projets
1901: dreamOS 4.6a : Projects devient l'autorité d'écriture de la 
1923: dreamOS 4.6b : même règle pour les médias de projets (pjc_ /
1929: dreamOS 4.6c : modifications du journal, des photos et de la
1947: ---- Notes vocales du journal (patch 85) : on MAINTIENT le b
2009: J-04 : médias d'une entrée en cours de modification. Les ret
2034: Enregistre la note prête (s'il y en a une) et la rattache à 
2081: dreamOS 3.9 : le moteur pur de Projects (étape, fils et pelo
2115: Couverture : 1) la première page du PDF si on l'a choisie, 2
2152: Au passage « En attente » → WIP : les pelotes prévues devien
2188: Ordre manuel (Classer) : pr.order (nombre) ; sans ordre -> a
2245: Patch 182 : plusieurs modes d'affichage des projets (liste, 
2293: v32 : journal daté, fils multiples, statistiques configurabl
2362: v33 : WIP island
2363: Pour ajouter un animal : ajouter une ligne { id, name, img }
2375: WIP island masqué pour l'instant : tous les WIP restent dans
2398: Appelée juste avant qu'une modification fasse sortir un WIP 
2459: Chronomètre
2460: dreamOS 3.5 : logique du chronomètre et du compteur déléguée
2475: Patch 187 : un chrono par partie. pr.timer = chrono affiché 
2515: Dernier signe d'activité depuis le démarrage du chrono : der
2553: appui en dehors de la barre : le menu se ferme
2572: Aiguilles
2612: Projets terminés : infos figées + notes en étoiles
2650: Couleurs de fil : on choisit au lieu d'écrire
2704: Inspiration d'un projet (tableau façon Pinterest)
2814: Choix du patron : liste déroulante avec une case de recherch
2847: Matériel & finitions (champs optionnels : pr.extras {zip,btn
2875: WIP : bloc repliable (fermé par défaut) = zip, boutons, fils
2888: Gauge (champ optionnel pr.gauge {pat:{st,r}, me:{st,r}}) ; p
2917: Sections repliables : S.pjFold[id] (true = ouverte). open = 
2925: Patch 142 : sélecteur de taille à onglets (Patron / Lettres 
2950: Aiguilles multiples (patch 113) : pr.needleList = [{size, ty
2966: Compteurs supplémentaires (champ optionnel pr.counters : [{i
2990: Fenêtres du projet (couverture, chrono, compteurs) : S.pjPop
3007: Tableur → formulaire (tableur.js, chargé à la demande)
3020: Exporter un lot de patrons pour les envoyer à Claude (zip : 
3173: Patch 195 — relations de la fiche patron : projets liés + au
3232: Auteurs connus
3262: Doublons
3335: « Copyright », « All rights reserved »… ne sont pas des aute
3421: Extraction IA
3721: Import PDF, Miniatures et Visionneuse
3896: dreamOS 3.10 : les calculs purs du lecteur PDF (page courant
3899: Données du lecteur (Jalon 4.8) : module engagé → écriture et
3988: Rotation des pages (⟲ ⟳) : mémorisée par patron, s'ajoute à 
4080: Objectif de rangs (compteur précis)
4158: Compteur de rangs sur le PDF
4179: l'ancien bouton « Recentrer le compteur » de l'en-tête a été
4423: Zoom (pincement / Ctrl+molette / boutons sur PC)
4468: Page figée sur iPhone : pas de zoom de la page par pincement
4471: Écran allumé pendant la lecture
4482: Repère du rang, surlignage, mode sombre
4592: Export & Sauvegarde
4997: Outils Tricot : 1) Calculateur de Rangs Raccourcis & 2) Conv
5060: Patch 145 : assistant « normes » des rangs raccourcis
5064: lv : [libellé, cm conseillés, repère mini, repère maxi]
5210: ---- Outil : patron sur mesure depuis une photo ----
5241: ---- Outil : grilles de points ----
5312: Patch 230 : éditeur simplifié (gomme, glisser pour peindre, 
5374: Outil : vidéo Instagram -> MP4 (via un service compatible Co
5380: dreamOS 3.7 : la logique réseau de l'outil (client Cobalt) e
5382: Adresse Tailscale sans port = serveur de sauvegarde : Cobalt
5512: Notes de WIP depuis les outils
5572: Outil : calculatrice
5724: Boutons − / + autour des champs numériques (maquette, règles
5726: Outil « À partir d'une ébauche » (tool-ebauche.js), chargé à
5785: Outil « Photos Instagram » (tool-photos.js), chargé à la pre
5804: Patch 146 : outils en feuille, raccourcis du projet, notes d
5814: Page entière : outils de création (ébauche, photo, grilles, 
5836: --- Échantillon du projet → outils ---
5843: Remplit l'outil avec la gauge du projet (la mienne d'abord, 
5871: --- Feuille d'outil ---
5944: --- Hub « Outils » : grandes cartes par intention, favoris é
5979: Onglet Documentation (Blog Multimédia)
5980: dreamOS 3.11 : la logique pure de Documentation (brouillon, 
5983: Patch 189 : journal façon bullet journal, cartes de tarot, c
5999: Patch 190 : pages bujo du Journal (Level 10 Life, habitudes,
6015: Restauration : on ajoute ce qui manque, sans écraser ce qui 
6016: Fusion générique : le local gagne sur les valeurs simples ; 
6045: Level 10 en bocaux : le bocal se remplit d'étoiles (10 tranc
6052: Habitudes en barres (style « besoins ») : jours faits / jour
6060: Patch 191 : mood tracker, un style au choix par mois. Nouvea
6100: Patch 192 : éprouvettes, microbes, clavier, ciel étoilé, pla
6124: Patch 195 : jus d'orange, néon diner, boulangerie.
6136: Patch 196 : Sims, sushi, Mario, potions.
6288: Ce qui s'est passé un jour : articles du blog + entrées du j
6347: Onglet Idées (Tableau Pinterest + Bloc-note rapide)
6394: dreamOS 3.6 : recherche, filtres d'épingles et de documentat
6491: Plein écran : glisser pour changer de photo, pincer pour zoo
6654: Onglet Réglages (Apparence, Police, Fond d'écran, Sécurité, 
6798: Composants existants (Patrons, Fiche, Ajout)
6817: Aperçu Bliss : fenêtre des maquettes PC (barre de titre colo
6861: Jalon 5.5a : lecteur PDF en aperçu Bliss. Même éléments (mêm
7132: « À classer » = les patrons sans dossier. Toujours la premiè
7151: ---- Accueil de la bibliothèque : récents + 4 gros boutons ;
7300: Rangement des patrons en swipant (patch 96) : le jeu « Paper
7304: Valeurs affichées sur le dossier : celles du patron, ou cell
7307: Les patrons d'un même auteur (ou d'une même pièce) se suiven
7320: Deux tampons par dossier : AUTEUR et PIÈCE. Le tampon AUTEUR
7331: Le dossier est rangé dès que chaque case renseignée est tamp
7342: Droite = ranger : pose les deux tampons d'un coup (les cases
7397: Rangement IA avec Gemini (patch 170)
7416: IA au choix pour le rangement et le centre de laine
7464: Un appel IA avec petites attentes automatiques (limite par m
7527: Étape 2 : trouver l'auteur et la pièce (fiche, sinon heurist
7807: Sauvegarde automatique Dropbox (patch 174)
7998: Pin Papers : rangement des épingles
8095: Barre du jeu (patch 107) : une seule ligne compacte (retour,
8104: Envol de la carte quand on appuie sur un bouton (comme au gl
8178: Glisser l'image : droite = ranger, gauche = plus tard (souri
8226: Patron Match (patch 169) : jeu « Tinder » de la Bibliothèque
8238: Fil en stock : pour l'instant un simple repère à toucher sur
8251: Patrons proposés selon les réglages ; « ignore » = ensemble 
8348: ---- Duels : insertion dichotomique. Deux étages (super like
8389: ---- Projets « En attente » depuis le classement ----
8392: ---- Actions ----
8478: Envol de la carte (boutons et clavier) : même mouvement que 
8496: ---- Vues ----
8530: Couverture + photos du résultat tricoté (5 au plus) : on les
8661: Petite carte dans la Bibliothèque : le prochain patron du de
8670: Make 9 (patch 215) : grilles 3×3 personnalisables
8694: Suggestions Patron Match : le dernier classement, sans les t
8767: Bandeau « Mes Make 9 » en tête des projets en attente + filt
8774: Bouton « 🎯 » du Patron Match : ajoute / retire un patron du 
8844: Glisser la carte (↑ → ← ↓) et glisser entre deux patrons en 
8918: Wishlist (patch 97) : cœur à côté des favoris, deux rubrique
8978: Centre de laine + patrons combinés (patch 178)
8979: Patrons combinés : dans la boîte « Patron lié », modifiables
9010: Centre de laine + mode développeur (patch 232)
9030: src : chemin du site, ou clé « yarn_… » d'une photo stockée 
9045: Miniature = gros plan du centre de la grande photo.
9094: Accueil laine, stock et menu (patch 248)
9102: Déduit du stock les pelotes comptées depuis la dernière fois
9125: Code-barres : lu sur l'appareil ; l'étiquette inconnue est l
9158: Remplir la fiche projet avec les infos d'une laine du centre
9172: Recopie dans la fiche ce qui a été rangé sur le patron lié ;
9307: Centre de laine : aide Gemini + export (patch 245)
9313: Ajoute sans rien écraser : complète les vides et les nouvell
9337: Capture d'écran : Gemini repère les laines et les couleurs, 
9447: Au premier affichage : reprend le laines.json publié avec le
9577: Patch 187 : Défi tricot (finir un WIP endormi, ou mesurer sa
9632: Sets de WIP (patch 97) : un set = un nom + des WIP (champ « 
9639: Patch 107 : en mode « Lier en set », on touche directement l
9928: Patch 185 : éditeur de patron v2 (stylet, pages, polices, co
10079: ---- Stylet : saisie ----
10145: ---- Export : page en image (modèle + texte + dessin) ----
10350: Événements
10357: knittingOS (patch 94) : accueil, menu « + », veille des nouv
10421: Patch 116 : accueil vivant (pastilles cliquables, Reprendre,
10429: Patch 203 : un seul compagnon gratuit (celui de départ, modi
10533: Patch 117 : Nouveautés interactives + compagnon dans le Spri
10545: Une boutique publie souvent un produit par langue (« Isa Ves
10618: Patch 143 : accueil allégé — « Reprendre » juste sous l'en-t
10619: Patch 162 : « Le Fil manquant » en carte visible sur l'accue
10699: Patch 108 : Sprint tricot (WIP). Durée choisie → compte à re
10702: Patch 130 : animations des compagnons. Images numérotées ass
10734: Patch 129 : jeu — XP, niveaux, pelotes 🧶. Gagnés en tricotan
10764: Patch 132 : Mon compagnon — console tamagotchi (soins, humeu
10924: Patch 150 : mode histoire (histoire.js), chargé à la premièr
10956: Patch 198 : l'histoire s'ouvre aussi dans le plein écran du 
10997: Patch 127 : musique de fin au choix (Réglages) : dreams | ch
11007: Patch 239 : ne plus couper la musique des autres applis (Spo
11011: Patch 203 : Réglages > Mon compagnon (départ gratuit, compag
11068: Patch 204 : sprints « ouverts » (par rangs / jusqu'au procha
11070: Patch 202 : − / + autour du temps (plein écran) : retire ou 
11083: Patch 196 : chaque appui affiche aussi le temps mis pour ce(
11106: Patch 204 : Sprint branché sur le compteur de rangs
11107: 3 modes : ⏱ temps (« j'ai une heure »), 🎯 rangs (« 17 fois p
11135: Patch 220 : rangs restants jusqu'à X cm, d'après la mesure d
11223: Le compteur du sprint (si l'affichage en est resté sur un au
11232: Objectif de rangs atteint, rang spécial (alerte + pause auto
11273: Choix de la durée, dans la fenêtre flottante
11296: Patch 195 : récap de fin de sprint (arrêté ou terminé) : cor
11299: Compteur de rangs (Répétitions) qui correspond au projet : s
11410: Patch 121 : fenêtre flottante du Sprint (compagnon + chrono)
11412: Patch 198 : dans le plein écran du Sprint, choix entre le co
11426: Patch 203 : onglet Soins (Manger/Jouer contre des 🧶, Câlin g
11449: Patch 234 : petite pelote toujours visible sur le Sprint (pl
11475: Retirer un rang compté par erreur pendant le sprint : on ann
11597: Patch 136/138 : jeu « Répétitions » (câbles, diminutions/aug
11602: Patch 139 : un rang peut cumuler plusieurs choses (câble + a
11612: Un compteur par projet : REP.key = id du projet ('' = compte
11629: Patch 205 : boutons Pelotes / PDF du WIP dans le compteur
11642: Patch 144 : « ✓ Rang fait » compte aussi dans le projet. REP
11643: Patch 238 : compteur rangé. Sur l'écran : ce qui sert en tri
11651: Patch 243 : les pelotes s'ouvrent en fenêtre, les rangs rest
11658: Patch 263 : « Plus » remplacé par « Ajouter » et « Options »
11726: Prochain rang spécial (skip = 1 : on ne regarde pas le rang 
11735: Ce qu'il faut faire sur un rang : pastilles lisibles (câble,
11741: Vue d'ensemble de la répétition : une case par rang (faits, 
11742: Patch 242 : une nouvelle étape replie celle juste avant.
11765: Modification directe d'un rang : on touche sa case, tout est
11766: Section en cours et dernier compte de mailles noté jusqu'au 
11773: Numéro affiché : repart à 1 après une étape « rs » ; REP.row
11775: Patch 240 : « Rangs » ouvre une fenêtre rien que pour ajoute
11796: Étape de patron : « un motif de L rangs, T fois », avec acti
11802: Étape sans motif enregistré : on le retrouve d'après les ran
11840: Patch 230 : rang du motif en toutes lettres (à plat : les ra
11867: Un toucher : la grille va sur l'étape en cours, sinon une ét
11886: Grille de points liée à l'étape en cours : le rang courant d
11898: Patch 206 : cocher les mailles du rang sur la grille liée, a
11899: Patch 209 : en plein écran, le compteur est organisé en ongl
11916: Patch 207 : formulaire diminutions / augmentations / rangs r
11919: Patch 212 : grille qui se dessine toute seule à partir du fo
11940: Patch 225 : augmentations / diminutions en une phrase, aperç
12007: Glisser le doigt sur les mailles pour les cocher d'un coup (
12038: Patch 236 : « + Étape » au style de la maquette (4 parties, 
12066: Numérotation choisie : « 1 » repart à 1, « z » repart à 0 (m
12113: Insère (d = 1) ou retire (d = -1) le rang à l'index « at » e
12218: ajoute une note / faute / marqueur sur le rang en cours ; co
12258: Éditeur du rang sélectionné : on peut cocher plusieurs chose
12300: Patch 211 : le compteur de rang de la fiche projet et le com
12317: Ouvrir un autre projet = afficher SON compteur (créé au beso
12520: Appui long (iPhone) ou survol : bulle d'aide des boutons [da
12549: Patch 114 : fenêtre « Classer l'épingle » (choisir directeme
13841: Support clavier Entrée/Espace sur les en-têtes de dossiers p
13850: Glisser-déposer PDF & Photos
13887: préchauffe pdf.js quand le navigateur est au repos (ouvertur
