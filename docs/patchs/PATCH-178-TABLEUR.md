# Patch 178 — Tableur → formulaire (patrons « sur mesure »)

- `tableur.js` (chargé à la demande) : lit un .xlsx/.xls/.ods (ou un .zip qui en contient un) avec SheetJS, détecte les cases à remplir (cellules non calculées référencées par des formules, avec un libellé) et les résultats (cellules de formule avec libellé), puis recalcule en direct avec HyperFormula 2.7.1 (licence GPL-3.0, voir `vendor/HYPERFORMULA-LICENSE.txt`).
- Aucune formule d'autrice n'est copiée dans l'appli : le fichier de l'utilisatrice est stocké dans IndexedDB (`xls_<idPatron>`), donc inclus dans les sauvegardes Dropbox / PC.
- Projet : bouton « 📊 Tableur / formulaire » + chiffres enregistrés dans `pr.sheet`; le patron garde les derniers chiffres (`p.sheetLast`, affichés sur la fiche et le projet).
- Fiche « À savoir sur Roshni Brooks (@madeby.rosh) » ; `guessAuthor` reconnaît madeby.rosh.
- sw.js : cache v220, `tableur.js` en précache (vendor/ mis en cache à la première utilisation).
