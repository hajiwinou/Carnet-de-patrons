# Inventaire app.js (généré — Phase 3.0)

- sha256 : `92c3e843b8d2f116…` · 8027 lignes · 757 déclarations de fonctions (710 de premier niveau)
- Répartition heuristique par plage de lignes (voir `RANGES` dans tools/audit-app.mjs).

| Module cible | Fonctions | Lignes | Appels vers d'autres modules |
|---|---:|---:|---:|
| engine:event-handlers | 81 | 2131 | 386 |
| projects | 138 | 773 | 65 |
| tools | 31 | 576 | 40 |
| pdf-reader | 40 | 568 | 96 |
| patterns:views | 37 | 513 | 41 |
| patterns:fiche-ai | 62 | 505 | 101 |
| service:backup | 36 | 387 | 48 |
| library | 27 | 323 | 30 |
| service:media | 5 | 237 | 1 |
| service:storage | 8 | 224 | 1 |
| service:ai | 50 | 201 | 18 |
| settings | 11 | 197 | 27 |
| core:loader | 5 | 183 | 0 |
| patterns:import-pdf | 22 | 158 | 13 |
| patterns:import-text | 37 | 157 | 25 |
| settings:theme | 65 | 137 | 24 |
| downloads | 8 | 135 | 37 |
| patterns:delete-folders | 13 | 118 | 6 |
| legacy:bridge | 4 | 113 | 22 |
| settings:lock | 4 | 100 | 1 |
| documentation | 8 | 91 | 3 |
| core:utils | 3 | 82 | 10 |
| service:notifications | 10 | 43 | 0 |
| service:dialogs | 3 | 41 | 0 |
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
- l.3926 `#vscroll` · pointerdown
- l.3988 `document` · visibilitychange
- l.4063 `#vscroll` · click
- l.5157 `document` · keydown
- l.5532 `document` · keydown
- l.6253 `document` · pointerdown
- l.6259 `document` · pointermove
- l.6274 `document` · pointerup
- l.6275 `document` · pointercancel
- l.6276 `document` · keydown
- l.6282 `document` · input
- l.6690 `document` · input
- l.6812 `document` · keydown
- l.6828 `document` · click
- l.6832 `document` · input
- l.7024 `document` · change
- l.7225 `document` · toggle
- l.7230 `document` · click
- l.7861 `document` · keydown
- l.7870 `document` · dragover
- l.7874 `document` · dragleave
- l.7878 `document` · drop

## Actions du gestionnaire de clic (231 distinctes ; classement heuristique par nom puis par appel, à valider)
- **patterns** (37) : kxSortStart, kxSortMode, kxSortYes, kxSortNo, kxSortStamp, kxSortOther, kxSortBack, kxSortFolder, kxSortNew, kxSortUndo, kxSortQuit, kxWishTab, kxWishAdd, kxWishCancel, kxWishSave, kxWishDel, kxWrBg, kxWrSec, kxWrClear, kxWrSave, kxGoSort, kxSortOpen, kxFilt, kxFixFake, undoDel, dupBoth, dupNo, dupBack, dupAllBoth, dupAllNew, dupAllOld, dupKeepOld, dupKeepNew, delF, autoAuthor, autoGarment, delYes
- **projects** (70) : kxSetMode, kxSetTog, kxSetCreate, kxSetOut, kxSetDissolve, goPj, pjStage, tmToggle, tmReset, tmLog, islandBack, rate, islandReasonsToggle, colorOpen, colorSet, inspoFromIdeas, inspoPickDone, inspoPickCancel, inspoDel, newPj, newProjFor, openPj, pjCInc, pjCDel, pjCAdd, pjExtra, pjFinTog, pjFin, pjRateTog, pjTag, pjCoverTog, pjFold, pjTabSet, pjSize, pjRedo, pjRank, pjMove, pjQuick, pjStep, undoPj, pjRows, pjGoal, pjXSet, pjGoalDrop, devAge, devReset, islandOpen, islandClose, islandAck, pjEditEntry, pjEditCancel, pjEditSave, yarnInc, yarnAdd, yarnDel, pjAddNote, pjAudRedo, pjAudDel, pjDelEntry, pjDelEntryNo, pjDelEntryYes, pjCar, pjPhotoDel, pjCoverDel, patPickOpen, patPickSet, pjDel, pjDelNo, pjDelYes, stage
- **navigation/engine** (10) : kxAdd, kxAddClose, kxAddPdf, kxAddWrite, kxNews, tab, open, back, grp, cancel
- **dialogs** (2) : dlgYes, dlgNo
- **tools** (12) : stepNum, toolSub, kcKey, gridSave, gridSaveNew, gridNew, gridOpen, gridDel, gridPng, ctool, cclear, resultPhoto
- **downloads** (6) : igGo, igNew, igDevice, igDoc, igPick, igTest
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
`c`, `d`, `e`, `i`, `j`, `pc`, `sm`, `wp`, `wy`, `y`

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
- `carnet.wish` (2 occ.)

## Fonctions les plus volumineuses
- `kxAct` l.6813 · 1102 lignes · engine:event-handlers
- `resolveLazyMedia` l.259 · 173 lignes · service:media
- `keep` l.440 · 147 lignes · service:storage
- `needZip` l.50 · 145 lignes · core:loader
- `viewSettingsRaw` l.5590 · 112 lignes · patterns:views
- `callSingleProvider` l.1558 · 101 lignes · projects
- `handleFiles` l.3311 · 97 lignes · pdf-reader
- `lbClose` l.5452 · 88 lignes · patterns:views
- `viewSortGame` l.6203 · 85 lignes · engine:event-handlers
- `applyAppearance` l.747 · 83 lignes · settings:lock
- `vrcAdd` l.3849 · 83 lignes · service:backup
- `viewToolGauge` l.4577 · 83 lignes · tools
- `viewDocsRaw` l.5200 · 71 lignes · settings
- `viewPjd` l.2700 · 66 lignes · patterns:fiche-ai
- `viewDetRaw` l.6571 · 65 lignes · engine:event-handlers

## Fonctions de premier niveau avec le plus d'appels inter-modules
- `kxAct` (engine:event-handlers) → fixFakeAuthors, patPickClose, cur, pjFilter, patchFrom, viewFind, curPj, saveSoonPj
- `handleFiles` (pdf-reader) → toast, dupKey, findDup, persist, safetySnapshot, storageFailure, render, askDup
- `viewPjd` (patterns:fiche-ai) → curPj, pjStageOf, patternOf, esc, pjCoverId, blobImg, dz, pjHasPdf
- `restoreFull` (downloads) → patternsReplace, mergeById, foldersReplace, projectsReplace, migratePjV32, saveProjects, gridsReplace, docsReplace
- `render` (engine:event-handlers) → syncLockScreen, viewPj, viewPjd, viewFind, viewFav, viewTools, viewDocs, viewIdeas
- `restoreBackup` (tools) → restoreParts, render, needZip, restoreFull, toast, docsReplace, ideasReplace, boardsReplace
- `restoreFromMirror` (legacy:bridge) → load, patternsReplace, patKeep, projectsReplace, gridsReplace, foldersReplace, migrateStages, migratePjV32
- `attachPdf` (pdf-reader) → render, pdfOpen, patEnsureSource, patmIdFor, patmSave, patSetSourcePdf, patSetSourceFileDefault, patSetSourcePages
- `viewToolsRaw` (settings) → ico, gkey, blissIco, esc, viewToolGauge, viewToolR3, viewToolRag, viewToolChart
- `viewPj` (patterns:fiche-ai) → pjStageOf, ico, pjCardHtml, isIsland, setGroups, setSectionsHtml, esc, setPanelHtml
- `vrcAdd` (service:backup) → saveProjectsQuiet, pjAudBind, blissViewerInit, dlgOpen, pjSetRowsTotal, askConfirm, pjDropGoal, vrKeep
- `pinBulk` (patterns:views) → toast, uid, boardsAppend, ideasPatch, pjStageOf, saveProjects, ideamDiscard, ideasRemoveByIds
- `analyze` (pdf-reader) → toast, proc, render, callAI, persist, aiMsg, patSetAnalysis, autoFile
- `kxWrAct` (engine:event-handlers) → askConfirm, toast, newPattern, patSetFact, normAuthor, patternsPrepend, persist, openP
- `tryUnlock` (core:utils) → pwFailGet, pwSupported, checkPw, pwFailSet, stPwHash, hashPw, render
