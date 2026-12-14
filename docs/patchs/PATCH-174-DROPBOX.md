# PATCH 174 - Sauvegarde automatique Dropbox
Réglages > « Sauvegarde automatique (Dropbox) ». Connexion une seule fois (clé d'app Dropbox + code), ensuite l'appli envoie toute seule ~25 s après chaque modification : /data.json (patrons, projets, idées, dossiers, grilles, docs, vœux, tableaux…), /types.json et /blobs/<fichier> (photos, PDF ; seuls les fichiers nouveaux ou modifiés sont renvoyés).
- Boutons : Sauvegarder maintenant, Restaurer depuis Dropbox (fusion, ne supprime rien), Déconnecter, case « automatique ».
- Permissions Dropbox à cocher : files.metadata.read, files.content.read, files.content.write (app de type « App folder »).
- Connexion par code (sans redirection) pour marcher aussi depuis l'icône de l'écran d'accueil iPhone.
- Les clés IA et le jeton Dropbox ne sont jamais envoyés. Jeton stocké dans localStorage `carnet.dbx`.
- La date de dernière sauvegarde met aussi à jour le rappel de sauvegarde ZIP.
- Limites : pas de synchro temps réel entre deux appareils (la restauration fusionne) ; l'envoi se fait appli ouverte.
Cache v212.

## 174b - Dropbox presque plein
- Les données (data.json) partent en premier, avant les photos/PDF.
- Choix « Que sauvegarder ? » : Tout / Données et photos (sans PDF) / Données seulement. Taille des PDF et photos affichée.
- Si Dropbox est plein : message clair, nouvel essai dans 1 h seulement. Cache v214.

## 174c - Sauvegarde sur mon PC
Nouveau : cible « Mon PC » (serveur Node sans dépendance `pcsrv/`, exposé en HTTPS par Tailscale). Mêmes fonctions que Dropbox (auto, maintenant, restaurer, choix du contenu), sans limite d'espace. Mot de passe obligatoire, origine limitée à hajiwinou.github.io, 40 anciennes versions de data.json conservées. Cache v215.
