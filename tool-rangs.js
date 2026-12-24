/* Rangs raccourcis, version guidée : QUAND commencer, sur QUELLE largeur, combien d'allers-retours, avec un plan rang par rang. */
(function(g) {
  'use strict';
  var KEY = 'knitos.srplan', R = g.RangsR = g.RangsR || {}, S = null;
  /* start : cm à tricoter avant de commencer (par niveau) · mg : marge côté (cm) · cf : part centrale de la largeur · w : où */
  var Z = {
    bust: { l: 'Poitrine', ic: '👗', h: 'Ajoute de la longueur devant, sur la poitrine, pour que l’ourlet reste droit.', start: [3, 4, 5], mg: 2.5, cf: .35, lv: [['Petite poitrine', 2.5], ['Poitrine moyenne', 4], ['Poitrine forte', 6]], when: 'sous les aisselles', where: 'devant seulement, centré sur la poitrine' },
    back: { l: 'Dos', ic: '🔙', h: 'Ajoute de la hauteur au dos pour que le vêtement ne remonte pas derrière.', start: [0, 0, 0], mg: 2.5, cf: .5, lv: [['Dos droit', 1.5], ['Dos un peu rond', 2.5], ['Dos rond', 4]], when: 'dès que les emmanchures sont séparées', where: 'au dos, centré entre les emmanchures' },
    neck: { l: 'Encolure dos', ic: '🧣', h: 'Rehausse l’arrière du col pour qu’il ne tire pas sur la nuque.', start: [0, 0, 0], mg: 2, cf: .4, lv: [['Col plat', 1.5], ['Standard', 2.5], ['Col haut', 4]], when: 'tout au début, sous l’encolure', where: 'au dos, centré sur la nuque' },
    rear: { l: 'Fessiers', ic: '🍑', h: 'Ajoute de la longueur derrière pour que l’ourlet ne remonte pas.', start: [0, 0, 0], mg: 3, cf: .4, lv: [['Plats', 2], ['Moyens', 3.5], ['Généreux', 5]], when: 'juste sous la ceinture', where: 'au dos seulement, centré' },
    belly: { l: 'Ventre', ic: '🫧', h: 'Ajoute de la longueur devant pour que l’ourlet ne remonte pas.', start: [0, 0, 0], mg: 3, cf: .4, lv: [['Plat', 2], ['Léger', 3.5], ['Marqué', 5]], when: 'juste sous la ceinture', where: 'devant seulement, centré' }
  };
  var ORDER = ['bust', 'back', 'neck', 'rear', 'belly'];
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function host() { try { return g.knStripeHost ? g.knStripeHost() : null; } catch (e) { return null; } }
  function toast(m) { try { g.AtelierBridge.toast(m); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rangs.js:18'); } }
  function init() {
    if (S) return S;
    S = jget(KEY) || {};
    var mg = jget('knitos.mygauge') || {}, old = jget('carnet.srAdv') || {}, me = jget('knitos.measures') || {};
    if (!(S.z in Z)) S.z = 'bust';
    if (!(S.lv >= 0 && S.lv <= 2)) S.lv = 1;
    if (!(S.st10 > 0)) S.st10 = parseFloat(String(mg.sts).replace(',', '.')) || 22;
    if (!(S.r10 > 0)) S.r10 = parseFloat(String(mg.rows).replace(',', '.')) || old.r10 || 30;
    if (!(S.w > 0)) S.w = me.v && me.v.poitrine ? Math.round(me.v.poitrine / 2) : 46;
    S.cm = S.cm > 0 ? S.cm : null; S.c = S.c > 0 ? S.c : null; S.sd = S.sd >= 0 && S.sd != null && S.sd !== '' ? S.sd : null;
    return S;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-rangs.js:31'); } }
  function calc() {
    var s = init(), z = Z[s.z], cm = s.cm != null ? s.cm : z.lv[s.lv][1];
    var startCm = s.sd != null ? s.sd : z.start[s.lv];
    var F = Math.round(s.w * s.st10 / 10 / 2) * 2, m0 = Math.max(1, Math.round(z.mg * s.st10 / 10));
    var cCm = s.c != null ? s.c : Math.round(s.w * z.cf), C = Math.max(4, Math.round(cCm * s.st10 / 10 / 2) * 2);
    var rows = Math.max(2, Math.round(cm * s.r10 / 10)), P = Math.max(1, Math.round(rows / 2));
    var mEnd = Math.floor((F - C) / 2), warn = '';
    if (mEnd <= m0) { mEnd = m0 + 1; warn = 'La zone centrale est presque aussi large que le devant : réduis-la.'; }
    var margins = []; for (var k = 0; k < P; k++) margins.push(P === 1 ? m0 : m0 + Math.round(k * (mEnd - m0) / (P - 1)));
    var same = P > 1 && (mEnd - m0) < P - 1;
    return { s: s, z: z, cm: cm, startCm: startCm, startRows: Math.round(startCm * s.r10 / 10), F: F, m0: m0, C: C, cCm: cCm, rows: rows, P: P, margins: margins, real: Math.round(P * 2 * 10 / s.r10 * 10) / 10, warn: warn, same: same };
  }
  R.text = function() {
    var c = calc(), t = [];
    t.push('Rangs raccourcis — ' + c.z.l + ' : +' + fm(c.cm) + ' cm (≈ ' + c.rows + ' rangs), ' + c.P + ' aller' + (c.P > 1 ? 's' : '') + '-retour' + (c.P > 1 ? 's' : '') + '.');
    t.push('1. ' + (c.startRows ? 'Tricote ' + fm(c.startCm) + ' cm (≈ ' + c.startRows + ' rangs) ' + c.z.when + ', tout droit.' : 'Commence ' + c.z.when + '.'));
    t.push('2. Place un marqueur à chaque côté (' + c.F + ' m. entre les deux, ' + c.z.where + ').');
    c.margins.forEach(function(m, i) { t.push((3 + i) + '. Aller-retour ' + (i + 1) + ' : endroit, s’arrêter à ' + m + ' m. avant le marqueur de côté, tourner ; envers, pareil de l’autre côté, tourner.'); });
    t.push((3 + c.P) + '. Rang entier : tricote tout le tour en résolvant les points de tour.');
    t.push((4 + c.P) + '. Continue jusqu’à la longueur voulue.');
    return t.join('\n');
  };
  function stp(k, d, lab) { return '<button type="button" class="srp__s" data-sp="' + k + '" data-d="' + d + '" aria-label="' + lab + '">' + (d < 0 ? '−' : '+') + '</button>'; }
  function row(lab, k, val, unit, step, extra) { return '<div class="srp__row"><span>' + lab + (extra ? '<small>' + extra + '</small>' : '') + '</span><span class="srp__stp">' + stp(k, -step, 'Moins') + '<b>' + val + ' ' + unit + '</b>' + stp(k, step, 'Plus') + '</span></div>'; }
  R.view = function() {
    var c = calc(), s = c.s, z = c.z;
    var zs = ORDER.map(function(k) { return '<button type="button" class="srp__z" data-sp="z" data-v="' + k + '" aria-pressed="' + (s.z === k) + '"><span aria-hidden="true">' + Z[k].ic + '</span>' + Z[k].l + '</button>'; }).join('');
    var lv = z.lv.map(function(L, i) { return '<button type="button" class="srp__lv" data-sp="lv" data-v="' + i + '" aria-pressed="' + (s.cm == null && s.lv === i) + '"><b>' + L[0] + '</b><small>+' + fm(L[1]) + ' cm</small></button>'; }).join('');
    var h = '<div id="srpRoot" class="stack srp">' +
      '<div class="card stack"><b>1 · Où ?</b><div class="srp__zs">' + zs + '</div><p class="sub">' + z.h + '</p></div>' +
      '<div class="card stack"><b>2 · Combien de longueur en plus ?</b><div class="srp__lvs">' + lv + '</div>' + row('Hauteur ajoutée', 'cm', '+' + fm(c.cm), 'cm', 0.5, s.cm != null ? 'ajustée · <u data-sp="cmr" role="button">revenir au conseil</u>' : 'conseillée') + '</div>' +
      '<div class="card stack"><b>3 · Mes mesures</b>' + row('Largeur du ' + (s.z === 'bust' || s.z === 'belly' ? 'devant' : 'dos'), 'w', s.w, 'cm', 1, 'tour de poitrine ÷ 2 (pris dans « Mes mesures » si tu les as notées)') +
      row('Échantillon : mailles / 10 cm', 'st10', fm(s.st10), '', 0.5) + row('Échantillon : rangs / 10 cm', 'r10', fm(s.r10), '', 1) + '</div>' +
      '<div class="card stack"><b>4 · Réglages (déjà remplis pour toi)</b>' +
      (c.startRows || s.z === 'bust' ? row('Tricoter avant de commencer', 'sd', fm(c.startCm), 'cm', 0.5, z.when) : '') +
      row('Largeur de la zone centrale', 'c', fm(c.cCm), 'cm', 1, '≈ ' + c.C + ' mailles · plus large = plus doux, moins visible') + '</div>';
    h += '<div class="card stack srp__plan"><b>🧶 Mon plan</b><p class="srp__sum">+' + fm(c.cm) + ' cm = ≈ ' + c.rows + ' rangs · <b>' + c.P + ' aller' + (c.P > 1 ? 's' : '') + '-retour' + (c.P > 1 ? 's' : '') + '</b> · devant de ' + c.F + ' m. · centre de ' + c.C + ' m.</p>' +
      '<ol class="srp__ol"><li><b>Quand ?</b> ' + (c.startRows ? 'Tricote <b>' + fm(c.startCm) + ' cm</b> (≈ ' + c.startRows + ' rangs) ' + z.when + ', tout droit. Puis commence.' : 'Commence <b>' + z.when + '</b>.') + '</li>' +
      '<li><b>Marqueurs :</b> un à chaque côté. Entre eux : <b>' + c.F + ' m.</b>, ' + z.where + '.</li>' +
      '<li><b>Allers-retours :</b> chaque fois, tricote jusqu’à X m. <i>avant le marqueur de côté</i>, tourne, puis pareil de l’autre côté.<div class="srp__marg">' + c.margins.map(function(m, i) { return '<span><small>' + (i + 1) + '</small>' + m + ' m.</span>'; }).join('') + '</div>' + (c.same ? '<small class="srp__warn">Plusieurs allers-retours tournent au même endroit (zone étroite) : c’est OK, ou élargis la largeur.</small>' : '') + (c.warn ? '<small class="srp__warn">' + c.warn + '</small>' : '') + '</li>' +
      '<li><b>Rang entier :</b> tricote tout le tour en résolvant les points de tour.</li><li><b>Continue</b> jusqu’à la longueur voulue.</li></ol>' +
      '<div class="row" style="/*k*/gap:8px;flex-wrap:wrap"><button type="button" class="btn small primary" data-sp="copy">Copier le plan</button>' + (host() && host().put ? '<button type="button" class="btn small" data-sp="send">➡️ Mettre dans mon compteur</button>' : '') + '</div>' +
      '<small class="sub">Repères courants en tricot top-down. Ajuste avec ton échantillon et un essayage. Pour les épaules : utilise le calcul manuel plus bas.</small></div></div>';
    return h;
  };
  function redraw() { var el = document.getElementById('srpRoot'); if (!el) return; var y = window.scrollY; el.outerHTML = R.view(); window.scrollTo(0, y); }
  var LIM = { cm: [0.5, 15], w: [20, 80], st10: [8, 50], r10: [10, 80], sd: [0, 15], c: [4, 60] };
  function bind() {
    if (R._b) return; R._b = true;
    document.addEventListener('click', async function(e) {
      var b = e.target.closest && e.target.closest('[data-sp]'); if (!b || !document.getElementById('srpRoot')) return;
      var k = b.dataset.sp, v = b.dataset.v, d = parseFloat(b.dataset.d) || 0, s = init(), c = calc();
      if (k === 'z') { s.z = v; s.cm = null; s.sd = null; s.c = null; }
      else if (k === 'lv') { s.lv = +v; s.cm = null; s.sd = null; }
      else if (k === 'cmr') s.cm = null;
      else if (LIM[k]) { var cur = k === 'cm' ? c.cm : k === 'sd' ? c.startCm : k === 'c' ? c.cCm : s[k]; s[k] = Math.max(LIM[k][0], Math.min(LIM[k][1], Math.round((cur + d) * 10) / 10)); }
      else if (k === 'copy') { try { await navigator.clipboard.writeText(R.text()); toast('Plan copié ✓'); } catch (er) { toast('Copie impossible.'); } return; }
      else if (k === 'send') {
        var items = [], base = 0, t = calc(), n = host().put(function(row0) {
          var r = row0 + t.startRows; items.push({ row: r, codes: [], note: '', title: 'Rangs raccourcis · ' + t.z.l });
          t.margins.forEach(function(m, i) { items.push({ row: r + i * 2, codes: ['r'], note: 'Aller-retour ' + (i + 1) + ' : arrêt à ' + m + ' m. du marqueur' }); items.push({ row: r + i * 2 + 1, codes: ['r'], note: '' }); });
          items.push({ row: r + t.P * 2, codes: [], note: 'Rang entier : résous les points de tour' });
          return items;
        }); toast(n || 'Ajouté au compteur ✓'); return;
      }
      else return;
      save(); redraw();
    });
  }
  bind();
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
