/* Documentation (docs*, viewDocs*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  /* dreamOS 4.1 : quand le module Documentation est engagé, il est la seule autorité d'écriture des articles (carnet.docs).
     Il adopte CE tableau (même référence) : les lectures de S.docs restent valides et le retour arrière retrouve les mêmes données.
     Toute écriture sur S.docs passe par les quatre fonctions ci-dessous (garde-fou : tests/jalon4_1). */
  function docsStore() {
    var h = window.DreamOSDocumentationHost; if (!h || !h.enabled || !h.store) return null;
    var st = h.store; if (st.list() !== S.docs) st.adopt(S.docs, function(arr) { keep('carnet.docs', arr); });
    return st;
  }
/* @segment 2 */
  function docsAdd(post) { var st = docsStore(); if (st) { st.add(post); return; } S.docs.unshift(post); saveDocs(); }
  function docsRemoveAt(i) { var st = docsStore(); if (st) return st.removeAt(i); var r = S.docs.splice(i, 1)[0]; saveDocs(); return r; }
  function docsInsertAt(i, post) { var st = docsStore(); if (st) { st.insertAt(i, post); return; } S.docs.splice(Math.min(i, S.docs.length), 0, post); saveDocs(); }
  function docsReplace(next, save) { var st = docsStore(); if (st) { st.replaceAll(next, save); return; } S.docs = next; if (save) saveDocs(); }
  /* dreamOS 4.2 : mêmes règles pour les médias d'articles (docm_*) : création d'identifiant, écriture et suppression passent par le
     module Documentation quand il est engagé ; l'écriture physique reste saveBlob / IDB.del d'app.js (passées en paramètre). */
  function docmNewId() { var h = window.DreamOSDocumentationHost; return h && h.enabled && h.media ? h.media.newId(uid) : 'docm_' + uid(); }
  function docmSave(id, blob) { var h = window.DreamOSDocumentationHost; return h && h.enabled && h.media ? h.media.put(id, blob, saveBlob) : saveBlob(id, blob); }
  function docmDiscard(media) { var h = window.DreamOSDocumentationHost, del = function(id) { IDB.del(id); }; if (h && h.enabled && h.media) { h.media.discard(media, del); return; } if (media) media.forEach(function(m) { IDB.del(m.id); }); }
/* @segment 3 */
  /* Plusieurs PDF : p.source.docs = [{ id, name }] en plus du patron principal (p.source.pdf). */
  function docsOf(p) { return (p && p.source && Array.isArray(p.source.docs)) ? p.source.docs.filter(function(d) { return d && typeof d.id === 'string'; }) : []; }
/* @segment 4 */

  /* ============ Onglet Documentation (Blog Multimédia) ============ */
  /* dreamOS 3.11 : la logique pure de Documentation (brouillon, publication, types de médias, libellés) est déléguée au module
     Documentation quand il est engagé ; sinon code d'origine. Les données et le rendu restent ici. */
  function docHost() { var h = window.DreamOSDocumentationHost; return h && h.enabled ? h : null; }
  function viewDocs() { return (('<div class="dos-pagehead"><h1 class="dos-h1">Documentation</h1></div>')) + dzp(viewDocsRaw()); }
  function viewDocsRaw() {
    var draft = S.docDraft, dcx = docHost();
    var dq = gkey(S.docQ || '');
    function docCatOf(post) { return dcx ? dcx.engine.categoryOf(post) : post.category || 'Note'; }
    function docHit(post) { if ((S.docCat) && docCatOf(post) !== S.docCat) return false; var lh = libHost(); if (lh) return lh.search.docMatches(post, S.docQ || ''); return !dq || gkey([post.title, post.content, post.category].join(' ')).indexOf(dq) >= 0; }
    var nHits = S.docs.filter(docHit).length;
    var editor = S.docEditorOpen ?
      '<div class="card stack" style="border-color:var(--accent)">' +
      '<div class="row"><h2 class="grow">Nouvel article / tutoriel</h2><button class="btn small" data-act="docToggleEditor">Fermer</button></div>' +
      '<input class="in" id="docTitle" placeholder="Titre de l\'article (ex. : Maîtriser le montage tubulaire)" value="' + esc(draft.title) + '">' +
      '<select class="in" id="docCat">' +
      (dcx ? dcx.engine.CATEGORIES : ['Technique', 'Tutoriel Vidéo', 'Fils & Échantillons', 'Astuce Tricot', 'Autre']).map(function(c) {
        return '<option' + (draft.category === c ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('') +
      '</select>' +
      '<textarea class="in" id="docBody" rows="6" placeholder="Rédigez vos explications, notes techniques, liens ou étapes…">' + esc(draft.content) + '</textarea>' +
      '<div class="row">' +
      '<label class="btn small" for="docMediaIn">+ Ajouter photos ou vidéos</label>' +
      '<input id="docMediaIn" type="file" accept="image/*,video/*" multiple>' +
      '<span class="sub">' + draft.media.length + ' média(s) joint(s)</span>' +
      '</div>' +
      (draft.media.length ? '<div class="row">' + draft.media.map(function(m, idx) {
        return '<span class="chip">' + (m.type === 'video' ? '🎬 Vidéo' : '🖼️ Image') + ' ' + (idx + 1) + '</span>';
      }).join('') + '</div>' : '') +
      '<button class="btn primary" data-act="docSave">Publier dans ma documentation</button>' +
      '</div>' :
      '<button class="btn primary" data-act="docToggleEditor">+ Écrire un article / ajouter une vidéo</button>';

    var posts = S.docs.length ? S.docs.map(function(post, idx) {
      if (!docHit(post)) return '';
      var mediaHtml = (post.media || []).map(function(m) {
        var u = getBlobUrl(m.id);
        if (m.type === 'video') {
          return u ? '<video controls playsinline src="' + esc(u) + '"></video>' :
            '<video controls playsinline data-blob-id="' + esc(m.id) + '"></video>';
        }
        return u ? '<img loading="lazy" src="' + esc(u) + '" alt="Illustration">' :
          '<img loading="lazy" data-blob-id="' + esc(m.id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Illustration">';
      }).join('');

      return '<article class="blog-post">' +
        '<div class="row">' +
        (((function() { var vid = (post.media || []).some(function(m) { return m.type === 'video'; }); return blissIco(vid ? 'video' : 'notebook') + '<span class="chip">' + (vid ? 'Vidéo' : 'Article') + ' · ' + esc(docCatOf(post)) + '</span>'; })())) +
        '<span class="sub grow">' + (dcx ? dcx.engine.dateLabel(post.created) : new Date(post.created).toLocaleDateString('fr-FR')) + '</span>' +
        '<button class="btn small danger" data-act="docDel" data-i="' + idx + '">Supprimer</button>' +
        '</div>' +
        '<h2>' + esc(post.title) + '</h2>' +
        (post.content ? '<div class="blog-content">' + esc(post.content) + '</div>' : '') +
        (mediaHtml ? '<div class="stack">' + mediaHtml + '</div>' : '') +
        '</article>';
    }).join('') : '<div class="empty"><h2>Votre blog et base de connaissances</h2><p>Archivez ici vos propres tutoriels vidéo, explications de points, astuces de montage et fiches techniques.</p></div>';

    if (S.docs.length && dq && !nHits) posts = '<div class="empty"><p>Aucun résultat pour « ' + esc(S.docQ.trim()) + ' ».</p></div>';
    var searchBar = (S.docSearch || dq) ?
      '<div class="row" style="margin-bottom:12px"><input class="search grow" id="docQ" type="search" placeholder="Rechercher dans ma documentation…" autocomplete="off" value="' + esc(S.docQ) + '" style="margin:0"><span class="sub num" id="docCount">' + (dq ? nHits + ' / ' + S.docs.length : '') + '</span></div>' : '';
    var docPill = (S.docs.length && !S.docSearch && !dq) ? '<button type="button" class="btn" data-act="docSearch" style="width:100%;justify-content:flex-start;gap:8px;margin-bottom:12px;color:var(--muted)">' + ico('find') + ' Rechercher dans ma documentation</button>' : '';
    var bTools = '';
    if ((S.docs.length)) {
      var cats = [], cnt = {};
      S.docs.forEach(function(x) { var c = docCatOf(x); if (!cnt[c]) { cnt[c] = 0; cats.push(c); } cnt[c]++; });
      bTools = '<input type="search" class="dos-input dos-search" id="docQ" placeholder="Rechercher un article, un tutoriel…" autocomplete="off" value="' + esc(S.docQ) + '">' +
        '<div class="dos-row dos-wrap" role="group" aria-label="Catégories">' +
        [['', 'Toutes', S.docs.length]].concat(cats.map(function(c) { return [c, c, cnt[c]]; })).map(function(c) {
          return '<button type="button" class="dos-btn dos-btn--chip" data-act="docCat" data-v="' + esc(c[0]) + '" aria-pressed="' + (S.docCat === c[0]) + '">' + esc(c[1]) + ' ' + c[2] + '</button>';
        }).join('') + '</div>';
    }
    return '<div class="stack">' + editor + bTools + '<div class="stack" id="docList">' + posts + '</div></div>';
  }
/* @segment 5 */

  function docsBlockHtml(p) {
    var l = docsOf(p), pid = esc(p.id);
    return '<div class="card stack"><h3>Autres documents</h3>' +
      (l.length ? l.map(function(d) {
        var k = 'data-id="' + pid + '" data-doc="' + esc(d.id) + '"';
        return '<div class="row"><b class="grow">' + esc(d.name) + '</b><button type="button" class="btn small primary" data-act="viewDoc" ' + k + '>Ouvrir</button><button type="button" class="btn small" data-act="docRen" ' + k + '>Renommer</button><button type="button" class="btn small danger" data-act="docDel" ' + k + '>Retirer</button></div>';
      }).join('') : '<p class="sub">Schéma, errata… Ajoutez des PDF en plus du patron principal.</p>') +
      '<label class="btn small" for="docIn">Ajouter un document PDF</label><input id="docIn" type="file" accept="application/pdf,.pdf"></div>';
  }
