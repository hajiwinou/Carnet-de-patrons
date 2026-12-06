# Inventaire app.js (généré — Phase 3.0)

- sha256 : `2ea44dbc7f7e9eac…` · 8287 lignes · 775 déclarations de fonctions (728 de premier niveau)
- Répartition heuristique par plage de lignes (voir `RANGES` dans tools/audit-app.mjs).

| Module cible | Fonctions | Lignes | Appels vers d'autres modules |
|---|---:|---:|---:|
| legacy:bridge | 24 | 1440 | 330 |
| engine:event-handlers | 85 | 1086 | 133 |
| projects | 138 | 773 | 65 |
| pdf-reader | 40 | 596 | 95 |
| tools | 29 | 594 | 59 |
| patterns:views | 34 | 543 | 54 |
| patterns:fiche-ai | 62 | 502 | 104 |
| service:backup | 36 | 411 | 51 |
| library | 26 | 300 | 26 |
| service:media | 5 | 237 | 1 |
| service:storage | 8 | 224 | 1 |
| service:ai | 50 | 201 | 18 |
| core:loader | 5 | 183 | 0 |
| settings | 11 | 169 | 5 |
| patterns:import-text | 37 | 157 | 25 |
| patterns:import-pdf | 23 | 142 | 14 |
| settings:theme | 65 | 137 | 24 |
| downloads | 12 | 134 | 6 |
| patterns:delete-folders | 13 | 118 | 6 |
| settings:lock | 4 | 100 | 1 |
| core:utils | 3 | 82 | 10 |
| service:notifications | 10 | 43 | 0 |
| service:dialogs | 3 | 41 | 0 |
| documentation | 3 | 40 | 1 |
| patterns:schema | 2 | 23 | 0 |

## Gestionnaires d'événements globaux
- l.950 `#unlockBtn` · click
- l.951 `#unlockInput` · keydown
- l.1085 `document` · visibilitychange
- l.1169 `#dlg` · click
- l.1170 `document` · keydown
- l.1852 `document` · pointerdown
- l.1854 `document` · contextmenu
- l.1855 `document` · keydown
- l.1856 `document` · keyup
- l.3976 `#vscroll` · pointerdown
- l.4038 `document` · visibilitychange
- l.4113 `#vscroll` · click
- l.5207 `document` · keydown
- l.5582 `document` · keydown
- l.6459 `document` · pointerdown
- l.6465 `document` · pointermove
- l.6480 `document` · pointerup
- l.6481 `document` · pointercancel
- l.6482 `document` · keydown
- l.6488 `document` · keydown
- l.6494 `document` · input
- l.6902 `document` · input
- l.7067 `document` · keydown
- l.7087 `document` · click
- l.7091 `document` · input
- l.7283 `document` · change
- l.7484 `document` · toggle
- l.7489 `document` · click
- l.8121 `document` · keydown
- l.8130 `document` · dragover
- l.8134 `document` · dragleave
- l.8138 `document` · drop

## Actions du gestionnaire de clic (247 distinctes ; classement heuristique par nom puis par appel, à valider)
- **patterns** (39) : kxSortYes, kxSortNo, kxSortSound, kxSortStart, kxSortMode, kxSortStamp, kxSortOther, kxSortBack, kxSortFolder, kxSortNew, kxSortUndo, kxSortQuit, kxSortHistory, kxWishTab, kxWishAdd, kxWishCancel, kxWishSave, kxWishDel, kxWrBg, kxWrSec, kxWrClear, kxWrSave, kxGoSort, kxSortOpen, kxFilt, kxFixFake, undoDel, dupBoth, dupNo, dupBack, dupAllBoth, dupAllNew, dupAllOld, dupKeepOld, dupKeepNew, delF, autoAuthor, autoGarment, delYes
- **engine** (5) : kxPinFile, kxPinLater, kxPinStart, kxPinQuit, kxPinSuggest
- **service** (6) : kxPinSound, folderOpen, a11ySize, a11yTog, vdownload, delOpt
- **indéterminé** (36) : kxPinHistory, kxPinTag, kxPinBoard, kxPinLater, kxPinFile, kxPinUndo, plannedColorAdd, plannedColorDel, coverPick, rgRun, cell, toggleGrp, collapseAll, expandAll, clearWallpaper, setPw, removePw, copySr, undoStage, fileAuthor, dupOk, chip, paste, favAuth, tnSave, favPat, addF, renSave, viewPdf, viewDoc, vdocs, vdocClose, vdoc, addOpt, delPhoto, file
- **legacy** (18) : kxPinFile, kxPinLater, kxPinUndo, kxArchiveHistoryBack, folderBack, secAll, fStatus, fStage, bkHide, fDiff, resetFilters, toggleEdit, setActiveSize, tv, renF, renCancel, delAsk, delNo
- **projects** (72) : kxSetMode, kxSetTog, kxSetCreate, kxSetOut, kxSetDissolve, kxPjPop, kxPjPopClose, goPj, pjStage, tmToggle, tmReset, tmLog, islandBack, rate, islandReasonsToggle, colorOpen, colorSet, inspoFromIdeas, inspoPickDone, inspoPickCancel, inspoDel, newPj, newProjFor, openPj, pjCInc, pjCDel, pjCAdd, pjExtra, pjFinTog, pjFin, pjRateTog, pjTag, pjCoverTog, pjFold, pjTabSet, pjSize, pjRedo, pjRank, pjMove, pjQuick, pjStep, undoPj, pjRows, pjGoal, pjXSet, pjGoalDrop, devAge, devReset, islandOpen, islandClose, islandAck, pjEditEntry, pjEditCancel, pjEditSave, yarnInc, yarnAdd, yarnDel, pjAddNote, pjAudRedo, pjAudDel, pjDelEntry, pjDelEntryNo, pjDelEntryYes, pjCar, pjPhotoDel, pjCoverDel, patPickOpen, patPickSet, pjDel, pjDelNo, pjDelYes, stage
- **navigation/engine** (10) : kxAdd, kxAddClose, kxAddPdf, kxAddWrite, kxNews, tab, open, back, grp, cancel
- **dialogs** (2) : dlgYes, dlgNo
- **tools** (12) : stepNum, toolSub, kcKey, gridSave, gridSaveNew, gridNew, gridOpen, gridDel, gridPng, ctool, cclear, resultPhoto
- **downloads** (6) : igGo, igNew, igDevice, igDoc, igPick, igTest
- **library** (17) : ideaBoard, pinMore, pinSelMode, pinPick, pinPickAll, pinPickNone, pinBulk, pinBoards, boardNew, boardRen, boardDel, lightbox, lbClose, lbPrev, lbNext, ideaAdd, ideaDel
- **settings** (8) : testAi, dreamPal, setAccent, resetColors, lockNow, themePick, fullBackup, zip
- **documentation** (7) : docFind, docCat, docSearch, docToggleEditor, docSave, docDel, docRen
- **pdf-reader** (14) : sub, vclose, vzoomin, vzoomout, vmark, vhl, vsm, pdfNoteClear, pdfNoteSave, aiFill, aiRe, aiVisual, aiPhoto, aiRead

## Préfixes d'identifiants média réellement utilisés
`docm_`, `f_`, `ideam_`, `wp_`

## Préfixes d'identifiants métier (`id: 'x' + uid()`)
`c`, `d`, `e`, `i`, `j`, `pc`, `sm`, `wp`, `wy`, `y`

## Clés carnet.*
- `carnet.a11y` (3 occ.)
- `carnet.ai` (2 occ.)
- `carnet.archiveBureau.` (4 occ.)
- `carnet.archiveBureau.patterns.active` (2 occ.)
- `carnet.archiveBureau.patterns.session` (1 occ.)
- `carnet.archiveBureau.pins.active` (1 occ.)
- `carnet.archiveBureau.pins.session` (1 occ.)
- `carnet.archiveBureau.sound.enabled` (3 occ.)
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
- `carnet.wish` (2 occ.)

## Fonctions les plus volumineuses
- `kxAct` l.7068 · 1107 lignes · legacy:bridge
- `resolveLazyMedia` l.259 · 173 lignes · service:media
- `keep` l.440 · 147 lignes · service:storage
- `needZip` l.50 · 145 lignes · core:loader
- `viewSettingsRaw` l.5650 · 112 lignes · patterns:views
- `callSingleProvider` l.1558 · 101 lignes · projects
- `handleFiles` l.3324 · 97 lignes · pdf-reader
- `viewSortGame` l.6408 · 92 lignes · engine:event-handlers
- `lbClose` l.5502 · 88 lignes · patterns:views
- `applyAppearance` l.747 · 83 lignes · settings:lock
- `vrcAdd` l.3899 · 83 lignes · service:backup
- `viewToolGauge` l.4627 · 83 lignes · tools
- `viewDocsRaw` l.5250 · 71 lignes · patterns:views
- `viewDetRaw` l.6783 · 65 lignes · engine:event-handlers
- `viewPjd` l.2716 · 63 lignes · patterns:fiche-ai

## Fonctions de premier niveau avec le plus d'appels inter-modules
- `kxAct` (legacy:bridge) → unfiledPatterns, kxSortStart, fixFakeAuthors, kxSortAct, kxPinSortAct, kxWishAct, kxSetAct, patPickClose
- `handleFiles` (pdf-reader) → toast, dupKey, findDup, persist, safetySnapshot, storageFailure, render, askDup
- `render` (legacy:bridge) → syncLockScreen, viewArchiveHistory, viewLib, viewAdd, viewDet, viewPj, viewPjd, viewFind
- `viewPjd` (patterns:fiche-ai) → curPj, pjStageOf, patternOf, blissIco, esc, pjCoverId, blobImg, dz
- `restoreFull` (tools) → patternsReplace, foldersReplace, projectsReplace, migratePjV32, saveProjects, gridsReplace, docsReplace, ideasReplace
- `restoreBackup` (tools) → render, needZip, toast, docsReplace, ideasReplace, boardsReplace, toolsSave, patmNewId
- `restoreFromMirror` (legacy:bridge) → load, patternsReplace, patKeep, projectsReplace, gridsReplace, foldersReplace, migrateStages, migratePjV32
- `attachPdf` (pdf-reader) → render, pdfOpen, patEnsureSource, patmIdFor, patmSave, patSetSourcePdf, patSetSourceFileDefault, patSetSourcePages
- `viewToolsRaw` (patterns:views) → ico, blissIco, esc, viewToolGauge, viewToolR3, viewToolRag, viewToolChart, viewToolIg
- `viewPj` (patterns:fiche-ai) → pjStageOf, ico, pjCardHtml, isIsland, setGroups, setSectionsHtml, esc, setPanelHtml
- `vrcAdd` (service:backup) → saveProjectsQuiet, pjAudBind, blissViewerInit, dlgOpen, pjSetRowsTotal, askConfirm, pjDropGoal, vrKeep
- `pinBulk` (patterns:views) → toast, uid, boardsAppend, ideasPatch, pjStageOf, saveProjects, ideamDiscard, ideasRemoveByIds
- `analyze` (pdf-reader) → toast, proc, render, callAI, persist, aiMsg, patSetAnalysis, autoFile
- `viewSettingsRaw` (patterns:views) → provReady, esc, provVision, selected, statOn, islandCfg, storText, pjStageOf
- `kxSortFileCard` (engine:event-handlers) → gkey, folderFor, realAuthor, patSetFact, patSetFolder, persist, kxArchiveHistory, kxArchiveSave
