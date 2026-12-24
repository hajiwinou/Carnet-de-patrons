/* Outil « Dessiner une inspo » : croquis au stylet ou au doigt, couleurs, formes, symétrie, silhouettes en guide. */
(function () {
  var KEY = 'carnet.dessin', W = 1000, H = 1300;
  var COLORS = ['#2b2b33', '#b9534c', '#e8a0b4', '#d9b68c', '#e8c04a', '#9dbf9e', '#3f7d6b', '#92a4e8', '#4d5fb0', '#8a5fb0', '#ffffff'];
  var PAPERS = [['#fffdf8', 'Crème'], ['#ffffff', 'Blanc'], ['#fbe9ee', 'Rose'], ['#e9f0fb', 'Bleu'], ['#efe6d2', 'Kraft']];
  var GUIDES = { none: 'Feuille blanche', grid: 'Quadrillé', pull: 'Silhouette pull', cardi: 'Silhouette gilet', skirt: 'Silhouette jupe', dress: 'Silhouette robe' };
  var TOOLS = [['pen', '✏️ Crayon'], ['eraser', '🧽 Gomme'], ['line', '╱ Ligne'], ['rect', '▭ Rectangle'], ['ellipse', '◯ Ellipse']];
  var PATHS = {
    pull: ['M360 200 Q500 270 640 200 L860 330 L800 560 L700 500 L700 1000 L300 1000 L300 500 L200 560 L140 330 Z', 'M400 205 Q500 300 600 205'],
    cardi: ['M360 200 Q500 270 640 200 L860 330 L800 560 L700 500 L700 1000 L300 1000 L300 500 L200 560 L140 330 Z', 'M400 205 L500 430 L600 205', 'M500 430 L500 1000'],
    skirt: ['M330 300 L670 300 L690 360 L310 360 Z', 'M310 360 L690 360 L880 1050 L120 1050 Z'],
    dress: ['M410 200 L440 200 Q500 280 560 200 L590 200 L650 330 L700 520 L890 1150 L110 1150 L300 520 L350 330 Z', 'M300 520 L700 520']
  };
  var S = { strokes: [], redo: [], color: COLORS[0], size: 6, tool: 'pen', guide: 'none', paper: PAPERS[0][0], sym: false, penOnly: false, penSeen: false, clearAsk: false, g: 0 };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { S.strokes = sv.strokes || []; S.color = sv.color || S.color; S.size = sv.size || S.size; S.guide = sv.guide || 'none'; S.paper = sv.paper || S.paper; S.sym = !!sv.sym; S.g = sv.g || 0; } } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:15'); }
  var PKEY = KEY + '.photo', saveT = null, curs = null, bg = null, ink = null;
  S.photo = null; S.fade = true;
  try { var pd = localStorage.getItem(PKEY); if (pd) { S.photo = new Image(); S.photo.onload = function () { redrawBg(); }; S.photo.src = pd; } } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:18'); }

  function persist() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify({ strokes: S.strokes, color: S.color, size: S.size, guide: S.guide, paper: S.paper, sym: S.sym, g: S.g })); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:22'); } }, 400);
  }
  function drawGuide(ctx) {
    ctx.save(); ctx.fillStyle = S.paper; ctx.fillRect(0, 0, W, H);
    if (S.photo && S.photo.width) {
      var k = Math.min(W / S.photo.width, H / S.photo.height), pw = S.photo.width * k, ph = S.photo.height * k;
      ctx.globalAlpha = S.fade ? 0.4 : 1; ctx.drawImage(S.photo, (W - pw) / 2, (H - ph) / 2, pw, ph); ctx.globalAlpha = 1;
    }
    if (S.guide === 'grid') {
      ctx.strokeStyle = 'rgba(0,0,0,.09)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (var x = 0; x <= W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (var y = 0; y <= H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    } else if (PATHS[S.guide]) {
      ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.setLineDash([14, 10]);
      PATHS[S.guide].forEach(function (d) { ctx.stroke(new Path2D(d)); });
    }
    if (S.sym) { ctx.strokeStyle = 'rgba(146,164,232,.55)'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]); ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); }
    ctx.restore();
  }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function style(ctx, s) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = s.e ? '#000' : s.c;
  }
  function shape(ctx, s) {
    var a = s.pts[0], b = s.pts[1] || a; style(ctx, s); ctx.lineWidth = s.w; ctx.beginPath();
    if (s.t === 'line') { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    else if (s.t === 'rect') ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    else ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2 || .1, Math.abs(b[1] - a[1]) / 2 || .1, 0, 0, 6.2832);
    ctx.stroke();
  }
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
  function full(ctx, s) { if (s.t) { shape(ctx, s); return; } if (s.pts.length === 1) { seg(ctx, s, 0); return; } for (var i = 1; i < s.pts.length; i++) seg(ctx, s, i, i === s.pts.length - 1); }
  function redrawBg() { if (bg) drawGuide(bg.getContext('2d')); }
  function redrawInk() { if (!ink) return; var c = ink.getContext('2d'); c.clearRect(0, 0, W, H); S.strokes.forEach(function (s) { full(c, s); }); c.globalCompositeOperation = 'source-over'; }
  function exportBlob() {
    return new Promise(function (res) {
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); var g = S.guide, sy = S.sym; S.sym = false; drawGuide(x); S.sym = sy; x.drawImage(ink || inkFromStrokes(), 0, 0); c.toBlob(res, 'image/png');
    });
  }
  function inkFromStrokes() { var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); S.strokes.forEach(function (s) { full(x, s); }); return c; }
  function title() { var d = new Date(); return 'Croquis' + (PATHS[S.guide] ? ' ' + GUIDES[S.guide].replace('Silhouette ', '') : '') + ' — ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
  function pt(ev) {
    var r = ink.getBoundingClientRect(), pen = ev.pointerType === 'pen';
    return [Math.round((ev.clientX - r.left) * W / r.width * 10) / 10, Math.round((ev.clientY - r.top) * H / r.height * 10) / 10, pen ? Math.round((0.35 + (ev.pressure || 0.5) * 1.3) * 100) / 100 : 1];
  }
  function mirror(s) { return { c: s.c, e: s.e, w: s.w, t: s.t, g: s.g, pts: s.pts.map(function (p) { return [W - p[0], p[1], p[2]]; }) }; }
  function bind() {
    bg = document.getElementById('drBg'); ink = document.getElementById('drInk');
    if (!bg || !ink || ink._bound) return;
    ink._bound = true; redrawBg(); redrawInk();
    ink.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen') S.penSeen = true;
      if (curs || (e.button != null && e.button > 0)) return;
      if (e.pointerType === 'touch' && S.penOnly && S.penSeen) return;
      e.preventDefault(); try { ink.setPointerCapture(e.pointerId); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:89'); }
      var er = S.tool === 'eraser', sh = S.tool === 'line' || S.tool === 'rect' || S.tool === 'ellipse', p = pt(e);
      var s = { c: er ? null : S.color, e: er ? 1 : 0, w: er ? S.size * 3 : S.size, pts: sh ? [p, p] : [p], pid: e.pointerId };
      if (sh) s.t = S.tool;
      if (S.sym) s.g = ++S.g;
      curs = [s]; if (S.sym) curs.push(mirror(s));
      if (!sh) curs.forEach(function (c) { seg(ink.getContext('2d'), c, 0); });
    });
    ink.addEventListener('pointermove', function (e) {
      if (!curs || e.pointerId !== curs[0].pid) return; e.preventDefault();
      var c = ink.getContext('2d');
      if (curs[0].t) { curs[0].pts[1] = pt(e); if (curs[1]) curs[1] = Object.assign(mirror(curs[0]), {}); redrawInk(); curs.forEach(function (s) { shape(c, s); }); c.globalCompositeOperation = 'source-over'; return; }
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!list.length) list = [e];
      list.forEach(function (ev) {
        var p = pt(ev); curs[0].pts.push(p); if (curs[1]) curs[1].pts.push([W - p[0], p[1], p[2]]);
        if (curs[0].pts.length > 1) curs.forEach(function (s) { seg(c, s, s.pts.length - 1); });
      });
    });
    function end(e) {
      if (!curs || e.pointerId !== curs[0].pid) return;
      var c = ink.getContext('2d');
      if (!curs[0].t && curs[0].pts.length > 1) curs.forEach(function (s) { seg(c, s, s.pts.length - 1, true); });
      c.globalCompositeOperation = 'source-over';
      curs.forEach(function (s) { delete s.pid; S.strokes.push(s); }); curs = null; S.redo = []; persist(); bar();
    }
    ink.addEventListener('pointerup', end); ink.addEventListener('pointercancel', end);
    ink.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function btn(act, label, on, v, extra) { return '<button type="button" class="btn small' + (on ? ' primary' : '') + '" data-dr="' + act + '"' + (v != null ? ' data-v="' + v + '"' : '') + (extra || '') + '>' + label + '</button>'; }
  function barHtml(part) {
    var all = barAll(); var k = all.indexOf('<!--cut-->'); return part === 1 ? all.slice(0, k) : all.slice(k + 10);
  }
  function barAll() {
    var inkTool = S.tool !== 'eraser';
    var sw = COLORS.map(function (c) { var on = S.color === c && inkTool; return '<button type="button" data-dr="color" data-v="' + c + '" aria-label="Couleur ' + c + '" aria-pressed="' + on + '" style="/*k*/width:30px;height:30px;border-radius:50%;border:' + (on ? '3px solid #444' : '1px solid #bbb') + ';background:' + c + ';padding:0"></button>'; }).join('');
    var pp = PAPERS.map(function (p) { var on = S.paper === p[0]; return '<button type="button" data-dr="paper" data-v="' + p[0] + '" aria-label="Papier ' + p[1] + '" aria-pressed="' + on + '" style="/*k*/width:26px;height:26px;border-radius:6px;border:' + (on ? '3px solid #444' : '1px solid #bbb') + ';background:' + p[0] + ';padding:0"></button>'; }).join('');
    return '<div class="row" style="/*k*/flex-wrap:wrap;gap:6px">' + TOOLS.map(function (t) { return btn('tool', t[1], S.tool === t[0], t[0]); }).join('') + '</div>' +
      '<div class="row" style="/*k*/flex-wrap:wrap;gap:6px">' + btn('undo', '↶ Annuler', false, null, S.strokes.length ? '' : ' disabled') + btn('redo', '↷ Rétablir', false, null, S.redo.length ? '' : ' disabled') + btn('sym', '⇋ Symétrie', S.sym, null, ' aria-pressed="' + S.sym + '"') + btn('clear', S.clearAsk ? 'Confirmer l’effacement' : 'Tout effacer', S.clearAsk) + '</div>' +
      '<div class="row" style="/*k*/flex-wrap:wrap;gap:8px;align-items:center">' + sw + '<input type="color" id="drCol" value="' + S.color + '" aria-label="Autre couleur" style="/*k*/width:36px;height:30px;padding:0;border:0;background:none"></div>' +
      '<label class="fl"><span class="n">Épaisseur du trait : ' + S.size + '</span><input type="range" id="drSize" min="1" max="40" value="' + S.size + '"></label>' +
      '<!--cut-->' +
      '<div class="row" style="/*k*/flex-wrap:wrap;gap:6px;align-items:center"><select class="in" id="drGuide" aria-label="Guide">' + Object.keys(GUIDES).map(function (k) { return '<option value="' + k + '"' + (S.guide === k ? ' selected' : '') + '>' + GUIDES[k] + '</option>'; }).join('') + '</select>' + btn('penonly', '✋ Stylet seul', S.penOnly, null, ' aria-pressed="' + S.penOnly + '"') + '</div>' +
      '<div class="row" style="/*k*/flex-wrap:wrap;gap:8px;align-items:center"><span class="sub">Papier</span>' + pp + '</div>' +
      '<div class="row" style="/*k*/flex-wrap:wrap;gap:6px;align-items:center"><label class="btn small" for="drPhoto">🖼️ Photo en fond</label><input id="drPhoto" class="dos-sr-only" type="file" accept="image/*">' + (S.photo ? btn('fade', S.fade ? 'Photo estompée' : 'Photo nette', S.fade) + btn('nophoto', 'Retirer la photo') : '') + '</div>' +
      '<div class="row" style="/*k*/flex-wrap:wrap;gap:6px">' + btn('save', '📌 Enregistrer dans mes idées', true) + btn('dl', 'Télécharger (PNG)') + '</div>';
  }
  function bar() { var a = document.getElementById('drBar'), b = document.getElementById('drBar2'); if (a) a.innerHTML = barHtml(1); if (b) b.innerHTML = barHtml(2); }
  function host() { return window.DessinHost || {}; }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-dr]'); if (!b) return;
    var a = b.getAttribute('data-dr'), v = b.getAttribute('data-v');
    if (a !== 'clear') S.clearAsk = false;
    if (a === 'tool') S.tool = v;
    else if (a === 'color') { S.color = v; if (S.tool === 'eraser') S.tool = 'pen'; persist(); }
    else if (a === 'paper') { S.paper = v; redrawBg(); persist(); }
    else if (a === 'fade') { S.fade = !S.fade; redrawBg(); }
    else if (a === 'nophoto') { S.photo = null; try { localStorage.removeItem(PKEY); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:146'); } redrawBg(); }
    else if (a === 'sym') { S.sym = !S.sym; redrawBg(); persist(); }
    else if (a === 'undo') {
      var u = S.strokes.pop(); if (u) { var grp = [u]; while (u.g && S.strokes.length && S.strokes[S.strokes.length - 1].g === u.g) grp.push(S.strokes.pop()); S.redo.push(grp.reverse()); redrawInk(); persist(); }
    }
    else if (a === 'redo') { var r = S.redo.pop(); if (r) { r.forEach(function (s) { S.strokes.push(s); }); redrawInk(); persist(); } }
    else if (a === 'clear') {
      if (!S.clearAsk) { S.clearAsk = true; setTimeout(function () { if (S.clearAsk) { S.clearAsk = false; bar(); } }, 3500); }
      else { S.clearAsk = false; S.strokes = []; S.redo = []; redrawInk(); persist(); }
    }
    else if (a === 'penonly') { S.penOnly = !S.penOnly; if (S.penOnly && !S.penSeen && host().toast) host().toast('Touche d’abord avec le stylet : le doigt sera ensuite ignoré.'); }
    else if (a === 'save' || a === 'dl') {
      if (!S.strokes.length) { if (host().toast) host().toast('Dessine quelque chose d’abord.'); return; }
      exportBlob().then(function (blob) {
        if (a === 'save' && host().saveIdea) host().saveIdea(blob, title(), window.Dessin.snapshot()); else if (host().download) host().download('croquis-' + new Date().toISOString().slice(0, 10) + '.png', blob);
      });
    }
    bar();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'drSize') { S.size = +e.target.value || 6; var l = e.target.parentNode.querySelector('.n'); if (l) l.textContent = 'Épaisseur du trait : ' + S.size; persist(); }
    else if (e.target.id === 'drCol') { S.color = e.target.value; if (S.tool === 'eraser') S.tool = 'pen'; persist(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'drGuide') { S.guide = e.target.value; redrawBg(); persist(); }
    else if (e.target.id === 'drCol') bar();
    else if (e.target.id === 'drPhoto' && e.target.files && e.target.files[0]) {
      var f = e.target.files[0]; e.target.value = '';
      var im = new Image(), u = URL.createObjectURL(f);
      im.onload = function () {
        var k = Math.min(1, W / im.width, H / im.height), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        var du = c.toDataURL('image/jpeg', 0.7), n = new Image();
        n.onload = function () { S.photo = n; redrawBg(); bar(); };
        n.src = du; try { localStorage.setItem(PKEY, du); } catch (x) { if (host().toast) host().toast('Photo trop lourde pour être gardée : elle servira seulement pour cette séance.'); }
      };
      im.onerror = function () { URL.revokeObjectURL(u); if (host().toast) host().toast('Image illisible.'); };
      im.src = u;
    }
  });
  /* l'appli reconstruit la page à chaque render() : on rebranche le canvas dès qu'il réapparaît */
  new MutationObserver(function () { var k = document.getElementById('drInk'); if (k && !k._bound) bind(); }).observe(document.body, { childList: true, subtree: true });

  window.Dessin = {
    text: function () { return ''; },
    hasInk: function () { return S.strokes.length > 0; },
    /* traits + fond, pour pouvoir rouvrir le dessin plus tard */
    snapshot: function () {
      return JSON.stringify({ v: 1, strokes: S.strokes, paper: S.paper, guide: S.guide, photo: S.photo && /^data:/.test(S.photo.src) ? S.photo.src : null });
    },
    load: function (json) {
      var o = {}; try { o = json ? JSON.parse(json) : {}; } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:197'); }
      S.strokes = o.strokes || []; S.redo = []; S.paper = o.paper || PAPERS[0][0]; S.guide = o.guide || 'none'; S.clearAsk = false;
      if (o.photo) { var n = new Image(); n.onload = function () { S.photo = n; redrawBg(); bar(); }; n.src = o.photo; try { localStorage.setItem(PKEY, o.photo); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:199'); } }
      else { S.photo = null; try { localStorage.removeItem(PKEY); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-dessin.js:200'); } }
      redrawBg(); redrawInk(); persist(); bar();
    },
    title: title,
    exportBlob: exportBlob,
    view: function () {
      return '<div class="stack" id="drRoot"><p class="sub">Dessine au stylet ou au doigt. Tes traits sont gardés automatiquement sur cet appareil jusqu’à ce que tu effaces.</p>' +
        '<div class="stack" id="drBar">' + barHtml(1) + '</div>' +
        '<div style="/*k*/position:relative;width:100%;max-width:min(640px,44vh);aspect-ratio:' + W + '/' + H + ';margin:0 auto;border:1px solid #d6cdbd;border-radius:12px;overflow:hidden;background:' + S.paper + '">' +
        '<canvas id="drBg" width="' + W + '" height="' + H + '" style="/*k*/position:absolute;inset:0;width:100%;height:100%"></canvas>' +
        '<canvas id="drInk" width="' + W + '" height="' + H + '" style="/*k*/position:absolute;inset:0;width:100%;height:100%;touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;cursor:crosshair"></canvas></div>' +
        '<div class="stack" id="drBar2">' + barHtml(2) + '</div></div>';
    }
  };
})();
