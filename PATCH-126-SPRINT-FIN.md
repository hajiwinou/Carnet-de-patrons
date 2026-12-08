# Patch 126 — Sprint : musique + fenêtre de fin (cache v151)
- Fin naturelle d'un sprint : la musique « Dreams Beyond Reality » (Djovan) se joue (`assets/sprint-fin.mp3`, fondu final) et la fenêtre reste affichée : « Sprint terminé 🎉 », rangs tricotés, « Recommencer » (→ choix de la durée) ou « Non merci » (✕). Fermer coupe la musique.
- « Arrêter » en cours de sprint : inchangé (pas de musique).

# Patch 127 — Musique de fin au choix (cache v152)
- Réglages › « Musique de fin de sprint » : Dreams Beyond Reality, Prélude (Chopin), Ma musique (import audio ≤ 15 Mo, gardé dans IndexedDB), Aucune ; bouton Écouter/Stop.
- Code dans `app-src/ui.js` ; le panneau est appelé dans `viewSettings` (app.js uniquement : `settings.js` n'était pas dans le zip → y ajouter `sprMusicPanel()` si reconstruction).
