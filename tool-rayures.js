/* Rayures (stripes) : agence tes couleurs en bandes, répète le motif, vois le résultat rang par rang,
   copie la liste ou envoie-la dans le compteur de rangs. Tout reste sur l'appareil. */
(function(g) {
  'use strict';
  var KEY = 'knitos.stripes', R = g.Rayures = g.Rayures || {};
  var S = { colors: [], seq: [], times: 2, target: 0, start: 1, ready: false };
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
  R.text = function() { var b = R.bands(); return b.length ? b.map(line).join('\n') + '\nTotal : ' + b.reduce(function(a, x) { return a + x.n; }, 0) + ' rangs' : ''; };

  function stepper(act, id, val, label) {
    return '<span class="row" style="gap:4px;align-items:center"><button type="button" class="btn small" data-st="' + act + '" data-i="' + id + '" data-d="-1" aria-label="' + label + ' : moins">−</button><b style="min-width:26px;text-align:center">' + val + '</b><button type="button" class="btn small" data-st="' + act + '" data-i="' + id + '" data-d="1" aria-label="' + label + ' : plus">+</button></span>';
  }
  R.view = function() {
    init();
    var list = rows(), bs = bands(list), per = {}, h = '<div class="stack" id="stRoot">';
    list.forEach(function(c) { per[c] = (per[c] || 0) + 1; });
    h += '<p class="sub">1. Choisis tes couleurs · 2. Touche une couleur pour ajouter une bande · 3. Règle le nombre de rangs et répète le motif.</p>';
    h += '<div class="card stack"><b>Mes couleurs</b>' + S.colors.map(function(c) {
      return '<div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap"><input type="color" data-st="hex" data-i="' + c.id + '" value="' + esc(c.hex) + '" aria-label="Couleur de ' + esc(c.name) + '" style="width:44px;height:40px;padding:0;border:0;background:none;flex:none">' +
        '<input class="in" type="text" data-st="name" data-i="' + c.id + '" value="' + esc(c.name) + '" maxlength="24" aria-label="Nom de la couleur" style="min-width:0;flex:1">' +
        '<button type="button" class="btn small" data-st="delcol" data-i="' + c.id + '" aria-label="Retirer cette couleur">✕</button></div>';
    }).join('') + (S.colors.length < 8 ? '<div class="row"><button type="button" class="btn small" data-st="addcol">+ Couleur</button>' + (host() && host().yarns && host().yarns.length ? '<button type="button" class="btn small" data-st="yarns">🧶 Prendre les fils du projet</button>' : '') + '</div>' : '') + '</div>';
    h += '<div class="card stack"><b>Mon motif de bandes</b><div class="row" style="gap:8px;flex-wrap:wrap">' + S.colors.map(function(c) {
      return '<button type="button" data-st="add" data-i="' + c.id + '" aria-label="Ajouter une bande ' + esc(c.name) + '" style="min-height:44px;padding:0 12px;border-radius:12px;border:1px solid #888;background:' + esc(c.hex) + ';color:' + (lum(c.hex) > .55 ? '#222' : '#fff') + ';font:inherit">+ ' + esc(c.name) + '</button>';
    }).join('') + '</div>' +
      (S.seq.length ? S.seq.map(function(b, i) {
        var c = col(b.c);
        return '<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap"><span aria-hidden="true" style="width:22px;height:22px;border-radius:6px;border:1px solid #888;background:' + esc(c.hex) + ';flex:none"></span><span style="flex:1;min-width:90px">' + esc(c.name) + '</span>' + stepper('n', i, b.n, 'Rangs de ' + c.name) +
          '<button type="button" class="btn small" data-st="up" data-i="' + i + '" aria-label="Monter"' + (i ? '' : ' disabled') + '>▲</button><button type="button" class="btn small" data-st="down" data-i="' + i + '" aria-label="Descendre"' + (i < S.seq.length - 1 ? '' : ' disabled') + '>▼</button><button type="button" class="btn small" data-st="del" data-i="' + i + '" aria-label="Retirer la bande">✕</button></div>';
      }).join('') : '<p class="sub">Aucune bande : touche une couleur ci-dessus.</p>') + '</div>';
    h += '<div class="card stack"><b>Répéter</b><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><span>Le motif</span>' + stepper('times', 0, S.times, 'Répétitions') + '<span>fois</span></div>' +
      '<label class="fl"><span class="n">…ou jusqu’au rang (laisse vide pour utiliser le nombre de fois)</span><input class="in" type="text" inputmode="numeric" data-st="target" value="' + (S.target || '') + '" placeholder="ex. 120"></label>' +
      '<label class="fl"><span class="n">Commencer au rang</span><input class="in" type="text" inputmode="numeric" data-st="start" value="' + S.start + '"></label></div>';
    if (list.length) {
      var H = 150, y = 0;
      h += '<div class="card stack"><b>Résultat : ' + list.length + ' rangs · ' + Math.max(0, bs.length - 1) + ' changements de couleur</b><div class="row" style="gap:14px;align-items:flex-start;flex-wrap:nowrap">' +
        '<svg viewBox="0 0 70 ' + H + '" width="70" height="' + H + '" role="img" aria-label="Aperçu des rayures" style="flex:none;border:1px solid #888;border-radius:10px">' +
        list.map(function(c, i) { var y0 = i * H / list.length; return '<rect x="0" y="' + y0.toFixed(2) + '" width="70" height="' + (H / list.length + 0.4).toFixed(2) + '" fill="' + esc(col(c).hex) + '"/>'; }).join('') + '</svg>' +
        '<div class="stack" style="flex:1;min-width:0;max-height:260px;overflow-y:auto">' + R.bands().map(function(b) {
          return '<div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap"><span aria-hidden="true" style="width:16px;height:16px;border-radius:4px;border:1px solid #888;background:' + esc(b.hex) + ';flex:none"></span><span style="min-width:0">' + esc(line(b)) + '</span></div>';
        }).join('') + '</div></div>' +
        '<p class="sub">' + S.colors.filter(function(c) { return per[c.id]; }).map(function(c) { return esc(c.name) + ' : ' + per[c.id] + ' rangs (' + Math.round(per[c.id] * 100 / list.length) + ' %)'; }).join(' · ') + '</p>' +
        '<div class="row" style="flex-wrap:wrap;gap:8px"><button type="button" class="btn small primary" data-st="copy">Copier la liste</button>' + (host() && host().send ? '<button type="button" class="btn small" data-st="send">➡️ Mettre dans mon compteur</button>' : '') + '<button type="button" class="btn small" data-st="reset">Tout effacer</button></div></div>';
    }
    return h + '</div>';
  };
  function lum(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); if (!m) return 1; return (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) / 255; }
  function redraw(keepFocus) {
    var el = document.getElementById('stRoot'); if (!el) return;
    var y = window.scrollY, sc = el.closest('.dos-tsheet__body'), sy = sc ? sc.scrollTop : 0;
    el.outerHTML = R.view(); window.scrollTo(0, y); if (sc) sc.scrollTop = sy;
  }
  function bind() {
    if (R._b) return; R._b = true;
    document.addEventListener('click', async function(e) {
      var b = e.target.closest && e.target.closest('button[data-st]'); if (!b || !document.getElementById('stRoot')) return;
      var k = b.dataset.st, i = b.dataset.i, d = +b.dataset.d || 0;
      if (k === 'add') { var last = S.seq[S.seq.length - 1]; S.seq.push({ c: i, n: last ? last.n : 2 }); }
      else if (k === 'n') S.seq[+i].n = Math.max(1, Math.min(99, S.seq[+i].n + d));
      else if (k === 'times') { S.times = Math.max(1, Math.min(99, S.times + d)); S.target = 0; }
      else if (k === 'del') S.seq.splice(+i, 1);
      else if (k === 'up' && +i > 0) { var a = S.seq.splice(+i, 1)[0]; S.seq.splice(+i - 1, 0, a); }
      else if (k === 'down' && +i < S.seq.length - 1) { var a2 = S.seq.splice(+i, 1)[0]; S.seq.splice(+i + 1, 0, a2); }
      else if (k === 'addcol') S.colors.push({ id: uid(), name: 'Couleur ' + (S.colors.length + 1), hex: '#888888' });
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
      if (k === 'hex') col(el.dataset.i).hex = el.value;
      else if (k === 'name') col(el.dataset.i).name = el.value.trim().slice(0, 24) || 'Couleur';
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
