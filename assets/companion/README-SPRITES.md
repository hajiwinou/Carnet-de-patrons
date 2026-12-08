# Sprites des compagnons — mode d'emploi

## Où mettre les fichiers
Dans ce dossier : `assets/companion/`. Rien ne casse si un fichier manque : l'appli garde les images actuelles.

## Identifiants (à utiliser dans les noms de fichiers)
ophanim · bunny (Lemon) · cat (Fibonacci) · turtle (Leto) · yarn (Lovelace) · octo (Chopard) · narwhal (Socrate) · snail (Platon) · frog (Artemis) · sheep (Diana) · button (Avicenne) · llama (Firnas) · starfish (Hypatie) · giraffe (Tesla) · dalmatian (Newton) · koala (Galilée) · crab (Curie) · kiwi (Kiwi)

## Ce qui existe déjà (ne pas renommer)
`<id>-idle.png` · `<id>-action.png` · `<id>-happy.png` · `<id>-sleep.png`
Une seule image chacun, affichée à ~96 px de haut, en pixel-art net.

## Format des nouvelles animations
- **Une image par fichier**, numérotée : `<id>-<état>-<n>.png`, par exemple `octo-tricote-1.png`, `octo-tricote-2.png`… (frames de même taille, recadrées pareil pour que le personnage ne saute pas).
- 2 à 6 images par animation, fond transparent, PNG.
- Les images défilent en boucle (4 par seconde).
- **Après avoir ajouté des fichiers, il faut les déclarer** dans la liste `SPR_ANIM` du code (par exemple `octo: { tricote: 4, ... }`) : envoie-moi simplement le zip, je m'en occupe (et du cache hors-ligne).

## États à créer (par ordre de priorité)
1. `tricote` : boucle de tricot pendant le sprint (4 images).
2. `victoire` : fête de fin de sprint (4-6 images).
3. `pret` : s'étire / attrape ses aiguilles au lancement (3-4 images).
4. `niveau` : petite danse quand tu gagnes un niveau (4 images).
5. `encourage` : petit coup de coude à mi-sprint (3 images).
6. `fatigue` : version plus mignonne du sommeil (2-3 images).
7. `signature` : l'animation spéciale propre à chaque compagnon (3-6 images).

Exemples : `octo-signature-1.png` à `-6.png` (tricote avec ses 8 bras), `yarn-signature-1.png` à `-5.png` (se déroule puis se rembobine), `cat-signature-1.png` à `-4.png` (attaque la pelote).

## Pour commencer petit
Fais d'abord `tricote` + `victoire` pour 3 ou 4 compagnons (par exemple bunny, frog, sheep, dalmatian). Le reste suivra.

## Déjà branché
**Chopard (octo)** et **Leto (turtle)** : pret, tricote, encourage, victoire, niveau, fatigue. Ils s'affichent au sprint (début, tricot, mi-parcours, victoire), au gain de niveau et quand il dort à l'accueil.
