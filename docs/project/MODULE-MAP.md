# MODULE-MAP — modules, responsabilités et propriétaires des données (base 4.6.4)

Légende : **module** = écrit la donnée (magasin / commandes) ; **legacy** = encore écrite directement par `app.js`.

| Module | Données possédées (état) | Reste en legacy |
|---|---|---|
| Documentation | `carnet.docs` (4.1), médias `docm_*` (4.2) | — |
| Library | `carnet.ideas`, `carnet.boards` (4.3), médias `ideam_*` | — |
| Tools | `carnet.grids` + valeurs d'interface (`chart`, `r3`, `rowStep`, `scratchpad`) (4.4) | chrono / rangs : repli `workAt` côté Tools |
| Downloads | `carnet.igApi` (endpoint / clé) (4.5) | — |
| Projects | liste `carnet.projects` + `pjStage`, `migPj` (4.6a) ; médias `pjc_/pjp_/pji_` (4.6b) ; journal, photos, couverture, inspiration (4.6c) ; champs, fils, couleurs prévues, objectif (abandon), rangs au total, simulation (4.6d) ; création, étape, drapeaux de l'île, liens patrons (4.6e) | migrations au chargement ; création d'un objectif (`askGoal`) ; reprise de 4.6c/Patterns pour la fiche WIP **à arbitrer** |
| Patterns | *aucune encore* | patrons, dossiers, doublons, import PDF, appels IA ; restauration de sauvegarde (écriture groupée de blobs) |
| PDF Reader | *aucune encore* (positions, marques) | tout, via `carnet.vrcPos`, `vmark.*`, `vsm.*`, `vpos.*`, `vhl.*` |
| Settings | thème via `themeManager` | `ui`, `opts`, `ai`, `pwHash`, `lastBackup`, fonds `wp_*` |

## Dépendances entre modules
- PDF Reader **n'est jamais propriétaire** du compteur de rangs : il le pilote via Projects.
- Les inspirations d'un projet (`pji_*`) restent liées à Projects, même quand elles pointent une idée de Library.
- Suppression d'un patron : Patterns décide, Projects détache les liens (`unlinkPattern` / `relinkPattern`).

## Fichiers par module
`dreamOS/<module>/<module>-host.js` (branchement), `-engine.js` (logique pure), `-store.js` (données), `-media.js` (médias), `projects-commands.js` (modifications d'un projet). Manifeste : `dreamOS/modules/manifest.js`.
