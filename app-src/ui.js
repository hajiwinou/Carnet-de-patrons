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
