# ARCHITECTURE — état réel (base 4.6.4, 20 novembre 2026)

## Couches
1. **Application historique** : `index.html`, `styles.css` (+ `styles-late.css`), `app.js` (IIFE, ~7 060 lignes : rendu HTML, 179 actions `data-act`, gestionnaires d'événements), `app-late.js`, `themes/`.
2. **Runtime dreamOS** (`dreamOS/`, modules ES) démarré par `dreamOS/bootstrap.js` (`DREAMOS_VERSION`) :
   - *Services communs* : `serviceRegistry`, `eventBus`, `storageManager`, `mediaManager`, `backupManager`, `aiManager`, `notificationManager`, `dialogManager`, `idGenerator`, `moduleRegistry`, `themeManager`, `actionRouter` (+ `legacyAdapter`).
   - *Modules métier* (8) : Patterns, Projects, PDF Reader, Library, Documentation, Downloads, Tools, Settings (thème). Chacun est branché par un **hôte** `window.DreamOS<X>Host` (`enabled`, `engage()`, `release()`).
3. **Service Worker** `sw.js` : cache `atelier-tricot-vN` (aujourd'hui v31), précache de tous les fichiers dreamOS.

## Principe « strangler »
`app.js` appelle le module quand son hôte est engagé, sinon exécute le code d'origine (repli). Retour arrière par drapeau d'URL : `?<module>=legacy` (ex. `?projects=legacy`). Aucun format de données ni de sauvegarde n'est modifié par ces étapes.

## Propriété des données (jalon 4)
- Le magasin d'un module **adopte le même tableau** que `app.js` (même référence) et le modifie sur place ; l'écriture physique reste `keep()` (+ miroir IndexedDB) passée en paramètre.
- `app.js` n'écrit une ressource que par **une porte unique** (fonctions `docs*`, `ideas*`, `boards*`, `grids*`, `projects*`, `pj*`, `pjm*`…). Des tests statiques échouent à toute écriture directe hors de ces blocs.
- Médias : passerelles `newId` / `put` / `discard` / `referenced` par module (préfixes `docm_`, `ideam_`, `pjc_`/`pjp_`/`pji_`).

## Points d'entrée
- Démarrage : `index.html` → `app.js` + `dreamOS/bootstrap.js` (module ES).
- Événements utilisateur : `actionRouter` + gestionnaires `data-act` de `app.js`.
- Tests : `node tests/<fichier>.test.mjs` (voir PROJECT-STATUS.md).

## Hors périmètre actuel
Desktop Engine / Bureau (fenêtres multiples, launcher, taskbar) : **non construit**, à ne construire que si les maquettes UX/UI le montrent et si la nécessité est confirmée.
