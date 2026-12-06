# Inventaire app.js (généré — Phase 3.0)

- sha256 : `3429545dd8c868b9…` · 8254 lignes · 773 déclarations de fonctions (726 de premier niveau)
- Répartition heuristique par plage de lignes (voir `RANGES` dans tools/audit-app.mjs).

| Module cible | Fonctions | Lignes | Appels vers d'autres modules |
|---|---:|---:|---:|
| legacy:bridge | 22 | 1434 | 333 |
| engine:event-handlers | 85 | 1059 | 129 |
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
- l.6432 `document` · pointerdown
- l.6438 `document` · pointermove
- l.6453 `document` · pointerup
- l.6454 `document` · pointercancel
- l.6455 `document` · keydown
- l.6461 `document` · input
- l.6869 `document` · input
- l.7034 `document` · keydown
- l.7054 `document` · click
- l.7058 `document` · input
- l.7250 `document` · change
- l.7451 `document` · toggle
- l.7456 `document` · click
- l.8088 `document` · keydown
- l.8097 `document` · dragover
- l.8101 `document` · dragleave
- l.8105 `document` · drop

## Actions du gestionnaire de clic (245 distinctes ; classement heuristique par nom puis par appel, à valider)
- **patterns** (38) : kxSortStart, kxSortMode, kxSortYes, kxSortNo, kxSortStamp, kxSortOther, kxSortBack, kxSortFolder, kxSortNew, kxSortUndo, kxSortQuit, kxSortHistory, kxWishTab, kxWishAdd, kxWishCancel, kxWishSave, kxWishDel, kxWrBg, kxWrSec, kxWrClear, kxWrSave, kxGoSort, kxSortOpen, kxFilt, kxFixFake, undoDel, dupBoth, dupNo, dupBack, dupAllBoth, dupAllNew, dupAllOld, dupKeepOld, dupKeepNew, delF, autoAuthor, autoGarment, delYes
- **engine** (3) : kxPinStart, kxPinQuit, kxPinSuggest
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
- **service** (5) : folderOpen, a11ySize, a11yTog, vdownload, delOpt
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
- `carnet.archiveBureau.sound.enabled` (1 occ.)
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
- `kxAct` l.7035 · 1107 lignes · legacy:bridge
- `resolveLazyMedia` l.259 · 173 lignes · service:media
- `keep` l.440 · 147 lignes · service:storage
- `needZip` l.50 · 145 lignes · core:loader
- `viewSettingsRaw` l.5650 · 112 lignes · patterns:views
- `callSingleProvider` l.1558 · 101 lignes · projects
- `handleFiles` l.3324 · 97 lignes · pdf-reader
- `lbClose` l.5502 · 88 lignes · patterns:views
- `viewSortGame` l.6382 · 85 lignes · engine:event-handlers
- `applyAppearance` l.747 · 83 lignes · settings:lock
- `vrcAdd` l.3899 · 83 lignes · service:backup
- `viewToolGauge` l.4627 · 83 lignes · tools
- `viewDocsRaw` l.5250 · 71 lignes · patterns:views
- `viewDetRaw` l.6750 · 65 lignes · engine:event-handlers
- `viewPjd` l.2716 · 63 lignes · patterns:fiche-ai

## Fonctions de premier niveau avec le plus d'appels inter-modules
- `kxAct` (legacy:bridge) → kxWrInit, fixFakeAuthors, kxSortAct, kxPinSortAct, kxWishAct, kxSetAct, patPickClose, cur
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
- `kxWrAct` (legacy:bridge) → kxWrDraft, askConfirm, kxWrInit, toast, newPattern, patSetFact, normAuthor, patternsPrepend
- `pinBulk` (patterns:views) → toast, uid, boardsAppend, ideasPatch, pjStageOf, saveProjects, ideamDiscard, ideasRemoveByIds
- `analyze` (pdf-reader) → toast, proc, render, callAI, persist, aiMsg, patSetAnalysis, autoFile
- `viewSettingsRaw` (patterns:views) → provReady, esc, provVision, selected, statOn, islandCfg, storText, pjStageOf
