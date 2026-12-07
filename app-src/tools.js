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
    } else if (t === 'eb') {
      body = window.Ebauche ? window.Ebauche.text() : '';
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
  /* Outil « À partir d'une ébauche » (tool-ebauche.js), chargé à la première ouverture. */
  function viewToolEbauche() {
    if (window.Ebauche) return window.Ebauche.view();
    var sc = document.createElement('script'); sc.src = 'tool-ebauche.js'; sc.onload = function() { render(); }; document.head.appendChild(sc);
    return '<p class="sub">Chargement…</p>';
  }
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
    if (S.toolSub && !TOOLS.some(function(t) { return t[0] === S.toolSub; })) S.toolSub = '';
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
      toolSteppers(S.toolSub === 'eb' ? viewToolEbauche() : S.toolSub === 'gauge' ? viewToolGauge() : S.toolSub === 'r3' ? viewToolR3() : S.toolSub === 'rag' ? viewToolRag() : S.toolSub === 'chart' ? viewToolChart() : S.toolSub === 'ig' ? viewToolIg() : S.toolSub === 'calc' ? viewToolCalc() : viewToolShortRows()) + toolNoteHtml();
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

  /* ============ Rangement des patrons en swipant (patch 96) : le jeu « Papers, Please » vit maintenant dans la Bibliothèque ============ */
  var SORT_DAY = 10;
  function kxSortCur() { var s = KX.sort; return s && s.queue ? S.patterns.find(function(p) { return p.id === s.queue[s.i]; }) : null; }
  function kxSortReset(s) { s.ov = {}; s.sa = false; s.sg = false; s.pk = ''; }
  /* Valeurs affichées sur le dossier : celles du patron, ou celles que la joueuse a choisies pour ce dossier (s.ov). */
  function kxSortVals(p) { var s = KX.sort || {}, o = s.ov || {}; return { a: o.a !== undefined ? o.a : realAuthor(p), g: o.g !== undefined ? o.g : String(p.f.garment || '') }; }
  function kxSortVal(p, mode) { return mode === 'author' ? realAuthor(p) : String(p.f.garment || ''); }
  /* Les patrons d'un même auteur (ou d'une même pièce) se suivent ; ceux sans information passent en dernier. */
  function kxSortQueue(mode) {
    var items = unfiledPatterns().map(function(p) { var v = kxSortVal(p, mode); return { id: p.id, k: v ? gkey(v) : '￿' }; });
    items.sort(function(a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    return items.map(function(x) { return x.id; });
  }
  function kxSortStart() {
    var s = KX.sort || {};
    s.day = (s.day || 0) + 1; s.total = s.total || 0; s.mode = s.mode || 'author';
    s.queue = kxSortQueue(s.mode).slice(0, SORT_DAY); s.i = 0; s.ok = 0; s.aside = 0; s.last = null; s.undo = []; kxSortReset(s);
    s.phase = s.queue.length ? 'card' : 'end'; KX.sort = s;
  }
  function kxSortAdvance() { var s = KX.sort; s.i++; while (s.i < s.queue.length && !kxSortCur()) s.i++; s.phase = s.i >= s.queue.length ? 'end' : 'card'; kxSortReset(s); }
  /* Deux tampons par dossier : AUTEUR et PIÈCE. Le tampon AUTEUR fixe l'auteur du patron, le tampon PIÈCE son type de vêtement.
     Le patron est rangé dans le dossier de l'auteur (ou de la pièce en mode « Par pièce »). Un dossier existant est toujours réutilisé. */
  function kxSortFileCard(p) {
    var s = KX.sort, v = kxSortVals(p), a = s.sa ? v.a : '', g = s.sg ? v.g : '', name = s.mode === 'garment' ? (g || a) : (a || g);
    if (!name) return;
    var k = gkey(name), had = S.folders.find(function(x) { return gkey(x.name) === k; }), f = folderFor(name);
    s.undo.push({ t: 'file', i: s.i, id: p.id, created: had ? '' : f.id, prev: { a: p.f.designer || '', g: p.f.garment || '', folder: p.folder || '' } });
    if (a && a !== realAuthor(p)) patSetFact(p, 'designer', a);
    if (g && g !== String(p.f.garment || '')) patSetFact(p, 'garment', g);
    patSetFolder(p, f.id); persist(); s.ok++; s.total++; s.last = { name: f.name }; kxArchiveHistory('patterns', { action: 'file', itemId: p.id, title: p.title, destination: f.name, mode: s.mode }); kxSortAdvance(); kxArchiveSave('patterns', s, true);
  }
  /* Le dossier est rangé dès que chaque case renseignée est tamponnée. */
  function kxSortTry() {
    var s = KX.sort, p = kxSortCur(); if (!p) return;
    var v = kxSortVals(p);
    if ((v.a || v.g) && (!v.a || s.sa) && (!v.g || s.sg)) kxSortFileCard(p);
  }
  function kxSortStamp(k) {
    var s = KX.sort, p = kxSortCur(); if (!p || (k !== 'a' && k !== 'g')) return;
    if (!kxSortVals(p)[k]) { s.phase = 'pick'; s.pk = k; return; }
    s['s' + k] = !s['s' + k]; kxSortTry();
  }
  /* Droite = ranger : pose les deux tampons d'un coup (les cases vides sont ignorées). */
  function kxSortYes() {
    var s = KX.sort, p = kxSortCur(); if (!p) return;
    var v = kxSortVals(p);
    if (!v.a && !v.g) { s.phase = 'pick'; s.pk = 'a'; return; }
    s.sa = !!v.a; s.sg = !!v.g; kxSortFileCard(p);
  }
  function kxSortNo() { var s = KX.sort, p = kxSortCur(); if (!p) return; s.undo.push({ t: 'aside', i: s.i }); s.aside++; s.last = null; kxArchiveHistory('patterns', { action: 'later', itemId: p.id, title: p.title }); kxSortAdvance(); kxArchiveSave('patterns', s, true); }
  function kxSortOptions(k) {
    var seen = {}, out = [];
    function add(x) { x = String(x || '').trim(); var key = gkey(x); if (x && !seen[key] && !isFakeAuthor(x)) { seen[key] = 1; out.push(x); } }
    if (k === 'g') WR_GARMENTS.forEach(add);
    S.patterns.forEach(function(p) { add(k === 'a' ? realAuthor(p) : p.f.garment); });
    return out.sort(function(x, y) { return x.localeCompare(y, 'fr'); });
  }
  function kxSortSet(val) {
    var s = KX.sort, p = kxSortCur(), k = s ? s.pk : ''; val = String(val || '').trim();
    if (!p || (k !== 'a' && k !== 'g') || !val) return false;
    var key = gkey(val), same = kxSortOptions(k).find(function(x) { return gkey(x) === key; });
    s.ov[k] = same || (k === 'a' ? normAuthor(val) : val); s['s' + k] = true; s.phase = 'card'; s.pk = ''; kxSortTry(); return true;
  }
  function kxSortUndo() {
    var s = KX.sort, u = s.undo.pop(); if (!u) return;
    if (u.t === 'file') {
      var p = S.patterns.find(function(x) { return x.id === u.id; });
      if (p) { patSetFact(p, 'designer', u.prev.a); patSetFact(p, 'garment', u.prev.g); if (u.prev.folder) patSetFolder(p, u.prev.folder); else patSetFolderField(p, ''); }
      if (u.created) { var i = S.folders.findIndex(function(f) { return f.id === u.created; }); if (i >= 0 && !S.patterns.some(function(x) { return x.folder === u.created; })) { foldersRemoveAt(i); saveFolders(); } }
      persist(); s.ok--; s.total--;
    } else s.aside--;
    s.i = u.i; s.phase = 'card'; s.last = null; kxSortReset(s); kxArchiveHistory('patterns', { action: 'undo', itemId: u.id || '' }); kxArchiveSave('patterns', s, true);
  }
  function kxSortAct(a, b, v) {
    var s = KX.sort;
    if ((a === 'kxSortYes' || a === 'kxSortNo') && kxFly(a, b, v, kxSortAct)) return;
    if (a === 'kxSortSound') { keep('carnet.archiveBureau.sound.enabled', !kxArchiveSoundEnabled()); render(); return; }
    if (a === 'kxSortStart') kxSortStart();
    else if (!s) return;
    else if (a === 'kxSortMode') s.mode = v === 'garment' ? 'garment' : 'author';
    else if (a === 'kxSortYes') kxSortYes();
    else if (a === 'kxSortNo') kxSortNo();
    else if (a === 'kxSortStamp') kxSortStamp(v);
    else if (a === 'kxSortOther') { if (kxSortCur()) { s.phase = 'pick'; s.pk = v === 'g' ? 'g' : 'a'; } }
    else if (a === 'kxSortBack') { if (s.phase === 'pick') { s.phase = 'card'; s.pk = ''; } }
    else if (a === 'kxSortFolder') { if (!kxSortSet(v)) return; }
    else if (a === 'kxSortNew') { var el = $('#sortNew'); if (!kxSortSet(el ? el.value : '')) { toast('Écrivez un nom.'); return; } }
    else if (a === 'kxSortUndo') kxSortUndo();
    else if (a === 'kxSortQuit') { KX.sortOn = false; s.phase = 'intro'; }
    else if (a === 'kxSortHistory') { KX.historyView = 'patterns'; KX.sortOn = false; }
    if (a === 'kxSortStart') KX.sortOn = true;
    kxArchiveSave('patterns', KX.sort, KX.sortOn || KX.historyView === 'patterns');
    if (a === 'kxSortYes' || a === 'kxSortNo' || a === 'kxSortUndo') kxArchivePlaySound(a === 'kxSortUndo' ? 'undo' : 'stamp');
    render();
    var f = document.querySelector('.dos-sort [data-focus]'); if (f) f.focus();
  }

  /* ============ Pin Papers : rangement des épingles ============ */
  var PIN_SORT_DAY = 10;
  function kxPinSortCur() {
    var s = KX.pinSort;
    return s && s.queue ? S.ideas.find(function(x) { return x.id === s.queue[s.i]; }) : null;
  }
  function kxPinSortSave(active) { kxArchiveSave('pins', KX.pinSort, active); }
  function kxPinSortSuggest(item) {
    var txt = gkey(String(item.title || '') + ' ' + String(item.note || ''));
    var rules = [
      { tag: 'Point / Motif', words: ['point','maille','torsade','motif','jacquard','dentelle','cable','côtes','cote'] },
      { tag: 'Association Fils', words: ['fil','laine','yarn','couleur','coloris','écheveau','echeveau','pelote'] },
      { tag: 'Coupe / Col', words: ['col','manche','coupe','raglan','emmanchure','silhouette','encolure'] },
      { tag: 'Projet Futur', words: ['projet','tricoter','crochet','pull','gilet','bonnet','écharpe','echarpe','cardigan'] }
    ];
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].words.some(function(w) { return txt.indexOf(gkey(w)) >= 0; })) return rules[i].tag;
    }
    return 'Inspiration';
  }
  function kxPinSortStart() {
    var old = KX.pinSort || {}, queue = S.ideas.filter(function(x) { return !x.archiveFiledAt; }).map(function(x) { return x.id; });
    KX.pinSort = {
      day: (old.day || 0) + 1, total: old.total || 0, queue: queue.slice(0, PIN_SORT_DAY),
      i: 0, ok: 0, aside: 0, undo: [], phase: queue.length ? 'card' : 'end',
      selectedTag: '', selectedBoards: [], suggestionAccepted: false
    };
    var first = kxPinSortCur();
    if (first) { KX.pinSort.selectedTag = first.tag || 'Inspiration'; KX.pinSort.selectedBoards = pinBoardIds(first).slice(); }
    kxPinSortSave(true);
  }
  function kxPinSortNext() {
    var s = KX.pinSort;
    s.i++;
    while (s.i < s.queue.length && !kxPinSortCur()) s.i++;
    s.phase = s.i >= s.queue.length ? 'end' : 'card';
    var next = kxPinSortCur();
    s.selectedTag = next ? (next.tag || 'Inspiration') : '';
    s.selectedBoards = next ? pinBoardIds(next).slice() : [];
    s.suggestionAccepted = false;
  }
  function kxPinSortAct(a, b, v) {
    var s = KX.pinSort, item = kxPinSortCur();
    if ((a === 'kxPinFile' || a === 'kxPinLater') && item && kxFly(a, b, v, kxPinSortAct)) return;
    if (a === 'kxPinSound') { keep('carnet.archiveBureau.sound.enabled', !kxArchiveSoundEnabled()); render(); return; }
    if (a === 'kxPinStart') { kxPinSortStart(); KX.pinSortOn = true; }
    else if (a === 'kxPinQuit') { KX.pinSortOn = false; kxPinSortSave(false); }
    else if (a === 'kxPinHistory') { KX.historyView = 'pins'; KX.pinSortOn = false; }
    else if (a === 'kxPinTag' && s) { s.selectedTag = v; }
    else if (a === 'kxPinBoard' && s) {
      var id = v, ix = s.selectedBoards.indexOf(id);
      if (ix >= 0) s.selectedBoards.splice(ix, 1); else s.selectedBoards.push(id);
    }
    else if (a === 'kxPinSuggest' && item && s) { s.selectedTag = kxPinSortSuggest(item); s.suggestionAccepted = true; }
    else if (a === 'kxPinLater' && item && s) {
      s.undo.push({ action: 'later', id: item.id, i: s.i });
      s.aside++; kxArchiveHistory('pins', { action: 'later', itemId: item.id, title: item.title || '' });
      kxPinSortNext();
    }
    else if (a === 'kxPinFile' && item && s) {
      if (!s.selectedTag) { toast('Choisissez une catégorie avant de ranger.'); return; }
      var prev = { tag: item.tag || '', boards: (item.boards || []).slice(), archiveFiledAt: item.archiveFiledAt || null };
      s.undo.push({ action: 'file', id: item.id, i: s.i, prev: prev });
      item.tag = s.selectedTag;
      item.boards = s.selectedBoards.filter(function(id) { return S.boards.some(function(x) { return x.id === id; }); });
      item.archiveFiledAt = Date.now();
      saveIdeas();
      s.ok++; s.total++;
      kxArchiveHistory('pins', { action: 'file', itemId: item.id, title: item.title || '', tag: item.tag, boards: item.boards.slice() });
      kxPinSortNext();
    }
    else if (a === 'kxPinUndo' && s && s.undo.length) {
      var u = s.undo.pop();
      if (u.action === 'file') {
        var p = S.ideas.find(function(x) { return x.id === u.id; });
        if (p) { p.tag = u.prev.tag; p.boards = u.prev.boards.slice(); if (u.prev.archiveFiledAt) p.archiveFiledAt = u.prev.archiveFiledAt; else delete p.archiveFiledAt; saveIdeas(); }
        s.ok = Math.max(0, s.ok - 1); s.total = Math.max(0, s.total - 1);
      } else s.aside = Math.max(0, s.aside - 1);
      s.i = u.i; s.phase = 'card'; s.selectedTag = ''; s.selectedBoards = [];
      kxArchiveHistory('pins', { action: 'undo', itemId: u.id });
    }
    kxPinSortSave(KX.pinSortOn || a !== 'kxPinQuit');
    if (a === 'kxPinFile' || a === 'kxPinLater' || a === 'kxPinUndo') kxArchivePlaySound(a === 'kxPinUndo' ? 'undo' : 'stamp');
    render();
  }

  function viewArchiveHistory(kind) {
    var rows = load('carnet.archiveBureau.' + kind + '.history', []);
    if (!Array.isArray(rows)) rows = [];
    var title = kind === 'pins' ? 'Historique des pins' : 'Historique des patrons';
    return '<div class="dos-sort"><div class="dos-row dos-between"><h1 class="dos-h1">' + title + '</h1><button class="dos-btn" data-act="kxArchiveHistoryBack" data-v="' + kind + '">← Retour au bureau</button></div>' +
      (rows.length ? '<div class="dos-sort__bulletin"><ol class="dos-archive-history">' + rows.map(function(r) {
        var date = new Date(r.at || Date.now()).toLocaleString('fr-BE');
        var action = r.action === 'file' ? 'Classé' : r.action === 'later' ? 'Mis de côté' : 'Annulation';
        return '<li><b>' + esc(action) + '</b> · ' + esc(r.title || r.itemId || 'Dossier') + (r.destination ? ' → ' + esc(r.destination) : '') + (r.tag ? ' · ' + esc(r.tag) : '') + '<small>' + esc(date) + '</small></li>';
      }).join('') + '</ol></div>' : '<div class="dos-sort__bulletin">Aucune opération enregistrée pour le moment.</div>') + '</div>';
  }
  /* Barre du jeu (patch 107) : une seule ligne compacte (retour, progression, score, annuler, historique, son). */
  function kxGameBar(o) {
    var snd = kxArchiveSoundEnabled(), pr = o.prog, n = pr && pr.queue ? pr.queue.length : 0, ib = function(act, lab, glyph, extra) {
      return '<button type="button" class="dos-btn dos-gbar__btn" data-act="' + act + '" aria-label="' + esc(lab) + '" title="' + esc(lab) + '"' + (extra || '') + '>' + glyph + '</button>';
    };
    return '<div class="dos-gbar">' + ib(o.back, o.backLabel, '←') +
      (pr ? '<div class="dos-gbar__prog" role="status"><b>Journée ' + pr.day + ' · ' + (pr.i + 1) + '/' + n + '</b><span class="dos-gbar__bar"><i style="width:' + Math.round(100 * pr.i / Math.max(1, n)) + '%"></i></span></div><span class="dos-gbar__score" aria-label="' + pr.ok + ' rangés, ' + pr.aside + ' mis de côté">✓ ' + pr.ok + ' · ↷ ' + pr.aside + '</span>' : '<span class="dos-gbar__prog"></span>') +
      (o.undo ? ib(o.undo, 'Annuler le dernier', '↶') : '') + ib(o.hist, 'Historique', '🕘') + ib(o.snd, 'Son : ' + (snd ? 'activé' : 'désactivé'), snd ? '🔊' : '🔇', ' aria-pressed="' + snd + '"') + '</div>';
  }
  /* Envol de la carte quand on appuie sur un bouton (comme au glisser) ; rappelle ensuite la même action sans bouton. */
  function kxFly(a, b, v, fn) {
    if (!b || b.nodeType !== 1 || KX.flying) return false;
    var c = document.querySelector('[data-swipe]'); if (!c) return false;
    var dir = /Yes|File/.test(a) ? 1 : -1;
    KX.flying = true; c.classList.add('is-out'); c.style.transform = 'translateX(' + dir * Math.max(window.innerWidth, 400) + 'px) rotate(' + dir * 12 + 'deg)'; c.style.setProperty(dir > 0 ? '--sw-yes' : '--sw-no', 1); c.style.opacity = '0';
    setTimeout(function() { KX.flying = false; fn(a, null, v); }, 200);
    return true;
  }
  function viewPinSortGame() {
    var s = KX.pinSort || { phase: 'intro', day: 0, total: 0 }, item = kxPinSortCur(), body = '';
    var pending = S.ideas.filter(function(x) { return !x.archiveFiledAt; }).length, playing = s.phase === 'card' && !!item;
    var hud = kxGameBar({ back: 'kxPinQuit', backLabel: 'Retour aux idées', hist: 'kxPinHistory', snd: 'kxPinSound', undo: playing && s.undo.length ? 'kxPinUndo' : '', prog: playing ? s : null });
    if (s.phase === 'intro') {
      body = '<div class="dos-sort__bulletin"><h2>Bureau des archives visuelles</h2><p>Chaque inspiration arrive au guichet. Attribuez-lui une catégorie et, si vous le souhaitez, un ou plusieurs tableaux. Rien n’est supprimé : vous pouvez toujours revenir sur vos classements.</p><p class="dos-muted">' + pending + ' pin' + (pending > 1 ? 's' : '') + ' à traiter.</p><button class="dos-btn dos-btn--primary" data-act="kxPinStart"' + (pending ? '' : ' disabled') + '>Ouvrir le guichet</button></div>';
    } else if (s.phase === 'end') {
      body = '<div class="dos-sort__bulletin"><h2>Fin de journée ' + s.day + '</h2><p>' + s.ok + ' rangé(s), ' + s.aside + ' mis de côté.</p><p class="dos-muted">Total traité : ' + s.total + '</p><div class="dos-row dos-wrap"><button class="dos-btn dos-btn--primary" data-act="kxPinStart"' + (pending ? '' : ' disabled') + '>Journée suivante</button> <button class="dos-btn" data-act="kxPinQuit">Fermer le guichet</button>' + (s.undo && s.undo.length ? '<button class="dos-btn dos-btn--sm" data-act="kxPinUndo">↶ Annuler le dernier</button>' : '') + '</div></div>';
    } else if (item) {
      var media = item.mediaId ? (item.mediaType === 'video' ? '<video playsinline muted loop autoplay data-blob-id="' + esc(item.mediaId) + '" class="dos-pinpapers__media"></video>' : '<img data-blob-id="' + esc(item.mediaId) + '" class="dos-pinpapers__media" alt="' + esc(item.title || 'Inspiration') + '">') : '<span class="dos-pincard__txt" aria-hidden="true">📌</span>';
      var tag = s.selectedTag || item.tag || 'Inspiration', sug = kxPinSortSuggest(item);
      var chip = function(act, val, on, label) { return '<button type="button" class="dos-chipbtn' + (on ? ' is-on' : '') + '" data-act="' + act + '" data-v="' + esc(val) + '" aria-pressed="' + on + '">' + label + '</button>'; };
      body = '<div class="dos-desk dos-desk--pin"><div class="dos-swipe"><div class="dos-swipe__card" data-swipe="pin" tabindex="0" role="group" aria-label="' + esc(item.title || 'Inspiration') + '. Flèche droite : ranger. Flèche gauche : plus tard.">' +
        '<span class="dos-swipe__img">' + media + '</span><span class="dos-swipe__tag dos-swipe__tag--yes" aria-hidden="true">RANGER</span><span class="dos-swipe__tag dos-swipe__tag--no" aria-hidden="true">PLUS TARD</span>' +
        '<span class="dos-swipe__cap"><b>' + esc(item.title || 'Inspiration sans titre') + '</b>' + (item.note ? '<small>' + esc(item.note) + '</small>' : '') + '</span></div></div>' +
        '<div class="dos-chips" role="group" aria-label="Catégorie">' + ideaTags().map(function(t) { return chip('kxPinTag', t, tag === t, (t === sug ? '✦ ' : '') + esc(t)); }).join('') + '</div>' +
        (S.boards.length ? '<div class="dos-chips dos-chips--boards" role="group" aria-label="Tableaux (facultatif)"><span class="dos-chips__lab">Tableaux</span>' + S.boards.map(function(board) { return chip('kxPinBoard', board.id, s.selectedBoards.indexOf(board.id) >= 0, esc(board.name)); }).join('') + '</div>' : '') +
        '<div class="dos-sort__actions"><button type="button" class="dos-btn" data-act="kxPinLater">← Plus tard</button><button type="button" class="dos-btn dos-btn--primary" data-act="kxPinFile" data-focus="1">Ranger →</button></div></div>';
    }
    return '<div class="dos-sort dos-pinpapers' + (playing ? ' dos-sort--play' : '') + '">' + hud + (playing ? '' : '<h1 class="dos-h1">Ranger mes pins</h1>') + body + '</div>';
  }

  function viewSortGame() {
    var s = KX.sort || { phase: 'intro', mode: 'author', day: 0, total: 0 }, ph = s.phase || 'intro', unf = unfiledPatterns().length, p = kxSortCur(), body = '';
    var playing = ph === 'card' || ph === 'pick';
    var top = kxGameBar({ back: 'kxSortQuit', backLabel: 'Retour à la bibliothèque', hist: 'kxSortHistory', snd: 'kxSortSound', undo: playing && s.undo && s.undo.length ? 'kxSortUndo' : '', prog: playing ? s : null }) + (playing ? '' : '<h1 class="dos-h1">Ranger mes patrons</h1>');
    var hud = '';
    var undo = s.undo && s.undo.length ? '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSortUndo">↶ Annuler le dernier</button>' : '';
    var last = s.last && s.last.name ? '<p class="dos-sort__last" role="status"><span class="dos-stamp dos-stamp--ok dos-stamp--sm">CLASSÉ</span> dans « ' + esc(s.last.name) + ' »</p>' : '';
    if (ph === 'intro') {
      body = '<div class="dos-sort__bulletin"><h2>Bureau de rangement</h2><p>Chaque patron sans dossier arrive au guichet avec <b>deux tampons</b> : <b>AUTEUR</b> et <b>PIÈCE</b>. Tamponnez les deux, ou <b>glissez l’image vers la droite</b> pour poser les deux d’un coup. <b>Vers la gauche</b> : à plus tard.</p>' +
        '<div class="dos-seg" role="group" aria-label="Dossier au nom de"><button type="button" data-act="kxSortMode" data-v="author"' + (s.mode !== 'garment' ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>Par auteur</button><button type="button" data-act="kxSortMode" data-v="garment"' + (s.mode === 'garment' ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>Par pièce</button></div>' +
        '<p class="dos-muted">Le dossier porte le nom de l’' + (s.mode === 'garment' ? 'pièce' : 'auteur') + '. L’autre information est enregistrée sur le patron.</p>' +
        '<p class="dos-muted">' + (unf ? unf + ' patron' + (unf > 1 ? 's' : '') + ' à classer.' : 'Rien à classer : tout est rangé !') + '</p>' +
        '<button type="button" class="dos-btn dos-btn--primary" data-act="kxSortStart" data-focus="1"' + (unf ? '' : ' disabled') + '>Ouvrir le guichet</button></div>';
    } else if (ph === 'end') {
      var done = s.ok + s.aside, pct = done ? s.ok / done : 1, rank = pct === 1 ? 'Archiviste en chef' : pct >= 0.75 ? 'Archiviste' : pct >= 0.4 ? 'Commis' : 'Stagiaire';
      body = '<div class="dos-sort__bulletin"><h2>Fin de journée ' + s.day + '</h2><p>' + (s.queue.length ? s.ok + ' rangé' + (s.ok > 1 ? 's' : '') + ', ' + s.aside + ' mis de côté.' : 'Rien à classer : tout est rangé !') + '</p>' + (s.queue.length ? '<p class="dos-sort__rank">Grade : ' + rank + '</p>' : '') + '<p class="dos-muted">Total de la session : ' + s.total + ' rangés.</p>' + last +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortStart" data-focus="1"' + (unf ? '' : ' disabled') + '>Journée suivante' + (unf ? ' (' + unf + ' restants)' : '') + '</button><button type="button" class="dos-btn" data-act="kxSortQuit">Fermer le guichet</button>' + undo + '</div></div>';
    } else if (p && ph === 'pick') {
      var pk = s.pk === 'g' ? 'g' : 'a', opts = kxSortOptions(pk);
      body = '<div class="dos-sort__bulletin"><h2>' + (pk === 'a' ? 'Quel auteur ?' : 'Quelle pièce ?') + '</h2><p class="dos-muted">« ' + esc(p.title) + ' »</p>' +
        '<input class="dos-input" id="sortQ" type="search" autocomplete="off" aria-label="Chercher" placeholder="Chercher…" data-focus="1">' +
        '<div class="dos-sort__folders" id="sortFolders">' + (opts.length ? opts.map(function(o) {
          return '<button type="button" class="dos-btn dos-sort__folder" data-act="kxSortFolder" data-v="' + esc(o) + '" data-name="' + esc(gkey(o)) + '"><span>' + esc(o) + '</span></button>';
        }).join('') : '<p class="dos-muted">Rien dans la liste : saisissez-le ci-dessous.</p>') + '</div>' +
        '<div class="dos-row"><input class="dos-input dos-grow" id="sortNew" type="text" autocomplete="off" aria-label="' + (pk === 'a' ? 'Nom de l’auteur' : 'Nom de la pièce') + '" placeholder="' + (pk === 'a' ? 'Ou un autre auteur…' : 'Ou une autre pièce…') + '"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortNew">Valider</button></div>' +
        '<button type="button" class="dos-btn" data-act="kxSortBack">← Retour au patron</button></div>';
    } else if (p) {
      var v = kxSortVals(p), dest = s.mode === 'garment' ? (v.g || v.a) : (v.a || v.g);
      var slot = function(k, label) {
        var val = v[k], on = !!s['s' + k];
        return '<div class="dos-sort__slot' + (on ? ' is-on' : '') + '"><small class="dos-muted">' + label + '</small><b>' + (val ? esc(val) : 'inconnu') + '</b>' +
          '<span class="dos-sort__slotbtns"><button type="button" class="dos-btn dos-sort__stamp" data-act="kxSortStamp" data-v="' + k + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Retirer le tampon ' : 'Tamponner ') + label + '">' + (on ? '<span class="dos-stamp dos-stamp--ok dos-stamp--sm">' + label + ' ✓</span>' : (val ? 'Tamponner' : 'Choisir…')) + '</button>' +
          '<button type="button" class="dos-btn dos-btn--sm dos-sort__chg" data-act="kxSortOther" data-v="' + k + '" aria-label="Changer ' + label + '" title="Changer">✎</button></span></div>';
      };
      body = '<div class="dos-desk"><div class="dos-swipe">' + last + '<div class="dos-swipe__card" data-swipe="1" tabindex="0" role="group" aria-label="' + esc(p.title) + '. Flèche droite : ranger. Flèche gauche : plus tard. Touches 1 et 2 : tampons auteur et pièce.">' +
        '<span class="dos-swipe__img">' + coverImgHtml(p, p.title) + '</span><span class="dos-swipe__tag dos-swipe__tag--yes" aria-hidden="true">RANGER</span><span class="dos-swipe__tag dos-swipe__tag--no" aria-hidden="true">PLUS TARD</span>' +
        '<span class="dos-swipe__cap"><b>' + esc(p.title) + '</b></span></div></div>' +
        '<div class="dos-desk__dest"><span>Dossier : <b>' + (dest ? esc(dest) : 'à choisir') + '</b></span><span class="dos-seg dos-seg--mini" role="group" aria-label="Dossier au nom de"><button type="button" data-act="kxSortMode" data-v="author" aria-pressed="' + (s.mode !== 'garment') + '">Auteur</button><button type="button" data-act="kxSortMode" data-v="garment" aria-pressed="' + (s.mode === 'garment') + '">Pièce</button></span></div>' +
        '<div class="dos-sort__stamps">' + slot('a', 'AUTEUR') + slot('g', 'PIÈCE') + '</div>' +
        '<div class="dos-sort__actions"><button type="button" class="dos-btn" data-act="kxSortNo">← Plus tard</button><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortYes" data-focus="1">Ranger →</button></div></div>';
    }
    return '<div class="dos-sort' + (ph === 'card' ? ' dos-sort--play' : '') + '">' + top + hud + body + '</div>';
  }
  /* Glisser l'image : droite = ranger, gauche = plus tard (souris, doigt, stylet). Écouteurs au niveau du document : l'écran est redessiné à chaque action. */
  (function() {
    var SW = null, THRESH = 90;
    function setPos(c, dx) {
      c.style.transform = dx ? 'translateX(' + dx + 'px) rotate(' + (dx / 24) + 'deg)' : '';
      c.style.setProperty('--sw-yes', Math.max(0, Math.min(1, dx / THRESH)));
      c.style.setProperty('--sw-no', Math.max(0, Math.min(1, -dx / THRESH)));
    }
    document.addEventListener('pointerdown', function(e) {
      var c = e.target.closest && e.target.closest('[data-swipe]');
      if (!c || (e.pointerType === 'mouse' && e.button !== 0)) return;
      SW = { el: c, x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, moved: false, t: Date.now() };
      try { c.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ }
    });
    document.addEventListener('pointermove', function(e) {
      if (!SW || e.pointerId !== SW.id) return;
      var dx = e.clientX - SW.x, dy = e.clientY - SW.y;
      if (!SW.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) SW.moved = true;
      if (SW.moved) { SW.dx = dx; SW.el.classList.add('is-drag'); setPos(SW.el, dx); }
    });
    function end(e) {
      if (!SW || e.pointerId !== SW.id) return;
      var c = SW.el, dx = SW.dx, fast = Math.abs(dx) / Math.max(1, Date.now() - SW.t) > 0.5 && Math.abs(dx) > 40;
      var moved = SW.moved; SW = null; c.classList.remove('is-drag');
      if (e.type !== 'pointercancel' && moved && (Math.abs(dx) > THRESH || fast)) {
        var dir = dx > 0 ? 1 : -1; c.classList.add('is-out'); setPos(c, dir * Math.max(window.innerWidth, 400)); c.style.opacity = '0';
        var pin = c.getAttribute('data-swipe') === 'pin'; setTimeout(function() { if (pin) kxPinSortAct(dir > 0 ? 'kxPinFile' : 'kxPinLater'); else kxSortAct(dir > 0 ? 'kxSortYes' : 'kxSortNo'); }, 180);
      } else setPos(c, 0);
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('keydown', function(e) {
      var s = KX.sort; if (!KX.sortOn || S.tab !== 'lib' || !s || s.phase !== 'card' || DLG || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); kxSortAct('kxSortYes'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); kxSortAct('kxSortNo'); }
    });
    document.addEventListener('keydown', function(e) {
      var s = KX.pinSort; if (!KX.pinSortOn || S.tab !== 'idea' || !s || s.phase !== 'card' || DLG || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); kxPinSortAct('kxPinFile'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); kxPinSortAct('kxPinLater'); }
    });
    document.addEventListener('input', function(e) {
      if (!e.target || e.target.id !== 'sortQ') return;
      var q = gkey(e.target.value); document.querySelectorAll('#sortFolders [data-name]').forEach(function(b) { b.hidden = !!q && b.dataset.name.indexOf(q) < 0; });
    });
  })();
  /* ============ Wishlist (patch 97) : cœur à côté des favoris, deux rubriques « Laines » et « Patrons » ============ */
  function wishSeed() {
    var c = []; for (var i = 1; i <= 19; i++) c.push('assets/wish/c' + (i < 10 ? '0' : '') + i + '.jpg');
    return [{ id: 'wy-cwb', brand: 'Lana Grossa', name: 'Cool Wool Baby', price: '6,15 €', desc: 'Lana Grossa Cool Wool Baby est composé de 100 % pure laine mérinos extrafine d’Australie.', comp: '100 % pure laine mérinos extrafine', wl: '50 g · 220 m', needles: '2,50–3,00 mm', gauge: '28 m × 39 rgs', care: '30 °C · séchage à plat', url: 'https://lindehobby.be/', img: 'assets/wish/cwb.jpg', colors: c, more: 43 }];
  }
  function wishSave() { keep('carnet.wish', S.wish); }
  function wishUrl(u) { return /^https?:\/\//i.test(u || '') ? String(u) : ''; }
  function wishYarnHtml(y) {
    var specs = [['Composition', y.comp], ['Poids / métrage', y.wl], ['Aiguilles', y.needles], ['Échantillon', y.gauge], ['Entretien', y.care]].filter(function(r) { return r[1]; });
    var u = wishUrl(y.url), cols = (y.colors || []).map(function(c) { return '<span class="dos-swatch"><img src="' + esc(c) + '" alt="" loading="lazy"></span>'; }).join('');
    var more = y.more > 0 ? (u ? '<a class="dos-swatch dos-swatch--more" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"><b>+' + esc(y.more) + '</b><small>toutes</small></a>' : '<span class="dos-swatch dos-swatch--more"><b>+' + esc(y.more) + '</b><small>toutes</small></span>') : '';
    return '<article class="dos-yarn"><div class="dos-yarn__img">' + (y.img ? '<img src="' + esc(y.img) + '" alt="' + esc((y.brand ? y.brand + ' ' : '') + y.name) + '" loading="lazy">' : '<span class="dos-yarn__ph" aria-hidden="true">' + blissIco('yarn') + '</span>') + '</div>' +
      '<div class="dos-yarn__body">' + (y.brand ? '<small class="dos-yarn__brand">' + esc(y.brand) + '</small>' : '') +
      '<div class="dos-row dos-between"><h2 class="dos-yarn__name">' + esc(y.name) + '</h2>' + (y.price ? '<b class="dos-yarn__price">' + esc(y.price) + '</b>' : '') + '</div>' +
      (y.desc ? '<p class="dos-muted">' + esc(y.desc) + '</p>' : '') +
      (specs.length ? '<dl class="dos-yarn__specs">' + specs.map(function(r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (cols || more ? '<h3 class="dos-yarn__h">Couleurs</h3><div class="dos-yarn__colors">' + cols + more + '</div>' : '') +
      '<div class="dos-row dos-wrap">' + (u ? '<a class="dos-btn" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Voir sur le site</a>' : '') + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxWishDel" data-v="y" data-id="' + esc(y.id) + '" aria-label="Retirer ' + esc(y.name) + ' de la wishlist">Retirer</button></div></div></article>';
  }
  function wishPatHtml(w) {
    var u = wishUrl(w.url);
    return '<article class="dos-panel dos-wishpat"><div class="dos-wishpat__txt"><b>' + esc(w.title) + '</b>' + (w.designer ? '<small class="dos-muted">' + esc(w.designer) + '</small>' : '') + (w.note ? '<p class="dos-muted">' + esc(w.note) + '</p>' : '') + '</div>' +
      '<div class="dos-row dos-wrap">' + (u ? '<a class="dos-btn" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>' : '') + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxWishDel" data-v="p" data-id="' + esc(w.id) + '" aria-label="Retirer ' + esc(w.title) + ' de la wishlist">Retirer</button></div></article>';
  }
  function viewWish() {
    var w = S.wish, t = KX.wishTab === 'patron' ? 'patron' : 'laine', f = KX.wishForm || '';
    var fld = function(id, label, ph, req) { return '<label class="dos-wr__f"><span>' + label + (req ? ' *' : '') + '</span><input class="dos-input" id="' + id + '" type="text" autocomplete="off" placeholder="' + esc(ph || '') + '"></label>'; };
    var form = '';
    if (f === 'y' && t === 'laine') form = '<section class="dos-panel dos-wishform" aria-label="Ajouter une laine"><h2 class="dos-h3">Ajouter une laine</h2>' + fld('wyName', 'Nom', 'Cool Wool Baby', 1) + fld('wyBrand', 'Marque', 'Lana Grossa') + fld('wyPrice', 'Prix', '6,15 €') + fld('wyComp', 'Composition', '100 % laine mérinos') + fld('wyWl', 'Poids / métrage', '50 g · 220 m') + fld('wyNeedles', 'Aiguilles', '2,50–3,00 mm') + fld('wyGauge', 'Échantillon', '28 m × 39 rgs') + fld('wyCare', 'Entretien', '30 °C · séchage à plat') + fld('wyUrl', 'Lien', 'https://lindehobby.be/…') +
      '<div class="dos-row"><button type="button" class="dos-btn dos-btn--primary" data-act="kxWishSave" data-v="y">Ajouter</button><button type="button" class="dos-btn" data-act="kxWishCancel">Annuler</button></div></section>';
    if (f === 'p' && t === 'patron') form = '<section class="dos-panel dos-wishform" aria-label="Ajouter un patron"><h2 class="dos-h3">Ajouter un patron</h2>' + fld('wpTitle', 'Titre', 'Nom du patron', 1) + fld('wpDesigner', 'Créatrice', '') + fld('wpUrl', 'Lien', 'https://…') + fld('wpNote', 'Note', 'Pour quelle laine, quelle taille…') +
      '<div class="dos-row"><button type="button" class="dos-btn dos-btn--primary" data-act="kxWishSave" data-v="p">Ajouter</button><button type="button" class="dos-btn" data-act="kxWishCancel">Annuler</button></div></section>';
    var list = t === 'laine' ? (w.yarns.length ? '<div class="dos-yarns">' + w.yarns.map(wishYarnHtml).join('') + '</div>' : '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">Aucune laine pour l’instant.</p></div>')
      : (w.patterns.length ? '<div class="dos-col">' + w.patterns.map(wishPatHtml).join('') + '</div>' : '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">Aucun patron dans la wishlist pour l’instant.</p></div>');
    return '<header class="dos-pagehead dos-row dos-between"><div><h1 class="dos-h1"><span aria-hidden="true">♥</span> Ma wishlist</h1><p class="dos-muted">Ce que je veux tricoter un jour.</p></div>' +
      (form ? '' : '<button type="button" class="dos-btn dos-btn--primary" data-act="kxWishAdd" data-v="' + (t === 'laine' ? 'y' : 'p') + '">+ Ajouter ' + (t === 'laine' ? 'une laine' : 'un patron') + '</button>') + '</header>' +
      '<div class="dos-seg dos-seg--one dos-spaced" role="group" aria-label="Rubrique de la wishlist"><button type="button" data-act="kxWishTab" data-v="laine" aria-pressed="' + (t === 'laine') + '">Laines (' + w.yarns.length + ')</button><button type="button" data-act="kxWishTab" data-v="patron" aria-pressed="' + (t === 'patron') + '">Patrons (' + w.patterns.length + ')</button></div>' + form + list;
  }
  function kxWishAct(a, b, v) {
    var w = S.wish, g = function(id) { var e = $('#' + id); return e ? String(e.value || '').trim() : ''; };
    if (a === 'kxWishTab') { KX.wishTab = v === 'patron' ? 'patron' : 'laine'; KX.wishForm = ''; }
    else if (a === 'kxWishAdd') KX.wishForm = v === 'p' ? 'p' : 'y';
    else if (a === 'kxWishCancel') KX.wishForm = '';
    else if (a === 'kxWishSave') {
      if (v === 'y') {
        if (!g('wyName')) { toast('Donnez un nom à la laine.'); return; }
        w.yarns.push({ id: 'wy' + uid(), brand: g('wyBrand'), name: g('wyName'), price: g('wyPrice'), desc: '', comp: g('wyComp'), wl: g('wyWl'), needles: g('wyNeedles'), gauge: g('wyGauge'), care: g('wyCare'), url: wishUrl(g('wyUrl')), img: '', colors: [], more: 0 });
      } else {
        if (!g('wpTitle')) { toast('Donnez un titre au patron.'); return; }
        w.patterns.push({ id: 'wp' + uid(), title: g('wpTitle'), designer: g('wpDesigner'), url: wishUrl(g('wpUrl')), note: g('wpNote') });
      }
      wishSave(); KX.wishForm = ''; toast('Ajouté à la wishlist ♥');
    } else if (a === 'kxWishDel') {
      var id = b && b.dataset ? b.dataset.id : '';
      if (v === 'y') w.yarns = w.yarns.filter(function(x) { return x.id !== id; }); else w.patterns = w.patterns.filter(function(x) { return x.id !== id; });
      wishSave(); toast('Retiré de la wishlist.');
    }
    render();
  }

  /* ============ Sets de WIP (patch 97) : un set = un nom + des WIP (champ « wipSet » du projet) ============ */
  function setGroups(list) {
    var m = {}, ord = [], rest = [];
    list.forEach(function(x) { var n = String(x.wipSet || '').trim(); if (!n) { rest.push(x); return; } var k = gkey(n); if (!m[k]) { m[k] = { name: n, items: [] }; ord.push(k); } m[k].items.push(x); });
    return { sets: ord.map(function(k) { return m[k]; }), rest: rest };
  }
  function setNames() { return setGroups(S.projects.filter(function(x) { return pjStageOf(x) === 'wip'; })).sets.map(function(x) { return x.name; }); }
  /* Patch 107 : en mode « Lier en set », on touche directement les cartes WIP (plus de liste de cases à cocher). */
  function kxSetSel(x, html) {
    if (!KX.setMode) return html;
    var on = (KX.setSel || []).indexOf(x.id) >= 0;
    return '<div class="dos-setsel' + (on ? ' is-on' : '') + '">' + html + '<button type="button" class="dos-setsel__hit" data-act="kxSetTog" data-id="' + esc(x.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Retirer ' : 'Choisir ') + esc(x.name || 'Projet') + '"></button><span class="dos-setsel__tick" aria-hidden="true">' + (on ? '✓' : '') + '</span></div>';
  }
  function setPanelHtml(list) {
    var n = (KX.setSel || []).length, names = setNames();
    return '<section class="dos-selbar dos-setbar" aria-label="Lier des WIP en set"><p class="dos-muted">Touchez les WIP à lier : ' + n + ' choisi' + (n > 1 ? 's' : '') + '</p>' +
      '<div class="dos-row"><input class="dos-input dos-grow" id="setName" list="setNames" type="text" autocomplete="off" aria-label="Nom du set" placeholder="Nom du set" value="' + esc(KX.setName || '') + '"><datalist id="setNames">' + names.map(function(nm) { return '<option value="' + esc(nm) + '">'; }).join('') + '</datalist>' +
      '<button type="button" class="dos-btn dos-btn--primary" data-act="kxSetCreate">Créer</button><button type="button" class="dos-btn" data-act="kxSetMode">Annuler</button></div></section>';
  }
  var SETCOL = (function() { try { return JSON.parse(localStorage.getItem('knitos.setcol') || '{}') || {}; } catch (e) { return {}; } })();
  function setThumbHtml(x) {
    var cv = pjCoverId(x);
    return '<button type="button" class="dos-setthumb" data-act="openPj" data-id="' + esc(x.id) + '" aria-label="Ouvrir ' + esc(x.name || 'le WIP') + '" title="' + esc(x.name || '') + '">' + (cv ? blobImg(cv, x.name || 'WIP') : '<span class="dos-muted">' + esc(String(x.name || '?').charAt(0).toUpperCase()) + '</span>') + '<small>' + esc(x.name || 'WIP') + '</small></button>';
  }
  function setSectionsHtml(groups, ix) {
    return groups.map(function(g) {
      var col = !!SETCOL[gkey(g.name)];
      var head = '<section class="dos-set' + (col ? ' dos-set--col' : '') + '" aria-label="Set ' + esc(g.name) + '"><div class="dos-sethead"><h2>' + esc(g.name) + ' <small>' + g.items.length + ' WIP</small></h2>' +
        (col ? '' : '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSetDissolve" data-v="' + esc(g.name) + '">Délier</button>') +
        '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSetFold" data-v="' + esc(g.name) + '" aria-expanded="' + !col + '" aria-label="' + (col ? 'Déplier' : 'Réduire') + ' le set">' + (col ? '▸' : '▾') + '</button></div>';
      if (col) { g.items.forEach(function() { ix.n++; }); return head + '<div class="dos-setthumbs">' + g.items.map(setThumbHtml).join('') + '</div></section>'; }
      return head + '<div class="dos-pgrid">' +
        g.items.map(function(x) { return '<div class="dos-setcard">' + kxSetSel(x, pjCardHtml(x, ix.n++)) + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSetOut" data-id="' + esc(x.id) + '">Sortir du set</button></div>'; }).join('') + '</div></section>';
    }).join('');
  }
  function kxSetAct(a, b, v) {
    var id = b && b.dataset ? b.dataset.id : '', pj = S.projects.find(function(x) { return x.id === id; });
    if (a === 'kxSetMode') { KX.setMode = !KX.setMode; KX.setSel = []; KX.setName = ''; }
    else if (a === 'kxSetTog') {
      var nm = $('#setName'); if (nm) KX.setName = nm.value;
      KX.setSel = KX.setSel || []; var k = KX.setSel.indexOf(id); if (k >= 0) KX.setSel.splice(k, 1); else KX.setSel.push(id);
    } else if (a === 'kxSetCreate') {
      var el = $('#setName'), name = el ? String(el.value || '').trim() : '', sel = (KX.setSel || []).filter(function(i) { return S.projects.some(function(x) { return x.id === i; }); });
      var old = setNames().find(function(n) { return gkey(n) === gkey(name); });
      if (!name) { toast('Donnez un nom au set.'); return; }
      if (sel.length < (old ? 1 : 2)) { toast(old ? 'Cochez au moins un WIP.' : 'Cochez au moins deux WIP à lier.'); return; }
      sel.forEach(function(i) { var x = S.projects.find(function(y) { return y.id === i; }); if (x) x.wipSet = old || name; });
      saveProjects(); KX.setMode = false; KX.setSel = []; KX.setName = ''; toast('Set « ' + (old || name) + ' » enregistré.');
    } else if (a === 'kxSetOut') { if (pj) { delete pj.wipSet; saveProjects(); toast('WIP sorti du set.'); } }
    else if (a === 'kxSetFold') { var fk = gkey(v); if (SETCOL[fk]) delete SETCOL[fk]; else SETCOL[fk] = 1; try { localStorage.setItem('knitos.setcol', JSON.stringify(SETCOL)); } catch (e) {} }
    else if (a === 'kxSetDissolve') {
      S.projects.forEach(function(x) { if (x.wipSet && gkey(x.wipSet) === gkey(v)) delete x.wipSet; });
      saveProjects(); toast('Set délié : les WIP sont conservés.');
    }
    render();
  }
