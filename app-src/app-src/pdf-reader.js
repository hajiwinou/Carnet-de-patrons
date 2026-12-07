/* Lecteur PDF (vrc*, vr*, v*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  async function pdfLib() {
    if (!window.pdfjsLib) await loadLib(LIB_PDF);
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    return pdfjsLib;
  }
/* @segment 2 */
  function pdfOpen(data) {
    return pdfLib().then(function(L) {
      return L.getDocument({ data: data, cMapUrl: PDFJS_CDN + 'cmaps/', cMapPacked: true, standardFontDataUrl: PDFJS_CDN + 'standard_fonts/', useSystemFonts: true, disableFontFace: true }).promise;
    });
  }
/* @segment 3 */

  /* ============ PDF & Images ============ */
  async function pdfToPages(file) {
    var buf = await file.arrayBuffer();
    var pdf = await pdfOpen(new Uint8Array(buf.slice(0))), pages = [];
    for (var n = 1; n <= pdf.numPages; n++) {
      var page = await pdf.getPage(n), tc = await page.getTextContent(), rows = [];
      tc.items.forEach(function(it) {
        if (!it.str) return;
        var y = Math.round(it.transform[5]), x = it.transform[4], row = rows.find(function(r) { return Math.abs(r.y - y) <= 2; });
        if (!row) { row = { y: y, items: [] }; rows.push(row); }
        row.items.push({ x: x, s: it.str, w: it.width });
      });
      rows.sort(function(a, b) { return b.y - a.y; });
      pages.push(rows.map(function(r) {
        r.items.sort(function(a, b) { return a.x - b.x; });
        var s = '', px = null;
        r.items.forEach(function(it) {
          if (px !== null && it.x - px > 1.5 && !/^\s/.test(it.s) && !/\s$/.test(s)) s += ' ';
          s += it.s;
          px = it.x + it.w;
        });
        return s.replace(/\s+/g, ' ').trim();
      }).filter(Boolean));
    }
    return { pages: pages, pdf: pdf };
  }
/* @segment 4 */

  async function renderPages(pdf, a, b) {
    var imgs = [];
    for (var n = a; n <= b; n++) {
      var page = await pdf.getPage(n), vp = page.getViewport({ scale: 1.5 }), c = document.createElement('canvas');
      c.width = vp.width;
      c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      imgs.push(await new Promise(function(r) { c.toBlob(r, 'image/jpeg', 0.85); }));
    }
    return imgs;
  }
/* @segment 5 */

  async function getPdf(p, docId) {
    var key = docId ? p.id + '@' + docId : p.id;
    var d = pdfs.get(key);
    if (d && d.pdf) return d;
    if (docId ? !docsOf(p).some(function(x) { return x.id === docId; }) : (!p.source || !p.source.pdf)) return null;
    try {
      var b = await loadBlob(docId || p.source.pdf);
      if (!b) return null;
      var buf = await b.arrayBuffer();
      var pdf = await pdfOpen(new Uint8Array(buf));
      d = { pdf: pdf };
      pdfs.set(key, d);
      return d;
    } catch (e) { return null; }
  }
/* @segment 6 */

  /* dreamOS 3.10 : les calculs purs du lecteur PDF (page courante, durées, zoom, position du compteur, surcouches) sont délégués au
     module PDF Reader quand il est engagé ; sinon code d'origine. Les mesures du DOM sont passées en paramètres. */
  function pdfHost() { var h = window.DreamOSPdfReaderHost; return h && h.enabled ? h : null; }
  /* Données du lecteur (Jalon 4.8) : module engagé → écriture et modifications par le module ; sinon code d'origine. */
  function vrKeep(key, value) { var h = pdfHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function vrCmd() { var h = pdfHost(); return h && h.commands ? h.commands : null; }
  function vrToggleMark(i, fy, L) {
    var c = vrCmd(); if (c) return c.toggleMark(V, i, fy, L);
    var o = V.mark;
    if (o && o.i === i && Math.abs(o.y - fy) < 0.012) { V.mark = null; return { removed: true, prev: o }; }
    V.mark = { i: i, y: L ? L.y1 : fy };
    return { removed: false, prev: o };
  }
  function vrToggleSm(i, fy, L) {
    var c = vrCmd(); if (c) return c.toggleSideMarker(V, i, fy, L);
    var sa = V.sm[i] = V.sm[i] || [];
    var sx = L ? Math.max(0.012, L.x0 - 0.03) : 0.02, sy = L ? (L.y0 + L.y1) / 2 : fy;
    var sk = sa.findIndex(function(m) { return Math.abs(m.y - sy) < 0.008; }), placed;
    if (sk >= 0) { sa.splice(sk, 1); placed = false; } else { sa.push({ x: sx, y: sy }); placed = true; }
    if (!sa.length) delete V.sm[i];
    return placed;
  }
  function vrToggleHl(i, fx, fy, L) {
    var c = vrCmd(); if (c) { c.toggleHighlight(V, i, fx, fy, L); return; }
    var a = V.hl[i] = V.hl[i] || [];
    var k = a.findIndex(function(h) { return fy >= h.y0 && fy <= h.y1 && fx >= h.x0 - 0.02 && fx <= h.x1 + 0.02; });
    if (k >= 0) a.splice(k, 1); else a.push(L || { x0: 0.05, x1: 0.95, y0: Math.max(0, fy - 0.01), y1: fy + 0.012 });
  }
  function vrPosValue(k, f) { var c = vrCmd(); if (c) return c.readingPosition(k, f); return { i: k, f: f }; }
  function vrCounterPos(r, vb) { var c = vrCmd(); if (c) return c.counterPosition(r, vb); return { x: (r.left - vb.left) / vb.width, y: (r.top - vb.top) / vb.height }; }
  function vrCounterMin(m) { var c = vrCmd(); if (c) return c.counterMin(m); return m ? 1 : 0; }
  function pageLabel() {
    var box = $('#vscroll'), ref = box.scrollTop + box.clientHeight / 3, n = 1;
    var pdx = pdfHost();
    if (pdx) { var e0 = pdx.engine; $('#vpage').textContent = e0.pageLabelText(e0.pageIndexAt(V.pages.map(function(pg) { return pg.el.offsetTop; }), ref, 0) + 1, V.pages.length); return; }
    V.pages.forEach(function(pg, i) { if (pg.el.offsetTop <= ref) n = i + 1; });
    $('#vpage').textContent = V.pages.length ? n + ' / ' + V.pages.length : '';
  }

  async function renderVisible() {
    if (V.running) { V.again = true; return; }
    V.running = true;
    try {
      do {
        V.again = false;
        var box = $('#vscroll'), top = box.scrollTop, bot = top + box.clientHeight;
        var mid = top + box.clientHeight / 2, order = V.pages.map(function(q, k) { return k; });
        order.sort(function(a, b) { return Math.abs(V.pages[a].el.offsetTop - mid) - Math.abs(V.pages[b].el.offsetTop - mid); });
        for (var oi = 0; oi < order.length && V.pdf; oi++) {
          var i = order[oi];
          var pg = V.pages[i], el = pg.el, y = el.offsetTop, h = el.offsetHeight;
          var near = !(y + h < top - 900 || y > bot + 900), far = (y + h < top - 3000 || y > bot + 3000);
          if (far && pg.done) { vClear(pg); continue; }
          if (!near || pg.done) continue;
          var page = await V.pdf.getPage(i + 1);
          if (!V.pdf) break;
          var v0 = page.getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, V.zoom > 1 ? 1.5 : 2);
          var w0 = el.clientWidth || 320, sc0 = w0 * dpr / v0.width;
          if (v0.width * v0.height * sc0 * sc0 > 12e6) sc0 = Math.sqrt(12e6 / (v0.width * v0.height));
          var c = null, tries = [1, 0.6, 0.35];
          for (var ti = 0; ti < tries.length && !c; ti++) {
            try {
              var vp = page.getViewport({ scale: sc0 * tries[ti] });
              var cc = document.createElement('canvas');
              cc.width = Math.max(1, Math.floor(vp.width));
              cc.height = Math.max(1, Math.floor(vp.height));
              var ctx = cc.getContext('2d');
              await page.render({ canvasContext: ctx, viewport: vp, intent: ti ? 'print' : 'display' }).promise;
              c = cc;
            } catch (re) { c = null; }
          }
          if (!c) {
            pg.done = true;
            if (!el.querySelector('.vrr-err')) {
              var er = document.createElement('div');
              er.className = 'vrr-err';
              er.textContent = 'Cette page n’a pas pu s’afficher dans le lecteur. Touchez « Télécharger » pour l’ouvrir avec une autre application.';
              el.insertBefore(er, el.firstChild);
            }
            continue;
          }
          var oc = el.querySelector('canvas');
          if (oc) el.replaceChild(c, oc); else el.insertBefore(c, el.firstChild);
          el.style.aspectRatio = '';
          pg.done = Math.abs(el.clientWidth - w0) < 3;
          if (!pg.done) V.again = true;
        }
      } while (V.again && V.pdf);
    } catch (e) {}
    V.running = false;
  }

  async function buildViewer() {
    var box = $('#vscroll');
    box.innerHTML = '';
    box.style.setProperty('--z', V.zoom);
    V.pages = [];
    var first = await V.pdf.getPage(1), v = first.getViewport({ scale: 1 }), ar = v.width + ' / ' + v.height;
    for (var n = 1; n <= V.pdf.numPages; n++) {
      var d = document.createElement('div');
      d.className = 'vpage dos-vpage';
      d.innerHTML = '<div class="vov dos-vov"></div>';
      d.style.aspectRatio = ar;
      box.appendChild(d);
      V.pages.push({ el: d, done: false, ar: ar });
    }
    box.scrollTop = 0;
    vOv();
    vRestore(); /* le PDF s'ouvre directement au repère (sinon à la dernière position lue) */
    pageLabel();
    renderVisible();
  }

  async function openViewer(p, pjId, docId) {
    S.busy = 'Ouverture du PDF…';
    render();
    var d = await getPdf(p, docId);
    S.busy = '';
    render();
    if (!d) { toast('PDF introuvable.'); return; }
    V.id = docId ? p.id + '@' + docId : p.id; V.pid = p.id; V.docId = docId || ''; V.pjId=pjId || ''; 
    V.pdf = d.pdf;
    V.zoom = 1;
    V.mark = load('carnet.vmark.' + p.id, null); V.hl = load('carnet.vhl.' + p.id, {}); V.sm = load('carnet.vsm.' + p.id, {}); V.dark = 0; V.tool = ''; V.tc = {};
    var vd = docId ? docsOf(p).find(function(x) { return x.id === docId; }) : null, vt = $('#vtitle');
    vt.textContent = p.title + (vd ? ' · ' + vd.name : docsOf(p).length ? ' · patron principal' : '') + (docsOf(p).length ? ' ▾' : '');
    if (docsOf(p).length) { vt.setAttribute('data-act', 'vdocs'); vt.setAttribute('role', 'button'); vt.setAttribute('tabindex', '0'); } else { vt.removeAttribute('data-act'); vt.removeAttribute('role'); vt.removeAttribute('tabindex'); }
    $('#viewer').hidden = false;
    vTools(); vWake(true);
    toast(navigator.wakeLock ? '☀️ Écran gardé allumé pendant la lecture' : '⚠️ Ce navigateur ne peut pas garder l’écran allumé');
    document.body.style.overflow = 'hidden';
    vrcOpen(p, pjId);
    buildViewer();
  }

  async function downloadCurrentPdf() {
    var p = S.patterns.find(function(x) { return x.id === (V.pid || V.id); });
    if (!p) { toast('PDF introuvable.'); return; }
    var doc = V.docId ? docsOf(p).find(function(x) { return x.id === V.docId; }) : null;
    var blobId = V.docId || (p.source && p.source.pdf);
    if (!blobId) { toast('Fichier PDF indisponible.'); return; }
    try {
      var blob = await loadBlob(blobId);
      if (!blob) throw new Error('missing');
      var url = URL.createObjectURL(new Blob([await blob.arrayBuffer()], { type: 'application/pdf' }));
      var a = document.createElement('a');
      var base = (doc && doc.name) || p.title || 'patron';
      base = String(base).replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'patron';
      a.href = url; a.download = base + '.pdf'; a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
      toast('Téléchargement lancé.');
    } catch (e) { toast('Impossible de télécharger ce PDF.'); }
  }

  function closeViewer() {
    var sheet=document.getElementById('pdfToolSheet');if(sheet)sheet.remove();S.pdfToolReturn=null;SHEET.mode='';
    $('#viewer').classList.remove('tools-open');$('#viewer').style.removeProperty('--vsh');
    clearTimeout(V.pt); vposNow(); vWake(false);
    var hadRows = vrcClose();
    $('#viewer').hidden = true;
    document.body.style.overflow = '';
    V.pdf = null;
    V.pages = [];
    $('#vscroll').innerHTML = '';
    if (hadRows && (S.tab === 'pjd' || S.tab === 'pj')) render();
  }
/* @segment 7 */
  function vrcSubUi() {
    var box = $('#vrcSub'), pr = VRC.pr; if (!box) return;
    if (!pr) { box.hidden = true; box.innerHTML = ''; return; }
    var sb = pr.sub, x = rowStepX();
    box.hidden = false;
    box.innerHTML = sb && sb.target > 0
      ? '<button type="button" class="vrc-sl" data-r="goalMenu" aria-label="Objectif de rangs : options">' + (sb.n || 0) + ' / ' + sb.target + '</button><button type="button" data-r="10" aria-label="Ajouter dix rangs">+10</button><button type="button" data-r="x" aria-label="Ajouter ' + x + ' rangs">+' + x + '</button>'
      : '<button type="button" class="vrc-sl" data-r="goal">＋ objectif de rangs</button>';
    box.innerHTML += '<button type="button" data-r="note" aria-label="Écrire une note dans le journal" title="Note au journal">📝</button>';
    box.querySelectorAll('button').forEach(function(b) { b.classList.add('dos-btn', 'dos-btn--chip'); });
    var xb = $('#vrcXb'); if (xb) xb.textContent = '+' + x + ' rangs';
    var gd = $('#vrcGoalDrop'); if (gd) gd.hidden = !(sb && sb.target > 0);
  }
/* @segment 8 */
  function vrcProject(p, pjId) {
    var l = projectsOf(p.id), pr = pjId && l.find(function(x) { return x.id === pjId; });
    if(pjId) return pr && (pjStageOf(pr)==='wip' || pjStageOf(pr)==='attente') ? pr : null;
    var lw = l.filter(function(x) { return pjStageOf(x) === 'wip'; }).sort(function(a, b) { return (b.act || 0) - (a.act || 0); });
    if (!lw.length) lw = l.filter(function(x) { return pjStageOf(x) === 'attente'; });
    return lw.length===1 ? lw[0] : null;
  }
  function vrcOpen(p, pjId) {
    var el = $('#vrc'), pr = vrcProject(p, pjId);
    VRC.pr = pr; syncCounterButton();
    if (!pr) { el.hidden = true; return; }
    var pos = load('carnet.vrcPos', null), mn = load('carnet.vrcMin', 0);
    el.hidden = false; el.classList.toggle('min', !!mn); syncCounterButton();
    $('#vrcMenu').hidden = true;
    $('#vrcPj').textContent = 'Projet : ' + (pr.name || 'Sans nom');
    $('#vrcV').textContent = pr.rows || 0;
    vrcStat(); vrcSubUi();
    vrcPlace(pos);
  }
/* @segment 9 */
  function vCurPage() {
    var box = $('#vscroll'), ref = box.scrollTop + 90, k = 0;
    var pdx = pdfHost(); if (pdx) return pdx.engine.pageIndexAt(V.pages.map(function(pg) { return pg.el.offsetTop; }), ref, 0) + 1;
    V.pages.forEach(function(pg, i) { if (pg.el.offsetTop <= ref) k = i; });
    return k + 1;
  }
/* @segment 10 */
  function noteCtx(pr) {
    var pdx = pdfHost(); if (pdx) return pdx.engine.noteCtxText(!!V.pages.length, SHEET.page, pr && pr.rows);
    var parts = [];
    if (V.pages.length) parts.push('p. ' + (SHEET.page || 1));
    if (pr && pr.rows) parts.push('rang ' + pr.rows);
    return parts.join(' · ');
  }
  function noteSheetHtml(pr) {
    return '<div class="dos-col"><textarea class="dos-input" id="pdfNoteText" rows="2" aria-label="Note au journal" placeholder="Une idée, une modification, une remarque…">' + esc(S.pdfNote || '') + '</textarea>' +
      '<span class="dos-muted">Ajoutée au journal' + (noteCtx(pr) ? ' · ' + esc(noteCtx(pr)) : '') + '</span>' +
      '<div class="dos-row dos-end"><button type="button" class="dos-btn" data-act="pdfNoteClear">Effacer</button><button type="button" class="dos-btn dos-btn--primary" data-act="pdfNoteSave">Enregistrer</button></div></div>';
    
  }
/* @segment 11 */
  function openPdfSheet(mode) {
    if (!V.pdf) return;
    if (document.getElementById('pdfToolSheet') && SHEET.mode === mode) { returnToPdf(); return; }
    vrcFlush(); var pr = VRC.pr;
    if (mode === 'note' && !pr) { toast('Ouvrez le PDF depuis un projet en cours pour écrire dans son journal.'); return; }
    if (!S.pdfToolReturn) {
      S.pdfToolReturn = { tab: S.tab, sub: S.sub, curProj: S.curProj, toolSub: S.toolSub, scroll: window.scrollY, tnPj: S.tnPj, projectId: pr ? pr.id : '' };
      S.tnPj = pr ? pr.id : '';
      S.toolSub = '';
    }
    SHEET.mode = mode; SHEET.page = vCurPage();
    vposNow();
    var old = document.getElementById('pdfToolSheet'); if (old) old.remove();
    var sheet = document.createElement('div');
    sheet.id = 'pdfToolSheet'; sheet.className = ('dos-pdfsheet');
    sheet.innerHTML = '<section class="' + (('dos-pdfsheet__panel')) + (mode === 'note' ? ' compact' : '') + '" role="dialog" aria-label="' + (mode === 'note' ? 'Note au journal' : 'Outils du PDF') + '"><div class="' + (('dos-pdfsheet__top')) + '"><div class="' + (('dos-sheet__handle')) + '"></div><div class="' + (('dos-pdfsheet__head')) + '" id="pdfToolHead">' + sheetHeadHtml() + '</div></div><div id="pdfToolSheetBody">' + (mode === 'note' ? noteSheetHtml(pr) : viewTools() + toolNoteHtml()) + '</div></section>';
    $('#viewer').appendChild(sheet);
    $('#viewer').classList.add('tools-open');
    var panel = sheet.querySelector('.pdf-tool-panel, .dos-pdfsheet__panel');
    sheetSize(panel, mode === 'note' ? 'compact' : SHEET.snap);
    sheetDrag(panel);
    if (mode === 'note') { var ta = $('#pdfNoteText'); if (ta) setTimeout(function() { ta.focus(); }, 80); }
  }
  function openPdfTools() { openPdfSheet('tools'); }
  function returnToPdf() {
    var ctx = S.pdfToolReturn; if (!ctx) return;
    var sheet = document.getElementById('pdfToolSheet'); if (sheet) sheet.remove();
    var vw = $('#viewer'); vw.classList.remove('tools-open'); vw.style.removeProperty('--vsh');
    SHEET.mode = '';
    S.toolSub = ctx.toolSub || ''; S.tnPj = ctx.tnPj || ''; S.pdfToolReturn = null;
    render();
    document.body.style.overflow = 'hidden'; vWake(true);
    if (VRC.pr) { $('#vrcV').textContent = VRC.pr.rows || 0; vrcStat(); vrcSubUi(); vrcPlace(load('carnet.vrcPos', null)); }
    syncCounterButton();
  }
/* @segment 12 */
  function vrcFmt(ms) {
    var pdx = pdfHost(); if (pdx) return pdx.engine.vrcFmt(ms);
    var s = Math.round(ms / 1000);
    if (s < 60) return s + ' s';
    var m = Math.floor(s / 60);
    if (m < 60) return m + ' min' + (m < 10 && s % 60 ? ' ' + String(s % 60).padStart(2, '0') : '');
    return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
  }
  function vrcStat() {
    var el = $('#vrcSt'), pr = VRC.pr;
    if (!pr) { el.hidden = true; return; }
    var pdx = pdfHost(); if (pdx) { var o2 = pdx.engine.vrcStatText(pr); el.textContent = o2; el.hidden = !o2; return; }
    var t = pr.rts || [], iv = [], i;
    for (i = 1; i < t.length; i++) { var d = t[i] - t[i - 1]; if (d > 0 && d < 900000) iv.push(d); }
    var tot = pr.rowsTotal || 0, rows = pr.rows || 0, out = '';
    if (iv.length) {
      var l = iv.slice(-20), avg = l.reduce(function(a, b) { return a + b; }, 0) / l.length;
      out = '⏱ ' + vrcFmt(avg) + ' / rang';
      if (tot > rows) out += ' · reste ≈ ' + vrcFmt(avg * (tot - rows));
      else if (tot) out += ' · terminé 🎉';
    } else if (tot) out = rows + ' / ' + tot + ' rangs';
    el.textContent = out; el.hidden = !out;
  }
  function vrcPlace(pos) {
    var el = $('#vrc'), box = $('#viewer');
    if (!pos || typeof pos.x !== 'number') { el.classList.remove('custom'); el.style.left = el.style.top = ''; return; }
    var W = box.clientWidth, H = box.clientHeight, w = el.offsetWidth, h = el.offsetHeight;
    var pdx = pdfHost(); if (pdx) { var xy = pdx.engine.placeXY(pos, W, H, w, h); el.classList.add('custom'); el.style.left = xy.x + 'px'; el.style.top = xy.y + 'px'; return; }
    var x = Math.max(4, Math.min(W - w - 4, pos.x * W)), y = Math.max(4, Math.min(H - h - 4, pos.y * H));
    el.classList.add('custom'); el.style.left = x + 'px'; el.style.top = y + 'px';
  }
  function vrcFlush() { if (VRC.t) { clearTimeout(VRC.t); VRC.t = null; saveProjectsQuiet(); } }
  function vrcClose() {
    var had = !!VRC.pr; vrcFlush(); VRC.pr = null; $('#vrc').hidden = true; $('#vrcMenu').hidden = true; return had;
  }
  function vrcAdd(n) {
    var pr = VRC.pr; if (!pr) return;
    if (!rowsApply(pr, n)) return;
    vrcStat(); vrcSubUi();
    var v = $('#vrcV'), nb = $('#vrcN');
    v.textContent = pr.rows;
    nb.classList.remove('bump'); void nb.offsetWidth; nb.classList.add('bump');
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    clearTimeout(VRC.t); VRC.t = setTimeout(function() { VRC.t = null; saveProjectsQuiet(); }, 600);
  }
/* @segment 13 */

  /* ===== Zoom (pincement / Ctrl+molette / boutons sur PC) ===== */
  function vClear(pg) {
    var oc = pg.el.querySelector('canvas');
    if (oc) oc.remove();
    pg.el.style.aspectRatio = pg.ar; pg.done = false;
  }
/* @segment 14 */
  function vRerender() {
    if (!V.pdf) return;
    var box = $('#vscroll'), top = box.scrollTop, bot = top + box.clientHeight;
    V.pages.forEach(function(pg) {
      var y = pg.el.offsetTop, h = pg.el.offsetHeight;
      if (y + h < top - 900 || y > bot + 900) vClear(pg); else pg.done = false;
    });
    renderVisible();
  }
/* @segment 15 */
  async function vWake(on) {
    try {
      if (on) {
        if (!WL && navigator.wakeLock) { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', function() { WL = null; }); }
      } else if (WL) { var w = WL; WL = null; await w.release(); }
    } catch (e) { WL = null; }
  }
/* @segment 16 */

  /* ===== Repère du rang, surlignage, mode sombre ===== */
  function vTools() {
    $('#vmark').classList.toggle('on', V.tool === 'mark');
    $('#vhl').classList.toggle('on', V.tool === 'hl');
    $('#vmark').setAttribute('aria-pressed', V.tool === 'mark' ? 'true' : 'false');
    $('#vhl').setAttribute('aria-pressed', V.tool === 'hl' ? 'true' : 'false');
    $('#vsm').classList.toggle('on', V.tool === 'sm');
    $('#vsm').setAttribute('aria-pressed', V.tool === 'sm' ? 'true' : 'false');
    $('#vmark').title = V.tool === 'mark' ? 'Repère actif — toucher le PDF pour poser, toucher ici pour annuler' : 'Poser un repère de rang';
    V.dark=0;
    $('#vscroll').className = 'vscroll dos-vscroll d' + (V.dark || 0) + (V.tool ? ' tool' : '');
  }
  function vToolSet(t) {
    V.tool = V.tool === t ? '' : t; vTools();
    var msg = {
      mark: ['Repère activé : touchez la ligne où vous en êtes. Il se désactive après la pose.', 'Repère annulé.'],
      hl: ['Surlignage activé : touchez une ligne pour la surligner, touchez-la encore pour l’enlever.', 'Surlignage désactivé.'],
      sm: ['Marqueurs activés : touchez une ligne pour poser un marqueur dans la marge, touchez-le encore pour l’enlever.', 'Marqueurs désactivés.']
    }[t];
    toast(msg[V.tool ? 0 : 1]);
  }
  function vOvPage(i) {
    var pg = V.pages[i], o = pg && pg.el.querySelector('.vov');
    if (!o) return;
    var pdx = pdfHost(); if (pdx) { o.innerHTML = pdx.engine.overlayHtml(V.hl, V.mark, V.sm, i); return; }
    var h = '';
    (V.hl[i] || []).forEach(function(r) { h += '<i class="vhl" style="left:' + r.x0 * 100 + '%;top:' + r.y0 * 100 + '%;width:' + (r.x1 - r.x0) * 100 + '%;height:' + (r.y1 - r.y0) * 100 + '%"></i>'; });
    if (V.mark && V.mark.i === i) h += '<i class="vmk" style="top:' + V.mark.y * 100 + '%"></i>';
    ((V.sm && V.sm[i]) || []).forEach(function(m) { h += '<i class="vsm" style="left:' + m.x * 100 + '%;top:' + m.y * 100 + '%"></i>'; });
    o.innerHTML = h;
  }
  function vOv() { V.pages.forEach(function(pg, i) { vOvPage(i); }); }
  function vRestore() {
    var box = $('#vscroll'), useMark = !!(V.mark && V.pages[V.mark.i]), t = useMark ? V.mark : load('carnet.vpos.' + V.id, null);
    if (!t || !V.pages[t.i]) return;
    var el = V.pages[t.i].el, f = useMark ? V.mark.y : t.f;
    var pdx = pdfHost(); if (pdx) { box.scrollTop = pdx.engine.restoreTop(el.offsetTop, el.offsetHeight, f, box.clientHeight, useMark); return; }
    box.scrollTop = Math.max(0, el.offsetTop + f * el.offsetHeight - (useMark ? box.clientHeight * 0.3 : 90));
  }
  function vposNow() {
    if (!V.pdf || !V.pages.length) return;
    var box = $('#vscroll'), ref = box.scrollTop + 90, k = 0;
    var pdx = pdfHost();
    if (pdx) k = pdx.engine.pageIndexAt(V.pages.map(function(pg) { return pg.el.offsetTop; }), ref, 0); else V.pages.forEach(function(pg, i) { if (pg.el.offsetTop <= ref) k = i; });
    var el = V.pages[k].el;
    if (pdx) { vrKeep('carnet.vpos.' + V.id, vrPosValue(k, pdx.engine.posFraction(ref, el.offsetTop, el.offsetHeight).f)); return; }
    vrKeep('carnet.vpos.' + V.id, vrPosValue(k, Math.max(0, Math.min(1, (ref - el.offsetTop) / Math.max(1, el.offsetHeight)))));
  }
  function vposSave() { clearTimeout(V.pt); V.pt = setTimeout(vposNow, 600); }
  async function vLine(i, fx, fy) {
    try {
      var page = await V.pdf.getPage(i + 1), v0 = page.getViewport({ scale: 1 }), W = v0.width, H = v0.height;
      var tc = V.tc[i] || (V.tc[i] = await page.getTextContent());
      var its = [];
      tc.items.forEach(function(t) {
        if (!t.str || !t.str.trim()) return;
        var hh = t.height || Math.abs(t.transform[3]) || 10;
        var a = v0.convertToViewportPoint(t.transform[4], t.transform[5]), b = v0.convertToViewportPoint(t.transform[4] + t.width, t.transform[5] + hh);
        var yt = Math.min(a[1], b[1]), yb = Math.max(a[1], b[1]), hv = yb - yt;
        its.push({ x0: Math.min(a[0], b[0]) / W, x1: Math.max(a[0], b[0]) / W, y0: yt / H, y1: (yb + hv * 0.25) / H, m: (yt + hv * 0.6) / H, hh: hv / H });
      });
      var best = null, bd = 1e9;
      its.forEach(function(t) { var d = Math.abs(t.m - fy); if (d < bd) { bd = d; best = t; } });
      if (!best || bd > best.hh * 1.3) return null;
      var row = its.filter(function(t) { return Math.abs(t.m - best.m) < best.hh * 0.5; });
      return {
        x0: Math.max(0, Math.min.apply(null, row.map(function(t) { return t.x0; })) - 0.006),
        x1: Math.min(1, Math.max.apply(null, row.map(function(t) { return t.x1; })) + 0.006),
        y0: Math.min.apply(null, row.map(function(t) { return t.y0; })),
        y1: Math.max.apply(null, row.map(function(t) { return t.y1; }))
      };
    } catch (e) { return null; }
  }
/* @segment 17 */

  function openP(id) {
    S.cur = id;
    S.tab = 'det';
    S.sub = 'fiche';
    S.editMode = false;
    S.activeSize = '';
    S.delAsk = false;
    S.sim = { sts: '', rows: '' };
    render();
    window.scrollTo(0, 0);
  }
/* @segment 18 */
  function bkSize(n) {return n>=1073741824 ? (n/1073741824).toFixed(1).replace('.',',')+' Go' : Math.max(1,Math.round(n/1048576))+' Mo';}
  function bkPad(n) {return (n<10?'0':'')+n;}
/* @segment 19 */
  function lbApply(anim) {
    var im = $('#lightbox img');
    im.style.transition = anim ? 'transform .18s ease-out' : 'none';
    im.style.transform = 'translate(' + LB.x + 'px,' + LB.y + 'px) scale(' + LB.s + ')';
  }
  function lbClamp() {
    var im = $('#lightbox img'), el = $('#lightbox');
    var mx = Math.max(0, (im.offsetWidth * LB.s - el.clientWidth) / 2), my = Math.max(0, (im.offsetHeight * LB.s - el.clientHeight) / 2);
    LB.x = Math.max(-mx, Math.min(mx, LB.x));
    LB.y = Math.max(-my, Math.min(my, LB.y));
  }
  function lbReset() { LB.s = 1; LB.x = 0; LB.y = 0; }
  function lbShow(i) {
    var id = LB.ids[i];
    if (!id) return;
    LB.i = i; lbReset();
    var tok = ++LB.tok;
    loadBlob(id).then(function(bl) {
      if (tok !== LB.tok || !bl) return;
      var el = $('#lightbox');
      $('#lightbox img').src = getBlobUrl(id);
      lbApply(false);
      el.dataset.single = LB.ids.length < 2 ? '1' : '0';
      el.querySelector('.lb-count').textContent = (i + 1) + ' / ' + LB.ids.length;
      el.hidden = false;
      [i - 1, i + 1].forEach(function(j) { if (LB.ids[j]) loadBlob(LB.ids[j]); });
    });
  }
  function lbOpen(btn) {
    var grp = btn.closest('.masonry, .dos-masonry, .pjph, .pjcar'), ids = [];
    (grp ? grp.querySelectorAll('[data-act="lightbox"]') : [btn]).forEach(function(n) { var d = n.dataset.id; if (d && ids.indexOf(d) < 0) ids.push(d); });
    var i = ids.indexOf(btn.dataset.id);
    if (i < 0) { ids = [btn.dataset.id]; i = 0; }
    LB.ids = ids;
    lbShow(i);
  }
  function lbStep(d) { var j = LB.i + d; if (j >= 0 && j < LB.ids.length) lbShow(j); }
  function lbClose() { $('#lightbox').hidden = true; LB.ptrs.clear(); LB.g = null; LB.tok++; }
/* @segment 20 */

  function renderReadSection(p, s) {
    var items = [];
    var grids = [];
    s.f.forEach(function(f) {
      if (f.k === '@measures') {
        var hasM = Object.keys(p.g.measures || {}).some(function(r) { return Object.keys(p.g.measures[r] || {}).length > 0; });
        if (hasM) grids.push(gridHtml(p, 'measures', MEASURES, 'Mesures finies (cm)'));
      } else if (f.k === '@counts') {
        var hasC = Object.keys(p.g.counts || {}).some(function(r) { return Object.keys(p.g.counts[r] || {}).length > 0; });
        if (hasC) grids.push(gridHtml(p, 'counts', COUNTS, 'Mailles et rangs'));
      } else if (filled(p.f[f.k])) {
        var val = Array.isArray(p.f[f.k]) ? p.f[f.k].join(', ') : (p.f[f.k] + (f.u ? ' ' + f.u : ''));
        items.push('<div class="summary-item"><span>' + esc(f.l) + '</span><b>' + esc(val) + '</b></div>');
      }
    });
    if (!items.length && !grids.length) return '';
    var isDefaultOpen = false;
    var openAttr = (S.open[s.id] !== undefined ? S.open[s.id] : isDefaultOpen) ? ' open' : '';
    return '<details class="sec" data-sec="' + s.id + '"' + openAttr + '><summary><h3>' + esc(s.t) + '</h3><span class="sub num">' + items.length + ((' info' + (items.length > 1 ? 's' : ''))) + '</span></summary><div class="body">' +
      (items.length ? '<div class="summary-grid">' + items.join('') + '</div>' : '') +
      grids.join('') +
      '</div></details>';
  }

  function tabFiche(p) {
    var hasPdf = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    var ready = hasAnyAiKey();

    if (!S.editMode) {
      var readSecs = SCHEMA.map(function(s) { return renderReadSection(p, s); }).filter(Boolean);
      var optsSummary = (p.opts && p.opts.length) ? '<details class="sec" data-sec="opts"><summary><h3>Variantes et options</h3><span class="sub num">' + p.opts.length + '</span></summary><div class="body">' +
        p.opts.map(function(o) {
          return '<div class="summary-item"><span>' + esc(o.group) + '</span><b>' + esc(o.name || 'Option') + '</b>' + (o.desc ? '<span style="margin-top:4px;color:var(--ink)">' + esc(o.desc) + '</span>' : '') + '</div>';
        }).join('') + '</div></details>' : '';

      var emptyBanner = !readSecs.length ? '<div class="empty"><p>Cette fiche est encore vide.</p><div class="row">' +
        (ready ? '<button class="btn primary small" data-act="aiFill">Remplir avec l\'IA</button>' : '') +
        '<button class="btn small" data-act="toggleEdit">Remplir manuellement</button></div></div>' : '';

      var essential = '';
      if ((readSecs.length)) {
        var g = p.f || {}, es = [];
        function ek(l, v) { if (filled(v)) es.push('<div class="summary-item"><span>' + esc(l) + '</span><b>' + esc(Array.isArray(v) ? v.join(', ') : v) + '</b></div>'); }
        ek('Niveau', g.difficulty); ek('Aiguilles', g.needle_mm ? g.needle_mm + ' mm' : ''); ek('Échantillon', filled(g.gauge_sts) ? g.gauge_sts + ' m.' + (filled(g.gauge_rows) ? ' × ' + g.gauge_rows + ' r.' : '') + ' / 10 cm' : ''); ek('Fil', g.yarn_name); ek('Tailles', g.sizes);
        essential = (es.length ? '<section class="pn pb stack"><h2>L’essentiel</h2><div class="summary-grid">' + es.join('') + '</div></section>' : '') +
          '<div class="row"><button type="button" class="btn small" data-act="secAll" data-v="open">Tout déplier</button><button type="button" class="btn small" data-act="secAll" data-v="close">Tout replier</button></div>';
      }
      return '<div class="stack">' + emptyBanner + essential + readSecs.join('') + optsSummary + '</div>';
    }

    var ai = '<div class="card stack"><div><h3>Extraction automatique IA</h3><p class="sub">' +
      (ready ? 'Analyse le texte ou les images pour pré-remplir les champs.' : 'Configurez une clé API dans Réglages > Clés API.') +
      '</p></div>' +
      '<div class="row">' +
      (ready ?
        '<button class="btn primary small" data-act="aiFill">Tout remplir</button>' +
        (p.analysis ? '<button class="btn small" data-act="aiRe">Relire</button>' : '') +
        (hasPdf ? '<button class="btn small" data-act="aiVisual">Lire schémas PDF</button>' : '') +
        ((p.photos && p.photos.length) ? '<button class="btn small" data-act="aiPhoto">Lire photos</button>' : '') :
        '<button class="btn primary small" data-act="tab" data-v="set">Configurer une IA</button>') +
      '</div></div>';

    var secs = SCHEMA.map(function(s) {
      var n = 0, d = 0;
      s.f.forEach(function(f) { if (f.k[0] !== '@' && f.core) { n++; if (filled(p.f[f.k])) d++; } });
      return '<details class="sec" data-sec="' + s.id + '"' + (S.open[s.id] ? ' open' : '') + '><summary><h3>' + esc(s.t) + '</h3>' + (n ? '<span class="sub num">' + d + '/' + n + '</span>' : '') + '</summary><div class="body">' +
        s.f.map(function(f) {
          return f.k === '@measures' ? gridHtml(p, 'measures', MEASURES, 'Mesures finies (cm)') :
            f.k === '@counts' ? gridHtml(p, 'counts', COUNTS, 'Nombres de mailles et de rangs') :
            fieldHtml(p, f);
        }).join('') + '</div></details>';
    }).join('');
    return '<div class="stack">' + ai + optsHtml(p) + secs + '</div>';
  }

  function tabTexte(p) {
    var c = proc(p), words = c.clean ? c.clean.split(/\s+/).length : 0, o = S.opts;
    var body;
    if (S.tv === 'raw') body = '<textarea class="in" id="rawText" rows="14">' + esc(p.raw || '') + '</textarea>';
    else body = '<div class="card"><pre class="txt">' + esc(c.clean || '(vide)') + '</pre></div>';

    var hasPdf = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    return '<div class="stack">' +
      (p.scanned ? '<div class="note warn"><div>Ce PDF semble scanné.' + (hasPdf ? ' <button class="btn small" data-act="aiRead" style="margin-top:8px">Transcrire avec l\'IA</button>' : '') + '</div></div>' : '') +
      '<div class="card stack"><div class="sub num">' + words + ' mots</div>' +
      '<label class="toggle"><input type="checkbox" data-opt="headers"' + (o.headers ? ' checked' : '') + '> Retirer en-têtes et pieds de page répétés</label>' +
      '<label class="toggle"><input type="checkbox" data-opt="expand"' + (o.expand ? ' checked' : '') + '> Développer les abréviations tricot</label>' +
      '</div>' +
      '<div class="seg">' + [['clean', 'Nettoyé'], ['raw', 'Brut']].map(function(t) { return '<button data-act="tv" data-v="' + t[0] + '" class="' + (S.tv === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      body + '</div>';
  }

  function tabPhotos(p) {
    var ph = p.photos || [];
    var add = '<div class="card stack" id="photoDrop"><h3>Ajouter des photos</h3><div class="row">' +
      KINDS.map(function(k) {
        return '<label class="btn small" for="ph_' + k[0] + '">' + esc(k[1]) + '</label><input id="ph_' + k[0] + '" type="file" accept="image/*" multiple data-kind="' + k[0] + '">';
      }).join('') + '</div></div>';

    var grid = ph.length ? '<div class="photos">' + ph.map(function(x, i) {
      var u = getBlobUrl(x.id);
      var imgTag = u ? '<img loading="lazy" alt="' + esc(x.kind) + '" src="' + esc(u) + '">' :
        '<img loading="lazy" alt="' + esc(x.kind) + '" data-blob-id="' + esc(x.id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">';
      return '<div class="photo">' + imgTag + '<div class="pc">' +
        '<select class="in" data-pk="' + i + '">' +
        KINDS.map(function(k) { return '<option value="' + k[0] + '"' + (x.kind === k[0] ? ' selected' : '') + '>' + esc(k[1]) + '</option>'; }).join('') +
        '</select><button class="btn small danger" data-act="delPhoto" data-i="' + i + '">Retirer</button></div></div>';
    }).join('') + '</div>' : '<p class="sub">Aucune photo associée.</p>';

    return '<div class="stack">' + add + grid + '</div>';
  }

  function tabChecks(p) {
    var cs = checks(p), c = Math.round(completeness(p) * 100);
    return '<div class="stack">' +
      '<div class="card stack"><h3>Fiche complète à ' + c + ' %</h3><div class="bar"><i style="width:' + c + '%"></i></div>' +
      '<label class="fl"><span class="n">Statut</span><select class="in" data-status="1">' +
      ['brouillon', 'à vérifier', 'validé'].map(function(s) { return '<option' + (p.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select></label></div>' +
      (cs.length ? cs.map(function(x) { return '<div class="note ' + x[0] + '">' + esc(x[1]) + '</div>'; }).join('') : '<div class="note ok">Aucun problème de cohérence détecté.</div>') +
      '<div class="card stack"><h3>Supprimer</h3>' +
      (S.delAsk ? '<p class="sub">Supprimer définitivement « ' + esc(p.title) + ' » ?</p><div class="row"><button class="btn danger small" data-act="delYes">Oui, supprimer</button><button class="btn small" data-act="delNo">Annuler</button></div>' :
        '<button class="btn danger small" data-act="delAsk" style="align-self:flex-start">Supprimer ce patron</button>') +
      '</div></div>';
  }
/* @segment 21 */

  function tabPdf(p) {
    var has = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    return '<div class="stack"><div class="card row" style="gap:12px;align-items:flex-start;flex-wrap:nowrap">' +
      (p.thumb ? '<button class="cover" data-act="viewPdf" data-id="' + esc(p.id) + '" style="width:110px;flex:none;border-radius:8px">' + coverImgHtml(p, 'Première page') + '</button>' : '') +
      '<div class="stack grow"><span class="sub">' + esc((p.source && p.source.file) || 'Aucun PDF') + '</span>' +
      (has ? '<button class="btn primary" data-act="viewPdf" data-id="' + esc(p.id) + '">Ouvrir la visionneuse PDF</button>' : '<div class="note warn">Aucun PDF enregistré.</div>') +
      '<label class="btn small" for="attachIn">' + (has ? 'Remplacer le PDF' : 'Associer un PDF') + '</label><input id="attachIn" type="file" accept="application/pdf,.pdf">' +
      '</div></div>' + docsBlockHtml(p) + '</div>';
  }
