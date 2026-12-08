# Patch 132 — Mon compagnon : soins + dialogue (cache v157)
- Accueil, section « Mon compagnon » : écran avec le compagnon, 3 jauges (Repas, Joie, Tendresse) et boutons Manger / Jouer / Câlin. Chaque soin donne +30 sur sa jauge, le compagnon réagit (animation, emoji, phrase).
- Les jauges baissent avec le temps (repas −4/h, joie −3/h, tendresse −2/h, max 48 h d'absence comptées) mais ne descendent jamais sous 10 : il boude, il ne risque rien. Jouer demande de ne pas avoir trop faim ; manger/jouer/câlin refusés gentiment si la jauge est pleine. La nuit (23 h–6 h) il dort.
- Boîte de dialogue à côté : un historique par compagnon (40 derniers messages), réponses selon des mots-clés, plainte de temps en temps si une jauge est basse, phrases « dodo » la nuit.
- Personnalités : `assets/companion/personnalites.json` (mode d'emploi dans `_aide`). Section `defaut` pour tous, une section par compagnon qui la complète. Une liste vide = on utilise `defaut`. Un repli est aussi intégré dans le code si le fichier est introuvable. Chopard est un EXEMPLE à remplacer.
- Stockage : localStorage `knitos.pal`. Code : `app-src/ui.js` (bloc Patch 132) et `app.js`. Styles : `theme/components.css`.
