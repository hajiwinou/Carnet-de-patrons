# Inventaire app.js (généré — Phase 3.0)

- sha256 : `2cd81fc3dd973243…` · 7800 lignes · 725 déclarations de fonctions (681 de premier niveau)
- Répartition heuristique par plage de lignes (voir `RANGES` dans tools/audit-app.mjs).

| Module cible | Fonctions | Lignes | Appels vers d'autres modules |
|---|---:|---:|---:|
| engine:event-handlers | 56 | 1925 | 359 |
| projects | 138 | 771 | 65 |
| pdf-reader | 40 | 578 | 104 |
| tools | 33 | 573 | 27 |
| patterns:views | 38 | 515 | 41 |
| patterns:fiche-ai | 62 | 502 | 98 |
| service:backup | 36 | 397 | 43 |
| library | 25 | 284 | 19 |
| service:media | 5 | 237 | 1 |
| service:storage | 8 | 223 | 0 |
| service:ai | 51 | 203 | 19 |
| settings | 11 | 196 | 28 |
| core:loader | 5 | 183 | 0 |
| patterns:import-text | 37 | 157 | 25 |
| patterns:import-pdf | 18 | 154 | 9 |
| downloads | 7 | 141 | 39 |
| settings:theme | 64 | 135 | 21 |
| settings:lock | 5 | 126 | 2 |
| patterns:delete-folders | 13 | 118 | 6 |
| legacy:bridge | 4 | 113 | 22 |
| documentation | 8 | 95 | 8 |
| core:utils | 2 | 56 | 7 |
| service:notifications | 10 | 43 | 0 |
| service:dialogs | 3 | 41 | 0 |
| patterns:schema | 2 | 23 | 0 |

## Gestionnaires d'événements globaux
- l.949 `#unlockBtn` · click
- l.950 `#unlockInput` · keydown
- l.1084 `document` · visibilitychange
- l.1168 `#dlg` · click
- l.1169 `document` · keydown
- l.1850 `document` · pointerdown
- l.1852 `document` · contextmenu
- l.1853 `document` · keydown
- l.1854 `document` · keyup
- l.3904 `#vscroll` · pointerdown
- l.3966 `document` · visibilitychange
- l.4041 `#vscroll` · click
- l.5135 `document` · keydown
- l.5509 `document` · keydown
- l.6469 `document` · input
- l.6589 `document` · keydown
- l.6601 `document` · click
- l.6605 `document` · input
- l.6797 `document` · change
- l.6998 `document` · toggle
- l.7003 `document` · click
- l.7634 `document` · keydown
- l.7643 `document` · dragover
- l.7647 `document` · dragleave
- l.7651 `document` · drop

## Actions du gestionnaire de clic (213 distinctes ; classement heuristique par nom puis par appel, à valider)
- **tools** (19) : kxSortStart, kxSortFix, kxSortPick, kxSortSkip, kxSortNext, kxSortQuit, kxGoSort, stepNum, toolSub, kcKey, gridSave, gridSaveNew, gridNew, gridOpen, gridDel, gridPng, ctool, cclear, resultPhoto
- **patterns** (17) : kxWrBg, kxWrSec, kxWrClear, kxWrSave, undoDel, dupBoth, dupNo, dupBack, dupAllBoth, dupAllNew, dupAllOld, dupKeepOld, dupKeepNew, delF, autoAuthor, autoGarment, delYes
- **navigation/engine** (10) : kxAdd, kxAddClose, kxAddPdf, kxAddWrite, kxNews, tab, open, back, grp, cancel
- **dialogs** (2) : dlgYes, dlgNo
- **downloads** (6) : igGo, igNew, igDevice, igDoc, igPick, igTest
- **projects** (65) : goPj, pjStage, tmToggle, tmReset, tmLog, islandBack, rate, islandReasonsToggle, colorOpen, colorSet, inspoFromIdeas, inspoPickDone, inspoPickCancel, inspoDel, newPj, newProjFor, openPj, pjCInc, pjCDel, pjCAdd, pjExtra, pjFinTog, pjFin, pjRateTog, pjTag, pjCoverTog, pjFold, pjTabSet, pjSize, pjRedo, pjRank, pjMove, pjQuick, pjStep, undoPj, pjRows, pjGoal, pjXSet, pjGoalDrop, devAge, devReset, islandOpen, islandClose, islandAck, pjEditEntry, pjEditCancel, pjEditSave, yarnInc, yarnAdd, yarnDel, pjAddNote, pjAudRedo, pjAudDel, pjDelEntry, pjDelEntryNo, pjDelEntryYes, pjCar, pjPhotoDel, pjCoverDel, patPickOpen, patPickSet, pjDel, pjDelNo, pjDelYes, stage
- **library** (17) : ideaBoard, pinMore, pinSelMode, pinPick, pinPickAll, pinPickNone, pinBulk, pinBoards, boardNew, boardRen, boardDel, lightbox, lbClose, lbPrev, lbNext, ideaAdd, ideaDel
- **indéterminé** (30) : plannedColorAdd, plannedColorDel, coverPick, rgRun, cell, toggleGrp, collapseAll, expandAll, clearWallpaper, setPw, removePw, copySr, undoStage, fileAuthor, dupOk, chip, paste, favAuth, tnSave, favPat, addF, renSave, viewPdf, viewDoc, vdocs, vdocClose, vdoc, addOpt, delPhoto, file
- **settings** (8) : testAi, dreamPal, setAccent, resetColors, lockNow, themePick, fullBackup, zip
- **documentation** (7) : docFind, docCat, docSearch, docToggleEditor, docSave, docDel, docRen
- **service** (4) : folderOpen, a11ySize, a11yTog, delOpt
- **engine** (14) : folderBack, secAll, fStatus, fStage, bkHide, fDiff, resetFilters, toggleEdit, setActiveSize, tv, renF, renCancel, delAsk, delNo
- **pdf-reader** (14) : sub, vclose, vzoomin, vzoomout, vmark, vhl, vsm, pdfNoteClear, pdfNoteSave, aiFill, aiRe, aiVisual, aiPhoto, aiRead

## Préfixes d'identifiants média réellement utilisés
`docm_`, `f_`, `ideam_`, `wp_`

## Préfixes d'identifiants métier (`id: 'x' + uid()`)
`c`, `d`, `e`, `i`, `j`, `pc`, `sm`, `y`

## Clés carnet.*
- `carnet.a11y` (3 occ.)
- `carnet.ai` (2 occ.)
- `carnet.boards` (2 occ.)
- `carnet.chart` (8 occ.)
- `carnet.collapsed` (4 occ.)
- `carnet.docs` (3 occ.)
- `carnet.favAuthors` (2 occ.)
- `carnet.folders` (3 occ.)
- `carnet.grids` (3 occ.)
- `carnet.group` (2 occ.)
- `carnet.ideas` (2 occ.)
- `carnet.igApi` (2 occ.)
- `carnet.lastBackup` (2 occ.)
- `carnet.migPj` (2 occ.)
- `carnet.opts` (2 occ.)
- `carnet.patterns` (4 occ.)
- `carnet.pjStage` (3 occ.)
- `carnet.projects` (3 occ.)
- `carnet.pwFail` (1 occ.)
- `carnet.pwHash` (2 occ.)
- `carnet.r3` (2 occ.)
- `carnet.rowStep` (2 occ.)
- `carnet.scratchpad` (4 occ.)
- `carnet.theme` (1 occ.)
- `carnet.themeId` (2 occ.)
- `carnet.toolRecent` (2 occ.)
- `carnet.ts` (4 occ.)
- `carnet.ui` (5 occ.)
- `carnet.vhl.` (2 occ.)
- `carnet.vmark.` (3 occ.)
- `carnet.vpos.` (3 occ.)
- `carnet.vrcMin` (3 occ.)
- `carnet.vrcPos` (6 occ.)
- `carnet.vsm.` (2 occ.)

## Fonctions les plus volumineuses
- `kxAct` l.6590 · 1098 lignes · engine:event-handlers
- `resolveLazyMedia` l.259 · 173 lignes · service:media
- `keep` l.440 · 146 lignes · service:storage
- `needZip` l.50 · 145 lignes · core:loader
- `viewSettingsRaw` l.5567 · 112 lignes · patterns:views
- `callSingleProvider` l.1557 · 101 lignes · projects
- `handleFiles` l.3289 · 97 lignes · pdf-reader
- `lbClose` l.5429 · 88 lignes · patterns:views
- `applyAppearance` l.746 · 83 lignes · settings:lock
- `vrcAdd` l.3827 · 83 lignes · service:backup
- `viewToolGauge` l.4554 · 83 lignes · tools
- `viewDocsRaw` l.5177 · 71 lignes · settings
- `viewPjd` l.2694 · 66 lignes · patterns:fiche-ai
- `viewDetRaw` l.6350 · 65 lignes · engine:event-handlers
- `restoreBackup` l.4383 · 63 lignes · downloads

## Fonctions de premier niveau avec le plus d'appels inter-modules
- `kxAct` (engine:event-handlers) → patPickClose, cur, pjFilter, patchFrom, viewFind, curPj, saveSoonPj, pjGaugeSum
- `handleFiles` (pdf-reader) → toast, dupKey, findDup, persist, safetySnapshot, storageFailure, render, askDup
- `viewPjd` (patterns:fiche-ai) → curPj, pjStageOf, patternOf, esc, pjCoverId, blobImg, dz, pjHasPdf
- `restoreFull` (downloads) → patternsReplace, mergeById, foldersReplace, projectsReplace, migratePjV32, saveProjects, gridsReplace, docsReplace
- `render` (engine:event-handlers) → syncLockScreen, viewPj, viewPjd, viewFind, viewFav, viewTools, viewDocs, viewIdeas
- `restoreFromMirror` (legacy:bridge) → load, patternsReplace, patKeep, projectsReplace, gridsReplace, foldersReplace, migrateStages, migratePjV32
- `restoreBackup` (downloads) → render, needZip, toast, docsReplace, ideasReplace, boardsReplace, toolsSave, patmNewId
- `viewToolsRaw` (settings) → ico, gkey, blissIco, esc, viewToolGauge, viewToolR3, viewToolRag, viewToolChart
- `attachPdf` (pdf-reader) → render, pdfOpen, patEnsureSource, patmIdFor, patmSave, patSetSourcePdf, patSetSourceFileDefault, patSetSourcePages
- `vrcAdd` (service:backup) → saveProjectsQuiet, pjAudBind, blissViewerInit, dlgOpen, pjSetRowsTotal, askConfirm, pjDropGoal, vrKeep
- `pinBulk` (patterns:views) → toast, uid, boardsAppend, ideasPatch, pjStageOf, saveProjects, ideamDiscard, ideasRemoveByIds
- `analyze` (pdf-reader) → toast, proc, render, callAI, persist, aiMsg, patSetAnalysis, autoFile
- `kxWrAct` (engine:event-handlers) → askConfirm, toast, newPattern, patSetFact, normAuthor, patternsPrepend, persist, openP
- `tryUnlock` (core:utils) → pwFailGet, pwSupported, checkPw, pwFailSet, stPwHash, hashPw, render
- `viewPj` (patterns:fiche-ai) → pjStageOf, ico, pjCardHtml, isIsland, esc, islandNoteHtml, islandFolderHtml
