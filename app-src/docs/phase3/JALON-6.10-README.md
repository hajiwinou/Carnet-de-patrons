# Jalon 6.10 — Plusieurs PDF par patron
**Donnée (validée avec toi)** : `p.source.docs = [{ id, name }]`, en plus du PDF principal `p.source.pdf` (inchangé, rien à migrer). `id` = identifiant de média `pdf_…` dans le stockage existant.
- Fiche patron > PDF : bloc « Autres documents » (Ajouter un document PDF, Ouvrir, Renommer, Retirer).
- Lecteur : si le patron a d'autres documents, le titre devient « Titre · patron principal ▾ » ; un clic ouvre « Quel document ouvrir ? ». Repères, surlignages et marqueurs sont gardés séparément par document (le patron principal garde les siens).
- Patterns : commandes `addDoc / renameDoc / removeDoc` ; `media.referenced` inclut les documents (sauvegarde ZIP via le préfixe `pdf_`, nettoyage des médias, suppression du patron, récupération locale).
Actif dans toutes les présentations (donnée, pas seulement l'aperçu). 5.30.0, cache v76.
Non fait : texte du patron et miniature restent ceux du PDF principal ; l'IA lit seulement le principal.
À tester par toi : ajouter un vrai PDF, l'ouvrir via le sélecteur, sauvegarde ZIP puis restauration.
