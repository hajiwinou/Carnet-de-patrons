/* Rayures (stripes) : choisis tes couleurs, règle le nombre de rangs de chaque bande et vois le motif comme un vrai swatch tricoté.
   Copie la liste ou envoie-la dans le compteur de rangs. Tout reste sur l'appareil.
   Patch 197 : sélecteur de couleur maison (ne se ferme plus tout seul sur iPhone), aperçu façon swatch avec mailles en V,
   nombre de rangs modifiable directement, s'ouvre en feuille par-dessus le projet. */
(function(g) {
  'use strict';
  var KEY = 'knitos.stripes', R = g.Rayures = g.Rayures || {};
  var S = { colors: [], seq: [], times: 2, target: 0, start: 1, ready: false };
  var PALETTE = ['#1c1c1c', '#4a4a4a', '#8a8a8a', '#d9d4c7', '#f4efe3', '#ffffff', '#b5532f', '#c8782a', '#e6a93a', '#f0d264', '#c2185b', '#8e2b45',
    '#1f2a5a', '#2d5da8', '#6fa8dc', '#3f8f87', '#6f9a5a', '#2f5d3a', '#f2b8c6', '#d9a7d6', '#8c6bb1', '#caa98a', '#7b5a46', '#e8cfc2'];
  function uid() { return 'c' + Math.random().toString(36).slice(2, 7); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function host() { try { return g.knStripeHost ? g.knStripeHost() : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ colors: S.colors, seq: S.seq, times: S.times, target: S.target })); } catch (e) {} }
  function init() {
    if (S.ready) return; S.ready = true;
    try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && Array.isArray(j.colors) && j.colors.length) { S.colors = j.colors; S.seq = (j.seq || []).filter(function(b) { return j.colors.some(function(c) { return c.id === b.c; }); }); S.times = j.times || 1; S.target = j.target || 0; } } catch (e) {}
    if (!S.colors.length) {
      var h = host(), y = h && h.yarns && h.yarns.length ? h.yarns : null;
      S.colors = y ? y.slice(0, 6).map(function(c) { return { id: uid(), name: c.name, hex: c.hex }; }) : [{ id: uid(), name: 'Bleu marine', hex: '#1f2a5a' }, { id: uid(), name: 'Écru', hex: '#efe6d2' }, { id: uid(), name: 'Rouille', hex: '#b5532f' }];
      S.seq = [];
    }
  }
  function col(id) { return S.colors.find(function(c) { return c.id === id; }) || { name: '?', hex: '#cccccc' }; }
  function rows() {
    var one = []; S.seq.forEach(function(b) { for (var i = 0; i < b.n; i++) one.push(b.c); });
    if (!one.length) return [];
    var out = [];
    if (S.target > 0) { while (out.length < S.target && out.length < 2000) out = out.concat(one); return out.slice(0, S.target); }
    for (var t = 0; t < Math.max(1, S.times) && out.length < 2000; t++) out = out.concat(one);
    return out;
  }
  function bands(list) {
    var o = [];
    list.forEach(function(c, i) { var l = o[o.length - 1]; if (l && l.c === c) l.n++; else o.push({ c: c, from: i, n: 1 }); });
    return o;
  }
  R.bands = function() { var s = Math.max(1, S.start) - 1; return bands(rows()).map(function(b) { return { row: s + b.from, n: b.n, name: col(b.c).name, hex: col(b.c).hex }; }); };
  function line(b) { return 'Rangs ' + (b.row + 1) + (b.n > 1 ? '–' + (b.row + b.n) : '') + ' : ' + b.name + ' (' + b.n + ')'; }
  R.text = function() { init(); var b = R.bands(); return b.length ? b.map(line).join('\n') + '\nTotal : ' + b.reduce(function(a, x) { return a + x.n; }, 0) + ' rangs' : ''; };
  function lum(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); if (!m) return 1; return (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) / 255; }

  /* ---------- Aperçu façon swatch : un rang = une ligne de mailles en V ---------- */
  function swatch(list) {
    var W = 96, RH = 8, H = list.length * RH, out = '<svg class="st-sw__svg" viewBox="0 0 ' + W + ' ' + H + '" width="120" role="img" aria-label="Aperçu des rayures tricotées">' +
      '<defs><pattern id="stV" width="8" height="' + RH + '" patternUnits="userSpaceOnUse"><path d="M1 2.6 L4 7 L7 2.6" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M1 1.4 L4 5.8 L7 1.4" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></pattern></defs>';
    var bs = bands(list);
    bs.forEach(function(b) { out += '<rect x="0" y="' + b.from * RH + '" width="' + W + '" height="' + b.n * RH + '" fill="' + esc(col(b.c).hex) + '"/>'; });
    out += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#stV)"/>';
    bs.forEach(function(b) {
      var dark = lum(col(b.c).hex) < .55, y = b.from * RH + Math.min(b.n * RH, 12) / 2 + 3;
      out += '<text x="3" y="' + y + '" font-size="7" font-weight="700" fill="' + (dark ? '#fff' : '#222') + '" stroke="' + (dark ? '#000' : '#fff') + '" stroke-opacity=".35" stroke-width=".6" paint-order="stroke">' + (b.from + 1) + (b.n > 1 ? '–' + (b.from + b.n) : '') + '</text>';
    });
    return out + '</svg>';
  }

  function num(act, id, val, label) {
    return '<span class="st-num"><button type="button" class="btn small" data-st="' + act + '" data-i="' + id + '" data-d="-1" aria-label="' + label + ' : moins">−</button>' +
      '<input class="st-num__in" type="text" inputmode="numeric" data-st="' + act + 'v" data-i="' + id + '" value="' + val + '" aria-label="' + label + '">' +
      '<button type="button" class="btn small" data-st="' + act + '" data-i="' + id + '" data-d="1" aria-label="' + label + ' : plus">+</button></span>';
  }
  R.view = function() {
    init();
    var list = rows(), bs = bands(list), per = {}, h = '<div class="stack" id="stRoot">';
    list.forEach(function(c) { per[c] = (per[c] || 0) + 1; });
    h += '<p class="sub">1. Choisis tes couleurs · 2. Ajoute des bandes et règle leurs rangs · 3. Répète le motif : l’aperçu se met à jour tout seul.</p>';
    /* Aperçu en haut */
    if (list.length) {
      h += '<div class="card stack st-prev"><b>Aperçu : ' + list.length + ' rangs · ' + Math.max(0, bs.length - 1) + ' changements de couleur</b><div class="st-prev__row"><div class="st-sw">' + swatch(list) + '</div>' +
        '<div class="st-legend">' + R.bands().map(function(b) {
          return '<div class="st-legend__li"><span class="st-chip" aria-hidden="true" style="background:' + esc(b.hex) + '"></span><span>' + esc(line(b)) + '</span></div>';
        }).join('') + '</div></div>' +
        '<p class="sub">' + S.colors.filter(function(c) { return per[c.id]; }).map(function(c) { return esc(c.name) + ' : ' + per[c.id] + ' rangs (' + Math.round(per[c.id] * 100 / list.length) + ' %)'; }).join(' · ') + '</p></div>';
    } else h += '<div class="card stack st-prev"><b>Aperçu</b><p class="sub">Ajoute une bande pour voir ton swatch rayé apparaître ici.</p></div>';
    /* Motif */
    h += '<div class="card stack"><b>Mon motif de bandes</b>' +
      (S.seq.length ? S.seq.map(function(b, i) {
        var c = col(b.c);
        return '<div class="st-band"><button type="button" class="st-chip st-chip--big" data-st="pickband" data-i="' + i + '" aria-label="Changer la couleur de cette bande" style="background:' + esc(c.hex) + '"></button>' +
          '<select class="in st-band__sel" data-st="bc" data-i="' + i + '" aria-label="Couleur de la bande">' + S.colors.map(function(x) { return '<option value="' + x.id + '"' + (x.id === b.c ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
          num('n', i, b.n, 'Rangs de ' + c.name) + '<span class="st-band__rg">rgs</span>' +
          '<span class="st-band__acts"><button type="button" class="btn small" data-st="up" data-i="' + i + '" aria-label="Monter"' + (i ? '' : ' disabled') + '>▲</button><button type="button" class="btn small" data-st="down" data-i="' + i + '" aria-label="Descendre"' + (i < S.seq.length - 1 ? '' : ' disabled') + '>▼</button><button type="button" class="btn small" data-st="del" data-i="' + i + '" aria-label="Retirer la bande">✕</button></span></div>';
      }).join('') : '') +
      '<div class="st-add"><span class="sub">Ajouter une bande :</span><div class="st-add__row">' + S.colors.map(function(c) {
        return '<button type="button" class="st-addb ' + (lum(c.hex) > .55 ? 'st-addb--l' : 'st-addb--d') + '" data-st="add" data-i="' + c.id + '" aria-label="Ajouter une bande ' + esc(c.name) + '" style="background:' + esc(c.hex) + '">+ ' + esc(c.name) + '</button>';
      }).join('') + '</div></div></div>';
    /* Répéter */
    h += '<div class="card stack"><b>Répéter</b><div class="row st-rep"><span>Le motif</span>' + num('times', 0, S.times, 'Répétitions') + '<span>fois</span></div>' +
      '<label class="fl"><span class="n">…ou jusqu’au rang (laisse vide pour utiliser le nombre de fois)</span><input class="in" type="text" inputmode="numeric" data-st="target" value="' + (S.target || '') + '" placeholder="ex. 120"></label>' +
      '<label class="fl"><span class="n">Commencer au rang</span><input class="in" type="text" inputmode="numeric" data-st="start" value="' + S.start + '"></label></div>';
    /* Couleurs */
    h += '<div class="card stack"><b>Mes couleurs</b><p class="sub">Touche une pastille pour choisir la couleur.</p>' + S.colors.map(function(c) {
      return '<div class="st-col"><button type="button" class="st-chip st-chip--big" data-st="pick" data-i="' + c.id + '" aria-label="Choisir la couleur de ' + esc(c.name) + '" style="background:' + esc(c.hex) + '"></button>' +
        '<input class="in st-col__name" type="text" data-st="name" data-i="' + c.id + '" value="' + esc(c.name) + '" maxlength="24" aria-label="Nom de la couleur">' +
        '<button type="button" class="btn small" data-st="delcol" data-i="' + c.id + '" aria-label="Retirer cette couleur">✕</button></div>';
    }).join('') + (S.colors.length < 8 ? '<div class="row"><button type="button" class="btn small" data-st="addcol">+ Couleur</button>' + (host() && host().yarns && host().yarns.length ? '<button type="button" class="btn small" data-st="yarns">🧶 Prendre les fils du projet</button>' : '') + '</div>' : '') + '</div>';
    if (list.length) h += '<div class="row st-acts"><button type="button" class="btn small primary" data-st="copy">Copier la liste</button>' + (host() && host().send ? '<button type="button" class="btn small" data-st="send">➡️ Mettre dans mon compteur</button>' : '') + '<button type="button" class="btn small" data-st="reset">Tout effacer</button></div>';
    return h + '</div>';
  };
  function redraw() {
    var el = document.getElementById('stRoot'); if (!el) return;
    var y = window.scrollY, sc = el.closest('.dos-tsheet__body'), sy = sc ? sc.scrollTop : 0;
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
  function pickClose() { var el = document.getElementById('stPick'); if (el) el.remove(); P = null; }
  function pickPaint() {
    var el = document.getElementById('stPick'); if (!el || !P) return;
    var hex = hsvToHex(P.h, P.s, P.v); P.hex = hex;
    el.querySelector('.st-pick__sv').style.background = 'linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,' + hsvToHex(P.h, 1, 1) + ')';
    var k = el.querySelector('.st-pick__knob'); k.style.left = (P.s * 100) + '%'; k.style.top = ((1 - P.v) * 100) + '%'; k.style.background = hex;
    var hk = el.querySelector('.st-pick__hk'); hk.style.left = (P.h / 360 * 100) + '%'; hk.style.background = hsvToHex(P.h, 1, 1);
    el.querySelector('.st-pick__now').style.background = hex;
    var inp = el.querySelector('.st-pick__hex'); if (document.activeElement !== inp) inp.value = hex.toUpperCase();
  }
  function pickOpen(id, bandIdx) {
    init(); pickClose();
    var c = col(id), hv = hexToHsv(c.hex); P = { id: id, h: hv[0], s: hv[1], v: hv[2], hex: c.hex };
    var yarns = (host() && host().yarns) || [], el = document.createElement('div'); el.id = 'stPick'; el.className = 'st-pick';
    var sw = function(hx) { return '<button type="button" class="st-pick__sw" data-sp="sw" data-hex="' + esc(hx) + '" aria-label="Couleur ' + esc(hx) + '" style="background:' + esc(hx) + '"></button>'; };
    el.innerHTML = '<div class="st-pick__scrim" data-sp="x"></div><div class="st-pick__box" role="dialog" aria-modal="true" aria-label="Choisir une couleur">' +
      '<div class="st-pick__head"><b>' + esc(c.name) + '</b><button type="button" class="btn small" data-sp="x" aria-label="Fermer">✕</button></div>' +
      '<div class="st-pick__sv" aria-label="Nuance : touche ou glisse"><div class="st-pick__knob"></div></div>' +
      '<div class="st-pick__hue" aria-label="Teinte : touche ou glisse"><div class="st-pick__hk"></div></div>' +
      '<div class="st-pick__cur"><span class="st-pick__now"></span><input class="in st-pick__hex" type="text" maxlength="7" autocomplete="off" autocapitalize="characters" aria-label="Code couleur"></div>' +
      (yarns.length ? '<small>Fils du projet</small><div class="st-pick__grid">' + yarns.slice(0, 12).map(function(y) { return sw(y.hex); }).join('') + '</div>' : '') +
      '<small>Couleurs rapides</small><div class="st-pick__grid">' + PALETTE.map(sw).join('') + '</div>' +
      '<div class="st-pick__btns"><button type="button" class="btn" data-sp="x">Annuler</button><button type="button" class="btn primary" data-sp="ok">✓ Choisir cette couleur</button></div></div>';
    document.body.appendChild(el);
    var sv = el.querySelector('.st-pick__sv'), hue = el.querySelector('.st-pick__hue');
    function drag(node, fn) {
      node.addEventListener('pointerdown', function(e) { e.preventDefault(); try { node.setPointerCapture(e.pointerId); } catch (er) {} fn(e); });
      node.addEventListener('pointermove', function(e) { var cap = false; try { cap = node.hasPointerCapture(e.pointerId); } catch (er) {} if (cap) fn(e); });
    }
    drag(sv, function(e) { var r = sv.getBoundingClientRect(); P.s = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); P.v = 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); pickPaint(); });
    drag(hue, function(e) { var r = hue.getBoundingClientRect(); P.h = Math.max(0, Math.min(359.9, (e.clientX - r.left) / r.width * 360)); pickPaint(); });
    el.addEventListener('click', function(e) {
      var b = e.target.closest && e.target.closest('[data-sp]'); if (!b || !P) return;
      var a = b.dataset.sp;
      if (a === 'x') pickClose();
      else if (a === 'sw') { var hv2 = hexToHsv(b.dataset.hex); P.h = hv2[0]; P.s = hv2[1]; P.v = hv2[2]; pickPaint(); }
      else if (a === 'ok') { col(P.id).hex = P.hex; var hx = P.hex; pickClose(); save(); redraw(); }
    });
    el.addEventListener('input', function(e) {
      var t = e.target; if (!P || !t.classList.contains('st-pick__hex')) return;
      var v = t.value.trim(); if (v.charAt(0) !== '#') v = '#' + v;
      if (/^#[0-9a-f]{6}$/i.test(v)) { var h3 = hexToHsv(v); P.h = h3[0]; P.s = h3[1]; P.v = h3[2]; pickPaint(); }
    });
    pickPaint();
  }

  function bind() {
    if (R._b) return; R._b = true;
    document.addEventListener('click', async function(e) {
      var b = e.target.closest && e.target.closest('button[data-st]'); if (!b || !document.getElementById('stRoot')) return;
      var k = b.dataset.st, i = b.dataset.i, d = +b.dataset.d || 0;
      if (k === 'pick') { pickOpen(i); return; }
      if (k === 'pickband') { var bb = S.seq[+i]; if (bb) pickOpen(bb.c); return; }
      if (k === 'add') { var last = S.seq[S.seq.length - 1]; S.seq.push({ c: i, n: last ? last.n : 2 }); }
      else if (k === 'n') S.seq[+i].n = Math.max(1, Math.min(99, S.seq[+i].n + d));
      else if (k === 'times') { S.times = Math.max(1, Math.min(99, S.times + d)); S.target = 0; }
      else if (k === 'del') S.seq.splice(+i, 1);
      else if (k === 'up' && +i > 0) { var a = S.seq.splice(+i, 1)[0]; S.seq.splice(+i - 1, 0, a); }
      else if (k === 'down' && +i < S.seq.length - 1) { var a2 = S.seq.splice(+i, 1)[0]; S.seq.splice(+i + 1, 0, a2); }
      else if (k === 'addcol') { var nc = { id: uid(), name: 'Couleur ' + (S.colors.length + 1), hex: '#c8782a' }; S.colors.push(nc); save(); redraw(); pickOpen(nc.id); return; }
      else if (k === 'delcol') { S.colors = S.colors.filter(function(c) { return c.id !== i; }); S.seq = S.seq.filter(function(x) { return x.c !== i; }); }
      else if (k === 'yarns') { var y = host().yarns; y.slice(0, 8).forEach(function(c) { if (!S.colors.some(function(x) { return x.name === c.name && x.hex === c.hex; })) S.colors.push({ id: uid(), name: c.name, hex: c.hex }); }); S.colors = S.colors.slice(0, 8); }
      else if (k === 'reset') { S.seq = []; S.times = 2; S.target = 0; }
      else if (k === 'copy') { try { await navigator.clipboard.writeText(R.text()); toast('Liste copiée ✓'); } catch (er) { toast('Copie impossible.'); } return; }
      else if (k === 'send') { var n = host().send(R.bands()); toast(n || 'Envoyé dans le compteur ✓'); return; }
      else return;
      save(); redraw();
    });
    document.addEventListener('change', function(e) {
      var el = e.target, k = el && el.dataset && el.dataset.st; if (!k || !document.getElementById('stRoot')) return;
      if (k === 'name') col(el.dataset.i).name = el.value.trim().slice(0, 24) || 'Couleur';
      else if (k === 'bc') { if (S.seq[+el.dataset.i]) S.seq[+el.dataset.i].c = el.value; }
      else if (k === 'nv') { if (S.seq[+el.dataset.i]) S.seq[+el.dataset.i].n = Math.max(1, Math.min(99, parseInt(el.value, 10) || 1)); }
      else if (k === 'timesv') { S.times = Math.max(1, Math.min(99, parseInt(el.value, 10) || 1)); S.target = 0; }
      else if (k === 'target') S.target = Math.max(0, Math.min(2000, parseInt(el.value, 10) || 0));
      else if (k === 'start') S.start = Math.max(1, Math.min(2000, parseInt(el.value, 10) || 1));
      else return;
      save(); redraw();
    });
  }
  function toast(m) { try { var h = host(); if (h && h.toast) h.toast(m); } catch (e) {} }
  bind();
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
