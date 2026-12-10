/* Outil « Photos Instagram » : ajouter, ordonner (glisser-déposer), grouper en carrousel, cadrer, légender et partager.
   Chargé à la première ouverture par app.js (viewToolFeed). Dépend de window.AtelierBridge (défini dans app.js).
   Règles de l'appli respectées : aucun style="" dans le HTML (dz() les supprime), classes toutes préfixées « ph- ». */
(function () {
  var B = window.AtelierBridge; if (!B) return;
  var KEY = 'carnet.photosIg', MAXPX = 1600, THPX = 420, LIM = 20, CAP = 2200;
  var S = { posts: [], open: '', multi: false, pick: [], fresh: {}, undo: null, sy: 0, busy: '', sf: null }, P = null;
  var ICO = {
    plus: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    stack: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M7 3h12a2 2 0 012 2v12h-2V5H7zM3 7h12a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
    img: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>'
  };
  function parse(s) { try { var a = JSON.parse(s); return Array.isArray(a) ? a.filter(function (p) { return p && p.id && Array.isArray(p.ph) && p.ph.length; }) : []; } catch (e) { return []; } }
  S.posts = parse(localStorage.getItem(KEY));
  /* Si le navigateur a vidé localStorage, on retrouve la liste dans IndexedDB (copie faite par keep()). */
  if (!S.posts.length && B.idb) B.idb.get('meta_kv_' + KEY).then(function (r) { var a = parse(r); if (a.length && !S.posts.length) { S.posts = a; paint(); } }, function () {});
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uid() { return 'igp_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function save() { B.keep(KEY, S.posts); }
  function post(id) { return S.posts.filter(function (p) { return p.id === id; })[0]; }
  function idx(id) { return S.posts.findIndex(function (p) { return p.id === id; }); }
  function buzz(n) { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} }
  function pos(p) { return (p.fx == null ? 50 : p.fx) + '% ' + (p.fy == null ? 50 : p.fy) + '%'; }
  function plural(n, a, b) { return n > 1 ? b : a; }
  function clen(s) { return Array.from(s).length; }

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
      try { var r = await prep(files[i]); await B.save(id, r.full); await B.save(id + '_t', r.th); made.push({ id: id, ph: [id], cap: '', done: false, fx: 50, fy: 50 }); }
      catch (e) { bad++; try { B.del(id); B.del(id + '_t'); } catch (x) {} }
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
    var on = S.pick.indexOf(p.id) >= 0;
    return '<div class="ph-tile' + (p.done ? ' ph-done' : '') + (on ? ' ph-sel' : '') + (S.fresh[p.id] ? ' ph-new' : '') + '" data-id="' + p.id + '" role="button" tabindex="0" aria-label="Post ' + (i + 1) + (p.ph.length > 1 ? ', carrousel de ' + p.ph.length + ' photos' : '') + (p.done ? ', publié' : '') + '">' + img(p.ph[0], p, true) +
      (p.ph.length > 1 ? '<span class="ph-chip ph-car">' + ICO.stack + p.ph.length + '</span>' : '') +
      (p.done ? '<span class="ph-chip ph-ok">' + ICO.ok + '</span>' : '') +
      (S.multi ? '<span class="ph-tick">' + (on ? ICO.ok : '') + '</span>' : '') + '</div>';
  }
  function gridHtml() {
    var n = S.posts.length, d = S.posts.filter(function (p) { return p.done; }).length;
    if (!n) return '<div class="ph-empty"><div class="ph-empty__art">' + ICO.img + '</div><h3>Ta grille Instagram</h3><p>Ajoute tes photos, glisse-les pour trouver le bon ordre et vois tout de suite le rendu de ton profil.</p><label for="phFile" class="ph-btn ph-primary ph-big">' + ICO.plus + ' Ajouter des photos</label></div>';
    return '<div class="ph-top"><span><b>' + n + '</b> post' + plural(n, '', 's') + ' · ' + d + ' publié' + plural(d, '', 's') + '</span><button type="button" class="ph-btn" data-ph="multi">' + (S.multi ? 'Terminé' : 'Sélectionner') + '</button></div>' +
      '<progress class="ph-prog" max="' + n + '" value="' + d + '" aria-label="Posts publiés"></progress>' +
      '<div class="ph-grid" id="phGrid">' + S.posts.map(tile).join('') + (S.multi ? '' : '<label for="phFile" class="ph-tile ph-addt" aria-label="Ajouter des photos">' + ICO.plus + '</label>') + '</div>' +
      '<p class="ph-hint">' + (S.multi ? 'Touche les photos à regrouper en carrousel.' : 'Appui long puis glisse pour changer l’ordre. Touche une photo pour la légender.') + '</p>';
  }
  function barHtml() {
    var k = S.pick.length;
    return '<div class="ph-bar"><span>' + (k ? k + ' sélectionné' + plural(k, '', 's') : 'Aucune sélection') + '</span>' +
      '<button type="button" class="ph-btn" data-ph="group"' + (k < 2 ? ' disabled' : '') + '>' + ICO.stack + ' Carrousel</button>' +
      '<button type="button" class="ph-btn" data-ph="pubSel"' + (k ? '' : ' disabled') + '>' + ICO.ok + ' Publié</button>' +
      '<button type="button" class="ph-btn ph-danger" data-ph="delSel"' + (k ? '' : ' disabled') + '>Supprimer</button></div>';
  }
  function detailHtml(p) {
    var i = idx(p.id), n = S.posts.length;
    return '<div class="ph-det"><div class="ph-dh"><button type="button" class="ph-btn" data-ph="back">‹ Grille</button><span class="ph-pos">' + (i + 1) + ' / ' + n + '</span>' +
      '<button type="button" class="ph-btn ic" data-ph="mvL" aria-label="Déplacer avant dans la grille"' + (i === 0 ? ' disabled' : '') + '>←</button><button type="button" class="ph-btn ic" data-ph="mvR" aria-label="Déplacer après dans la grille"' + (i === n - 1 ? ' disabled' : '') + '>→</button></div>' +
      '<div class="ph-frame" id="phFrame">' + img(p.ph[0], p) + '</div><p class="ph-hint ph-c">Glisse la photo pour choisir ce qui apparaît dans la grille.</p>' +
      (p.ph.length > 1 ? '<div class="ph-strip">' + p.ph.map(function (id, k) { return '<button type="button" class="ph-th" data-ph="cover" data-k="' + k + '" aria-label="Photo ' + (k + 1) + (k ? ', mettre en première' : ', première photo') + '">' + img(id, null, true) + '</button>'; }).join('') + '<button type="button" class="ph-btn" data-ph="split">Séparer</button></div><p class="ph-hint">Touche une photo pour la mettre en première.</p>' : '') +
      '<div class="ph-lab"><span>Légende</span><span id="phCnt">' + clen(p.cap) + ' / ' + CAP + '</span></div>' +
      '<textarea class="ph-cap" data-ph-cap rows="5" placeholder="Écris ta légende, tes #hashtags…">' + esc(p.cap) + '</textarea>' +
      '<div class="ph-act"><button type="button" class="ph-btn ph-tog" data-ph="done" aria-pressed="' + !!p.done + '">' + ICO.ok + ' Publié</button><button type="button" class="ph-btn ph-primary" data-ph="share">Partager</button></div>' +
      '<button type="button" class="ph-btn ph-danger ph-wide" data-ph="del">Supprimer ce post</button></div>';
  }
  function snackInner() { return S.undo ? '<span>' + esc(S.undo.msg) + '</span><button type="button" class="ph-btn" data-ph="undo">Annuler</button>' : ''; }
  function inner() {
    var p = S.open && post(S.open); if (S.open && !p) S.open = '';
    return '<input type="file" id="phFile" accept="image/*" multiple hidden>' +
      '<div class="ph-busy" id="phBusy" role="status"' + (S.busy ? '' : ' hidden') + '>' + esc(S.busy) + '</div>' +
      '<div id="phMain">' + (p ? detailHtml(p) : gridHtml()) + '</div>' +
      '<div id="phBar">' + (!p && S.multi ? barHtml() : '') + '</div>' +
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
  }
  function paint() {
    var r = $('phRoot'); if (!r) return;
    r.innerHTML = inner(); S.fresh = {}; hydrate();
  }
  function busy(t) { S.busy = t || ''; var b = $('phBusy'); if (b) { b.hidden = !t; b.textContent = t || ''; } }
  function snack(msg) { var s = $('phSnack'); if (!s) return; s.hidden = !S.undo; s.innerHTML = snackInner(); }
  function sheetTop(y) { var sb = $('toolSheetBody'); if (sb) sb.scrollTop = y; }

  /* ---------- Actions ---------- */
  function flushUndo() { var u = S.undo; if (!u) return; clearTimeout(u.t); S.undo = null; u.list.forEach(function (x) { x.p.ph.forEach(function (id) { B.del(id); B.del(id + '_t'); }); }); snack(); }
  function undo() { var u = S.undo; if (!u) return; clearTimeout(u.t); S.undo = null; u.list.forEach(function (x) { S.posts.splice(Math.min(x.i, S.posts.length), 0, x.p); }); save(); paint(); buzz(8); }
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
    var all = [].concat.apply([], sel.map(function (p) { return p.ph; }));
    if (all.length > LIM) { B.toast('Un carrousel contient 20 photos au maximum.'); return; }
    var first = sel[0]; first.ph = all; first.cap = sel.map(function (p) { return p.cap; }).filter(Boolean)[0] || ''; first.done = sel.every(function (p) { return p.done; });
    S.posts = S.posts.filter(function (p) { return p === first || S.pick.indexOf(p.id) < 0; });
    S.pick = []; S.multi = false; S.fresh[first.id] = 1; save(); paint(); buzz(16); B.toast('Carrousel de ' + all.length + ' photos créé ✓');
  }
  function split(p) {
    var i = idx(p.id), parts = p.ph.map(function (b, k) { return { id: b, ph: [b], cap: k ? '' : p.cap, done: p.done, fx: k ? 50 : p.fx, fy: k ? 50 : p.fy }; });
    S.posts.splice.apply(S.posts, [i, 1].concat(parts)); S.open = ''; save(); paint(); sheetTop(S.sy); buzz(10);
  }
  function pubSel() {
    var sel = S.posts.filter(function (p) { return S.pick.indexOf(p.id) >= 0; }); if (!sel.length) return;
    var to = !sel.every(function (p) { return p.done; });
    sel.forEach(function (p) { p.done = to; }); S.pick = []; S.multi = false; save(); paint(); buzz(to ? [10, 30, 10] : 6);
    B.toast(to ? 'Marqué comme publié ✓' : 'Remis dans « à publier »');
  }

  /* Les fichiers à partager sont préparés dès l'ouverture d'un post : le bouton Partager appelle alors le partage
     sans attendre (certains navigateurs exigent que le partage suive immédiatement l'appui). */
  function fkey(p) { return p.id + ':' + p.ph.join(','); }
  function loadFiles(p) {
    return Promise.all(p.ph.map(function (id, k) { return B.load(id).then(function (b) { return b ? new File([b], 'photo-' + (k + 1) + '.jpg', { type: 'image/jpeg' }) : null; }); })).then(function (fs) { return fs.filter(Boolean); });
  }
  function prepShare(p) {
    var key = fkey(p); if (S.sf && S.sf.key === key) return;
    var sf = S.sf = { key: key, files: null }; loadFiles(p).then(function (fs) { sf.files = fs; });
  }
  async function share(p) {
    if (p.cap && navigator.clipboard) navigator.clipboard.writeText(p.cap).catch(function () {});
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
    var sb = $('toolSheetBody'); S.sy = sb ? sb.scrollTop : 0; S.open = id; paint(); sheetTop(0);
    var p = post(id); if (p) prepShare(p);
  }

  document.addEventListener('click', function (e) {
    var r = $('phRoot'); if (!r || !r.contains(e.target)) return;
    if (S.noClick) { S.noClick = false; return; }
    var b = e.target.closest('[data-ph]'), t = e.target.closest('.ph-tile[data-id]'), p = post(S.open);
    if (b) {
      var a = b.getAttribute('data-ph');
      if (a === 'multi') { S.multi = !S.multi; S.pick = []; paint(); }
      else if (a === 'group') group();
      else if (a === 'pubSel') pubSel();
      else if (a === 'delSel') removePosts(S.pick.slice());
      else if (a === 'undo') undo();
      else if (a === 'back') { S.open = ''; paint(); sheetTop(S.sy); }
      else if (p && a === 'mvL') move(p.id, -1);
      else if (p && a === 'mvR') move(p.id, 1);
      else if (p && a === 'done') { p.done = !p.done; save(); b.setAttribute('aria-pressed', p.done); buzz(p.done ? [10, 30, 10] : 6); }
      else if (p && a === 'share') share(p);
      else if (p && a === 'del') removePosts([p.id]);
      else if (p && a === 'split') split(p);
      else if (p && a === 'cover') { var k = +b.getAttribute('data-k'); if (k > 0) { p.ph.unshift(p.ph.splice(k, 1)[0]); p.fx = p.fy = 50; save(); paint(); prepShare(p); buzz(8); } }
    } else if (t) tileTap(t.getAttribute('data-id'), t);
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target.closest && e.target.closest('.ph-tile[data-id]');
    if (t && (e.key === 'Enter' || e.key === ' ') && $('phRoot') && $('phRoot').contains(t)) { e.preventDefault(); tileTap(t.getAttribute('data-id'), t); }
  });
  document.addEventListener('input', function (e) {
    if (!e.target.hasAttribute || !e.target.hasAttribute('data-ph-cap')) return;
    var p = post(S.open); if (!p) return; var v = e.target.value;
    if (clen(v) > CAP) { v = Array.from(v).slice(0, CAP).join(''); e.target.value = v; B.toast('Une légende Instagram fait 2 200 caractères au maximum.'); }
    p.cap = v; $('phCnt').textContent = clen(v) + ' / ' + CAP;
    clearTimeout(S.ct); S.ct = setTimeout(save, 400);
  });
  document.addEventListener('focusout', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-ph-cap')) { clearTimeout(S.ct); save(); } });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'phFile') return;
    var fs = [].slice.call(e.target.files || []); e.target.value = ''; add(fs);
  });

  /* ---------- Glisser-déposer (grille) et cadrage (détail) ---------- */
  document.addEventListener('pointerdown', function (e) {
    var r = $('phRoot'); if (!r || !r.contains(e.target) || e.button > 0 || P) return;
    var fr = e.target.closest('#phFrame');
    if (fr) {
      var p = post(S.open), im = fr.querySelector('img');
      if (p && im && im.naturalWidth && fr.classList.contains('ph-pan')) { P = { kind: 'focal', pid: e.pointerId, p: p, im: im, fr: fr, x: e.clientX, y: e.clientY, fx: p.fx == null ? 50 : p.fx, fy: p.fy == null ? 50 : p.fy }; fr.classList.add('ph-drag'); try { fr.setPointerCapture(e.pointerId); } catch (x) {} }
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
      '.ph-strip{display:flex;align-items:center;gap:6px;overflow-x:auto;padding:10px 0 2px}.ph-th{flex:0 0 54px;aspect-ratio:3/4;border-radius:8px;overflow:hidden;border:2px solid transparent;padding:0;background:var(--surface-alt,#eee);cursor:pointer}.ph-th:first-child{border-color:var(--accent,#92a4e8)}' +
      '.ph-lab{display:flex;justify-content:space-between;font-size:var(--fs-sm,14px);margin:14px 2px 6px;font-weight:600}.ph-lab span+span{font-weight:400;opacity:.6}' +
      '.ph-cap{width:100%;box-sizing:border-box;min-height:120px;resize:vertical;border-radius:14px;border:1px solid var(--border,#ddd);background:var(--surface,#fff);color:var(--ink,#222);font:inherit;padding:12px}' +
      '.ph-act{display:flex;gap:8px;margin-top:8px;padding:10px 0 6px;position:sticky;bottom:0;z-index:2;background:var(--surface,#fff);box-shadow:0 -10px 12px -10px rgba(0,0,0,.14)}.ph-act .ph-btn{flex:1}.ph-tog[aria-pressed=true]{background:var(--green,#4caf7d);border-color:transparent;color:#fff}' +
      '.ph-bar,.ph-snack{position:sticky;bottom:8px;display:flex;align-items:center;gap:8px;padding:8px;margin-top:10px;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.18);animation:phUp .25s}.ph-bar{background:var(--surface,#fff);border:1px solid var(--border,#ddd);flex-wrap:wrap}.ph-bar span{flex:1 0 100%;padding-left:8px;font-size:var(--fs-sm,14px)}.ph-bar .ph-btn{flex:1;padding:0 10px}' +
      '.ph-snack{justify-content:space-between;padding-left:16px;background:var(--ink,#222);color:var(--surface,#fff);font-size:var(--fs-sm,14px)}@keyframes phUp{from{transform:translateY(16px);opacity:0}}' +
      '.ph-busy{padding:10px 14px;border-radius:12px;background:var(--pink-soft,#f6dce5);margin-bottom:8px;font-size:var(--fs-sm,14px)}body.ph-dragging{overscroll-behavior:none}' +
      '@media (prefers-reduced-motion:reduce){.ph *{animation:none!important;transition:none!important}}';
    document.head.appendChild(s);
  }

  window.Photos = {
    view: function () {
      css(); if (!$('phRoot')) { S.open = ''; S.multi = false; S.pick = []; }
      setTimeout(hydrate, 0);
      return '<div class="ph" id="phRoot">' + inner() + '</div>';
    },
    state: S
  };
})();
