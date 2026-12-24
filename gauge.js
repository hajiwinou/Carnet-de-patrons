/* Adapter un patron à ma gauge : lit l'échantillon du patron dans son texte, compare avec le mien,
   et recalcule les nombres de mailles (et de rangs) du texte. Tout reste sur l'appareil. */
(function(g) {
  'use strict';
  var G = g.knGauge = g.knGauge || {}, H = null, ST = { pid: '', pat: { sts: '', rows: '' }, me: { sts: '', rows: '' }, out: '', size: '' };
  var KEY = 'knitos.mygauge';
  function esc(x) { return H ? H.esc(x) : String(x == null ? '' : x).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(x) { var n = parseFloat(String(x).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; }
  function fmt(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }

  /* ---------- lecture du texte du patron ---------- */
  var UNIT_ST = '(?:sts?|stitch(?:es)?|mailles?|m\\.?)', UNIT_RW = '(?:rows?|rnds?|rounds?|rangs?|tours?)';
  G.readGauge = function(raw) {
    var t = String(raw || '').replace(/\s+/g, ' '), m;
    // « 22 sts and 30 rows = 10 cm », « 22 m x 30 rangs / 10 cm », « 22 sts x 30 rows in 4 inches »
    var re = new RegExp('(\\d{1,2}(?:[.,]\\d)?)\\s*' + UNIT_ST + '?\\s*(?:and|et|x|×|&|,|/)?\\s*(\\d{1,2}(?:[.,]\\d)?)\\s*' + UNIT_RW + '[^.]{0,40}?(?:=|per|in|over|sur|pour|/|:)?\\s*(10|4)\\s*(?:cm|"|in|inch)', 'i');
    var i = t.search(/gauge|tension|échantillon|swatch/i), zone = i >= 0 ? t.slice(i, i + 400) : t.slice(0, 3000);
    m = re.exec(zone) || re.exec(t);
    if (m) { var k = m[3] === '4' ? 10 / 10.16 : 1; return { sts: Math.round(num(m[1]) * k * 10) / 10, rows: Math.round(num(m[2]) * k * 10) / 10 }; }
    m = new RegExp('(\\d{1,2}(?:[.,]\\d)?)\\s*' + UNIT_ST + '[^.]{0,30}?(10|4)\\s*(?:cm|"|in)', 'i').exec(zone);
    if (m) { var k2 = m[2] === '4' ? 10 / 10.16 : 1; return { sts: Math.round(num(m[1]) * k2 * 10) / 10, rows: 0 }; }
    return null;
  };
  G.readSizes = function(raw) {
    var t = String(raw || ''), m = /\b(?:sizes?|tailles?)\b\s*[:\-–]?\s*((?:(?:XXS|XS|S|M|L|XL|2XL|3XL|4XL|5XL|\d{2,3})\s*[,/()–\-\s]*){2,12})/i.exec(t);
    if (!m) return [];
    return (m[1].match(/XXS|XS|2XL|3XL|4XL|5XL|XL|S|M|L|\d{2,3}/gi) || []).map(function(s) { return s.toUpperCase(); }).filter(function(s, i, a) { return a.indexOf(s) === i; });
  };
  /* Nombres suivis d'une unité, y compris « 144 (150) 156 sts » (une liste de tailles). */
  var SEQ = new RegExp('((?:\\d{1,4}\\s*(?:\\(\\s*\\d{1,4}\\s*\\)\\s*)*)+)(\\s*' + UNIT_ST + '|\\s*' + UNIT_RW + ')(?![\\p{L}])', 'giu');
  function scale(text, rs, rr) {
    var cnt = { st: 0, rw: 0 };
    var out = String(text || '').replace(SEQ, function(all, nums, unit, off, whole) {
      if (/gauge|tension|échantillon|swatch/i.test(whole.slice(Math.max(0, off - 40), off))) return all;
      var isSt = new RegExp('^\\s*' + UNIT_ST + '$', 'i').test(unit), f = isSt ? rs : rr;
      if (!f || f === 1) return all;
      cnt[isSt ? 'st' : 'rw']++;
      return nums.replace(/\d{1,4}/g, function(d) { var n = +d; return n < 2 ? d : String(Math.round(n * f)); }) + unit;
    });
    return { text: out, cnt: cnt };
  }
  G.scale = scale;
  G.report = function(raw) {
    var ga = G.readGauge(raw), sizes = G.readSizes(raw), total = 0, m, re = new RegExp(SEQ.source, 'giu');
    var flat = String(raw || '').replace(/\s+/g, ' ');
    while ((m = re.exec(flat))) { if (!/gauge|tension|échantillon|swatch/i.test(flat.slice(Math.max(0, m.index - 40), m.index))) total++; }
    return { gauge: ga, sizes: sizes, st: { auto: ga ? total : 0, warn: ga ? 0 : total }, status: ga ? 'échantillon lu' : 'échantillon non lu' };
  };

  /* ---------- écran ---------- */
  function pat() { return H && H.S.patterns.find(function(p) { return p.id === ST.pid; }); }
  function load() { try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.sts) ST.me = { sts: String(j.sts), rows: String(j.rows || '') }; } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'gauge.js:52'); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST.me)); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'gauge.js:53'); } }
  function ratios() {
    var ps = num(ST.pat.sts), pr = num(ST.pat.rows), ms = num(ST.me.sts), mr = num(ST.me.rows);
    return { rs: ps && ms ? ms / ps : 0, rr: pr && mr ? mr / pr : 0 };
  }
  function compute() {
    var p = pat(), r = ratios(); if (!p || !p.raw) { ST.out = ''; ST.n = null; return; }
    if (!r.rs && !r.rr) { ST.out = p.raw; ST.n = null; return; }
    var o = scale(p.raw, r.rs, r.rr); ST.out = o.text; ST.n = o.cnt;
  }
  function field(k, who, lab) { return '<label class="dos-field"><span>' + lab + '</span><input class="dos-input" type="text" inputmode="decimal" autocomplete="off" data-gau="' + who + '.' + k + '" value="' + esc(ST[who][k]) + '"></label>'; }
  G.view = function() {
    var p = pat(); if (!p) return '<p class="dos-muted">Patron introuvable.</p>';
    var back = '<button type="button" class="dos-btn dos-btn--icon" data-act="open" data-id="' + esc(p.id) + '" aria-label="Retour à la fiche">←</button>';
    var r = ratios(), h = '<div class="dos-pagehead dos-row">' + back + '<h1 class="dos-h1">Ma gauge · ' + esc(p.title) + '</h1></div><div class="stack dos-gau">';
    if (!p.raw) h += '<div class="note warn">Ce patron n’a pas de texte lisible (PDF scanné ?). Tu peux quand même comparer les deux gauges.</div>';
    h += '<section class="dos-panel"><div class="dos-panel__head"><h2 class="dos-h3">Échantillon (10 cm)</h2></div><div class="dos-panel__body stack">' +
      '<p class="dos-muted">Le patron : ' + (ST.found ? 'lu dans le texte, corrige-le si besoin.' : 'non trouvé dans le texte, écris-le.') + '</p>' +
      '<div class="dos-row dos-wrap">' + field('sts', 'pat', 'Patron : mailles') + field('rows', 'pat', 'Patron : rangs') + '</div>' +
      '<div class="dos-row dos-wrap">' + field('sts', 'me', 'Moi : mailles') + field('rows', 'me', 'Moi : rangs') + '</div>' +
      (r.rs || r.rr ? '<p><b>Mailles ×' + fmt(r.rs || 1) + '</b> · <b>rangs ×' + fmt(r.rr || 1) + '</b></p>' : '<p class="dos-muted">Remplis les 4 cases pour recalculer.</p>') +
      '</div></section>';
    if (p.raw && (r.rs || r.rr)) {
      h += '<section class="dos-panel"><div class="dos-panel__head"><h2 class="dos-h3">Texte adapté</h2></div><div class="dos-panel__body stack">' +
        '<p class="dos-muted">' + (ST.n ? ST.n.st + ' nombres de mailles et ' + ST.n.rw + ' de rangs recalculés. ' : '') + 'Arrondis : vérifie toujours avant de tricoter (surtout les augmentations et diminutions).</p>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-gau="copy">Copier le texte</button></div>' +
        '<textarea class="dos-input" readonly rows="14" aria-label="Texte adapté">' + esc(ST.out) + '</textarea></div></section>';
    }
    return h + '</div>';
  };
  G.open = function(host, pid) {
    H = host; ST.pid = pid; load(); var p = pat(), ga = p && p.raw ? G.readGauge(p.raw) : null;
    var pj = p && H.S.projects && H.S.projects.find(function(x) { return x.gauge && x.gauge.pat && x.gauge.pat.st; });
    ST.found = !!ga; ST.pat = { sts: ga ? fmt(ga.sts) : (p && p.f && p.f.gauge && p.f.gauge.st) || '', rows: ga && ga.rows ? fmt(ga.rows) : '' };
    compute(); H.S.tab = 'gau'; H.render(); window.scrollTo(0, 0);
  };
  function init() {
    if (G._init || typeof document === 'undefined') return; G._init = true;
    document.addEventListener('input', function(e) {
      var el = e.target, k = el && el.dataset && el.dataset.gau; if (!k || k === 'copy' || !H) return;
      var a = k.split('.'); ST[a[0]][a[1]] = el.value; if (a[0] === 'me') save();
      compute(); var pos = el.selectionStart, id = k; H.render();
      var again = document.querySelector('[data-gau="' + id + '"]'); if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'gauge.js:95'); } }
    });
    document.addEventListener('click', async function(e) {
      var b = e.target.closest && e.target.closest('[data-gau="copy"]'); if (!b || !H) return;
      try { await navigator.clipboard.writeText(ST.out); H.toast('Texte copié ✓'); } catch (er) { H.toast('Copie impossible : sélectionne le texte à la main.'); }
    });
  }
  init();
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
