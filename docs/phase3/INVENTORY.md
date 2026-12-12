# Inventaire app.js (généré — Phase 3.0)

- sha256 : `648f8f50ccfbe29e…` · 9438 lignes · 945 déclarations de fonctions (889 de premier niveau)
- Répartition heuristique par plage de lignes (voir `RANGES` dans tools/audit-app.mjs).

| Module cible | Fonctions | Lignes | Appels vers d'autres modules |
|---|---:|---:|---:|
| legacy:bridge | 162 | 2609 | 447 |
| engine:event-handlers | 83 | 1030 | 129 |
| projects | 137 | 770 | 64 |
| tools | 31 | 578 | 86 |
| pdf-reader | 43 | 577 | 95 |
| patterns:views | 51 | 564 | 63 |
| patterns:fiche-ai | 62 | 502 | 105 |
| service:backup | 37 | 385 | 46 |
| library | 25 | 263 | 19 |
| service:media | 5 | 239 | 1 |
| service:storage | 8 | 226 | 1 |
| service:ai | 46 | 197 | 18 |
| settings | 13 | 188 | 7 |
| core:loader | 5 | 183 | 0 |
| patterns:import-text | 39 | 173 | 26 |
| patterns:import-pdf | 24 | 142 | 16 |
| downloads | 11 | 137 | 5 |
| settings:theme | 68 | 134 | 28 |
| documentation | 5 | 132 | 9 |
| patterns:delete-folders | 12 | 109 | 5 |
| settings:lock | 5 | 107 | 1 |
| core:utils | 4 | 87 | 9 |
| service:notifications | 9 | 38 | 0 |
| service:dialogs | 2 | 34 | 0 |
| patterns:schema | 2 | 23 | 0 |

## Gestionnaires d'événements globaux
- l.954 `#unlockBtn` · click
- l.955 `#unlockInput` · keydown
- l.1089 `document` · visibilitychange
- l.1173 `#dlg` · click
- l.1174 `document` · keydown
- l.1856 `document` · pointerdown
- l.1858 `document` · contextmenu
- l.1859 `document` · keydown
- l.1860 `document` · keyup
- l.4015 `#vscroll` · pointerdown
- l.4077 `document` · visibilitychange
- l.4152 `#vscroll` · click
- l.5250 `document` · keydown
- l.5416 `document` · keydown
- l.5792 `document` · keydown
- l.6673 `document` · pointerdown
- l.6679 `document` · pointermove
- l.6694 `document` · pointerup
- l.6695 `document` · pointercancel
- l.6696 `document` · keydown
- l.6702 `document` · keydown
- l.6708 `document` · input
- l.7131 `document` · input
- l.7486 `document` · keydown
- l.7771 `document` · submit
- l.7776 `document` · input
- l.7797 `document` · click
- l.7804 `document` · change
- l.8151 `document` · pointerdown
- l.8156 `document` · click
- l.8157 `document` · contextmenu
- l.8202 `document` · click
- l.8206 `document` · input
- l.8392 `document` · change
- l.8594 `document` · toggle
- l.8599 `document` · click
- l.9272 `document` · keydown
- l.9281 `document` · dragover
- l.9285 `document` · dragleave
- l.9289 `document` · drop

## Actions du gestionnaire de clic (311 distinctes ; classement heuristique par nom puis par appel, à valider)
- **patterns** (42) : kxSortYes, kxSortNo, kxSortSound, kxSortStart, kxSortMode, kxSortStamp, kxSortOther, kxSortBack, kxSortFolder, kxSortNew, kxSortUndo, kxSortQuit, kxSortHistory, kxWishTab, kxWishAdd, kxWishCancel, kxWishSave, kxWishDel, kxWrBg, kxWrSec, kxWrClear, kxWrSave, kxGoSort, kxSortOpen, kxFilt, kxFixFake, kxArchiveHistoryBack, toolOpen, toolClose, toolSnap, toolFav, undoDel, dupBoth, dupNo, dupBack, dupAllBoth, dupAllNew, dupAllOld, dupKeepOld, dupKeepNew, delF, delYes
- **library** (29) : kxPinFile, kxPinLater, kxPinSound, kxPinStart, kxPinQuit, kxPinHistory, kxPinTag, kxPinBoard, kxPinSuggest, kxPinUndo, kxPinPop, kxPinPopClose, ideaBoard, pinMore, pinSelMode, pinPick, pinPickAll, pinPickNone, pinBulk, pinBoards, boardNew, boardRen, boardDel, lightbox, lbClose, lbPrev, lbNext, ideaAdd, ideaDel
- **projects** (81) : kxSetMode, kxSetTog, kxSetCreate, kxSetOut, kxSetFold, kxSetDissolve, kxPjPop, kxPjPopClose, kxSprGo, kxSprWin, kxSprStop, kxHeadEdit, kxNeedleAdd, kxNeedleDel, goPj, pjStage, tmToggle, tmReset, tmLog, islandBack, rate, islandReasonsToggle, colorOpen, colorSet, inspoFromIdeas, inspoPickDone, inspoPickCancel, inspoDel, newPj, newProjFor, openPj, pjCInc, pjCDel, pjCAdd, pjExtra, pjFinTog, pjFin, pjRateTog, pjTag, pjCoverTog, pjFold, pjTabSet, pjSize, pjSzGrp, pjSizeFree, pjRedo, pjRank, pjMove, pjQuick, pjStep, undoPj, pjRows, pjGoal, pjXSet, pjGoalDrop, devAge, devReset, islandOpen, islandClose, islandAck, pjEditEntry, pjEditCancel, pjEditSave, yarnInc, yarnAdd, yarnDel, pjAddNote, pjAudRedo, pjAudDel, pjDelEntry, pjDelEntryNo, pjDelEntryYes, pjCar, pjPhotoDel, pjCoverDel, patPickOpen, patPickSet, pjDel, pjDelNo, pjDelYes, stage
- **navigation/engine** (27) : kxHmGo, kxHmRow, kxHmSpr, kxHmPal, kxHmPalOpen, kxHmPick, kxHmRand, kxHmRandClose, kxHmPalFold, kxHmCare, kxHmSwitch, kxHmSay, kxNewsCre, kxNewsAllCre, kxNewsSeen, kxNewsOpen, kxNewsWish, kxAdd, kxAddClose, kxAddPdf, kxAddWrite, kxNews, open, tab, back, grp, cancel
- **legacy** (27) : kxStory, kxRepWin, pause, close, again, go, custom, stop, tap, undo, chip, zero, del, folderBack, secAll, fStatus, fStage, bkHide, fDiff, resetFilters, toggleEdit, setActiveSize, tv, renF, renCancel, delAsk, delNo
- **indéterminé** (44) : mini, full, tg, clr, set, x, ok, tsNote, plannedColorAdd, plannedColorDel, coverPick, rgRun, cell, toggleGrp, collapseAll, expandAll, clearWallpaper, setPw, removePw, srAdv, srCm, srReset, srRg, srEc, srApply, copySr, undoStage, fileAuthor, dupOk, chip, paste, favAuth, tnSave, favPat, addF, renSave, viewPdf, viewDoc, vdocs, vdocClose, vdoc, addOpt, delPhoto, file
- **pdf-reader** (18) : row, sub, autoAuthor, autoGarment, vclose, vdownload, vzoomin, vzoomout, vmark, vhl, vsm, pdfNoteClear, pdfNoteSave, aiFill, aiRe, aiVisual, aiPhoto, aiRead
- **dialogs** (2) : dlgYes, dlgNo
- **tools** (15) : stepNum, toolSub, kcKey, gridSave, gridSaveNew, gridNew, gridOpen, gridDel, gridPng, ctool, cclear, srCm, srRg, srEc, resultPhoto
- **settings** (12) : gaTab, gaSet, gaEven, gaClear, testAi, dreamPal, setAccent, resetColors, lockNow, themePick, fullBackup, zip
- **service** (5) : gaCopy, folderOpen, a11ySize, a11yTog, delOpt
- **downloads** (6) : igGo, igNew, igDevice, igDoc, igPick, igTest
- **documentation** (7) : docFind, docCat, docSearch, docToggleEditor, docSave, docDel, docRen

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
- `carnet.companion` (3 occ.)
- `carnet.docs` (3 occ.)
- `carnet.favAuthors` (2 occ.)
- `carnet.folders` (3 occ.)
- `carnet.grids` (3 occ.)
- `carnet.group` (2 occ.)
- `carnet.ideas` (2 occ.)
- `carnet.igApi` (2 occ.)
- `carnet.lastBackup` (2 occ.)
- `carnet.migPj` (2 occ.)
- `carnet.newsSeen` (2 occ.)
- `carnet.opts` (2 occ.)
- `carnet.palOpen` (2 occ.)
- `carnet.patterns` (4 occ.)
- `carnet.photosIg` (3 occ.)
- `carnet.pjStage` (3 occ.)
- `carnet.projects` (3 occ.)
- `carnet.pwFail` (1 occ.)
- `carnet.pwHash` (2 occ.)
- `carnet.r3` (6 occ.)
- `carnet.rowStep` (2 occ.)
- `carnet.scratchpad` (4 occ.)
- `carnet.srAdv` (2 occ.)
- `carnet.theme` (1 occ.)
- `carnet.themeId` (2 occ.)
- `carnet.toolFav` (2 occ.)
- `carnet.toolRecent` (3 occ.)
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
- `pinBoardTog` l.8189 · 1137 lignes · legacy:bridge
- `resolveLazyMedia` l.259 · 175 lignes · service:media
- `keep` l.442 · 149 lignes · service:storage
- `needZip` l.50 · 145 lignes · core:loader
- `viewSettingsRaw` l.5860 · 112 lignes · engine:event-handlers
- `callSingleProvider` l.1562 · 101 lignes · projects
- `handleFiles` l.3359 · 97 lignes · pdf-reader
- `viewSortGame` l.6622 · 92 lignes · engine:event-handlers
- `lbClose` l.5712 · 88 lignes · patterns:views
- `applyAppearance` l.751 · 83 lignes · settings:lock
- `vrcAdd` l.3938 · 83 lignes · tools
- `computeShortRows` l.4560 · 82 lignes · tools
- `viewDocsRaw` l.5460 · 71 lignes · patterns:views
- `viewDetRaw` l.7012 · 65 lignes · legacy:bridge
- `viewPjd` l.2751 · 63 lignes · patterns:fiche-ai

## Fonctions de premier niveau avec le plus d'appels inter-modules
- `pinBoardTog` (legacy:bridge) → pinBoardIds, askName, boardNameCheck, uid, boardsAppend, ideasPatch, patPickClose, cur
- `render` (legacy:bridge) → toolSheetSync, syncLockScreen, viewArchiveHistory, atelierSw, viewLib, viewAdd, viewPj, viewPjd
- `handleFiles` (pdf-reader) → toast, dupKey, findDup, persist, safetySnapshot, storageFailure, render, askDup
- `vrcAdd` (tools) → rowsApply, vrcStat, vrcSubUi, saveProjectsQuiet, pjAudBind, blissViewerInit, dlgOpen, pjSetRowsTotal
- `viewPjd` (patterns:fiche-ai) → curPj, pjStageOf, patternOf, blissIco, esc, pjCoverId, blobImg, dz
- `restoreFull` (tools) → patternsReplace, mergeById, foldersReplace, projectsReplace, migratePjV32, saveProjects, gridsReplace, docsReplace
- `restoreBackup` (tools) → render, needZip, toast, docsReplace, ideasReplace, boardsReplace, toolsSave, patmNewId
- `restoreFromMirror` (legacy:bridge) → load, patternsReplace, patKeep, projectsReplace, gridsReplace, foldersReplace, migrateStages, migratePjV32
- `viewPj` (patterns:fiche-ai) → pjStageOf, ico, pjCardHtml, isIsland, setGroups, setSectionsHtml, kxSetSel, esc
- `attachPdf` (pdf-reader) → render, pdfOpen, patEnsureSource, patmIdFor, patmSave, patSetSourcePdf, patSetSourceFileDefault, patSetSourcePages
- `kxAct` (legacy:bridge) → unfiledPatterns, kxSortStart, curPj, needleListOf, needleSet, fixFakeAuthors, kxSortAct, kxPinSortAct
- `pinBulk` (patterns:views) → toast, uid, boardsAppend, ideasPatch, pjStageOf, saveProjects, ideamDiscard, ideasRemoveByIds
- `kxSortFileCard` (engine:event-handlers) → gkey, folderFor, realAuthor, patSetFact, patSetFolder, persist, kxArchiveHistory, kxArchiveSave
- `kxSortUndo` (engine:event-handlers) → patSetFact, patSetFolder, patSetFolderField, foldersRemoveAt, saveFolders, persist, kxArchiveHistory, kxArchiveSave
- `viewDetRaw` (legacy:bridge) → cur, viewLib, completeness, esc, statusChip, projectsBlock, projectsOf, ico
