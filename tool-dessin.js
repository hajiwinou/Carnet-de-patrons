/* Outil « Dessiner une inspo » : croquis au stylet ou au doigt, en couleurs, avec silhouettes (pull, gilet, jupe, robe) en guide. */
(function () {
  var KEY = 'carnet.dessin', W = 1000, H = 1300;
  var COLORS = ['#2b2b33', '#b9534c', '#e8a0b4', '#d9b68c', '#e8c04a', '#9dbf9e', '#3f7d6b', '#92a4e8', '#4d5fb0', '#8a5fb0', '#ffffff'];
  var GUIDES = { none: 'Feuille blanche', grid: 'Quadrillé', pull: 'Silhouette pull', cardi: 'Silhouette gilet', skirt: 'Silhouette jupe', dress: 'Silhouette robe' };
  var PATHS = {
    pull: ['M360 200 Q500 270 640 200 L860 330 L800 560 L700 500 L700 1000 L300 1000 L300 500 L200 560 L140 330 Z', 'M400 205 Q500 300 600 205'],
    cardi: ['M360 200 Q500 270 640 200 L860 330 L800 560 L700 500 L700 1000 L300 1000 L300 500 L200 560 L140 330 Z', 'M400 205 L500 430 L600 205', 'M500 430 L500 1000'],
    skirt: ['M330 300 L670 300 L690 360 L310 360 Z', 'M310 360 L690 360 L880 1050 L120 1050 Z'],
    dress: ['M410 200 L440 200 Q500 280 560 200 L590 200 L650 330 L700 520 L890 1150 L110 1150 L300 520 L350 330 Z', 'M300 520 L700 520']
  };
  var S = { strokes: [], redo: [], color: COLORS[0], size: 6, tool: 'pen', guide: 'none', penOnly: false, penSeen: false, clearAsk: false };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { S.strokes = sv.strokes || []; S.color = sv.color || S.color; S.size = sv.size || S.size; S.guide = sv.guide || 'none'; } } catch (e) {}
  var saveT = null, cur = null, bg = null, ink = null;

  function persist() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify({ strokes: S.strokes, color: S.color, size: S.size, guide: S.guide })); } catch (e) {} }, 400);
  }
  function drawGuide(ctx) {
    ctx.save(); ctx.fillStyle = '#fffdf8'; ctx.fillRect(0, 0, W, H);
    if (S.guide === 'grid') {
      ctx.strokeStyle = '#e6dfd2'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (var x = 0; x <= W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (var y = 0; y <= H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    } else if (PATHS[S.guide]) {
      ctx.strokeStyle = '#d6cdbd'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.setLineDash([14, 10]);
      PATHS[S.guide].forEach(function (d) { ctx.stroke(new Path2D(d)); });
    }
    ctx.restore();
  }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function style(ctx, s) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = s.e ? '#000' : s.c;
  }
  /* trace le tronçon i du trait (courbe lissée entre milieux) ; last = dernier point : on termine jusqu'au point */
  function seg(ctx, s, i, last) {
    var p = s.pts; style(ctx, s);
    if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], s.w * p[0][2] / 2, 0, 6.2832); ctx.fill(); return; }
    if (i < 1) return;
    var from = i === 1 ? p[0] : mid(p[i - 2], p[i - 1]), to = mid(p[i - 1], p[i]);
    ctx.lineWidth = s.w * (p[i - 1][2] + p[i][2]) / 2;
    ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.quadraticCurveTo(p[i - 1][0], p[i - 1][1], to[0], to[1]);
    if (last) ctx.lineTo(p[i][0], p[i][1]);
    ctx.stroke();
  }
  function full(ctx, s) { if (s.pts.length === 1) { seg(ctx, s, 0); return; } for (var i = 1; i < s.pts.length; i++) seg(ctx, s, i, i === s.pts.length - 1); }
  function redrawBg() { if (bg) drawGuide(bg.getContext('2d')); }
  function redrawInk() { if (!ink) return; var c = ink.getContext('2d'); c.clearRect(0, 0, W, H); S.strokes.forEach(function (s) { full(c, s); }); c.globalCompositeOperation = 'source-over'; }
  function exportBlob() {
    return new Promise(function (res) {
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); drawGuide(x); x.drawImage(ink, 0, 0); c.toBlob(res, 'image/png');
    });
  }
  function pt(ev) {
    var r = ink.getBoundingClientRect(), pen = ev.pointerType === 'pen';
    return [Math.round((ev.clientX - r.left) * W / r.width * 10) / 10, Math.round((ev.clientY - r.top) * H / r.height * 10) / 10, pen ? Math.round((0.35 + (ev.pressure || 0.5) * 1.3) * 100) / 100 : 1];
  }
  function bind() {
    bg = document.getElementById('drBg'); ink = document.getElementById('drInk');
    if (!bg || !ink || ink._bound) return;
    ink._bound = true; redrawBg(); redrawInk();
    ink.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen') S.penSeen = true;
      if (cur || (e.button != null && e.button > 0)) return;
      if (e.pointerType === 'touch' && S.penOnly && S.penSeen) return;
      e.preventDefault(); try { ink.setPointerCapture(e.pointerId); } catch (x) {}
      var er = S.tool === 'eraser';
      cur = { c: er ? null : S.color, e: er ? 1 : 0, w: er ? S.size * 3 : S.size, pts: [pt(e)], pid: e.pointerId };
      seg(ink.getContext('2d'), cur, 0);
    });
    ink.addEventListener('pointermove', function (e) {
      if (!cur || e.pointerId !== cur.pid) return; e.preventDefault();
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!list.length) list = [e];
      var c = ink.getContext('2d');
      list.forEach(function (ev) { cur.pts.push(pt(ev)); if (cur.pts.length > 1) seg(c, cur, cur.pts.length - 1); });
    });
    function end(e) {
      if (!cur || e.pointerId !== cur.pid) return;
      if (cur.pts.length > 1) seg(ink.getContext('2d'), cur, cur.pts.length - 1, true);
      ink.getContext('2d').globalCompositeOperation = 'source-over';
      S.strokes.push(cur); cur = null; S.redo = []; persist(); bar();
    }
    ink.addEventListener('pointerup', end); ink.addEventListener('pointercancel', end);
    ink.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function btn(act, label, on, v, extra) { return '<button type="button" class="btn small' + (on ? ' primary' : '') + '" data-dr="' + act + '"' + (v != null ? ' data-v="' + v + '"' : '') + (extra || '') + '>' + label + '</button>'; }
  function barHtml() {
    var sw = COLORS.map(function (c) { return '<button type="button" data-dr="color" data-v="' + c + '" aria-label="Couleur ' + c + '" aria-pressed="' + (S.color === c && S.tool === 'pen') + '" style="width:30px;height:30px;border-radius:50%;border:' + (S.color === c && S.tool === 'pen' ? '3px solid #444' : '1px solid #bbb') + ';background:' + c + ';padding:0"></button>'; }).join('');
    return '<div class="row" style="flex-wrap:wrap;gap:6px">' + btn('pen', '✏️ Crayon', S.tool === 'pen') + btn('eraser', '🧽 Gomme', S.tool === 'eraser') + btn('undo', '↶ Annuler', false, null, S.strokes.length ? '' : ' disabled') + btn('redo', '↷ Rétablir', false, null, S.redo.length ? '' : ' disabled') + btn('clear', S.clearAsk ? 'Confirmer l’effacement' : 'Tout effacer', S.clearAsk) + '</div>' +
      '<div class="row" style="flex-wrap:wrap;gap:8px;align-items:center">' + sw + '<input type="color" id="drCol" value="' + S.color + '" aria-label="Autre couleur" style="width:36px;height:30px;padding:0;border:0;background:none"></div>' +
      '<label class="fl"><span class="n">Épaisseur du trait : ' + S.size + '</span><input type="range" id="drSize" min="1" max="40" value="' + S.size + '"></label>' +
      '<div class="row" style="flex-wrap:wrap;gap:6px;align-items:center"><select class="in" id="drGuide" aria-label="Fond">' + Object.keys(GUIDES).map(function (k) { return '<option value="' + k + '"' + (S.guide === k ? ' selected' : '') + '>' + GUIDES[k] + '</option>'; }).join('') + '</select>' + btn('penonly', '✋ Stylet seul', S.penOnly, null, ' aria-pressed="' + S.penOnly + '"') + '</div>' +
      '<div class="row" style="flex-wrap:wrap;gap:6px">' + btn('save', '📌 Enregistrer dans mes idées', true) + btn('dl', 'Télécharger (PNG)') + '</div>';
  }
  function bar() { var el = document.getElementById('drBar'); if (el) el.innerHTML = barHtml(); }
  function host() { return window.DessinHost || {}; }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-dr]'); if (!b) return;
    var a = b.getAttribute('data-dr'), v = b.getAttribute('data-v');
    if (a !== 'clear') S.clearAsk = false;
    if (a === 'pen' || a === 'eraser') S.tool = a;
    else if (a === 'color') { S.color = v; S.tool = 'pen'; persist(); }
    else if (a === 'undo') { var u = S.strokes.pop(); if (u) { S.redo.push(u); redrawInk(); persist(); } }
    else if (a === 'redo') { var r = S.redo.pop(); if (r) { S.strokes.push(r); redrawInk(); persist(); } }
    else if (a === 'clear') {
      if (!S.clearAsk) { S.clearAsk = true; setTimeout(function () { if (S.clearAsk) { S.clearAsk = false; bar(); } }, 3500); }
      else { S.clearAsk = false; S.strokes = []; S.redo = []; redrawInk(); persist(); }
    }
    else if (a === 'penonly') { S.penOnly = !S.penOnly; if (S.penOnly && !S.penSeen && host().toast) host().toast('Touche d’abord avec le stylet : le doigt sera ensuite ignoré.'); }
    else if (a === 'save' || a === 'dl') {
      if (!S.strokes.length) { if (host().toast) host().toast('Dessine quelque chose d’abord.'); return; }
      exportBlob().then(function (blob) {
        var d = new Date(), nom = 'Croquis' + (S.guide !== 'none' && S.guide !== 'grid' ? ' ' + GUIDES[S.guide].replace('Silhouette ', '') : '') + ' — ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        if (a === 'save' && host().saveIdea) host().saveIdea(blob, nom); else if (host().download) host().download('croquis-' + d.toISOString().slice(0, 10) + '.png', blob);
      });
    }
    bar();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'drSize') { S.size = +e.target.value || 6; var l = e.target.parentNode.querySelector('.n'); if (l) l.textContent = 'Épaisseur du trait : ' + S.size; persist(); }
    else if (e.target.id === 'drCol') { S.color = e.target.value; S.tool = 'pen'; persist(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'drGuide') { S.guide = e.target.value; redrawBg(); persist(); }
    else if (e.target.id === 'drCol') bar();
  });
  /* l'appli reconstruit la page à chaque render() : on rebranche le canvas dès qu'il réapparaît */
  new MutationObserver(function () { var k = document.getElementById('drInk'); if (k && !k._bound) bind(); }).observe(document.body, { childList: true, subtree: true });

  window.Dessin = {
    text: function () { return ''; },
    view: function () {
      return '<div class="stack" id="drRoot"><p class="sub">Dessine au stylet ou au doigt. Tes traits sont gardés automatiquement sur cet appareil jusqu’à ce que tu effaces.</p>' +
        '<div style="position:relative;width:100%;max-width:640px;aspect-ratio:' + W + '/' + H + ';margin:0 auto;border:1px solid #d6cdbd;border-radius:12px;overflow:hidden;background:#fffdf8">' +
        '<canvas id="drBg" width="' + W + '" height="' + H + '" style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
        '<canvas id="drInk" width="' + W + '" height="' + H + '" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;cursor:crosshair"></canvas></div>' +
        '<div class="stack" id="drBar">' + barHtml() + '</div></div>';
    }
  };
})();
