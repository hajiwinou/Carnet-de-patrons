/* Mes mesures : guide plein écran, une mesure à la fois (image + consigne courte), sauvegarde sur l'appareil. */
(function(g) {
  'use strict';
  var KEY = 'knitos.measures', M = g.Mesures = g.Mesures || {}, i = 0, vals = {}, ov = null;
  /* Silhouette de face + repère rouge de la mesure. Coordonnées : viewBox 0 0 120 150 */
  var BODY = '<g fill="none" stroke="#8a8a8a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="60" cy="18" r="11"/><path d="M55 29v7M65 29v7M55 36L32 42Q24 45 22 56L17 100M65 36L88 42Q96 45 98 56L103 100M32 42L35 90Q37 104 34 118L32 146M88 42L85 90Q83 104 86 118L88 146M35 90Q60 96 85 90M34 118Q60 124 86 118"/></g>';
  var R = 'stroke="#e11d48" stroke-width="2.6" fill="none" stroke-linecap="round"', D = R + ' stroke-dasharray="4 3"';
  function ring(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" ' + D + '/>'; }
  function seg(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" ' + R + '/><circle cx="' + x1 + '" cy="' + y1 + '" r="2.6" fill="#e11d48"/><circle cx="' + x2 + '" cy="' + y2 + '" r="2.6" fill="#e11d48"/>'; }
  var ST = [
    ['tete', 'Tour de tête', 'Mètre au-dessus des sourcils et des oreilles, au point le plus large.', ring(60, 15, 13, 3.5)],
    ['cou', 'Tour de cou', 'À la base du cou, mètre souple, un doigt d’aisance.', ring(60, 34, 7, 2.5)],
    ['epaules', 'Largeur d’épaules', 'Dans le dos, d’un bout d’épaule à l’autre.', seg(30, 42, 90, 42)],
    ['poitrine', 'Tour de poitrine', 'Autour de la partie la plus forte, mètre bien horizontal, bras relâchés.', ring(60, 62, 27, 4)],
    ['taille', 'Tour de taille', 'Au creux naturel de la taille, sans serrer.', ring(60, 90, 24, 3.5)],
    ['hanches', 'Tour de hanches', 'Autour de la partie la plus large des hanches.', ring(60, 116, 27, 4)],
    ['dos', 'Longueur dos', 'De la bosse de la nuque jusqu’à la taille.', seg(60, 36, 60, 90)],
    ['emmanchure', 'Hauteur d’emmanchure', 'Du haut de l’épaule jusque sous l’aisselle.', seg(90, 42, 86, 66)],
    ['bras', 'Tour de bras', 'Autour du haut du bras, à l’endroit le plus large.', ring(94, 58, 6, 2)],
    ['poignet', 'Tour de poignet', 'Autour du poignet, au-dessus de l’os.', ring(102, 96, 5, 1.8)],
    ['manche', 'Longueur de manche', 'Du bout de l’épaule au poignet, bras légèrement plié.', seg(90, 42, 102, 98)],
    ['total', 'Longueur totale voulue', 'Du haut de l’épaule jusqu’à l’endroit où le pull doit finir.', seg(48, 38, 48, 128)]
  ];
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { v: {}, d: '' }; } catch (e) { return { v: {}, d: '' }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify({ v: vals, d: d || load().d || '' })); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-mesures.js:25'); } }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { try { g.AtelierBridge.toast(m); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-mesures.js:27'); } }
  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 && n < 400 ? Math.round(n * 10) / 10 : 0; }
  function fmt(n) { return String(n).replace('.', ','); }
  function list(v) { return ST.filter(function(s) { return v[s[0]]; }).map(function(s) { return s[1] + ' : ' + fmt(v[s[0]]) + ' cm'; }).join('\n'); }

  M.view = function() {
    var d = load(), n = ST.filter(function(s) { return d.v[s[0]]; }).length;
    return '<div class="stack" id="msRoot"><p class="sub">Un guide plein écran, une mesure à la fois, avec une image. Tes mesures restent sur cet appareil.</p>' +
      (n ? '<div class="card stack"><b>Mes mesures' + (d.d ? ' · ' + esc(d.d) : '') + '</b>' + ST.map(function(s) { return d.v[s[0]] ? '<div class="row" style="/*k*/justify-content:space-between"><span>' + esc(s[1]) + '</span><b>' + fmt(d.v[s[0]]) + ' cm</b></div>' : ''; }).join('') +
        '<div class="row" style="/*k*/gap:8px;flex-wrap:wrap"><button type="button" class="btn small" data-ms="copy">Copier</button></div></div>' : '<div class="card"><p class="sub">Pas encore de mesures.</p></div>') +
      '<button type="button" class="btn primary" data-ms="start" style="/*k*/min-height:48px">' + (n ? 'Refaire / modifier mes mesures' : 'Prendre mes mesures') + ' →</button></div>';
  };
  function draw() {
    var s = ST[i], last = i === ST.length, h;
    if (last) {
      h = '<div class="ms-body"><h2>Récap ✨</h2><div class="ms-list">' + ST.map(function(t) { return '<div><span>' + esc(t[1]) + '</span><b>' + (vals[t[0]] ? fmt(vals[t[0]]) + ' cm' : '—') + '</b></div>'; }).join('') + '</div></div>' +
        '<div class="ms-foot"><button type="button" data-ms="prev">←</button><button type="button" data-ms="copy">Copier</button><button type="button" class="ms-pri" data-ms="done">Enregistrer ✓</button></div>';
    } else {
      h = '<div class="ms-body"><svg viewBox="0 0 120 150" role="img" aria-label="' + esc(s[1]) + '">' + BODY + s[3] + '</svg><h2>' + esc(s[1]) + '</h2><p>' + esc(s[2]) + '</p>' +
        '<label class="ms-in"><input id="msIn" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="' + (vals[s[0]] ? fmt(vals[s[0]]) : '') + '" aria-label="' + esc(s[1]) + ' en cm"><span>cm</span></label></div>' +
        '<div class="ms-foot"><button type="button" data-ms="prev"' + (i ? '' : ' disabled') + '>←</button><button type="button" data-ms="skip">Passer</button><button type="button" class="ms-pri" data-ms="next">Suivant →</button></div>';
    }
    ov.innerHTML = '<div class="ms-top"><span>' + (last ? 'Terminé' : (i + 1) + ' / ' + ST.length) + '</span><button type="button" data-ms="close" aria-label="Fermer">✕</button></div><div class="ms-bar"><i style="/*k*/width:' + Math.round(i * 100 / ST.length) + '%"></i></div>' + h;
    var f = ov.querySelector('#msIn'); if (f) setTimeout(function() { try { f.focus(); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-mesures.js:50'); } }, 60);
  }
  function grab() { var f = ov && ov.querySelector('#msIn'); if (f && i < ST.length) { var n = num(f.value); if (n) vals[ST[i][0]] = n; else delete vals[ST[i][0]]; save(); } }
  function open() {
    vals = load().v || {}; i = 0;
    if (!document.getElementById('msCss')) { var st = document.createElement('style'); st.id = 'msCss'; st.textContent =
      '#msOv{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:var(--bg,Canvas);color:var(--fg,CanvasText);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);font:inherit}' +
      '#msOv .ms-top{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;font-weight:600}#msOv .ms-top button{font:inherit;font-size:22px;min-width:44px;min-height:44px;background:none;border:0;color:inherit}' +
      '#msOv .ms-bar{height:4px;background:rgba(128,128,128,.25)}#msOv .ms-bar i{display:block;height:100%;background:#e11d48;transition:width .2s}' +
      '#msOv .ms-body{flex:1;overflow-y:auto;padding:12px 20px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}#msOv svg{width:min(62vw,36vh);max-height:40vh;flex:none}' +
      '#msOv h2{margin:4px 0 0;font-size:22px}#msOv p{margin:0;max-width:30em;opacity:.8}' +
      '#msOv .ms-in{display:flex;align-items:center;gap:8px;margin-top:8px}#msOv .ms-in input{width:120px;font:inherit;font-size:28px;text-align:center;padding:8px;border-radius:12px;border:2px solid #e11d48;background:transparent;color:inherit}#msOv .ms-in span{font-size:18px}' +
      '#msOv .ms-list{width:100%;max-width:420px;text-align:left}#msOv .ms-list div{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.25)}' +
      '#msOv .ms-foot{display:flex;gap:10px;padding:12px 16px}#msOv .ms-foot button{font:inherit;min-height:50px;padding:0 16px;border-radius:14px;border:1px solid rgba(128,128,128,.5);background:none;color:inherit}#msOv .ms-foot button:disabled{opacity:.35}#msOv .ms-foot .ms-pri{flex:1;background:#e11d48;border-color:#e11d48;color:#fff;font-weight:600}';
      document.head.appendChild(st); }
    ov = document.createElement('div'); ov.id = 'msOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Prendre mes mesures');
    document.body.appendChild(ov); draw();
  }
  function close() { if (ov) { ov.remove(); ov = null; } try { var r = document.getElementById('msRoot'); if (r) r.outerHTML = M.view(); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-mesures.js:68'); } }
  function bind() {
    if (M._b) return; M._b = true;
    document.addEventListener('click', async function(e) {
      var b = e.target.closest && e.target.closest('button[data-ms]'); if (!b) return;
      var k = b.dataset.ms;
      if (k === 'start') open();
      else if (k === 'next') { grab(); i++; draw(); }
      else if (k === 'skip') { i++; draw(); }
      else if (k === 'prev') { grab(); i = Math.max(0, i - 1); draw(); }
      else if (k === 'done') { var t = new Date(); save(t.toLocaleDateString('fr-FR')); toast('Mesures enregistrées ✓'); close(); }
      else if (k === 'close') { grab(); close(); }
      else if (k === 'copy') { var d = ov ? vals : load().v; try { await navigator.clipboard.writeText(list(d)); toast('Copié ✓'); } catch (er) { toast('Copie impossible.'); } }
    });
    document.addEventListener('keydown', function(e) { if (ov && e.key === 'Enter' && e.target.id === 'msIn') { e.preventDefault(); grab(); i++; draw(); } });
  }
  bind();
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
