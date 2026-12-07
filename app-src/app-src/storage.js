/* Stockage local, sauvegarde auto, médias, migrations (save*, persist*, load*, blob*, legacy*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  function loadLib(src) {
    if (!libP[src]) libP[src] = new Promise(function(res, rej) {
      var el = document.createElement('script');
      if (LIB_SRI[src]) { el.integrity = LIB_SRI[src]; el.crossOrigin = 'anonymous'; }
      el.src = src; el.onload = res;
      el.onerror = function() { delete libP[src]; rej(new Error('Chargement impossible')); };
      document.head.appendChild(el);
    });
    return libP[src];
  }
/* @segment 2 */

  function getBlobUrl(id) {
    if (!id) return '';
    if (blobUrls.has(id)) return blobUrls.get(id);
    if (blobs.has(id)) {
      var u = URL.createObjectURL(blobs.get(id));
      blobUrls.set(id, u);
      return u;
    }
    return '';
  }

  async function saveBlob(id, blob) {
    blobs.set(id, blob);
    if (blobUrls.has(id)) {
      URL.revokeObjectURL(blobUrls.get(id));
      blobUrls.delete(id);
    }
    try {
      await IDB.put(id, blob);
    } catch (e) {
      storageFailure(e); throw e;
    }
    return id;
  }

  async function loadBlob(id) {
    if (!id) return null;
    if (blobs.has(id)) return blobs.get(id);
    try {
      var b = await IDB.get(id);
      if (b) {
        blobs.set(id, b);
        return b;
      }
    } catch (e) {}
    return null;
  }
/* @segment 3 */
  function hydrateBlobImage(el) {
    var id = el && el.getAttribute('data-blob-id');
    if (!id) return;
    var cached = getBlobUrl(id);
    if (cached) {
      if (el.src !== cached) el.src = cached;
      el.removeAttribute('data-blob-id');
      return;
    }
    loadBlob(id).then(function(b) {
      if (b && document.body.contains(el)) {
        el.src = getBlobUrl(id);
        el.removeAttribute('data-blob-id');
      }
    });
  }
/* @segment 4 */
  function resolveLazyMedia() {
    document.querySelectorAll('[data-blob-id]').forEach(function(el) {
      if (observedBlobImages.has(el)) return;
      observedBlobImages.add(el);
      if (blobImageObserver && !getBlobUrl(el.getAttribute('data-blob-id'))) {
        blobImageObserver.observe(el);
      } else {
        hydrateBlobImage(el);
      }
    });
  }
/* @segment 5 */
  function saveAiCfg() { setKeep('carnet.ai', S.ai); }
/* @segment 6 */
  function saveUiCfg() { setKeep('carnet.ui', S.ui); applyAppearance(); }
  function saveUiSoon() { applyAppearance(); clearTimeout(uiT); uiT = setTimeout(function() { setKeep('carnet.ui', S.ui); }, 300); }
/* @segment 7 */
  function saveDocs() { var st = docsStore(); if (st) { st.save(); return; } keep('carnet.docs', S.docs); }
/* @segment 8 */
  function saveIdeas() { var c = libStore('ideas'); if (c) { c.save(); return; } keep('carnet.ideas', S.ideas); }
  function saveBoards() { var c = libStore('boards'); if (c) { c.save(); return; } keep('carnet.boards', S.boards); }
/* @segment 9 */
  function saveGrids() { var t = toolsStore(); if (t) { t.grids.save(); return; } keep('carnet.grids', S.grids); IDB.put('meta_grids', JSON.stringify(S.grids)).catch(function() {}); }
/* @segment 10 */
  /* Anciens formats (SHA-256 simple, hash de secours) : lus une dernière fois pour migrer */
  async function legacySha256(str) {
    var hashBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(hashBuf)).map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function legacyFallback(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) { h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
    return 'fallback_' + h;
  }
/* @segment 11 */
  
  function saveSoon(p) {
    delete patJson[p.id];
    clearTimeout(saveTimers[p.id]);
    saveTimers[p.id] = setTimeout(function() { persist(true); }, 500);
  }
/* @segment 12 */
  function persistPhys(light) {
    if (!light) patJson = {};
    clearTimeout(persistTimer);
    persistTimer = setTimeout(persistNowPhys, 250);
  }
  function mirrorFlush() {
    if (mirrorT) { clearTimeout(mirrorT); mirrorT = null; }
    if (mirrorStr) { var m = mirrorStr; mirrorStr = null; IDB.put('meta_patterns', m).catch(function() {}); }
  }
  function persistFlush() {
    if (persistTimer) { clearTimeout(persistTimer); persistTimer = null; persistNowPhys(); }
    mirrorFlush();
  }
/* @segment 13 */
  function storageFailure(e) {
    console.error(e);
    if(Date.now()-storageAlertAt<8000) return;
    storageAlertAt=Date.now();
    toast('Échec de sauvegarde : gardez cette page ouverte et exportez un ZIP. ' + (e.message || 'Stockage indisponible'));
    if(!document.getElementById('storageFailure')) {
      var el=document.createElement('div'); el.id='storageFailure'; el.className='note bad';
      el.innerHTML='<span>Certaines modifications ne sont pas sauvegardées.</span><button class="btn small" data-act="fullBackup">Exporter un ZIP</button>'; document.body.appendChild(el);
    }
  }
  function persistNowPhys() {
    persistTimer=null;
    var json=JSON.stringify(S.patterns.map(lite)), ts=Date.now();
    durableQueue=durableQueue.catch(function() {}).then(async function() {
      try { await IDB.put('meta_patterns',JSON.stringify({ts:ts,list:JSON.parse(json)})); }
      catch(e) { storageFailure(e); throw e; }
      try { localStorage.setItem('carnet.patterns',json); localStorage.setItem('carnet.ts',JSON.stringify(ts)); }
      catch(e) { console.warn('Cache local plein, copie IndexedDB conservée',e); }
    });
    durableQueue.catch(function() {}); return durableQueue;
  }
/* @segment 14 */
  async function recoverLocalPatterns() {
    if(S.importRunning) { toast('Attendez la fin de l’import.'); return; }
    if(!await askConfirm('Rechercher les patrons perdus ?', 'Cette recherche peut aussi rétablir des patrons supprimés volontairement. Aucun patron actuel ne sera remplacé.', 'Rechercher')) return;
    S.busy='Recherche des patrons encore présents sur cet appareil…'; render(); var n=0;
    try {
      var keys=await IDB.keys(), snapshots=keys.filter(function(k) { return String(k).startsWith('meta_snapshot_'); }).sort().reverse();
      for(var k of snapshots) {
        var snap=JSON.parse(await IDB.get(k));
        (snap.patterns || []).forEach(function(p) { if(!S.patterns.some(function(x) {return x.id===p.id;})) { patternsAppend(p); n++; } });
      }
      for(var k of keys.filter(function(k) {return String(k).startsWith('pdf_');})) {
        if(S.patterns.some(function(p) {return (p.source && p.source.pdf===k) || docsOf(p).some(function(d) { return d.id===k; });})) continue;
        var bl=await IDB.get(k); if(!bl || !bl.arrayBuffer) continue;
        patternsAppend(newPattern(bl.name ? bl.name.replace(/\.pdf$/i,'') : 'Patron récupéré '+(n+1),'',{pdf:k,file:bl.name || 'PDF récupéré'})); n++;
      }
      await safetySnapshot(); toast(n+' patron(s) récupéré(s).');
    } catch(e) { storageFailure(e); }
    S.busy='';render();
  }
/* @segment 15 */
  function finalizePend() {
    if (!pend) return;
    clearTimeout(pendT); var p = pend; pend = null;
    try { p.fin(); } catch (e) {}
  }
  function deferDelete(msg, undo, fin) {
    finalizePend();
    pend = { undo: undo, fin: fin };
    toastAct(msg, 'Annuler', 'undoDel', '');
    pendT = setTimeout(finalizePend, 7500);
  }
  function undoPend() {
    if (!pend) return;
    clearTimeout(pendT); var p = pend; pend = null;
    p.undo(); render(); toast('Rétabli.');
  }
/* @segment 16 */
  function saveFoldersPhys() { keep('carnet.folders', S.folders); IDB.put('meta_folders', JSON.stringify(S.folders)).catch(function() {}); }
/* @segment 17 */
  function fldStore() {
    var h = patHost(); if (!h || !h.store) return null;
    var fs = h.store.folders;
    if (fs.list() !== S.folders) fs.adopt(S.folders, { save: function() { saveFoldersPhys(); } });
    return fs;
  }
  function persist(light) { var s = patStore(); if (s) { s.save(light); return; } persistPhys(light); }
  function persistNow() { var s = patStore(); if (s) return s.saveNow(); return persistNowPhys(); }
  function saveFolders() { var s = fldStore(); if (s) { s.save(); return; } saveFoldersPhys(); }
/* @segment 18 */

  async function shrink(file, max) {
    var bmp;
    try {
      bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (e) {
      bmp = await new Promise(function(res, rej) {
        var im = new Image();
        im.onload = function() { res(im); };
        im.onerror = rej;
        im.src = URL.createObjectURL(file);
      });
    }
    var w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight, r = Math.min(1, max / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.round(w * r);
    c.height = Math.round(h * r);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise(function(res) { c.toBlob(function(b) { res(b); }, 'image/jpeg', 0.86); });
  }
/* @segment 19 */
  function saveProjects() {
    // Sauvegarder une fiche ne constitue pas une reprise du tricot :
    // seules les actions de travail (chronomètre / rangs) réinitialisent l'inactivité.
    var st = projStore(); if (st) { st.save(); return; }
    keep('carnet.projects', S.projects);
    IDB.put('meta_projects', JSON.stringify(S.projects)).catch(function() {});
  }
  function saveProjectsQuiet() { saveProjects(); }
/* @segment 20 */
  function saveSoonPj() { clearTimeout(pjTimer); pjTimer = setTimeout(function() { pjTimer = null; saveProjects(); }, 500); }
/* @segment 21 */
  function blobImg(id, alt) {
    var url = getBlobUrl(id);
    if (url) return '<img alt="' + esc(alt) + '" loading="lazy" decoding="async" src="' + esc(url) + '">';
    return '<img alt="' + esc(alt) + '" loading="lazy" decoding="async" data-blob-id="' + esc(id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">';
  }
/* @segment 22 */
  function migratePjV32() {
    var ch = false;
    var chrono = S.projects.slice().sort(function(a, b) { return (a.created || 0) - (b.created || 0); }), n = 0;
    chrono.forEach(function(pr) {
      n++;
      if (!pr.seq) { pr.seq = n; ch = true; }
      if (!pr.name || pr.name === 'Nouveau projet') { pr.name = 'Projet ' + pr.seq; ch = true; }
    });
    S.projects.forEach(function(pr) {
      if (!Array.isArray(pr.log)) { pr.log = []; ch = true; }
      if (pr.notes && String(pr.notes).trim()) {
        pr.log.push({ id: 'e' + uid(), ts: pr.created || Date.now(), text: String(pr.notes).trim(), photos: [] });
        pr.log.sort(function(a, b) { return (b.ts || 0) - (a.ts || 0); });
        ch = true;
      }
      if ('notes' in pr) { delete pr.notes; ch = true; }
      if (!Array.isArray(pr.yarns)) { pjYarns(pr); ch = true; }
    });
    if (ch) saveProjects();
  }
/* @segment 23 */
  function migrateStages() {
    if (load('carnet.migPj', 0)) return;
    S.patterns.forEach(function(p) {
      if (p.stage === 'wip' || p.stage === 'termine') {
        var pr = newProject({ name: p.title, patternId: p.id, stage: p.stage });
        if (p.stageAt && p.stageAt[p.stage]) pjSetStageDate(pr, p.stage, p.stageAt[p.stage]);
      }
    });
    saveProjects();
    pjSettingSave('carnet.migPj', 1);
  }
/* @segment 24 */
  function checkStorage() {
    var out = { persisted: false, usage: 0 };
    var p1 = (navigator.storage && navigator.storage.persist) ? navigator.storage.persist().then(function(ok) { out.persisted = !!ok; }).catch(function() {}) : Promise.resolve();
    return p1.then(function() {
      return (navigator.storage && navigator.storage.estimate) ? navigator.storage.estimate().then(function(e) { out.usage = e.usage || 0; }).catch(function() {}) : null;
    }).then(function() { S.stor = out; if (S.tab === 'set') render(); });
  }
/* @segment 25 */

  function legacyClone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function getLegacyStateSnapshot() {
    if (!booted) throw new Error('Le moteur historique n’a pas encore terminé sa restauration.');
    return legacyClone({
      patterns: S.patterns,
      projects: S.projects,
      folders: S.folders,
      docs: S.docs,
      ideas: S.ideas,
      boards: S.boards,
      grids: S.grids,
      scratchpad: S.scratchpad,
      ui: S.ui,
      view: { tab: S.tab, sub: S.sub, toolSub: S.toolSub },
      readyAt: Date.now()
    });
  }
