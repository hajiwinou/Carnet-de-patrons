/* Boîtes de dialogue, messages, feuilles (dlg*, ask*, toast*, sheet*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  function toastAct(m, label, act, id) {
    var t = $('#toast');
    t.innerHTML = esc(m) + ' <button type="button" data-act="' + act + '" data-id="' + esc(id || '') + '">' + esc(label) + '</button>';
    t.style.display = 'block';
    clearTimeout(tt);
    tt = setTimeout(function() { t.style.display = 'none'; }, 7000);
  }
  function toast(m) {
    var t = $('#toast');
    t.textContent = m;
    t.style.display = 'block';
    clearTimeout(tt);
    tt = setTimeout(function() { t.style.display = 'none'; }, 3800);
  }
/* @segment 2 */
  function dlgOpen(o) {
    if (DLG) dlgClose(null);
    return new Promise(function(resolve) {
      DLG = { o: o, resolve: resolve, back: document.activeElement };
      var el = $('#dlg');
      el.innerHTML = dz('<div class="box" role="' + (o.input ? 'dialog' : 'alertdialog') + '" aria-modal="true" aria-labelledby="dlgT"' + (o.text ? ' aria-describedby="dlgD"' : '') + '>' +
        '<h2 id="dlgT">' + esc(o.title) + '</h2>' +
        (o.text ? '<p class="sub" id="dlgD" style="font-size:14px">' + esc(o.text) + '</p>' : '') +
        (o.input ? '<input class="in" id="dlgIn" type="text" maxlength="80" autocomplete="off" value="' + esc(o.value || '') + '" placeholder="' + esc(o.placeholder || '') + '" aria-label="' + esc(o.title) + '"><div class="note bad" id="dlgErr" role="alert" hidden></div>' : '') +
        '<div class="row"><button type="button" class="btn grow" data-act="dlgNo" id="dlgNo">Annuler</button><button type="button" class="btn grow ' + (o.danger ? 'danger' : 'primary') + '" data-act="dlgYes" id="dlgYes">' + esc(o.ok || 'OK') + '</button></div></div>');
      el.hidden = false;
      var inp = $('#dlgIn');
      if (inp) { inp.focus(); inp.select(); } else { var fb = $(o.danger ? '#dlgNo' : '#dlgYes'); if (fb) fb.focus(); }
    });
  }
  function dlgClose(val) {
    var d = DLG; if (!d) return;
    DLG = null;
    var el = $('#dlg'); el.hidden = true; el.innerHTML = '';
    try { if (d.back && d.back.focus && document.contains(d.back)) d.back.focus(); } catch (e) {}
    d.resolve(val);
  }
  function dlgSubmit() {
    if (!DLG) return;
    if (!DLG.o.input) { dlgClose(true); return; }
    var v = ($('#dlgIn').value || '').trim(), err = '';
    if (!v) err = 'Entrez un nom.';
    else if (DLG.o.check) err = DLG.o.check(v) || '';
    if (err) { var eb = $('#dlgErr'); eb.textContent = err; eb.hidden = false; $('#dlgIn').focus(); return; }
    dlgClose(v);
  }
  function askName(title, value, ok, check) { return dlgOpen({ title: title, input: true, value: value, ok: ok, placeholder: 'Nom du tableau', check: check }); }
  function askConfirm(title, text, ok) { return dlgOpen({ title: title, text: text, ok: ok, danger: true }); }
/* @segment 3 */
  function sheetTitle() {
    if (SHEET.mode === 'note') return 'Note au journal';
    var cur = TOOLS.find(function(t) { return t[0] === S.toolSub; });
    return cur ? cur[1] : 'Outils du PDF';
  }
  function sheetHeadHtml() {
    var back = SHEET.mode !== 'note' && S.toolSub ? '<button class="icon-btn" data-act="toolSub" data-v="" aria-label="Retour à la liste des outils">‹</button>' : '';
    return dz(back) + '<h2 class="dos-h3 dos-grow">' + esc(sheetTitle()) + '</h2><button type="button" class="dos-btn" data-act="pdfToolsReturn" aria-label="Fermer et revenir au PDF">Fermer ' + blissIco('close') + '</button>';
    
  }
/* @segment 4 */
  function sheetVsh(panel) {
    var sh = document.getElementById('pdfToolSheet'), kb = sh ? (parseFloat(sh.style.bottom) || 0) : 0;
    $('#viewer').style.setProperty('--vsh', Math.round(panel.offsetHeight + kb) + 'px');
  }
  function sheetSize(panel, snap) {
    var vh = window.innerHeight;
    var pdx = pdfHost();
    if (pdx) { var hs = pdx.engine.sheetHeights(vh, snap); if (snap !== 'compact') SHEET.snap = snap; panel.style.height = hs.height; panel.style.maxHeight = hs.maxHeight; sheetVsh(panel); return; }
    if (snap === 'compact') { panel.style.height = ''; panel.style.maxHeight = Math.round(vh * 0.6) + 'px'; }
    else { SHEET.snap = snap; panel.style.maxHeight = ''; panel.style.height = Math.round(vh * (snap === 'full' ? 0.9 : 0.52)) + 'px'; }
    sheetVsh(panel);
  }
  function sheetDrag(panel) {
    var top = panel.querySelector('.pdf-tool-top, .dos-pdfsheet__top'), st = null;
    top.addEventListener('pointerdown', function(e) {
      if (e.target.closest('button')) return;
      st = { y: e.clientY, h: panel.offsetHeight, moved: false, id: e.pointerId };
      try { top.setPointerCapture(e.pointerId); } catch (x) {}
      panel.style.transition = 'none';
    });
    top.addEventListener('pointermove', function(e) {
      if (!st || e.pointerId !== st.id) return;
      var dy = e.clientY - st.y;
      if (Math.abs(dy) > 6) st.moved = true;
      if (!st.moved) return;
      panel.style.maxHeight = ''; panel.style.height = Math.max(80, Math.min(window.innerHeight * 0.92, st.h - dy)) + 'px';
      sheetVsh(panel);
    });
    function end(e) {
      if (!st || e.pointerId !== st.id) return;
      var was = st, vh = window.innerHeight, compact = panel.classList.contains('compact'), h = panel.offsetHeight;
      st = null; panel.style.transition = '';
      if (!was.moved) { if (!compact) sheetSize(panel, SHEET.snap === 'full' ? 'half' : 'full'); return; }
      if (h < (compact ? was.h * 0.6 : vh * 0.3)) { returnToPdf(); return; }
      if (compact) { sheetSize(panel, 'compact'); return; }
      sheetSize(panel, h > vh * 0.72 ? 'full' : 'half');
    }
    top.addEventListener('pointerup', end); top.addEventListener('pointercancel', end);
  }
  function sheetKeyboard() {
    var vv = window.visualViewport, sh = document.getElementById('pdfToolSheet');
    if (!vv || !sh) return;
    sh.style.bottom = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) + 'px';
    var pn = sh.querySelector('.pdf-tool-panel, .dos-pdfsheet__panel'); if (pn) sheetVsh(pn);
  }
/* @segment 5 */
  function tabbar() {
    return blissBottomNav();
  }
/* @segment 6 */

  /* ============ Événements ============ */
  function refreshMeta(p) {
    var c = Math.round(completeness(p) * 100), b = $('#cbar'), t = $('#cpct');
    if (b) b.style.width = c + '%';
    if (t) t.textContent = c + ' %';
  }

  /* ============ knittingOS (patch 94) : accueil, menu « + », veille des nouveautés ============ */
  var KX = {
    news: null, newsBusy: false, wr: null,
    sort: load('carnet.archiveBureau.patterns.session', null),
    sortOn: !!load('carnet.archiveBureau.patterns.active', false),
    pinSort: load('carnet.archiveBureau.pins.session', null),
    pinSortOn: false
  };
  function kxArchiveSave(kind, state, active) {
    keep('carnet.archiveBureau.' + kind + '.session', state || null);
    keep('carnet.archiveBureau.' + kind + '.active', !!active);
  }

  function kxArchiveSoundEnabled() { return load('carnet.archiveBureau.sound.enabled', true) !== false; }
  function kxArchivePlaySound(kind) {
    if (!kxArchiveSoundEnabled()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = KX.audioContext || (KX.audioContext = new AC());
      if (ctx.state === 'suspended') ctx.resume();
      var osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
      var f = kind === 'undo' ? 420 : kind === 'paper' ? 560 : 680;
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(180, f * .72), now + .075);
      gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.055, now + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .11);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + .12);
    } catch (_) { /* Audio indisponible : le jeu reste entièrement utilisable. */ }
  }
  function kxArchiveSoundButton(action) {
    return '<button type="button" class="dos-btn dos-btn--sm" data-act="' + action + '" aria-pressed="' + kxArchiveSoundEnabled() + '">Son : ' + (kxArchiveSoundEnabled() ? 'activé' : 'désactivé') + '</button>';
  }
  function kxArchiveHistory(kind, entry) {
    var key = 'carnet.archiveBureau.' + kind + '.history';
    var rows = load(key, []);
    if (!Array.isArray(rows)) rows = [];
    rows.unshift(Object.assign({ at: Date.now() }, entry));
    keep(key, rows.slice(0, 500));
  }
  function kxLoadNews(force) {
    if (KX.newsBusy || (KX.news && !force)) return;
    KX.newsBusy = true;
    fetch('nouveautes.json', { cache: 'no-cache' }).then(function(r) { if (!r.ok) throw new Error('absent'); return r.json(); })
      .then(function(l) { KX.news = Array.isArray(l) ? l : []; KX.newsErr = ''; })
      .catch(function() { KX.news = []; KX.newsErr = 'absent'; })
      .then(function() { KX.newsBusy = false; if (S.tab === 'home') render(); });
  }
  function kxAgo(t) {
    var d = Date.now() - (typeof t === 'number' ? t : Date.parse(t)); if (!isFinite(d) || d < 0) return '';
    var j = Math.floor(d / 864e5);
    return j < 1 ? 'aujourd’hui' : j === 1 ? 'hier' : j < 31 ? 'il y a ' + j + ' j' : j < 365 ? 'il y a ' + Math.floor(j / 30) + ' mois' : '';
  }
  function kxPinImg(it) {
    if (!it.mediaId || it.mediaType === 'video') return '<span class="ph">' + esc((it.title || 'Épingle').slice(0, 24)) + '</span>';
    var u = getBlobUrl(it.mediaId);
    return u ? '<img loading="lazy" src="' + esc(u) + '" alt="' + esc(it.title || 'Épingle') + '">' : '<img loading="lazy" data-blob-id="' + esc(it.mediaId) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="' + esc(it.title || 'Épingle') + '">';
  }
  function viewHome() {
    kxLoadNews();
    var pats = S.patterns.slice().sort(function(a, b) { return (b.created || 0) - (a.created || 0); }).slice(0, 8);
    var pins = (S.ideas || []).slice(0, 8);
    var toFile = S.patterns.filter(function(p) { return !p.folder; }).length;
    var wip = S.projects.filter(function(x) { return pjStageOf(x) === 'wip'; }).length;
    var newsAll = KX.news || [];
    var newsFav = S.favAuthors && S.favAuthors.length ? newsAll.filter(function(n) { return isFavA(gkey(normAuthor(n.designer || ''))); }) : newsAll;
    var news = newsFav.slice(0, 12);
    var chip = function(n, l) { return '<span class="dos-chip">' + n + ' ' + l + '</span>'; };
    var pc = pats.map(function(p) {
      var meta = [p.f.designer ? normAuthor(p.f.designer) : '', p.f.garment || ''].filter(Boolean).join(' · ');
      return '<button type="button" class="dos-homecard" data-act="open" data-id="' + esc(p.id) + '"><span class="dos-homecard__img">' + coverImgHtml(p, p.title) + '</span><b>' + esc(p.title) + '</b><small>' + esc(meta || kxAgo(p.created)) + '</small></button>';
    }).join('');
    var ic = pins.map(function(it) {
      return '<button type="button" class="dos-homecard" data-act="tab" data-v="idea" aria-label="Épingle : ' + esc(it.title || 'sans titre') + '"><span class="dos-homecard__img">' + kxPinImg(it) + '</span><b>' + esc(it.title || 'Sans titre') + '</b><small>' + esc(it.tag || 'Inspiration') + '</small></button>';
    }).join('');
    var nc = news.map(function(n) {
      var u = /^https?:\/\//i.test(n.lien || '') ? n.lien : ''; if (!u) return '';
      var im = /^https?:\/\//i.test(n.image || '') ? '<img loading="lazy" referrerpolicy="no-referrer" src="' + esc(n.image) + '" alt="">' : '<span class="ph">Patron</span>';
      return '<a class="dos-homecard" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"><span class="dos-homecard__img">' + im + '</span><b>' + esc(n.titre || 'Nouveau patron') + '</b><small>' + esc(n.designer || '') + (n.date ? ' · ' + esc(kxAgo(n.date)) : '') + '</small></a>';
    }).join('');
    var newsBody = KX.newsBusy && !KX.news ? '<p class="dos-muted">Chargement…</p>'
      : nc ? '<div class="dos-home__row">' + nc + '</div>'
      : KX.newsErr ? '<p class="dos-muted">La veille est momentanément indisponible. Réessayez avec « Actualiser » après le prochain déploiement.</p>'
      : S.favAuthors && S.favAuthors.length && newsAll.length ? '<p class="dos-muted">Aucune nouveauté récente pour vos créatrices favorites. Les autres créatrices suivies ont des nouveautés, mais elles sont masquées ici.</p>'
      : '<p class="dos-muted">Aucune nouveauté détectée pour le moment. La veille se met à jour automatiquement chaque jour.</p>';
    return '<div class="dos-home">' +
      '<header class="dos-home__hello"><div><h1 class="dos-h1">Bienvenue dans knittingOS</h1><div class="dos-home__stats">' + chip(S.patterns.length, 'patrons') + chip(wip, 'WIP') + chip(toFile, 'à ranger') + '</div></div>' +
      '<div class="dos-row dos-wrap">' +
      (toFile ? '<button type="button" class="dos-btn" data-act="kxGoSort">Ranger mes patrons</button>' : '') + '</div></header>' +
      resumeCardHtml() +
      '<section class="dos-home__sec" aria-labelledby="hmP"><h2 id="hmP">Derniers patrons enregistrés</h2>' + (pc ? '<div class="dos-home__row">' + pc + '</div>' : '<p class="dos-muted">Pas encore de patron : ajoutez-en un avec le bouton +.</p>') + '</section>' +
      '<section class="dos-home__sec" aria-labelledby="hmI"><h2 id="hmI">Dernières épingles</h2>' + (ic ? '<div class="dos-home__row">' + ic + '</div>' : '<p class="dos-muted">Aucune épingle pour l’instant.</p>') + '</section>' +
      '<section class="dos-home__sec" aria-labelledby="hmN"><div class="dos-row dos-between"><h2 id="hmN">Nouveautés de mes créatrices</h2><button type="button" class="dos-btn dos-btn--sm" data-act="kxNews">Actualiser</button></div>' + newsBody + '</section></div>';
  }
  function kxAddOpen() {
    var el = $('#dlg');
    el.innerHTML = dz('<div class="box" role="dialog" aria-modal="true" aria-labelledby="kxAddT"><h2 id="kxAddT">Ajouter un patron</h2><p class="sub">Que souhaitez-vous faire ?</p>' +
      '<div class="dos-col"><button type="button" class="btn primary" data-act="kxAddPdf">' + ico('upload') + ' Importer un PDF</button>' +
      '<button type="button" class="btn" data-act="kxAddWrite">' + blissIco('pencil') + ' Écrire un patron</button>' +
      '<button type="button" class="btn" data-act="kxAddClose">Annuler</button></div></div>');
    el.hidden = false; var f = el.querySelector('button'); if (f) f.focus();
  }
  function kxAddClose() { if (DLG) return; var el = $('#dlg'); el.hidden = true; el.innerHTML = ''; }
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && !DLG && $('#dlg') && !$('#dlg').hidden) kxAddClose(); });
  function kxAct(a, b, v) {
    if (a === 'kxAdd') kxAddOpen();
    else if (a === 'kxAddClose') kxAddClose();
    else if (a === 'kxAddPdf') { kxAddClose(); S.tab = 'add'; render(); window.scrollTo(0, 0); }
    else if (a === 'kxAddWrite') { kxAddClose(); kxWrInit(); S.tab = 'write'; render(); window.scrollTo(0, 0); }
    else if (a === 'kxNews') { KX.news = null; kxLoadNews(true); render(); }
    else if (a === 'kxGoSort' || a === 'kxSortOpen') { S.tab = 'lib'; S.fOpen = ''; KX.sortOn = true; if (!KX.sort || KX.sort.phase === 'end') KX.sort = { day: KX.sort ? KX.sort.day : 0, total: KX.sort ? KX.sort.total : 0, mode: KX.sort ? KX.sort.mode : 'author', phase: 'intro' }; if (KX.sort.phase === 'intro' && unfiledPatterns().length) kxSortStart(); render(); window.scrollTo(0, 0); }
    else if (a === 'kxFilt') { S.filtOpen = !S.filtOpen; render(); }
    else if (a === 'kxPjPop') { S.pjPop = v === 'timer' || v === 'counter' ? v : 'cover'; render(); }
    else if (a === 'kxPjPopClose') { S.pjPop = ''; render(); }
    else if (a === 'kxFixFake') fixFakeAuthors();
    else if (a.indexOf('kxWr') === 0) kxWrAct(a, b, v);
    else if (a.indexOf('kxSort') === 0) kxSortAct(a, b, v);
    else if (a.indexOf('kxPin') === 0) kxPinSortAct(a, b, v);
    else if (a === 'kxArchiveHistoryBack') { KX.historyView = ''; if (v === 'pins') KX.pinSortOn = true; else KX.sortOn = true; render(); }
    else if (a.indexOf('kxWish') === 0) kxWishAct(a, b, v);
    else if (a.indexOf('kxSet') === 0) kxSetAct(a, b, v);
  }
