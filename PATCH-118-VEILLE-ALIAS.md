# Patch 118 — Veille : les créatrices favorites retrouvent leurs nouveautés (cache v143)
- **Cause de la section vide** : la bibliothèque stocke le nom lu dans les PDF (« My Favourite Things Knitwear », « SANDOK »…), la veille écrivait « MFTK », « Tuva Sandok » : le filtre des favorites ne reconnaissait jamais rien.
- `tools/veille-sources.json` : champ `alias` par créatrice (autres façons d'écrire son nom). `tools/veille.mjs` copie ces alias dans chaque nouveauté de `nouveautes.json`.
- App : `kxNewsFav` compare le nom ET les alias aux favorites (égalité, ou l'un contient l'autre à partir de 4 lettres).
- App : sous la section, « Pas encore dans la veille : … » liste les favorites sans source (lit `tools/veille-sources.json`).
- Pour ajouter une créatrice : une ligne dans `tools/veille-sources.json` (`nom`, `type` shopify / ravelry / rss, `url`, `alias`). Aucune source n'a pu être testée en réseau réel ici.
- Tests : 55/55 hors parcours navigateur.
