/* Idées : épingles, tableaux, inspirations (pin*, inspo*, ideas*, boards*, viewIdeas*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  /* dreamOS 4.3 : Library devient l'autorité d'écriture des idées (carnet.ideas), des tableaux (carnet.boards) et des médias ideam_*
     quand il est engagé. Même principe que Documentation : le magasin adopte les tableaux d'app.js (même référence), l'écriture physique
     reste keep / saveBlob / IDB.del d'app.js. Toute écriture passe par les fonctions ci-dessous (garde-fou : tests/jalon4_3). */
  function libStore(kind) {
    var h = window.DreamOSLibraryHost; if (!h || !h.enabled || !h.store) return null;
    var c = h.store[kind]; if (c.list() !== S[kind]) c.adopt(S[kind], function(arr) { keep('carnet.' + kind, arr); });
    return c;
  }
  function libMedia() { var h = window.DreamOSLibraryHost; return h && h.enabled && h.media ? h.media : null; }
/* @segment 2 */
  function ideasAdd(item) { var c = libStore('ideas'); if (c) { c.addFirst(item); return; } S.ideas.unshift(item); saveIdeas(); }
  function ideasAddMany(made) { var c = libStore('ideas'); if (c) { c.addMany(made); return; } S.ideas = made.concat(S.ideas); saveIdeas(); }
  function ideasRemoveAt(i) { var c = libStore('ideas'); if (c) return c.removeAt(i); var r = S.ideas.splice(i, 1)[0]; saveIdeas(); return r; }
  function ideasInsertAt(i, item) { var c = libStore('ideas'); if (c) { c.insertAt(i, item); return; } S.ideas.splice(Math.min(i, S.ideas.length), 0, item); saveIdeas(); }
  function ideasRemoveByIds(ids) { var c = libStore('ideas'); if (c) { c.removeByIds(ids); return; } S.ideas = S.ideas.filter(function(x) { return ids.indexOf(x.id) < 0; }); saveIdeas(); }
  function ideasPatch(items, p) { var c = libStore('ideas'); if (c) { c.patch(items, p); return; } items.forEach(function(it) { var q = typeof p === 'function' ? p(it) : p; if (q) Object.assign(it, q); }); saveIdeas(); }
  function ideasReplace(next, save) { var c = libStore('ideas'); if (c) { c.replaceAll(next, save); return; } S.ideas = next; if (save) saveIdeas(); }
  function boardsAppend(b) { var c = libStore('boards'); if (c) { c.append(b); return; } S.boards.push(b); saveBoards(); }
  function boardsRename(b, name) { var c = libStore('boards'); if (c) { c.rename(b, name); return; } b.name = name; saveBoards(); }
  function boardsRemove(id) { var c = libStore('boards'); if (c) { c.removeById(id); return; } S.boards = S.boards.filter(function(x) { return x.id !== id; }); saveBoards(); }
  function boardsReplace(next, save) { var c = libStore('boards'); if (c) { c.replaceAll(next, save); return; } S.boards = next; if (save) saveBoards(); }
  function ideamNewId() { var m = libMedia(); return m ? m.newId(uid) : 'ideam_' + uid(); }
  function ideamSave(id, blob) { var m = libMedia(); return m ? m.put(id, blob, saveBlob) : saveBlob(id, blob); }
  function ideamDiscard(id) { var m = libMedia(); if (m) { m.discard(id, function(x) { IDB.del(x); }); return; } IDB.del(id); }
/* @segment 3 */
  function boardNameCheck(exceptId) {
    return function(v) { return S.boards.some(function(b) { return b.id !== exceptId && String(b.name).trim().toLowerCase() === v.toLowerCase(); }) ? 'Un tableau porte déjà ce nom.' : ''; };
  }
/* @segment 4 */

  /* ===== Inspiration d'un projet (tableau façon Pinterest) ===== */
  function inspoItems(pr) {
    pjEnsureInspo(pr);
    return pr.inspo.map(function(e) {
      if (e.ideaId) {
        var it = S.ideas.find(function(x) { return x.id === e.ideaId; });
        return it ? { e: e, mediaId: it.mediaId, mediaType: it.mediaType, title: it.title, note: it.note } : null;
      }
      return { e: e, mediaId: e.mediaId, mediaType: e.mediaType || 'image', title: '', note: '' };
    }).filter(Boolean);
  }
  function inspoAddIdeas(pr, ids) {
    pjEnsureInspo(pr);
    var n = 0;
    ids.forEach(function(id) {
      if (!S.ideas.some(function(x) { return x.id === id; })) return;
      if (pr.inspo.some(function(e) { return e.ideaId === id; })) return;
      pjAddInspoIdea(pr, id); n++;
    });
    return n;
  }
  function inspoMediaTag(mediaId, type, alt) {
    if (!mediaId) return '';
    if (type === 'video') {
      var u = getBlobUrl(mediaId);
      return u ? '<video controls playsinline src="' + esc(u) + '"></video>' : '<video controls playsinline data-blob-id="' + esc(mediaId) + '"></video>';
    }
    return '<button type="button" class="inspo-img" data-act="lightbox" data-id="' + esc(mediaId) + '" aria-label="Voir en plein écran">' + blobImg(mediaId, alt || 'Inspiration') + '</button>';
  }
  function inspoHtml(pr) { return dz(inspoHtmlRaw(pr)); }
  function inspoHtmlRaw(pr) {
    var items = inspoItems(pr);
    return '<div class="card stack"><div class="row"><h3 class="grow">Inspiration</h3>' + (items.length ? '<span class="chip mute num">' + items.length + '</span>' : '') + '</div>' +
      '<div class="row"><label class="btn small primary" for="inspoAddPh">+ Photos</label><input id="inspoAddPh" type="file" accept="image/*" multiple>' +
      '<button type="button" class="btn small" data-act="inspoFromIdeas">+ Depuis mes idées</button></div>' +
      (items.length ? '<div class="masonry masonry-sm">' + items.map(function(it) {
        return '<div class="pin inspo-pin">' + inspoMediaTag(it.mediaId, it.mediaType, it.title) +
          '<button type="button" class="pin-x" data-act="inspoDel" data-id="' + esc(it.e.id) + '" aria-label="Retirer de l’inspiration">&#10005;</button>' +
          ((it.title || (!it.mediaId && it.note)) ? '<div class="pin-body">' + (it.title ? '<h3>' + esc(it.title) + '</h3>' : '') + (!it.mediaId && it.note ? '<p class="sub" style="color:var(--ink)">' + esc(it.note) + '</p>' : '') + '</div>' : '') + '</div>';
      }).join('') + '</div>' : '<p class="sub">Ajoutez des photos d’inspiration ou piochez dans vos idées : elles s’afficheront ici en tableau.</p>') + '</div>';
  }
  function inspoBannerHtml() { return dz(inspoBannerRaw()); }
  function inspoBannerRaw() {
    if (!S.inspoTarget) return '';
    var p = S.projects.find(function(x) { return x.id === S.inspoTarget; });
    if (!p) { S.inspoTarget = null; return ''; }
    return '<div class="note info">Touchez les épingles à ajouter à l’inspiration de « ' + esc(p.name || 'Sans nom') + ' ». Elles resteront aussi dans vos idées.</div>';
  }
  function inspoPickBarHtml(n) {
    var dis = n ? '' : ' disabled';
    return '<div class="selbar"><div class="row"><b class="grow">' + n + ' sélectionnée' + (n > 1 ? 's' : '') + '</b><button class="btn small" data-act="pinPickAll">Tout</button><button class="btn small" data-act="pinPickNone">Aucune</button></div>' +
      '<div class="row" style="flex-wrap:nowrap"><button class="btn grow" data-act="inspoPickCancel">Annuler</button><button class="btn primary grow" data-act="inspoPickDone"' + dis + '>Ajouter au projet</button></div></div>';
  }
  function inspoSendRowHtml(dis) {
    var att = S.projects.filter(function(x) { return pjStageOf(x) === 'attente'; });
    if (!att.length) return '';
    return '<div class="row" style="flex-wrap:nowrap"><select class="in grow" id="bulkProj" aria-label="Projet en attente">' + att.map(function(p) { return '<option value="' + esc(p.id) + '">' + esc(p.name || 'Sans nom') + '</option>'; }).join('') +
      '</select><button class="btn small" data-act="pinBulk" data-v="toproj"' + dis + '>Vers ce projet</button></div>';
  }
  function inspoChipsFor(ideaId) {
    var names = S.projects.filter(function(pr) { return (pr.inspo || []).some(function(e) { return e.ideaId === ideaId; }); }).map(function(pr) { return pr.name || 'Sans nom'; });
    return names.length ? '<div class="chips">' + names.map(function(n) { return '<span class="chip mute">📌 ' + esc(n) + '</span>'; }).join('') + '</div>' : '';
  }
/* @segment 5 */
  /* dreamOS 3.6 : recherche, filtres d'épingles et de documentation délégués aux modules Library / Documentation quand ils sont engagés ; sinon code d'origine. */
  function libHost() { var h = window.DreamOSLibraryHost; return h && h.enabled ? h : null; }
  function ideaTags() {
    var lh = libHost(); if (lh) return lh.pins.tags(S.ideas);
    var t = ['Inspiration', 'Point / Motif', 'Association Fils', 'Coupe / Col', 'Projet Futur'];
    S.ideas.forEach(function(i) { if (i.tag && t.indexOf(i.tag) < 0) t.push(i.tag); });
    return t;
  }
  function pinBoardIds(item) { var lh = libHost(); if (lh) return lh.pins.boardIds(item, S.boards); return (item.boards || []).filter(function(id) { return S.boards.some(function(b) { return b.id === id; }); }); }
  function pinHtml(item, idx) { return dz(pinHtmlRaw(item, idx)); }
  function pinHtmlRaw(item, idx) {
    var u = item.mediaId ? getBlobUrl(item.mediaId) : '', mediaTag = '';
    if (item.mediaId) {
      if (item.mediaType === 'video') mediaTag = u ? '<video controls playsinline src="' + esc(u) + '"></video>' : '<video controls playsinline data-blob-id="' + esc(item.mediaId) + '"></video>';
      else mediaTag = u ? '<img loading="lazy" src="' + esc(u) + '" alt="' + esc(item.title) + '">' : '<img loading="lazy" data-blob-id="' + esc(item.mediaId) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="' + esc(item.title) + '">';
    }
    if (item.mediaId && item.mediaType !== 'video') mediaTag = '<button type="button" data-act="lightbox" data-id="' + esc(item.mediaId) + '" aria-label="Voir en plein écran" style="display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in">' + mediaTag + '</button>';
    var ids = pinBoardIds(item), open = S.pinOpen === item.id, picked = !!(S.pinSel && S.pinSel[item.id]);
    var names = ids.map(function(id) { return S.boards.filter(function(b) { return b.id === id; })[0].name; });
    var tg2 = item.tag || 'Inspiration', hue = ['--blue', '--pink', '--green', '--yellow', '--lilac'], hi = Math.abs(String(tg2).split('').reduce(function(h, c) { return h + c.charCodeAt(0); }, 0)) % hue.length;
    var more = '<details class="dos-pin__more"><summary class="dos-btn dos-btn--sm">Options</summary><div class="dos-col"><div class="dos-row"><select class="in" data-pintag="' + idx + '" aria-label="Catégorie">' +
      ideaTags().map(function(t) { return '<option' + (tg2 === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select><button class="btn small danger" data-act="ideaDel" data-i="' + idx + '" aria-label="Supprimer l\'idée">✕</button></div>' +
      '<div class="chips">' + (names.length ? names.map(function(n) { return '<span class="chip mute">' + esc(n) + '</span>'; }).join('') : '<span class="sub">Sans tableau</span>') + '</div>' + inspoChipsFor(item.id) +
      '<button class="btn small" data-act="pinBoards" data-id="' + esc(item.id) + '">' + (open ? 'Fermer' : 'Classer dans…') + '</button>' +
      (open ? (S.boards.length ? S.boards.map(function(b) { return '<label class="toggle"><input type="checkbox" data-pinboard="' + idx + '" data-bid="' + esc(b.id) + '"' + (ids.indexOf(b.id) >= 0 ? ' checked' : '') + '> ' + esc(b.name) + '</label>'; }).join('') : '<span class="sub">Créez d\'abord un tableau.</span>') : '') + '</div></details>';
    return '<div class="pin' + (picked ? ' picked' : '') + '"><button type="button" class="pin-pick' + (picked ? ' on' : '') + '" data-act="pinPick" data-id="' + esc(item.id) + '" aria-pressed="' + picked + '" aria-label="Sélectionner l\'idée ' + esc(item.title || '') + '"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 32 32" fill="' + (picked ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 29s-9-8-9-15a9 9 0 0 1 18 0c0 7-9 15-9 15z"/><circle cx="16" cy="14" r="3.5" fill="var(--surface)"/></svg></button>' +
      (mediaTag || '<div class="dos-pin__ph" style="background:var(' + hue[hi] + ')"></div>') + '<div class="pin-body">' +
      (item.title ? '<h3>' + esc(item.title) + '</h3>' : '') + '<span class="chip mute">#' + esc(String(tg2).toLowerCase()) + '</span>' +
      (item.note ? '<p class="sub" style="color:var(--ink)">' + esc(item.note) + '</p>' : '') + '<button type="button" class="btn small dos-pin__classer" data-act="kxPinPop" data-id="' + esc(item.id) + '">' + (names.length ? '▦ ' + esc(names.join(', ')) : '+ Classer dans un tableau') + '</button>' + more + '</div></div>';
  }
  function pinsShown() {
    var lh = libHost(); if (lh) return lh.pins.shown(S.ideas, S.boards, S.ideaBoard, S.ideaTag);
    var bd = S.ideaBoard, tg = S.ideaTag, out = [];
    S.ideas.forEach(function(item) {
      var ids = pinBoardIds(item);
      if (bd === 'none' ? ids.length : (bd !== 'all' && ids.indexOf(bd) < 0)) return;
      if (tg !== 'all' && (item.tag || 'Inspiration') !== tg) return;
      out.push(item);
    });
    return out;
  }
  function pinSelBar() { return dz(pinSelBarRaw()); }
  function pinSelBarRaw() {
    var n = Object.keys(S.pinSel).filter(function(id) { return S.ideas.some(function(x) { return x.id === id; }); }).length;
    if (S.inspoTarget) return inspoPickBarHtml(n);
    var dis = n ? '' : ' disabled', cb = S.bulkBoard || (S.boards.some(function(b) { return b.id === S.ideaBoard; }) ? S.ideaBoard : '');
    var bopts = S.boards.map(function(b) { return '<option value="' + esc(b.id) + '"' + (cb === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>'; }).join('') +
      '<option value="none"' + (cb === 'none' ? ' selected' : '') + '>Sans tableau</option><option value="__new__">+ Nouveau tableau…</option>';
    return '<div class="selbar"><div class="row"><b class="grow">' + n + ' sélectionnée' + (n > 1 ? 's' : '') + '</b>' +
      '<button class="btn small" data-act="pinPickAll">Tout</button><button class="btn small" data-act="pinPickNone">Aucune</button><button class="btn small' + (S.pinMore ? ' primary' : '') + '" data-act="pinMore" aria-expanded="' + !!S.pinMore + '">Actions</button></div>' +
      (S.pinMore ? '<div class="dos-col">' +
      '<div class="row" style="flex-wrap:nowrap"><select class="in grow" id="bulkBoard" aria-label="Tableau">' + bopts + '</select>' +
      '<button class="btn small primary" data-act="pinBulk" data-v="move"' + dis + '>Déplacer</button><button class="btn small" data-act="pinBulk" data-v="add"' + dis + '>Ajouter</button></div>' +
      '<div class="row" style="flex-wrap:nowrap"><select class="in grow" id="bulkTag" aria-label="Catégorie">' + ideaTags().map(function(t) { return '<option' + (S.bulkTag === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<button class="btn small" data-act="pinBulk" data-v="tag"' + dis + '>Catégorie</button><button class="btn small danger" data-act="pinBulk" data-v="del"' + dis + '>Supprimer</button></div>' + inspoSendRowHtml(dis) + '</div>' : '') + '</div>';
  }
  async function pinBulk(kind) {
    var ids = Object.keys(S.pinSel || {}), items = S.ideas.filter(function(x) { return ids.indexOf(x.id) >= 0; });
    if (!items.length) { toast('Sélectionnez d\'abord des épingles.'); return; }
    var n = items.length, pl = n > 1 ? 's' : '';
    if (kind === 'move' || kind === 'add') {
      var bv = ($('#bulkBoard') || {}).value;
      if (bv === '__new__') {
        var nm = await askName('Nouveau tableau', '', 'Créer', boardNameCheck());
        if (!nm) return;
        var nb = { id: uid(), name: nm }; boardsAppend(nb); bv = nb.id;
      }
      if (!bv) { toast('Choisissez un tableau.'); return; }
      if (kind === 'add' && bv === 'none') { toast('Choisissez un tableau pour y ajouter les épingles.'); return; }
      ideasPatch(items, function(it) {
        if (bv === 'none') return { boards: [] };
        if (kind === 'move') return { boards: [bv] };
        var l = pinBoardIds(it).slice(); if (l.indexOf(bv) < 0) l.push(bv); return { boards: l };
      });
      var bn = bv === 'none' ? '' : (S.boards.find(function(x) { return x.id === bv; }) || {}).name;
      toast(bv === 'none' ? n + ' épingle' + pl + ' retirée' + pl + ' des tableaux.' : n + ' épingle' + pl + (kind === 'move' ? ' déplacée' : ' ajoutée') + pl + ' dans « ' + bn + ' ».');
    } else if (kind === 'toproj') {
      var tpId = ($('#bulkProj') || {}).value, tgp = S.projects.find(function(x) { return x.id === tpId && pjStageOf(x) === 'attente'; });
      if (!tgp) { toast('Choisissez un projet en attente.'); return; }
      var addedN = inspoAddIdeas(tgp, items.map(function(x) { return x.id; }));
      saveProjects();
      toast(addedN ? addedN + ' épingle' + (addedN > 1 ? 's' : '') + ' ajoutée' + (addedN > 1 ? 's' : '') + ' à « ' + (tgp.name || 'Sans nom') + ' » (elle' + (addedN > 1 ? 's restent' : ' reste') + ' aussi dans vos idées).' : 'Déjà dans l’inspiration de « ' + (tgp.name || 'Sans nom') + ' ».');
    } else if (kind === 'tag') {
      var tv = ($('#bulkTag') || {}).value;
      if (!tv) return;
      ideasPatch(items, { tag: tv });
      toast('Catégorie « ' + tv + ' » appliquée à ' + n + ' épingle' + pl + '.');
    } else if (kind === 'del') {
      if (!(await askConfirm('Supprimer ' + n + ' épingle' + pl + ' ?', 'Cette action est définitive.', 'Supprimer'))) return;
      items.forEach(function(it) { if (it.mediaId) ideamDiscard(it.mediaId); });
      ideasRemoveByIds(ids);
      toast(n + ' épingle' + pl + ' supprimée' + pl + '.');
    }
    S.pinSel = null; S.bulkBoard = '';
    render();
  }
/* @segment 6 */

  function viewIdeas() { if (KX.pinSortOn) return viewPinSortGame(); return (('<header class="dos-pagehead dos-row dos-between dos-ideas-head"><div><h1 class="dos-h1">Mes idées</h1><p class="dos-muted">Épinglez vos inspirations, rangez-les en tableaux, reliez-les à un projet.</p></div><button type="button" class="dos-btn dos-btn--primary dos-ideas-archive" data-act="kxPinStart">' + blissIco('pin') + ' Ranger mes pins →</button></header>')) + dz(viewIdeasRaw()); }
  function viewIdeasRaw() {
    var d = S.ideaDraft, bd = S.ideaBoard, tg = S.ideaTag;
    if (bd !== 'all' && bd !== 'none' && !S.boards.some(function(b) { return b.id === bd; })) bd = S.ideaBoard = 'all';
    var shown = [];
    S.ideas.forEach(function(item, idx) {
      var ids = pinBoardIds(item);
      if (bd === 'none' ? ids.length : (bd !== 'all' && ids.indexOf(bd) < 0)) return;
      if (tg !== 'all' && (item.tag || 'Inspiration') !== tg) return;
      shown.push(pinHtml(item, idx));
    });
    var board = shown.length ? '<div class="masonry">' + shown.join('') + '</div>' :
      '<div class="empty"><p>' + (S.ideas.length ? 'Aucune épingle dans ce filtre.' : 'Aucune épingle pour le moment. Ajoutez des photos d\'inspiration, vidéos ou croquis ci-dessus.') + '</p></div>';
    var bchips = [['all', 'Tous'], ['none', 'Sans tableau']].concat(S.boards.map(function(b) { return [b.id, b.name]; }));
    var boardBar = '<div class="chips">' + bchips.map(function(c) { return '<button type="button" class="chip' + (bd === c[0] ? ' on' : '') + '" data-act="ideaBoard" data-v="' + esc(c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') +
      '<button type="button" class="chip" data-act="boardNew">+ Tableau</button></div>' +
      '<div class="row"><select class="in grow" data-ideafilter="1" aria-label="Filtrer par catégorie"><option value="all">Toutes les catégories</option>' +
      ideaTags().map(function(t) { return '<option' + (tg === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
      (bd !== 'all' && bd !== 'none' ? '<button class="btn small" data-act="boardRen">Renommer</button><button class="btn small danger" data-act="boardDel">Supprimer le tableau</button>' : '') +
      '<button class="btn small' + (S.pinSel ? ' primary' : '') + '" data-act="pinSelMode">' + (S.pinSel ? 'Terminer' : 'Sélectionner') + '</button></div>';

    {
      var cntB = function(id) { return S.ideas.filter(function(it) { var ids = pinBoardIds(it); return id === 'all' ? true : id === 'none' ? !ids.length : ids.indexOf(id) >= 0; }).length; };
      var sideB = '<nav class="dos-boards" aria-label="Tableaux">' + bchips.map(function(c) { return '<button type="button" class="dos-boards__item' + (bd === c[0] ? ' dos-on' : '') + '" data-act="ideaBoard" data-v="' + esc(c[0]) + '"' + (bd === c[0] ? ' aria-current="true"' : '') + '><span>' + esc(c[1]) + '</span><b>' + cntB(c[0]) + '</b></button>'; }).join('') + '<button type="button" class="dos-boards__new" data-act="boardNew">+ Nouveau tableau</button></nav>';
      var filtB = '<div class="dos-row dos-wrap"><select class="dos-input dos-grow" data-ideafilter="1" aria-label="Filtrer par catégorie"><option value="all">Toutes les catégories</option>' + ideaTags().map(function(t) { return '<option' + (tg === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
        (bd !== 'all' && bd !== 'none' ? '<button type="button" class="dos-btn" data-act="boardRen">Renommer</button><button type="button" class="dos-btn dos-btn--danger" data-act="boardDel">Supprimer le tableau</button>' : '') +
        '<button type="button" class="dos-btn' + (S.pinSel ? ' dos-btn--primary' : '') + '" data-act="pinSelMode">' + (S.pinSel ? 'Terminer' : 'Sélectionner') + '</button></div>';
      var formOpen = (d.title || d.note || d.mediaId) ? ' open' : '';
      var formB = '<details class="sec"' + formOpen + '><summary><h3>Épingler une inspiration</h3></summary><div class="body"><div class="row"><input class="in grow" id="ideaTitle" placeholder="Titre de l\'idée (ex. : Pull torsades col camionneur)" value="' + esc(d.title) + '"><select class="in" id="ideaTag">' + ideaTags().map(function(t) { return '<option' + (d.tag === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' +
        '<textarea class="in" id="ideaNote" rows="2" placeholder="Notes, détails de construction, fil imaginé…">' + esc(d.note) + '</textarea><div class="row"><label class="btn small" for="ideaMediaIn">' + (d.mediaId ? '✓ Média prêt (changer)' : '+ Photo ou Vidéo') + '</label><input id="ideaMediaIn" type="file" accept="image/*,video/*"><label class="btn small" for="ideaMultiIn">+ Plusieurs photos</label><input id="ideaMultiIn" type="file" accept="image/*,video/*" multiple><button class="btn primary small" data-act="ideaAdd">Épingler' + (bd !== 'all' && bd !== 'none' ? ' dans ce tableau' : '') + '</button></div></div></details>';
      var padB = '<details class="sec"><summary><h3>Bloc-note rapide</h3></summary><div class="body"><textarea class="in" id="scratchpad" rows="4" placeholder="Notez vos idées en vrac, échantillons en cours, associations de fils, mesures…">' + esc(S.scratchpad) + '</textarea></div></details>';
      return '<div class="stack">' + inspoBannerHtml() + '<div class="ideas-cols">' + sideB + '<div class="stack">' + formB + filtB + board + (S.pinSel ? pinSelBar() : '') + padB + (S.pinSel ? '<div style="height:' + (S.pinMore ? 260 : 140) + 'px" aria-hidden="true"></div>' : '') + '</div></div></div>';
    }
    
  }
