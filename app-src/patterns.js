/* Bibliothèque de patrons : liste, tuiles, dossiers, ajout, détail (pat*, folders*, viewLib, viewAdd, viewDet)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  function removeFolderSoft(id) {
    var fi = S.folders.findIndex(function(f) { return f.id === id; });
    if (fi < 0) return;
    var df = S.folders[fi], moved = S.patterns.filter(function(x) { return x.folder === df.id; });
    moved.forEach(function(x) { delete x.folder; });
    foldersRemoveAt(fi);
    S.delF = null; S.renameId = null;
    saveFolders(); persist();
    deferDelete('Dossier « ' + df.name + ' » supprimé' + (moved.length ? ' (' + moved.length + ' patron' + (moved.length > 1 ? 's' : '') + ' sorti' + (moved.length > 1 ? 's' : '') + ' du dossier)' : '') + '.', function() {
      foldersInsertAt(fi, df);
      moved.forEach(function(x) { x.folder = df.id; });
      saveFolders(); persist();
    }, function() {});
    render();
  }
  function removePSoft(p) {
    var pi = S.patterns.indexOf(p), links = S.projects.filter(function(x) { return x.patternId === p.id; });
    patternsRemoveAt(pi);
    pjLinkProjects(links, '');
    delete patJson[p.id];
    saveProjects(); persist();
    deferDelete('Patron supprimé.', function() {
      patternsInsertAt(pi, p);
      pjLinkProjects(links, p.id);
      saveProjects(); persist();
    }, function() {
      patmDiscardAll(p);
    });
  }
  function removeP(p) {
    patmDiscardAll(p);
    patternsRemoveById(p.id);
    pjUnlinkPattern(p.id);
    saveProjects();
    persist();
  }
/* @segment 2 */

  /* dreamOS 3.8 : le moteur pur de Patterns (nettoyage de texte, schéma de fiche, IA, grilles) est délégué au module Patterns
     quand il est engagé ; sinon code d'origine. Le patron concerné est toujours passé en paramètre. */
  function patHost() { var h = window.DreamOSPatternsHost; return h && h.enabled ? h : null; }

  /* dreamOS 4.7a : liste des patrons et des dossiers = magasin du module Patterns quand il est engagé (il adopte les tableaux de S, même référence) ;
     l'écriture physique reste ici (persistPhys / persistNowPhys / saveFoldersPhys). Sinon code d'origine. Garde-fou : tests/jalon4_7a. */
  function patStore() {
    var h = patHost(); if (!h || !h.store) return null;
    var ps = h.store.patterns;
    if (ps.list() !== S.patterns) ps.adopt(S.patterns, { save: function(a, light) { persistPhys(light); }, saveNow: function() { return persistNowPhys(); } });
    return ps;
  }
/* @segment 3 */
  function patKeep(key, value) { var h = patHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function patternsAppend(p) { var s = patStore(); if (s) return s.append(p); S.patterns.push(p); return p; }
  function patternsPrepend(p) { var s = patStore(); if (s) return s.prepend(p); S.patterns.unshift(p); return p; }
  function patternsRemoveAt(i) { var s = patStore(); if (s) return s.removeAt(i); return S.patterns.splice(i, 1)[0]; }
  function patternsInsertAt(i, p) { var s = patStore(); if (s) { s.insertAt(i, p); return; } S.patterns.splice(Math.min(i, S.patterns.length), 0, p); }
  function patternsRemoveById(id) { var s = patStore(); if (s) { s.removeById(id); return; } S.patterns = S.patterns.filter(function(x) { return x.id !== id; }); }
  function patternsUpsert(p) { var s = patStore(); if (s) return s.upsert(p); var i = S.patterns.findIndex(function(x) { return x.id === p.id; }); if (i >= 0) S.patterns[i] = p; else S.patterns.unshift(p); return p; }
  function patternsReplace(next) { var s = patStore(); if (s) { s.replaceAll(next); return; } S.patterns = next; }
  function foldersAppend(f) { var s = fldStore(); if (s) return s.append(f); S.folders.push(f); return f; }
  function foldersRemoveAt(i) { var s = fldStore(); if (s) return s.removeAt(i); return S.folders.splice(i, 1)[0]; }
  function foldersInsertAt(i, f) { var s = fldStore(); if (s) { s.insertAt(i, f); return; } S.folders.splice(Math.min(i, S.folders.length), 0, f); }
  function foldersReplace(next) { var s = fldStore(); if (s) { s.replaceAll(next); return; } S.folders = next; }
  /* dreamOS 4.7b : médias de patrons (pdf_ / th_ / img_) = passerelle du module Patterns quand il est engagé ; sinon code d'origine. */
  function patmHost() { var h = patHost(); return h && h.media ? h.media : null; }
  function patmNewId(prefix) { var m = patmHost(); return m ? m.newId(prefix, uid) : prefix + uid(); }
  function patmIdFor(prefix, pid) { var m = patmHost(); return m ? m.idFor(prefix, pid) : prefix + pid; }
  function patmSave(id, blob) { var m = patmHost(); return m ? m.put(id, blob, saveBlob) : saveBlob(id, blob); }
  function patmRestore(id, blob) { var m = patmHost(); return m ? m.restore(id, blob, saveBlob) : saveBlob(id, blob); }
/* @segment 4 */
  function patAddDoc(p, id, name) { var c = patCmd(); if (c && c.addDoc) { c.addDoc(p, id, name); return; } p.source = p.source || {}; p.source.docs = docsOf(p).concat([{ id: id, name: name }]); }
  function patRenameDoc(p, id, name) { var c = patCmd(); if (c && c.renameDoc) { c.renameDoc(p, id, name); return; } docsOf(p).forEach(function(d) { if (d.id === id) d.name = name; }); }
  function patRemoveDoc(p, id) { var c = patCmd(); if (c && c.removeDoc) { c.removeDoc(p, id); return; } if (p.source) p.source.docs = docsOf(p).filter(function(d) { return d.id !== id; }); }
  async function addExtraDoc(p, f) {
    if (!f || !/\.pdf$/i.test(f.name || '') && f.type !== 'application/pdf') { toast('Choisissez un fichier PDF.'); return; }
    S.busy = 'Enregistrement du document…'; render();
    try {
      var buf = await f.arrayBuffer(); await pdfOpen(new Uint8Array(buf.slice(0)));
      var id = patmIdFor('pdf_', p.id + '_d' + uid());
      await patmSave(id, f);
      patAddDoc(p, id, (f.name || 'Document').replace(/\.pdf$/i, '').slice(0, 80));
      persist(); toast('Document ajouté.');
    } catch (e) { toast('Ce PDF ne peut pas être lu.'); }
    S.busy = ''; render();
  }
  function patmDiscard(id) { var m = patmHost(); if (m) { m.discard(id, function(x) { IDB.del(x); }); return; } IDB.del(id); }
  function patmDiscardAll(p) { if (p.source && p.source.pdf) patmDiscard(p.source.pdf); docsOf(p).forEach(function(d) { patmDiscard(d.id); }); if (p.thumb) patmDiscard(p.thumb); (p.photos || []).forEach(function(ph) { if (ph.id) patmDiscard(ph.id); }); }
  /* dreamOS 4.7c : modifications directes d'un patron = commandes du module Patterns quand il est engagé (le patron est passé en paramètre) ; sinon code d'origine.
     Enregistrement (persist / saveSoon), médias et rendu restent à l'appelant. Garde-fou : tests/jalon4_7c. */
  function patCmd() { var h = patHost(); return h && h.commands ? h.commands : null; }
  function patSetField(p, f, v) { var c = patCmd(); if (c) { c.setField(p, f, v); return; } p[f] = v; }
  function patSetRaw(p, v) { var c = patCmd(); if (c) { c.setRaw(p, v); return; } p.raw = v.slice(0, 90000); p._v = (p._v || 0) + 1; }
  function patSetTranscript(p, text) { var c = patCmd(); if (c) { c.setTranscript(p, text); return; } p.raw = text; p.scanned = false; p._v = (p._v || 0) + 1; }
  function patMarkScanned(p) { var c = patCmd(); if (c) { c.markScanned(p); return; } p.scanned = true; }
  function patSetFolderField(p, v) { var c = patCmd(); if (c) { c.setFolderField(p, v); return; } if (v) p.folder = v; else delete p.folder; }
  function patSetFolder(p, id) { var c = patCmd(); if (c) { c.setFolder(p, id); return; } p.folder = id; }
  function patSetPhotoKind(p, i, v) { var c = patCmd(); if (c) { c.setPhotoKind(p, i, v); return; } p.photos[+i].kind = v; }
  function patAddPhoto(p, id, kind) { var c = patCmd(); if (c) { c.addPhoto(p, id, kind); return; } p.photos = (p.photos || []).concat([{ id: id, kind: kind }]); }
  function patSetStage(p, from, st) { var c = patCmd(); if (c) { c.setStage(p, from, st); return; } p.stage = st; p.stageAt = p.stageAt || {}; p.stageAt[st] = Date.now(); p.stagePrev = from; }
  function patRename(p, name) { var c = patCmd(); if (c) { c.rename(p, name); return; } p.title = name; p.source = p.source || {}; p.source.file = name + '.pdf'; }
  function patEnsureSource(p) { var c = patCmd(); if (c) { c.ensureSource(p); return; } p.source = p.source || {}; }
  function patSetSourcePdf(p, id) { var c = patCmd(); if (c) { c.setSourcePdf(p, id); return; } p.source.pdf = id; }
  function patSetSourceFileDefault(p, name) { var c = patCmd(); if (c) { c.setSourceFileDefault(p, name); return; } p.source.file = p.source.file || name; }
  function patSetSourcePages(p, n) { var c = patCmd(); if (c) { c.setSourcePages(p, n); return; } p.source.pages = n; }
  function patClearThumb(p) { var c = patCmd(); if (c) { c.clearThumb(p); return; } delete p.thumb; }
  function patSetThumb(p, id) { var c = patCmd(); if (c) { c.setThumb(p, id); return; } p.thumb = id; }
  function patSetFact(p, k, v) { var c = patCmd(); if (c) { c.setFact(p, k, v); return; } if (v === '' || v === undefined) delete p.f[k]; else p.f[k] = v; delete p.ai[k]; }
  function patSetChipFact(p, k, arr) { var c = patCmd(); if (c) { c.setChipFact(p, k, arr); return; } if (arr.length) p.f[k] = arr; else delete p.f[k]; }
  function patAddOption(p) { var c = patCmd(); if (c) { c.addOption(p); return; } p.opts = p.opts || []; p.opts.push({ id: uid(), group: 'Manches', name: '', desc: '', f: {}, measures: {}, counts: {}, ai: 0 }); }
  function patRemoveOption(p, i) { var c = patCmd(); if (c) { c.removeOption(p, i); return; } p.opts.splice(+i, 1); }
  function patSetOptionGrid(o, g, r, s, v) { var c = patCmd(); if (c) { c.setOptionGrid(o, g, r, s, v); return; } var gg = o[g] = o[g] || {}; gg[r] = gg[r] || {}; if (v === '') delete gg[r][s]; else gg[r][s] = parseFloat(v); }
  function patSetOptionFact(o, k, v) { var c = patCmd(); if (c) { c.setOptionFact(o, k, v); return; } if (v === '' || v === undefined) delete o.f[k]; else o.f[k] = v; o.ai = 0; }
  function patSetOptionProp(o, k, v) { var c = patCmd(); if (c) { c.setOptionProp(o, k, v); return; } o[k] = v; o.ai = 0; }
  function patCreate(title, raw, source) { var c = patCmd(); if (c) return c.createPattern(title, raw, source); return { id: uid(), title: title || 'Patron sans titre', created: Date.now(), status: 'brouillon', source: source || {}, raw: raw || '', f: {}, g: { measures: {}, counts: {} }, photos: [], ai: {}, ev: {}, gai: {}, opts: [] }; }
  function patMarkGuess(p, k, v, ev) { var c = patCmd(); if (c) { c.markGuess(p, k, v, ev); return; } p.f[k] = v; p.ai[k] = 1; p.ev[k] = ev; }
  function patRestore(rec, photos) { var c = patCmd(); if (c) return c.restorePattern(rec, photos); return { id: rec.id, title: rec.title || 'Patron restauré', created: rec.created || Date.now(), status: rec.status || 'brouillon', stage: rec.stage || undefined, folder: rec.folder || undefined, source: rec.source || {}, raw: rec.raw || rec.text || '', f: rec.fields || {}, g: { measures: rec.measures || {}, counts: rec.counts || {} }, photos: photos, ai: {}, ev: {}, gai: {}, opts: rec.options || [] }; }
  function patSetAnalysis(p, n, provider) { var c = patCmd(); if (c) { c.setAnalysis(p, n, provider); return; } p.analysis = { at: Date.now(), n: n, opts: (p.opts || []).length, provider: provider }; }
  function patNewFolder(name) { var c = patCmd(); if (c) return c.createFolder(name); return { id: 'd' + uid(), name: name, created: Date.now() }; }
  function patRenameFolder(f, name) { var c = patCmd(); if (c) { c.renameFolder(f, name); return; } f.name = name; }
  function patToggleFavAuthor(key) { var c = patCmd(); if (c) c.toggleFavAuthor(S.favAuthors, key); else { var i = S.favAuthors.indexOf(key); if (i >= 0) S.favAuthors.splice(i, 1); else S.favAuthors.push(key); } patKeep('carnet.favAuthors', S.favAuthors); }
  function patToggleGroup(id) { var c = patCmd(); if (c) c.toggleGroup(S.collapsedGroups, id); else { var cur = S.collapsedGroups[id] !== undefined ? !!S.collapsedGroups[id] : true; S.collapsedGroups[id] = cur ? 0 : 1; } patKeep('carnet.collapsed', S.collapsedGroups); }
  function patCollapseGroups(ids) { var c = patCmd(); if (c) c.collapseGroups(S.collapsedGroups, ids); else ids.forEach(function(id) { S.collapsedGroups[id] = 1; }); patKeep('carnet.collapsed', S.collapsedGroups); }
  function patExpandGroups(ids) { var c = patCmd(); if (c) c.expandGroups(S.collapsedGroups, ids); else ids.forEach(function(id) { delete S.collapsedGroups[id]; }); patKeep('carnet.collapsed', S.collapsedGroups); }
  function patSetGroup(v) { S.group = v; patKeep('carnet.group', v); }
/* @segment 5 */

  async function addPhotos(p, files, kind) {
    S.busy = 'Enregistrement des photos…';
    render();
    var n = 0;
    for (var i = 0; i < files.length; i++) {
      try {
        var b = await shrink(files[i], 1600);
        var id = patmNewId('img_');
        await patmSave(id, b);
        patAddPhoto(p, id, kind);
        n++;
      } catch (e) {
        toast('Photo ignorée');
      }
    }
    S.busy = '';
    persist();
    render();
    if (n) toast(n + ' photo(s) ajoutée(s).');
  }
/* @segment 6 */

  /* ============ Heuristiques & Contrôles ============ */
  function guessAuthor(t) {
    var ph = patHost(); if (ph) return ph.engine.guessAuthor(t);
    t = String(t || '').slice(0, 8000);
    var junk = /^(copyright|copyrights|copy|all|tous|toutes|droits?|rights?|reserved|r[eé]serv[eé]s?|pattern|patron|design|designs|www|http)(?![\p{L}])/iu;
    var cues = /(editor and designer|designed by|design by|designer|pattern by|created by|conçu par|créé par|modèle de|créatrice|créateur)\s*:?\s*/ig, m;
    while ((m = cues.exec(t))) {
      var rest = t.slice(m.index + m[0].length, m.index + m[0].length + 70);
      var n = rest.match(/^([A-ZÀ-Ý][\p{L}'’.-]+(?:[ \t]+[A-ZÀ-Ý][\p{L}'’.-]+){0,3})/u);
      if (n && !junk.test(n[1])) return n[1].trim().replace(/[.,;:]+$/, '');
    }
    var c = t.match(/©\s*(?:[Cc]opyright\s*)?(?:\d{4}\s*)?([A-ZÀ-Ý][\p{L}'’.-]+(?:[ \t]+[A-ZÀ-Ý][\p{L}'’.-]+){0,2})/u);
    return c && !junk.test(c[1]) ? c[1].trim() : '';
  }
/* @segment 7 */
  function guessGarment(t) {
    var ph = patHost(); if (ph) return ph.engine.guessGarment(t);
    t = String(t || '').slice(0, 4000);
    for (var i = 0; i < GARMENT_RE.length; i++) if (GARMENT_RE[i][0].test(t)) return GARMENT_RE[i][1];
    return '';
  }
/* @segment 8 */
  function patternOf(pr) { return pr.patternId ? S.patterns.find(function(p) { return p.id === pr.patternId; }) : null; }
/* @segment 9 */
  /* Choix du patron : liste déroulante avec une case de recherche en première ligne */
  function patPickHtml(pr, pats) { return dz(patPickHtmlRaw(pr, pats)); }
  function patPickHtmlRaw(pr, pats) {
    var cur = pats.find(function(x) { return x.id === pr.patternId; });
    function opt(id, label, key) {
      return '<button type="button" class="patpick-opt' + ((pr.patternId || '') === id ? ' on' : '') + '" role="option" data-act="patPickSet" data-id="' + esc(id) + '" data-k="' + esc(key) + '">' + esc(label) + '</button>';
    }
    return '<div class="fl patpick" id="patPick"><span class="n">Patron lié</span>' +
      '<button type="button" class="in patpick-btn" data-act="patPickOpen" aria-haspopup="listbox" aria-expanded="false"><span class="patpick-cur">' + esc(cur ? cur.title : '— Aucun —') + '</span><span aria-hidden="true">▾</span></button>' +
      '<div class="patpick-pop" hidden><input class="in" type="search" id="patPickQ" placeholder="Rechercher un patron…" autocomplete="off" autocapitalize="none" aria-label="Rechercher un patron">' +
      '<div class="patpick-list" role="listbox">' + opt('', '— Aucun —', '') +
      pats.map(function(x) { return opt(x.id, x.title, gkey((x.title || '') + ' ' + ((x.f && x.f.designer) || ''))); }).join('') +
      '<div class="sub patpick-none" hidden>Aucun patron ne correspond.</div></div></div></div>';
  }
  function patPickFilter(q) {
    var k = gkey(q), root = document.getElementById('patPick'), n = 0;
    if (!root) return;
    root.querySelectorAll('.patpick-opt, .dos-patpick__opt').forEach(function(b) {
      var show = !k || b.dataset.id === '' || (b.dataset.k || '').indexOf(k) >= 0;
      b.hidden = !show; if (show && b.dataset.id !== '') n++;
    });
    var none = root.querySelector('.patpick-none, .dos-patpick__none'); if (none) none.hidden = !(k && !n);
  }
  function patPickClose() {
    var root = document.getElementById('patPick'); if (!root) return;
    var pop = root.querySelector('.patpick-pop, .dos-patpick__pop'), btn = root.querySelector('.patpick-btn, .dos-patpick__btn');
    if (pop) pop.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false');
  }
/* @segment 10 */
  
  

  /* ============ Auteurs connus ============ */
  function knownAuthors() {
    var map = {};
    S.patterns.forEach(function(p) {
      var a = normAuthor(p.f && p.f.designer);
      if (!a) return;
      var k = gkey(a);
      map[k] = map[k] || { n: {}, c: 0 };
      map[k].n[a] = (map[k].n[a] || 0) + 1;
      map[k].c++;
    });
    return Object.keys(map).map(function(k) {
      var best = Object.keys(map[k].n).sort(function(x, y) { return map[k].n[y] - map[k].n[x]; })[0];
      return best;
    }).sort(function(a, b) { return a.localeCompare(b, 'fr'); });
  }
  function canonAuthor(a) {
    var k = gkey(a), l = knownAuthors();
    for (var i = 0; i < l.length; i++) if (gkey(l[i]) === k) return l[i];
    return normAuthor(a);
  }
  function authorFieldHtml(p, f, lab, badge, hint, ev) {
    var cur = normAuthor(p.f.designer), l = knownAuthors(), k = gkey(cur), showNew = S.newAuth === p.id;
    var sel = '<select class="in" id="f_designer_sel" data-authsel="1" aria-label="Auteur"><option value="">—</option>' +
      l.map(function(a) { return '<option value="' + esc(a) + '"' + (!showNew && gkey(a) === k ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') +
      '<option value="__new__"' + (showNew ? ' selected' : '') + '>+ Nouvel auteur…</option></select>';
    var inp = showNew ? '<input class="in" id="f_designer" data-k="designer" type="text" placeholder="Nom du créateur ou de la créatrice" value="' + esc(showNew ? '' : cur) + '">' : '';
    return '<div class="fl"><label for="f_designer_sel">' + lab + '</label>' + sel + inp + hint + ev + '</div>';
  }
/* @segment 11 */
  function dupKey(n) { return gkey(String(n || '').replace(/\.pdf$/i, '')); }
  function findDup(f) {
    var k = dupKey(f.name);
    return S.patterns.find(function(p) { return dupKey((p.source && p.source.file) || '') === k || dupKey(p.title) === k; });
  }
  function nameTaken(name, exceptId) {
    var k = dupKey(name);
    return S.patterns.some(function(p) { return p.id !== exceptId && (dupKey((p.source && p.source.file) || '') === k || dupKey(p.title) === k); });
  }
  function renameP(p, name) {
    patRename(p, name);
    persist();
  }
  function dupAutoName(f) {
    var base = f.name.replace(/\.pdf$/i, ''), n = 2;
    while (nameTaken(base + ' (' + n + ')')) n++;
    return base + ' (' + n + ').pdf';
  }
  function askDup(f, old) {
    return new Promise(function(resolve) {
      D = { step: 1, f: f, old: old, total: S.dupTotal || 0, resolve: resolve, oldName: old.title, newName: f.name.replace(/\.pdf$/i, '') + ' (2)', err: '' };
      renderDupe();
    });
  }
  function closeDupe(res) {
    var r = D && D.resolve;
    D = null;
    var el = $('#dupe');
    el.hidden = true;
    el.innerHTML = '';
    if (r) r(res);
  }
  function renderDupe() {
    var el = $('#dupe');
    if (!D) { el.hidden = true; return; }
    var h = '';
    if (D.step === 1) {
      h = '<h2>Ce fichier existe déjà</h2><p>« ' + esc(D.f.name) + ' » porte le même nom qu\'un patron déjà présent dans votre carnet (« ' + esc(D.old.title) + ' »).</p><p><b>Voulez-vous garder les deux ?</b></p>' +
        '<div class="row"><button class="btn primary grow" data-act="dupBoth">Oui, garder les deux</button><button class="btn grow" data-act="dupNo">Non</button></div>' +
        (D.total > 1 ? '<div class="stack" style="gap:8px;border-top:1px solid var(--line);padding-top:10px"><span class="sub"><b>' + D.total + ' fichiers</b> de cet import sont déjà dans votre carnet. Une seule réponse pour tous :</span>' +
          '<button class="btn" data-act="dupAllBoth">Tout garder (les deux versions)</button>' +
          '<button class="btn" data-act="dupAllNew">Tout remplacer (le nouveau remplace l\'ancien)</button>' +
          '<button class="btn small" data-act="dupAllOld" style="align-self:flex-start">Tout ignorer (garder les anciens)</button></div>' : '');
    } else if (D.step === 2) {
      h = '<h2>Renommer pour les distinguer</h2><p class="sub">Modifiez le nom de l\'ancien PDF, du nouveau, ou des deux. Les deux noms doivent être différents.</p>' +
        '<label class="fl"><span class="n">Ancien PDF</span><input class="in" id="dupOld" type="text" value="' + esc(D.oldName) + '"></label>' +
        '<label class="fl"><span class="n">Nouveau PDF</span><input class="in" id="dupNew" type="text" value="' + esc(D.newName) + '"></label>' +
        (D.err ? '<div class="note bad">' + esc(D.err) + '</div>' : '') +
        '<div class="row"><button class="btn primary grow" data-act="dupOk">Valider</button><button class="btn grow" data-act="dupBack">Retour</button></div>';
    } else {
      h = '<h2>Lequel garder ?</h2><p class="sub">Un seul des deux restera dans votre carnet.</p>' +
        '<button class="btn primary" data-act="dupKeepOld">Garder l\'ancien</button><span class="sub" style="margin-top:-6px">Le nouveau fichier est ignoré.</span>' +
        '<button class="btn" data-act="dupKeepNew">Garder le nouveau</button><span class="sub" style="margin-top:-6px">Il remplace l\'ancien : la fiche, les photos et le PDF de l\'ancien sont supprimés.</span>' +
        '<button class="btn small" data-act="dupBack" style="align-self:flex-start">Retour</button>';
    }
    el.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + h + '</div>';
    el.hidden = false;
  }

  function newPattern(title, raw, source) {
    var p = patCreate(title, raw, source);
    var a = guessAuthor(raw);
    if (a) patMarkGuess(p, 'designer', a, 'Repéré dans le texte');
    var g = guessGarment((title || '') + ' ' + (raw || '').slice(0, 1500));
    if (g) patMarkGuess(p, 'garment', g, 'Déduit du titre');
    return p;
  }
/* @segment 12 */
  function normAuthor(s) { var ph = patHost(); if (ph) return ph.engine.normAuthor(s); return String(s || '').replace(/\s+/g, ' ').replace(/[.,;:]+$/, '').trim(); }

  /* « Copyright », « All rights reserved »… ne sont pas des auteurs : jamais traités comme tels (affichage, regroupements, rangement). */
  function isFakeAuthor(s) { return /^(©|copyright|copyrights|copy|all rights|tous droits|droits? reserv|rights? reserved)/.test(gkey(s)); }
  function realAuthor(p) { var a = normAuthor(p.f.designer); return isFakeAuthor(a) ? '' : a; }
  function fakeFolders() { return S.folders.filter(function(f) { return isFakeAuthor(f.name); }); }
  function fakeAuthorPatterns() { return S.patterns.filter(function(p) { return p.f.designer && isFakeAuthor(p.f.designer); }); }
  function fixFakeAuthors() {
    var fp = fakeAuthorPatterns(), ff = fakeFolders(), moved = 0;
    fp.forEach(function(p) { patSetFact(p, 'designer', ''); });
    ff.forEach(function(f) {
      S.patterns.forEach(function(p) { if (p.folder === f.id) { patSetFolderField(p, ''); moved++; } });
      var i = S.folders.indexOf(f); if (i >= 0) foldersRemoveAt(i);
    });
    saveFolders(); persist();
    toast(ff.length ? 'Faux dossier retiré : ' + moved + ' patron' + (moved > 1 ? 's' : '') + ' remis dans « À classer ».' : 'Faux auteur effacé sur ' + fp.length + ' patron' + (fp.length > 1 ? 's' : '') + '.');
    render();
  }
  function folderFor(name) {
    var k = gkey(name), f = S.folders.find(function(x) { return gkey(x.name) === k; });
    if (!f) { f = patNewFolder(name); foldersAppend(f); saveFolders(); }
    return f;
  }
  function autoFile(p, mode) {
    var name = mode === 'author' ? normAuthor(p.f.designer) : String(p.f.garment || '');
    if (!name || p.folder) return false;
    patSetFolder(p, folderFor(name).id);
    persist();
    return true;
  }
  function autoFileAll(mode) {
    var n = 0;
    S.patterns.forEach(function(p) { if (autoFile(p, mode)) n++; });
    toast(n ? n + ' patron(s) classé(s).' : 'Rien à classer.');
  }

  function filled(v) { var ph = patHost(); if (ph) return ph.engine.filled(v); return Array.isArray(v) ? v.length > 0 : (v !== undefined && v !== null && v !== ''); }
  function completeness(p) {
    var ph = patHost(); if (ph) return ph.engine.completeness(p);
    var tot = 0, done = 0;
    ALLF.forEach(function(f) { if (f.core) { tot++; if (filled(p.f[f.k])) done++; } });
    var sizes = p.f.sizes || [];
    ['measures', 'counts'].forEach(function(g) {
      CORE_ROWS[g].forEach(function(r) {
        sizes.forEach(function(s) {
          tot++;
          if (filled((p.g[g][r] || {})[s])) done++;
        });
      });
    });
    tot += 2;
    var ph = p.photos || [];
    if (ph.some(function(x) { return x.kind !== 'fini'; })) done++;
    if (ph.some(function(x) { return x.kind === 'fini'; })) done++;
    return tot ? done / tot : 0;
  }

  function checks(p) {
    var ph = patHost(); if (ph) return ph.engine.checks(p);
    var out = [], f = p.f, sizes = f.sizes || [], g = p.g, gs = +f.gauge_sts, gr = +f.gauge_rows;
    if (!(p.raw || '').trim()) out.push(['bad', 'Aucun texte de patron. Importez un PDF ou collez le texte.']);
    if (!gs || !gr) out.push(['bad', 'Échantillon incomplet : indiquez les mailles et les rangs pour 10 cm.']);
    if (!sizes.length) out.push(['bad', 'Aucune taille sélectionnée.']);
    MEASURES.forEach(function(m) {
      var vals = sizes.map(function(s) { return [s, +(g.measures[m[0]] || {})[s]]; }).filter(function(x) { return x[1]; });
      for (var i = 1; i < vals.length; i++) {
        if (vals[i][1] < vals[i - 1][1]) {
          out.push(['warn', m[1] + ' : la taille ' + vals[i][0] + ' (' + vals[i][1] + ') est plus petite que ' + vals[i - 1][0] + ' (' + vals[i - 1][1] + ').']);
          break;
        }
      }
    });
    var okc = 0;
    if (gs) sizes.forEach(function(s) {
      var b = +(g.measures.bust || {})[s], c = +(g.counts.chest || {})[s];
      if (b && c) {
        var w = c / gs * 10, d = Math.abs(w - b) / b;
        if (d > 0.04) out.push(['warn', 'Taille ' + s + ' : ' + c + ' mailles donnent ~' + Math.round(w) + ' cm au lieu de ' + b + ' cm.']);
        else okc++;
      }
    });
    if (okc) out.push(['ok', okc + ' taille(s) : mailles et tour de poitrine concordent avec l\'échantillon.']);
    var ph = p.photos || [];
    if (!ph.some(function(x) { return x.kind !== 'fini'; })) out.push(['warn', 'Pas de photo ni de croquis du patron.']);
    if (!ph.some(function(x) { return x.kind === 'fini'; })) out.push(['warn', 'Pas de photo du résultat tricoté.']);
    return out;
  }

  /* ============ Extraction IA ============ */
  function coerce(f, v) {
    var ph = patHost(); if (ph) return ph.engine.coerce(f, v);
    if (v === undefined || v === null || v === '') return undefined;
    if (f.t === 'select') { v = String(v); return f.o.indexOf(v) >= 0 ? v : undefined; }
    if (f.t === 'multi') {
      if (!Array.isArray(v)) return undefined;
      v = v.filter(function(x) { return f.o.indexOf(x) >= 0; });
      return v.length ? v : undefined;
    }
    if (f.t === 'number') { v = parseFloat(v); return isNaN(v) ? undefined : v; }
    return String(v).slice(0, 600);
  }
  function fieldDef(k) { var ph = patHost(); if (ph) return ph.engine.fieldDef(k); return ALLF.find(function(x) { return x.k === k; }); }
/* @segment 13 */

  function findOpt(p, g, name) {
    var ph = patHost(); if (ph) return ph.engine.findOpt(p, g, name);
    var k = (String(g) + '|' + String(name)).toLowerCase();
    return (p.opts || []).find(function(o) { return (o.group + '|' + o.name).toLowerCase() === k; });
  }
/* @segment 14 */

  function mergeOptions(p, list, over) {
    var ph = patHost(); if (ph) return ph.engine.mergeOptions(p, list, over);
    if (!Array.isArray(list)) return 0;
    p.opts = p.opts || [];
    var n = 0;
    if (over) p.opts = p.opts.filter(function(o) { return !o.ai; });
    list.forEach(function(o) {
      if (!o || !o.name || !GROUPDEF[o.group]) return;
      if (findOpt(p, o.group, o.name)) return;
      var def = GROUPDEF[o.group], of = {};
      Object.keys(o.fields || {}).forEach(function(k) {
        if (def.fields.indexOf(k) < 0) return;
        var f = fieldDef(k);
        if (!f) return;
        var raw = o.fields[k];
        if (raw && typeof raw === 'object' && 'v' in raw) raw = raw.v;
        var v = coerce(f, raw);
        if (v !== undefined) of[k] = v;
      });
      p.opts.push({
        id: uid(), group: o.group, name: String(o.name).slice(0, 80),
        desc: String(o.desc || '').slice(0, 500), f: of, measures: {}, counts: {},
        q: String(o.q || '').slice(0, 160), ai: 1
      });
      n++;
    });
    return n;
  }

  function specText(keys) {
    var ph = patHost(); if (ph) return ph.engine.specText(keys);
    return ALLF.filter(function(f) { return keys ? keys.indexOf(f.k) >= 0 : f.k.indexOf('r_') !== 0; }).map(function(f) {
      return f.k + ' (' + ({
        text: 'texte court', long: 'texte', number: 'nombre' + (f.u ? ' en ' + f.u : ''),
        select: 'une valeur parmi : ' + (f.o || []).join(' | '),
        multi: 'liste de valeurs parmi : ' + (f.o || []).join(' | ')
      }[f.t]) + ') = ' + f.l;
    }).join('\n');
  }
  function groupSpec() {
    var ph = patHost(); if (ph) return ph.engine.groupSpec();
    return GROUP_NAMES.map(function(g) { var d = GROUPDEF[g]; return '- ' + g + (d.fields.length ? ' (clés permises : ' + d.fields.join(', ') + ')' : ''); }).join('\n');
  }
/* @segment 15 */
  function sizeInfo(p) {
    return (p.f.sizes && p.f.sizes.length ? p.f.sizes.join(', ') : 'à déterminer parmi XS, S, M, L, XL, XXL, 3XL') + (p.f.size_map ? '. Noms dans le patron : ' + p.f.size_map : '');
  }
/* @segment 16 */

  async function analyze(p, o) {
    o = o || {};
    var over = !!o.over;
    if (!(p.raw || '').trim()) { toast('Ajoutez d\'abord le texte du patron.'); return false; }
    var txt = proc(p).clean.slice(0, 70000), n = 0, opt = 0, ok = false, usedProvider = '';
    var signal = sig();
    try {
      S.busy = 'Étape 1 sur 2 : fiche, tailles et variantes…';
      render();
      var r1 = await callAI(prompt1(txt), { json: true, signal: signal });
      usedProvider = r1.provider;
      n += applyAI(p, r1.data, null, over);
      opt += mergeOptions(p, r1.data && r1.data.options, over);
      persist();
      ok = true;
    } catch (e) {
      toast(aiMsg(e));
      if (e && e.code === 'cancelled') { S.busy = ''; render(); return false; }
    }
    if (ok) {
      try {
        S.busy = 'Étape 2 sur 2 : tableaux par taille…';
        render();
        var r2 = await callAI(prompt2(txt, p), { json: true, signal: signal });
        usedProvider = r2.provider || usedProvider;
        n += applyGrids(p, r2.data, over) + applyOptGrids(p, r2.data && r2.data.options, over);
      } catch (e) {
        toast(aiMsg(e));
      }
      patSetAnalysis(p, n, usedProvider);
      persist();
      toast(n + ' valeurs remplies via ' + usedProvider + '.');
    }
    if (ok && S.opts.autoFile && !p.folder) autoFile(p, S.opts.autoFile);
    S.busy = '';
    render();
    return ok;
  }
/* @segment 17 */

  async function readAndAnalyze(p) {
    var ok = await aiRead(p);
    S.busy = '';
    render();
    if (ok && S.opts.auto) await analyze(p);
  }

  /* ============ Import PDF, Miniatures et Visionneuse ============ */
  async function storeThumb(p, pdf) {
    var page = await pdf.getPage(1), v0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 360 / v0.width });
    var c = document.createElement('canvas');
    c.width = Math.round(vp.width);
    c.height = Math.round(vp.height);
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    var b = await new Promise(function(res) { c.toBlob(res, 'image/jpeg', 0.8); });
    var tid = patmIdFor('th_', p.id);
    await patmSave(tid, b);
    patSetThumb(p, tid);
    persist();
    if (S.tab === 'lib') render();
  }

  async function handleFiles(files) {
    if(S.importRunning) {toast('Un import est déjà en cours.');return;}
    S.importRunning=true; S.importStop=false; S.importRows=files.map(function(f){return {name:f.name,status:'En attente'};});
    var dupAll = null, dupSeen = {};
    S.dupTotal = files.filter(function(f) {
      if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return false;
      var k = dupKey(f.name), d = !!dupSeen[k] || !!findDup(f);
      dupSeen[k] = 1; return d;
    }).length;
    if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){});
    try {await safetySnapshot();} catch(e) {S.importRunning=false;storageFailure(e);return;}
    S.tab = 'add';
    var last = null, made = [];
    for (var i = 0; i < files.length; i++) {
      if(S.importStop) break;
      var item=S.importRows[i],pendingReplace=null;item.status='Lecture en cours';
      var f = files[i];
      if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
        item.status='Format non supporté'; S.log.unshift({ ok: 0, m: f.name + ' : format non supporté (PDF uniquement).' });
        continue;
      }
      var fname = f.name, old = findDup(f);
      if (old) {
        var dd;
        if (dupAll) dd = { action: dupAll };
        else {
          S.busy = '';
          render();
          dd = await askDup(f, old);
          if (dd.all) dupAll = dd.action;
        }
        if (dd.action === 'old') { item.status='Ignoré (doublon)';
          S.log.unshift({ ok: 1, m: f.name + ' : ignoré, l\'ancien est conservé.' });
          continue;
        }
        if (dd.action === 'new') {
          pendingReplace=old;
        }
        if (dd.action === 'both') {
          renameP(old, dd.oldName);
          fname = dd.newName + '.pdf';
        }
        if (dd.action === 'bothAuto') { fname = dupAutoName(f); }
      }
      S.busy = 'Lecture de ' + fname + '…';
      render();
      try {
        var r = await pdfToPages(f);
        var raw = r.pages.map(function(pg) { return pg.join('\n'); }).join('\n\f\n');
        var chars = raw.replace(/\s/g, '').length;
        var p = newPattern(fname.replace(/\.pdf$/i, ''), raw.slice(0, 90000), { file: fname, pages: r.pages.length });
        if (chars < 150 * Math.max(1, Math.min(r.pages.length, 3))) patMarkScanned(p);
        var pdfId = patmIdFor('pdf_', p.id);
        await patmSave(pdfId, f);
        patSetSourcePdf(p, pdfId);
        pdfs.set(p.id, r);
        if (S.opts.autoFile) autoFile(p, S.opts.autoFile);
        if (S.opts.autoProj) newProject({ name: p.title, patternId: p.id, stage: 'attente' });
        patternsPrepend(p);
        clearTimeout(persistTimer);persistTimer=null;
        try {await persistNow();} catch(e) {patternsRemoveById(p.id);throw e;}
        if(pendingReplace) {
          /* le nouveau patron reprend les projets et le dossier de l'ancien */
          pjRelinkPattern(pendingReplace.id, p.id);
          if (pendingReplace.folder && !p.folder) patSetFolder(p, pendingReplace.folder);
          pdfs.delete(pendingReplace.id);removeP(pendingReplace);await persistNow();
        }
        last = p;
        made.push(p);
        try {await storeThumb(p,r.pdf);await persistNow();} catch(e) {console.warn(e);}
        item.status='Enregistré'; if(r.pdf.destroy) await r.pdf.destroy();pdfs.delete(p.id);blobs.delete(pdfId);
        S.log.unshift({ ok: 1, m: fname + ' : ' + r.pages.length + ' page(s) importée(s).' });
      } catch (e) {
        item.status='Échec : '+(e.message || 'lecture ou stockage impossible');
        S.log.unshift({ok:0,m:fname+' : '+item.status});
        if(e.name==='QuotaExceededError' || document.getElementById('storageFailure')) S.importStop=true;
      }
    }
    S.importRunning=false;S.importRows.forEach(function(x){if(x.status==='En attente') x.status='Non traité (arrêt)';});
    try {await safetySnapshot();} catch(e) {storageFailure(e);}
    S.bkHide=false; S.busy = '';
    if (last && files.length === 1) openP(last.id);
    else render();

    if (S.opts.auto && made.length && hasAnyAiKey()) {
      for (var j = 0; j < made.length; j++) {
        var q = made[j];
        if (q.scanned) {
          var rd = await aiRead(q);
          S.busy = '';
          if (!rd) continue;
        }
        await analyze(q);
      }
    }
  }
/* @segment 18 */

  async function queueThumbs() {
    if (thumbQ) return;
    thumbQ = true;
    try {
      var list = S.patterns.slice();
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (p.thumb) { await loadBlob(p.thumb); continue; }
        if (thumbTried[p.id]) continue;
        if (!(pdfs.has(p.id) || (p.source && p.source.pdf))) continue;
        thumbTried[p.id] = 1;
        var d = await getPdf(p);
        if (!d) continue;
        await storeThumb(p, d.pdf);
      }
      resolveLazyMedia();
    } catch (e) {}
    thumbQ = false;
  }

  async function attachPdf(p, f) {
    S.busy = 'Enregistrement du PDF…';
    render();
    try {
      var buf = await f.arrayBuffer();
      var pdf = await pdfOpen(new Uint8Array(buf.slice(0)));
      pdfs.set(p.id, { pdf: pdf });
      patEnsureSource(p);
      var pdfId = patmIdFor('pdf_', p.id);
      await patmSave(pdfId, f);
      patSetSourcePdf(p, pdfId);
      patSetSourceFileDefault(p, f.name);
      patSetSourcePages(p, pdf.numPages);
      patClearThumb(p);
      await storeThumb(p, pdf);
      persist();
      toast('PDF associé au patron.');
    } catch (e) { toast('Impossible d\'associer ce PDF.'); }
    S.busy = '';
    render();
  }
/* @segment 19 */

  function mergeById(cur, inc) {
    var out = (cur || []).slice();
    (inc || []).forEach(function(x) {
      var i = x && x.id ? out.findIndex(function(y) { return y.id === x.id; }) : -1;
      if (i >= 0) out[i] = x; else out.push(x);
    });
    return out;
  }
/* @segment 20 */

  function patchFrom(html, id) {
    var tmp = document.createElement('div'); tmp.innerHTML = html;
    var n = tmp.querySelector('#' + id), c = document.getElementById(id);
    if (n && c) c.innerHTML = n.innerHTML;
  }
/* @segment 21 */

  /* ============ Onglet Idées (Tableau Pinterest + Bloc-note rapide) ============ */
  
  function findHtml(q) {
    var k = gkey(q);
    if (k.length < 2) return '<p class="sub">Tapez au moins 2 lettres pour chercher dans vos patrons, projets et épingles.</p>';
    function grp(t, rows) { return rows.length ? '<div class="card stack"><div class="row"><h3 class="grow">' + t + '</h3><span class="chip mute num">' + rows.length + '</span></div>' + rows.join('') + '</div>' : ''; }
    var st = 'justify-content:flex-start;text-align:left';
    var lh = libHost(), sr = lh ? lh.search.run(q, { patterns: S.patterns, projects: S.projects, ideas: S.ideas, boards: S.boards, docs: S.docs }, { yarnNames: pjYarnNames }) : null;
    var pats = (sr ? sr.patterns : S.patterns.filter(function(p) { return gkey(p.title + ' ' + JSON.stringify(p.f || {})).indexOf(k) >= 0; }).slice(0, 20)).map(function(p) {
      return '<button type="button" class="btn" style="' + st + '" data-act="open" data-id="' + esc(p.id) + '">' + esc(p.title) + (p.f && p.f.designer ? ' <span class="sub">· ' + esc(p.f.designer) + '</span>' : '') + '</button>';
    });
    var pjs = (sr ? sr.projects : S.projects.filter(function(x) { return gkey([x.name, (x.log || []).map(function(e) { return e.text || ''; }).join(' '), pjYarnNames(x), x.needles, x.size].join(' ')).indexOf(k) >= 0; }).slice(0, 20)).map(function(x) {
      return '<button type="button" class="btn" style="' + st + '" data-act="openPj" data-id="' + esc(x.id) + '">' + esc(x.name) + ' <span class="sub">· ' + esc(PJ_ONE[pjStageOf(x)]) + '</span></button>';
    });
    var pins = (sr ? sr.pins : S.ideas.filter(function(i) {
      var bn = pinBoardIds(i).map(function(id) { return S.boards.filter(function(b) { return b.id === id; })[0].name; }).join(' ');
      return gkey([i.title, i.note, i.tag, bn].join(' ')).indexOf(k) >= 0;
    }).slice(0, 20)).map(function(i) {
      var lab = esc(i.title || i.note || i.tag || 'Épingle') + ' <span class="sub">· ' + esc(i.tag || 'Idée') + '</span>';
      return (i.mediaId && i.mediaType !== 'video') ? '<button type="button" class="btn" style="' + st + '" data-act="lightbox" data-id="' + esc(i.mediaId) + '">' + lab + '</button>' : '<button type="button" class="btn" style="' + st + '" data-act="tab" data-v="idea">' + lab + '</button>';
    });
    var docsR = (sr ? sr.docs : S.docs.filter(function(x) { return gkey([x.title, x.content, x.category].join(' ')).indexOf(k) >= 0; }).slice(0, 20)).map(function(x) {
      return '<button type="button" class="btn" style="' + st + '" data-act="docFind" data-q="' + esc(q) + '">' + esc(x.title) + ' <span class="sub">· ' + esc(x.category || 'Note') + '</span></button>';
    });
    return (grp('Patrons', pats) + grp('Projets', pjs) + grp('Journal', docsR) + grp('Épingles', pins)) || '<p class="sub">Aucun résultat.</p>';
  }
/* @segment 22 */
  function viewFav() { return dzp(viewFavRaw()); }
  function viewFavRaw() {
    var ps = S.patterns.filter(function(p) { return p.fav; });
    {
      return (ps.length ? '<div class="dos-favlist">' + ps.map(function(p) {
        var m = [p.f && p.f.garment ? 'Dossier · ' + esc(p.f.garment) : ''].filter(Boolean).join('');
        return '<div class="dos-favrow"><button type="button" class="dos-favrow__main" data-act="open" data-id="' + esc(p.id) + '"><span class="dos-favrow__thumb">' + coverImgHtml(p, '') + '</span><span class="dos-favrow__txt"><strong>' + esc(p.title) + '</strong>' + (m ? '<span class="dos-muted">' + m + '</span>' : '') + '</span></button>' +
          '<button type="button" class="dos-btn dos-btn--icon" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="true" aria-label="Retirer des favoris">★</button></div>';
      }).join('') + '<p class="dos-muted dos-favlist__foot">Un clic ouvre la fiche du patron.</p></div>' :
        '<div class="dos-empty"><p>Aucun favori pour l’instant. Appuyez sur l’étoile d’un patron pour le retrouver ici.</p><button type="button" class="dos-btn" data-act="tab" data-v="lib">Voir mes patrons</button></div>');
    }
    return '<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1 class="grow">Mes favoris</h1><span class="chip mute num">' + ps.length + '</span></div>' +
      (ps.length ? '<div class="pgrid">' + ps.map(cardHtml).join('') + '</div>' :
        '<div class="empty"><p>Aucun favori pour l’instant. Appuie sur l’étoile d’un patron pour le retrouver ici.</p><button class="btn small" data-act="tab" data-v="lib">Voir mes patrons</button></div>');
  }
  function viewFind() { return dzp(viewFindRaw()); }
  function viewFindRaw() {
    return '<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1 class="grow">Recherche</h1></div>' +
      '<div class="stack"><input class="in" id="gq" type="search" placeholder="Patrons, projets, épingles…" autocomplete="off" value="' + esc(S.fq) + '"><div id="gRes" class="stack">' + findHtml(S.fq) + '</div></div>';
  }
/* @segment 23 */
  function statusChip(s) {
    return '<span class="chip ' + (s === 'validé' ? 'ok' : s === 'à vérifier' ? 'warn' : 'mute') + '">' + esc(s) + '</span>';
  }
/* @segment 24 */

  function coverImgHtml(p, alt) {
    var url = p.thumb ? getBlobUrl(p.thumb) : '';
    if (url) return '<img alt="' + esc(alt) + '" src="' + esc(url) + '" loading="lazy" decoding="async">';
    if (p.thumb) return '<img alt="' + esc(alt) + '" loading="lazy" decoding="async" data-blob-id="' + esc(p.thumb) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">';
    var has = !!((p.source && p.source.pdf) || pdfs.has(p.id));
    return '<span class="ph">' + (has ? 'Miniature…' : 'Sans PDF') + '</span>';
  }

  function cardHtml(p) {
    var c = Math.round(completeness(p) * 100);
    var meta = [p.f.designer, p.f.garment].filter(Boolean).map(esc).join(' · ');
    {
      var np = projectsOf(p.id).length;
      return '<article class="dos-panel dos-pcard"><button type="button" class="dos-pcard__cover" data-act="viewPdf" data-id="' + esc(p.id) + '" aria-label="Voir le PDF">' + coverImgHtml(p, 'Première page') + '</button>' +
        '<div class="dos-pcard__info"><button type="button" class="dos-pcard__title" data-act="viewPdf" data-id="' + esc(p.id) + '" title="Ouvrir le PDF">' + esc(p.title) + '</button>' +
        (meta ? '<span class="dos-muted">' + meta + '</span>' : '') +
        '<span class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--chip" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button>' +
        (np ? '<span class="dos-tag">' + np + ' projet' + (np > 1 ? 's' : '') + '</span>' : '') + '<span class="dos-tag">' + esc(p.status) + '</span></span>' +
        '<span class="dos-row"><span class="dos-meter" role="img" aria-label="Fiche complète à ' + c + ' %"><i style="width:' + c + '%"></i></span><span class="dos-muted">' + c + ' %</span></span>' +
        '<span class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="newProjFor" data-id="' + esc(p.id) + '">+ Nouveau projet</button>' +
        '<button type="button" class="dos-btn" data-act="open" data-id="' + esc(p.id) + '">Ouvrir la fiche</button></span></div></article>';
    }
    return '<div class="pcard">' +
      '<button class="cover" data-act="viewPdf" data-id="' + esc(p.id) + '" aria-label="Voir le PDF">' + coverImgHtml(p, 'Première page') + '</button>' +
      '<div class="pinfo">' +
      '<div class="stack" style="gap:4px">' +
      '<button type="button" class="ptitle" data-act="viewPdf" data-id="' + esc(p.id) + '" title="Ouvrir le PDF">' + esc(p.title) + '</button>' +
      (meta ? '<span class="sub">' + meta + '</span>' : '') +
      '<span class="chips">' + (function() {
        var fk = p.f.designer ? gkey(normAuthor(p.f.designer)) : '';
        return '<button type="button" class="chip favb' + (p.fav ? ' on' : '') + '" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button>'; 
      })() + (projectsOf(p.id).length ? '<span class="chip ok">' + projectsOf(p.id).length + ' projet' + (projectsOf(p.id).length > 1 ? 's' : '') + '</span>' : '') + statusChip(p.status) + '</span>' +
      '</div>' +
      '<div class="stack" style="gap:6px;margin-top:6px">' +
      '<span class="row"><span class="bar grow"><i style="width:' + c + '%"></i></span><span class="sub num">' + c + ' %</span></span>' +
      '<button class="btn small" data-act="newProjFor" data-id="' + esc(p.id) + '">+ Nouveau projet</button>' +
      '<button class="btn small" data-act="open" data-id="' + esc(p.id) + '">Ouvrir la fiche</button>' +
      '</div>' +
      '</div></div>';
  }

  function isFavA(k) { return S.favAuthors.indexOf(k) >= 0; }
  function favFirst(ps) {
    if (!S.favAuthors.length) return ps;
    var f = [], o = [];
    ps.forEach(function(p) { (p.f.designer && isFavA(gkey(normAuthor(p.f.designer))) ? f : o).push(p); });
    return f.concat(o);
  }
  function groupsOf(ps, mode) {
    var map = {}, order = [];
    function add(key, label, fid, p) {
      if (!map[key]) { map[key] = { key: key, label: label, fid: fid, ps: [] }; order.push(key); }
      if (p) map[key].ps.push(p);
    }
    if (mode === 'folder') S.folders.forEach(function(f) { add(f.id, f.name, f.id, null); });
    if (mode === 'garment') {
      /* Ces deux collections restent visibles même avant d'y ranger un patron. */
      add(gkey('Robe'), 'Robe', null, null);
      add(gkey('Pantalon / short'), 'Pantalon / short', null, null);
    }
    ps.forEach(function(p) {
      if (mode === 'folder') {
        var f = S.folders.find(function(x) { return x.id === p.folder; });
        if (f) add(f.id, f.name, f.id, p);
        else add('_none', 'Sans dossier', null, p);
      } else if (mode === 'author') {
        var a = realAuthor(p);
        add(a ? gkey(a) : '_none', a || 'Auteur inconnu', null, p);
      } else {
        var g = p.f.garment;
        add(g ? gkey(g) : '_none', g || 'Pièce non précisée', null, p);
      }
    });
    var arr = order.map(function(k) { return map[k]; });
    if (S.q.trim() || S.fStatus !== 'all' || S.fDiff !== 'all' || S.fStage !== 'all') arr = arr.filter(function(g) { return g.ps.length; });
    arr.forEach(function(g) { g.fav = mode === 'author' && isFavA(g.key); });
    arr.sort(function(a, b) {
      if (a.key === '_none') return 1;
      if (b.key === '_none') return -1;
      if (a.fav !== b.fav) return a.fav ? -1 : 1;
      return String(a.label).localeCompare(String(b.label), 'fr');
    });
    return arr;
  }

  function groupCollapseId(g) {
    return S.group + ':' + g.key;
  }

  function isGroupCollapsed(g) {
    var id = groupCollapseId(g);
    return S.collapsedGroups[id] !== undefined ? !!S.collapsedGroups[id] : true;
  }

  function groupHead(g) {
    var col = isGroupCollapsed(g);
    var cid = groupCollapseId(g);
    var garmentIcons = {
      'pull': 'cat_pull', 'cardigan': 'cat_cardigan', 'gilet sans manches': 'cat_vest',
      'top / debardeur': 'cat_top', 'robe': 'cat_dress', 'jupe': 'cat_skirt',
      'bonnet': 'cat_beanie', 'echarpe / snood': 'cat_scarf', 'chale': 'cat_shawl',
      'chaussettes': 'cat_socks', 'mitaines / gants': 'cat_mittens', 'couverture': 'cat_blanket',
      'sac': 'cat_bag', 'pantalon / short': 'cat_pants', 'autre': 'cat_other'
    };
    var iconKey = S.group === 'folder' ? (garmentIcons[gkey(g.label)] || 'folder_pixel') : S.group === 'author' ? 'pj' :
      S.group === 'garment' ? (garmentIcons[gkey(g.label)] || 'cat_other') : 'lib';
    {
      var bh = '<div class="dos-group__head"><button type="button" class="dos-group__toggle" data-act="toggleGrp" data-gid="' + esc(cid) + '" aria-expanded="' + (!col) + '"><span aria-hidden="true">' + (col ? '▸' : '▾') + '</span>' +
        (S.group === 'author' ? '' : blissIco('folder')) + '<h2 class="dos-group__name">' + esc(g.label) + '</h2><span class="dos-tag">' + g.ps.length + (S.group === 'author' ? ' patron' + (g.ps.length > 1 ? 's' : '') : '') + '</span></button>' +
        (S.group === 'author' && g.key !== '_none' ? '<button type="button" class="dos-btn dos-btn--chip" data-act="favAuth" data-a="' + esc(g.key) + '" aria-pressed="' + !!g.fav + '" title="Auteur favori">' + (g.fav ? '★ Favori' : '☆ Favori') + '</button>' : '');
      if (S.group === 'folder' && g.fid) {
        if (S.renameId === g.fid) bh += '<div class="dos-row dos-wrap" data-stop="1"><input class="dos-input" id="renameIn" aria-label="Nouveau nom du dossier" value="' + esc(g.label) + '"><button type="button" class="dos-btn dos-btn--primary" data-act="renSave" data-id="' + esc(g.fid) + '">Enregistrer</button><button type="button" class="dos-btn" data-act="renCancel">Annuler</button></div>';
        else bh += '<button type="button" class="dos-btn" data-act="renF" data-id="' + esc(g.fid) + '">Renommer</button><button type="button" class="dos-btn dos-btn--danger" data-act="delF" data-id="' + esc(g.fid) + '">Supprimer</button>';
      }
      return bh + '</div>';
    }
    var groupIcon = S.group === 'author' ? '<span class="folder-count">' + g.ps.length + '</span>' : ico(iconKey);
    var h = '<div class="gh" data-act="toggleGrp" data-gid="' + esc(cid) + '" role="button" tabindex="0" aria-expanded="' + (!col) + '">' +
      '<span class="chev" aria-hidden="true">' + (col ? '▸' : '▾') + '</span>' +
      '<span class="library-folder-icon" aria-hidden="true">' + groupIcon + '</span>' +
      '<h2>' + esc(g.label) + '</h2>' +
      (S.group === 'author' ? '' : '<span class="chip mute num">' + g.ps.length + '</span>') +
      (S.group === 'author' && g.key !== '_none' ? '<button type="button" class="chip favb' + (g.fav ? ' on' : '') + '" data-act="favAuth" data-a="' + esc(g.key) + '" aria-pressed="' + !!g.fav + '" title="Auteur favori">' + (g.fav ? '★ Favori' : '☆ Favori') + '</button>' : '');

    if (S.group === 'folder' && g.fid) {
      if (S.renameId === g.fid) {
        h += '<div class="row" style="width:100%" data-stop="1"><input class="in grow" id="renameIn" value="' + esc(g.label) + '"><button class="btn small primary" data-act="renSave" data-id="' + esc(g.fid) + '">Enregistrer</button><button class="btn small" data-act="renCancel">Annuler</button></div>';
      } else {
        h += '<button class="btn small" data-act="renF" data-id="' + esc(g.fid) + '">Renommer</button><button class="btn small danger" data-act="delF" data-id="' + esc(g.fid) + '">Supprimer</button>';
      }
    }
    return h + '</div>';
  }

  function filteredPatterns() {
    var q = S.q.trim().toLowerCase();
    return S.patterns.filter(function(p) {
      if (S.fStatus !== 'all' && p.status !== S.fStatus) return false;
      if (S.fStage !== 'all' && stageOf(p) !== S.fStage) return false;
      if (S.fDiff !== 'all' && p.f.difficulty !== S.fDiff) return false;
      if (q && (p.title + ' ' + (p.f.garment || '') + ' ' + (p.f.designer || '') + ' ' + (p.f.yarn_name || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }

  function listHtml() {
    var ps = filteredPatterns();
    if ((!S.patterns.length)) return '<div class="dos-panel dos-panel--dashed dos-empty"><h2 class="dos-h2">Aucun patron pour l\'instant</h2><p class="dos-muted">Importez vos patrons PDF ou collez un texte pour construire votre bibliothèque et entraîner votre futur générateur.</p><div class="dos-row dos-center"><button type="button" class="dos-btn dos-btn--primary" data-act="kxAdd">+ Importer un patron</button><label class="dos-btn" for="restoreIn2">Restaurer une sauvegarde</label><input id="restoreIn2" class="dos-sr-only" type="file" multiple accept=".zip,.jsonl,application/zip,application/json"></div></div>';
    if ((S.patterns.length) && !ps.length) return '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">Aucun patron ne correspond à vos filtres.</p><button type="button" class="dos-btn" data-act="resetFilters">Réinitialiser</button></div>';
    if (S.fOpen === 'inbox') return inboxPageHtml(ps);
    if ((S.group === 'all')) return '<div class="dos-pgrid">' + favFirst(ps).map(cardHtml).join('') + '</div>';
    if (!S.patterns.length) {
      return '<div class="empty"><h2>Aucun patron pour l\'instant</h2><p>Importez vos patrons PDF ou collez un texte pour construire votre bibliothèque et entraîner votre futur générateur.</p><div class="row" style="justify-content:center"><button class="btn primary" data-act="kxAdd">+ Importer un patron</button><label class="btn" for="restoreIn2">Restaurer une sauvegarde</label><input id="restoreIn2" type="file" multiple accept=".zip,.jsonl,application/zip,application/json"></div></div>';
    }
    if (!ps.length) {
      return '<div class="empty"><p>Aucun patron ne correspond à vos filtres.</p><button class="btn small" data-act="resetFilters">Réinitialiser</button></div>';
    }
    if (S.group === 'all') return '<div class="pgrid">' + favFirst(ps).map(cardHtml).join('') + '</div>';
    var gs = groupsOf(ps, S.group), nFav = gs.filter(function(g) { return g.fav; }).length, seen = 0, other = false;
    if (S.group === 'folder' || S.group === 'garment' || S.group === 'author') {
      var fg = null;
      gs.forEach(function(g) { if (S.fOpen && groupCollapseId(g) === S.fOpen) fg = g; });
      var nIn = ps.filter(function(p) { return !p.folder; }).length;
      if (!fg) return '<div class="dos-foldergrid">' + (nIn ? inboxTileHtml(nIn) : '') + gs.filter(function(g) { return !(S.group === 'folder' && g.key === '_none'); }).map(function(g) {
        return folderTileHtml(groupCollapseId(g), g.label, g.ps.length);
      }).join('') + '</div>';
      var fh = '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="folderBack">← Retour</button><h2 class="dos-h2 dos-grow">' + esc(fg.label) + '</h2><span class="dos-tag">' + fg.ps.length + ' patron' + (fg.ps.length > 1 ? 's' : '') + '</span></div>';
      if (fg.fid) {
        if (S.renameId === fg.fid) fh += '<div class="dos-row dos-wrap"><input class="dos-input" id="renameIn" aria-label="Nouveau nom du dossier" value="' + esc(fg.label) + '"><button type="button" class="dos-btn dos-btn--primary" data-act="renSave" data-id="' + esc(fg.fid) + '">Enregistrer</button><button type="button" class="dos-btn" data-act="renCancel">Annuler</button></div>';
        else fh += '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="renF" data-id="' + esc(fg.fid) + '">Renommer</button><button type="button" class="dos-btn dos-btn--danger" data-act="delF" data-id="' + esc(fg.fid) + '">Supprimer</button></div>';
      }
      return '<div class="dos-folderpage">' + fh + (fg.ps.length ? '<div class="dos-pgrid">' + favFirst(fg.ps).map(cardHtml).join('') + '</div>' : '<p class="dos-muted">Aucun patron dans ce dossier.</p>') + '</div>';
    }
    return '<div class="dos-groups">' + gs.map(function(g) {
      var col = isGroupCollapsed(g), lab = '';
      if (nFav && g.fav && !seen) lab = '<h2 class="dos-h2">★ Auteurs favoris</h2>';
      else if (nFav && !g.fav && !other) { lab = '<h2 class="dos-h2">Autres auteurs</h2>'; other = true; }
      if (g.fav) seen++;
      return lab + '<section class="dos-panel dos-group">' + groupHead(g) + (col ? '' : (g.ps.length ? '<div class="dos-pgrid">' + favFirst(g.ps).map(cardHtml).join('') + '</div>' : '<p class="dos-muted">Aucun patron.</p>')) + '</section>';
    }).join('') + '</div>';
    
  }

  function folderToolsBliss() {
    return '<div class="dos-panel"><div class="dos-panel__body"><div class="dos-row"><input class="dos-input" id="newFolder" aria-label="Nom du dossier" placeholder="Nom du dossier (ex. Whimsical, Classic…)"><button type="button" class="dos-btn dos-btn--primary" data-act="addF">Créer</button></div></div></div>';
  }
/* @segment 25 */
  function folderTileHtml(gid, label, n) {
    return '<button type="button" class="dos-panel dos-foldertile" data-act="folderOpen" data-gid="' + esc(gid) + '"><svg class="dos-foldertile__bg" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M6 12Q6 5 13 5H106Q112 5 116 10L126 24Q128 27 133 27H287Q294 27 294 34V147Q294 154 287 154H13Q6 154 6 147Z"/></svg><span class="dos-foldertile__txt"><b>' + esc(label) + '</b><small class="dos-muted">' + n + ' patron' + (n > 1 ? 's' : '') + '</small></span></button>';
  }
  /* « À classer » = les patrons sans dossier. Toujours la première tuile ; absente quand tout est rangé. */
  function unfiledPatterns() { return S.patterns.filter(function(p) { return !p.folder; }); }
  function inboxTileHtml(n) {
    return '<button type="button" class="dos-panel dos-foldertile dos-foldertile--inbox" data-act="folderOpen" data-gid="inbox"><svg class="dos-foldertile__bg" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M6 12Q6 5 13 5H106Q112 5 116 10L126 24Q128 27 133 27H287Q294 27 294 34V147Q294 154 287 154H13Q6 154 6 147Z"/></svg><span class="dos-dot" aria-hidden="true"></span><span class="dos-foldertile__txt"><b>À classer</b><small class="dos-muted">' + n + ' patron' + (n > 1 ? 's' : '') + '</small></span></button>';
  }
  function foldersSectionHtml() {
    if (S.group !== 'all' || S.fOpen === 'inbox') return '';
    var nIn = unfiledPatterns().length;
    if (!S.folders.length && !nIn) return '';
    return '<section class="dos-col" aria-labelledby="mesDoss"><h2 class="dos-h2" id="mesDoss">Mes dossiers</h2><div class="dos-foldergrid">' + (nIn ? inboxTileHtml(nIn) : '') + S.folders.map(function(f) {
      var n = S.patterns.filter(function(x) { return x.folder === f.id; }).length;
      return folderTileHtml('folder:' + f.id, f.name, n);
    }).join('') + '</div></section>';
  }
  function inboxPageHtml(ps) {
    var un = ps.filter(function(p) { return !p.folder; });
    return '<div class="dos-folderpage"><div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="folderBack">← Retour</button><h2 class="dos-h2 dos-grow"><span class="dos-dot" aria-hidden="true"></span>À classer</h2><span class="dos-tag">' + un.length + ' patron' + (un.length > 1 ? 's' : '') + '</span></div>' +
      (un.length ? '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortOpen">Ranger en swipant</button></div><div class="dos-pgrid">' + favFirst(un).map(cardHtml).join('') + '</div>' : '<p class="dos-muted">Tout est rangé, bravo !</p>') + '</div>';
  }
  function resumeCardHtml() {
    var w = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; });
    if (!w.length) return '';
    w.sort(function(x, y) { return (lastActivity(y) || 0) - (lastActivity(x) || 0); });
    var pr = w[0];
    return '<div class="dos-panel dos-resume">' + blissIco('wip') + '<div class="dos-resume__txt"><small class="dos-muted">REPRENDRE</small><b>' + esc(pr.name || 'Projet') + '</b>' + (pr.rows ? '<span class="dos-muted">rang ' + esc(pr.rows) + '</span>' : '') + '</div>' +
      '<button type="button" class="dos-btn dos-btn--primary" data-act="openPj" data-id="' + esc(pr.id) + '">Ouvrir</button></div>';
  }
  function viewLib() {
    if (KX.sortOn) return viewSortGame();
    var modes = [['garment', 'Pièces'], ['author', 'Auteurs'], ['all', 'Tous'], ['folder', 'Dossiers']];
    var statuses = [['all', 'Tous statuts'], ['brouillon', 'Brouillon'], ['à vérifier', 'À vérifier'], ['validé', 'Validé']];
    var bs = function(v) { return v ? ' aria-pressed="true"' : ' aria-pressed="false"'; };
    var nAct = (S.fStatus !== 'all' ? 1 : 0), nPat = S.patterns.length;
    var fake = fakeFolders().length + fakeAuthorPatterns().length;
    return '<header class="dos-pagehead dos-row dos-between"><div><h1 class="dos-h1">Ma bibliothèque</h1><p class="dos-muted" id="libCount">' + nPat + ' patron' + (nPat > 1 ? 's' : '') + '</p></div><button type="button" class="dos-btn dos-btn--primary" data-act="kxGoSort">Ranger mes patrons →</button></header>' +
      (nPat || S.folders.length ?
        '<div class="dos-searchrow"><input class="dos-input dos-search" id="q" type="search" aria-label="Rechercher un patron, auteur, fil" placeholder="Rechercher un patron, auteur, fil…" value="' + esc(S.q) + '">' +
        '<button type="button" class="dos-btn dos-btn--filter" data-act="kxFilt" aria-expanded="' + !!S.filtOpen + '" aria-controls="libFilters">' + blissIco('filter') + 'Filtrer' + (nAct ? '<span class="dos-badge" aria-label="' + nAct + ' filtre actif">' + nAct + '</span>' : '') + '</button></div>' +
        (S.filtOpen ? '<div class="dos-filters" id="libFilters"><div class="dos-seg dos-seg--wrap" role="group" aria-label="Statut du patron">' + statuses.map(function(st) { return '<button type="button" data-act="fStatus" data-v="' + esc(st[0]) + '"' + bs(S.fStatus === st[0]) + '>' + esc(st[1]) + '</button>'; }).join('') + '</div>' +
          '<div class="dos-seg" role="group" aria-label="Regrouper par">' + modes.map(function(m) { return '<button type="button" data-act="grp" data-v="' + m[0] + '"' + bs(S.group === m[0]) + '>' + m[1] + '</button>'; }).join('') + '</div></div>' : '') : '') +
      (fake ? '<div class="dos-panel dos-notice" role="status"><span>« Copyright » n’est pas une auteure : ' + (fakeFolders().length ? 'un faux dossier existe' : 'des patrons l’ont comme auteur') + '.</span><button type="button" class="dos-btn dos-btn--sm" data-act="kxFixFake">Corriger</button></div>' : '') +
      backupBanner() +
      foldersSectionHtml() +
      (S.group === 'folder' ? folderToolsBliss() : '') +
      '<div id="list">' + listHtml() + '</div>';
  }

  function importProgressHtml() {
    if(!S.importRows) return '';
    var done=S.importRows.filter(function(x){return x.status!=='En attente' && x.status!=='Lecture en cours';}).length;
    return '<section class="card stack"><h2>Import : '+done+' / '+S.importRows.length+'</h2><progress max="'+S.importRows.length+'" value="'+done+'" style="width:100%;height:22px"></progress><ul class="import-files">'+S.importRows.map(function(x){return '<li><span>'+esc(x.name)+'</span><span>'+esc(x.status)+'</span></li>';}).join('')+'</ul>'+(S.importRunning?'<button class="btn" data-act="importStop">Arrêter après ce fichier</button>':'<p>Import terminé. Pensez à créer un ZIP.</p>')+'</section>';
  }
/* @segment 26 */
  function viewAdd() { return dzp(viewAddRaw()); }
  function viewAddRaw() {
    var ready = hasAnyAiKey();
    return '<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1>Ajouter un patron</h1></div><div class="stack">' +
      (!ready ? '<div class="note warn"><div><b>Analyse IA non configurée :</b> vous pouvez importer vos PDF dès maintenant, ou <a href="#" data-act="tab" data-v="set">ajouter une clé API dans Réglages</a> pour le remplissage automatique.</div></div>' : '') +
      (('')) + importProgressHtml() + '<div class="card stack"><h2>Importer des PDF</h2>' +
      '<div class="dropzone" id="pdfDrop">' +
      ico('upload') +
      '<p><b>Glissez-déposez vos fichiers PDF ici</b></p>' +
      '<label class="btn primary" for="pdfIn">Choisir des PDF</label>' +
      '<input id="pdfIn" type="file" accept="application/pdf,.pdf" multiple>' +
      '</div>' +
      '<label class="toggle"><input type="checkbox" data-opt="auto"' + (S.opts.auto ? ' checked' : '') + '> Remplir la fiche automatiquement avec l\'IA après l\'import</label>' +
      '<label class="toggle"><input type="checkbox" data-opt="autoProj"' + (S.opts.autoProj ? ' checked' : '') + '> Créer aussi un projet « En attente » pour chaque patron importé</label>' +
      '</div>' +
      '<div class="card stack"><h2>Coller du texte</h2>' +
      '<input class="in" id="pasteTitle" placeholder="Titre du patron">' +
      '<textarea class="in" id="pasteText" rows="5" placeholder="Collez le texte du patron ici"></textarea>' +
      '<button class="btn" data-act="paste">Ajouter ce texte</button>' +
      '</div>' +
      (S.log.length ? '<div class="stack">' + S.log.slice(0, 6).map(function(l) { return '<div class="note ' + (l.ok ? 'ok' : 'bad') + '">' + esc(l.m) + '</div>'; }).join('') + '</div>' : '') +
      ((safetyControlsHtml())) +
      '</div>';
  }

  function fieldHtml(p, f) {
    var v = p.f[f.k], id = 'f_' + f.k, badge = p.ai[f.k] ? '<span class="ai">IA</span>' : '', core = f.core ? '<span class="core"></span>' : '';
    var lab = '<span class="n">' + core + esc(f.l) + (f.u ? ' (' + esc(f.u) + ')' : '') + badge + '</span>';
    var hint = f.h ? '<span class="hint">' + esc(f.h) + '</span>' : '';
    var ev = (p.ai[f.k] && p.ev && p.ev[f.k]) ? '<span class="hint">Dans le patron : « ' + esc(p.ev[f.k]) + ' »</span>' : '';
    if (f.t === 'multi') {
      return '<div class="stack" style="gap:6px"><span class="n" style="font-size:14px;font-weight:500;display:flex;gap:6px;align-items:center">' + core + esc(f.l) + badge + '</span><div class="chips" data-chips="' + f.k + '">' + f.o.map(function(o) { return '<button type="button" class="chip' + ((v || []).indexOf(o) >= 0 ? ' on' : '') + '" data-act="chip" data-k="' + f.k + '" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' + ev + '</div>';
    }
    if (f.k === 'designer') return authorFieldHtml(p, f, lab, badge, hint, ev);
    var inp;
    if (f.t === 'select') inp = '<select class="in" id="' + id + '" data-k="' + f.k + '"><option value="">—</option>' + f.o.map(function(o) { return '<option' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    else if (f.t === 'long') inp = '<textarea class="in" id="' + id + '" data-k="' + f.k + '" rows="3">' + esc(v || '') + '</textarea>';
    else if (f.t === 'number') inp = '<input class="in" id="' + id + '" data-k="' + f.k + '" type="number" inputmode="decimal" step="any" value="' + esc(v === undefined ? '' : v) + '">';
    else inp = '<input class="in" id="' + id + '" data-k="' + f.k + '" type="text" value="' + esc(v || '') + '">';
    return '<label class="fl" for="' + id + '">' + lab + inp + hint + ev + '</label>';
  }
/* @segment 27 */

  
  function viewDet() { return dzp(viewDetRaw()); }
  function viewDetRaw() {
    var p = cur();
    if (!p) { S.tab = 'lib'; return viewLib(); }
    var hasPdf = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    var c = Math.round(completeness(p) * 100);
    var subs = [['fiche', 'Fiche'], ['photos', 'Photos'], ['texte', hasPdf ? 'PDF' : 'Texte & PDF'], ['ctl', 'Gestion']];
    var titleEl = S.editMode ?
      '<input class="in grow" id="title" value="' + esc(p.title) + '">' :
      '<h1 class="grow">' + esc(p.title) + '</h1>';

    var metaChips = [];
    if (p.f.designer) metaChips.push('<span class="chip mute">' + esc(p.f.designer) + '</span>');
    if (p.f.garment) metaChips.push('<span class="chip mute">' + esc(p.f.garment) + '</span>');
    metaChips.push(statusChip(p.status));

    var editControls = S.editMode ?
      '<div class="card stack" style="margin-bottom:12px">' +
      projectsBlock(p) +
      '</div>' :
      (projectsOf(p.id).length ? '<div style="margin-bottom:12px">' + projectsBlock(p) + '</div>' : '');

    {
      var bs = function(v) { return v ? ' aria-pressed="true"' : ' aria-pressed="false"'; };
      var bEdit = S.editMode ? '<div class="dos-panel dos-col">' + projectsBlock(p, true) + '</div>' : (projectsOf(p.id).length ? projectsBlock(p, true) : '');
      return '<div class="dos-pagehead dos-row"><button type="button" class="dos-btn dos-btn--icon" data-act="back" aria-label="Retour">' + ico('back') + '</button>' + (S.editMode ? '<input class="dos-input" id="title" value="' + esc(p.title) + '">' : '<h1 class="dos-h1">' + esc(p.title) + '</h1>') + '</div>' +
        '<div class="dos-row dos-wrap dos-detmeta">' + metaChips.join('') + '</div>' +
        '<button type="button" class="dos-btn dos-btn--primary dos-detnew" data-act="newProjFor" data-id="' + esc(p.id) + '">Nouveau projet depuis ce patron</button>' +
        '<div class="dos-row dos-wrap dos-detacts">' +
        (hasPdf ? '<button type="button" class="dos-btn" data-act="viewPdf" data-id="' + esc(p.id) + '">Ouvrir le PDF</button>' : '') +
        '<button type="button" class="dos-btn' + (S.editMode ? ' dos-btn--primary' : '') + '" data-act="toggleEdit">' + (S.editMode ? 'Terminer l\'édition' : 'Modifier la fiche') + '</button>' +
        '<button type="button" class="dos-btn" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button></div>' +
        bEdit +
        '<div class="dos-seg dos-seg--wrap">' + subs.map(function(s) { return '<button type="button" data-act="sub" data-v="' + s[0] + '"' + bs(S.sub === s[0]) + '>' + s[1] + '</button>'; }).join('') + '</div>' +
        '' + (S.sub === 'fiche' ? tabFiche(p) : S.sub === 'photos' ? tabPhotos(p) : S.sub === 'texte' ? (hasPdf ? tabPdf(p) + (p.scanned ? '<div class="note warn" style="margin-top:12px"><div>Ce PDF semble scanné. <button class="btn small" data-act="aiRead" style="margin-top:8px">Transcrire avec l\'IA</button></div></div>' : '') : tabPdf(p) + '<div style="height:12px"></div>' + tabTexte(p)) : tabChecks(p));
    }
    return '<div class="top"><button class="icon-btn" data-act="back" aria-label="Retour">' + ico('back') + '</button>' + titleEl + '</div>' +
      '<div class="row" style="margin-bottom:12px">' +
      (hasPdf ? '<button class="btn primary small" data-act="viewPdf" data-id="' + esc(p.id) + '">Ouvrir le PDF</button>' : '') +
      '<button class="btn small' + (S.editMode ? ' primary' : '') + '" data-act="toggleEdit">' + (S.editMode ? 'Terminer l\'édition' : 'Modifier') + '</button>' +
      '<button type="button" class="btn small" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button>' +
      '<span class="grow"></span>' +
      '<div class="chips">' + metaChips.join('') + '</div>' +
      '</div>' +
      editControls +
      '<div class="seg" style="margin-bottom:14px">' + subs.map(function(s) {
        return '<button data-act="sub" data-v="' + s[0] + '" class="' + (S.sub === s[0] ? 'on' : '') + '">' + s[1] + '</button>';
      }).join('') + '</div>' +
      (S.sub === 'fiche' ? tabFiche(p) : S.sub === 'photos' ? tabPhotos(p) : S.sub === 'texte' ? (hasPdf ? tabPdf(p) + (p.scanned ? '<div class="note warn" style="margin-top:12px"><div>Ce PDF semble scanné. <button class="btn small" data-act="aiRead" style="margin-top:8px">Transcrire avec l\'IA</button></div></div>' : '') : tabPdf(p) + '<div style="height:12px"></div>' + tabTexte(p)) : tabChecks(p));
  }

  /* ============ knittingOS (patch 94) : éditeur de patron (traitement de texte) ============ */
  var WR_BG = [['papier', 'Papier'], ['grille', 'Quadrillé'], ['ligne', 'Ligné'], ['rose', 'Rose'], ['menthe', 'Menthe'], ['lilas', 'Lilas']];
  var WR_SEC = [
    ['En-tête', 'PATRON : \nNiveau : \nTailles : XS / S / M / L / XL\nTaille de l’échantillon : \n'],
    ['Matériel', 'MATÉRIEL\n- Fil : … (… m / 100 g), … pelotes\n- Aiguilles : … mm (circulaires et double pointes)\n- Marqueurs de mailles\n- Aiguille à laine\n'],
    ['Échantillon', 'ÉCHANTILLON\n10 x 10 cm en jersey = … mailles et … rangs avec des aiguilles de … mm, après blocage.\n'],
    ['Tailles', 'TAILLES (tour de poitrine, en cm)\nXS : 80 · S : 88 · M : 96 · L : 104 · XL : 112\n'],
    ['Abréviations', 'ABRÉVIATIONS\nm = maille · end = endroit · env = envers · jeté = jeté · 2 ens = 2 mailles ensemble · rg = rang\n'],
    ['Montage', 'MONTAGE\nMonter … mailles. Joindre en rond sans torsader. Placer le marqueur de début de tour.\n'],
    ['Corps', 'CORPS\nRang 1 : \nRang 2 : \nRépéter les rangs 1 et 2 jusqu’à … cm.\n'],
    ['Manches', 'MANCHES\nMonter … mailles. Rang 1 : \nAugmenter 1 m de chaque côté tous les … rangs, … fois.\n'],
    ['Diagramme', 'DIAGRAMME (légende)\n□ = endroit · • = envers · ○ = jeté · ∖ = surjet simple · ∕ = 2 mailles ensemble\n'],
    ['Finitions', 'FINITIONS\nRabattre souplement. Rentrer les fils. Bloquer aux dimensions : … cm.\n']
  ];
  var WR_GARMENTS = ['Pull', 'Cardigan', 'Gilet sans manches', 'Top / débardeur', 'Robe', 'Jupe', 'Pantalon / short', 'Bonnet', 'Écharpe / snood', 'Châle', 'Chaussettes', 'Mitaines / gants', 'Couverture', 'Sac', 'Autre'];
  function kxWrInit() {
    if (KX.wr) return; var d = null;
    try { d = JSON.parse(localStorage.getItem('knit.wrDraft') || 'null'); } catch (e) {}
    KX.wr = d && typeof d === 'object' ? { title: String(d.title || ''), designer: String(d.designer || ''), garment: String(d.garment || ''), bg: d.bg || 'papier', text: String(d.text || '') } : { title: '', designer: '', garment: '', bg: 'papier', text: '' };
  }
  function kxWrDraft() { try { localStorage.setItem('knit.wrDraft', JSON.stringify(KX.wr)); } catch (e) {} }
  function kxWords() { var w = KX.wr, t = $('#wrCount'); if (t) t.textContent = ((w.text.match(/\S+/g) || []).length) + ' mots'; }
  function viewWrite() {
    kxWrInit(); var w = KX.wr, au = {};
    S.patterns.forEach(function(p) { var n = normAuthor(p.f.designer); if (n) au[n] = 1; });
    return dzp('<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1>Écrire un patron</h1></div>' +
      '<div class="dos-wr">' +
      '<div class="dos-wr__meta"><label class="dos-wr__f"><span>Titre</span><input class="dos-input" id="wrTitle" type="text" autocomplete="off" value="' + esc(w.title) + '" placeholder="Ex. : Pull raglan, col rond"></label>' +
      '<label class="dos-wr__f"><span>Créateur·rice</span><input class="dos-input" id="wrDesigner" list="wrAuthors" type="text" autocomplete="off" value="' + esc(w.designer) + '" placeholder="Votre nom"><datalist id="wrAuthors">' + Object.keys(au).map(function(n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist></label>' +
      '<label class="dos-wr__f"><span>Pièce</span><select class="dos-input" id="wrGarment"><option value="">—</option>' + WR_GARMENTS.map(function(g) { return '<option' + (w.garment === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="dos-wr__bar" role="group" aria-label="Fond de la page">' + WR_BG.map(function(b) { return '<button type="button" class="dos-btn dos-btn--chip dos-wr__bg dos-wr__bg--' + b[0] + '" data-act="kxWrBg" data-v="' + b[0] + '" aria-pressed="' + (w.bg === b[0]) + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<div class="dos-wr__bar" role="group" aria-label="Insérer une section">' + WR_SEC.map(function(s, i) { return '<button type="button" class="dos-btn dos-btn--chip" data-act="kxWrSec" data-v="' + i + '">+ ' + esc(s[0]) + '</button>'; }).join('') + '</div>' +
      '<div class="dos-wrpage dos-wrpage--' + esc(w.bg) + '" id="wrPage"><textarea class="dos-wrpage__text" id="wrText" rows="18" aria-label="Texte du patron" placeholder="Écrivez votre patron ici, ou insérez une section avec les boutons ci-dessus…">' + esc(w.text) + '</textarea></div>' +
      '<div class="dos-row dos-wrap dos-between"><span class="dos-muted" id="wrCount">' + ((w.text.match(/\S+/g) || []).length) + ' mots</span><div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="kxWrClear">Vider</button><button type="button" class="dos-btn dos-btn--primary" data-act="kxWrSave">Enregistrer le patron</button></div></div>' +
      '<p class="dos-muted">Le brouillon est gardé automatiquement sur cet appareil.</p></div>');
  }
  function kxWrAct(a, b, v) {
    var w = KX.wr; if (!w) return;
    if (a === 'kxWrBg') {
      w.bg = v; kxWrDraft(); var pg = $('#wrPage'); if (pg) pg.className = 'dos-wrpage dos-wrpage--' + v;
      document.querySelectorAll('.dos-wr__bg').forEach(function(x) { x.setAttribute('aria-pressed', String(x.dataset.v === v)); });
    } else if (a === 'kxWrSec') {
      var ta = $('#wrText'), s = WR_SEC[+v]; if (!ta || !s) return;
      var pos = ta.selectionEnd == null ? ta.value.length : ta.selectionEnd, before = ta.value.slice(0, pos), after = ta.value.slice(pos);
      var pre = !before ? '' : /\n\n$/.test(before) ? '' : /\n$/.test(before) ? '\n' : '\n\n';
      ta.value = before + pre + s[1] + '\n' + after; w.text = ta.value; kxWrDraft(); kxWords();
      ta.focus(); ta.selectionStart = ta.selectionEnd = (before + pre + s[1]).length;
    } else if (a === 'kxWrClear') {
      askConfirm('Vider le brouillon ?', 'Le texte, le titre et les champs seront effacés.', 'Vider').then(function(ok) {
        if (!ok) return; KX.wr = null; try { localStorage.removeItem('knit.wrDraft'); } catch (e) {} kxWrInit(); render();
      });
    } else if (a === 'kxWrSave') {
      var title = (w.title || '').trim(), txt = (w.text || '').trim();
      if (!title) { toast('Donnez un titre au patron.'); var ti = $('#wrTitle'); if (ti) ti.focus(); return; }
      if (!txt) { toast('Écrivez d’abord quelques lignes.'); return; }
      var np = newPattern(title, txt.slice(0, 90000), { written: 1 });
      if ((w.designer || '').trim()) patSetFact(np, 'designer', normAuthor(w.designer));
      if (w.garment) patSetFact(np, 'garment', w.garment);
      patternsPrepend(np); persist();
      KX.wr = null; try { localStorage.removeItem('knit.wrDraft'); } catch (e) {}
      openP(np.id);
    }
  }
  function kxWrField(e) {
    var t = e.target, w = KX.wr; if (!w || !t.id) return;
    if (t.id === 'wrTitle') w.title = t.value; else if (t.id === 'wrDesigner') w.designer = t.value; else if (t.id === 'wrGarment') w.garment = t.value;
    else if (t.id === 'wrText') { w.text = t.value; kxWords(); } else return;
    kxWrDraft();
  }
  document.addEventListener('input', kxWrField); document.addEventListener('change', kxWrField);
