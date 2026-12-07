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
    else if (a === 'kxSprGo') { var sp = curPj(), sm = parseInt(v, 10); if (sp && sm > 0 && !SPR) { var sn = Date.now(); sprSet({ id: sp.id, dur: sm * 60000, start: sn, end: sn + sm * 60000, rows0: sp.rows || 0 }); render(); } }
    else if (a === 'kxSprStop') sprEnd(true);
    else if (a === 'kxPinPop') { S.pinPop = b.dataset.id; render(); }
    else if (a === 'kxPinPopClose') { S.pinPop = ''; render(); }
    else if (a === 'kxPinBoard') pinBoardTog(b.dataset.id, b.dataset.b);
    else if (a === 'kxHeadEdit') { S.pjHeadEdit = !S.pjHeadEdit; render(); }
    else if (a === 'kxNeedleAdd') { var na = curPj(); if (na) { var nl2 = needleListOf(na).slice(); nl2.push({ size: '', type: '' }); needleSet(na, nl2); render(); } }
    else if (a === 'kxNeedleDel') { var nd = curPj(); if (nd) { var nl3 = needleListOf(nd).slice(); nl3.splice(parseInt(v, 10), 1); needleSet(nd, nl3); render(); } }
    else if (a === 'kxFixFake') fixFakeAuthors();
    else if (a.indexOf('kxWr') === 0) kxWrAct(a, b, v);
    else if (a.indexOf('kxSort') === 0) kxSortAct(a, b, v);
    else if (a.indexOf('kxPin') === 0) kxPinSortAct(a, b, v);
    else if (a === 'kxArchiveHistoryBack') { KX.historyView = ''; if (v === 'pins') KX.pinSortOn = true; else KX.sortOn = true; render(); }
    else if (a.indexOf('kxWish') === 0) kxWishAct(a, b, v);
    else if (a.indexOf('kxSet') === 0) kxSetAct(a, b, v);
  }

  /* Patch 108 : Sprint tricot (WIP). Durée choisie → compte à rebours ; rangs = différence du compteur, sinon fenêtre « combien de rangs ? ». Historique dans pr.sprints (champ optionnel). */
  var SPR = (function() { try { return JSON.parse(localStorage.getItem('knitos.sprint') || 'null'); } catch (e) { return null; } })();
  function sprSet(v) { SPR = v; try { if (v) localStorage.setItem('knitos.sprint', JSON.stringify(v)); else localStorage.removeItem('knitos.sprint'); } catch (e) {} }
  function sprFmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function sprNum(x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); }
  function sprPhrase(e) { var mn = e.ms / 60000, r = e.rows / mn; return e.rows + ' rang' + (e.rows > 1 ? 's' : '') + ' en ' + sprNum(mn) + ' min · ' + sprNum(r) + ' rang/min · ' + sprNum(r * 60) + ' rangs/h'; }
  function sprHtml(pr) {
    var h = '<section class="dos-panel dos-pj-sprint" aria-label="Sprint tricot">';
    if (SPR && SPR.id === pr.id) {
      return h + '<div class="dos-tool"><small class="dos-muted">Sprint en cours</small><span class="dos-tool__val" data-sprleft>' + sprFmt(SPR.end - Date.now()) + '</span><small class="dos-muted" data-sprrows>' + Math.max(0, (pr.rows || 0) - SPR.rows0) + ' rang(s) comptés</small><button type="button" class="dos-btn dos-btn--sm" data-act="kxSprStop">Arrêter</button></div></section>';
    }
    var l = pr.sprints || [], best = 0; l.forEach(function(e) { best = Math.max(best, e.rows / (e.ms / 60000)); });
    h += '<div class="dos-tool"><small class="dos-muted">Sprint tricot</small><div class="dos-row dos-wrap">' + [5, 10, 20, 30].map(function(m) { return '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSprGo" data-v="' + m + '">' + m + ' min</button>'; }).join('') + '</div>' +
      (l.length ? '<small class="dos-muted">Record : ' + sprNum(best) + ' rang/min (' + sprNum(best * 60) + '/h)</small><details class="dos-sprhist"><summary>Historique (' + l.length + ')</summary><ul>' + l.slice(0, 15).map(function(e) { var d = new Date(e.ts); return '<li>' + (d.getDate()) + '/' + (d.getMonth() + 1) + ' · ' + esc(sprPhrase(e)) + '</li>'; }).join('') + '</ul></details>' : '') + '</div></section>';
    return h;
  }
  function sprSave(pr, n, ms) {
    if (!(n > 0) || ms < 1000) return;
    (pr.sprints = pr.sprints || []).unshift({ ts: Date.now(), ms: ms, rows: n }); if (pr.sprints.length > 50) pr.sprints.length = 50;
    pr.workAt = Date.now(); saveProjects(); toast(sprPhrase(pr.sprints[0])); render();
  }
  function sprEnd(early) {
    var s = SPR; if (!s) return; sprSet(null);
    var pr = S.projects.find(function(x) { return x.id === s.id; }); if (!pr) return;
    var ms = early ? Date.now() - s.start : s.dur, d = (pr.rows || 0) - s.rows0;
    render();
    if (ms < 30000) return;
    if (d > 0) { sprSave(pr, d, ms); return; }
    dlgOpen({ title: early ? 'Sprint arrêté' : 'Sprint terminé ⏱', text: 'Combien de rangs as-tu tricotés ? (ils seront ajoutés au compteur)', input: true, value: '', ok: 'Ranger', placeholder: 'ex. 12', check: function(v) { return /^\d{1,4}$/.test(v) && parseInt(v, 10) > 0 ? '' : 'Entre un nombre de rangs (1 ou plus).'; } }).then(function(v) {
      if (v == null) return;
      var n = parseInt(v, 10); rowsApply(pr, n); sprSave(pr, n, ms);
    });
  }
  setInterval(function() {
    if (!SPR) return;
    var left = SPR.end - Date.now();
    if (left <= 0) { sprEnd(false); return; }
    var a = document.querySelector('[data-sprleft]'); if (a) a.textContent = sprFmt(left);
    var pr = S.projects.find(function(x) { return x.id === SPR.id; }), b = document.querySelector('[data-sprrows]');
    if (pr && b) b.textContent = Math.max(0, (pr.rows || 0) - SPR.rows0) + ' rang(s) comptés';
  }, 1000);

  /* Patch 114 : fenêtre « Classer l'épingle » (choisir directement le ou les tableaux) */
  function pinPopSync() {
    var el = $('#dlg'); if (!el) return;
    var it = S.pinPop && S.tab === 'idea' ? S.ideas.find(function(x) { return x.id === S.pinPop; }) : null;
    if (!it) { S.pinPop = ''; if (el.dataset.pin) { delete el.dataset.pin; el.hidden = true; el.innerHTML = ''; } return; }
    if (DLG) return;
    var ids = pinBoardIds(it);
    el.dataset.pin = '1';
    el.innerHTML = dz('<div class="box dos-pinpop" role="dialog" aria-modal="true" aria-label="Classer l\'épingle"><h2>Classer dans…</h2>' + (it.title ? '<p class="sub">' + esc(it.title) + '</p>' : '') +
      '<div class="dos-pinpop__list">' + S.boards.map(function(b) { var on = ids.indexOf(b.id) >= 0; return '<button type="button" class="dos-btn dos-pinpop__b" data-act="kxPinBoard" data-id="' + esc(it.id) + '" data-b="' + esc(b.id) + '" aria-pressed="' + on + '">' + (on ? '✓ ' : '') + esc(b.name) + '</button>'; }).join('') +
      '<button type="button" class="dos-btn dos-pinpop__b" data-act="kxPinBoard" data-id="' + esc(it.id) + '" data-b="none" aria-pressed="' + !ids.length + '">' + (!ids.length ? '✓ ' : '') + 'Sans tableau</button>' +
      '<button type="button" class="dos-btn dos-pinpop__b" data-act="kxPinBoard" data-id="' + esc(it.id) + '" data-b="__new__">+ Nouveau tableau…</button></div>' +
      '<button type="button" class="btn primary" data-act="kxPinPopClose">Terminé</button></div>');
    el.hidden = false;
  }
  async function pinBoardTog(id, bv) {
    var it = S.ideas.find(function(x) { return x.id === id; }); if (!it) return;
    var l = pinBoardIds(it).slice();
    if (bv === 'none') l = [];
    else if (bv === '__new__') {
      var nm = await askName('Nouveau tableau', '', 'Créer', boardNameCheck());
      if (!nm) { render(); return; }
      var nb = { id: uid(), name: nm }; boardsAppend(nb); l.push(nb.id);
    } else { var i = l.indexOf(bv); if (i < 0) l.push(bv); else l.splice(i, 1); }
    ideasPatch([it], { boards: l }); render();
  }

