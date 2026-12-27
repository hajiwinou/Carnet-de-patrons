/* Outil « Photos Instagram » : ajouter, ordonner (glisser-déposer), grouper en carrousel (et modifier le carrousel), cadrer, légender, planifier (idées, statuts, date) et partager.
   Chargé à la première ouverture par app.js (viewToolFeed). Dépend de window.AtelierBridge (défini dans app.js).
   Règles de l'appli respectées : aucun style="" dans le HTML (dz() les supprime), classes toutes préfixées « ph- ». */
(function () {
  var B = window.AtelierBridge; if (!B) return;
  var KEY = 'carnet.photosIg', MAXPX = 1600, THPX = 420, LIM = 20, CAP = 2200, ST = { idea: 'Idée', ready: 'Prêt', done: 'Publié' };
  var S = { posts: [], open: '', multi: false, pick: [], fresh: {}, undo: null, sy: 0, busy: '', sf: null, sl: 0, view: 'grid', flt: 'all', prev: false }, P = null;
  var ICO = {
    plus: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    stack: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M7 3h12a2 2 0 012 2v12h-2V5H7zM3 7h12a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    img: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>'
  };
  /* Un post = { id, ph: [photos], cap, title, st: idea|ready|done, at: 'AAAA-MM-JJTHH:MM', done, fx, fy }.
     Sans photo (ph vide) c'est une idée. Les anciens posts reçoivent leur statut à la lecture (done → Publié, sinon Prêt). */
  function norm(p) {
    p.cap = typeof p.cap === 'string' ? p.cap : ''; p.title = typeof p.title === 'string' ? p.title : ''; p.at = typeof p.at === 'string' ? p.at : '';
    if (!ST.hasOwnProperty(p.st)) p.st = p.done ? 'done' : (p.ph.length ? 'ready' : 'idea');
    p.done = p.st === 'done'; return p;
  }
  function parse(s) { try { var a = JSON.parse(s); return Array.isArray(a) ? a.filter(function (p) { return p && p.id && Array.isArray(p.ph); }).map(norm) : []; } catch (e) { return []; } }
  S.posts = parse(localStorage.getItem(KEY));
  /* Si le navigateur a vidé localStorage, on retrouve la liste dans IndexedDB (copie faite par keep()). */
  if (!S.posts.length && B.idb) B.idb.get('meta_kv_' + KEY).then(function (r) { var a = parse(r); if (a.length && !S.posts.length) { S.posts = a; paint(); } }, function () {});
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uid() { return 'igp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function save() { B.keep(KEY, S.posts); }
  function post(id) { return S.posts.filter(function (p) { return p.id === id; })[0]; }
  function idx(id) { return S.posts.findIndex(function (p) { return p.id === id; }); }
  function buzz(n) { try { if (navigator.vibrate) navigator.vibrate(n); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-photos.js:33'); } }
  function pos(p) { return (p.fx == null ? 50 : p.fx) + '% ' + (p.fy == null ? 50 : p.fy) + '%'; }
  function plural(n, a, b) { return n > 1 ? b : a; }
  function clen(s) { return Array.from(s).length; }
  function when(p) { if (!p.at) return null; var d = new Date(p.at); return isNaN(d.getTime()) ? null : d; }
  function fdate(d, time) { return d.toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' }).replace('.', '') + (time ? ' · ' + d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }) : ''); }
  function late(p) { var d = when(p); return !!d && p.st !== 'done' && d.getTime() < Date.now(); }
  function byAt(a, b) { return when(a) - when(b); }
  function imgFiles(files) { return files.filter(function (f) { return !f.type || /^image\//.test(f.type); }); }

  /* ---------- Photos : version 1600 px pour le détail + miniature 420 px pour la grille (JPEG) ---------- */
  async function prep(file) {
    var bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) { bmp = await new Promise(function (ok, ko) { var i = new Image(), u = URL.createObjectURL(file); i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); ko(new Error('lecture')); }; i.src = u; }); }
    var w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
    function scaled(max, q) {
      var k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'), x;
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise(function (r) { c.toBlob(r, 'image/jpeg', q); });
    }
    var full = await scaled(MAXPX, 0.88), th = await scaled(THPX, 0.8);
    if (bmp.close) bmp.close();
    if (!full || !th) throw new Error('encodage');
    return { full: full, th: th };
  }
  async function add(files) {
    files = files.filter(function (f) { return !f.type || /^image\//.test(f.type); });
    if (!files.length) return;
    var made = [], bad = 0;
    for (var i = 0; i < files.length; i++) {
      busy('Ajout de la photo ' + (i + 1) + ' sur ' + files.length + '…');
      var id = uid();
      try { var r = await prep(files[i]); await B.save(id, r.full); await B.save(id + '_t', r.th); made.push({ id: id, ph: [id], cap: '', title: '', at: '', st: 'ready', done: false, fx: 50, fy: 50 }); }
      catch (e) { bad++; try { B.del(id); B.del(id + '_t'); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-photos.js:68'); } }
    }
    busy('');
    if (!made.length) { B.toast('Aucune photo n’a pu être ajoutée.'); return; }
    made.forEach(function (m) { S.fresh[m.id] = 1; });
    S.posts = made.concat(S.posts); save(); paint(); buzz(12);
    B.toast(bad ? bad + ' photo' + plural(bad, ' n’a', 's n’ont') + ' pas pu être ajoutée' + plural(bad, '', 's') + '.' : made.length + ' photo' + plural(made.length, '', 's') + ' ajoutée' + plural(made.length, '', 's') + ' ✓');
  }

  /* ---------- Rendu (tout est fabriqué à partir de l'état : l'appli peut re-rendre la feuille sans rien perdre) ---------- */
  function img(id, p, th) {
    var src = th ? id + '_t' : id, u = B.url(src);
    return '<img data-pid="' + id + '"' + (th ? ' data-th="1"' : '') + (p ? ' data-pos="' + pos(p) + '"' : '') + ' alt="" draggable="false"' + (u ? ' src="' + u + '" class="ph-ld"' : '') + '>';
  }
  function tile(p, i) {
    var on = S.pick.indexOf(p.id) >= 0, d = when(p), idea = !p.ph.length;
    return '<div class="ph-tile' + (idea ? ' ph-idea' : '') + (p.done ? ' ph-done' : '') + (on ? ' ph-sel' : '') + (S.fresh[p.id] ? ' ph-new' : '') + '" data-id="' + p.id + '" role="button" tabindex="0" aria-label="Post ' + (i + 1) + (idea ? ', idée sans photo' : '') + (p.title ? ' : ' + esc(p.title) : '') + (p.ph.length > 1 ? ', carrousel de ' + p.ph.length + ' photos' : '') + (p.done ? ', publié' : '') + (d && !p.done ? ', prévu le ' + fdate(d, true) : '') + '">' +
      (idea ? '<div class="ph-ideab">' + ICO.bulb + '<span>' + esc(p.title || p.cap || 'Idée') + '</span></div>' : img(p.ph[0], p, true)) +
      (p.vid ? '<span class="ph-chip ph-car">▶</span>' : '') +
      (p.ph.length > 1 ? '<span class="ph-chip ph-car">' + ICO.stack + p.ph.length + '</span>' : '') +
      (p.done ? '<span class="ph-chip ph-ok">' + ICO.ok + '</span>' : d ? '<span class="ph-chip ph-dc' + (late(p) ? ' ph-late' : '') + '">' + ICO.cal + esc(fdate(d)) + '</span>' : '') +
      (S.multi ? '<span class="ph-tick">' + (on ? ICO.ok : '') + '</span>' : '') + '</div>';
  }
  function count(st) { return S.posts.filter(function (p) { return p.st === st; }).length; }
  function gridHtml() {
    var n = S.posts.length, d = count('done'), ni = count('idea'), nr = count('ready');
    if (!n) return '<div class="ph-empty"><div class="ph-empty__art">' + ICO.img + '</div><h3>Ta grille Instagram</h3><p>Ajoute tes photos, glisse-les pour trouver le bon ordre et vois tout de suite le rendu de ton profil. Tu peux aussi noter une idée de post sans photo.</p><label for="phFile" class="ph-btn ph-primary ph-big">' + ICO.plus + ' Ajouter des photos</label><button type="button" class="ph-btn" data-ph="newIdea">' + ICO.bulb + ' Noter une idée</button></div>';
    return '<div class="ph-top"><span><b>' + n + '</b> post' + plural(n, '', 's') + ' · ' + ni + ' idée' + plural(ni, '', 's') + ' · ' + nr + ' prêt' + plural(nr, '', 's') + ' · ' + d + ' publié' + plural(d, '', 's') + '</span></div>' +
      '<div class="ph-seg ph-view" role="group" aria-label="Affichage"><button type="button" class="ph-btn" data-ph="view" data-v="grid" aria-pressed="' + (S.view === 'grid') + '">Grille</button><button type="button" class="ph-btn" data-ph="view" data-v="plan" aria-pressed="' + (S.view === 'plan') + '">Planning</button></div>' +
      '<div class="ph-seg ph-tools"><label for="phFile" class="ph-btn ph-primary">' + ICO.plus + ' Photos</label><button type="button" class="ph-btn" data-ph="newIdea">' + ICO.bulb + ' Idée</button>' + (S.view === 'grid' ? '<button type="button" class="ph-btn" data-ph="multi" aria-pressed="' + S.multi + '">' + (S.multi ? 'Terminé' : 'Choisir') + '</button>' : '') + '</div>' +
      '<progress class="ph-prog" max="' + n + '" value="' + d + '" aria-label="Posts publiés"></progress>' +
      (S.view === 'plan' ? planHtml() :
        '<div class="ph-grid" id="phGrid">' + S.posts.map(tile).join('') + (S.multi ? '' : '<label for="phFile" class="ph-tile ph-addt" aria-label="Ajouter des photos">' + ICO.plus + '</label>') + '</div>' +
        '<p class="ph-hint">' + (S.multi ? 'Touche les photos à regrouper en carrousel.' : 'Appui long puis glisse pour changer l’ordre. Touche un post pour le légender, le planifier ou modifier son carrousel.') + '</p>');
  }
  function rowHtml(p) {
    var d = when(p), idea = !p.ph.length, t = p.title || (p.cap ? Array.from(p.cap).slice(0, 60).join('') : '') || (idea ? 'Idée sans titre' : 'Post sans titre');
    return '<button type="button" class="ph-row" data-ph="open" data-id="' + p.id + '"><span class="ph-rth">' + (idea ? ICO.bulb : img(p.ph[0], p, true)) + '</span><span class="ph-rb"><b>' + esc(t) + '</b><small>' +
      (d ? '<span' + (late(p) ? ' class="ph-late"' : '') + '>' + ICO.cal + esc(fdate(d, true)) + '</span>' : 'Sans date') + (p.ph.length > 1 ? ' · ' + p.ph.length + ' photos' : '') + '</small></span><span class="ph-pill ph-s-' + p.st + '">' + ST[p.st] + '</span></button>';
  }
  function planHtml() {
    var f = S.flt, list = S.posts.filter(function (p) { return f === 'all' || p.st === f; });
    var chips = ['all', 'idea', 'ready', 'done'].map(function (k) { return '<button type="button" class="ph-chipb" data-ph="flt" data-v="' + k + '" aria-pressed="' + (f === k) + '">' + (k === 'all' ? 'Tous' : ST[k] + 's') + '</button>'; }).join('');
    var act = list.filter(function (p) { return p.st !== 'done'; }), dn = list.filter(function (p) { return p.st === 'done'; });
    function sec(t, a, cls) { return a.length ? '<h3 class="ph-sh' + (cls || '') + '">' + t + ' <span>' + a.length + '</span></h3><div class="ph-list">' + a.map(rowHtml).join('') + '</div>' : ''; }
    var h = sec('En retard', act.filter(late).sort(byAt), ' ph-late') + sec('À venir', act.filter(function (p) { return when(p) && !late(p); }).sort(byAt)) + sec('Sans date', act.filter(function (p) { return !when(p); })) + sec('Publiés', dn);
    return '<div class="ph-chips" role="group" aria-label="Filtrer par statut">' + chips + '</div>' + (h || '<p class="ph-hint ph-c">Aucun post dans cette catégorie.</p>');
  }
  function barHtml() {
    var k = S.pick.length;
    return '<div class="ph-bar"><span>' + (k ? k + ' sélectionné' + plural(k, '', 's') : 'Aucune sélection') + '</span>' +
      '<button type="button" class="ph-btn" data-ph="group"' + (k < 2 ? ' disabled' : '') + '>' + ICO.stack + ' Carrousel</button>' +
      '<button type="button" class="ph-btn" data-ph="rdySel"' + (k ? '' : ' disabled') + '>Prêt</button>' +
      '<button type="button" class="ph-btn" data-ph="pubSel"' + (k ? '' : ' disabled') + '>' + ICO.ok + ' Publié</button>' +
      '<button type="button" class="ph-btn ph-danger" data-ph="delSel"' + (k ? '' : ' disabled') + '>Supprimer</button></div>';
  }
  function detailHtml(p) {
    var i = idx(p.id), n = S.posts.length, np = p.ph.length, k = Math.min(Math.max(S.sl | 0, 0), Math.max(np - 1, 0)), h;
    h = '<div class="ph-det"><div class="ph-dh"><button type="button" class="ph-btn" data-ph="back">‹ ' + (S.view === 'plan' ? 'Planning' : 'Grille') + '</button><span class="ph-pos">' + (i + 1) + ' / ' + n + '</span>' +
      '<button type="button" class="ph-btn ic" data-ph="nav" data-v="-1" aria-label="Post précédent"' + (i === 0 ? ' disabled' : '') + '>‹</button><button type="button" class="ph-btn ic" data-ph="nav" data-v="1" aria-label="Post suivant"' + (i === n - 1 ? ' disabled' : '') + '>›</button></div>' +
      '<div class="ph-seg" role="group" aria-label="Statut du post">' + ['idea', 'ready', 'done'].map(function (s) { return '<button type="button" class="ph-btn" data-ph="st" data-v="' + s + '" aria-pressed="' + (p.st === s) + '">' + (s === 'done' ? ICO.ok + ' ' : s === 'idea' ? ICO.bulb + ' ' : '') + ST[s] + '</button>'; }).join('') + '</div>' +
      '<div class="ph-seg"><button type="button" class="ph-btn" data-ph="mvL"' + (i === 0 ? ' disabled' : '') + '>← Avancer dans la grille</button><button type="button" class="ph-btn" data-ph="mvR"' + (i === n - 1 ? ' disabled' : '') + '>Reculer →</button></div>' +
      '<div class="ph-lab"><span>Titre</span><span>pour toi, pas publié</span></div><input type="text" class="ph-inp" data-ph-title maxlength="80" value="' + esc(p.title) + '" placeholder="Ex. Pull Niels, étape 3">';
    if (np) h += '<div class="ph-frame ph-mt" id="phFrame">' + img(p.ph[k], k ? null : p) + '</div><p class="ph-hint ph-c">' + (k ? 'Photo ' + (k + 1) + ' sur ' + np + ' : la grille n’affiche que la 1re photo.' : 'Glisse la photo pour choisir ce qui apparaît dans la grille.') + '</p>';
    else h += '<div class="ph-ideaf ph-mt">' + ICO.bulb + '<p>Idée sans photo. Ajoute les photos quand elles sont prêtes : l’idée devient un post.</p><label for="phFileAdd" class="ph-btn ph-primary">' + ICO.plus + ' Ajouter des photos</label></div>';
    if (np) {
      h += '<div class="ph-strip">' + p.ph.map(function (id, j) { return '<button type="button" class="ph-th' + (j === k ? ' ph-on' : '') + '" data-ph="sl" data-k="' + j + '" aria-pressed="' + (j === k) + '" aria-label="Photo ' + (j + 1) + (j ? '' : ', couverture') + '">' + img(id, null, true) + '</button>'; }).join('') +
        (np < LIM ? '<label for="phFileAdd" class="ph-th ph-thadd" aria-label="Ajouter des photos à ce post">' + ICO.plus + '</label>' : '') + '</div>';
      if (np > 1) h += '<div class="ph-sact"><button type="button" class="ph-btn" data-ph="slL"' + (k === 0 ? ' disabled' : '') + '>← Avant</button><button type="button" class="ph-btn" data-ph="slR"' + (k === np - 1 ? ' disabled' : '') + '>Après →</button></div><div class="ph-sact"><button type="button" class="ph-btn" data-ph="slFirst"' + (k === 0 ? ' disabled' : '') + '>★ En couverture</button><button type="button" class="ph-btn ph-danger" data-ph="slDel">Retirer</button></div>';
      if (np < LIM) h += '<label for="phFileAdd" class="ph-btn ph-wide">' + ICO.plus + ' Ajouter des photos (' + np + '/' + LIM + ')</label>';
      if (np > 1) h += '<p class="ph-hint">Touche une photo de la bande pour la choisir, puis utilise les boutons.</p>';
    }
    h += '<div class="ph-lab"><span>Légende</span><span id="phCnt">' + clen(p.cap) + ' / ' + CAP + '</span></div>' +
      '<textarea class="ph-cap" data-ph-cap rows="5" placeholder="Écris ta légende, tes #hashtags…">' + esc(p.cap) + '</textarea>' +
      '<div class="ph-lab"><span>Prévu le</span><span>date et heure de publication</span></div><div class="ph-dt"><input type="datetime-local" class="ph-inp" data-ph-at value="' + esc(p.at) + '"><button type="button" class="ph-btn" data-ph="atClr"' + (p.at ? '' : ' disabled') + '>Effacer</button></div>' +
      '<div class="ph-chips"><button type="button" class="ph-chipb" data-ph="dp" data-v="today">Aujourd’hui</button><button type="button" class="ph-chipb" data-ph="dp" data-v="tom">Demain</button><button type="button" class="ph-chipb" data-ph="dp" data-v="sat">Samedi</button><button type="button" class="ph-chipb" data-ph="dp" data-v="mon">Lundi</button></div><div class="ph-chips"><button type="button" class="ph-chipb" data-ph="tm" data-v="9">9 h</button><button type="button" class="ph-chipb" data-ph="tm" data-v="12">12 h</button><button type="button" class="ph-chipb" data-ph="tm" data-v="18">18 h</button><button type="button" class="ph-chipb" data-ph="tm" data-v="20">20 h</button></div>' +
      '<button type="button" class="ph-btn ph-wide" data-ph="ics" id="phIcs"' + (p.at ? '' : ' hidden') + '>' + ICO.cal + ' Ajouter au calendrier (avec rappel)</button>' +
      (p.vid ? '<button type="button" class="ph-btn ph-primary ph-wide" data-ph="vid">▶ Voir / partager la vidéo</button>' : '') +
      '<div class="ph-act">' + (np ? '<button type="button" class="ph-btn" data-ph="prev">Aperçu</button>' : '') + '<button type="button" class="ph-btn ph-primary" data-ph="share">' + (np ? 'Partager' : 'Copier la légende') + '</button></div>' +
      (np > 1 ? '<button type="button" class="ph-btn ph-wide" data-ph="split">Séparer en ' + np + ' posts</button>' : '') +
      '<button type="button" class="ph-btn ph-danger ph-wide" data-ph="del">Supprimer ce post</button></div>';
    return h;
  }
  /* Aperçu : un post Instagram dont on fait défiler les diapos. */
  function previewHtml(p) {
    var np = p.ph.length, cp = Array.from(p.cap || ''), more = cp.length > 125;
    return '<div class="ph-prev"><div class="ph-dh"><button type="button" class="ph-btn" data-ph="prevBack">‹ Retour</button><span class="ph-pos">Aperçu du post</span></div>' +
      '<div class="ph-mock"><div class="ph-mh"><span class="ph-av"></span><b>ton_compte</b></div>' +
      '<div class="ph-slw"><div class="ph-slides" id="phSlides" tabindex="0" aria-label="Photos du carrousel">' + p.ph.map(function (id, j) { return '<div class="ph-sl" role="group" aria-label="Photo ' + (j + 1) + ' sur ' + np + '">' + img(id) + '</div>'; }).join('') + '</div>' +
      (np > 1 ? '<span class="ph-cnt" id="phCntS">1/' + np + '</span><button type="button" class="ph-nav ph-nl" data-ph="slPrev" aria-label="Photo précédente" hidden>‹</button><button type="button" class="ph-nav ph-nr" data-ph="slNext" aria-label="Photo suivante">›</button>' : '') + '</div>' +
      (np > 1 ? '<div class="ph-dots" id="phDots">' + p.ph.map(function (x, j) { return '<i' + (j ? '' : ' class="ph-on"') + '></i>'; }).join('') + '</div>' : '') +
      '<p class="ph-pc"><b>ton_compte</b> ' + esc(more ? cp.slice(0, 125).join('') + '… ' : cp.join('')) + (more ? '<span>plus</span>' : '') + '</p></div>' +
      '<p class="ph-hint ph-c">' + (np > 1 ? 'Fais défiler les photos. ' : '') + 'Instagram n’affiche que le début de la légende.</p></div>';
  }
  function snackInner() { return S.undo ? '<span>' + esc(S.undo.msg) + '</span><button type="button" class="ph-btn" data-ph="undo">Annuler</button>' : ''; }
  function inner() {
    var p = S.open && post(S.open); if (S.open && !p) S.open = '';
    if (S.prev && (!p || !p.ph.length)) S.prev = false;
    return '<input type="file" id="phFile" accept="image/*" multiple hidden><input type="file" id="phFileAdd" accept="image/*" multiple hidden>' +
      '<div class="ph-busy" id="phBusy" role="status"' + (S.busy ? '' : ' hidden') + '>' + esc(S.busy) + '</div>' +
      '<div id="phMain">' + (p ? (S.prev ? previewHtml(p) : detailHtml(p)) : gridHtml()) + '</div>' +
      '<div id="phBar">' + (!p && S.multi && S.view === 'grid' ? barHtml() : '') + '</div>' +
      '<div class="ph-snack" id="phSnack" role="status"' + (S.undo ? '' : ' hidden') + '>' + snackInner() + '</div>';
  }
  /* Charge les images depuis le stockage ; la miniature d'abord, la photo entière si la miniature manque. */
  function showImg(im, id, fb) {
    B.load(id).then(function (b) {
      if (!im.isConnected) return;
      if (!b) { if (fb) showImg(im, fb); return; }
      im.onload = function () { im.classList.add('ph-ld'); var fr = im.closest && im.closest('.ph-frame'); if (fr) panFlag(fr, im); };
      im.src = B.url(id);
    });
  }
  function panFlag(fr, im) {
    var fw = fr.clientWidth, fh = fr.clientHeight; if (!fw || !fh || !im.naturalWidth) return;
    fr.classList.toggle('ph-pan', Math.abs(im.naturalWidth / im.naturalHeight - fw / fh) > 0.01);
  }
  function hydrate() {
    var r = $('phRoot'); if (!r) return;
    [].forEach.call(r.querySelectorAll('img[data-pid]'), function (im) {
      var pp = im.getAttribute('data-pos'); if (pp) im.style.objectPosition = pp;
      if (im.classList.contains('ph-ld')) {
        var fr = im.closest('.ph-frame');
        if (fr) { if (im.complete && im.naturalWidth) panFlag(fr, im); else im.addEventListener('load', function () { panFlag(fr, im); }, { once: true }); }
        return;
      }
      var id = im.getAttribute('data-pid');
      if (im.hasAttribute('data-th')) showImg(im, id + '_t', id); else showImg(im, id);
    });
    var sl = $('phSlides');
    if (sl && !sl.ph) {
      sl.ph = 1;
      sl.addEventListener('scroll', function () {
        var k = Math.round(sl.scrollLeft / (sl.clientWidth || 1)), n = sl.children.length, c = $('phCntS'), a = r.querySelector('.ph-nl'), b = r.querySelector('.ph-nr');
        if (c) c.textContent = (k + 1) + '/' + n;
        [].forEach.call(r.querySelectorAll('#phDots i'), function (d, j) { d.classList.toggle('ph-on', j === k); });
        if (a) a.hidden = k <= 0; if (b) b.hidden = k >= n - 1;
      }, { passive: true });
    }
  }
  function paint() {
    var r = $('phRoot'); if (!r) return;
    r.innerHTML = inner(); S.fresh = {}; hydrate();
  }
  function busy(t) { S.busy = t || ''; var b = $('phBusy'); if (b) { b.hidden = !t; b.textContent = t || ''; } }
  function snack(msg) { var s = $('phSnack'); if (!s) return; s.hidden = !S.undo; s.innerHTML = snackInner(); }
  function sheetTop(y) { var sb = $('toolSheetBody'); if (sb) sb.scrollTop = y; }

  /* ---------- Actions ---------- */
  function flushUndo() { var u = S.undo; if (!u) return; clearTimeout(u.t); S.undo = null; (u.list || []).forEach(function (x) { x.p.ph.forEach(function (id) { B.del(id); B.del(id + '_t'); }); }); if (u.slide) { B.del(u.slide.id); B.del(u.slide.id + '_t'); } snack(); }
  function undo() {
    var u = S.undo; if (!u) return; clearTimeout(u.t); S.undo = null;
    if (u.slide) { u.slide.p.ph.splice(Math.min(u.slide.k, u.slide.p.ph.length), 0, u.slide.id); S.sl = u.slide.k; if (S.open === u.slide.p.id) prepShare(u.slide.p); }
    else u.list.forEach(function (x) { S.posts.splice(Math.min(x.i, S.posts.length), 0, x.p); });
    save(); paint(); buzz(8);
  }
  function removePosts(ids) {
    flushUndo();
    var list = ids.map(function (id) { return { p: post(id), i: idx(id) }; }).filter(function (x) { return x.p; }).sort(function (a, b) { return a.i - b.i; });
    if (!list.length) return;
    S.posts = S.posts.filter(function (p) { return ids.indexOf(p.id) < 0; });
    S.undo = { list: list, msg: list.length > 1 ? list.length + ' posts supprimés' : 'Post supprimé', t: setTimeout(flushUndo, 6000) };
    S.open = ''; S.multi = false; S.pick = []; save(); paint(); sheetTop(S.sy); buzz(10);
  }
  function move(id, d) { var i = idx(id), j = i + d; if (j < 0 || j >= S.posts.length) return; S.posts.splice(j, 0, S.posts.splice(i, 1)[0]); save(); paint(); buzz(8); }
  function group() {
    var sel = S.posts.filter(function (p) { return S.pick.indexOf(p.id) >= 0; }); if (sel.length < 2) return;
    if (sel.some(function (p) { return !p.ph.length; })) { B.toast('Une idée sans photo ne peut pas être mise dans un carrousel.'); return; }
    var all = [].concat.apply([], sel.map(function (p) { return p.ph; }));
    if (all.length > LIM) { B.toast('Un carrousel contient 20 photos au maximum.'); return; }
    var first = sel[0]; first.ph = all; first.cap = sel.map(function (p) { return p.cap; }).filter(Boolean)[0] || ''; first.done = sel.every(function (p) { return p.done; }); first.st = first.done ? 'done' : (sel.some(function (p) { return p.st === 'ready' || p.st === 'done'; }) ? 'ready' : 'idea'); first.title = first.title || (sel.map(function (p) { return p.title; }).filter(Boolean)[0] || ''); first.at = first.at || (sel.map(function (p) { return p.at; }).filter(Boolean)[0] || '');
    S.posts = S.posts.filter(function (p) { return p === first || S.pick.indexOf(p.id) < 0; });
    S.pick = []; S.multi = false; S.fresh[first.id] = 1; save(); paint(); buzz(16); B.toast('Carrousel de ' + all.length + ' photos créé ✓');
  }
  function split(p) {
    var i = idx(p.id), parts = p.ph.map(function (b, k) { return { id: b, ph: [b], cap: k ? '' : p.cap, title: k ? '' : p.title, at: k ? '' : p.at, st: p.st === 'idea' ? 'ready' : p.st, done: p.done, fx: k ? 50 : p.fx, fy: k ? 50 : p.fy }; });
    S.posts.splice.apply(S.posts, [i, 1].concat(parts)); S.open = ''; save(); paint(); sheetTop(S.sy); buzz(10);
  }
  function pubSel() {
    var sel = S.posts.filter(function (p) { return S.pick.indexOf(p.id) >= 0; }); if (!sel.length) return;
    var to = !sel.every(function (p) { return p.done; });
    sel.forEach(function (p) { p.st = to ? 'done' : (p.ph.length ? 'ready' : 'idea'); p.done = to; }); S.pick = []; S.multi = false; save(); paint(); buzz(to ? [10, 30, 10] : 6);
    B.toast(to ? 'Marqué comme publié ✓' : 'Remis dans « à publier »');
  }
  function rdySel() {
    var sel = S.posts.filter(function (p) { return S.pick.indexOf(p.id) >= 0; }); if (!sel.length) return;
    sel.forEach(function (p) { p.st = p.ph.length ? 'ready' : 'idea'; p.done = false; }); S.pick = []; S.multi = false; save(); paint(); buzz(6); B.toast('Marqué « Prêt » ✓');
  }
  function setAt(p, d, h) {
    function z(n) { return (n < 10 ? '0' : '') + n; }
    p.at = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(h) + ':00';
    save(); var i = document.querySelector('[data-ph-at]'); if (i) i.value = p.at;
    var ic = $('phIcs'); if (ic) ic.hidden = false; var cl = document.querySelector('[data-ph="atClr"]'); if (cl) cl.disabled = false; buzz(6);
  }
  function datePreset(p, v) {
    var d = new Date(), h = when(p) ? when(p).getHours() : 18;
    if (v === 'tom') d.setDate(d.getDate() + 1); else if (v === 'sat') d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); else if (v === 'mon') d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    setAt(p, d, h);
  }
  function timePreset(p, h) { setAt(p, when(p) || new Date(), h); }
  function newIdea() {
    var p = norm({ id: uid(), ph: [], cap: '', title: '', at: '', st: 'idea' }), sb = $('toolSheetBody');
    S.posts.unshift(p); save(); S.sy = sb ? sb.scrollTop : 0; S.open = p.id; S.sl = 0; S.prev = false; S.multi = false; S.pick = []; paint(); sheetTop(0); buzz(10);
    setTimeout(function () { var i = document.querySelector('[data-ph-title]'); if (i) i.focus(); }, 80);
  }
  /* Ajoute des photos à un post existant (idée ou carrousel). */
  async function addTo(p, files) {
    files = imgFiles(files); if (!p || !files.length) return;
    var room = LIM - p.ph.length; if (room <= 0) { B.toast('Un carrousel contient ' + LIM + ' photos au maximum.'); return; }
    var cut = files.length > room, made = [], bad = 0; files = files.slice(0, room);
    for (var i = 0; i < files.length; i++) {
      busy('Ajout de la photo ' + (i + 1) + ' sur ' + files.length + '…');
      var id = uid();
      try { var r = await prep(files[i]); await B.save(id, r.full); await B.save(id + '_t', r.th); made.push(id); }
      catch (e) { bad++; try { B.del(id); B.del(id + '_t'); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-photos.js:280'); } }
    }
    busy('');
    if (!made.length) { B.toast('Aucune photo n’a pu être ajoutée.'); return; }
    var first = p.ph.length; if (!first) { p.fx = p.fy = 50; }
    p.ph = p.ph.concat(made); if (p.st === 'idea') { p.st = 'ready'; p.done = false; }
    S.sl = first; save(); paint(); if (S.open === p.id) prepShare(p); buzz(12);
    B.toast(made.length + ' photo' + plural(made.length, '', 's') + ' ajoutée' + plural(made.length, '', 's') + (cut ? ' · limite de ' + LIM + ' atteinte' : '') + (bad ? ' · ' + bad + ' échec' + plural(bad, '', 's') : '') + ' ✓');
  }
  function removeSlide(p, k) {
    if (p.ph.length < 2 || k < 0 || k >= p.ph.length) return; flushUndo();
    var id = p.ph.splice(k, 1)[0]; if (k === 0) p.fx = p.fy = 50;
    S.undo = { slide: { p: p, id: id, k: k }, msg: 'Photo retirée', t: setTimeout(flushUndo, 6000) };
    S.sl = Math.min(k, p.ph.length - 1); save(); paint(); prepShare(p); buzz(10);
  }
  function moveSlide(p, k, d) {
    var j = k + d; if (j < 0 || j >= p.ph.length) return;
    p.ph.splice(j, 0, p.ph.splice(k, 1)[0]); if (k === 0 || j === 0) p.fx = p.fy = 50;
    S.sl = j; save(); paint(); prepShare(p); buzz(8);
  }
  function slideFirst(p, k) { if (k > 0 && k < p.ph.length) { p.ph.unshift(p.ph.splice(k, 1)[0]); p.fx = p.fy = 50; S.sl = 0; save(); paint(); prepShare(p); buzz(8); } }
  /* Rappel : un fichier .ics que le calendrier du téléphone sait ouvrir (alerte 15 min avant). */
  async function toCalendar(p) {
    var d = when(p); if (!d) return;
    function z(n) { return (n < 10 ? '0' : '') + n; }
    function loc(x) { return x.getFullYear() + z(x.getMonth() + 1) + z(x.getDate()) + 'T' + z(x.getHours()) + z(x.getMinutes()) + '00'; }
    function tx(v) { return String(v).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&'); }
    var t = 'Publier sur Instagram : ' + (p.title || (p.ph.length > 1 ? 'carrousel' : 'post'));
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Atelier Tricot//Photos Instagram//FR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + p.id + '@atelier-tricot', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), 'DTSTART:' + loc(d), 'DTEND:' + loc(new Date(d.getTime() + 30 * 60000)), 'SUMMARY:' + tx(t), 'DESCRIPTION:' + tx(p.cap || ''), 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:' + tx(t), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var f = new File([txt], 'post-instagram.ics', { type: 'text/calendar' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } }
    catch (e) { if (e && e.name === 'AbortError') return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    B.toast('Fichier calendrier enregistré : ouvre-le pour l’ajouter');
  }

  /* Les fichiers à partager sont préparés dès l'ouverture d'un post : le bouton Partager appelle alors le partage
     sans attendre (certains navigateurs exigent que le partage suive immédiatement l'appui). */
  function fkey(p) { return p.id + ':' + p.ph.join(','); }
  function loadFiles(p) {
    return Promise.all(p.ph.map(function (id, k) { return B.load(id).then(function (b) { return b ? new File([b], 'photo-' + (k + 1) + '.jpg', { type: 'image/jpeg' }) : null; }); })).then(function (fs) { return fs.filter(Boolean); });
  }
  /* Vidéos de l'outil Montage (base « kos_montage »). */
  function videoFile(vid) {
    return new Promise(function (ok) {
      var r = indexedDB.open('kos_montage', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('f'); r.result.createObjectStore('s'); };
      r.onerror = function () { ok(null); };
      r.onsuccess = function () { var d = r.result, q = d.transaction('f').objectStore('f').get('x_' + vid); q.onsuccess = function () { d.close(); ok(q.result || null); }; q.onerror = function () { d.close(); ok(null); }; };
    });
  }
  async function showVideo(p) {
    var file = await videoFile(p.vid);
    if (!file) return B.toast('Vidéo supprimée de « Mes vidéos ».');
    var o = document.createElement('div'), v = document.createElement('video'), sh = document.createElement('button'), x = document.createElement('button'), u = URL.createObjectURL(file);
    o.className = 'ph-vid'; v.src = u; v.controls = v.playsInline = true; sh.type = x.type = 'button'; sh.textContent = 'Partager / enregistrer'; x.textContent = 'Fermer';
    function close() { o.remove(); URL.revokeObjectURL(u); }
    x.onclick = close;
    sh.onclick = function () {
      if (p.cap && navigator.clipboard) navigator.clipboard.writeText(p.cap).catch(function () {});
      function dl() { var a = document.createElement('a'); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); }
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function (e) { if (e.name !== 'AbortError') dl(); }); else dl();
    };
    var st = document.createElement('style'); st.textContent = '.ph-vid{position:fixed;inset:0;z-index:10000;background:#000e;display:flex;flex-direction:column;gap:10px;justify-content:center;padding:16px}.ph-vid video{max-height:68vh;width:100%}.ph-vid button{min-height:48px;border-radius:12px;border:0;font:inherit;background:#fff;color:#222}';
    o.append(st, v, sh, x); document.body.appendChild(o);
  }
  async function addVideo(cover, vid, title) {
    var old = S.posts.filter(function (q) { return q.vid === vid; })[0];
    if (old) { if (old.cov) { var n = await prep(cover); await B.save(old.cov, n.full); await B.save(old.cov + '_t', n.th); paint(); } return false; }
    var id = uid(), r = await prep(cover);
    await B.save(id, r.full); await B.save(id + '_t', r.th);
    S.posts = [{ id: id, ph: [id], vid: vid, cov: id, cap: '', title: title, at: '', st: 'ready', done: false, fx: 50, fy: 50 }].concat(S.posts); save(); paint();
    return true;
  }
  function prepShare(p) {
    var key = fkey(p); if (S.sf && S.sf.key === key) return;
    var sf = S.sf = { key: key, files: null }; loadFiles(p).then(function (fs) { sf.files = fs; });
  }
  async function share(p) {
    if (p.cap && navigator.clipboard) navigator.clipboard.writeText(p.cap).catch(function () {});
    if (!p.ph.length) { B.toast(p.cap ? 'Légende copiée ✓' : 'Pas encore de légende à copier.'); return; }
    var files = S.sf && S.sf.key === fkey(p) && S.sf.files;
    if (!files) files = await loadFiles(p);
    if (!files.length) { B.toast('Photos introuvables.'); return; }
    try { if (navigator.canShare && navigator.canShare({ files: files })) { await navigator.share({ files: files }); if (p.cap) B.toast('Légende copiée : colle-la dans Instagram'); return; } }
    catch (e) { if (e && e.name === 'AbortError') return; }
    files.forEach(function (f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); });
    B.toast('Photos enregistrées' + (p.cap ? ' · légende copiée' : ''));
  }
  function tileTap(id, t) {
    if (S.multi) {
      var i = S.pick.indexOf(id), on = i < 0; if (on) S.pick.push(id); else S.pick.splice(i, 1);
      t.classList.toggle('ph-sel', on); var k = t.querySelector('.ph-tick'); if (k) k.innerHTML = on ? ICO.ok : ''; $('phBar').innerHTML = barHtml(); buzz(6); return;
    }
    var sb = $('toolSheetBody'); S.sy = sb ? sb.scrollTop : 0; S.open = id; S.sl = 0; S.prev = false; paint(); sheetTop(0);
    var p = post(id); if (p) prepShare(p);
  }

  document.addEventListener('click', function (e) {
    var r = $('phRoot'); if (!r || !r.contains(e.target)) return;
    if (S.noClick) { S.noClick = false; return; }
    var b = e.target.closest('[data-ph]'), t = e.target.closest('.ph-tile[data-id]'), p = post(S.open);
    if (b) {
      var a = b.getAttribute('data-ph');
      if (a === 'multi') { S.multi = !S.multi; S.pick = []; paint(); }
      else if (a === 'view') { S.view = b.getAttribute('data-v') === 'plan' ? 'plan' : 'grid'; S.multi = false; S.pick = []; paint(); }
      else if (a === 'flt') { S.flt = b.getAttribute('data-v') || 'all'; paint(); }
      else if (a === 'newIdea') newIdea();
      else if (a === 'open') tileTap(b.getAttribute('data-id'), b);
      else if (a === 'group') group();
      else if (a === 'pubSel') pubSel();
      else if (a === 'rdySel') rdySel();
      else if (p && a === 'dp') datePreset(p, b.getAttribute('data-v'));
      else if (p && a === 'tm') timePreset(p, +b.getAttribute('data-v'));
      else if (p && a === 'nav') { var j = idx(p.id) + (+b.getAttribute('data-v')); if (S.posts[j]) { S.open = S.posts[j].id; S.sl = 0; S.prev = false; paint(); sheetTop(0); prepShare(S.posts[j]); } }
      else if (a === 'delSel') removePosts(S.pick.slice());
      else if (a === 'undo') undo();
      else if (a === 'back') { S.open = ''; S.prev = false; paint(); sheetTop(S.sy); }
      else if (a === 'prevBack') { S.prev = false; paint(); }
      else if (a === 'slPrev' || a === 'slNext') { var sl = $('phSlides'); if (sl) sl.scrollBy({ left: (a === 'slNext' ? 1 : -1) * sl.clientWidth, behavior: 'smooth' }); }
      else if (p && a === 'mvL') move(p.id, -1);
      else if (p && a === 'mvR') move(p.id, 1);
      else if (p && a === 'st') { var s = b.getAttribute('data-v'); if (ST.hasOwnProperty(s)) { p.st = s; p.done = s === 'done'; save(); [].forEach.call(r.querySelectorAll('[data-ph="st"]'), function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === s); }); buzz(s === 'done' ? [10, 30, 10] : 6); } }
      else if (p && a === 'share') share(p);
      else if (p && a === 'del') removePosts([p.id]);
      else if (p && a === 'split') split(p);
      else if (p && a === 'vid') showVideo(p);
      else if (p && a === 'prev') { S.prev = true; paint(); sheetTop(0); }
      else if (p && a === 'sl') { S.sl = +b.getAttribute('data-k') || 0; paint(); }
      else if (p && a === 'slL') moveSlide(p, S.sl | 0, -1);
      else if (p && a === 'slR') moveSlide(p, S.sl | 0, 1);
      else if (p && a === 'slFirst') slideFirst(p, S.sl | 0);
      else if (p && a === 'slDel') removeSlide(p, S.sl | 0);
      else if (p && a === 'atClr') { p.at = ''; save(); var ai = r.querySelector('[data-ph-at]'); if (ai) ai.value = ''; b.disabled = true; var ic = $('phIcs'); if (ic) ic.hidden = true; }
      else if (p && a === 'ics') toCalendar(p);
    } else if (t) tileTap(t.getAttribute('data-id'), t);
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target.closest && e.target.closest('.ph-tile[data-id]');
    if (t && (e.key === 'Enter' || e.key === ' ') && $('phRoot') && $('phRoot').contains(t)) { e.preventDefault(); tileTap(t.getAttribute('data-id'), t); }
  });
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t.hasAttribute) return;
    if (t.hasAttribute('data-ph-title')) { var q = post(S.open); if (!q) return; q.title = t.value; clearTimeout(S.ct); S.ct = setTimeout(save, 400); return; }
    if (!t.hasAttribute('data-ph-cap')) return;
    var p = post(S.open); if (!p) return; var v = t.value;
    if (clen(v) > CAP) { v = Array.from(v).slice(0, CAP).join(''); t.value = v; B.toast('Une légende Instagram fait 2 200 caractères au maximum.'); }
    p.cap = v; $('phCnt').textContent = clen(v) + ' / ' + CAP;
    clearTimeout(S.ct); S.ct = setTimeout(save, 400);
  });
  document.addEventListener('focusout', function (e) { if (e.target.hasAttribute && (e.target.hasAttribute('data-ph-cap') || e.target.hasAttribute('data-ph-title'))) { clearTimeout(S.ct); save(); } });
  document.addEventListener('change', function (e) {
    var t = e.target, r = $('phRoot'); if (!r || !r.contains(t)) return;
    if (t.id === 'phFile') { var fs = [].slice.call(t.files || []); t.value = ''; add(fs); }
    else if (t.id === 'phFileAdd') { var gs = [].slice.call(t.files || []); t.value = ''; addTo(post(S.open), gs); }
    else if (t.hasAttribute && t.hasAttribute('data-ph-at')) {
      var q = post(S.open); if (!q) return; q.at = t.value || ''; save();
      var ic = $('phIcs'); if (ic) ic.hidden = !q.at; var cl = r.querySelector('[data-ph="atClr"]'); if (cl) cl.disabled = !q.at;
    }
  });

  /* ---------- Glisser-déposer (grille) et cadrage (détail) ---------- */
  document.addEventListener('pointerdown', function (e) {
    var r = $('phRoot'); if (!r || !r.contains(e.target) || e.button > 0 || P) return;
    var fr = e.target.closest('#phFrame');
    if (fr) {
      var p = post(S.open), im = fr.querySelector('img');
      if (p && im && im.naturalWidth && (S.sl | 0) === 0 && fr.classList.contains('ph-pan')) { P = { kind: 'focal', pid: e.pointerId, p: p, im: im, fr: fr, x: e.clientX, y: e.clientY, fx: p.fx == null ? 50 : p.fx, fy: p.fy == null ? 50 : p.fy }; fr.classList.add('ph-drag'); try { fr.setPointerCapture(e.pointerId); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-photos.js:414'); } }
      return;
    }
    var t = e.target.closest('.ph-tile[data-id]'); if (!t || S.multi) return;
    P = { kind: 'wait', el: t, x: e.clientX, y: e.clientY, pid: e.pointerId };
    if (e.pointerType !== 'mouse') P.timer = setTimeout(function () { if (P && P.kind === 'wait') lift(); }, 280);
  });
  document.addEventListener('pointermove', function (e) {
    if (!P || e.pointerId !== P.pid) return;
    if (P.kind === 'wait') { if (Math.hypot(e.clientX - P.x, e.clientY - P.y) > 8) { if (e.pointerType === 'mouse') lift(); else { clearTimeout(P.timer); P = null; } } return; }
    if (P.kind === 'drag') { P.cx = e.clientX; P.cy = e.clientY; place(); over(); }
    else if (P.kind === 'focal') focal(e);
  });
  document.addEventListener('touchmove', function (e) { if (P && (P.kind === 'drag' || P.kind === 'focal') && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.ph-grid')) e.preventDefault(); });
  function end(e) {
    if (!P || e.pointerId !== P.pid) return;
    var p = P; P = null; clearTimeout(p.timer); cancelAnimationFrame(p.raf);
    if (p.kind === 'drag') { drop(p); S.noClick = true; setTimeout(function () { S.noClick = false; }, 60); }
    else if (p.kind === 'focal') { p.fr.classList.remove('ph-drag'); save(); }
    document.body.classList.remove('ph-dragging');
  }
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);

  function lift() {
    var t = P.el, rc = t.getBoundingClientRect(), g = t.cloneNode(true);
    g.removeAttribute('data-id'); g.className = 'ph-tile ph-ghost'; g.style.width = rc.width + 'px'; g.style.height = rc.height + 'px';
    document.body.appendChild(g);
    P.kind = 'drag'; P.ghost = g; P.dx = P.x - rc.left; P.dy = P.y - rc.top; P.cx = P.x; P.cy = P.y;
    t.classList.add('ph-lift'); document.body.classList.add('ph-dragging'); buzz(14); place();
    var sb = $('toolSheetBody'), me = P;
    (function tick() {
      if (P !== me) return;
      if (sb) { var r = sb.getBoundingClientRect(), s0 = sb.scrollTop; if (me.cy < r.top + 70) sb.scrollTop -= 10; else if (me.cy > r.bottom - 70) sb.scrollTop += 10; if (sb.scrollTop !== s0) over(); }
      me.raf = requestAnimationFrame(tick);
    })();
  }
  function place() { P.ghost.style.transform = 'translate(' + (P.cx - P.dx) + 'px,' + (P.cy - P.dy) + 'px) scale(1.07)'; }
  function over() {
    var el = document.elementFromPoint(P.cx, P.cy), t = el && el.closest && el.closest('.ph-tile[data-id]'); if (!t || t === P.el) return;
    var g = P.el.parentNode, kids = [].slice.call(g.querySelectorAll('.ph-tile[data-id]')), from = kids.indexOf(P.el), to = kids.indexOf(t);
    var first = kids.map(function (k) { return k.getBoundingClientRect(); });
    g.insertBefore(P.el, to > from ? t.nextSibling : t);
    kids.forEach(function (k, n) {
      if (k === P.el) return;
      var b = k.getBoundingClientRect(), dx = first[n].left - b.left, dy = first[n].top - b.top;
      if (dx || dy) { k.style.transition = 'none'; k.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; k.getBoundingClientRect(); k.style.transition = ''; k.style.transform = ''; }
    });
    buzz(6);
  }
  function drop(p) {
    var ids = [].map.call(p.el.parentNode.querySelectorAll('.ph-tile[data-id]'), function (t) { return t.getAttribute('data-id'); });
    var next = ids.map(post).filter(Boolean);
    if (next.length === S.posts.length && next.some(function (q, i) { return q !== S.posts[i]; })) { S.posts = next; save(); buzz(10); }
    var rc = p.el.getBoundingClientRect(), gh = p.ghost;
    gh.style.transition = 'transform .2s cubic-bezier(.2,.8,.3,1)'; gh.style.transform = 'translate(' + rc.left + 'px,' + rc.top + 'px)';
    setTimeout(function () { gh.remove(); p.el.classList.remove('ph-lift'); }, 200);
  }
  function focal(e) {
    var fw = P.fr.clientWidth, fh = P.fr.clientHeight, ia = P.im.naturalWidth / P.im.naturalHeight, sw = ia > fw / fh ? fh * ia - fw : 0, sh = ia > fw / fh ? 0 : fw / ia - fh;
    if (sw) P.p.fx = Math.min(100, Math.max(0, P.fx - (e.clientX - P.x) / sw * 100));
    if (sh) P.p.fy = Math.min(100, Math.max(0, P.fy - (e.clientY - P.y) / sh * 100));
    P.im.style.objectPosition = pos(P.p);
  }

  /* ---------- Styles (jetons du thème de l'appli, avec repli) ---------- */
  function css() {
    if ($('phCss')) return;
    var s = document.createElement('style'); s.id = 'phCss';
    s.textContent = '.ph{max-width:520px;margin:0 auto}.ph [hidden]{display:none!important}.ph-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font-size:var(--fs-sm,14px)}' +
      '.ph-hint{font-size:var(--fs-xs,12px);opacity:.65;margin:8px 2px 4px}.ph-c{text-align:center}' +
      '.ph-prog,.ph-prog::-webkit-progress-bar{background:var(--surface-alt,#eee)}.ph-prog{display:block;width:100%;height:6px;margin:0 0 12px;border:0;border-radius:99px;overflow:hidden;-webkit-appearance:none;appearance:none}' +
      '.ph-prog::-webkit-progress-value{background:var(--green,#4caf7d);border-radius:99px;transition:width .4s}.ph-prog::-moz-progress-bar{background:var(--green,#4caf7d);border-radius:99px}' +
      '.ph-btn{min-height:var(--tap,44px);padding:0 14px;border-radius:var(--radius-pill,999px);border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:var(--ink,#222);font:inherit;font-size:var(--fs-sm,14px);display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;transition:transform .12s,background .15s}' +
      '.ph-btn:active{transform:scale(.95)}.ph-btn[disabled]{opacity:.4;pointer-events:none}.ph-btn.ic{padding:0;width:var(--tap,44px);font-size:18px}.ph-wide{width:100%;margin-top:8px}' +
      '.ph-primary{background:var(--accent,#92a4e8);border-color:transparent;color:var(--on-accent,#fff);font-weight:600}.ph-big{min-height:52px;padding:0 24px}.ph-danger{color:var(--danger,#c0392b)}' +
      '.ph-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
      '.ph-tile{position:relative;aspect-ratio:3/4;overflow:hidden;border-radius:6px;background:var(--surface-alt,#eee);cursor:grab;transition:transform .22s cubic-bezier(.2,.8,.3,1),opacity .2s}' +
      '.ph-tile:active{transform:scale(.97)}.ph-tile.ph-new{animation:phIn .45s cubic-bezier(.2,.9,.3,1.25) both}@keyframes phIn{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}' +
      '.ph-tile img,.ph-frame img,.ph-th img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .35s;pointer-events:none}.ph-tile img.ph-ld,.ph-frame img.ph-ld,.ph-th img.ph-ld{opacity:1}' +
      '.ph-tile.ph-done img{filter:saturate(.7) brightness(.9)}.ph-tile.ph-lift{opacity:.25}.ph-tile.ph-sel{transform:scale(.92)}' +
      '.ph-ghost{position:fixed;left:0;top:0;z-index:99999;pointer-events:none;box-shadow:0 14px 34px rgba(0,0,0,.35);border-radius:10px;transition:none;opacity:1}' +
      '.ph-chip{position:absolute;display:flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:#fff;background:rgba(0,0,0,.5);border-radius:99px;padding:3px 7px}.ph-car{top:6px;right:6px}.ph-ok{left:6px;bottom:6px;background:var(--green,#4caf7d)}' +
      '.ph-tick{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;color:#fff}.ph-tile.ph-sel .ph-tick{background:var(--accent,#92a4e8)}' +
      '.ph-addt{display:flex;align-items:center;justify-content:center;border:2px dashed var(--border,#ccc);background:transparent;color:var(--accent,#7a8fe0);cursor:pointer}' +
      '.ph-empty{text-align:center;padding:32px 12px;display:flex;flex-direction:column;align-items:center;gap:10px}.ph-empty h3{margin:0}.ph-empty p{margin:0 0 6px;opacity:.75;max-width:30ch}' +
      '.ph-empty__art{width:76px;height:76px;border-radius:24px;background:var(--pink-soft,#f6dce5);color:var(--pink,#d98aa3);display:flex;align-items:center;justify-content:center;animation:phFloat 3s ease-in-out infinite}@keyframes phFloat{50%{transform:translateY(-6px)}}' +
      '.ph-dh{display:flex;align-items:center;gap:8px;margin-bottom:10px}.ph-pos{margin:0 auto;font-size:var(--fs-sm,14px);opacity:.7}' +
      '.ph-frame{position:relative;aspect-ratio:3/4;width:min(100%,calc(52vh*.75));margin:0 auto;border-radius:14px;overflow:hidden;background:var(--surface-alt,#eee);touch-action:pan-y;transition:box-shadow .15s}.ph-frame.ph-pan{touch-action:none;cursor:grab}.ph-frame.ph-drag{cursor:grabbing;box-shadow:0 0 0 3px var(--accent,#92a4e8)}' +
      '.ph-strip{display:flex;align-items:center;gap:6px;overflow-x:auto;padding:10px 0 2px}.ph-th{flex:0 0 54px;aspect-ratio:3/4;border-radius:8px;overflow:hidden;border:2px solid transparent;padding:0;background:var(--surface-alt,#eee);cursor:pointer}.ph-th{position:relative}.ph-th.ph-on{border-color:var(--accent,#92a4e8)}.ph-th:first-child::after{content:"Couv.";position:absolute;left:0;right:0;bottom:0;font-size:9px;font-weight:700;text-align:center;color:#fff;background:rgba(0,0,0,.5)}.ph-thadd{display:flex;align-items:center;justify-content:center;border:2px dashed var(--border,#ccc);color:var(--accent,#7a8fe0)}.ph-thadd::after{content:none}' +
      '.ph-lab{display:flex;justify-content:space-between;font-size:var(--fs-sm,14px);margin:14px 2px 6px;font-weight:600}.ph-lab span+span{font-weight:400;opacity:.6}' +
      '.ph-cap{width:100%;box-sizing:border-box;min-height:120px;resize:vertical;border-radius:14px;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:var(--ink,#222);font:inherit;padding:12px}' +
      '.ph-act{display:flex;gap:8px;margin-top:8px;padding:10px 0 6px;position:sticky;bottom:0;z-index:2;background:var(--surface,#fff);box-shadow:0 -10px 12px -10px rgba(0,0,0,.14)}.ph-act .ph-btn{flex:1}.ph-tog[aria-pressed=true]{background:var(--green,#4caf7d);border-color:transparent;color:#fff}' +
      '.ph-bar,.ph-snack{position:sticky;bottom:8px;display:flex;align-items:center;gap:8px;padding:8px;margin-top:10px;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.18);animation:phUp .25s}.ph-bar{background:var(--surface,#fff);border:1px solid var(--border,#ddd);flex-wrap:wrap}.ph-bar span{flex:1 0 100%;padding-left:8px;font-size:var(--fs-sm,14px)}.ph-bar .ph-btn{flex:1;padding:0 10px}' +
      '.ph-snack{justify-content:space-between;padding-left:16px;background:var(--ink,#222);color:var(--surface,#fff);font-size:var(--fs-sm,14px)}@keyframes phUp{from{transform:translateY(16px);opacity:0}}' +
      '.ph-busy{padding:10px 14px;border-radius:12px;background:var(--pink-soft,#f6dce5);margin-bottom:8px;font-size:var(--fs-sm,14px)}body.ph-dragging{overscroll-behavior:none}' +
      '.ph-seg{display:flex;gap:6px;margin:0 0 10px}.ph-seg .ph-btn{flex:1;padding:0 6px}.ph-seg .ph-btn[aria-pressed=true]{background:var(--accent,#92a4e8);border-color:transparent;color:var(--on-accent,#fff);font-weight:600}.ph-seg .ph-btn[data-v=done][aria-pressed=true]{background:var(--green,#4caf7d)}.ph-seg svg{width:14px;height:14px}' +
      '.ph-tools .ph-btn{min-height:48px}.ph-wide{margin-bottom:2px}.ph-dt+.ph-chips,.ph-chips+.ph-chips{margin-top:6px}' +
      '.ph-top{flex-wrap:wrap}.ph-mt{margin-top:10px}.ph-inp{width:100%;box-sizing:border-box;min-height:var(--tap,44px);border-radius:14px;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:var(--ink,#222);font:inherit;padding:0 12px}.ph-dt{display:flex;gap:8px;align-items:center}.ph-dt .ph-inp{flex:1;min-width:0}' +
      '.ph-tile.ph-idea{display:flex;align-items:center;justify-content:center;background:var(--yellow-soft,var(--pink-soft,#fbf0c8));border:2px dashed var(--border,#ccc)}.ph-ideab{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;text-align:center;font-size:12px;font-weight:600;line-height:1.2;color:var(--ink,#222)}.ph-ideab svg{width:24px;height:24px;flex:none}.ph-ideab span{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
      '.ph-dc{left:6px;bottom:6px}.ph-chip svg{width:11px;height:11px}.ph-chip.ph-late{background:var(--danger,#c0392b)}' +
      '.ph-ideaf{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:22px 16px;border:2px dashed var(--border,#ccc);border-radius:14px;color:var(--ink,#222)}.ph-ideaf svg{width:34px;height:34px}.ph-ideaf p{margin:0;opacity:.75;font-size:var(--fs-sm,14px);max-width:32ch}' +
      '.ph-sact{display:flex;gap:6px;margin-top:8px}.ph-sact .ph-btn{flex:1;padding:0 8px}' +
      '.ph-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 6px}.ph-chipb{min-height:36px;padding:0 12px;border-radius:99px;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:var(--ink,#222);font:inherit;font-size:var(--fs-sm,14px);cursor:pointer}.ph-chipb[aria-pressed=true]{background:var(--accent,#92a4e8);border-color:transparent;color:var(--on-accent,#fff);font-weight:600}' +
      '.ph-sh{display:flex;align-items:center;gap:6px;margin:14px 2px 6px;font-size:var(--fs-sm,14px)}.ph-sh span{opacity:.6;font-weight:400}.ph-sh.ph-late{color:var(--danger,#c0392b)}.ph-list{display:flex;flex-direction:column;gap:6px}' +
      '.ph-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:6px;min-height:64px;border-radius:14px;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:var(--ink,#222);font:inherit;cursor:pointer}.ph-row:active{transform:scale(.98)}' +
      '.ph-rth{flex:none;width:42px;aspect-ratio:3/4;border-radius:8px;overflow:hidden;background:var(--surface-alt,#eee);display:flex;align-items:center;justify-content:center}.ph-rth img{width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s}.ph-rth img.ph-ld{opacity:1}.ph-rth svg{width:22px;height:22px}' +
      '.ph-rb{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.ph-rb b{font-size:var(--fs-sm,14px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ph-rb small{opacity:.75;font-size:var(--fs-xs,12px);display:flex;align-items:center;gap:4px}.ph-rb small>span{display:inline-flex;align-items:center;gap:4px}.ph-rb small .ph-late{color:var(--danger,#c0392b);font-weight:600}' +
      '.ph-pill{flex:none;font-size:11px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--surface-alt,#eee)}.ph-s-idea{background:var(--yellow-soft,#fbf0c8)}.ph-s-ready{background:var(--blue-soft,#dde8f8)}.ph-s-done{background:var(--green,#4caf7d);color:#fff}' +
      '.ph-mock{border:1px solid var(--border,#ddd);border-radius:14px;overflow:hidden;background:var(--surface,#fff)}.ph-mh{display:flex;align-items:center;gap:8px;padding:10px 12px;font-size:var(--fs-sm,14px)}.ph-av{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--accent,#92a4e8),var(--pink,#d98aa3))}' +
      '.ph-slw{position:relative}.ph-slides{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}.ph-slides::-webkit-scrollbar{display:none}.ph-sl{flex:0 0 100%;aspect-ratio:4/5;scroll-snap-align:center;background:var(--surface-alt,#eee)}.ph-sl img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .35s}.ph-sl img.ph-ld{opacity:1}' +
      '.ph-cnt{position:absolute;top:10px;right:10px;font-size:12px;font-weight:600;color:#fff;background:rgba(0,0,0,.55);border-radius:99px;padding:3px 9px}.ph-nav{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.85);color:#222;font-size:20px;cursor:pointer}.ph-nl{left:8px}.ph-nr{right:8px}' +
      '.ph-dots{display:flex;justify-content:center;gap:5px;padding:10px 0 2px}.ph-dots i{width:6px;height:6px;border-radius:50%;background:var(--border,#ccc)}.ph-dots i.ph-on{background:var(--accent,#3a6bff)}.ph-pc{margin:0;padding:8px 12px 14px;font-size:var(--fs-sm,14px);line-height:1.4;white-space:pre-line}.ph-pc span{opacity:.55;margin-left:4px}' +
      '@media (prefers-reduced-motion:reduce){.ph *{animation:none!important;transition:none!important}}';
    document.head.appendChild(s);
  }

  window.Photos = {
    addVideo: addVideo,
    view: function () {
      css(); if (!$('phRoot')) { S.open = ''; S.multi = false; S.pick = []; S.prev = false; S.sl = 0; }
      setTimeout(hydrate, 0);
      return '<div class="ph" id="phRoot">' + inner() + '</div>';
    },
    state: S
  };
})();
