/* Outil « À partir d'une ébauche » : pull à épaules tombantes, à plat, de bas en haut. */
(function () {
  var KEY = 'carnet.ebauche';
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
  var D = { bust: [82, 90, 98, 108, 118, 128, 138], len: [56, 57, 59, 61, 63, 65, 66], arm: [19, 20, 21, 22, 23, 24, 25],
    cross: [34, 36, 38, 40, 42, 44, 46], sleeve: [44, 45, 45, 46, 46, 46, 46], wrist: [18, 19, 20, 21, 22, 23, 24], bicep: [28, 30, 32, 35, 38, 41, 44] };
  var RIB = [['r11', 'Côtes 1/1'], ['r22', 'Côtes 2/2'], ['tw', 'Côtes torses'], ['none', 'Sans côtes']];
  var LEN = [['s', 'Courtes', 3], ['m', 'Moyennes', 5], ['l', 'Longues', 9]];
  var FIN = [['reg', 'Finition classique'], ['roll', 'Bord roulotté'], ['icord', 'I-cord']];
  var OPT = {
    cons: ['Construction', [['set', 'Manches montées'], ['raglan', 'Raglan'], ['drop', 'Épaules tombantes']]],
    size: ['Taille', SIZES.map(function (s, i) { return [i, s]; })],
    fit: ['Coupe', [['fit', 'Ajustée', 2], ['reg', 'Classique', 10], ['over', 'Oversize', 22]]],
    length: ['Longueur', [['crop', 'Court', -11], ['reg', 'Normale', 0], ['long', 'Longue', 10]]],
    neck: ['Col', [['crew', 'Ras du cou'], ['mock', 'Montant'], ['v', 'En V'], ['turtle', 'Roulé'], ['icord', 'I-cord'], ['boat', 'Bateau']]],
    sleeves: ['Manches', [['reg', 'Classiques'], ['relax', 'Amples'], ['boxy', 'Droites (boxy)'], ['balloon', 'Ballon'], ['tq', 'Trois-quarts']]]
  };
  var DET = {
    body: ['Corps', [['bRib', 'Type de côtes', RIB], ['bLen', 'Hauteur des côtes', LEN], ['bFin', 'Finition', FIN], ['slit', 'Fentes', [['no', 'Sans fentes'], ['yes', 'Avec fentes']]]]],
    neck: ['Col', [['nRib', 'Type de côtes', RIB.slice(0, 3).concat([['none', 'Jersey']])], ['nFin', 'Finition', FIN.slice(0, 2)]]],
    arm: ['Manches', [['sRib', 'Type de côtes', RIB], ['sLen', 'Hauteur des côtes', LEN], ['sFin', 'Finition', [FIN[0], ['fold', 'Côtes repliées'], FIN[1], FIN[2]]]]]
  };
  /* [id, marque, nom, mailles, rangs, aiguilles mm, m/pelote, g, duveteux] : valeurs indicatives */
  var YARNS = [['air', 'Drops', 'Air', 17, 22, 5, 150, 50, 1], ['merino', 'Drops', 'Merino Extra Fine', 21, 28, 4, 105, 50, 0],
    ['baby', 'Drops', 'Baby Merino', 24, 32, 3, 175, 50, 0], ['nepal', 'Drops', 'Nepal', 17, 22, 5, 75, 50, 0],
    ['brushed', 'Drops', 'Brushed Alpaca Silk', 17, 22, 5, 140, 25, 1], ['snow', 'Drops', 'Snow', 11, 15, 8, 50, 50, 0]];
  var NECK = { crew: [18, 8, 3], mock: [18, 8, 6], v: [18, 19, 3], turtle: [17, 8, 18], icord: [19, 7, 0], boat: [27, 2, 2] };
  var COLORS = ['#e6e6e6', '#e9e0d6', '#cbdbea', '#dcda74', '#acabe0', '#b09274', '#cc7fa5', '#e65272', '#c8443f', '#e68a32', '#58b076', '#4594d6', '#4e4e4e', '#584236', '#171d4c'];
  var NAMES = ['gris perle', 'écru', 'bleu ciel', 'jaune', 'lavande', 'camel', 'vieux rose', 'framboise', 'rouge', 'orange', 'vert', 'bleu', 'anthracite', 'marron', 'marine'];
  var S = { step: 0, cons: 'set', size: 2, fit: 'reg', length: 'reg', neck: 'crew', sleeves: 'reg', bRib: 'r11', bLen: 'm', bFin: 'reg', slit: 'no', nRib: 'r11', nFin: 'reg', sRib: 'r11', sLen: 'm', sFin: 'reg',
    sts: 22, rows: 30, color: '#92a4e8', tab: 'cons', dtab: 'body', ytab: 'list', yarn: '', fav: [], own: { name: '', needle: 4, m: 100, g: 50, fuzzy: 0 }, q: '', weight: '' };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  var FULL = false, GUIDE = false;
  function yarn() {
    if (S.yarn === 'own') { var o = S.own; return ['own', 'Ma laine', o.name || 'sans nom', S.sts, S.rows, o.needle, o.m, o.g, o.fuzzy]; }
    return YARNS.filter(function (y) { return y[0] === S.yarn; })[0];
  }
  function esc(v) { return String(v).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function label(list, v) { return list.filter(function (o) { return o[0] === v; })[0] || list[0]; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function pick(k) { return OPT[k][1].filter(function (o) { return o[0] === S[k]; })[0] || OPT[k][1][0]; }
  function even(n) { return Math.max(2, Math.round(n / 2) * 2); }

  function dims() {
    var i = +S.size, W = (D.bust[i] + pick('fit')[2]) / 2, n = NECK[S.neck] || NECK.crew;
    var A = D.arm[i] + (S.fit === 'over' ? 2 : 0) + (S.cons === 'raglan' ? 3 : 0), L = D.len[i] + pick('length')[2];
    var drop = S.cons === 'drop' ? Math.max(0, (W - D.cross[i]) / 2) : 0;
    var cross = Math.min(D.cross[i] + (S.fit === 'over' ? 6 : 0), W - 3);
    var SL = Math.max(24, D.sleeve[i] - drop); if (S.sleeves === 'tq') SL = Math.round(SL * .72);
    var top = S.cons === 'drop' ? 2 * A : D.bicep[i] + (S.fit === 'over' ? 7 : S.fit === 'reg' ? 3 : 0), wr = D.wrist[i];
    var cuff = wr + (S.sleeves === 'relax' ? 4 : S.sleeves === 'tq' ? 5 : 0);
    var low = S.sleeves === 'boxy' ? top * .85 : S.sleeves === 'balloon' ? top * 1.25 : cuff;
    if (S.sleeves === 'boxy') cuff = low * .8;
    cuff = Math.min(cuff, top);
    return { cross: cross, W: W, L: L, A: A, SL: Math.round(SL), top: top, cuff: cuff, low: low, nw: n[0], nd: Math.min(n[1], A), nh: n[2] };
  }

  /* d diminutions (par bord) réparties sur rr rangs */
  function plan(d, rr) {
    var h = Math.floor(rr / 2), l = [];
    if (d > h) { var x = Math.min(d - h, h); if (x) l.push([2, 2, x]); if (h - x) l.push([1, 2, h - x]); }
    else { var p = Math.min(d, h - d); if (p) l.push([1, 4, p]); if (d - p) l.push([1, 2, d - p]); }
    return l;
  }
  function planText(l) { return l.map(function (a) { return a[0] + ' m. tous les ' + a[1] + ' rangs ' + a[2] + ' fois'; }).join(', puis ') || 'rien'; }
  function doneAt(l, row) { var t = 0, n = 0; l.forEach(function (a) { for (var k = 0; k < a[2]; k++) { t += a[1]; if (t <= row) n += a[0]; } }); return n; }
  function ribName(k) { return { r11: 'côtes 1/1', r22: 'côtes 2/2', tw: 'côtes torses (1 m. end. torse, 1 m. env.)', none: 'jersey' }[k]; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function hem(sts, kind, len, fin, rw) {
    var cm = label(LEN, len)[2], o = ['Monter ' + sts + ' m.' + (kind === 'none' ? '' : ' avec des aiguilles plus fines') + (fin === 'icord' ? ', avec un montage i-cord (3 m.)' : '') + '.'];
    if (fin === 'roll') o.push('Bord roulotté : 3 cm en jersey.');
    if (kind !== 'none') o.push(cap(ribName(kind)) + ' sur ' + (fin === 'fold' ? 2 * cm + ' cm (' + rw(2 * cm) + ' rangs), à replier sur l\'envers et coudre' : cm + ' cm (' + rw(cm) + ' rangs)') + '.');
    return o;
  }

  function pattern() {
    var d = dims(), g = +S.sts, r = +S.rows;
    if (!(g >= 8 && g <= 50 && r >= 8 && r <= 70)) return null;
    function st(cm) { return even(cm * g / 10); }
    function rw(cm) { return even(cm * r / 10); }
    var body = st(d.W), total = rw(d.L), arm = rw(d.A), join = total - arm, rag = S.cons === 'raglan', set = S.cons === 'set';
    var u = st(2.5), width = set ? Math.min(st(d.cross), body - 4) : body;
    var neck = Math.min(st(d.nw), (rag ? body - 2 * u : width) - 8), sh = (width - neck) / 2;
    var a = (body - width) / 2, a1 = Math.ceil(a / 2), rd = (body - 2 * u - neck) / 2, rl = rag ? plan(rd, arm) : [];
    var back = hem(body, S.bRib, S.bLen, S.bFin, rw);
    if (S.slit === 'yes') back.push('Fentes : sur les 10 premiers cm, garder 4 m. au point mousse à chaque bord (ces bords ne seront pas cousus).');
    back.push('Aiguilles principales, jersey jusqu\'au rang ' + join + ' (' + Math.round((d.L - d.A) * 10) / 10 + ' cm).');
    if (rag) back.push('Rabattre ' + u + ' m. au début des 2 rangs suivants.',
      'Raglan (rang 1 = après ces rabattages) : à chaque bord, diminuer ' + planText(rl) + '.', 'Après ' + arm + ' rangs de raglan, laisser les ' + neck + ' m. en attente.');
    else {
      if (set) back.push('Emmanchures : rabattre ' + a1 + ' m. au début des 2 rangs suivants' + (a - a1 ? ', puis diminuer 1 m. à chaque bord tous les 2 rangs ' + (a - a1) + ' fois' : '') + ' (' + width + ' m.).');
      else back.push('Placer un repère sur chaque bord (emmanchures).');
      back.push('Continuer jusqu\'au rang ' + total + ', puis rabattre ' + sh + ' m. (épaule), ' + neck + ' m. (encolure), ' + sh + ' m. (épaule).');
    }
    var depth = Math.min(rw(d.nd), arm), v = S.neck === 'v', mid = v ? 0 : even(neck / 2), from = total - depth;
    var done = rag ? doneAt(rl, arm - depth) : 0;
    var each = (rag ? (body - 2 * u) / 2 - done : width / 2) - mid / 2;
    var nDec = rag ? Math.max(0, each - (rd - done) - 1) : (neck - mid) / 2;
    var front = ['Comme le dos jusqu\'au rang ' + from + '.'];
    front.push(v ? 'Séparer au milieu et travailler chaque côté séparément.' : 'Rabattre les ' + mid + ' m. centrales, puis travailler chaque côté séparément.');
    if (nDec) front.push('Côté encolure, diminuer ' + planText(plan(nDec, depth)) + '.');
    if (rag) front.push('En même temps, continuer le raglan côté emmanchure. Arrêter à la dernière maille.');
    else front.push((set && from < join + rw(6) ? 'En même temps, former les emmanchures comme au dos. ' : '') + 'Au rang ' + total + ', rabattre les ' + sh + ' m. de chaque épaule.');

    var cuff = st(d.cuff), top = st(d.top), low = st(d.low), sr = rw(d.SL), rib = S.sRib === 'none' ? 0 : rw(label(LEN, S.sLen)[2]), free = sr - rib;
    var sl = hem(cuff, S.sRib, S.sLen, S.sFin, rw);
    if (S.sleeves === 'balloon') {
      var first = Math.min(low, 2 * cuff), more = (low - first) / 2, step = Math.max(2, 2 * Math.floor(free / 3 / Math.max(1, more) / 2));
      sl.push('Au rang suivant, augmenter ' + (first - cuff) + ' m. réparties (' + first + ' m.).');
      if (more) sl.push('Augmenter 1 m. à chaque bord tous les ' + step + ' rangs, ' + more + ' fois (' + low + ' m.).');
      sl.push('Jersey jusqu\'à ' + d.SL + ' cm au total (' + sr + ' rangs).',
        'Au dernier rang, diminuer ' + (low - top) + ' m. réparties (' + top + ' m.).');
    } else {
      if (low > cuff && S.sleeves === 'boxy') sl.push('Au rang suivant, augmenter ' + (low - cuff) + ' m. réparties (' + low + ' m.).');
      var start = S.sleeves === 'boxy' ? low : cuff, n = (top - start) / 2;
      if (n > 0) {
        var every = 2 * Math.floor(free / n / 2);
        if (every >= 2) sl.push('Augmenter 1 m. à chaque bord tous les ' + every + ' rangs, ' + n + ' fois (' + top + ' m.).');
        else sl.push('Augmenter 2 m. à chaque bord tous les 2 rangs, ' + Math.floor(n / 2) + ' fois' + (n % 2 ? ', puis 1 m. à chaque bord 1 fois' : '') + ' (' + top + ' m.).');
      }
      sl.push('Jersey jusqu\'à ' + d.SL + ' cm au total (' + sr + ' rangs).');
    }

    if (rag) {
      var tt = st(6), sd = Math.max(0, (top - 2 * u - tt) / 2);
      sl.push('Raglan : rabattre ' + u + ' m. au début des 2 rangs suivants, puis à chaque bord diminuer ' + planText(plan(sd, arm)) + '.', 'Après ' + arm + ' rangs de raglan, laisser les ' + (top - 2 * u - 2 * sd) + ' m. en attente.');
    } else if (set) {
      var c1 = Math.min(a1, st(3)), fin = st(d.top / 4), cd = Math.max(0, (top - 2 * c1 - fin) / 2), ch = rw(d.A * .65);
      sl.push('Tête de manche : rabattre ' + c1 + ' m. au début des 2 rangs suivants, puis à chaque bord diminuer ' + planText(plan(cd, ch)) + '.', 'Rabattre les ' + (top - 2 * c1 - 2 * cd) + ' m. restantes.');
    } else sl.push('Rabattre souplement.');

    var per = S.neck === 'v' ? d.nw + 2 * Math.sqrt(d.nw * d.nw / 4 + d.nd * d.nd) : S.neck === 'boat' ? 2 * d.nw + 2 : 2 * d.nw + 1.4 * d.nd;
        var pu = 4 * Math.round((per + (rag ? 10 : 0)) * g / 10 * (v ? .95 : .92) / 4);
    var band = [rag ? 'Coudre 3 des 4 lignes de raglan.' : 'Coudre une épaule.', 'Relever environ ' + pu + ' m. autour de l\'encolure' + (rag ? ' (mailles en attente comprises).' : '.')];
    if (S.neck === 'icord') band.push('Rabattre en i-cord sur 3 m.');
    else {
      var nh = v ? 3 : d.nh;
      band.push(cap(ribName(S.nRib)) + ' sur ' + nh + ' cm (' + rw(nh) + ' rangs)' + (S.nFin === 'roll' ? ', puis 3 cm en jersey pour le bord roulotté' : '') + ', rabattre souplement.');
      if (v) band.push('Croiser les extrémités à la pointe du V et les coudre.');
    }
    band.push(rag ? 'Coudre la dernière ligne de raglan et le col, puis les dessous de bras, côtés et manches.' : 'Coudre la 2e épaule et le col, ' + (set ? 'monter les têtes de manche dans les emmanchures' : 'poser les manches entre les repères') + ', fermer côtés et dessous de bras.');

    var area = 2 * d.W * d.L + 2 * d.SL * (d.top + d.low) / 2;
    return { meters: Math.round(area * .12 * g / 22 / 50) * 50,
      parts: [['Dos', back], ['Devant', front], ['Manches (× 2)', sl], ['Col et assemblage', band]] };
  }

  function svg(zoom) {
    var d = dims(), c = 100, hw = d.W / 2, y0 = 14, yb = y0 + d.L, ya = y0 + d.A, nw = d.nw / 2, nd = d.nd, nl = c - nw, nr = c + nw;
    var sw = S.cons === 'drop' ? hw : Math.min(hw, d.cross / 2 + 2), len = d.SL + (S.cons === 'drop' ? 5 : d.A * .7), dx = len * .2, dy = len * .98;
    var y = yarn(), ink = 'stroke="rgba(0,0,0,.25)" stroke-width=".4" fill="none"';
    function n(v) { return v.toFixed(1); }
    function knit(p) { return '<path d="' + p + '" fill="' + S.color + '"/><path d="' + p + '" fill="url(#ebK)"/><path d="' + p + '" fill="url(#ebG)" stroke="rgba(0,0,0,.2)" stroke-width=".4"/>'; }
    function ribs(p, kind) { return kind === 'none' ? '' : '<path d="' + p + '" fill="url(#eb' + kind + ')"/><path d="' + p + '" ' + ink + '/>'; }
    function edge(p, w) { return '<path d="' + p + '" fill="none" stroke="' + S.color + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
    var sleeves = '', trims = '', seams = '';
    [-1, 1].forEach(function (s) {
      var sx = c + s * sw, sy = y0 + 4, hx = c + s * (hw + dx), hy = sy + dy, w = d.cuff * .5, ix = hx - s * w;
      var b = S.sleeves === 'balloon' ? 13 : S.sleeves === 'boxy' ? 6 : S.sleeves === 'relax' ? 3 : 0;
      var cl = S.sRib === 'none' ? 0 : label(LEN, S.sLen)[2];
      sleeves += knit('M' + n(sx) + ' ' + n(sy) + 'Q' + n(c + s * (hw + 5 + b)) + ' ' + n(sy + dy * .45) + ' ' + n(hx + s * b * .6) + ' ' + n(hy - 10) + 'L' + n(hx) + ' ' + n(hy) + 'L' + n(ix) + ' ' + n(hy) +
        'L' + n(ix - s * b * .5) + ' ' + n(hy - 12) + 'L' + n(c + s * (hw - 1)) + ' ' + n(ya + 2) + 'Z');
      var end = 'M' + n(hx) + ' ' + n(hy) + 'L' + n(ix) + ' ' + n(hy);
      if (cl) trims += ribs(end + 'L' + n(ix - s) + ' ' + n(hy - cl) + 'L' + n(hx) + ' ' + n(hy - cl) + 'Z', S.sRib);
      if (S.sFin === 'roll' || S.sFin === 'icord') trims += edge(end, S.sFin === 'roll' ? 3.5 : 1.8);
      if (S.sFin === 'fold') trims += '<path d="M' + n(hx) + ' ' + n(hy - cl) + 'L' + n(ix) + ' ' + n(hy - cl) + '" stroke="rgba(0,0,0,.35)" stroke-width="1"/>';
      var from = S.cons === 'raglan' ? [c + s * nw, y0] : [sx, sy];
      var q = S.cons === 'set' ? [c + s * (hw - 6), y0 + d.A * .6] : S.cons === 'raglan' ? [c + s * (hw - 6), y0 + d.A * .5] : [c + s * hw, y0 + d.A / 2];
      seams += 'M' + n(from[0]) + ' ' + n(from[1]) + 'Q' + n(q[0]) + ' ' + n(q[1]) + ' ' + n(c + s * hw) + ' ' + n(ya);
    });
    var curve = S.neck === 'v' ? 'L' + c + ' ' + (y0 + nd) + 'L' + nr + ' ' + y0 : 'C' + nl + ' ' + n(y0 + nd * 1.3) + ' ' + nr + ' ' + n(y0 + nd * 1.3) + ' ' + nr + ' ' + y0;
    var hemLine = 'M' + n(c - hw) + ' ' + yb + 'Q' + c + ' ' + (yb + 3) + ' ' + n(c + hw) + ' ' + yb;
    var body = 'M' + nl + ' ' + y0 + curve + 'L' + n(c + sw) + ' ' + (y0 + 4) + 'Q' + n(c + hw - 1) + ' ' + (y0 + 8) + ' ' + n(c + hw) + ' ' + n(ya) + 'L' + n(c + hw) + ' ' + yb + 'Q' + c + ' ' + (yb + 3) + ' ' + n(c - hw) + ' ' + yb +
      'L' + n(c - hw) + ' ' + n(ya) + 'Q' + n(c - hw + 1) + ' ' + (y0 + 8) + ' ' + n(c - sw) + ' ' + (y0 + 4) + 'Z';
    var bl = S.bRib === 'none' ? 0 : label(LEN, S.bLen)[2];
    var low = bl ? ribs(hemLine + 'L' + n(c + hw) + ' ' + (yb - bl) + 'L' + n(c - hw) + ' ' + (yb - bl) + 'Z', S.bRib) : '';
    if (S.bFin !== 'reg') low += edge(hemLine, S.bFin === 'roll' ? 4 : 2);
    if (S.slit === 'yes') low += '<path d="M' + n(c - hw + 2) + ' ' + (yb - 10) + 'v10M' + n(c + hw - 2) + ' ' + (yb - 10) + 'v10" stroke="rgba(0,0,0,.55)" stroke-width=".9"/>';
    var line = 'M' + nl + ' ' + y0 + curve, tw = S.neck === 'icord' ? 1.6 : S.neck === 'boat' ? 2.5 : 4;
    var collar = edge(line, tw) + (S.nRib === 'none' || S.neck === 'icord' ? '' : '<path d="' + line + '" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="' + tw + '" stroke-dasharray="' + { r11: '.6 .8', r22: '1.3 1.3', tw: '.4 .5' }[S.nRib] + '"/>');
    if (S.nFin === 'roll') collar += '<path d="' + line + '" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>';
    var h = S.neck === 'mock' ? 5 : S.neck === 'turtle' ? 11 : 0;
    if (h) { var cp = 'M' + nl + ' ' + (y0 - h) + 'Q' + c + ' ' + (y0 - h + 3) + ' ' + nr + ' ' + (y0 - h) + 'L' + nr + ' ' + y0 + 'C' + nr + ' ' + n(y0 + nd * 1.3) + ' ' + nl + ' ' + n(y0 + nd * 1.3) + ' ' + nl + ' ' + y0 + 'Z'; collar = knit(cp) + ribs(cp, S.nRib); }
    var half = hw + dx + 16, view = zoom ? '62 0 76 70' : n(c - half) + ' 0 ' + n(2 * half) + ' ' + n(Math.max(yb, y0 + 4 + dy) + 8);
    function stripes(id, w, o) { return '<pattern id="eb' + id + '" width="' + w + '" height="4" patternUnits="userSpaceOnUse"><rect width="' + w / 2 + '" height="4" fill="rgba(0,0,0,' + o + ')"/></pattern>'; }
    return '<svg viewBox="' + view + '" role="img" aria-label="Aperçu du pull" style="width:100%;height:' + (FULL ? '70vh' : '300px') + '"><defs>' +
      '<pattern id="ebK" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M.2 .2L1 1.6L1.8 .2" fill="none" stroke="rgba(0,0,0,.16)" stroke-width=".35"/></pattern>' +
      '<linearGradient id="ebG"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset=".7" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>' +
      stripes('r11', 2, .17) + stripes('r22', 4, .17) + stripes('tw', 1.4, .24) +
      '<filter id="ebF" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' +
      '<g' + (y && y[8] ? ' filter="url(#ebF)"' : '') + '><path d="M' + nl + ' ' + y0 + curve + 'Z" fill="' + esc(S.color) + '"/><path d="M' + nl + ' ' + y0 + curve + 'Z" fill="rgba(0,0,0,.22)"/>' +
      sleeves + knit(body) + trims + low + '<path d="' + seams + '" ' + ink + '/>' + collar + '</g></svg>';
  }

  var KEYS = ['cons', 'fit', 'length', 'neck', 'sleeves'];
  function head() {
    var y = yarn(), l = KEYS.map(function (k) { return [OPT[k][0], label(OPT[k][1], S[k])[1]]; });
    l.unshift(['Taille', SIZES[S.size]]);
    Object.keys(DET).forEach(function (t) { l.push(['Bords · ' + DET[t][0], DET[t][1].map(function (g) { return label(g[2], S[g[0]])[1].toLowerCase(); }).join(', ')]); });
    var ci = COLORS.indexOf(S.color);
    l.push(['Laine', y ? y[1] + ' ' + y[2] : 'à choisir'], ['Couleur', ci < 0 ? S.color : NAMES[ci]], ['Échantillon', S.sts + ' m. / ' + S.rows + ' rangs = 10 cm' + (y ? ' · aiguilles ' + y[5] + ' mm' : '')]);
    return l;
  }
  function quantity(p) { var y = yarn(); return 'Environ ' + p.meters + ' m de fil' + (y && y[6] > 0 ? ' (' + Math.ceil(p.meters * 1.1 / y[6]) + ' pelotes de ' + y[7] + ' g, marge de 10 %)' : '') + ', estimation.'; }
  function text() {
    var p = pattern(); if (!p) return '';
    return 'Pull sur mesure\n' + head().map(function (x) { return x[0] + ' : ' + x[1]; }).join('\n') + '\n' + quantity(p) + '\n' +
      p.parts.map(function (x) { return '\n' + x[0] + '\n- ' + x[1].join('\n- '); }).join('\n');
  }
  var CSS = '.eb{display:flex;flex-direction:column;gap:12px}.eb [data-eb]{cursor:pointer}.eb-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.eb-tabs{display:flex;gap:4px;overflow-x:auto}' +
    '.eb-tab{padding:9px 13px;border-radius:10px;white-space:nowrap}.eb-tab.on{background:var(--accent);color:#fff;font-weight:700}.eb-box{background:var(--card,#fff);border:1px solid var(--line);border-radius:18px;padding:12px}' +
    '.eb-opt{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:13px;border-radius:10px}.eb-opt.on,.eb-pill.on{background:color-mix(in srgb,var(--accent) 18%,transparent)}.eb-pill{padding:10px 16px;border-radius:999px;border:1px solid var(--line)}.eb-pill.on{border-color:var(--accent)}' +
    '.eb-round{width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid var(--line);background:var(--card,#fff)}.eb-full{position:fixed;inset:0;z-index:9999;border-radius:0;display:flex;flex-direction:column;justify-content:center}' +
    '.eb input:not([type=color]){width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid var(--line);font-size:16px}.eb label{flex:1;min-width:110px}.eb td,.eb th{padding:4px 6px;text-align:center;border-bottom:1px solid var(--line)}';
  function el(cls, act, v, html, on, extra) { return '<div class="' + cls + (on ? ' on' : '') + '" role="button" tabindex="0" data-eb="' + act + '" data-v="' + esc(v) + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + (extra || '') + '>' + html + '</div>'; }
  function tabs(act, list, cur) { return '<div class="eb-tabs">' + list.map(function (t) { return el('eb-tab', act, t[0], t[1], String(cur) === String(t[0])); }).join('') + '</div>'; }
  function field(k, name, val, type) { return '<label>' + name + '<input data-ebin="' + k + '" type="' + (type || 'text') + '"' + (type === 'number' ? ' inputmode="decimal"' : '') + ' value="' + esc(val) + '"></label>'; }
  function preview() {
    return '<div class="eb-box' + (FULL ? ' eb-full' : '') + '">' + svg(!FULL && S.step === 1 && S.dtab === 'neck') + '<div class="eb-row" style="justify-content:space-between">' +
      el('eb-round', 'guide', '', 'ⓘ', undefined, ' aria-label="Guide des tailles"') + el('eb-round', 'full', '', FULL ? '✕' : '⛶', undefined, ' aria-label="Plein écran"') + el('eb-round', 'random', '', '🔀', undefined, ' aria-label="Au hasard"') + '</div></div>';
  }
  function guide() {
    var rows = [['Poitrine', D.bust], ['Longueur', D.len], ['Emmanchure', D.arm], ['Carrure', D.cross], ['Manche', D.sleeve], ['Tour de bras', D.bicep], ['Poignet', D.wrist]];
    return '<div class="eb-box" style="overflow-x:auto"><b>Guide des tailles (cm)</b><table style="width:100%;font-size:13px"><tr><th></th>' + SIZES.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr><th style="text-align:left">' + r[0] + '</th>' + r[1].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  }
  function yarnList() {
    var q = S.q.toLowerCase();
    return YARNS.filter(function (y) {
      return (S.ytab !== 'fav' || S.fav.indexOf(y[0]) >= 0) && (y[1] + ' ' + y[2]).toLowerCase().indexOf(q) >= 0 && (!S.weight || S.weight === (y[3] >= 20 ? 'fin' : y[3] >= 15 ? 'moyen' : 'epais'));
    }).map(function (y) {
      return '<div class="eb-row" style="flex-wrap:nowrap">' + el('eb-opt', 'yarn', y[0], '<span><small>' + y[1] + '</small><br><b>' + y[2] + '</b><br><small>' + y[3] + ' m. · ' + y[5] + ' mm · ' + y[6] + ' m/' + y[7] + ' g</small></span><span>' + (S.yarn === y[0] ? '✓' : '') + '</span>', S.yarn === y[0], ' style="flex:1"') +
        el('eb-round', 'fav', y[0], S.fav.indexOf(y[0]) >= 0 ? '♥' : '♡', undefined, ' aria-label="Favori"') + '</div>';
    }).join('') || '<p>Aucune laine ici pour le moment.</p>';
  }
  function colors() {
    return '<div class="eb-box"><b>Visualiser la couleur</b><div class="eb-row" style="margin-top:8px">' + COLORS.map(function (c, i) {
      return '<svg data-eb="color" data-v="' + c + '" role="button" tabindex="0" aria-label="' + NAMES[i] + '" width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="13" fill="' + c + '"/>' + (S.color === c ? '<circle cx="17" cy="17" r="16" fill="none" stroke="var(--accent)" stroke-width="2"/>' : '') + '</svg>';
    }).join('') + '</div><div class="eb-row" style="margin-top:8px"><input type="color" data-ebin="color" aria-label="Votre couleur" value="' + esc(S.color) + '"><span>Votre couleur</span></div></div>';
  }
  function stepBody() {
    if (S.step === 0) return tabs('tab', Object.keys(OPT).map(function (k) { return [k, OPT[k][0]]; }), S.tab) +
      (/size|length|sleeves/.test(S.tab) ? el('', 'guide', '', '<u>Voir le guide des tailles →</u>') : '') +
      '<div class="eb-box">' + OPT[S.tab][1].map(function (x) { var on = String(S[S.tab]) === String(x[0]); return el('eb-opt', 'set', x[0], '<span>' + x[1] + '</span><span>' + (on ? '✓' : '○') + '</span>', on); }).join('') + '</div>';
    if (S.step === 1) return tabs('dtab', Object.keys(DET).map(function (k) { return [k, DET[k][0]]; }), S.dtab) +
      '<div class="eb-box">' + DET[S.dtab][1].map(function (g) {
        return '<p><b>' + g[1].toUpperCase() + '</b></p><div class="eb-row">' + g[2].map(function (x) { return el('eb-pill', 'det', g[0] + ':' + x[0], x[1], S[g[0]] === x[0]); }).join('') + '</div>';
      }).join('') + '</div>';
    if (S.step === 2) return tabs('ytab', [['list', 'Laines'], ['own', 'Ma laine'], ['fav', 'Favoris']], S.ytab) + (S.ytab === 'own'
      ? '<div class="eb-box"><div class="eb-row">' + field('own.name', 'Nom', S.own.name) + field('sts', 'Mailles (10 cm)', S.sts, 'number') + field('rows', 'Rangs (10 cm)', S.rows, 'number') + field('own.needle', 'Aiguilles (mm)', S.own.needle, 'number') + field('own.m', 'Mètres / pelote', S.own.m, 'number') + field('own.g', 'Grammes / pelote', S.own.g, 'number') + '</div><div class="eb-row" style="margin-top:8px">' + el('eb-pill', 'fuzzy', '', 'Fil duveteux', !!S.own.fuzzy) + el('eb-pill', 'yarn', 'own', 'Utiliser ma laine', S.yarn === 'own') + '</div></div>'
      : '<input type="search" data-ebin="q" placeholder="Rechercher une laine" value="' + esc(S.q) + '">' + tabs('weight', [['', 'Toutes'], ['fin', 'Fines'], ['moyen', 'Moyennes'], ['epais', 'Épaisses']], S.weight) + '<div class="eb-box">' + yarnList() + '</div><small>Valeurs indicatives : vérifiez l\'étiquette et faites un échantillon.</small>') + colors();
    var p = pattern();
    var top = '<div class="eb-box">' + head().map(function (x) { return '<div><b>' + x[0] + ' :</b> ' + esc(x[1]) + '</div>'; }).join('') + '<div class="eb-row" style="margin-top:10px">' + field('sts', 'Mon échantillon : mailles', S.sts, 'number') + field('rows', 'Rangs', S.rows, 'number') + '</div></div>';
    if (!p) return top + '<p>Indiquez un échantillon valide (8 à 50 mailles, 8 à 70 rangs).</p>';
    return top + '<div class="eb-box"><b>Votre patron</b><p>' + quantity(p) + '</p>' + p.parts.map(function (x) { return '<h3>' + x[0] + '</h3><ol>' + x[1].map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol>'; }).join('') + el('eb-pill on', 'copy', '', 'Copier le patron') + '</div>';
  }
  function inner() {
    return '<style>' + CSS + '</style>' + tabs('step', ['Design', 'Détails', 'Laine', 'Résumé'].map(function (n, i) { return [i, (i + 1) + '. ' + n]; }), S.step) + preview() + (GUIDE ? guide() : '') + stepBody() +
      '<div class="eb-row" style="justify-content:flex-end">' + (S.step ? el('eb-round', 'step', S.step - 1, '←') : '') + (S.step < 3 ? el('eb-round', 'step', S.step + 1, '→') : '') + '</div>';
  }
  function refresh() { var r = document.getElementById('ebRoot'); if (r) r.innerHTML = inner(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-eb]'); if (!b) return;
    var a = b.getAttribute('data-eb'), v = b.getAttribute('data-v');
    if (a === 'copy') { navigator.clipboard.writeText(text()).then(function () { b.textContent = 'Copié ✓'; }, function () { b.textContent = 'Copie impossible'; }); return; }
    if (a === 'step') S.step = +v;
    else if (/^(tab|dtab|ytab|weight|color)$/.test(a)) S[a] = v;
    else if (a === 'set') S[S.tab] = S.tab === 'size' ? +v : v;
    else if (a === 'det') { var kv = v.split(':'); S[kv[0]] = kv[1]; }
    else if (a === 'yarn') { S.yarn = v; var y = yarn(); S.sts = y[3]; S.rows = y[4]; }
    else if (a === 'fav') { var i = S.fav.indexOf(v); if (i < 0) S.fav.push(v); else S.fav.splice(i, 1); }
    else if (a === 'fuzzy') S.own.fuzzy = S.own.fuzzy ? 0 : 1;
    else if (a === 'guide') GUIDE = !GUIDE;
    else if (a === 'full') FULL = !FULL;
    else if (a === 'random') {
      KEYS.forEach(function (k) { var o = OPT[k][1]; S[k] = o[Math.floor(Math.random() * o.length)][0]; });
      S.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    }
    save(); refresh();
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.hasAttribute && e.target.hasAttribute('data-eb')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  document.addEventListener('change', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-ebin'); if (!k) return;
    var v = e.target.value;
    if (k === 'q' || k === 'color') S[k] = v;
    else if (k.indexOf('own.') === 0) S.own[k.slice(4)] = k === 'own.name' ? v : parseFloat(v.replace(',', '.')) || 0;
    else S[k] = parseFloat(v.replace(',', '.')) || 0;
    save(); refresh();
  });
  window.Ebauche = { view: function () { return '<div class="eb" id="ebRoot">' + inner() + '</div>'; }, text: text, state: S, pattern: pattern, svg: svg };
})();
