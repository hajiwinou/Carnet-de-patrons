/* Outils : grilles, calculettes (grids*, tools*, viewTool*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  /* dreamOS 4.4 : Tools devient l'autorité d'écriture des grilles (carnet.grids), du graphique (carnet.chart), du calculateur 3 (carnet.r3),
     du pas de rangs (carnet.rowStep) et du bloc-notes (carnet.scratchpad) quand il est engagé. Les grilles (tableau) suivent le principe de
     l'adoption du même tableau ; les valeurs d'état de l'écran (chart, r3, scratchpad) restent éditées en mémoire par app.js, mais leur ENREGISTREMENT
     passe par toolsSave(). L'écriture physique reste celle d'app.js (keep + miroir IndexedDB des grilles). Garde-fou : tests/jalon4_4. */
  function toolsStore() {
    var h = toolsHost(); if (!h || !h.store) return null;
    var g = h.store.grids; if (g.list() !== S.grids) g.adopt(S.grids, function(arr) { keep('carnet.grids', arr); IDB.put('meta_grids', JSON.stringify(arr)).catch(function() {}); });
    return h.store;
  }
  function toolsSave(key, value) { var h = toolsHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
/* @segment 2 */
  function gridsAdd(g) { var t = toolsStore(); if (t) { t.grids.addFirst(g); return; } S.grids.unshift(g); saveGrids(); }
  function gridsPatch(g, data) { var t = toolsStore(); if (t) { t.grids.patch(g, data); return; } Object.assign(g, data); saveGrids(); }
  function gridsRemoveAt(i) { var t = toolsStore(); if (t) return t.grids.removeAt(i); var r = S.grids.splice(i, 1)[0]; saveGrids(); return r; }
  function gridsInsertAt(i, g) { var t = toolsStore(); if (t) { t.grids.insertAt(i, g); return; } S.grids.splice(Math.min(i, S.grids.length), 0, g); saveGrids(); }
  function gridsReplace(next, save) { var t = toolsStore(); if (t) { t.grids.replaceAll(next, save); return; } S.grids = next; if (save) saveGrids(); }
/* @segment 3 */
  function removeGridSoft(id) {
    var gi = S.grids.findIndex(function(g) { return g.id === id; });
    if (gi < 0) return;
    var g = S.grids[gi], wasCur = S.curGrid === id;
    gridsRemoveAt(gi);
    if (wasCur) S.curGrid = null;
    deferDelete('Grille « ' + g.name + ' » supprimée.', function() {
      gridsInsertAt(Math.min(gi, S.grids.length), g);
      if (wasCur && !S.curGrid) S.curGrid = g.id;
    }, function() {});
    render();
  }
/* @segment 4 */

  /* ===== Chronomètre ===== */
  /* dreamOS 3.5 : logique du chronomètre et du compteur déléguée au module Tools quand il est engagé ; sinon code d'origine. */
  function toolsHost() { var h = window.DreamOSToolsHost; return h && h.enabled ? h : null; }
  function toolsCtx() {
    return {
      projects: S.projects, stageOf: pjStageOf,
      startProject: function(x) { setPjStage(x, 'wip'); },
      onGoalReached: function(t) { toast('Objectif de ' + t + ' rangs atteint 🎉 Vos rangs restent comptés.'); }
    };
  }
/* @segment 5 */

  function putGrid(p, target, kind, rows, src, prefix, over, used) {
    var ph = patHost(); if (ph) return ph.engine.putGrid(p, target, kind, rows, src, prefix, over, used);
    var n = 0;
    if (!src || typeof src !== 'object') return 0;
    rows.forEach(function(r) {
      var row = src[r[0]];
      if (!row || typeof row !== 'object') return;
      Object.keys(row).forEach(function(sz) {
        if (SIZES.indexOf(sz) < 0) return;
        var v = parseFloat(row[sz]);
        if (isNaN(v)) return;
        var t = target[kind][r[0]] = target[kind][r[0]] || {}, key = prefix + kind + '.' + r[0] + '.' + sz;
        if (!filled(t[sz]) || (over && p.gai[key])) {
          t[sz] = v;
          p.gai[key] = 1;
          if (used) used[sz] = 1;
          n++;
        }
      });
    });
    return n;
  }
/* @segment 6 */

  /* ============ Outils Tricot : 1) Calculateur de Rangs Raccourcis & 2) Convertisseur d'échantillon ============ */
  function computeShortRows() {
    var total = Math.max(4, parseInt(S.sr.totalSts, 10) || 60);
    var centre = Math.max(0, Math.min(total - 4, parseInt(S.sr.centreSts, 10) || 20));
    var turns = Math.max(1, Math.min(30, parseInt(S.sr.turns, 10) || 4));
    var sideSts = total - centre;
    var sideEach = Math.floor(sideSts / 2);
    var remSide = sideSts % 2;

    if (sideEach < turns) {
      return { error: 'Pas assez de mailles sur les côtés (' + sideEach + ' m. par côté) pour effectuer ' + turns + ' allers-retours. Réduisez les mailles centrales ou le nombre de tours.' };
    }

    var baseStep = Math.floor(sideEach / turns);
    var extra = sideEach % turns;
    var segments = [];
    for (var i = 0; i < turns; i++) {
      segments.push(baseStep + (i < extra ? 1 : 0));
    }

    var methodNames = {
      gSR: { name: 'Rangs raccourcis à l\'allemande (German Short Rows)', turn: 'tourner l\'ouvrage et faire une maille double (DS)', resolve: 'tricoter les 2 brins de la maille double ensemble' },
      wnt: { name: 'Enrouler et tourner (Wrap & Turn)', turn: 'enrouler la maille suivante (W&T) et tourner', resolve: 'relever le fil enroulé et le tricoter ensemble avec sa maille' },
      shadow: { name: 'Rangs raccourcis japonais / Shadow Wraps', turn: 'faire une maille jumelle (Shadow Wrap) et tourner', resolve: 'tricoter les deux boucles de la maille jumelle ensemble' }
    };
    var mInfo = methodNames[S.sr.method] || methodNames.gSR;

    var steps = [];
    var cActual = centre + remSide;
    if (S.sr.dir === 'topdown') {
      steps.push('Rang d\'installation (Endroit) : tricoter jusqu\'au marqueur central, tricoter les ' + cActual + ' mailles centrales, puis tricoter ' + segments[0] + ' m., ' + mInfo.turn + '.');
      steps.push('Rang 2 (Envers) : tricoter jusqu\'au marqueur central, tricoter les ' + cActual + ' mailles centrales, puis tricoter ' + segments[0] + ' m., ' + mInfo.turn + '.');
      var cum = segments[0];
      for (var t = 1; t < turns; t++) {
        cum += segments[t];
        steps.push('Aller-retour ' + (t + 1) + ' (Endroit) : tricoter jusqu\'au point de tour précédent, ' + mInfo.resolve + ', tricoter ' + segments[t] + ' m. supplémentaires (' + cum + ' m. depuis le centre), ' + mInfo.turn + '.');
        steps.push('Aller-retour ' + (t + 1) + ' (Envers) : tricoter jusqu\'au point de tour précédent, ' + mInfo.resolve + ', tricoter ' + segments[t] + ' m. supplémentaires (' + cum + ' m. depuis le centre), ' + mInfo.turn + '.');
      }
      steps.push('Rang de finition : tricoter jusqu\'au bout du rang en résolvant le dernier point de tour (' + mInfo.resolve + '), puis au rang suivant résoudre le dernier point de tour de l\'autre côté.');
    } else {
      var startPos = total - segments[0];
      steps.push('Rang 1 (Endroit) : tricoter ' + startPos + ' m. (laisser ' + segments[0] + ' m. non tricotées à la fin), ' + mInfo.turn + '.');
      var inner = startPos - segments[0];
      steps.push('Rang 2 (Envers) : tricoter ' + inner + ' m. (laisser ' + segments[0] + ' m. non tricotées de l\'autre côté), ' + mInfo.turn + '.');
      for (var k = 1; k < turns; k++) {
        inner -= segments[k];
        steps.push('Aller-retour ' + (k + 1) + ' (Endroit) : tricoter ' + inner + ' m. (s\'arrêter ' + segments[k] + ' m. avant le point de tour précédent), ' + mInfo.turn + '.');
        inner -= segments[k];
        steps.push('Aller-retour ' + (k + 1) + ' (Envers) : tricoter ' + inner + ' m. (s\'arrêter ' + segments[k] + ' m. avant le point de tour précédent), ' + mInfo.turn + '.');
      }
      steps.push('Finition : reprendre le tricot sur toutes les mailles en résolvant chaque point de tour (' + mInfo.resolve + ') au passage.');
    }

    return {
      total: total,
      centre: cActual,
      sideEach: sideEach,
      segments: segments,
      methodName: mInfo.name,
      steps: steps
    };
  }

  function viewToolShortRows() {
    var res = computeShortRows();
    var sr = S.sr;
    return '<div class="stack">' +
      '<div class="card stack">' +
      '<p class="sub">Calculez automatiquement la répartition symétrique de vos rangs raccourcis (encolure dos, épaules tombantes, bas du dos) avec instructions rang par rang.</p>' +
      '<div class="row">' +
      '<label class="fl grow"><span class="n">Nombre total de mailles</span><input class="in" type="number" inputmode="numeric" data-sr="totalSts" value="' + sr.totalSts + '"></label>' +
      '<label class="fl grow"><span class="n">Mailles centrales (repos)</span><input class="in" type="number" inputmode="numeric" data-sr="centreSts" value="' + sr.centreSts + '"></label>' +
      '</div>' +
      '<div class="row">' +
      '<label class="fl grow"><span class="n">Allers-retours par côté</span><input class="in" type="number" inputmode="numeric" data-sr="turns" value="' + sr.turns + '"></label>' +
      '<label class="fl grow"><span class="n">Sens du tricot</span><select class="in" data-sr="dir">' +
      '<option value="topdown"' + (sr.dir === 'topdown' ? ' selected' : '') + '>Du centre vers les côtés (ex. encolure)</option>' +
      '<option value="bottomup"' + (sr.dir === 'bottomup' ? ' selected' : '') + '>Des côtés vers le centre (ex. épaules)</option>' +
      '</select></label>' +
      '</div>' +
      '<label class="fl"><span class="n">Technique de rangs raccourcis</span><select class="in" data-sr="method">' +
      '<option value="gSR"' + (sr.method === 'gSR' ? ' selected' : '') + '>Rangs raccourcis à l\'allemande (German Short Rows)</option>' +
      '<option value="wnt"' + (sr.method === 'wnt' ? ' selected' : '') + '>Enrouler et tourner (Wrap & Turn)</option>' +
      '<option value="shadow"' + (sr.method === 'shadow' ? ' selected' : '') + '>Rangs raccourcis japonais (Shadow Wraps)</option>' +
      '</select></label>' +
      '</div>' +
      '<div id="srRes">' + (res.error ? '<div class="note bad">' + esc(res.error) + '</div>' :
        '<div class="card stack">' +
        '<div class="row"><h2 class="grow">Répartition calculée</h2><button class="btn small" data-act="copySr">Copier les instructions</button></div>' +
        '<div class="chips">' +
        '<span class="chip">Centre : ' + res.centre + ' m.</span>' +
        '<span class="chip">Chaque côté : ' + res.sideEach + ' m.</span>' +
        '<span class="chip ok">Segments : ' + res.segments.join(' - ') + ' m.</span>' +
        '</div>' +
        '<div class="stack" style="gap:8px;margin-top:4px">' +
        res.steps.map(function(st, idx) {
          return '<div class="chunk"><small>Étape ' + (idx + 1) + '</small><span>' + esc(st) + '</span></div>';
        }).join('') +
        '</div>' +
        '</div>') + '</div>' +
      '</div>';
  }
/* @segment 7 */

  function viewToolGauge() {
    var gc = S.gaugeCalc;
    var pSts = parseFloat(gc.patSts) || 0;
    var pRows = parseFloat(gc.patRows) || 0;
    var mSts = parseFloat(gc.mySts) || 0;
    var mRows = parseFloat(gc.myRows) || 0;
    var val = parseFloat(gc.val) || 0;

    var resHtml = '';
    if (gc.mode === 'sts') {
      if (pSts > 0 && mSts > 0 && val > 0) {
        var cm = (val / pSts) * 10;
        var adjSts = Math.round((val * mSts) / pSts);
        var diffPct = Math.round(((mSts - pSts) / pSts) * 100);
        resHtml = '<div class="calc-res">' +
          '<span class="sub" style="color:var(--ink)">Nombre de mailles ajusté pour votre échantillon :</span>' +
          '<div class="big">' + adjSts + ' mailles <span class="sub" style="font-weight:400">(au lieu de ' + val + ' m.)</span></div>' +
          '<span class="sub">Largeur correspondante : <b>' + cm.toFixed(1) + ' cm</b> · Écart d\'échantillon : ' + (diffPct > 0 ? '+' : '') + diffPct + ' %</span>' +
          '</div>';
      } else {
        resHtml = '<div class="note info">Saisissez les mailles pour 10 cm des deux échantillons et le nombre de mailles du patron.</div>';
      }
    } else if (gc.mode === 'rows') {
      if (pRows > 0 && mRows > 0 && val > 0) {
        var cmR = (val / pRows) * 10;
        var adjRows = Math.round((val * mRows) / pRows);
        var diffPctR = Math.round(((mRows - pRows) / pRows) * 100);
        resHtml = '<div class="calc-res">' +
          '<span class="sub" style="color:var(--ink)">Nombre de rangs ajusté pour votre échantillon :</span>' +
          '<div class="big">' + adjRows + ' rangs <span class="sub" style="font-weight:400">(au lieu de ' + val + ' rgs)</span></div>' +
          '<span class="sub">Hauteur correspondante : <b>' + cmR.toFixed(1) + ' cm</b> · Écart d\'échantillon : ' + (diffPctR > 0 ? '+' : '') + diffPctR + ' %</span>' +
          '</div>';
      } else {
        resHtml = '<div class="note info">Saisissez les rangs pour 10 cm des deux échantillons et le nombre de rangs du patron.</div>';
      }
    } else {
      if (mSts > 0 && val > 0) {
        var targetSts = Math.round((val * mSts) / 10);
        var targetRows = mRows > 0 ? Math.round((val * mRows) / 10) : 0;
        resHtml = '<div class="calc-res">' +
          '<span class="sub" style="color:var(--ink)">Pour obtenir <b>' + val + ' cm</b> avec votre échantillon :</span>' +
          '<div class="big">' + targetSts + ' mailles' + (targetRows ? ' · ' + targetRows + ' rangs' : '') + '</div>' +
          (pSts > 0 ? '<span class="sub">À titre comparatif, le patron prévoit ' + Math.round((val * pSts) / 10) + ' mailles pour cette mesure.</span>' : '') +
          '</div>';
      } else {
        resHtml = '<div class="note info">Saisissez votre échantillon et la mesure souhaitée en centimètres.</div>';
      }
    }

    var modeLabels = {
      sts: 'Mailles du patron à convertir',
      rows: 'Rangs du patron à convertir',
      cm: 'Mesure souhaitée (en cm)'
    };

    return '<div class="stack">' +
      '<div class="card stack">' +
      '<p class="sub">Adaptez n\'importe quel patron à votre propre échantillon (multi-gauge) ou calculez le nombre de mailles et de rangs pour une mesure donnée.</p>' +
      '<div class="row">' +
      '<div class="stack grow" style="gap:8px;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg)">' +
      '<h3>Échantillon du patron (10×10 cm)</h3>' +
      '<div class="row">' +
      '<label class="fl grow"><span class="n">Mailles</span><input class="in" type="number" inputmode="decimal" step="any" data-gc="patSts" value="' + gc.patSts + '"></label>' +
      '<label class="fl grow"><span class="n">Rangs</span><input class="in" type="number" inputmode="decimal" step="any" data-gc="patRows" value="' + gc.patRows + '"></label>' +
      '</div></div>' +
      '<div class="stack grow" style="gap:8px;padding:10px;border:1px solid var(--accent);border-radius:12px;background:var(--bg)">' +
      '<h3>Votre échantillon (10×10 cm)</h3>' +
      '<div class="row">' +
      '<label class="fl grow"><span class="n">Mailles</span><input class="in" type="number" inputmode="decimal" step="any" data-gc="mySts" value="' + gc.mySts + '"></label>' +
      '<label class="fl grow"><span class="n">Rangs</span><input class="in" type="number" inputmode="decimal" step="any" data-gc="myRows" value="' + gc.myRows + '"></label>' +
      '</div></div>' +
      '</div>' +
      '<label class="fl"><span class="n">Que souhaitez-vous calculer ?</span><select class="in" data-gc="mode">' +
      '<option value="sts"' + (gc.mode === 'sts' ? ' selected' : '') + '>Convertir un nombre de mailles du patron</option>' +
      '<option value="rows"' + (gc.mode === 'rows' ? ' selected' : '') + '>Convertir un nombre de rangs du patron</option>' +
      '<option value="cm"' + (gc.mode === 'cm' ? ' selected' : '') + '>Calculer mailles / rangs depuis une mesure en cm</option>' +
      '</select></label>' +
      '<label class="fl"><span class="n">' + modeLabels[gc.mode] + '</span><input class="in" type="number" inputmode="decimal" step="any" data-gc="val" value="' + gc.val + '"></label>' +
      '<div id="gcRes">' + resHtml + '</div>' +
      '</div></div>';
  }
/* @segment 8 */
  function viewToolRag() {
    var g = S.rg, res = g.res;
    var garments = ['Pull', 'Cardigan', 'Gilet sans manches', 'Top / débardeur', 'Robe', 'Jupe', 'Pantalon / short', 'Bonnet', 'Écharpe / snood', 'Châle', 'Chaussettes', 'Mitaines / gants', 'Couverture', 'Sac', 'Autre'];
    var out = '';
    if (res) {
      var refs = S.patterns.filter(function(p) { return !res.garment || p.f.garment === res.garment; }).slice(0, 6);
      out = '<div class="card stack"><h3>Résultat</h3>' +
        '<div class="note info"><div>Calcul simple à partir de votre échantillon. La lecture automatique de la photo par IA n\'est pas branchée dans cet outil : choisissez vous-même le type de pièce et les dimensions.</div></div>' +
        '<div class="card stack" style="gap:6px;font-variant-numeric:tabular-nums">' +
        '<span>Montage : <b>' + res.cast + ' mailles</b> pour ' + res.width + ' cm</span>' +
        '<span>Hauteur du corps : <b>' + res.rows + ' rangs</b> pour ' + res.height + ' cm</span>' +
        '<span class="sub">Échantillon : ' + res.sts + ' m. et ' + res.rws + ' rangs pour 10 cm.</span></div>' +
        '<h3>Patrons de votre carnet à consulter' + (res.garment ? ' (' + esc(res.garment) + ')' : '') + '</h3>' +
        (refs.length ? refs.map(function(p) {
          return '<button type="button" class="btn" style="justify-content:flex-start;text-align:left" data-act="open" data-id="' + esc(p.id) + '">' + esc(p.title) + (p.f.gauge_sts ? ' · ' + esc(p.f.gauge_sts) + ' m./10 cm' : '') + '</button>';
        }).join('') : '<p class="sub">Aucun patron correspondant dans le carnet.</p>') + '</div>';
    }
    return '<div class="stack"><div class="card stack">' +
      '<p class="sub">Importez une photo d\'inspiration, indiquez votre échantillon et les dimensions voulues.</p>' +
      '<label class="btn" for="rgPhoto">' + (g.photoUrl ? 'Changer la photo' : 'Choisir une photo') + '</label><input id="rgPhoto" type="file" accept="image/*">' +
      (g.photoUrl ? '<img alt="Photo d\'inspiration" src="' + esc(g.photoUrl) + '" style="max-height:240px;object-fit:contain;border-radius:12px;align-self:center">' : '') +
      '<div class="row"><label class="fl grow"><span class="n">Mailles (10 cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="sts" value="' + esc(g.sts) + '"></label>' +
      '<label class="fl grow"><span class="n">Rangs (10 cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="rows" value="' + esc(g.rows) + '"></label></div>' +
      '<div class="row"><label class="fl grow"><span class="n">Largeur voulue (cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="width" value="' + esc(g.width) + '"></label>' +
      '<label class="fl grow"><span class="n">Hauteur voulue (cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="height" value="' + esc(g.height) + '"></label></div>' +
      '<label class="fl"><span class="n">Type de pièce</span><select class="in" data-rg="garment"><option value="">—</option>' + garments.map(function(o) { return '<option' + (g.garment === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn primary" data-act="rgRun">Calculer</button></div>' + out + '</div>';
  }
/* @segment 9 */
  function chartTools(mode) {
    if (mode === 'color') { var pl = S.chart.palette, nm = ['Fond', 'Principal', 'Contraste', 'Accent']; return nm.map(function(n, i) { return [n, pl[i]]; }); }
    return CHART_TOOLS[mode];
  }
  function chartGrid() {
    var c = S.chart, w = Math.max(5, Math.min(40, parseInt(c.w, 10) || 15)), h = Math.max(5, Math.min(40, parseInt(c.h, 10) || 15));
    var blank = c.mode === 'color' ? c.palette[0] : '';
    var old = c.cells[c.mode] || [], g = [];
    for (var r = 0; r < h; r++) {
      g.push([]);
      for (var x = 0; x < w; x++) g[r].push((old[r] && old[r][x] !== undefined) ? old[r][x] : blank);
    }
    c.cells[c.mode] = g;
    return g;
  }
  function chartCell(r, x, v) {
    var color = S.chart.mode === 'color';
    return '<button type="button" class="ccell" data-act="cell" data-r="' + r + '" data-c="' + x + '" aria-label="Rang ' + (r + 1) + ', maille ' + (x + 1) + '"' + (color ? ' style="background:' + esc(v) + '"' : '') + '>' + (color ? '' : esc(v)) + '</button>';
  }
  function drawGrid(cells, mode, cs) {
    var h = cells.length, w = cells[0].length, c = document.createElement('canvas');
    c.width = w * cs + 1; c.height = h * cs + 1;
    var x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
    for (var r = 0; r < h; r++) for (var q = 0; q < w; q++) {
      var v = cells[r][q];
      if (mode === 'color') { x.fillStyle = v || '#ffffff'; x.fillRect(q * cs, r * cs, cs, cs); }
      else if (v) { x.fillStyle = '#1c1917'; x.font = 'bold ' + Math.round(cs * 0.6) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, q * cs + cs / 2, r * cs + cs / 2 + 1); }
    }
    x.strokeStyle = '#c9ccd3'; x.lineWidth = 1;
    for (var i = 0; i <= w; i++) { x.beginPath(); x.moveTo(i * cs + .5, 0); x.lineTo(i * cs + .5, h * cs); x.stroke(); }
    for (var j = 0; j <= h; j++) { x.beginPath(); x.moveTo(0, j * cs + .5); x.lineTo(w * cs, j * cs + .5); x.stroke(); }
    return c;
  }
  function gridThumb(cells, mode) {
    var big = drawGrid(cells, mode, 12), sc = Math.min(1, 112 / Math.max(big.width, big.height));
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(big.width * sc)); c.height = Math.max(1, Math.round(big.height * sc));
    c.getContext('2d').drawImage(big, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }
/* @segment 10 */
  function savedGridsHtml() {
    var c = S.chart, curG = S.grids.find(function(g) { return g.id === S.curGrid; });
    var out = '<div class="card stack"><h3>Mes grilles</h3>' +
      '<div class="row"><input class="in grow" id="gridName" placeholder="Nom de la grille" value="' + esc(S.gridName) + '" aria-label="Nom de la grille"><button class="btn primary" data-act="gridSave">' + (curG ? 'Mettre à jour' : 'Enregistrer') + '</button></div>' +
      '<div class="row">' + (curG ? '<button class="btn small" data-act="gridSaveNew">Enregistrer comme nouvelle</button>' : '') + '<button class="btn small" data-act="gridNew">Nouvelle grille vide</button><button class="btn small" data-act="gridPng">Exporter en image</button></div>';
    if (curG) out += '<span class="sub">Grille ouverte : « ' + esc(curG.name) + ' »</span>';
    if (!S.grids.length) out += '<p class="sub">Aucune grille enregistrée pour l\'instant.</p>';
    out += S.grids.map(function(g) {
      return '<div class="row" style="flex-wrap:nowrap;gap:10px;border-top:1px solid var(--line);padding-top:10px"><img class="gthumb" alt="" src="' + esc(g.thumb || '') + '">' +
        '<div class="grow stack" style="gap:2px"><b style="overflow-wrap:anywhere">' + esc(g.name) + '</b><span class="sub">' + esc(MODE_NAMES[g.mode] || g.mode) + ' · ' + g.w + '×' + g.h + ' · ' + new Date(g.ts).toLocaleDateString('fr-BE') + '</span></div>' +
        '<button class="btn small" data-act="gridOpen" data-id="' + esc(g.id) + '">Ouvrir</button><button class="icon-btn" data-act="gridDel" data-id="' + esc(g.id) + '" aria-label="Supprimer la grille">&#10005;</button></div>';
    }).join('');
    return out + '</div>';
  }
  function gridSave(asNew) {
    var c = S.chart, cells = c.cells[c.mode], name = (S.gridName || '').trim();
    if (!cells || !cells.length) { toast('La grille est vide.'); return; }
    if (!name) { toast('Donnez un nom à la grille.'); return; }
    var data = { name: name, mode: c.mode, w: cells[0].length, h: cells.length, cells: JSON.parse(JSON.stringify(cells)), ts: Date.now(), thumb: gridThumb(cells, c.mode) };
    var ex = !asNew && S.grids.find(function(g) { return g.id === S.curGrid; });
    if (ex) gridsPatch(ex, data);
    else { data.id = 'g' + uid(); gridsAdd(data); S.curGrid = data.id; }
    render(); toast(ex ? 'Grille mise à jour.' : 'Grille enregistrée.');
  }
  function viewToolChart() {
    var c = S.chart, g = chartGrid(), tools = chartTools(c.mode);
    if (c.tool >= tools.length) c.tool = 0;
    var modes = [['color', 'Couleurs (jacquard)'], ['lace', 'Dentelle'], ['cables', 'Torsades']];
    return '<div class="stack"><div class="card stack"><h2>Grilles de points</h2>' +
      '<label class="fl"><span class="n">Type de grille</span><select class="in" data-chartcfg="mode">' + modes.map(function(m) { return '<option value="' + m[0] + '"' + (c.mode === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="row"><label class="fl grow"><span class="n">Largeur (mailles)</span><input class="in" type="number" inputmode="numeric" min="5" max="40" data-chartcfg="w" value="' + g[0].length + '"></label>' +
      '<label class="fl grow"><span class="n">Hauteur (rangs)</span><input class="in" type="number" inputmode="numeric" min="5" max="40" data-chartcfg="h" value="' + g.length + '"></label></div>' +
      '<div class="chips">' + tools.map(function(t, i) {
        return '<button type="button" class="chip' + (c.tool === i ? ' on' : '') + '" data-act="ctool" data-v="' + i + '">' + (c.mode === 'color' ? '<span style="display:inline-block;width:14px;height:14px;border-radius:3px;border:1px solid var(--line);background:' + t[1] + ';margin-right:6px;vertical-align:-2px"></span>' : '<b style="margin-right:6px">' + esc(t[1]) + '</b>') + esc(t[0]) + '</button>';
      }).join('') + '</div>' +
      (c.mode === 'color' ? '<div class="row" style="gap:14px">' + tools.map(function(t, i) { return '<label class="fl" style="align-items:center"><span class="n">' + esc(t[0]) + '</span><input type="color" class="pcol" data-cc="' + i + '" value="' + esc(t[1]) + '"></label>'; }).join('') + '</div>' : '') +
      '<div class="scroll-x" style="border:1px solid var(--line);border-radius:12px;padding:8px;max-height:60vh;overflow:auto"><div id="cgrid" style="grid-template-columns:repeat(' + g[0].length + ',30px);display:grid;gap:1px;width:max-content;background:var(--line)">' +
      g.map(function(row, r) { return row.map(function(v, x) { return chartCell(r, x, v); }).join(''); }).join('') + '</div></div>' +
      '<div class="row"><button class="btn small" data-act="cclear">Effacer la grille</button></div>' +
      '<p class="sub">Appuyez sur une case pour appliquer l\'outil choisi. Chaque type de grille garde son propre dessin.</p></div>' + savedGridsHtml() + '</div>';
  }
/* @segment 11 */
  function viewToolIg(){
    var ig=S.ig,cfgOpen=S.igOpen||!igEndpoint();
    var setup='<details class="sec"'+(cfgOpen?' open':'')+'><summary><h3>Service Cobalt et accès à distance</h3></summary><div class="body"><p class="sub">Sur le PC qui exécute Cobalt, conservez votre adresse locale habituelle : localhost et 127.0.0.1 sont autorisés. Depuis le téléphone, utilisez une adresse qui permet de joindre ce PC, par exemple celle de Tailscale Serve en HTTPS. Le PC doit rester allumé et Cobalt actif.</p><label class="fl"><span class="n">Adresse de l’API Cobalt — locale sur PC ou HTTPS à distance</span><input class="in" data-ig="endpoint" placeholder="Adresse habituelle de Cobalt sur ce PC, ou adresse HTTPS Tailscale" value="'+esc(S.igCfg.endpoint)+'" autocomplete="off"></label><label class="fl"><span class="n">Clé d’accès, si nécessaire</span><input class="in" type="password" data-ig="key" value="'+esc(S.igCfg.key)+'" autocomplete="off"></label><button class="btn small" data-act="igTest"'+(ig.busy?' disabled':'')+'>Tester depuis cet appareil</button><p class="sub">Si le serveur répond mais pas le fichier, vérifiez l’adresse de téléchargement annoncée par Cobalt (API_URL). L’accès depuis le navigateur dépend aussi de CORS et de ses autorisations réseau. Ne modifiez pas votre configuration locale si elle fonctionne.</p>'+(ig.diagnostic?'<p role="status">'+esc(ig.diagnostic)+'</p>':'')+(ig.services&&ig.services.length?'<p class="sub">Plateformes annoncées par votre instance : '+esc(ig.services.join(', '))+'. La disponibilité dépend de sa configuration et des restrictions des plateformes.</p>':'')+'</div></details>';
    var res='';
    if(ig.blob)res='<div class="card stack ig-prev"><video controls playsinline src="'+esc(ig.objUrl)+'"></video><span class="sub">Format reçu : '+esc((ig.ext||'inconnu').toUpperCase())+'. Aucun renommage artificiel en MP4.</span>'+(/^(jpe?g|png|webp|gif|heic|avif)$/i.test(ig.ext||'')?'<span class="sub" style="color:#c0392b">⚠ Cobalt a renvoyé une IMAGE, pas une vidéo. Le lien désigne probablement une photo ou un carrousel (essayez le lien du reel sans « ?img_index=… »), ou Instagram n\u2019a pas donné la vidéo à Cobalt.</span>':'')+'<label class="fl"><span class="n">Titre de la vidéo</span><input class="in" id="igTitle" value="'+esc(ig.title)+'"></label><div class="row"><button class="btn primary grow" data-act="igDevice">Télécharger sur mon appareil</button><button class="btn grow" data-act="igDoc"'+(ig.saved?' disabled':'')+'>'+(ig.saved?'Enregistrée':'Enregistrer dans le Journal')+'</button></div><button class="btn small" data-act="igNew">Nouvelle vidéo</button></div>';
    else if(ig.picker)res='<div class="card stack"><h3>Plusieurs vidéos trouvées</h3>'+ig.picker.map(function(u,i){return '<button class="btn" data-act="igPick" data-v="'+i+'">Vidéo '+(i+1)+'</button>';}).join('')+'</div>';
    return '<div class="stack"><div class="card stack"><label class="fl"><span class="n">Lien de la vidéo</span><input class="in" id="igUrl" type="url" inputmode="url" placeholder="Collez le lien complet de la vidéo" value="'+esc(ig.url)+'" autocomplete="off"></label><button class="btn primary" data-act="igGo"'+(ig.busy?' disabled':'')+'>'+(ig.busy?'Récupération en cours…':'Récupérer la vidéo')+'</button><span class="sub">Plusieurs plateformes sont possibles selon votre serveur Cobalt. Contenus publics uniquement, dans le respect des droits de leur auteur.</span></div>'+(ig.err?'<div class="note warn"><div>'+esc(ig.err)+(ig.direct?'<div class="row"><a class="btn small" href="'+esc(ig.direct)+'" target="_blank" rel="noopener">Ouvrir le fichier directement</a></div>':'')+'</div></div>':'')+res+setup+'</div>';
  }
  function r3Num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; }
  function r3Fmt(n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); }
  function viewToolR3() {
    var r = S.r3, ps = r3Num(r.sts), pr = r3Num(r.rows), per = r3Num(r.per) || 10;
    var cm = r3Num(r.cm), nS = r3Num(r.nSts), nR = r3Num(r.nRows);
    function box(label, big, small) {
      return '<div class="calc-res"><span class="sub" style="color:var(--ink)">' + label + '</span><div class="big">' + big + '</div>' + (small ? '<span class="sub">' + small + '</span>' : '') + '</div>';
    }
    var a = '';
    if (!ps && !pr) a = '<div class="note info">Renseignez d’abord votre gauge ci-dessus.</div>';
    else if (!cm) a = '<div class="note info">Entrez une mesure en cm.</div>';
    else {
      if (ps) { var s = cm * ps / per; a += box(r3Fmt(cm) + ' cm = ', Math.round(s) + ' mailles', 'Valeur exacte : ' + r3Fmt(s)); }
      if (pr) { var w = cm * pr / per; a += box(r3Fmt(cm) + ' cm = ', Math.round(w) + ' rangs', 'Valeur exacte : ' + r3Fmt(w)); }
    }
    var b = '';
    if (!ps && !pr) b = '<div class="note info">Renseignez d’abord votre gauge ci-dessus.</div>';
    else if (!nS && !nR) b = '<div class="note info">Entrez un nombre de mailles et/ou de rangs.</div>';
    else {
      if (nS && ps) b += box(r3Fmt(nS) + ' mailles = ', r3Fmt(nS * per / ps) + ' cm', '');
      if (nR && pr) b += box(r3Fmt(nR) + ' rangs = ', r3Fmt(nR * per / pr) + ' cm', '');
      if (!b) b = '<div class="note info">Il manque la gauge correspondante (mailles ou rangs).</div>';
    }
    function inp(k, ph) { return '<input class="in" data-r3="' + k + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + ph + '" value="' + esc(r[k]) + '">'; }
    return '<div class="stack">' +
      '<div class="card stack"><h2>Ma gauge</h2>' +
      '<div class="row"><label class="fl grow"><span class="n">Mailles</span>' + inp('sts', 'ex. 22') + '</label><label class="fl grow"><span class="n">Rangs</span>' + inp('rows', 'ex. 30') + '</label></div>' +
      '<label class="fl"><span class="n">pour combien de cm ?</span>' + inp('per', '10') + '</label>' +
      '<span class="sub">Ex. : 22 mailles et 30 rangs pour 10 cm. Vous pouvez ne remplir que l’un des deux.</span></div>' +
      '<div class="card stack"><h2>cm → mailles / rangs</h2>' + '<label class="fl"><span class="n">Mesure en cm</span>' + inp('cm', 'ex. 48') + '</label><div id="r3A" class="stack">' + a + '</div></div>' +
      '<div class="card stack"><h2>Mailles / rangs → cm</h2>' +
      '<div class="row"><label class="fl grow"><span class="n">Mailles</span>' + inp('nSts', 'ex. 106') + '</label><label class="fl grow"><span class="n">Rangs</span>' + inp('nRows', 'ex. 140') + '</label></div><div id="r3B" class="stack">' + b + '</div></div>' +
      '</div>';
  }
  /* ===== Notes de WIP depuis les outils ===== */
  function toolNoteText() {
    var t = S.toolSub, tt = TOOLS.find(function(x) { return x[0] === t; }), body = '';
    function boxes(ids) {
      var out = [];
      ids.forEach(function(id) {
        var el = document.getElementById(id);
        if (el) Array.prototype.forEach.call(el.querySelectorAll('.calc-res, .dos-result'), function(n) { out.push(n.innerText.replace(/\s*\n\s*/g, ' ').trim()); });
      });
      return out;
    }
    if (t === 'sr') {
      var r = computeShortRows();
      if (!r.error) body = r.methodName + '\nTotal : ' + r.total + ' m. · Centre : ' + r.centre + ' m. · Chaque côté : ' + r.sideEach + ' m. · Segments : ' + r.segments.join(' - ') + ' m.\n' + r.steps.join('\n');
    } else if (t === 'gauge') {
      var gc = S.gaugeCalc, b = boxes(['gcRes']);
      if (b.length) body = 'Gauge patron : ' + gc.patSts + ' m. / ' + gc.patRows + ' rgs · Mon échantillon : ' + gc.mySts + ' m. / ' + gc.myRows + ' rgs (10 cm)\n' + b.join('\n');
    } else if (t === 'r3') {
      var rr = S.r3, b3 = boxes(['r3A', 'r3B']);
      if (b3.length) body = 'Gauge : ' + (rr.sts ? rr.sts + ' m.' : '') + (rr.sts && rr.rows ? ' et ' : '') + (rr.rows ? rr.rows + ' rgs' : '') + ' pour ' + (rr.per || 10) + ' cm\n' + b3.join('\n');
    } else if (t === 'rag') {
      var rs = S.rg && S.rg.res;
      if (rs) body = (rs.garment ? rs.garment + ' · ' : '') + 'Échantillon : ' + rs.sts + ' m. et ' + rs.rws + ' rgs pour 10 cm\nMontage : ' + rs.cast + ' mailles pour ' + rs.width + ' cm\nHauteur du corps : ' + rs.rows + ' rangs pour ' + rs.height + ' cm';
    } else if (t === 'chart') {
      var c = S.chart, g = chartGrid(), tools = chartTools(c.mode), has = false, lines = [];
      var names = { color: 'Jacquard', lace: 'Dentelle', cables: 'Torsades' };
      for (var y = g.length - 1; y >= 0; y--) {
        var cells = g[y].map(function(v) {
          if (c.mode === 'color') { var k = c.palette.indexOf(v); if (k > 0) has = true; return 'ABCD'.charAt(k < 0 ? 0 : k); }
          if (v) has = true; return v || '.';
        });
        lines.push('Rang ' + (g.length - y) + ' : ' + cells.join(' '));
      }
      if (has) body = 'Grille ' + (names[c.mode] || '') + (S.gridName ? ' « ' + S.gridName + ' »' : '') + ' — ' + g[0].length + ' mailles × ' + g.length + ' rangs (lecture de bas en haut)' +
        (c.mode === 'color' ? '\nLégende : ' + tools.map(function(x, i) { return 'ABCD'.charAt(i) + ' = ' + x[0] + ' (' + x[1] + ')'; }).join(', ') : '') + '\n' + lines.join('\n');
    } else if (t === 'ig') {
      if (S.ig && (S.ig.url || S.ig.title)) body = 'Vidéo : ' + (S.ig.title ? S.ig.title + ' — ' : '') + (S.ig.url || '');
    } else if (t === 'calc') {
      var kd = kcState();
      if (kd.expr) { var kcv = kcCalc(kd.expr); if (kcv.ok) body = 'Calcul : ' + (kd.done ? String(kd.last || '').replace(/ =$/, '') : kcShow(kd.expr)) + ' = ' + kcFmtNum(kcv.v); }
    }
    if (!body) return '';
    return '— ' + (tt ? tt[1] : 'Outil') + ' —\n' + body;
  }
  function toolNoteHtml() { return dz(toolNoteRaw()); }
  function toolNoteRaw() {
    var wips = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; });
    var h = '<div class="card stack" style="margin-top:12px"><h2>Ajouter au journal d’un WIP</h2>';
    if (!wips.length) return h + '<p class="sub">Aucun projet en WIP pour l’instant.</p></div>';
    var ctx=S.pdfToolReturn, bound=ctx && ctx.projectId;
    var target=journalToolProject();
    if(bound) return h+'<p>Projet lié au PDF : <strong>'+esc(target ? target.name : 'Ce WIP n’est plus disponible')+'</strong></p><label class="fl"><span class="n">Ajouter une description (facultatif)</span><textarea class="in" id="toolJournalDescription" rows="3" placeholder="Décris ce que tu as fait, les essais, les ajustements…">'+esc(S.toolJournalDescription||'')+'</textarea></label><button class="btn primary" data-act="tnSave"'+(!target?' disabled':'')+'>Enregistrer dans ce journal</button><p class="sub">Le résultat de l’outil et ta description seront ajoutés ensemble.</p></div>';
    var sel = S.tnPj || '';
    return h + '<label class="fl"><span class="n">Projet WIP</span><select class="in" data-tn="pj"><option value="">— Choisir un WIP —</option>' +
      wips.map(function(p) { return '<option value="' + esc(p.id) + '"' + (sel === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fl"><span class="n">Ajouter une description (facultatif)</span><textarea class="in" id="toolJournalDescription" rows="3" placeholder="Décris ce que tu as fait, les essais, les ajustements…">'+esc(S.toolJournalDescription||'')+'</textarea></label>' +
      '<button class="btn primary" data-act="tnSave">Enregistrer dans le journal</button>' +
      '<span class="sub">Le résultat de l’outil et ta description seront ajoutés ensemble.</span></div>';
  }
  /* ===== Outil : calculatrice ===== */
  function kcState() { return S.kc || (S.kc = { expr: '', done: false, last: '', err: '' }); }
  function kcFmtNum(n) {
    if (!isFinite(n)) return 'Erreur';
    var r = parseFloat(n.toPrecision(12));
    if (Math.abs(r) >= 1e15 || (r !== 0 && Math.abs(r) < 1e-9)) return String(r).replace('.', ',').replace('-', '−');
    return r.toLocaleString('fr-FR', { maximumFractionDigits: 10 }).replace('-', '−');
  }
  function kcShow(ex) {
    var out = '', prev = '';
    for (var i = 0; i < ex.length; i++) {
      var c = ex.charAt(i), isOp = /[+−×÷]/.test(c), un = c === '−' && (prev === '' || /[+−×÷(]/.test(prev));
      if (c === '.') c = ',';
      out += (isOp && !un) ? ' ' + c + ' ' : c;
      prev = ex.charAt(i);
    }
    return out;
  }
  function kcEval(s) {
    var i = 0;
    function pk() { return s.charAt(i); }
    function num() {
      var st = i;
      while (i < s.length && /[0-9.]/.test(s.charAt(i))) i++;
      var v = parseFloat(s.slice(st, i));
      if (i === st || isNaN(v)) throw new Error('x');
      return v;
    }
    function primary() {
      if (pk() === '(') { i++; var v = expr(); if (pk() !== ')') throw new Error('x'); i++; return { v: v, pct: false }; }
      return { v: num(), pct: false };
    }
    function unary() {
      if (pk() === '−') { i++; var u = unary(); return { v: -u.v, pct: false }; }
      var p = primary();
      while (pk() === '%') { i++; p = { v: p.v / 100, pct: true }; }
      return p;
    }
    function term() {
      var a = unary(), pct = a.pct, v = a.v;
      while (pk() === '×' || pk() === '÷') {
        var op = s.charAt(i++), b = unary();
        if (op === '×') v = v * b.v; else { if (b.v === 0) throw new Error('div0'); v = v / b.v; }
        pct = false;
      }
      return { v: v, pct: pct };
    }
    function expr() {
      var left = term().v;
      while (pk() === '+' || pk() === '−') {
        var op = s.charAt(i++), t = term(), r = t.pct ? left * t.v : t.v;
        left = op === '+' ? left + r : left - r;
      }
      return left;
    }
    var res = expr();
    if (i !== s.length) throw new Error('x');
    return res;
  }
  function kcCalc(src) {
    var s = String(src || '').replace(/[+−×÷.(]+$/, '');
    if (!s) return { err: '' };
    var open = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
    while (open-- > 0) s += ')';
    try {
      var v = kcEval(s);
      if (!isFinite(v)) return { err: 'Résultat impossible' };
      return { ok: true, v: v };
    } catch (e) { return { err: e.message === 'div0' ? 'Division par zéro' : 'Calcul incomplet' }; }
  }
  function kcDisplay() {
    var st = kcState();
    if (st.err) return { ex: st.last || kcShow(st.expr), rs: st.err, bad: true };
    if (st.done) return { ex: st.last || '', rs: kcFmtNum(parseFloat(st.expr.replace('−', '-'))) };
    var c = kcCalc(st.expr);
    if (c.ok && /[+−×÷%]/.test(st.expr.replace(/^−/, ''))) return { ex: kcShow(st.expr), rs: kcFmtNum(c.v) };
    return { ex: '', rs: st.expr ? kcShow(st.expr) : '0' };
  }
  function kcRefresh() {
    var ex = document.getElementById('kcExpr'), rs = document.getElementById('kcRes');
    if (!ex || !rs) return;
    var d = kcDisplay();
    ex.textContent = d.ex; rs.textContent = d.rs; rs.classList.toggle('err', !!d.bad);
  }
  function kcKey(k) {
    var st = kcState(), e = st.expr, last = e.slice(-1), isOp = /[+−×÷]/;
    st.err = '';
    if (k === 'AC') { st.expr = ''; st.done = false; st.last = ''; kcRefresh(); return; }
    if (k === 'DEL') { if (st.done) { st.expr = ''; st.done = false; st.last = ''; } else st.expr = e.slice(0, -1); kcRefresh(); return; }
    if (k === '=') {
      if (st.done) { kcRefresh(); return; }
      var c = kcCalc(e);
      if (c.ok) {
        var r = parseFloat(c.v.toPrecision(12)), str = String(r);
        if (/e/i.test(str)) { st.last = kcShow(e) + ' = ' + kcFmtNum(r); st.expr = ''; st.done = false; }
        else if (/[+−×÷%(]/.test(e.replace(/^−/, ''))) { st.last = kcShow(e) + ' ='; st.expr = str.replace('-', '−'); st.done = true; }
      } else if (c.err) st.err = c.err;
      kcRefresh(); return;
    }
    if (st.done) {
      if (/[0-9.]|PAR/.test(k)) { st.expr = ''; e = ''; last = ''; st.last = ''; }
      st.done = false;
    }
    if (/^[0-9]$/.test(k)) { if (last === ')' || last === '%') e += '×'; e += k; }
    else if (k === '.') {
      if (last === ')' || last === '%') e += '×';
      var seg = e.match(/[0-9.]*$/)[0];
      if (seg.indexOf('.') < 0) { if (!seg) e += '0'; e += '.'; }
    }
    else if (isOp.test(k)) {
      if (!e) { if (k === '−') e = '−'; }
      else if (e === '−') { /* rien */ }
      else if (isOp.test(last)) {
        if (k === '−' && (last === '×' || last === '÷')) e += k;
        else e = e.replace(/[+−×÷]+$/, '') + k;
      }
      else if (last === '(') { if (k === '−') e += k; }
      else e += k;
    }
    else if (k === '%') { if (/[0-9)%]/.test(last)) e += '%'; }
    else if (k === 'PAR') {
      var o = (e.match(/\(/g) || []).length, cl = (e.match(/\)/g) || []).length;
      if (o > cl && /[0-9)%]/.test(last)) e += ')';
      else { if (/[0-9)%]/.test(last)) e += '×'; e += '('; }
    }
    st.expr = e;
    kcRefresh();
  }
  function viewToolCalc() {
    var d = kcDisplay();
    function key(label, k, cls, aria) { return '<button type="button" class="kc-k' + (cls ? ' ' + cls : '') + '" data-act="kcKey" data-v="' + k + '"' + (aria ? ' aria-label="' + aria + '"' : '') + '>' + label + '</button>'; }
    return '<div class="card stack kc">' +
      '<div class="kc-disp" aria-live="polite"><div class="kc-expr" id="kcExpr">' + esc(d.ex) + '</div><div class="kc-big' + (d.bad ? ' err' : '') + '" id="kcRes">' + esc(d.rs) + '</div></div>' +
      '<div class="kc-pad">' +
      key('AC', 'AC', 'fn', 'Tout effacer') + key('⌫', 'DEL', 'fn', 'Effacer le dernier signe') + key('%', '%', 'op', 'Pourcentage') + key('÷', '÷', 'op', 'Divisé par') +
      key('7', '7') + key('8', '8') + key('9', '9') + key('×', '×', 'op', 'Multiplié par') +
      key('4', '4') + key('5', '5') + key('6', '6') + key('−', '−', 'op', 'Moins') +
      key('1', '1') + key('2', '2') + key('3', '3') + key('+', '+', 'op', 'Plus') +
      key('( )', 'PAR', 'fn', 'Parenthèse') + key('0', '0') + key(',', '.', '', 'Virgule') + key('=', '=', 'eq', 'Égal') +
      '</div>' +
      '<p class="sub">Astuce : « 200 + 10 % » donne 220. Le résultat peut être ajouté au journal d’un WIP, plus bas.</p></div>';
  }
/* @segment 12 */
  /* Boutons − / + autour des champs numériques (maquette, règles communes des outils).
     Structure seulement : le clic ne fait que changer la valeur du champ puis déclenche son événement « input » habituel. */
  function toolSteppers(h) {
    return String(h).replace(/<input class="in"([^>]*?)(type="(?:number|text)")([^>]*?inputmode="(?:numeric|decimal)"[^>]*)>/g, function(m) {
      if (m.indexOf('type="color"') >= 0 || m.indexOf('type="file"') >= 0) return m;
      var lab = (/data-(sr|gc|rg|r3|chartcfg)=/.test(m)) ? m : null;
      if (!lab) return m;
      return '<span class="dos-stepper"><button type="button" class="dos-btn dos-btn--icon" data-act="stepNum" data-d="-1" aria-label="Diminuer">−</button>' + m + '<button type="button" class="dos-btn dos-btn--icon" data-act="stepNum" data-d="1" aria-label="Augmenter">+</button></span>';
    });
  }
  function viewTools() { return ((!S.toolSub) ? '<div class="dos-pagehead"><h1 class="dos-h1">Ma boîte à outils</h1></div>' : '') + dz(viewToolsRaw()).replace(/<h1 class="dos-grow">/g, '<h1 class="dos-h1 dos-grow">'); }
  function viewToolsRaw() {
    var lock = S.pwHash ? '<button class="icon-btn" data-act="lockNow" title="Verrouiller l\'application">' + ico('lock') + '</button>' : '';
    if (!S.toolSub) {
      var tq = (gkey(S.toolQ || ''));
      var tl = TOOLS.filter(function(t) { return !tq || gkey(t[1] + ' ' + t[2]).indexOf(tq) >= 0; });
      var tRec = ((!tq)) ? S.toolRecent.map(function(id) { return TOOLS.find(function(t) { return t[0] === id; }); }).filter(Boolean) : [];
      function tChip(t) { return '<button type="button" class="dos-btn dos-btn--chip" data-act="toolSub" data-v="' + t[0] + '">' + blissIco(TOOL_ICO[t[0]] || 'flask') + esc(t[1]) + '</button>'; }
      function tTile(t) { return '<button type="button" class="hubt" data-act="toolSub" data-v="' + t[0] + '">' + ((blissIco(TOOL_ICO[t[0]] || 'flask'))) + '<b>' + esc(t[1]) + '</b><span>' + esc(t[2]) + '</span></button>'; }
      return (('<input type="search" class="dos-input dos-search" id="toolQ" placeholder="Rechercher un outil…" autocomplete="off" value="' + esc(S.toolQ) + '">')) + (!tq && !tRec.length ? '<h2 class="dos-h2">Récemment utilisés</h2><p class="dos-muted">Les outils que vous ouvrez apparaîtront ici.</p>' : '') + (tRec.length ? '<h2 class="dos-h2">Récemment utilisés</h2><div class="dos-chiprow" id="toolRecent">' + tRec.map(tChip).join('') + '</div><h2 class="dos-h2">Tous les outils</h2>' : '') + '<div class="hub" id="toolHub">' +
        (tl.length ? tl : [null]).map(function(t) { if (!t) return '<p class="dos-muted">Aucun outil ne correspond.</p>'; return '<button type="button" class="hubt" data-act="toolSub" data-v="' + t[0] + '">' + ((blissIco(TOOL_ICO[t[0]] || 'flask'))) + '<b>' + esc(t[1]) + '</b><span>' + esc(t[2]) + '</span></button>'; }).join('') + '</div>';
    }
    var cur = TOOLS.find(function(t) { return t[0] === S.toolSub; }) || TOOLS[0];
    return '<div class="top"><button class="icon-btn" data-act="toolSub" data-v="" aria-label="Retour aux outils">' + ico('back') + '</button><h1 class="grow">' + blissIco(TOOL_ICO[cur[0]] || 'flask') + esc(cur[1]) + '</h1>' + lock + '</div>' +
      toolSteppers(S.toolSub === 'gauge' ? viewToolGauge() : S.toolSub === 'r3' ? viewToolR3() : S.toolSub === 'rag' ? viewToolRag() : S.toolSub === 'chart' ? viewToolChart() : S.toolSub === 'ig' ? viewToolIg() : S.toolSub === 'calc' ? viewToolCalc() : S.toolSub === 'sort' ? viewToolSort() : viewToolShortRows()) + toolNoteHtml();
  }
/* @segment 13 */

  function gridHtml(p, kind, rows, title) {
    var sizes = (p.f.sizes && p.f.sizes.length) ? p.f.sizes : SIZES;
    var curSz = (S.activeSize && sizes.indexOf(S.activeSize) >= 0) ? S.activeSize : sizes[0];
    var unit = kind === 'measures' ? ' cm' : '';

    var tabs = '<div class="size-tabs" role="tablist">' + sizes.map(function(s) {
      return '<button type="button" class="size-tab' + (s === curSz ? ' on' : '') + '" data-act="setActiveSize" data-v="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('') + '</div>';

    var visibleRows = S.editMode ? rows : rows.filter(function(r) {
      var v = (p.g[kind][r[0]] || {})[curSz];
      return v !== undefined && v !== '';
    });

    var listBody = visibleRows.length ? '<div class="single-size-list">' + visibleRows.map(function(r) {
      var v = (p.g[kind][r[0]] || {})[curSz];
      if (S.editMode) {
        return '<div class="single-size-row"><span>' + esc(r[1]) + '</span><input type="number" inputmode="decimal" step="any" data-g="' + kind + '" data-r="' + r[0] + '" data-s="' + esc(curSz) + '" value="' + esc(v === undefined ? '' : v) + '"></div>';
      }
      return '<div class="single-size-row"><span>' + esc(r[1]) + '</span><b>' + esc(v) + unit + '</b></div>';
    }).join('') + '</div>' : '<p class="sub">Aucune donnée renseignée pour la taille ' + esc(curSz) + '.</p>';

    return '<div class="stack" style="gap:8px"><span class="n" style="font-size:14px;font-weight:600">' + esc(title) + '</span>' + tabs + listBody + '</div>';
  }

  /* ============ knittingOS (patch 94) : Bureau de rangement (mini-jeu, façon « Papers, Please ») ============ */
  function kxShuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function kxSortKey(mode) { return mode === 'author' ? 'designer' : 'garment'; }
  function kxSortVal(p, mode) { return mode === 'author' ? normAuthor(p.f.designer) : String(p.f.garment || ''); }
  function kxSortCur() { var s = KX.sort; return s && s.queue ? S.patterns.find(function(p) { return p.id === s.queue[s.i]; }) : null; }
  function kxSortPrep() {
    var s = KX.sort, p = kxSortCur();
    if (!p) { kxSortNext(true); return; }
    var val = kxSortVal(p, s.mode); s.need = !val; s.drawers = null;
    if (!val) return;
    var seen = {}, pool = [];
    seen[gkey(val)] = 1;
    S.patterns.forEach(function(x) { var n = kxSortVal(x, s.mode); if (n && !seen[gkey(n)]) { seen[gkey(n)] = 1; pool.push(n); } });
    if (s.mode !== 'author') WR_GARMENTS.forEach(function(g) { if (!seen[gkey(g)]) { seen[gkey(g)] = 1; pool.push(g); } });
    else ['Auteur inconnu', 'Anonyme', 'Autre créatrice'].forEach(function(g) { if (!seen[gkey(g)]) { seen[gkey(g)] = 1; pool.push(g); } });
    s.drawers = kxShuffle(kxShuffle(pool).slice(0, 3).concat([val]));
  }
  function kxSortStart() {
    var s = KX.sort || { day: 0, total: 0, cit: 0 };
    var q = kxShuffle(S.patterns.filter(function(p) { return !p.folder; }).map(function(p) { return p.id; })).slice(0, 8);
    s.day++; s.mode = s.day % 2 ? 'author' : 'garment'; s.queue = q; s.i = 0; s.ok = 0; s.err = 0; s.last = null;
    s.phase = q.length ? 'inspect' : 'end'; KX.sort = s;
    if (q.length) kxSortPrep();
  }
  function kxSortNext(skipCount) {
    var s = KX.sort; if (!skipCount) s.i++;
    s.last = null;
    if (s.i >= s.queue.length) { s.phase = 'end'; s.total += s.ok; s.cit += s.err; return; }
    s.phase = 'inspect'; kxSortPrep();
  }
  function kxSortAct(a, b, v) {
    var s = KX.sort, p;
    if (a === 'kxSortStart') kxSortStart();
    else if (!s) return;
    else if (a === 'kxSortFix') {
      p = kxSortCur(); var el = $('#sortFix'), val = el ? String(el.value || '').trim() : '';
      if (!p || !val) { toast('Remplissez le champ avant de tamponner.'); return; }
      patSetFact(p, kxSortKey(s.mode), s.mode === 'author' ? normAuthor(val) : val); persist(); kxSortPrep();
    }
    else if (a === 'kxSortPick') {
      p = kxSortCur(); if (!p || !s.drawers) return;
      var name = s.drawers[+v], good = gkey(name) === gkey(kxSortVal(p, s.mode));
      if (good) s.ok++; else s.err++;
      s.last = { good: good, expected: kxSortVal(p, s.mode), name: name };
      autoFile(p, s.mode); s.phase = 'result';
    }
    else if (a === 'kxSortSkip') { s.queue.push(s.queue.splice(s.i, 1)[0]); kxSortPrep(); }
    else if (a === 'kxSortNext') kxSortNext();
    else if (a === 'kxSortQuit') { KX.sort.phase = 'intro'; }
    render();
    var f = document.querySelector('.dos-sort [data-focus]'); if (f) f.focus();
  }
  function viewToolSort() {
    var s = KX.sort || {}, rule = s.mode === 'author' ? 'AUTEUR' : 'PIÈCE', unf = S.patterns.filter(function(p) { return !p.folder; }).length;
    var head = s.phase && s.phase !== 'intro' && s.phase !== 'end' ? '<div class="dos-sort__hud" role="status"><span>Journée ' + s.day + '</span><span>Règle : ' + rule + '</span><span>Dossier ' + (s.i + 1) + '/' + s.queue.length + '</span><span>Classés ' + s.ok + '</span><span>Citations ' + s.err + '</span></div>' : '';
    var body = '', p = kxSortCur();
    if (!s.phase || s.phase === 'intro') {
      body = '<div class="dos-sort__bulletin"><h2>Bureau de rangement</h2><p>Chaque patron sans dossier arrive au guichet. Inspectez-le, puis glissez-le dans le bon tiroir.</p><p><b>Règle du jour :</b> classer par <b>' + ((s.day || 0) % 2 ? 'PIÈCE' : 'AUTEUR') + '</b>.</p><p class="dos-muted">' + (unf ? unf + ' dossier' + (unf > 1 ? 's' : '') + ' en attente.' : 'Aucun dossier en attente : tout est rangé !') + '</p>' +
        '<button type="button" class="dos-btn dos-btn--primary" data-act="kxSortStart" data-focus="1"' + (unf ? '' : ' disabled') + '>Ouvrir le guichet</button></div>';
    } else if (s.phase === 'end') {
      var pct = s.queue.length ? s.ok / s.queue.length : 1, rank = pct === 1 ? 'Archiviste en chef' : pct >= 0.75 ? 'Archiviste' : pct >= 0.4 ? 'Commis' : 'Stagiaire';
      body = '<div class="dos-sort__bulletin"><h2>Fin de journée ' + s.day + '</h2><p>' + s.ok + ' bien classé' + (s.ok > 1 ? 's' : '') + ', ' + s.err + ' citation' + (s.err > 1 ? 's' : '') + '.</p><p class="dos-sort__rank">Grade : ' + rank + '</p><p class="dos-muted">Total de la session : ' + s.total + ' classés, ' + s.cit + ' citations.</p>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortStart" data-focus="1"' + (unf ? '' : ' disabled') + '>Journée suivante</button><button type="button" class="dos-btn" data-act="kxSortQuit">Fermer le guichet</button></div></div>';
    } else if (p) {
      var des = normAuthor(p.f.designer), gar = p.f.garment || '';
      var dossier = '<div class="dos-sort__dossier"><span class="dos-sort__thumb">' + coverImgHtml(p, p.title) + '</span><div class="dos-sort__fields"><h2>' + esc(p.title) + '</h2>' +
        '<p class="' + (s.mode === 'author' && !des ? 'dos-sort__miss' : '') + '"><small>Auteur</small> ' + (des ? esc(des) : 'MANQUANT') + '</p>' +
        '<p class="' + (s.mode !== 'author' && !gar ? 'dos-sort__miss' : '') + '"><small>Pièce</small> ' + (gar ? esc(gar) : 'MANQUANT') + '</p></div></div>';
      if (s.phase === 'result') {
        body = dossier + '<div class="dos-sort__result"><div class="dos-stamp ' + (s.last.good ? 'dos-stamp--ok' : 'dos-stamp--bad') + '" role="status">' + (s.last.good ? 'CLASSÉ' : 'CITATION') + '</div>' +
          '<p>' + (s.last.good ? 'Bon tiroir, dossier archivé.' : 'Mauvais tiroir ! Le dossier allait dans « ' + esc(s.last.expected) + ' » : il y a été remis.') + '</p>' +
          '<button type="button" class="dos-btn dos-btn--primary" data-act="kxSortNext" data-focus="1">' + (s.i + 1 >= s.queue.length ? 'Fin de journée' : 'Dossier suivant') + '</button></div>';
      } else if (s.need) {
        var isA = s.mode === 'author';
        body = dossier + '<div class="dos-sort__bulletin"><h2>Dossier incomplet</h2><p>La règle du jour demande ' + (isA ? 'l’auteur' : 'la pièce') + ' : renseignez-le avant de tamponner.</p>' +
          (isA ? '<input class="dos-input" id="sortFix" type="text" autocomplete="off" placeholder="Nom de la créatrice" aria-label="Auteur" data-focus="1">' : '<select class="dos-input" id="sortFix" aria-label="Pièce" data-focus="1"><option value="">—</option>' + WR_GARMENTS.map(function(g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select>') +
          '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortFix">Tamponner « complété »</button><button type="button" class="dos-btn" data-act="kxSortSkip">Mettre de côté</button></div></div>';
      } else {
        body = dossier + '<p class="dos-sort__ask">Dans quel tiroir ranger ce dossier ?</p><div class="dos-sort__drawers">' + (s.drawers || []).map(function(d, i) {
          return '<button type="button" class="dos-drawer" data-act="kxSortPick" data-v="' + i + '"' + (i === 0 ? ' data-focus="1"' : '') + '><span class="dos-drawer__label">' + esc(d) + '</span></button>'; }).join('') +
          '</div><button type="button" class="dos-btn dos-btn--sm" data-act="kxSortSkip">Mettre de côté</button>';
      }
    }
    return '<div class="dos-sort">' + head + body + '</div>';
  }
