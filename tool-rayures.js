/* Rayures (stripes) : choisis tes couleurs, règle le nombre de rangs de chaque bande et vois le motif comme un vrai swatch tricoté.
   Copie la liste ou envoie-la dans le compteur de rangs. Tout reste sur l'appareil.
   Patch 197 : sélecteur de couleur maison (ne se ferme plus tout seul sur iPhone), aperçu façon swatch avec mailles en V,
   nombre de rangs modifiable directement, s'ouvre en feuille par-dessus le projet.
   Patch 199 : refonte visuelle — le motif EST un swatch : chaque bande est un bloc de mailles que l'on touche pour tout modifier
   (couleur en 1 appui, rangs avec −/+ ou raccourcis, monter/descendre/dupliquer/retirer), aperçu du tricot complet, styles intégrés. */
(function(g) {
  'use strict';
  var KEY = 'knitos.stripes', R = g.Rayures = g.Rayures || {};
  var S = { colors: [], designs: [], cur: 0, seq: [], times: 2, target: 0, start: 1, sel: -1, colEdit: false, ready: false };
  var PALETTE = ['#1c1c1c', '#4a4a4a', '#8a8a8a', '#d9d4c7', '#f4efe3', '#ffffff', '#b5532f', '#c8782a', '#e6a93a', '#f0d264', '#c2185b', '#8e2b45',
    '#1f2a5a', '#2d5da8', '#6fa8dc', '#3f8f87', '#6f9a5a', '#2f5d3a', '#f2b8c6', '#d9a7d6', '#8c6bb1', '#caa98a', '#7b5a46', '#e8cfc2'];
  function uid() { return 'c' + Math.random().toString(36).slice(2, 7); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function host() { try { return g.knStripeHost ? g.knStripeHost(!!ovEl) : null; } catch (e) { return null; } }
  /* Patch 203 : plusieurs options (designs). S.seq / times / target / start = l'option affichée (S.cur) ; cap() les range dans S.designs. */
  function cap() { var d = S.designs && S.designs[S.cur]; if (d) { d.seq = S.seq; d.times = S.times; d.target = S.target; d.start = S.start; } }
  function load(d) { S.seq = d.seq; S.times = d.times; S.target = d.target; S.start = d.start; }
  function save() { cap(); try { localStorage.setItem(keyOf(S.pid), JSON.stringify({ v: 2, colors: S.colors, designs: S.designs, cur: S.cur, seq: S.seq, times: S.times, target: S.target })); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:19'); } }
  function newDesign(name, seq) { return { id: uid(), name: name, seq: seq, times: 0, target: 0, start: 1 }; }
  function keyOf(pid) { return pid ? KEY + '.' + pid : KEY; }
  function general() { try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && j.colors && j.designs ? j : null; } catch (e) { return null; } }
  /* Copie les options de l'outil général (créées avant, ou hors projet) dans le projet ouvert. */
  function importGeneral() {
    var j = general(); if (!j) return;
    var map = {}, first = -1;
    j.colors.forEach(function(c) { var same = S.colors.find(function(x) { return x.name === c.name && x.hex === c.hex; }); if (!same) { same = { id: c.id, name: c.name, hex: c.hex }; S.colors.push(same); } map[c.id] = same.id; });
    cap();
    j.designs.forEach(function(d) {
      if (S.designs.some(function(x) { return x.id === d.id; })) return;
      if (first < 0) first = S.designs.length;
      S.designs.push({ id: d.id, name: d.name, seq: d.seq.filter(function(b) { return map[b.c]; }).map(function(b) { return { c: map[b.c], n: b.n }; }), times: d.times >= 0 ? d.times : 0, target: d.target || 0, start: d.start || 1 });
    });
    if (first >= 0) { S.cur = first; load(S.designs[first]); S.sel = -1; }
  }
  function q(sel) { return (ovEl || document).querySelector(sel); }
  /* Patch 286 : times = 0 et target = 0 → on répète jusqu'à la fin (réglage par défaut). L'ancien défaut « 2 fois » est converti une fois. */
  function timesOf(t, v) { t = parseInt(t, 10) || 0; return v !== 2 && t === 2 ? 0 : t; }
  function loops(d) { return !(d.target > 0) && !(d.times > 0); }
  function init(hh) {
    var h0 = hh || host(), pid = (h0 && h0.pid) || '';
    if (S.ready && S.pid === pid) return;
    S.ready = true; S.pid = pid; S.colors = []; S.designs = []; S.cur = 0; S.sel = -1; S.colEdit = false;
    try {
      var j = JSON.parse(localStorage.getItem(keyOf(pid)) || 'null');
      if (j && Array.isArray(j.colors) && j.colors.length) {
        S.colors = j.colors;
        var ok = function(sq) { return (sq || []).filter(function(b) { return j.colors.some(function(c) { return c.id === b.c; }); }).map(function(b) { return { c: b.c, n: Math.max(1, Math.min(99, parseInt(b.n, 10) || 1)) }; }); };
        if (Array.isArray(j.designs) && j.designs.length) S.designs = j.designs.map(function(d, k) { return { id: d.id || uid(), name: String(d.name || 'Option ' + (k + 1)).slice(0, 24), seq: ok(d.seq), times: timesOf(d.times, j.v), target: d.target || 0, start: d.start || 1 }; });
        else S.designs = [{ id: uid(), name: 'Option 1', seq: ok(j.seq), times: timesOf(j.times, j.v), target: j.target || 0, start: 1 }];
        S.cur = Math.max(0, Math.min(S.designs.length - 1, parseInt(j.cur, 10) || 0));
      }
    } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:32'); }
    if (!S.colors.length) {
      var h = h0, y = h && h.yarns && h.yarns.length ? h.yarns : null;
      S.colors = y ? y.slice(0, 6).map(function(c) { return { id: uid(), name: c.name, hex: c.hex }; }) : [{ id: uid(), name: 'Bleu marine', hex: '#1f2a5a' }, { id: uid(), name: 'Écru', hex: '#efe6d2' }, { id: uid(), name: 'Rouille', hex: '#b5532f' }];
      S.designs = [newDesign('Option 1', [{ c: S.colors[0].id, n: 2 }, { c: (S.colors[1] || S.colors[0]).id, n: 2 }])]; S.cur = 0;
    }
    load(S.designs[S.cur]);
  }
  function col(id) { return S.colors.find(function(c) { return c.id === id; }) || { name: '?', hex: '#cccccc' }; }
  function rowsOf(d) {
    var one = []; d.seq.forEach(function(b) { for (var i = 0; i < b.n; i++) one.push(b.c); });
    if (!one.length) return [];
    var out = [];
    if (d.target > 0) { while (out.length < d.target && out.length < 2000) out = out.concat(one); return out.slice(0, d.target); }
    for (var t = 0; t < Math.max(1, d.times || 1) && out.length < 2000; t++) out = out.concat(one);
    return out;
  }
  function rows() { return rowsOf(S); }
  /* Patch 287 : en boucle, l'aperçu montre le motif deux fois (on voit comment il s'enchaîne). */
  function preview(d) { var l = rowsOf(d); return loops(d) ? l.concat(l) : l; }
  function bands(list) {
    var o = [];
    list.forEach(function(c, i) { var l = o[o.length - 1]; if (l && l.c === c) l.n++; else o.push({ c: c, from: i, n: 1 }); });
    return o;
  }
  R.bands = function() { var s = Math.max(1, S.start) - 1; return bands(rows()).map(function(b) { return { row: s + b.from, n: b.n, name: col(b.c).name, hex: col(b.c).hex }; }); };
  function line(b) { return 'Rangs ' + (b.row + 1) + (b.n > 1 ? '–' + (b.row + b.n) : '') + ' : ' + b.name + ' (' + b.n + ')'; }
  R.text = function() { init(); var b = R.bands(); return b.length ? b.map(line).join('\n') + (loops(S) ? '\nPuis on répète jusqu’à la fin.' : '\nTotal : ' + b.reduce(function(a, x) { return a + x.n; }, 0) + ' rangs') : ''; };
  function lum(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); if (!m) return 1; return (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) / 255; }

  /* ---------- Styles (intégrés : aucun autre fichier à changer) ---------- */
  function css() {
    if (document.getElementById('rz-css')) return;
    var tile = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 20' preserveAspectRatio='none'><path d='M2 4.5 L8 16.5 L14 4.5' fill='none' stroke='#000' stroke-opacity='.24' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'/><path d='M2 3 L8 15 L14 3' fill='none' stroke='#fff' stroke-opacity='.42' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/></svg>";
    var st = document.createElement('style'); st.id = 'rz-css';
    st.textContent =
      '.rz{display:flex;flex-direction:column;gap:14px;max-width:560px;margin:0 auto}' +
      '.rz *{box-sizing:border-box}' +
      '.rz-help{margin:0;font-size:15px;line-height:1.4;opacity:.85}' +
      '.rz-card{background:var(--surface,#fff);border:2px solid rgba(0,0,0,.14);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:12px}' +
      '.rz-card h3{margin:0;font-size:18px;line-height:1.25}.rz-card h3 small{font-weight:400;opacity:.7;font-size:13px}' +
      '.rz-bands{display:flex;flex-direction:column;gap:6px}' +
      '.rz-bw{display:flex;flex-direction:column;gap:0;border-radius:14px}' +
      '.rz-band{position:relative;display:flex;align-items:center;gap:10px;width:100%;min-height:60px;padding:6px 12px;border:2px solid rgba(0,0,0,.35);border-radius:14px;cursor:pointer;font:inherit;text-align:left;touch-action:manipulation;overflow:hidden}' +
      '.rz-bw.is-sel .rz-band{outline:4px solid var(--accent,#b5305f);outline-offset:2px;border-radius:14px 14px 4px 4px}' +
      '.rz-band__rows{flex:none;min-width:44px;padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.35);color:#fff;font-size:13px;font-weight:700;text-align:center}' +
      '.rz-band__name{flex:1;min-width:0;font-size:18px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.rz-band__n{flex:none;font-size:16px;font-weight:700}' +
      '.rz-band__edit{flex:none;font-size:18px;opacity:.85}' +
      '.rz-band.is-dark{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.65)}.rz-band.is-light{color:#222;text-shadow:0 1px 2px rgba(255,255,255,.7)}' +
      '.rz-tool{display:flex;flex-direction:column;gap:12px;padding:14px;margin:0 6px;border:2px solid var(--accent,#b5305f);border-top:0;border-radius:0 0 14px 14px;background:var(--surface-alt,#f6f1ea)}' +
      '.rz-lab{font-size:14px;font-weight:700;opacity:.8;margin-bottom:-4px}' +
      '.rz-dots{display:flex;flex-wrap:wrap;gap:10px}' +
      '.rz-dot{position:relative;flex:none;width:48px;height:48px;border-radius:50%;border:2px solid rgba(0,0,0,.4);padding:0;cursor:pointer;font:inherit;font-size:22px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;touch-action:manipulation}' +
      '.rz-dot[aria-pressed=true]{box-shadow:0 0 0 3px var(--surface,#fff),0 0 0 6px var(--accent,#b5305f)}' +
      '.rz-dot.is-dark{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6)}.rz-dot.is-light{color:#222}' +
      '.rz-dot--new{background:transparent;color:inherit;border-style:dashed}' +
      '.rz-dot--lg{width:56px;height:56px}' +
      '.rz-stepper{display:flex;align-items:center;gap:8px}' +
      '.rz-stepper button{flex:none;width:56px;height:56px;border-radius:16px;border:2px solid rgba(0,0,0,.3);background:var(--surface,#fff);color:inherit;font:inherit;font-size:28px;font-weight:700;cursor:pointer;touch-action:manipulation}' +
      '.rz-stepper input{flex:1;min-width:0;max-width:110px;height:56px;border-radius:16px;border:2px solid rgba(0,0,0,.3);background:var(--surface,#fff);color:inherit;font:inherit;font-size:24px;font-weight:700;text-align:center}' +
      '.rz-stepper--sm button,.rz-stepper--sm input{height:48px}.rz-stepper--sm button{width:48px;font-size:24px}.rz-stepper--sm input{font-size:20px;max-width:90px}' +
      '.rz-quick{display:flex;flex-wrap:wrap;gap:6px}' +
      '.rz-quick button{min-width:44px;height:40px;padding:0 10px;border-radius:12px;border:2px solid rgba(0,0,0,.25);background:var(--surface,#fff);color:inherit;font:inherit;font-weight:700;cursor:pointer}' +
      '.rz-quick button[aria-pressed=true]{background:var(--accent,#b5305f);border-color:var(--accent,#b5305f);color:var(--on-accent,#fff)}' +
      '.rz-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '.rz-acts button,.rz-btn{min-height:48px;padding:0 12px;border-radius:14px;border:2px solid rgba(0,0,0,.28);background:var(--surface,#fff);color:inherit;font:inherit;font-size:16px;cursor:pointer;touch-action:manipulation}' +
      '.rz-acts button:disabled{opacity:.35}' +
      '.rz-btn--main{background:var(--accent,#b5305f);border-color:var(--accent,#b5305f);color:var(--on-accent,#fff);font-weight:700}' +
      '.rz-btn--danger{color:var(--danger,#b3261e)}' +
      '.rz-empty{padding:18px;text-align:center;border:2px dashed rgba(0,0,0,.25);border-radius:14px;opacity:.85}' +
      '.rz-seg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding:4px;border-radius:16px;background:var(--surface-alt,#f1ece4)}' +
      '.rz-seg button{min-height:48px;border-radius:12px;border:0;background:transparent;color:inherit;font:inherit;font-size:15px;cursor:pointer}' +
      '.rz-seg button[aria-pressed=true]{background:var(--accent,#b5305f);color:var(--on-accent,#fff);font-weight:700}' +
      '.rz-line{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.rz-line>span{font-size:16px}' +
      '.rz-total{font-size:15px;opacity:.85}' +
      '.rz-res{width:100%;max-width:440px;margin:0 auto;max-height:560px;overflow-y:auto;border:3px solid rgba(0,0,0,.4);border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
      '.rz-res__b{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px;font-size:13px;font-weight:700;overflow:hidden}' +
      '.rz-res__b.is-dark{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)}.rz-res__b.is-light{color:#222;text-shadow:0 1px 2px rgba(255,255,255,.8)}' +
      '.rz-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px}.rz-leg span{display:inline-flex;align-items:center;gap:6px}' +
      '.rz-leg i{width:16px;height:16px;border-radius:50%;border:1px solid rgba(0,0,0,.45);display:inline-block}' +
      '.rz-det summary{cursor:pointer;font-size:15px;min-height:40px;display:flex;align-items:center}.rz-det pre{margin:6px 0 0;white-space:pre-wrap;font:inherit;font-size:14px;line-height:1.5}' +
      '.rz-col{display:flex;align-items:center;gap:10px}' +
      '.rz-col input{flex:1;min-width:0;height:48px;padding:0 12px;border-radius:14px;border:2px solid rgba(0,0,0,.25);background:var(--surface,#fff);color:inherit;font:inherit;font-size:17px}' +
      '.rz-x{flex:none;width:48px;height:48px;border-radius:14px;border:2px solid rgba(0,0,0,.2);background:transparent;color:inherit;font-size:18px;cursor:pointer}' +
      '.rz-row{display:flex;flex-wrap:wrap;gap:8px}.rz-row .rz-btn{flex:1 1 auto}' +
      '.rz-top{align-items:stretch}' +
      '.rz-pal{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 8px}' +
      '.rz-cdot{display:flex;flex-direction:column;align-items:center;gap:4px;width:66px}.rz-cdot small{font-size:12px;line-height:1.15;text-align:center;max-width:66px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.rz-pal .rz-dot{width:56px;height:56px;font-size:26px}' +
      '.rz-link{align-self:center;min-height:44px;padding:0 14px;border:0;background:transparent;color:inherit;font:inherit;font-size:15px;text-decoration:underline;cursor:pointer}' +
      '.rz-sw{width:100%;max-width:440px;margin:0 auto}' +
      '.rz-bw{position:relative;transition:transform .15s}' +
      '.rz-bw.is-drag{z-index:5;transition:none;opacity:.95;filter:drop-shadow(0 8px 14px rgba(0,0,0,.35))}' +
      '.rz-bw.is-drag .rz-band{outline:4px solid var(--accent,#b5305f);outline-offset:2px}' +
      '.rz-band{padding-right:64px}' +
      '.rz-grip{position:absolute;right:0;top:0;width:58px;display:flex;align-items:center;justify-content:center;border-radius:0 14px 14px 0;background:rgba(0,0,0,.32);color:#fff;font-size:28px;line-height:1;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
      '.rz-grip:active{background:rgba(0,0,0,.5)}' +
      '.rz-hint{margin:-4px 0 0;font-size:13px;opacity:.75;text-align:center}' +
      '.rz-car{position:relative;display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding:10px calc(50% - 70px);margin:0;scrollbar-width:none;overscroll-behavior-x:contain}' +
      '.rz-car::-webkit-scrollbar{display:none}' +
      '.rz-opt{flex:none;width:140px;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 8px 10px;border-radius:16px;border:2px solid rgba(0,0,0,.18);background:var(--surface,#fff);color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;transition:transform .15s}' +
      '.rz-opt[aria-pressed=true]{border-color:var(--accent,#b5305f);box-shadow:0 0 0 3px var(--accent,#b5305f);transform:scale(1.04)}' +
      '.rz-opt__sw{display:flex;flex-direction:column;width:100%;height:128px;border-radius:10px;overflow:hidden;border:2px solid rgba(0,0,0,.35)}' +
      '.rz-opt__sw i{display:block;min-height:2px}' +
      '.rz-opt b{font-size:15px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rz-opt small{font-size:12px;opacity:.75}' +
      '.rz-opt--new{justify-content:center;height:auto;border-style:dashed;min-height:190px}.rz-opt--new span{font-size:44px;line-height:1}' +
      '.rz-dots-pg{display:flex;justify-content:center;gap:6px;margin-top:-4px}.rz-dots-pg i{width:8px;height:8px;border-radius:50%;background:rgba(0,0,0,.2)}.rz-dots-pg i.on{background:var(--accent,#b5305f)}' +
      '.rz-dname{display:flex;gap:8px;align-items:center}.rz-dname input{flex:1;min-width:0;height:48px;padding:0 12px;border-radius:14px;border:2px solid rgba(0,0,0,.25);background:var(--surface,#fff);color:inherit;font:inherit;font-size:17px;font-weight:700}' +
      '.rz-dname button{flex:none;width:48px;height:48px;border-radius:14px;border:2px solid rgba(0,0,0,.25);background:var(--surface,#fff);color:inherit;font-size:20px;cursor:pointer}' +
      '.st-pick__head input{flex:1;min-width:0;margin-right:10px;height:44px;padding:0 12px;border-radius:12px;border:2px solid rgba(0,0,0,.25);background:transparent;color:inherit;font:inherit;font-size:18px;font-weight:700}';
    document.head.appendChild(st);
  }
  function tone(hex) { return lum(hex) < .55 ? 'is-dark' : 'is-light'; }
  var ROW_H = 30, QUICK = [1, 2, 3, 4, 6, 8, 10];
  function stepper(act, i, val, label, small) {
    return '<div class="rz-stepper' + (small ? ' rz-stepper--sm' : '') + '"><button type="button" data-st="' + act + '" data-i="' + i + '" data-d="-1" aria-label="' + label + ' : moins">−</button>' +
      '<input type="text" inputmode="numeric" data-st="' + act + 'v" data-i="' + i + '" value="' + val + '" aria-label="' + label + '">' +
      '<button type="button" data-st="' + act + '" data-i="' + i + '" data-d="1" aria-label="' + label + ' : plus">+</button></div>';
  }
  function dot(c, attrs, pressed, glyph, cls) {
    return '<button type="button" class="rz-dot ' + (cls ? cls + ' ' : '') + tone(c.hex) + '" ' + attrs + ' aria-label="' + esc(c.name) + '" title="' + esc(c.name) + '" style="/*k*/background:' + esc(c.hex) + '"' + (pressed != null ? ' aria-pressed="' + pressed + '"' : '') + '>' + (glyph || '') + '</button>';
  }
  function bandTool(b, i) {
    return '<div class="rz-tool">' +
      '<div class="rz-lab">Couleur de la bande</div><div class="rz-dots">' + S.colors.map(function(c) { return dot(c, 'data-st="setc" data-i="' + i + '" data-c="' + c.id + '"', c.id === b.c, c.id === b.c ? '✓' : ''); }).join('') +
      (S.colors.length < 8 ? '<button type="button" class="rz-dot rz-dot--new" data-st="newc" data-i="' + i + '" aria-label="Nouvelle couleur">+</button>' : '') + '</div>' +
      '<div class="rz-lab">Nombre de rangs</div>' + stepper('n', i, b.n, 'Rangs de cette bande') +
      '<div class="rz-quick">' + QUICK.map(function(q) { return '<button type="button" data-st="setn" data-i="' + i + '" data-d="' + q + '" aria-pressed="' + (b.n === q) + '">' + q + '</button>'; }).join('') + '</div>' +
      '<div class="rz-acts"><button type="button" data-st="dup" data-i="' + i + '">⧉ Dupliquer</button><button type="button" data-st="del" data-i="' + i + '" class="rz-btn--danger">🗑 Retirer</button></div>' +
      '<button type="button" class="rz-btn rz-btn--main" data-st="sel" data-i="-1">✓ Terminé</button></div>';
  }
  function colEditor() {
    return S.colors.map(function(c) {
      return '<div class="rz-col">' + dot(c, 'data-st="pick" data-i="' + c.id + '"', null, '', 'rz-dot--lg') +
        '<input type="text" data-st="name" data-i="' + c.id + '" value="' + esc(c.name) + '" maxlength="24" aria-label="Nom de la couleur"><button type="button" class="rz-x" data-st="delcol" data-i="' + c.id + '" aria-label="Retirer la couleur ' + esc(c.name) + '">✕</button></div>';
    }).join('') + '<div class="rz-row">' + (host() && host().yarns && host().yarns.length ? '<button type="button" class="rz-btn" data-st="yarns">🧶 Prendre les fils du projet</button>' : '') + '</div>';
  }
  /* Patch 284 : bouton visible sous le swatch ; la nouvelle bande s'ouvre pour choisir couleur et rangs. */
  function addBtn() {
    var last = S.seq[S.seq.length - 1], k = last ? S.colors.findIndex(function(c) { return c.id === last.c; }) + 1 : 0;
    return '<button type="button" class="rz-btn rz-btn--main" data-st="add" data-i="' + S.colors[k % S.colors.length].id + '">＋ Ajouter une bande</button>';
  }
  R.view = function() {
    init(); css();
    if (S.sel >= S.seq.length) S.sel = -1;
    var list = rows(), bs = bands(list), per = {}, one = S.seq.reduce(function(a, b) { return a + b.n; }, 0), pos = 0, h = '<div class="stack rz" id="stRoot">';
    list.forEach(function(c) { per[c] = (per[c] || 0) + 1; });
    /* Options : carrousel de swatchs à faire défiler */
    cap();
    h += '<section class="rz-card"><h3>🧵 Mes options <small>· fais défiler et touche pour choisir</small></h3><div class="rz-car" id="rzCar">' + S.designs.map(function(d, k) {
      var rl = preview(d), bl = bands(rl);
      return '<button type="button" class="rz-opt" data-st="design" data-i="' + k + '" aria-pressed="' + (k === S.cur) + '" aria-label="Option ' + esc(d.name) + ', ' + rl.length + ' rangs"><span class="rz-opt__sw">' +
        (bl.length ? bl.map(function(x) { return '<i style="/*k*/flex:' + x.n + ' 1 0;background-color:' + esc(col(x.c).hex) + '"></i>'; }).join('') : '<span style="/*k*/margin:auto;font-size:12px;opacity:.6">vide</span>') + '</span><b>' + esc(d.name) + '</b><small>' + (loops(d) && rl.length ? '∞ jusqu’à la fin' : rl.length + ' rang' + (rl.length > 1 ? 's' : '')) + '</small></button>';
    }).join('') + '<button type="button" class="rz-opt rz-opt--new" data-st="newdesign" aria-label="Nouvelle option"><span>＋</span><b>Nouvelle option</b></button></div>' +
      '<div class="rz-dname"><input type="text" data-st="dname" value="' + esc(S.designs[S.cur].name) + '" maxlength="24" aria-label="Nom de l’option"><button type="button" data-st="dupdesign" aria-label="Dupliquer cette option" title="Dupliquer">⧉</button><button type="button" data-st="deldesign" aria-label="Supprimer cette option" title="Supprimer"' + (S.designs.length > 1 ? '' : ' disabled style="/*k*/opacity:.35"') + '>🗑</button></div>' + (S.pid && general() ? '<button type="button" class="rz-link" data-st="import">📥 Reprendre mes options hors projet</button>' : '') + '</section>';
    setTimeout(centerCar, 60);
    /* ① Choix des couleurs, tout en haut */
    h += '<section class="rz-card rz-top"><h3>🎨 Mes couleurs</h3><p class="rz-help">Touche une couleur pour ajouter une bande à ton swatch.</p><div class="rz-pal">' +
      S.colors.map(function(c) { return '<div class="rz-cdot">' + dot(c, 'data-st="add" data-i="' + c.id + '"', null, '+') + '<small>' + esc(c.name) + '</small></div>'; }).join('') +
      (S.colors.length < 8 ? '<div class="rz-cdot"><button type="button" class="rz-dot rz-dot--new" data-st="addnew" aria-label="Nouvelle couleur">🎨</button><small>Nouvelle</small></div>' : '') + '</div>' +
      '<button type="button" class="rz-link" data-st="coledit" aria-expanded="' + S.colEdit + '">' + (S.colEdit ? '▴ Fermer' : '✎ Modifier ou renommer mes couleurs') + '</button>' + (S.colEdit ? colEditor() : '') + '</section>';
    /* ② Le swatch du motif : grand, centré, on déplace les bandes avec le doigt */
    h += '<section class="rz-card"><h3>🧶 Mon swatch <small>· ' + one + ' rang' + (one > 1 ? 's' : '') + ' avant de répéter</small></h3>';
    if (S.seq.length) {
      h += '<div class="rz-sw"><div class="rz-bands" id="rzBands">' + S.seq.map(function(b, i) {
        var c = col(b.c), hgt = Math.max(72, Math.min(b.n * ROW_H, 300)), a = pos + 1, z = pos + b.n, sel = S.sel === i; pos += b.n;
        return '<div class="rz-bw' + (sel ? ' is-sel' : '') + '" data-bi="' + i + '"><button type="button" class="rz-band ' + tone(c.hex) + '" data-st="sel" data-i="' + i + '" aria-expanded="' + sel + '" aria-label="Modifier la bande ' + (i + 1) + ' : ' + esc(c.name) + ', ' + b.n + ' rangs" style="/*k*/height:' + hgt + 'px;background-color:' + esc(c.hex) + ';background-size:' + Math.round(ROW_H * .8) + 'px ' + ROW_H + 'px">' +
          '<span class="rz-band__rows">' + (b.n > 1 ? a + '–' + z : a) + '</span><span class="rz-band__name">' + esc(c.name) + '</span><span class="rz-band__n">' + b.n + ' rang' + (b.n > 1 ? 's' : '') + '</span></button>' +
          '<span class="rz-grip" role="button" aria-label="Déplacer la bande ' + (i + 1) + ' : garde le doigt appuyé et glisse" data-grip="' + i + '" style="/*k*/height:' + hgt + 'px">⠿</span>' + (sel ? bandTool(b, i) : '') + '</div>';
      }).join('') + '</div></div>' + addBtn() + (S.seq.length > 1 ? '<p class="rz-hint">☝️ Glisse ⠿ avec ton doigt pour changer l’ordre des bandes.</p>' : '<p class="rz-hint">☝️ Touche une bande pour changer sa couleur ou son nombre de rangs.</p>');
    } else h += '<div class="rz-empty">Aucune bande pour l’instant.<br></div>' + addBtn();
    h += '</section>';
    /* ③ Répéter */
    var toMode = S.target > 0, endMode = loops(S);
    h += '<section class="rz-card"><h3>🔁 Répéter le motif</h3><div class="rz-seg" role="group" aria-label="Façon de répéter"><button type="button" data-st="mode" data-v="end" aria-pressed="' + endMode + '">Jusqu’à la fin</button><button type="button" data-st="mode" data-v="times" aria-pressed="' + (!toMode && !endMode) + '">Un nombre de fois</button><button type="button" data-st="mode" data-v="to" aria-pressed="' + toMode + '">Jusqu’à un rang</button></div>';
    if (endMode) h += '<div class="rz-total">∞ Le motif se répète tant que tu tricotes.</div>';
    else if (toMode) h += '<div class="rz-line"><span>Tricoter jusqu’au rang</span></div>' + stepper('tgt', 0, S.target, 'Dernier rang');
    else h += '<div class="rz-line"><span>Le motif est tricoté</span></div>' + stepper('times', 0, S.times, 'Nombre de répétitions') + '<div class="rz-total">× fois → ' + list.length + ' rang' + (list.length > 1 ? 's' : '') + ' au total</div>';
    h += '<div class="rz-line"><span>Je commence au rang</span></div>' + stepper('st0', 0, S.start, 'Rang de départ', true) + '</section>';
    /* Résumé simple (plus de grande boite d'aperçu) : légende + liste rang par rang, dans la carte « Répéter » */
    if (list.length) {
      var legend = '<div class="rz-leg">' + S.colors.filter(function(c) { return per[c.id]; }).map(function(c) { return '<span><i style="/*k*/background:' + esc(c.hex) + '"></i>' + esc(c.name) + ' : ' + per[c.id] + ' (' + Math.round(per[c.id] * 100 / list.length) + ' %)</span>'; }).join('') + '</div>' +
        '<details class="rz-det"><summary>📋 Voir la liste rang par rang</summary><pre>' + esc(R.text()) + '</pre></details>';
      h = h.replace(/<\/section>$/, legend + '</section>');
    }
    if (list.length) h += '<div class="rz-row"><button type="button" class="rz-btn rz-btn--main" data-st="copy">📋 Copier la liste</button>' + (host() && host().send ? '<button type="button" class="rz-btn" data-st="send">➡️ Mettre dans mon compteur</button>' : '') + '<button type="button" class="rz-btn rz-btn--danger" data-st="reset">Tout effacer</button></div>';
    return h + '</div>';
  };
  function scroller(el) { for (var n = el.parentElement; n; n = n.parentElement) { var o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return n; } return null; }
  function redraw() {
    var el = q('#stRoot'); if (!el) return;
    var y = window.scrollY, sc = scroller(el), sy = sc ? sc.scrollTop : 0;
    el.outerHTML = R.view(); window.scrollTo(0, y); if (sc) sc.scrollTop = sy;
  }

  /* ---------- Sélecteur de couleur maison (carré + teinte + pastilles + code) ---------- */
  function hexToHsv(hex) {
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); if (!m) return [30, .7, .9];
    var r = parseInt(m[1], 16) / 255, gg = parseInt(m[2], 16) / 255, b = parseInt(m[3], 16) / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn, h = 0;
    if (d) { h = mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4; h *= 60; if (h < 0) h += 360; }
    return [h, mx ? d / mx : 0, mx];
  }
  function hsvToHex(h, s, v) {
    var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r = 0, gg = 0, b = 0;
    if (h < 60) { r = c; gg = x; } else if (h < 120) { r = x; gg = c; } else if (h < 180) { gg = c; b = x; } else if (h < 240) { gg = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    var f = function(n) { var t = Math.round((n + m) * 255).toString(16); return t.length < 2 ? '0' + t : t; };
    return '#' + f(r) + f(gg) + f(b);
  }
  var P = null;
  function pickClose(cancel) { if (cancel && P && P.undo) { P.undo(); save(); redraw(); } var el = document.getElementById('stPick'); if (el) el.remove(); P = null; }
  function pickPaint() {
    var el = document.getElementById('stPick'); if (!el || !P) return;
    var hex = hsvToHex(P.h, P.s, P.v); P.hex = hex;
    el.querySelector('.st-pick__sv').style.background = 'linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,' + hsvToHex(P.h, 1, 1) + ')';
    var k = el.querySelector('.st-pick__knob'); k.style.left = (P.s * 100) + '%'; k.style.top = ((1 - P.v) * 100) + '%'; k.style.background = hex;
    var hk = el.querySelector('.st-pick__hk'); hk.style.left = (P.h / 360 * 100) + '%'; hk.style.background = hsvToHex(P.h, 1, 1);
    el.querySelector('.st-pick__now').style.background = hex;
    var inp = el.querySelector('.st-pick__hex'); if (document.activeElement !== inp) inp.value = hex.toUpperCase();
  }
  function pickOpen(id, undo) {
    init(); pickClose();
    var c = col(id), hv = hexToHsv(c.hex); P = { id: id, h: hv[0], s: hv[1], v: hv[2], hex: c.hex, undo: undo || null };
    var yarns = (host() && host().yarns) || [], el = document.createElement('div'); el.id = 'stPick'; el.className = 'st-pick';
    var sw = function(hx) { return '<button type="button" class="st-pick__sw" data-sp="sw" data-hex="' + esc(hx) + '" aria-label="Couleur ' + esc(hx) + '" style="/*k*/background:' + esc(hx) + '"></button>'; };
    el.innerHTML = '<div class="st-pick__scrim" data-sp="x"></div><div class="st-pick__box" role="dialog" aria-modal="true" aria-label="Choisir une couleur">' +
      '<div class="st-pick__head"><input type="text" class="st-pick__name" maxlength="24" value="' + esc(c.name) + '" aria-label="Nom de la couleur"><button type="button" class="btn small" data-sp="x" aria-label="Fermer">✕</button></div>' +
      '<div class="st-pick__sv" aria-label="Nuance : touche ou glisse"><div class="st-pick__knob"></div></div>' +
      '<div class="st-pick__hue" aria-label="Teinte : touche ou glisse"><div class="st-pick__hk"></div></div>' +
      '<div class="st-pick__cur"><span class="st-pick__now"></span><input class="in st-pick__hex" type="text" maxlength="7" autocomplete="off" autocapitalize="characters" aria-label="Code couleur"></div>' +
      (yarns.length ? '<small>Fils du projet</small><div class="st-pick__grid">' + yarns.slice(0, 12).map(function(y) { return sw(y.hex); }).join('') + '</div>' : '') +
      '<small>Couleurs rapides</small><div class="st-pick__grid">' + PALETTE.map(sw).join('') + '</div>' +
      '<div class="st-pick__btns"><button type="button" class="btn" data-sp="x">Annuler</button><button type="button" class="btn primary" data-sp="ok">✓ Choisir cette couleur</button></div></div>';
    document.body.appendChild(el);
    var sv = el.querySelector('.st-pick__sv'), hue = el.querySelector('.st-pick__hue');
    function drag(node, fn) {
      node.addEventListener('pointerdown', function(e) { e.preventDefault(); try { node.setPointerCapture(e.pointerId); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:260'); } fn(e); });
      node.addEventListener('pointermove', function(e) { var cap = false; try { cap = node.hasPointerCapture(e.pointerId); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:261'); } if (cap) fn(e); });
    }
    drag(sv, function(e) { var r = sv.getBoundingClientRect(); P.s = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); P.v = 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); pickPaint(); });
    drag(hue, function(e) { var r = hue.getBoundingClientRect(); P.h = Math.max(0, Math.min(359.9, (e.clientX - r.left) / r.width * 360)); pickPaint(); });
    el.addEventListener('click', function(e) {
      var b = e.target.closest && e.target.closest('[data-sp]'); if (!b || !P) return;
      var a = b.dataset.sp;
      if (a === 'x') pickClose(true);
      else if (a === 'sw') { var hv2 = hexToHsv(b.dataset.hex); P.h = hv2[0]; P.s = hv2[1]; P.v = hv2[2]; pickPaint(); }
      else if (a === 'ok') { var cc = col(P.id), nm = el.querySelector('.st-pick__name'); cc.hex = P.hex; if (nm && nm.value.trim()) cc.name = nm.value.trim().slice(0, 24); P.undo = null; pickClose(); save(); redraw(); }
    });
    el.addEventListener('input', function(e) {
      var t = e.target; if (!P || !t.classList.contains('st-pick__hex')) return;
      var v = t.value.trim(); if (v.charAt(0) !== '#') v = '#' + v;
      if (/^#[0-9a-f]{6}$/i.test(v)) { var h3 = hexToHsv(v); P.h = h3[0]; P.s = h3[1]; P.v = h3[2]; pickPaint(); }
    });
    pickPaint();
  }

  /* ---------- Déplacer une bande avec le doigt (poignée ⠿) ---------- */
  function dragStart(ev, idx) {
    var root = q('#rzBands'); if (!root) return;
    ev.preventDefault();
    root.querySelectorAll('.rz-tool').forEach(function(t) { t.remove(); });
    var ws = [].slice.call(root.querySelectorAll('.rz-bw')); ws.forEach(function(w) { w.classList.remove('is-sel'); });
    var me = ws[idx], grip = ev.target.closest('.rz-grip'); if (!me || !grip) return;
    var rects = ws.map(function(w) { return w.getBoundingClientRect(); }), gap = ws.length > 1 ? Math.max(0, rects[1].top - rects[0].bottom) : 6,
      hh = rects[idx].height + gap, sc = scroller(root), sc0 = sc ? sc.scrollTop : 0, w0 = window.scrollY, y0 = ev.clientY, lastY = y0, to = idx, timer = null;
    try { grip.setPointerCapture(ev.pointerId); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:289'); }
    me.classList.add('is-drag'); try { navigator.vibrate && navigator.vibrate(12); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:290'); }
    function upd() {
      var dy = lastY - y0 + ((sc ? sc.scrollTop : 0) - sc0) + (window.scrollY - w0);
      me.style.transform = 'translateY(' + dy + 'px)';
      to = 0; ws.forEach(function(w, j) { if (j !== idx && rects[j].top + rects[j].height / 2 < rects[idx].top + rects[idx].height / 2 + dy) to++; });
      ws.forEach(function(w, j) { if (j === idx) return; w.style.transform = j < idx && j >= to ? 'translateY(' + hh + 'px)' : j > idx && j <= to ? 'translateY(' + (-hh) + 'px)' : ''; });
    }
    function edge() {
      var v = lastY < 80 ? -14 : lastY > innerHeight - 90 ? 14 : 0; if (!v) return;
      if (sc && sc.scrollHeight > sc.clientHeight) sc.scrollTop += v; else window.scrollBy(0, v);
      upd();
    }
    function move(e) { lastY = e.clientY; upd(); }
    function end(cancel) {
      grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', cn); clearInterval(timer);
      if (!cancel && to !== idx) { var it = S.seq.splice(idx, 1)[0]; S.seq.splice(to, 0, it); S.sel = -1; save(); try { navigator.vibrate && navigator.vibrate(8); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:305'); } }
      redraw();
    }
    function up() { end(false); } function cn() { end(true); }
    grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', cn);
    timer = setInterval(edge, 30); upd();
  }

  var carT = null;
  function centerCar() {
    var car = q('#rzCar'); if (!car) return;
    var c = car.querySelector('.rz-opt[aria-pressed=true]'); if (!c) return;
    R._lock = Date.now() + 500; car.style.scrollSnapType = 'none';
    car.scrollLeft = c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2;
    setTimeout(function() { car.style.scrollSnapType = ''; }, 60);
  }
  function carScroll(car) {
    if (Date.now() < (R._lock || 0)) return;
    var mid = car.scrollLeft + car.clientWidth / 2, best = -1, bd = 1e9;
    [].forEach.call(car.querySelectorAll('.rz-opt'), function(c, k) { var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
    if (best >= 0 && best < S.designs.length && best !== S.cur) { cap(); S.cur = best; load(S.designs[best]); S.sel = -1; save(); redraw(); }
  }
  function bind() {
    if (R._b) return; R._b = true;
    document.addEventListener('pointerdown', function(e) { var g = e.target.closest && e.target.closest('.rz-grip'); if (g && document.getElementById('stRoot')) dragStart(e, +g.dataset.grip); });
    document.addEventListener('scroll', function(e) { var car = e.target; if (!car || car.id !== 'rzCar') return; clearTimeout(carT); carT = setTimeout(function() { carScroll(car); }, 170); }, true);
    document.addEventListener('contextmenu', function(e) { if (e.target.closest && e.target.closest('.rz-grip')) e.preventDefault(); });
    document.addEventListener('click', async function(e) {
      var b = e.target.closest && e.target.closest('button[data-st]'); if (!b || !document.getElementById('stRoot')) return;
      init();
      var k = b.dataset.st, i = b.dataset.i, d = +b.dataset.d || 0;
      if (k === 'import') { importGeneral(); save(); redraw(); return; }
      if (k === 'pick') { pickOpen(i); return; }
      if (k === 'design') { cap(); S.cur = +i; load(S.designs[S.cur]); S.sel = -1; save(); redraw(); return; }
      if (k === 'newdesign') { cap(); var nd = newDesign('Option ' + (S.designs.length + 1), [{ c: S.colors[0].id, n: 2 }, { c: (S.colors[1] || S.colors[0]).id, n: 2 }]); S.designs.push(nd); S.cur = S.designs.length - 1; load(nd); S.sel = -1; save(); redraw(); return; }
      if (k === 'dupdesign') { cap(); var cd = S.designs[S.cur], dd = { id: uid(), name: (cd.name + ' (copie)').slice(0, 24), seq: cd.seq.map(function(x) { return { c: x.c, n: x.n }; }), times: cd.times, target: cd.target, start: cd.start }; S.designs.splice(S.cur + 1, 0, dd); S.cur++; load(dd); S.sel = -1; save(); redraw(); return; }
      if (k === 'deldesign') { if (S.designs.length < 2) return; if (!window.confirm('Supprimer l’option « ' + S.designs[S.cur].name + ' » ?')) return; S.designs.splice(S.cur, 1); S.cur = Math.max(0, S.cur - 1); load(S.designs[S.cur]); S.sel = -1; save(); redraw(); return; }
      if (k === 'coledit') { S.colEdit = !S.colEdit; redraw(); return; }
      if (k === 'sel') { S.sel = +i < 0 || S.sel === +i ? -1 : +i; redraw(); return; }
      if (k === 'mode') { if (b.dataset.v === 'to') { if (!(S.target > 0)) S.target = Math.max(1, rows().length); } else { S.target = 0; S.times = b.dataset.v === 'end' ? 0 : S.times || 2; } }
      else if (k === 'setc') { if (S.seq[+i]) S.seq[+i].c = b.dataset.c; }
      else if (k === 'setn') { if (S.seq[+i]) S.seq[+i].n = d; }
      else if (k === 'newc' || k === 'addnew' || k === 'addcol') {
        var nc = { id: uid(), name: 'Couleur ' + (S.colors.length + 1), hex: '#c8782a' }, undo;
        S.colors.push(nc);
        if (k === 'newc') { var bn = S.seq[+i], prev = bn && bn.c; if (bn) bn.c = nc.id; undo = function() { S.colors = S.colors.filter(function(c) { return c.id !== nc.id; }); if (bn && bn.c === nc.id) bn.c = prev; }; }
        else if (k === 'addnew') { var lb = S.seq[S.seq.length - 1], nb = { c: nc.id, n: lb ? lb.n : 2 }; S.seq.push(nb); S.sel = S.seq.length - 1; undo = function() { S.colors = S.colors.filter(function(c) { return c.id !== nc.id; }); S.seq = S.seq.filter(function(x) { return x !== nb; }); S.sel = -1; }; }
        else undo = function() { S.colors = S.colors.filter(function(c) { return c.id !== nc.id; }); };
        save(); redraw(); pickOpen(nc.id, undo); return;
      }
      else if (k === 'add') { var last = S.seq[S.seq.length - 1]; S.seq.push({ c: i, n: last ? last.n : 2 }); S.sel = S.seq.length - 1; }
      else if (k === 'dup') { var src = S.seq[+i]; if (src) { S.seq.splice(+i + 1, 0, { c: src.c, n: src.n }); S.sel = +i + 1; } }
      else if (k === 'n') S.seq[+i].n = Math.max(1, Math.min(99, S.seq[+i].n + d));
      else if (k === 'times') { S.times = Math.max(1, Math.min(99, S.times + d)); S.target = 0; }
      else if (k === 'tgt') S.target = Math.max(1, Math.min(2000, S.target + d));
      else if (k === 'st0') S.start = Math.max(1, Math.min(2000, S.start + d));
      else if (k === 'del') { S.seq.splice(+i, 1); S.sel = -1; }
      else if (k === 'up' && +i > 0) { var a = S.seq.splice(+i, 1)[0]; S.seq.splice(+i - 1, 0, a); S.sel = +i - 1; }
      else if (k === 'down' && +i < S.seq.length - 1) { var a2 = S.seq.splice(+i, 1)[0]; S.seq.splice(+i + 1, 0, a2); S.sel = +i + 1; }
      else if (k === 'delcol') { S.colors = S.colors.filter(function(c) { return c.id !== i; }); cap(); S.designs.forEach(function(d) { d.seq = d.seq.filter(function(x) { return x.c !== i; }); }); load(S.designs[S.cur]); S.sel = -1; }
      else if (k === 'yarns') { var y = host().yarns; y.slice(0, 8).forEach(function(c) { if (!S.colors.some(function(x) { return x.name === c.name && x.hex === c.hex; })) S.colors.push({ id: uid(), name: c.name, hex: c.hex }); }); S.colors = S.colors.slice(0, 8); }
      else if (k === 'reset') { S.seq = []; S.times = 0; S.target = 0; S.sel = -1; }
      else if (k === 'copy') { try { await navigator.clipboard.writeText(R.text()); toast('Liste copiée ✓'); } catch (er) { toast('Copie impossible.'); } return; }
      else if (k === 'send') { var full = R.bands().length, n = sendTo(host()); toast(n || 'Envoyé dans le compteur ✓'); if (full) closeOv(); return; }
      else if (k === 'ovx') { closeOv(); return; }
      else return;
      save(); redraw();
    });
    document.addEventListener('change', function(e) {
      var el = e.target, k = el && el.dataset && el.dataset.st; if (!k || !document.getElementById('stRoot')) return;
      init();
      if (k === 'dname') S.designs[S.cur].name = el.value.trim().slice(0, 24) || 'Option ' + (S.cur + 1);
      else if (k === 'name') col(el.dataset.i).name = el.value.trim().slice(0, 24) || 'Couleur';
      else if (k === 'bc') { if (S.seq[+el.dataset.i]) S.seq[+el.dataset.i].c = el.value; }
      else if (k === 'nv') { if (S.seq[+el.dataset.i]) S.seq[+el.dataset.i].n = Math.max(1, Math.min(99, parseInt(el.value, 10) || 1)); }
      else if (k === 'timesv') { S.times = Math.max(1, Math.min(99, parseInt(el.value, 10) || 1)); S.target = 0; }
      else if (k === 'tgtv') S.target = Math.max(1, Math.min(2000, parseInt(el.value, 10) || 1));
      else if (k === 'st0v') S.start = Math.max(1, Math.min(2000, parseInt(el.value, 10) || 1));
      else if (k === 'target') S.target = Math.max(0, Math.min(2000, parseInt(el.value, 10) || 0));
      else if (k === 'start') S.start = Math.max(1, Math.min(2000, parseInt(el.value, 10) || 1));
      else return;
      save(); redraw();
    });
  }
  var ovEl = null;
  function sendTo(h) { return h.send(R.bands(), S.colors.map(function(c) { return c.name; }), { loop: loops(S), hex: S.colors.reduce(function(o, c) { o[c.name.slice(0, 24)] = c.hex; return o; }, {}) }); }
  /* Patch 286 : les options du projet en aperçu dans le compteur, ajoutées en un toucher. */
  function counterHost() { try { return g.knStripeHost ? g.knStripeHost(true) : null; } catch (e) { return null; } }
  R.options = function() {
    init(counterHost()); cap();
    return S.designs.map(function(d) { var l = rowsOf(d); return { name: d.name, rows: l.length, loop: loops(d), bands: bands(preview(d)).map(function(b) { return { n: b.n, hex: col(b.c).hex }; }) }; });
  };
  R.addOption = function(k, startRow) {
    var h = counterHost(); init(h); if (!h || !S.designs[k]) return;
    cap(); S.cur = k; load(S.designs[k]); S.start = Math.max(1, startRow || 1); S.sel = -1; save();
    toast(sendTo(h));
  };
  function closeOv() { document.querySelectorAll('#stOv').forEach(function(x) { x.remove(); }); ovEl = null; } /* patch 293 : ferme aussi les doublons */
  /* Plein écran depuis le compteur : « Mettre dans mon compteur » commence au rang demandé. */
  R.openOverlay = function(startRow) {
    closeOv();
    ovEl = document.createElement('div'); init(); S.start = Math.max(1, startRow || 1); cap(); S.designs.forEach(function(d) { d.start = S.start; }); css();
    ovEl.id = 'stOv'; ovEl.setAttribute('role', 'dialog'); ovEl.setAttribute('aria-modal', 'true'); ovEl.setAttribute('aria-label', 'Rayures');
    ovEl.style.cssText = 'position:fixed;inset:0;z-index:100000;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--bg,Canvas);color:var(--fg,CanvasText);padding:calc(env(safe-area-inset-top) + 8px) 14px calc(env(safe-area-inset-bottom) + 24px)';
    ovEl.innerHTML = '<div class="row" style="/*k*/position:sticky;top:0;z-index:6;background:var(--bg,Canvas);align-items:center;justify-content:space-between;gap:8px;padding:6px 0;margin-bottom:8px"><b style="/*k*/font-size:1.2rem;flex:1">🎨 Rayures</b><button type="button" class="rz-btn rz-btn--main" data-st="send">＋ Ajouter</button><button type="button" class="btn" data-st="ovx" style="/*k*/min-height:44px">✕ Fermer</button></div>' + R.view();
    document.body.appendChild(ovEl);
  };
  function toast(m) { try { var h = host(); if (h && h.toast) h.toast(m); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rayures.js:396'); } }
  if (!g.__rzBound) { g.__rzBound = true; bind(); } /* patch 293 : un seul jeu d'écouteurs si le script est chargé deux fois */
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
