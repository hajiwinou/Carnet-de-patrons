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
  function kxLoadSources() {
    if (KX.sources || KX.srcBusy) return; KX.srcBusy = true;
    fetch('tools/veille-sources.json', { cache: 'no-cache' }).then(function(r) { if (!r.ok) throw new Error('absent'); return r.json(); })
      .then(function(l) { KX.sources = Array.isArray(l) ? l : []; }).catch(function() { KX.sources = null; })
      .then(function() { KX.srcBusy = false; if (KX.sources && S.tab === 'home') render(); });
  }
  function kxLoadNews(force) {
    kxLoadSources();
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
  /* ============ Patch 116 : accueil vivant (pastilles cliquables, Reprendre, Surprends-moi, compagnon) ============ */
  var HM = { until: 0, msg: '', t: 0, surprise: null };
  var HM_NAMES = { ophanim: 'Ophanim', bunny: 'Lemon', cat: 'Fibonacci', turtle: 'Leto', yarn: 'Lovelace', octo: 'Chopard', narwhal: 'Socrate', snail: 'Platon', frog: 'Artemis', sheep: 'Diana', button: 'Avicenne', llama: 'Firnas', starfish: 'Hypatie', giraffe: 'Tesla', dalmatian: 'Newton', koala: 'Galilée', crab: 'Curie', kiwi: 'Kiwi' };
  function hmPal() {
    var own = load('carnet.companion', ''); if (HM_NAMES[own]) return own;
    try { var pf = JSON.parse(localStorage.getItem('wipProfileStudioV3') || '{}'); if (pf && HM_NAMES[pf.pal]) return pf.pal; } catch (e) { /* profil absent : compagnon par défaut */ }
    return 'bunny';
  }
  function hmSpr() { return typeof SPR !== 'undefined' ? SPR : null; }
  function hmState() {
    if (Date.now() < HM.until) return 'happy';
    if (hmSpr()) return 'action';
    var h = new Date().getHours();
    return h >= 23 || h < 6 ? 'sleep' : 'idle';
  }
  function hmLine() {
    if (Date.now() < HM.until && HM.msg) return HM.msg;
    var s = hmState();
    return s === 'sleep' ? 'Zzz…' : s === 'action' ? 'Sprint en cours, courage !' : S.projects.some(function(p) { return pjStageOf(p) === 'wip'; }) ? 'Coucou ! On reprend un WIP ?' : 'Coucou !';
  }
  function hmPalHtml() {
    var id = hmPal();
    return '<div class="dos-hmpal"><button type="button" class="dos-hmpal__btn" data-act="kxHmPal" aria-label="Caresser ' + esc(HM_NAMES[id]) + '"><img class="dos-hmpal__img" data-hmpal src="' + sprFrameSrc(id, hmState()) + '" alt=""></button>' +
      '<div class="dos-col"><span class="dos-hmpal__bub" data-hmbub aria-live="polite">' + esc(hmLine()) + '</span><button type="button" class="dos-btn dos-btn--sm" data-act="kxHmPalOpen">Changer</button></div></div>';
  }
  function hmPaint(hop) {
    var im = document.querySelector('[data-hmpal]'); if (!im) return;
    im.src = sprFrameSrc(hmPal(), hmState());
    im.classList.toggle('is-happy', !!hop);
    var bu = document.querySelector('[data-hmbub]'); if (bu) bu.textContent = hmLine();
  }
  function hmCheer(msg) {
    HM.until = Date.now() + 2200; HM.msg = msg; hmPaint(true);
    clearTimeout(HM.t); HM.t = setTimeout(function() { HM.msg = ''; HM.until = 0; hmPaint(false); }, 2300);
  }
  function hmImg(id, alt) {
    if (!id) return '<span class="ph">' + esc((alt || 'Projet').slice(0, 24)) + '</span>';
    var u = getBlobUrl(id);
    return u ? '<img loading="lazy" src="' + esc(u) + '" alt="">' : '<img loading="lazy" data-blob-id="' + esc(id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="">';
  }
  function hmResumeHtml() {
    var w = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; });
    if (!w.length) return '';
    w.sort(function(x, y) { return (lastActivity(y) || 0) - (lastActivity(x) || 0); });
    var cards = w.map(function(pr) {
      var id = esc(pr.id), sp = hmSpr(), run = sp && sp.id === pr.id;
      return '<article class="dos-panel dos-hmwip"><button type="button" class="dos-hmwip__img" data-act="openPj" data-id="' + id + '" aria-label="Ouvrir ' + esc(pr.name || 'le projet') + '">' + hmImg(pjCoverId(pr), pr.name) + '</button>' +
        '<b>' + esc(pr.name || 'Projet') + '</b><span class="dos-muted"><span data-hmrow="' + id + '">' + (pr.rows || 0) + '</span> rang' + ((pr.rows || 0) > 1 ? 's' : '') + (pr.rowsTotal > 0 ? ' sur ' + esc(pr.rowsTotal) : '') + '</span>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="kxHmRow" data-id="' + id + '">+1 rang</button>' +
        (run ? '<span class="dos-tool__val" data-sprleft>' + sprFmt(sp.end - Date.now()) + '</span><button type="button" class="dos-btn dos-btn--sm" data-act="kxSprStop">Arrêter</button>'
          : '<button type="button" class="dos-btn dos-btn--sm" data-act="kxHmSpr" data-id="' + id + '" data-v="10">Sprint 10 min</button>') + '</div></article>';
    }).join('');
    return '<section class="dos-home__sec" aria-labelledby="hmR"><h2 id="hmR">Reprendre</h2><div class="dos-home__row dos-hmrow">' + cards + '</div></section>';
  }
  function hmSurpriseHtml() {
    var s = HM.surprise; if (!s) return '';
    var more = '<button type="button" class="dos-btn dos-btn--sm" data-act="kxHmRand">Une autre</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxHmRandClose">Fermer</button>';
    if (s.k === 'p') {
      var p = S.patterns.find(function(x) { return x.id === s.id; }); if (!p) { HM.surprise = null; return ''; }
      var meta = [p.f && p.f.designer ? normAuthor(p.f.designer) : '', p.f && p.f.garment || ''].filter(Boolean).join(' · ');
      return '<div class="dos-panel dos-hmsur"><span class="dos-hmsur__img">' + coverImgHtml(p, p.title) + '</span><div class="dos-hmsur__txt"><small class="dos-muted">SURPRISE · PATRON</small><b>' + esc(p.title) + '</b><span class="dos-muted">' + esc(meta) + '</span></div><div class="dos-col"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="open" data-id="' + esc(p.id) + '">Ouvrir</button>' + more + '</div></div>';
    }
    var it = (S.ideas || []).find(function(x) { return x.id === s.id; }); if (!it) { HM.surprise = null; return ''; }
    return '<div class="dos-panel dos-hmsur"><span class="dos-hmsur__img">' + kxPinImg(it) + '</span><div class="dos-hmsur__txt"><small class="dos-muted">SURPRISE · ÉPINGLE</small><b>' + esc(it.title || 'Sans titre') + '</b><span class="dos-muted">' + esc(it.tag || 'Inspiration') + '</span></div><div class="dos-col"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="tab" data-v="idea">Voir dans Idées</button>' + more + '</div></div>';
  }
  function hmPalOpen() {
    var el = $('#dlg'), cur = hmPal();
    el.innerHTML = dz('<div class="box" role="dialog" aria-modal="true" aria-labelledby="hmPT"><h2 id="hmPT">Mon compagnon</h2><p class="sub">Qui t’accompagne sur l’accueil ?</p><div class="dos-hmpick">' +
      Object.keys(HM_NAMES).map(function(id) { return '<button type="button" class="dos-hmpick__b" data-act="kxHmPick" data-v="' + id + '" aria-pressed="' + (id === cur) + '"><img src="assets/companion/' + id + '-idle.png" alt=""><small>' + esc(HM_NAMES[id]) + '</small></button>'; }).join('') +
      '</div><button type="button" class="btn" data-act="kxAddClose">Fermer</button></div>');
    el.hidden = false; var f = el.querySelector('button'); if (f) f.focus();
  }
  function kxHmAct(a, b, v) {
    if (a === 'kxHmGo') {
      if (v === 'sort' && unfiledPatterns().length) { kxAct('kxGoSort', b, v); return; }
      S.tab = v === 'pj' ? 'pj' : 'lib'; S.fOpen = ''; render(); window.scrollTo(0, 0);
    } else if (a === 'kxHmRow') {
      var pr = S.projects.find(function(x) { return x.id === b.dataset.id; }); if (!pr) return;
      rowsApply(pr, 1); saveSoonPj();
      document.querySelectorAll('[data-hmrow]').forEach(function(el) { if (el.dataset.hmrow === pr.id) el.textContent = pr.rows || 0; });
      hmCheer(['Un rang de plus !', 'Bravo !', 'Ça avance !', 'Maille après maille…'][(pr.rows || 0) % 4]);
    } else if (a === 'kxHmSpr') {
      var ps = S.projects.find(function(x) { return x.id === b.dataset.id; }), sm = parseInt(v, 10);
      if (SPR) { toast('Un sprint est déjà en cours.'); return; }
      if (ps && sm > 0) { var sn = Date.now(); sprSet({ id: ps.id, dur: sm * 60000, start: sn, end: sn + sm * 60000, rows0: ps.rows || 0 }); render(); }
    } else if (a === 'kxHmPal') {
      var n = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; }).length;
      hmCheer(SPR ? 'Tu gères !' : ['Coucou ! 💛', 'Un petit rang ?', 'Pause thé ?', n ? 'Tu as ' + n + ' WIP en cours.' : 'On commence un projet ?'][Math.floor(Math.random() * 4)]);
    } else if (a === 'kxHmPalOpen') hmPalOpen();
    else if (a === 'kxHmPick') { keep('carnet.companion', v); kxAddClose(); render(); }
    else if (a === 'kxHmRand') {
      var pool = S.patterns.map(function(p) { return { k: 'p', id: p.id }; }).concat((S.ideas || []).filter(function(i) { return i.mediaId && i.mediaType !== 'video'; }).map(function(i) { return { k: 'i', id: i.id }; }));
      if (pool.length > 1 && HM.surprise) pool = pool.filter(function(x) { return x.id !== HM.surprise.id; });
      if (!pool.length) { toast('Ajoute un patron ou une épingle pour être surpris·e.'); return; }
      HM.surprise = pool[Math.floor(Math.random() * pool.length)]; render();
    } else if (a === 'kxHmRandClose') { HM.surprise = null; render(); }
    else if (a === 'kxHmCare') palCare(v);
    else if (a === 'kxHmSwitch') palSwitch(v);
    else if (a === 'kxHmSay') palSend(v);
  }
  /* ============ Patch 117 : Nouveautés interactives + compagnon dans le Sprint ============ */
  function kxNewsSeenList() { var s = load('carnet.newsSeen', []); return Array.isArray(s) ? s : []; }
  function kxNewsMark(links) {
    var s = kxNewsSeenList(); links.forEach(function(u) { if (s.indexOf(u) < 0) s.push(u); });
    keep('carnet.newsSeen', s.slice(-300));
  }
  function hmEmpty(inner) { return '<div class="dos-panel dos-panel--dashed dos-hmempty"><img class="dos-hmempty__img" src="assets/companion/' + hmPal() + '-sleep.png" alt=""><div class="dos-col">' + inner + '</div></div>'; }
  function kxNameMatch(k, f) { return !!k && !!f && (k === f || (k.length >= 4 && f.length >= 4 && (k.indexOf(f) >= 0 || f.indexOf(k) >= 0))); }
  function kxNewsFav(n) {
    var names = [n.designer || ''].concat(n.alias || []).map(function(x) { return gkey(normAuthor(x)); }).filter(Boolean);
    return (S.favAuthors || []).some(function(f) { return names.some(function(k) { return kxNameMatch(k, f); }); });
  }
  /* Une boutique publie souvent un produit par langue (« Isa Vest - Dansk », « Isa Vest - English »). On ne garde que l'anglais
     et on retire le nom de la langue du titre quand il le termine, pour que la carte n'affiche plus la langue. */
  var KX_LANG = '(?:english|anglais|norsk|norwegian|norv[ée]gien|dansk|danish|danois|svenska|swedish|su[ée]dois|suomi|finnish|deutsch|german|allemand|fran[çc]ais|french|espa[ñn]ol|spanish|espagnol|italiano|italian|italien|nederlands|dutch|n[ée]erlandais|portugu[êe]s|portuguese|polski|polish|[ií]slenska|icelandic|eesti|estonian|[čc]e[šs]tina|czech|magyar|hungarian|t[üu]rk[çc]e|turkish)';
  var KX_LANGS = KX_LANG + '(?:(?:\\s*(?:[,/&+·|]|\\band\\b|\\bet\\b|\\bog\\b|\\bund\\b)\\s*|\\s+)' + KX_LANG + ')*';
  var KX_LANG_TAIL = new RegExp('(?:\\s*[(\\[\\-–—|/:·,]\\s*|\\s+)(' + KX_LANGS + ')(?:\\s+(?:version|edition|pattern))?\\s*[)\\]]?\\s*$', 'i');
  var KX_LANG_ONE = new RegExp(KX_LANG, 'gi');
  function kxNewsLang(n) {
    var t = String(n.titre || ''), m = KX_LANG_TAIL.exec(t);
    if (!m) return { skip: false, titre: t };
    var w = (m[1].match(KX_LANG_ONE) || []).map(function(x) { return x.toLowerCase(); });
    return { skip: w.indexOf('english') < 0 && w.indexOf('anglais') < 0, titre: t.slice(0, m.index).replace(/[\s(\[\-–—|/:·,]+$/, '') || t };
  }
  function kxNewsEnglish(list) {
    var seen = {};
    return list.map(function(n) { var l = kxNewsLang(n); return l.skip ? null : Object.assign({}, n, { titre: l.titre }); }).filter(function(n) {
      if (!n) return false;
      if (!n.titre) return true;
      var k = gkey(normAuthor(n.designer || '')) + '|' + gkey(n.titre); if (seen[k]) return false; seen[k] = 1; return true;
    });
  }
  function kxNewsUncovered() {
    if (!KX.sources || !S.favAuthors || !S.favAuthors.length) return [];
    var cov = []; KX.sources.forEach(function(x) { [x.nom].concat(x.alias || []).forEach(function(y) { var k = gkey(normAuthor(y)); if (k) cov.push(k); }); });
    return S.favAuthors.filter(function(f) { return !cov.some(function(k) { return kxNameMatch(k, f); }); }).map(function(f) {
      var p = S.patterns.find(function(x) { return x.f && x.f.designer && gkey(normAuthor(x.f.designer)) === f; }); return p ? normAuthor(p.f.designer) : f;
    });
  }
  function hmNewsHtml() {
    var all = kxNewsEnglish((KX.news || []).filter(function(n) { return /^https?:\/\//i.test(n.lien || ''); }));
    var favOn = !!(S.favAuthors && S.favAuthors.length);
    var fav = favOn ? all.filter(kxNewsFav) : all;
    var hidden = all.length - fav.length, list = KX.newsAllCre ? all : fav, seen = kxNewsSeenList();
    var names = []; list.forEach(function(n) { var d = n.designer || 'Autres'; if (names.indexOf(d) < 0) names.push(d); });
    if (KX.newsCre && names.indexOf(KX.newsCre) < 0) KX.newsCre = '';
    var shown = (KX.newsCre ? list.filter(function(n) { return (n.designer || 'Autres') === KX.newsCre; }) : list).slice(0, 24);
    var fresh = function(n) { var t = Date.parse(n.date || ''); return seen.indexOf(n.lien) < 0 && (!isFinite(t) || Date.now() - t < 14 * 864e5); };
    var nNew = list.filter(fresh).length, wp = (S.wish && S.wish.patterns) || [];
    var head = '<div class="dos-row dos-between dos-wrap"><h2 id="hmN">Nouveautés de mes créatrices' + (nNew ? ' <span class="dos-badge" aria-label="' + nNew + ' à découvrir">' + nNew + '</span>' : '') + '</h2><div class="dos-row dos-wrap">' +
      (nNew ? '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsSeen">Tout marquer vu</button>' : '') + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNews">Actualiser</button></div></div>';
    var body;
    if (KX.newsBusy && !KX.news) body = '<p class="dos-muted">Chargement…</p>';
    else if (KX.newsErr) body = hmEmpty('<p class="dos-muted">La veille est momentanément indisponible. Réessaie avec « Actualiser » après le prochain déploiement.</p>');
    else if (!shown.length) body = hmEmpty(hidden && !KX.newsAllCre
      ? '<p class="dos-muted">Rien de neuf chez tes créatrices favorites.</p><button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsAllCre">Voir les ' + hidden + ' nouveauté' + (hidden > 1 ? 's' : '') + ' des autres créatrices</button>'
      : '<p class="dos-muted">Rien de neuf pour le moment. La veille se met à jour chaque jour.</p>');
    else {
      var chips = names.length > 1 ? '<div class="dos-seg dos-seg--wrap" role="group" aria-label="Filtrer par créatrice"><button type="button" data-act="kxNewsCre" data-v="" aria-pressed="' + !KX.newsCre + '">Toutes</button>' +
        names.map(function(d) { return '<button type="button" data-act="kxNewsCre" data-v="' + esc(d) + '" aria-pressed="' + (KX.newsCre === d) + '">' + esc(d) + '</button>'; }).join('') + '</div>' : '';
      var more = favOn && hidden ? '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsAllCre" aria-pressed="' + !!KX.newsAllCre + '">' + (KX.newsAllCre ? 'Seulement mes favorites' : 'Voir aussi les autres créatrices (' + hidden + ')') + '</button>' : '';
      var cards = shown.map(function(n) {
        var u = n.lien, im = /^https?:\/\//i.test(n.image || '') ? '<img loading="lazy" referrerpolicy="no-referrer" src="' + esc(n.image) + '" alt="">' : '<span class="ph">Patron</span>';
        var inW = wp.some(function(w) { return w.url === u; });
        return '<article class="dos-newscard"><a class="dos-homecard" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" data-act="kxNewsOpen" data-v="' + esc(u) + '"><span class="dos-homecard__img">' + im + (fresh(n) ? '<span class="dos-newscard__new">Nouveau</span>' : '') + '</span><b>' + esc(n.titre || 'Nouveau patron') + '</b><small>' + esc(n.designer || '') + (n.date ? ' · ' + esc(kxAgo(n.date)) : '') + '</small></a>' +
          '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsWish" data-v="' + esc(u) + '" aria-pressed="' + inW + '">' + (inW ? '♥ Dans ma wishlist' : '♡ Wishlist') + '</button></article>';
      }).join('');
      body = chips + more + '<div class="dos-home__row">' + cards + '</div>';
    }
    var unc = kxNewsUncovered();
    return '<section class="dos-home__sec dos-col" aria-labelledby="hmN">' + head + body + (unc.length ? '<p class="dos-muted">Pas encore dans la veille : ' + unc.map(esc).join(', ') + '.</p>' : '') + '</section>';
  }
  function kxNewsAct(a, b, v) {
    if (a === 'kxNewsCre') { KX.newsCre = v || ''; render(); }
    else if (a === 'kxNewsAllCre') { KX.newsAllCre = !KX.newsAllCre; render(); }
    else if (a === 'kxNewsSeen') { kxNewsMark((KX.news || []).map(function(n) { return n.lien; }).filter(Boolean)); render(); }
    else if (a === 'kxNewsOpen') { kxNewsMark([v]); var bd = b.querySelector('.dos-newscard__new'); if (bd) bd.remove(); }
    else if (a === 'kxNewsWish') {
      var n = (KX.news || []).find(function(x) { return x.lien === v; }); if (!n || !S.wish) return;
      var i = S.wish.patterns.findIndex(function(w) { return w.url === v; });
      if (i >= 0) { S.wish.patterns.splice(i, 1); toast('Retiré de la wishlist.'); }
      else { S.wish.patterns.push({ id: 'wp' + uid(), title: kxNewsLang(n).titre || 'Patron', designer: n.designer || '', url: v, note: '' }); toast('Ajouté à la wishlist ♥'); }
      wishSave(); render();
    }
  }
  function viewHome() {
    kxLoadNews();
    var pats = S.patterns.slice().sort(function(a, b) { return (b.created || 0) - (a.created || 0); }).slice(0, 8);
    var pins = (S.ideas || []).slice(0, 8);
    var toFile = S.patterns.filter(function(p) { return !p.folder; }).length;
    var wip = S.projects.filter(function(x) { return pjStageOf(x) === 'wip'; }).length;
    var chip = function(n, l, v) { return '<button type="button" class="dos-chip dos-chip--btn" data-act="kxHmGo" data-v="' + v + '"><b>' + n + '</b> ' + l + '</button>'; };
    var pc = pats.map(function(p) {
      var meta = [p.f.designer ? normAuthor(p.f.designer) : '', p.f.garment || ''].filter(Boolean).join(' · ');
      return '<button type="button" class="dos-homecard" data-act="open" data-id="' + esc(p.id) + '"><span class="dos-homecard__img">' + coverImgHtml(p, p.title) + '</span><b>' + esc(p.title) + '</b><small>' + esc(meta || kxAgo(p.created)) + '</small></button>';
    }).join('');
    var ic = pins.map(function(it) {
      return '<button type="button" class="dos-homecard" data-act="tab" data-v="idea" aria-label="Épingle : ' + esc(it.title || 'sans titre') + '"><span class="dos-homecard__img">' + kxPinImg(it) + '</span><b>' + esc(it.title || 'Sans titre') + '</b><small>' + esc(it.tag || 'Inspiration') + '</small></button>';
    }).join('');
    return '<div class="dos-home">' +
      '<header class="dos-home__hello"><div class="dos-home__id">' + hmPalHtml() + '<div><h1 class="dos-h1">Bienvenue dans knittingOS</h1>' + gameBarHtml() + '<div class="dos-home__stats">' + chip(S.patterns.length, 'patrons', 'lib') + chip(wip, 'WIP', 'pj') + chip(toFile, 'à ranger', 'sort') + '</div></div></div>' +
      '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="kxHmRand">🎲 Surprends-moi</button>' +
      (toFile ? '<button type="button" class="dos-btn" data-act="kxGoSort">Ranger mes patrons</button>' : '') + '</div></header>' +
      hmSurpriseHtml() + palHtml() + hmResumeHtml() +
      '<section class="dos-home__sec" aria-labelledby="hmP"><h2 id="hmP">Derniers patrons enregistrés</h2>' + (pc ? '<div class="dos-home__row">' + pc + '</div>' : '<p class="dos-muted">Pas encore de patron : ajoutez-en un avec le bouton +.</p>') + '</section>' +
      '<section class="dos-home__sec" aria-labelledby="hmI"><h2 id="hmI">Dernières épingles</h2>' + (ic ? '<div class="dos-home__row">' + ic + '</div>' : '<p class="dos-muted">Aucune épingle pour l’instant.</p>') + '</section>' +
      hmNewsHtml() + '</div>';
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
    if (a.indexOf('kxHm') === 0) kxHmAct(a, b, v);
    else if (a.indexOf('kxNews') === 0 && a !== 'kxNews') kxNewsAct(a, b, v);
    else if (a === 'kxAdd') kxAddOpen();
    else if (a === 'kxAddClose') kxAddClose();
    else if (a === 'kxAddPdf') { kxAddClose(); S.tab = 'add'; render(); window.scrollTo(0, 0); }
    else if (a === 'kxAddWrite') { kxAddClose(); kxWrInit(); S.tab = 'write'; render(); window.scrollTo(0, 0); }
    else if (a === 'kxNews') { KX.news = null; kxLoadNews(true); render(); }
    else if (a === 'kxGoSort' || a === 'kxSortOpen') { S.tab = 'lib'; S.fOpen = ''; KX.sortOn = true; if (!KX.sort || KX.sort.phase === 'end') KX.sort = { day: KX.sort ? KX.sort.day : 0, total: KX.sort ? KX.sort.total : 0, mode: KX.sort ? KX.sort.mode : 'author', phase: 'intro' }; if (KX.sort.phase === 'intro' && unfiledPatterns().length) kxSortStart(); render(); window.scrollTo(0, 0); }
    else if (a === 'kxFilt') { S.filtOpen = !S.filtOpen; render(); }
    else if (a === 'kxPjPop') { S.pjPop = v === 'timer' || v === 'counter' ? v : 'cover'; render(); }
    else if (a === 'kxPjPopClose') { S.pjPop = ''; render(); }
    else if (a === 'kxSprGo') { var sp = curPj(), sm = parseInt(v, 10); if (sp && sm > 0 && !SPR) { var sn = Date.now(); sprSet({ id: sp.id, dur: sm * 60000, start: sn, end: sn + sm * 60000, rows0: sp.rows || 0 }); sprWin = 'open'; sprPopSync(); render(); } }
    else if (a === 'kxSprWin') { sprWin = SPR ? 'open' : 'pick'; sprPopSync(); }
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
  var sprSeenRows = null, sprHappyUntil = 0;
  /* Patch 130 : animations des compagnons. Images numérotées assets/companion/<id>-<état>-<n>.png ; SPR_ANIM liste celles qui existent. */
  var SPR_ANIM = { octo: { pret: 2, tricote: 4, encourage: 2, victoire: 2, niveau: 3, fatigue: 2 }, turtle: { pret: 2, tricote: 4, encourage: 2, victoire: 2, niveau: 3, fatigue: 2 } };
  var SPR_FALL = { pret: 'action', encourage: 'action', victoire: 'happy', niveau: 'happy', fatigue: 'sleep', tricote: 'action' };
  function sprAnimKey(st) { return st === 'sleep' ? 'fatigue' : st === 'action' ? 'tricote' : st; }
  function sprHasAnim(id, st) { var m = SPR_ANIM[id]; return !!(m && m[sprAnimKey(st)]); }
  function sprFrameSrc(id, st) {
    var k = sprAnimKey(st);
    if (sprHasAnim(id, st)) { var n = SPR_ANIM[id][k]; return 'assets/companion/' + id + '-' + k + '-' + ((S.a11y && S.a11y.motion) ? 1 : Math.floor(Date.now() / 250) % n + 1) + '.png'; }
    return 'assets/companion/' + id + '-' + (SPR_FALL[st] && !(st === 'tricote') ? SPR_FALL[st] : st === 'tricote' ? 'action' : st) + '.png';
  }
  function sprPopState() {
    if (sprWin === 'done') return 'victoire';
    if (!SPR) return 'idle';
    var el = Date.now() - SPR.start, half = SPR.dur / 2;
    if (Date.now() < sprHappyUntil) return 'happy';
    if (el < 5000) return 'pret';
    if (el >= half && el < half + 6000) return 'encourage';
    return 'action';
  }
  function sprPaint(im, st) {
    if (!im) return; var id = hmPal(), s = sprFrameSrc(id, st);
    if (im.getAttribute('src') !== s) im.setAttribute('src', s);
    im.style.imageRendering = sprHasAnim(id, st) ? 'auto' : '';
  }
  setInterval(function() {
    sprPaint(document.querySelector('[data-hmpal]'), hmState());
    var pp = document.getElementById('sprpop'); if (pp && pp.dataset.mode !== 'pick') sprPaint(pp.querySelector('img'), sprPopState());
    var fx = document.querySelector('.gamefx img'); if (fx) sprPaint(fx, fx.dataset.cst);
    sprPaint(document.querySelector('[data-hmspr]'), Date.now() < sprHappyUntil ? 'happy' : 'action');
  }, 250);
  /* Patch 129 : jeu — XP, niveaux, pelotes 🧶. Gagnés en tricotant (rangs comptés, sprints terminés). */
  var GAME = (function() { var g = null; try { g = JSON.parse(localStorage.getItem('knitos.game') || 'null'); } catch (e) {} return g && typeof g.xp === 'number' ? g : { xp: 0, pel: 0, acc: 0 }; })();
  function gameNeed(l) { return 40 + 10 * l; }
  function gameLvl(xp) { var l = 1, r = xp; while (r >= gameNeed(l)) { r -= gameNeed(l); l++; } return [l, r, gameNeed(l)]; }
  function gameSave() { try { localStorage.setItem('knitos.game', JSON.stringify(GAME)); } catch (e) {} }
  function gameBarHtml() {
    var L = gameLvl(GAME.xp);
    return '<div class="dos-game" role="group" aria-label="Niveau ' + L[0] + ', ' + L[1] + ' sur ' + L[2] + ' XP, ' + GAME.pel + ' pelotes"><b>Niv. ' + L[0] + '</b><progress max="' + L[2] + '" value="' + L[1] + '"></progress><span>🧶 ' + GAME.pel + '</span></div>';
  }
  function gameFx(txt, st) {
    var old = document.querySelector('.gamefx'); if (old) old.remove();
    var el = document.createElement('div'); el.className = 'gamefx' + (S.a11y && S.a11y.motion ? ' gamefx--calm' : ''); el.setAttribute('aria-hidden', 'true');
    if (st && sprHasAnim(hmPal(), st)) { var im = document.createElement('img'); im.alt = ''; im.dataset.cst = st; im.setAttribute('src', sprFrameSrc(hmPal(), st)); im.style.imageRendering = 'auto'; el.appendChild(im); el.style.animationDuration = '2.2s'; }
    var t = document.createElement('div'); t.textContent = txt; el.appendChild(t); document.body.appendChild(el);
    setTimeout(function() { if (el.parentNode) el.remove(); }, st ? 2300 : 1100);
  }
  function gameChime() {
    if (sprMus === 'none') return;
    try { var C = window.AudioContext || window.webkitAudioContext, c = new C(); [523, 659, 784].forEach(function(f, i) { var o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.06, c.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.12 + 0.11); o.connect(g); g.connect(c.destination); o.start(c.currentTime + i * 0.12); o.stop(c.currentTime + i * 0.12 + 0.12); }); setTimeout(function() { c.close(); }, 800); } catch (e) {}
  }
  function gameGain(xp, pel) {
    var before = gameLvl(GAME.xp)[0]; GAME.xp += xp; GAME.pel += pel || 0;
    var now = gameLvl(GAME.xp)[0], up = now > before;
    if (up) GAME.pel += 5 * (now - before);
    gameSave();
    gameFx(up ? 'Niveau ' + now + ' ! 🎉 +' + 5 * (now - before) + ' 🧶' : '+' + xp + ' XP' + (pel ? ' · +' + pel + ' 🧶' : ''), up ? 'niveau' : '');
    if (up) { gameChime(); toast('Niveau ' + now + ' atteint ! +' + 5 * (now - before) + ' pelotes 🧶'); }
    document.querySelectorAll('.dos-game').forEach(function(el) { el.outerHTML = gameBarHtml(); });
  }
  function gameRows(d) { GAME.acc = (GAME.acc || 0) + d; var p = Math.floor(GAME.acc / 10); GAME.acc %= 10; gameGain(d, p); }
  /* Patch 132 : Mon compagnon — console tamagotchi (soins, humeur, village) + dialogue. Personnalités : assets/companion/personnalites.json (repli intégré ci-dessous). */
  var PAL_KEY = 'knitos.pal', PAL_FLOOR = 10, PAL_RATE = { hun: 4, joy: 3, love: 2 }; /* points perdus par heure ; jamais sous PAL_FLOOR : il boude, il ne risque rien */
  var PAL_BASE = {"salutations":["Coucou ! Tu m'as manqué 💛","Te revoilà ! On tricote un peu ?","Hello ! Quoi de neuf côté mailles ?"],"manger":["Miam ! 🍙 Merci !","Délicieux ! J'en reprendrais bien un peu.","Ça fait du bien, merci !"],"jouer":["Youpi, on joue ! 🎾","Encore, encore !","Haha, trop bien !"],"calin":["Oh… des câlins… 💗","Ça fait un bien fou.","Reste encore un peu, s'il te plaît."],"rassasie":["Je n'ai plus faim, merci !","Pas maintenant, je n'ai plus de place… 🍙"],"comble":["Je suis déjà aux anges, merci !","Mon cœur déborde, là. 💗"],"trop_faim":["J'ai trop faim pour jouer… à manger d'abord ?","Mon ventre gargouille, on joue après ?"],"faim":["Mon ventre gargouille… 🍙","Je mangerais bien quelque chose…"],"triste":["Je m'ennuie un peu… un câlin ?","On joue un peu ? J'ai besoin d'attention. 🥺"],"dodo":["Zzz… encore cinq minutes…","Il est tard… on tricote demain ?","Chuut, je rêve de pelotes… 🧶"],"inconnu":["Hmm, raconte-m'en plus !","Je ne comprends pas tout, mais j'aime t'écouter.","Intéressant… et sinon, ça avance, ce tricot ?","Oh ? 💭"],"reponses":[{"mots":["bonjour","coucou","salut","hello","hey"],"dits":["Coucou ! 💛","Salut ! Ça va bien ?"]},{"mots":["ca va","comment vas","la forme"],"dits":["Ça va bien, merci de demander ! Et toi ?","Je suis là, avec toi : ça va ! 💛"]},{"mots":["merci"],"dits":["Avec plaisir !","De rien 💛"]},{"mots":["je t aime","t adore","love"],"dits":["Moi aussi, tu sais… 💗","Je t'aime fort, fort, fort."]},{"mots":["qui es tu","ton nom","t appelles","tu es qui"],"dits":["Moi, c'est {moi}, ton compagnon de tricot !"]},{"mots":["projet","wip"],"dits":["Ton projet « {projet} » avance bien, je crois !","On s'y remet, à « {projet} » ?"]},{"mots":["tricot","maille","rang","laine","pelote","aiguille","crochet"],"dits":["Le tricot, c'est ma passion ! Tu en es où ?","Chaque maille compte. Courage !","Niveau {niveau} déjà ! On est une super équipe."]},{"mots":["bonne nuit","dodo","dormir","fatigue"],"dits":["Fais de beaux rêves 🌙","Repose-toi bien, les mailles attendront."]},{"mots":["triste","nul","decourag","galere","pas envie"],"dits":["Oh… viens, je reste avec toi. Une petite pause thé ? 🍵","Ce n'est pas grave, on défait et on recommence ensemble."]},{"mots":["blague"],"dits":["Que dit une pelote qui a peur ? « Je vais me dérouler ! »"]},{"mots":["village","habites","d ou viens","origine"],"dits":["Mon village, c'est {village}. J'y repense souvent.","{village}, c'est chez moi. Un jour, je t'y emmène."]},{"mots":["raconte","histoire","anecdote","quoi de neuf"],"dits":["Hier, une maille s'est sauvée… je l'ai rattrapée de justesse !","Ce matin j'ai vu un fil faire un nœud tout seul. Magique !"]},{"mots":["manger","faim"],"dits":["Un petit snack ? Le bouton Manger est juste là 😋"]}]};
  var PAL_FX = { id: '', until: 0, st: '' }, PAL_SAY = { id: '', until: 0, text: '' }, PAL_TYPING = '', PAL_DRAFT = '', PAL_PERSO = null, PAL_READY = false, PAL_CACHE = null, PAL_LAST = {};
  var PAL_CHIPS = ['Comment ça va ?', 'Parle-moi de ton village', 'Raconte-moi une histoire', 'On tricote ?'];
  function palReady() {
    PAL_READY = true; try { palWake(hmPal()); } catch (e) {}
    var r = document.querySelector('[data-pal]'); /* les personnalités viennent d'arriver : on redessine la section (couleur, village, titre) sauf si on est en train d'écrire */
    if (r && !(document.activeElement && r.contains(document.activeElement))) { try { r.outerHTML = palHtml(); } catch (e) {} }
    palPaint();
  }
  try {
    fetch('assets/companion/personnalites.json').then(function(r) { return r.ok ? r.json() : null; }).then(function(j) { if (j && typeof j === 'object') PAL_PERSO = j; palReady(); }).catch(palReady);
  } catch (e) { PAL_READY = true; }
  function palAll() {
    if (PAL_CACHE) return PAL_CACHE;
    try { var o = JSON.parse(localStorage.getItem(PAL_KEY) || 'null'); PAL_CACHE = o && typeof o === 'object' ? o : {}; } catch (e) { PAL_CACHE = {}; }
    return PAL_CACHE;
  }
  function palPut(id, p) { var all = palAll(); all[id] = p; try { localStorage.setItem(PAL_KEY, JSON.stringify(all)); } catch (e) { /* stockage plein : le jeu continue en mémoire */ } }
  function palGet(id) {
    var p = palAll()[id], now = Date.now();
    if (!p || typeof p.hun !== 'number') p = { hun: 70, joy: 70, love: 70, t: now, seen: 0, log: [], n: {} };
    var h = Math.min(48, Math.max(0, (now - (p.t || now)) / 3600000));
    if (h > 0) ['hun', 'joy', 'love'].forEach(function(k) { p[k] = Math.max(Math.min(p[k], PAL_FLOOR), p[k] - PAL_RATE[k] * h); });
    p.t = now; if (!Array.isArray(p.log)) p.log = []; if (!p.n) p.n = {};
    return p;
  }
  function palNight() { var h = new Date().getHours(); return h >= 23 || h < 6; }
  function palFxOn(id) { return PAL_FX.id === id && Date.now() < PAL_FX.until; }
  function palMood(p) {
    var m = Math.min(p.hun, p.joy, p.love);
    if (palNight()) return { st: 'sleep', txt: '😴 Dodo' };
    if (m < 25) return { st: 'idle', txt: '🥺 Besoin d’attention' };
    if (m < 50) return { st: 'idle', txt: '😕 Un peu bof' };
    if (m >= 75) return { st: 'happy', txt: '😊 Au top' };
    return { st: 'idle', txt: '🙂 Ça va' };
  }
  function palNorm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function palList(v) { return Array.isArray(v) && v.length ? v : null; }
  function palStr(v) { return typeof v === 'string' ? v : ''; }
  function palPerso(id) {
    var J = PAL_PERSO || {}, me = J[id] || {}, df = J.defaut || {},
      out = { titre: palStr(me.titre), village: palStr(me.village), espece: palStr(me.espece), couleur: /^#[0-9a-f]{6}$/i.test(me.couleur || '') ? me.couleur : '#f8d7e8', propres: palList(me.reponses) ? me.reponses.length : 0 };
    Object.keys(PAL_BASE).forEach(function(k) {
      if (k === 'reponses') out[k] = (palList(me[k]) || []).concat(palList(df[k]) || PAL_BASE[k]);
      else out[k] = palList(me[k]) || palList(df[k]) || PAL_BASE[k];
    });
    return out;
  }
  function palPick(pool, key) {
    var c = pool.length > 1 ? pool.filter(function(x) { return x !== PAL_LAST[key]; }) : pool, r = c[Math.floor(Math.random() * c.length)];
    PAL_LAST[key] = r; return r;
  }
  function palFill(t, id) {
    var w = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; }).sort(function(x, y) { return (lastActivity(y) || 0) - (lastActivity(x) || 0); }), me = (PAL_PERSO || {})[id] || {};
    return String(t).replace(/\{moi\}/g, HM_NAMES[id]).replace(/\{niveau\}/g, gameLvl(GAME.xp)[0]).replace(/\{village\}/g, palStr(me.village) || 'un coin de WIP Island').replace(/\{projet\}/g, w.length && w[0].name ? w[0].name : 'ton prochain projet');
  }
  function palAdd(p, who, text) { p.log.push([who, text]); if (p.log.length > 40) p.log = p.log.slice(-40); }
  function palSay(id, text) { PAL_SAY = { id: id, until: Date.now() + 5000, text: text }; }
  function palWake(id) {
    var p = palGet(id), now = Date.now();
    if (!p.log.length || now - (p.seen || 0) > 3 * 3600000) {
      var P = palPerso(id), line = palFill(palPick(palNight() ? P.dodo : p.hun < 25 ? P.faim : (p.joy < 25 || p.love < 25) ? P.triste : P.salutations, id + 'g'), id);
      palAdd(p, 'pal', line); palSay(id, line);
    }
    p.seen = now; palPut(id, p); return p;
  }
  function palMatch(t, k) { k = palNorm(k); if (!k) return false; return k.length >= 5 ? t.indexOf(k) >= 0 : t.indexOf(' ' + k + ' ') >= 0; }
  function palReply(id, text, p) {
    var P = palPerso(id), t = ' ' + palNorm(text) + ' ', i, j, r;
    if (Math.random() < 0.34) {
      if (p.hun < 25) return palFill(palPick(P.faim, id + 'f'), id);
      if (p.joy < 25 || p.love < 25) return palFill(palPick(P.triste, id + 't'), id);
    }
    if (palNight() && Math.random() < 0.5) return palFill(palPick(P.dodo, id + 'd'), id);
    var best = null, bs = 0;
    for (i = 0; i < P.reponses.length; i++) { /* la règle au mot le plus long gagne ; celles du compagnon ont un petit bonus */
      r = P.reponses[i]; if (!r || !Array.isArray(r.mots) || !palList(r.dits)) continue;
      for (j = 0; j < r.mots.length; j++) if (palMatch(t, r.mots[j])) { var sc = palNorm(r.mots[j]).length + (i < P.propres ? 3 : 0); if (sc > bs) { bs = sc; best = [r, i]; } }
    }
    if (best) return palFill(palPick(best[0].dits, id + 'r' + best[1]), id);
    return palFill(palPick(P.inconnu, id + 'u'), id);
  }
  function palSend(text) {
    text = String(text || '').trim().slice(0, 200); if (!text) return;
    var id = hmPal(), p = palWake(id); palAdd(p, 'me', text); palPut(id, p); PAL_DRAFT = ''; PAL_TYPING = id; palPaint();
    setTimeout(function() {
      var q = palGet(id), line = palReply(id, text, q); palAdd(q, 'pal', line); palPut(id, q); palSay(id, line);
      if (PAL_TYPING === id) PAL_TYPING = ''; palPaint();
    }, S.a11y && S.a11y.motion ? 150 : 700);
  }
  function palSwitch(id) { if (!HM_NAMES[id]) return; var y = window.scrollY; keep('carnet.companion', id); PAL_TYPING = ''; PAL_DRAFT = ''; render(); window.scrollTo(0, y); }
  var PAL_CARE = {
    manger: { key: 'hun', emo: '🍙', st: 'happy', sys: '🍙 Tu donnes à manger.' },
    jouer: { key: 'joy', emo: '🎾', st: 'niveau', sys: '🎾 Vous jouez ensemble.' },
    calin: { key: 'love', emo: '💗', st: 'victoire', sys: '💗 Tu fais un câlin.' }
  };
  function palCare(kind) {
    var c = PAL_CARE[kind]; if (!c) return;
    var id = hmPal(), P = palPerso(id), p = palWake(id), refuse = '', line;
    if (p[c.key] >= 95) refuse = kind === 'manger' ? 'rassasie' : 'comble';
    else if (kind === 'jouer' && p.hun < 15) refuse = 'trop_faim';
    if (refuse) {
      line = palFill(palPick(P[refuse], id + refuse), id); palAdd(p, 'pal', line); palPut(id, p);
      PAL_FX = { id: id, until: Date.now() + 1500, st: 'idle' };
    } else {
      p[c.key] = Math.min(100, p[c.key] + 30);
      if (kind === 'jouer') { p.hun = Math.max(PAL_FLOOR, p.hun - 6); p.love = Math.min(100, p.love + 3); } else p.joy = Math.min(100, p.joy + 3);
      p.n[kind] = (p.n[kind] || 0) + 1;
      line = palFill(palPick(P[kind], id + kind), id); palAdd(p, 'sys', c.sys); palAdd(p, 'pal', line); palPut(id, p);
      PAL_FX = { id: id, until: Date.now() + 2600, st: c.st };
      var fx = document.querySelector('[data-palfx]');
      if (fx) { fx.classList.remove('is-on'); fx.textContent = c.emo; void fx.offsetWidth; fx.classList.add('is-on'); }
    }
    palSay(id, line); palPaint(); hmCheer(line);
  }
  function palLogHtml(p, id) {
    var h = p.log.map(function(m) { return '<p class="dos-pal__m dos-pal__m--' + (m[0] === 'me' ? 'me' : m[0] === 'sys' ? 'sys' : 'pal') + '">' + esc(m[1]) + '</p>'; }).join('');
    if (PAL_TYPING === id || (!p.log.length && !PAL_READY)) h += '<p class="dos-pal__m dos-pal__m--pal dos-pal__m--typing" aria-label="écrit…"><i></i><i></i><i></i></p>';
    return h;
  }
  function palSegHtml(k, label, v) {
    var on = Math.ceil(v / 10), s = '', i;
    for (i = 0; i < 10; i++) s += '<i' + (i < on ? ' class="on"' : '') + '></i>';
    return '<span class="dos-pal__seg' + (v < 25 ? ' is-low' : '') + '" data-palg="' + k + '" role="img" aria-label="' + label + ' : ' + v + ' sur 100">' + s + '</span>';
  }
  function palClock() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function palHtml() {
    var id = hmPal(), nm = HM_NAMES[id], P = palPerso(id), p = PAL_READY ? palWake(id) : palGet(id), m = palMood(p), L = gameLvl(GAME.xp)[0];
    var gs = [['hun', '🍙', 'Repas'], ['joy', '🎾', 'Joie'], ['love', '💗', 'Tendresse']].map(function(g) {
      var v = Math.round(p[g[0]]);
      return '<div class="dos-pal__g"><span class="dos-pal__gl">' + g[1] + ' ' + g[2] + '</span>' + palSegHtml(g[0], g[2], v) + '<b data-palgv="' + g[0] + '">' + v + '</b></div>';
    }).join('');
    var sw = Object.keys(HM_NAMES).map(function(k) {
      return '<button type="button" class="dos-pal__sw' + (k === id ? ' is-cur' : '') + '" data-act="kxHmSwitch" data-v="' + k + '" aria-pressed="' + (k === id) + '" aria-label="' + esc(HM_NAMES[k]) + '" title="' + esc(HM_NAMES[k]) + '"><img src="assets/companion/' + k + '-idle.png" alt=""></button>';
    }).join('');
    var chips = PAL_CHIPS.map(function(c) { return '<button type="button" class="dos-pal__chip" data-act="kxHmSay" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    var sub = [P.espece, P.village].filter(Boolean).join(' · ');
    return '<section class="dos-home__sec dos-pal" data-pal style="--pal-c:' + P.couleur + '" aria-labelledby="palT"><h2 id="palT">Mon compagnon</h2><div class="dos-pal__grid">' +
      '<div class="dos-pal__dev">' +
        '<div class="dos-pal__bar"><span class="dos-pal__nm">♥ ' + esc(nm) + '</span><span class="dos-pal__clk" data-palclk>' + palClock() + '</span><span class="dos-pal__lv" data-pallv>Niv. ' + L + '</span></div>' +
        '<div class="dos-pal__screen' + (palNight() ? ' is-night' : '') + '" data-palscreen>' + (P.village ? '<span class="dos-pal__vil">📍 ' + esc(P.village) + '</span>' : '') +
          '<span class="dos-pal__say" data-palsay hidden></span><img class="dos-pal__img" data-palimg src="' + sprFrameSrc(id, m.st) + '" alt="' + esc(nm) + '"><span class="dos-pal__fx" data-palfx aria-hidden="true"></span></div>' +
        '<p class="dos-pal__mood" data-palmood aria-live="polite">' + m.txt + '</p>' + gs +
        '<div class="dos-pal__btns"><button type="button" class="dos-pal__b dos-pal__b--food" data-act="kxHmCare" data-v="manger"><span aria-hidden="true">🍙</span>Manger</button>' +
          '<button type="button" class="dos-pal__b dos-pal__b--play" data-act="kxHmCare" data-v="jouer"><span aria-hidden="true">🎾</span>Jouer</button>' +
          '<button type="button" class="dos-pal__b dos-pal__b--love" data-act="kxHmCare" data-v="calin"><span aria-hidden="true">💗</span>Câlin</button></div>' +
        '<div class="dos-pal__sws" role="group" aria-label="Changer de compagnon">' + sw + '</div></div>' +
      '<div class="dos-pal__win"><div class="dos-pal__title"><span>💬 Discussion avec ' + esc(nm) + '</span><span class="dos-pal__dots" aria-hidden="true"><i></i><i></i><i></i></span></div>' +
        '<div class="dos-pal__who"><span class="dos-pal__av"><img src="assets/companion/' + id + '-idle.png" alt=""></span><span class="dos-col"><b>' + esc(nm) + '</b><small class="dos-muted">' + esc(P.titre || sub) + '</small></span></div>' +
        '<div class="dos-pal__log" data-pallog role="log" aria-live="polite" tabindex="0">' + palLogHtml(p, id) + '</div>' +
        '<div class="dos-pal__chips">' + chips + '</div>' +
        '<form class="dos-pal__form" data-palform autocomplete="off"><input class="dos-input" type="text" maxlength="200" data-palin placeholder="Dis quelque chose à ' + esc(nm) + '…" aria-label="Message pour ' + esc(nm) + '" value="' + esc(PAL_DRAFT) + '"><button type="submit" class="dos-btn dos-btn--primary">Envoyer</button></form></div>' +
      '</div></section>';
  }
  function palPaint() {
    var root = document.querySelector('[data-pal]'); if (!root) return;
    var id = hmPal(), p = palGet(id), m = palMood(p), st = palFxOn(id) ? PAL_FX.st : m.st, im = root.querySelector('[data-palimg]'), now = Date.now();
    if (im) { var s = sprFrameSrc(id, st); if (im.getAttribute('src') !== s) im.setAttribute('src', s); im.style.imageRendering = sprHasAnim(id, st) ? 'auto' : ''; }
    ['hun', 'joy', 'love'].forEach(function(k) {
      var sg = root.querySelector('[data-palg="' + k + '"]'), v = Math.round(p[k]);
      if (sg && sg.dataset.v !== String(v)) {
        sg.dataset.v = v; var on = Math.ceil(v / 10);
        for (var i = 0; i < sg.children.length; i++) sg.children[i].className = i < on ? 'on' : '';
        sg.classList.toggle('is-low', v < 25); sg.setAttribute('aria-label', sg.getAttribute('aria-label').replace(/\d+ sur/, v + ' sur'));
        var nv = root.querySelector('[data-palgv="' + k + '"]'); if (nv) nv.textContent = v;
      }
    });
    var mo = root.querySelector('[data-palmood]'); if (mo && mo.textContent !== m.txt) mo.textContent = m.txt;
    var ck = root.querySelector('[data-palclk]'), c = palClock(); if (ck && ck.textContent !== c) ck.textContent = c;
    var lv = root.querySelector('[data-pallv]'), L = 'Niv. ' + gameLvl(GAME.xp)[0]; if (lv && lv.textContent !== L) lv.textContent = L;
    var sc = root.querySelector('[data-palscreen]'); if (sc) { sc.classList.toggle('is-night', palNight()); sc.classList.toggle('is-hop', palFxOn(id)); }
    var sy = root.querySelector('[data-palsay]');
    if (sy) { var on2 = PAL_SAY.id === id && now < PAL_SAY.until && !!PAL_SAY.text; if (on2) { if (sy.textContent !== PAL_SAY.text) sy.textContent = PAL_SAY.text; } sy.hidden = !on2; }
    var lg = root.querySelector('[data-pallog]'), sig = id + '|' + p.log.length + '|' + (PAL_TYPING === id) + '|' + PAL_READY;
    if (lg && lg.dataset.sig !== sig) { lg.dataset.sig = sig; lg.innerHTML = palLogHtml(p, id); lg.scrollTop = lg.scrollHeight; }
  }
  setInterval(palPaint, 250);
  document.addEventListener('submit', function(e) {
    var f = e.target && e.target.closest && e.target.closest('[data-palform]'); if (!f) return;
    e.preventDefault(); var inp = f.querySelector('[data-palin]'); if (!inp) return;
    var v = inp.value; inp.value = ''; palSend(v);
  });
  document.addEventListener('input', function(e) { if (e.target && e.target.matches && e.target.matches('[data-palin]')) PAL_DRAFT = e.target.value; });
  var sprAud = null, sprDone = null;
  /* Patch 127 : musique de fin au choix (Réglages) : dreams | chopin | none | custom (fichier importé, gardé dans IndexedDB). */
  var SPR_MUS = { dreams: ['Dreams Beyond Reality', 'assets/sprint-fin.mp3'], chopin: ['Prélude en mi mineur (Chopin)', 'assets/sprint-chopin.mp3'] };
  var sprMus = (function() { try { return localStorage.getItem('knitos.sprMusic') || 'dreams'; } catch (e) { return 'dreams'; } })();
  var sprCustomUrl = '', sprCustomName = (function() { try { return localStorage.getItem('knitos.sprMusicName') || ''; } catch (e) { return ''; } })();
  function sprIdb() { return new Promise(function(res, rej) { var r = indexedDB.open('knitos-sprmus', 1); r.onupgradeneeded = function() { r.result.createObjectStore('f'); }; r.onsuccess = function() { res(r.result); }; r.onerror = function() { rej(r.error); }; }); }
  function sprIdbPut(b) { return sprIdb().then(function(db) { return new Promise(function(res, rej) { var t = db.transaction('f', 'readwrite'); t.objectStore('f').put(b, 'custom'); t.oncomplete = res; t.onerror = function() { rej(t.error); }; }); }); }
  function sprIdbGet() { return sprIdb().then(function(db) { return new Promise(function(res) { var q = db.transaction('f').objectStore('f').get('custom'); q.onsuccess = function() { res(q.result || null); }; q.onerror = function() { res(null); }; }); }); }
  function sprUseBlob(b, name) { if (sprCustomUrl) URL.revokeObjectURL(sprCustomUrl); sprCustomUrl = URL.createObjectURL(b); sprCustomName = name || ''; sprAud = null; try { localStorage.setItem('knitos.sprMusicName', sprCustomName); } catch (e) {} }
  function sprMusSet(v) { sprAudStop(); sprMus = v; sprAud = null; try { localStorage.setItem('knitos.sprMusic', v); } catch (e) {} }
  function sprAudUrl() { return sprMus === 'none' ? '' : sprMus === 'custom' ? sprCustomUrl : (SPR_MUS[sprMus] || SPR_MUS.dreams)[1]; }
  function sprAudMake() { var u = sprAudUrl(); if (!u) { sprAud = null; return null; } if (!sprAud || sprAud._u !== u) { sprAud = new Audio(u); sprAud._u = u; sprAud.preload = 'auto'; } return sprAud; }
  sprIdbGet().then(function(b) { if (b) sprUseBlob(b, sprCustomName); else if (sprMus === 'custom') sprMusSet('dreams'); }).catch(function() {});
  function sprMusicPanel() {
    function chip(v, label) { return '<button type="button" class="dos-btn dos-btn--chip" data-sprmus="' + v + '" aria-pressed="' + (sprMus === v) + '">' + label + '</button>'; }
    return '<section class="dos-panel" aria-labelledby="sprMusT"><div class="dos-panel__body dos-col"><h2 class="dos-h2" id="sprMusT">Musique de fin de sprint</h2>' +
      '<div class="dos-row dos-wrap">' + chip('dreams', SPR_MUS.dreams[0]) + chip('chopin', SPR_MUS.chopin[0]) + chip('custom', 'Ma musique' + (sprCustomName ? ' : ' + esc(sprCustomName) : '')) + chip('none', 'Aucune') + '</div>' +
      '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--chip" data-sprmus="play">▶ Écouter / ⏹ Stop</button>' +
      '<label class="dos-btn dos-btn--chip">Importer un fichier audio…<input type="file" accept="audio/*" data-sprmusfile hidden></label></div></div></section>';
  }
  document.addEventListener('click', function(ev) {
    var b = ev.target.closest && ev.target.closest('[data-sprmus]'); if (!b) return;
    var v = b.dataset.sprmus;
    if (v === 'play') { if (sprAud && !sprAud.paused) { sprAudStop(); return; } var a = sprAudMake(); if (a) { a.muted = false; a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function() {}); } else toast(sprMus === 'none' ? 'Aucune musique choisie.' : 'Importe d\'abord un fichier audio.'); return; }
    if (v === 'custom' && !sprCustomUrl) { toast('Importe d\'abord un fichier audio.'); return; }
    sprMusSet(v); render();
  });
  document.addEventListener('change', function(ev) {
    var t = ev.target; if (!t.matches || !t.matches('[data-sprmusfile]')) return;
    var f = t.files && t.files[0]; if (!f) return;
    if (f.size > 15e6) { toast('Fichier trop gros (15 Mo max).'); return; }
    sprIdbPut(f).then(function() { sprUseBlob(f, f.name); sprMusSet('custom'); render(); toast('Musique importée.'); }).catch(function() { toast('Impossible d\'enregistrer ce fichier.'); });
  });
  function sprAudStop() { try { if (sprAud) { sprAud.pause(); sprAud.currentTime = 0; } } catch (e) {} }
  function sprAudUnlock() { try { var a = sprAudMake(); if (!a) return; a.muted = true; var p = a.play(); if (p && p.then) p.then(function() { a.pause(); a.currentTime = 0; a.muted = false; }).catch(function() { a.muted = false; }); } catch (e) {} }
  function sprAudPlay() { try { var a = sprAudMake(); if (!a) return; a.muted = false; a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function() {}); } catch (e) {} }
  function sprSet(v) { if (v) sprAudUnlock(); SPR = v; sprSeenRows = null; try { if (v) localStorage.setItem('knitos.sprint', JSON.stringify(v)); else localStorage.removeItem('knitos.sprint'); } catch (e) {} }
  function sprFmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function sprNum(x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); }
  function sprPhrase(e) { var mn = e.ms / 60000, r = e.rows / mn; return e.rows + ' rang' + (e.rows > 1 ? 's' : '') + ' en ' + sprNum(mn) + ' min · ' + sprNum(r) + ' rang/min · ' + sprNum(r * 60) + ' rangs/h'; }
  function sprHtml(pr) {
    var run = SPR && SPR.id === pr.id;
    return '<section class="dos-pj-sprint" aria-label="Sprint tricot"><button type="button" class="dos-btn dos-sprbtn" data-act="kxSprWin">⏱ Sprint tricot' + (run ? ' · <span data-sprleft>' + sprFmt(SPR.end - Date.now()) + '</span>' : '') + '</button></section>';
  }
  function sprStart(pr, mn) {
    if (!pr || SPR || !(mn > 0 && mn <= 600)) return false;
    sprDone = null; sprAudStop();
    var now = Date.now(); sprSet({ id: pr.id, dur: mn * 60000, start: now, end: now + mn * 60000, rows0: pr.rows || 0 }); sprWin = 'open'; render(); sprPopSync(); return true;
  }
  /* Choix de la durée, dans la fenêtre flottante */
  function sprPickHtml(pr) {
    var l = pr.sprints || [], best = 0; l.forEach(function(e) { best = Math.max(best, e.rows / (e.ms / 60000)); });
    return '<div class="sprpop__head"><span>Sprint tricot</span><button type="button" data-sp="close" aria-label="Fermer">✕</button></div><img alt="" src="assets/companion/' + hmPal() + '-idle.png">' +
      '<div class="sprpop__btns sprpop__grid">' + [5, 10, 20, 30].map(function(m) { return '<button type="button" data-sp="go" data-m="' + m + '">' + m + ' min</button>'; }).join('') + '</div>' +
      '<div class="sprpop__btns"><input type="number" inputmode="numeric" min="1" max="600" placeholder="min" aria-label="Durée en minutes"><button type="button" data-sp="custom">Lancer</button></div>' +
      (l.length ? '<small>Record : ' + sprNum(best) + ' rang/min</small><details class="dos-sprhist"><summary>Historique (' + l.length + ')</summary><ul>' + l.slice(0, 15).map(function(e) { var d = new Date(e.ts); return '<li>' + d.getDate() + '/' + (d.getMonth() + 1) + ' · ' + esc(sprPhrase(e)) + '</li>'; }).join('') + '</ul></details>' : '');
  }
  function sprSave(pr, n, ms) {
    if (!(n > 0) || ms < 1000) return;
    (pr.sprints = pr.sprints || []).unshift({ ts: Date.now(), ms: ms, rows: n }); if (pr.sprints.length > 50) pr.sprints.length = 50;
    pr.workAt = Date.now(); saveProjects(); toast(sprPhrase(pr.sprints[0])); render();
  }
  function sprEnd(early) {
    var s = SPR; if (!s) return; sprSet(null); sprWin = early ? '' : 'done'; sprDone = early ? null : { id: s.id, rows: 0 }; if (!early) sprAudPlay(); sprPopSync();
    var pr = S.projects.find(function(x) { return x.id === s.id; }); if (!pr) { sprWin = ''; sprDone = null; sprPopSync(); return; }
    var ms = early ? Date.now() - s.start : s.dur, d = (pr.rows || 0) - s.rows0;
    if (sprDone) sprDone.rows = Math.max(0, d); if (!early && ms >= 30000) gameGain(25, 3);
    render(); sprPopSync();
    if (ms < 30000) return;
    if (d > 0) { sprSave(pr, d, ms); return; }
    dlgOpen({ title: early ? 'Sprint arrêté' : 'Sprint terminé ⏱', text: 'Combien de rangs as-tu tricotés ? (ils seront ajoutés au compteur)', input: true, value: '', ok: 'Ranger', placeholder: 'ex. 12', check: function(v) { return /^\d{1,4}$/.test(v) && parseInt(v, 10) > 0 ? '' : 'Entre un nombre de rangs (1 ou plus).'; } }).then(function(v) {
      if (v == null) return;
      var n = parseInt(v, 10); rowsApply(pr, n); if (sprDone) sprDone.rows = n; sprSave(pr, n, ms); sprPopSync();
    });
  }
  /* Patch 121 : fenêtre flottante du Sprint (compagnon + chrono), réductible en bulle pour lire le PDF. */
  var sprWin = SPR ? 'mini' : '', sprXY = null, sprDragged = false;
  function sprPopSync() {
    var el = document.getElementById('sprpop'), pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; });
    if (sprWin === 'pick') { pr = (sprDone && S.projects.find(function(x) { return x.id === sprDone.id; })) || curPj(); if (!pr || SPR) sprWin = SPR ? 'open' : ''; if (SPR) pr = S.projects.find(function(x) { return x.id === SPR.id; }); }
    if (sprWin === 'done') { pr = sprDone && S.projects.find(function(x) { return x.id === sprDone.id; }); if (!pr || SPR) { sprWin = SPR ? 'open' : ''; sprDone = null; } }
    if (!pr || !sprWin) { if (el) el.remove(); if (!sprWin) sprAudStop(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'sprpop'; document.body.appendChild(el);
      el.addEventListener('click', sprPopClick); el.addEventListener('pointerdown', sprPopDrag);
    }
    if (sprWin === 'pick') {
      if (el.dataset.mode !== 'pick' || el.dataset.pj !== pr.id) { el.dataset.mode = 'pick'; el.dataset.pj = pr.id; el.innerHTML = sprPickHtml(pr); sprPopPlace(el); }
      return;
    }
    if (sprWin === 'done') {
      var dh = '<div class="sprpop__head"><span>Sprint terminé 🎉</span><button type="button" data-sp="close" aria-label="Fermer">✕</button></div><img alt="" src="assets/companion/' + hmPal() + '-happy.png"><small>' + (sprDone.rows > 0 ? sprDone.rows + ' rang(s) tricoté(s)' : 'Bravo, bien joué !') + '</small><small>Recommencer un sprint ?</small><div class="sprpop__btns"><button type="button" data-sp="again">Recommencer</button><button type="button" data-sp="close">Non merci</button></div>';
      if (el.dataset.mode !== 'done' || el.dataset.h !== dh) { el.dataset.mode = 'done'; el.dataset.h = dh; el.innerHTML = dh; sprPopPlace(el); }
      return;
    }
    var mini = sprWin === 'mini';
    if (el.dataset.mode !== sprWin) {
      el.dataset.mode = sprWin;
      var img = '<img alt="" draggable="false">', time = '<b data-t></b>';
      el.innerHTML = mini ? '<button type="button" data-sp="open" aria-label="Agrandir la fenêtre du Sprint">' + img + time + '</button>'
        : '<div class="sprpop__head"><span data-name></span><button type="button" data-sp="mini" aria-label="Réduire">—</button></div>' + img + time + '<small data-r></small>' +
          '<div class="sprpop__btns"><button type="button" data-sp="row">+1 rang</button><button type="button" data-sp="stop">Arrêter</button></div>';
    }
    var src = sprFrameSrc(hmPal(), sprPopState()), im = el.querySelector('img');
    if (im.getAttribute('src') !== src) im.setAttribute('src', src);
    el.querySelector('[data-t]').textContent = sprFmt(SPR.end - Date.now());
    if (!mini) { el.querySelector('[data-name]').textContent = pr.name || pr.title || 'Sprint tricot'; el.querySelector('[data-r]').textContent = Math.max(0, (pr.rows || 0) - SPR.rows0) + ' rang(s) pendant ce sprint'; }
    sprPopPlace(el);
  }
  function sprPickPj() { return (sprDone && S.projects.find(function(x) { return x.id === sprDone.id; })) || curPj(); }
  function sprPopPlace(el) {
    if (!sprXY) return;
    el.style.left = Math.max(4, Math.min(sprXY[0], innerWidth - el.offsetWidth - 4)) + 'px';
    el.style.top = Math.max(4, Math.min(sprXY[1], innerHeight - el.offsetHeight - 4)) + 'px';
    el.style.right = el.style.bottom = 'auto';
  }
  function sprPopDrag(ev) {
    var el = ev.currentTarget; sprDragged = false;
    if (!ev.target.closest('.sprpop__head, [data-sp="open"]') || ev.target.closest('[data-sp="mini"]')) return;
    var r = el.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY;
    function move(e) {
      if (!sprDragged && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 8) return;
      sprDragged = true; sprXY = [r.left + e.clientX - x0, r.top + e.clientY - y0]; sprPopPlace(el);
    }
    function up() { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function sprPopClick(ev) {
    ev.stopPropagation();
    var b = ev.target.closest('[data-sp]'); if (!b || sprDragged) { sprDragged = false; return; }
    var a = b.dataset.sp, pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; });
    if (a === 'open' || a === 'mini') sprWin = a;
    else if (a === 'close') { sprWin = ''; sprDone = null; sprAudStop(); }
    else if (a === 'again') { sprAudStop(); sprWin = 'pick'; }
    else if (a === 'go') { sprStart(sprPickPj(), parseInt(b.dataset.m, 10)); return; }
    else if (a === 'custom') { var v = parseInt(b.parentNode.querySelector('input').value, 10); if (!sprStart(sprPickPj(), v)) toast('Entre une durée entre 1 et 600 minutes.'); return; }
    else if (a === 'stop') { sprEnd(true); return; }
    else if (a === 'row' && pr) {
      if (VRC.pr && VRC.pr.id === pr.id) vrcAdd(1);
      else { rowsApply(pr, 1); saveSoonPj(); if (!V.pdf) render(); }
      sprHappyUntil = Date.now() + 2000;
    }
    sprPopSync();
  }
  setTimeout(sprPopSync, 1500);

  setInterval(function() {
    sprPopSync();
    if (!SPR) return;
    var left = SPR.end - Date.now();
    if (left <= 0) { sprEnd(false); return; }
    var a = document.querySelector('[data-sprleft]'); if (a) a.textContent = sprFmt(left);
    var pr = S.projects.find(function(x) { return x.id === SPR.id; }), b = document.querySelector('[data-sprrows]');
    if (pr && b) b.textContent = Math.max(0, (pr.rows || 0) - SPR.rows0) + ' rang(s) comptés';
    var bar = document.querySelector('[data-sprbar]'); if (bar) bar.value = Math.min(SPR.dur, Date.now() - SPR.start);
    if (pr) { var cr = pr.rows || 0; if (sprSeenRows !== null && cr > sprSeenRows) sprHappyUntil = Date.now() + 2000; sprSeenRows = cr; }
    var im = document.querySelector('[data-hmspr]');
    if (im) { var want = sprFrameSrc(hmPal(), Date.now() < sprHappyUntil ? 'happy' : 'action'); if (im.getAttribute('src') !== want) im.setAttribute('src', want); }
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

