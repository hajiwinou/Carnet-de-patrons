/* Tableur → formulaire (patch 180) : lit un .xlsx de patron « sur mesure », en fait un formulaire et recalcule.
   Aucune formule n'est recopiée dans l'appli : elles viennent du fichier de l'autrice et restent sur l'appareil. */
(function(g) {
  'use strict';
  var T = g.knTableur = g.knTableur || {};
  var LIBS = ['vendor/xlsx.core.min.js', 'vendor/hyperformula.min.js'], libP = null;
  function loadScript(src) { return new Promise(function(res, rej) { if (typeof document === 'undefined') return res(); var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function() { rej(new Error('Module introuvable : ' + src)); }; document.head.appendChild(s); }); }
  T.load = function() {
    if (g.XLSX && g.HyperFormula) return Promise.resolve();
    if (!libP) libP = LIBS.reduce(function(p, s) { return p.then(function() { return loadScript(s); }); }, Promise.resolve()).catch(function(e) { libP = null; throw e; });
    return libP;
  };
  /* ---------- petit glossaire EN → FR pour les libellés ---------- */
  var GLOSS = [['stretched swatch length (down)', 'longueur de l’échantillon étiré (vers le bas)'], ['stretched swatch width (across)', 'largeur de l’échantillon étiré (en travers)'], ['relaxed swatch length (down)', 'longueur de l’échantillon détendu (vers le bas)'], ['relaxed swatch width (across)', 'largeur de l’échantillon détendu (en travers)'], ['swatch meterage', 'métrage de l’échantillon'],
    ['total meterage of 1 skein of yarn in metres', 'métrage total d’1 pelote (en mètres)'], ['total weight of 1 skein of yarn in grams', 'poids total d’1 pelote (en grammes)'], ['weight of your swatch in grams', 'poids de ton échantillon (grammes)'], ['length of yarn used in your swatch in cm', 'longueur de fil utilisée dans l’échantillon (cm)'],
    ['inline with underarm to underbust (over the bust)', 'de l’aisselle à sous la poitrine (par-dessus la poitrine)'], ['from the underbust to where you want the top to end', 'de sous la poitrine jusqu’où tu veux finir le haut'],
    ['around the underbust', 'tour de dessous de poitrine'], ['around the bust', 'tour de poitrine'], ['around the waist', 'tour de taille'], ['around your shoulders', 'tour d’épaules'], ['upper arm circumference', 'tour du haut du bras'], ['wrist circumference', 'tour de poignet'],
    ['length of sleeve from underarm to wrist', 'longueur de manche (aisselle → poignet)'], ['total meterage of yarn you need', 'métrage de fil nécessaire'], ['total weight of yarn you need', 'poids de fil nécessaire'], ['sleeveless', 'sans manches'], ['with sleeves', 'avec manches'],
    ['skein', 'pelote'], ['yarn', 'fil'], ['needle', 'aiguille'], ['gauge', 'échantillon'], ['row', 'rang'], ['stitch', 'maille'], ['hip', 'hanches'], ['chest', 'poitrine'], ['neck', 'cou'], ['optional', 'facultatif'], ['measurements', 'mesures'], ['enter here', 'à remplir']];
  T.gloss = function(label) {
    var low = String(label || '').toLowerCase().replace(/\*/g, '').trim(), out = low, hit = false;
    GLOSS.slice().sort(function(a, b) { return b[0].length - a[0].length; }).forEach(function(p) { if (out.indexOf(p[0]) >= 0) { out = out.split(p[0]).join('§' + p[1] + '§'); hit = true; } });
    if (!hit) return '';
    var rest = out.replace(/§[^§]*§/g, ' ').replace(/\b(cm|in|of|your|the|to|from|you|want|where|and|or|a|an|is|are|at|on|for|with|enter|here|metres?|meters?|grams?)\b/g, ' ').replace(/[^a-z]+/g, ' ').trim();
    if (rest.length > 2) return '';
    out = out.replace(/§/g, ''); return out.charAt(0).toUpperCase() + out.slice(1);
  };
  function colName(c) { var s = ''; c++; while (c > 0) { var m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; }
  function isText(c) { return c && c.t === 's' && String(c.v).trim() !== ''; }
  function tidy(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function unitOf(label) {
    var l = String(label).toLowerCase();
    if (/\bcm\b|centim/.test(l)) return 'cm'; if (/gram|\bg\b|\(g\)/.test(l)) return 'g'; if (/metre|meter|\bm\b|\(m\)|meterage/.test(l)) return 'm';
    if (/circumference|around|inline|length|width|from the|swatch (length|width)/.test(l)) return 'cm';
    return '';
  }
  /* ---------- analyse du classeur ---------- */
  T.analyze = function(buf) {
    var wb = g.XLSX.read(buf, { type: 'array', cellFormula: true, cellNF: true, cellDates: false, sheetStubs: true });
    var inputs = [], outputs = [], sheetsInfo = [], refd = {}, rangeOnly = {};
    wb.SheetNames.forEach(function(name, si) {
      var ws = wb.Sheets[name]; if (!ws || !ws['!ref']) return;
      var hidden = (wb.Workbook && wb.Workbook.Sheets && wb.Workbook.Sheets[si] && wb.Workbook.Sheets[si].Hidden) ? true : false;
      sheetsInfo.push({ name: name, hidden: hidden });
      Object.keys(ws).forEach(function(k) {
        if (k[0] === '!') return; var c = ws[k]; if (!c || !c.f) return;
        var f = String(c.f), re = /(?:(?:'([^']+)'|([A-Za-z0-9_]+))!)?\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?/g, m;
        while ((m = re.exec(f))) {
          var sh = m[1] || m[2] || name; if (!wb.Sheets[sh]) sh = name;
          if (m[5]) { var a = g.XLSX.utils.decode_cell(m[3] + m[4]), b = g.XLSX.utils.decode_cell(m[5] + m[6]); for (var r = a.r; r <= b.r && r - a.r < 400; r++) for (var cc = a.c; cc <= b.c && cc - a.c < 60; cc++) rangeOnly[sh + '!' + g.XLSX.utils.encode_cell({ r: r, c: cc })] = 1; }
          else refd[sh + '!' + m[3] + m[4]] = 1;
        }
      });
    });
    wb.SheetNames.forEach(function(name, si) {
      var ws = wb.Sheets[name]; if (!ws || !ws['!ref']) return;
      if (sheetsInfo[si] && sheetsInfo[si].hidden) return;
      var rng = g.XLSX.utils.decode_range(ws['!ref']), hiddenCols = (ws['!cols'] || []).map(function(c) { return c && c.hidden; }), hiddenRows = (ws['!rows'] || []).map(function(r) { return r && r.hidden; });
      var get = function(r, c) { return ws[g.XLSX.utils.encode_cell({ r: r, c: c })]; };
      var labelFor = function(r, c) {
        for (var x = c - 1; x >= Math.max(rng.s.c, c - 3); x--) { var L = get(r, x); if (isText(L)) return tidy(L.v); if (L && (L.f || L.t === 'n')) break; }
        for (var y = r - 1; y >= Math.max(rng.s.r, r - 3); y--) { var U = get(y, c); if (isText(U) && !/^enter here/i.test(tidy(U.v))) return tidy(U.v); }
        return '';
      };
      for (var r = rng.s.r; r <= rng.e.r; r++) {
        if (hiddenRows[r]) continue;
        for (var c = rng.s.c; c <= rng.e.c; c++) {
          if (hiddenCols[c]) continue;
          var ref = g.XLSX.utils.encode_cell({ r: r, c: c }), key = name + '!' + ref, cell = get(r, c);
          if ((refd[key] || (rangeOnly[key] && (!cell || cell.t === 'z'))) && (!cell || (!cell.f && (cell.t === 'n' || cell.t === 'z')))) {
            var lab = labelFor(r, c); if (!lab) continue;
            inputs.push({ id: key, sheet: name, ref: ref, r: r, c: c, label: lab, unit: unitOf(lab), optional: /\*|optional|optionnel/i.test(lab), def: cell && cell.t === 'n' ? cell.v : null });
          } else if (cell && cell.f && (cell.t === 'n' || cell.t === 'e' || cell.t === 's' || cell.t === 'b' || cell.t === 'z')) {
            var lb = labelFor(r, c); if (!lb) continue;
            outputs.push({ id: key, sheet: name, ref: ref, r: r, c: c, label: lb, f: 1 });
          }
        }
      }
    });
    /* sections : blocs de lignes contiguës */
    var secOf = function(list) {
      var by = {}; list.forEach(function(x) { var k = x.sheet + '|' + x.c; (by[k] = by[k] || []).push(x); });
      Object.keys(by).forEach(function(k) {
        var arr = by[k].sort(function(a, b) { return a.r - b.r; }), blk = 0, prev = null;
        arr.forEach(function(x) { if (prev !== null && x.r - prev > 1) blk++; prev = x.r; x.blk = k + '#' + blk; });
      });
    };
    secOf(inputs); secOf(outputs);
    var nameBlk = function(items, kind) {
      var by = {}; items.forEach(function(x) { (by[x.blk] = by[x.blk] || []).push(x); });
      Object.keys(by).forEach(function(b) {
        by[b].forEach(function(x) { x.section = kind === 'in' ? (/around|circumference|inline|underbust|bust\b|waist|sleeve|shoulder|wrist|hip|neck|chest|^\d+\s/i.test(x.label) ? 'Mesures du corps (cm)' : /swatch|skein|meterage|weight|yarn|gauge|stitch|row|échantillon/i.test(x.label) ? 'Échantillon et fil' : 'À remplir') : ''; });
        by[b].forEach(function(x) { x.section = x.section || (/^[A-Za-z]{1,3}$/.test(x.label) ? 'Chiffres du patron [A], [B]…' : /meterage|weight|yarn|skein|métrage/i.test(x.label) ? 'Fil nécessaire' : 'Autres résultats'); });
      });
    };
    nameBlk(inputs, 'in'); nameBlk(outputs, 'out');
    var multi = 0; inputs.forEach(function(x) { if (x.section === 'Échantillon' && /swatch/i.test(x.label) === false) multi++; });
    return { v: 1, sheets: sheetsInfo, inputs: inputs.map(strip), outputs: outputs.slice(0, 300).map(strip), nIn: inputs.length, nOut: outputs.length };
    function strip(x) { return { id: x.id, sheet: x.sheet, ref: x.ref, label: x.label, unit: x.unit || '', optional: !!x.optional, section: x.section, def: x.def == null ? null : x.def, gloss: T.gloss(x.label) }; }
  };
  /* ---------- calcul ---------- */
  T.engine = function(buf) {
    var wb = g.XLSX.read(buf, { type: 'array', cellFormula: true, cellNF: true, cellDates: false, sheetStubs: true }), sheets = {};
    wb.SheetNames.forEach(function(name) {
      var ws = wb.Sheets[name], rows = [];
      if (ws && ws['!ref']) {
        var rng = g.XLSX.utils.decode_range(ws['!ref']);
        for (var r = 0; r <= rng.e.r; r++) { var row = []; for (var c = 0; c <= rng.e.c; c++) { var cell = ws[g.XLSX.utils.encode_cell({ r: r, c: c })], v = null; if (cell) { if (cell.f) v = '=' + cell.f; else if (cell.t === 'n' || cell.t === 's' || cell.t === 'b') v = cell.v; else if (cell.t === 'e') v = null; } row.push(v); } rows.push(row); }
      }
      sheets[name] = rows;
    });
    var names = {}; ((wb.Workbook && wb.Workbook.Names) || []).forEach(function(n) { if (n.Name && n.Ref && !n.Sheet) names[n.Name] = n.Ref; });
    var hf = g.HyperFormula.buildFromSheets(sheets, { licenseKey: 'gpl-v3', useColumnIndex: false, smartRounding: true });
    Object.keys(names).forEach(function(k) { try { hf.addNamedExpression(k, '=' + names[k]); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tableur.js:114'); } });
    var E = { hf: hf };
    E.set = function(item, val) {
      var sid = hf.getSheetId(item.sheet), a = g.XLSX.utils.decode_cell(item.ref);
      var v = (val === '' || val == null || isNaN(Number(val))) ? null : Number(val);
      hf.setCellContents({ sheet: sid, row: a.r, col: a.c }, [[v]]);
    };
    E.get = function(item) {
      var sid = hf.getSheetId(item.sheet), a = g.XLSX.utils.decode_cell(item.ref), v = hf.getCellValue({ sheet: sid, row: a.r, col: a.c });
      if (v && typeof v === 'object') return { err: String(v.value || v.type || '#ERR') };
      return v;
    };
    return E;
  };
  T.fmt = function(v) {
    if (v == null || v === '') return '—'; if (typeof v === 'object') return '—';
    if (typeof v === 'number') { if (!isFinite(v)) return '—'; var r = Math.round(v * 100) / 100; return String(r).replace('.', ','); }
    return String(v);
  };
  /* ---------- notes sur des autrices connues ---------- */
  T.AUTHORS = [{
    re: /roshni|madeby\.?\s*rosh|rosh\s*brooks/i, name: 'Roshni Brooks (@madeby.rosh)', tableur: true,
    tips: [
      'Patrons « sur mesure » : un tableur (Excel / Google Sheets) calcule tous les chiffres du patron à partir de tes mesures et de ton échantillon.',
      'Télécharge ta propre copie du tableur AVANT de le remplir (Fichier > Télécharger en .xlsx), puis ajoute-la dans l’appli.',
      'Mesures en centimètres, poids en grammes. Écris seulement des nombres, sans unité.',
      'Tricote ET bloque ton échantillon. Mesure-le étiré (en largeur seulement, presque au maximum) puis détendu, et note-les dans les cases prévues.',
      'Pas de balance, ou échantillon < 1 g ? Défais l’échantillon, mesure la longueur de fil utilisée (cm) et remplis « swatch meterage » — pas les deux (poids ET métrage).',
      'Plusieurs fils tenus ensemble : mets le poids cumulé, et pour le métrage prends le fil le plus court. Le résultat de métrage vaut pour CHAQUE fil.',
      'Un résultat à 0 ou négatif est normal : fais 0 pour cette étape (ou c’est une étape que tu ne tricotes pas).',
      'Les résultats sont donnés en lettres : [A], [B], [C]… à remplacer dans le patron. Les chiffres comptent des rangs/mailles exacts ; le tableur surestime un peu le fil.',
      'Les rangs de répétition comptent tout : si E = 6, tu tricotes 6 rangs au total (rang 2, 3, 2, 3, 2, 3).',
      'Conditions d’utilisation : usage personnel, tu peux vendre 1-2 pièces finies, mentionne toujours @madeby.rosh, pas de tutoriel ni de copie du patron.'],
    links: [['Instagram @madeby.rosh', 'https://www.instagram.com/madeby.rosh/']]
  }];
  T.authorNote = function(designer, title, text) {
    var s = [designer, title, String(text || '').slice(0, 3000)].join(' ');
    for (var i = 0; i < T.AUTHORS.length; i++) if (T.AUTHORS[i].re.test(s)) return T.AUTHORS[i];
    return null;
  };

  /* ====================== Interface ====================== */
  var H = null, ST = { pid: '', pj: '', E: null, form: null, vals: {}, busy: false, err: '', inItems: [], outItems: [], timer: null, tipsOpen: false };
  function esc(x) { return H.esc(x); }
  function pat() { return H && H.S.patterns.find(function(p) { return p.id === ST.pid; }); }
  function proj() { return ST.pj ? H.S.projects.find(function(x) { return x.id === ST.pj; }) : null; }
  function grp(items) { var o = [], m = {}; items.forEach(function(x, i) { if (!m[x.section]) { m[x.section] = { name: x.section, list: [] }; o.push(m[x.section]); } m[x.section].list.push({ x: x, i: i }); }); return o; }
  T.tipsHtml = function(p) {
    var a = T.authorNote(p.f && p.f.designer, p.title, p.raw); if (!a) return '';
    return '<section class="dos-panel dos-xls-tips"><div class="dos-panel__head"><h2 class="dos-h3">À savoir sur ' + esc(a.name) + '</h2></div><div class="dos-panel__body"><ul class="dos-xls-list">' +
      a.tips.map(function(t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' + a.links.map(function(l) { return '<a class="dos-btn" target="_blank" rel="noopener" href="' + esc(l[1]) + '">' + esc(l[0]) + '</a>'; }).join('') + '</div></section>';
  };
  T.view = function() {
    var p = pat(); if (!p) return '<p class="dos-muted">Patron introuvable.</p>';
    var back = ST.pj ? '<button type="button" class="dos-btn dos-btn--icon" data-act="openPj" data-id="' + esc(ST.pj) + '" aria-label="Retour au projet">←</button>' : '<button type="button" class="dos-btn dos-btn--icon" data-act="open" data-id="' + esc(p.id) + '" aria-label="Retour à la fiche">←</button>';
    var h = '<div class="dos-pagehead dos-row">' + back + '<h1 class="dos-h1">Tableur · ' + esc(p.title) + '</h1></div><div class="stack dos-xls">';
    if (ST.err) h += '<div class="note warn">' + esc(ST.err) + '</div>';
    if (!p.sheet) {
      h += '<section class="dos-panel"><div class="dos-panel__body"><p>Ajoute le tableur livré avec ce patron (<b>.xlsx</b>, .xls, .ods, ou le <b>.zip</b> qui le contient). L’appli en fait un formulaire à remplir : les chiffres se recalculent tout seuls et restent sur ton appareil.</p>' +
        '<label class="dos-btn dos-btn--primary">Choisir le fichier<input type="file" class="u-hidden" data-xls="file" accept=".xlsx,.xlsm,.xls,.ods,.zip,application/zip,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></label>' +
        '<p class="dos-muted">Google Sheets : Fichier → Télécharger → Microsoft Excel (.xlsx), puis ajoute-le ici. Fais d’abord ta propre copie, ne remplis pas l’original.</p></div></section>' + T.tipsHtml(p);
      return h + '</div>';
    }
    if (ST.busy || !ST.E) return h + '<p class="dos-muted">Chargement du tableur…</p></div>';
    var pr = proj();
    h += '<p class="dos-muted">' + esc(p.sheet.name) + (pr ? ' · enregistré dans le projet « ' + esc(pr.name) + ' »' : ' · brouillon enregistré sur la fiche du patron') + '</p>';
    grp(ST.inItems).forEach(function(g) {
      h += '<section class="dos-panel"><div class="dos-panel__head"><h2 class="dos-h3">' + esc(g.name) + '</h2></div><div class="dos-panel__body">' + g.list.map(function(o) {
        var x = o.x, v = ST.vals[x.id] == null ? '' : ST.vals[x.id];
        return '<label class="dos-xls-row"><span class="dos-xls-lab">' + esc(x.label.replace(/\*/g, '')) + (x.optional ? ' <i class="dos-muted">(facultatif)</i>' : '') + (x.gloss ? '<small class="dos-muted">' + esc(x.gloss) + '</small>' : '') + '</span>' +
          '<span class="dos-xls-fld"><input class="dos-input" type="text" inputmode="decimal" autocomplete="off" data-xls="in" data-i="' + o.i + '" value="' + esc(v) + '"><span class="dos-xls-unit">' + esc(x.unit) + '</span></span></label>';
      }).join('') + '</div></section>';
    });
    grp(ST.outItems).forEach(function(g) {
      h += '<section class="dos-panel"><div class="dos-panel__head"><h2 class="dos-h3">' + esc(g.name) + '</h2></div><div class="dos-panel__body dos-xls-out">' + g.list.map(function(o) {
        var x = o.x, short = /^[A-Za-z]{1,3}$/.test(x.label);
        return '<div class="dos-xls-orow"><span class="dos-xls-ol">' + (short ? '<b>[' + esc(x.label) + ']</b>' : esc(x.label) + (T.gloss(x.label) ? '<small class="dos-muted">' + esc(T.gloss(x.label)) + '</small>' : '')) + '</span><b class="dos-xls-ov" data-xls-o="' + o.i + '">—</b></div>';
      }).join('') + '</div></section>';
    });
    h += '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-xls="copy">Copier les chiffres</button><button type="button" class="dos-btn" data-xls="reset">Tout effacer</button>' +
      (p.source && p.source.pdf || H.hasPdf(p) ? '<button type="button" class="dos-btn" data-act="viewPdf" data-id="' + esc(p.id) + '"' + (ST.pj ? ' data-pj="' + esc(ST.pj) + '"' : '') + '>Voir le PDF</button>' : '') +
      '<label class="dos-btn">Changer le tableur<input type="file" class="u-hidden" data-xls="file" accept=".xlsx,.xlsm,.xls,.ods,.zip"></label><button type="button" class="dos-btn" data-xls="drop">Retirer le tableur</button></div>' +
      '<p class="dos-muted dos-xls-save" data-xls-save>Les chiffres sont enregistrés automatiquement' + (pr ? ' dans le projet et sur la fiche du patron' : '') + '.</p>' + T.tipsHtml(p) + '</div>';
    return h;
  };
  function refreshOut() {
    var root = document.querySelector('.dos-xls'); if (!root) return;
    ST.outItems.forEach(function(x, i) { var el = root.querySelector('[data-xls-o="' + i + '"]'); if (el) el.textContent = T.fmt(ST.E.get(x)); });
  }
  function collect() { return ST.outItems.map(function(x) { return { l: x.label, v: ST.E.get(x) }; }).map(function(o) { return { l: o.l, v: (o.v != null && typeof o.v === 'number' && isFinite(o.v)) ? Math.round(o.v * 100) / 100 : null }; }); }
  function persist() {
    var p = pat(), pr = proj(); if (!p) return;
    var out = collect().filter(function(o) { return o.v != null; }), now = Date.now(), vals = {}; Object.keys(ST.vals).forEach(function(k) { if (ST.vals[k] !== '') vals[k] = ST.vals[k]; });
    if (pr) { pr.sheet = { vals: vals, out: out, at: now }; H.saveProjects(); }
    p.sheetLast = { pj: pr ? pr.id : '', pjName: pr ? pr.name : '', at: now, out: out, vals: vals };
    H.savePattern(p);
    var el = document.querySelector('[data-xls-save]'); if (el) el.textContent = 'Enregistré ✓';
  }
  function setVal(i, raw) {
    var x = ST.inItems[i]; if (!x) return; var t = String(raw).replace(',', '.').replace(/\s+/g, '');
    ST.vals[x.id] = raw.trim(); ST.E.set(x, t); refreshOut(); clearTimeout(ST.timer); ST.timer = setTimeout(persist, 500);
  }
  function applyEngine() {
    var p = pat(), pr = proj(), src = pr && pr.sheet ? pr.sheet.vals : (p && p.sheetLast ? p.sheetLast.vals : {});
    ST.vals = {}; ST.inItems.forEach(function(x) { var v = src && src[x.id] != null ? String(src[x.id]) : ''; ST.vals[x.id] = v; ST.E.set(x, v.replace(',', '.')); });
  }
  async function prepare() {
    var p = pat(); if (!p || !p.sheet) return;
    ST.busy = true; ST.err = ''; ST.E = null; H.render();
    try {
      await T.load(); var bl = await H.loadBlob('xls_' + p.id); if (!bl) throw new Error('Le fichier du tableur est introuvable : ajoute-le de nouveau.');
      var buf = new Uint8Array(await bl.arrayBuffer()); var form = p.sheet.form && p.sheet.form.v === 1 ? p.sheet.form : null; if (!form) { form = T.analyze(buf); }
      ST.form = form; ST.inItems = form.inputs; ST.outItems = form.outputs; ST.E = T.engine(buf); applyEngine();
    } catch (e) { ST.err = 'Impossible de lire le tableur : ' + (e && e.message ? e.message : e); ST.E = null; }
    ST.busy = false; H.render(); setTimeout(refreshOut, 0);
  }
  T.open = function(host, pid, pj) {
    H = host; ST.pid = pid; ST.pj = pj || ''; ST.err = ''; ST.E = null; H.S.tab = 'xls'; H.render(); window.scrollTo(0, 0);
    var p = pat(); if (p && p.sheet) prepare();
  };
  async function attach(file) {
    var p = pat(); if (!p || !file) return;
    try {
      ST.busy = true; ST.err = ''; H.render(); await T.load();
      var blob = file, name = file.name;
      if (/\.zip$/i.test(name) || file.type === 'application/zip') {
        await H.needZip(); var z = await window.JSZip.loadAsync(file), cands = Object.keys(z.files).filter(function(k) { return !z.files[k].dir && /\.(xlsx|xlsm|xls|ods)$/i.test(k) && !/(^|\/)(__MACOSX|~\$)/.test(k); });
        if (!cands.length) throw new Error('Aucun tableur (.xlsx / .xls / .ods) trouvé dans ce zip.');
        cands.sort(function(a, b) { return a.length - b.length; }); name = cands[0].split('/').pop(); blob = await z.files[cands[0]].async('blob');
      }
      var buf = new Uint8Array(await blob.arrayBuffer()), form = T.analyze(buf);
      if (!form.nIn) throw new Error('Je n’ai trouvé aucune case à remplir dans ce tableur. Envoie-moi le fichier pour que je l’adapte.');
      await H.saveBlob('xls_' + p.id, blob);
      p.sheet = { name: name, size: blob.size, at: Date.now(), form: form }; H.savePattern(p); H.toast('Tableur ajouté ✓ ' + form.nIn + ' cases à remplir.');
      ST.busy = false; await prepare();
    } catch (e) { ST.busy = false; ST.err = (e && e.message) || String(e); H.render(); }
  }
  function init() {
    if (T._init || typeof document === 'undefined') return; T._init = true;
    document.addEventListener('input', function(e) { var el = e.target; if (el && el.dataset && el.dataset.xls === 'in' && ST.E) setVal(+el.dataset.i, el.value); });
    document.addEventListener('change', function(e) { var el = e.target; if (el && el.dataset && el.dataset.xls === 'file' && el.files && el.files[0]) { var f = el.files[0]; el.value = ''; attach(f); } });
    document.addEventListener('click', async function(e) {
      var b = e.target.closest && e.target.closest('[data-xls]'); if (!b || b.tagName === 'INPUT') return; var k = b.dataset.xls, p = pat();
      if (k === 'copy' && ST.E) { var txt = ST.outItems.map(function(x) { var v = T.fmt(ST.E.get(x)); return (/^[A-Za-z]{1,3}$/.test(x.label) ? '[' + x.label + ']' : x.label) + ' = ' + v; }).join('\n'); try { await navigator.clipboard.writeText(txt); H.toast('Chiffres copiés ✓'); } catch (er) { H.toast('Copie impossible ici.'); } }
      else if (k === 'reset' && ST.E) { if (await H.askConfirm('Tout effacer ?', 'Les chiffres saisis seront vidés.', 'Effacer')) { ST.inItems.forEach(function(x) { ST.vals[x.id] = ''; ST.E.set(x, ''); }); persist(); H.render(); setTimeout(refreshOut, 0); } }
      else if (k === 'drop' && p) { if (await H.askConfirm('Retirer le tableur ?', 'Le fichier est supprimé de la fiche (tes chiffres déjà enregistrés restent affichés).', 'Retirer')) { try { await H.delBlob('xls_' + p.id); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tableur.js:259'); } delete p.sheet; H.savePattern(p); ST.E = null; H.render(); } }
    });
  }
  init();
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
