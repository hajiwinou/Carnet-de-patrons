# PATCH 167 : Le Fil manquant, refaire + UI/UX

Fichiers : `histoire.js`, `sw.js` (cache v194). Sauvegarde `knitos.story2` : nouveau champ `hist` (ajouté tout seul, ancienne partie conservée).

- Barre toujours visible : Histoire, Dossier (pastille du nombre de nouveaux indices), Contacts, Retour, Options.
- ↶ Retour : défait le dernier choix (40 pas). Les 🧶 déjà payées restent payées.
- ⚙️ Options : ↺ Reprendre l'enquête au début (garde dossier, contacts, fins, achats, annulable avec ↶), ⏮ Revoir le prologue, 🗑️ Tout effacer (double confirmation).
- Aide « Tu es bloquée ? » quand tous les choix sont verrouillés (preuves manquantes ou pelotes), avec Retour et Options.
- Mise en page : en-tête fixe avec ✕ Fermer, boutons de 52 px minimum, choix verrouillés en pointillés, texte plus grand, titre « Que fais-tu ? », retour en haut de page à chaque choix, fin d'histoire avec bouton principal clair.
Limite : testé sur Chromium 390 px, pas sur iPhone/Safari ; les pelotes dépensées ne sont jamais rendues.
