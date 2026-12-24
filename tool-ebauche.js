/* Outil « À partir d'une ébauche » : pull, pantalon Wide-leg & flare, short et jupe Skirt No. 1. */
(function () {
  var KEY = 'carnet.ebauche';
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
  var D = { bust: [82, 90, 98, 108, 118, 128, 138], len: [56, 57, 59, 61, 63, 65, 66], arm: [19, 20, 21, 22, 23, 24, 25],
    cross: [34, 36, 38, 40, 42, 44, 46], sleeve: [44, 45, 45, 46, 46, 46, 46], wrist: [18, 19, 20, 21, 22, 23, 24] };
  var OPT = {
    size: ['Taille', SIZES.map(function (s, i) { return [i, s + ' · poitrine ' + D.bust[i] + ' cm']; })],
    fit: ['Coupe', [['fit', 'Ajustée', 2], ['reg', 'Classique', 10], ['over', 'Oversize', 22]]],
    length: ['Longueur', [['crop', 'Court', -11], ['reg', 'Normale', 0], ['long', 'Longue', 10]]],
    neck: ['Col', [['crew', 'Ras du cou'], ['mock', 'Montant'], ['v', 'En V'], ['turtle', 'Roulé'], ['icord', 'I-cord'], ['boat', 'Bateau']]],
    sleeves: ['Manches', [['reg', 'Classiques'], ['relax', 'Amples'], ['boxy', 'Droites (boxy)'], ['balloon', 'Ballon'], ['tq', 'Trois-quarts']]]
  };
  var NECK = { crew: [18, 8, 3], mock: [18, 8, 6], v: [18, 19, 3], turtle: [17, 8, 18], icord: [19, 7, 0], boat: [27, 2, 2] };
  var COLORS = ['#92a4e8', '#e8a0b4', '#9dbf9e', '#d9b68c', '#b9534c', '#44444c', '#efe7da'];
  var PD = { 0: { hips: 83.5, len: 72, knee: 40, hemA: 84, hemB: 64, kneeC: 36 }, 1: { hips: 89, len: 74, knee: 42, hemA: 88, hemB: 66.5, kneeC: 38.5 } };
  var S = { kind: 'pull', size: 2, fit: 'reg', length: 'reg', neck: 'crew', sleeves: 'reg', sts: 22, rows: 30, color: COLORS[0], tab: 'size', ptab: 'size',
    pn: { size: 0, hips: 83.5, len: 72, knee: 40, hemA: 84, hemB: 64, kneeC: 36, leg: 'B', rise: 0, sts: 20, rows: 28, slen: 22, sflare: 1 },
    sk: { size: 0, waist: 68, len: 41, flare: 'a', back: 4, sts: 14, rows: 22 } };
  try { var _sv = JSON.parse(localStorage.getItem(KEY)) || {}; var _pn = Object.assign({}, S.pn, _sv.pn || {}), _sk = Object.assign({}, S.sk, _sv.sk || {}); Object.assign(S, _sv); S.pn = _pn; S.sk = _sk; if (['pull', 'pants', 'shorts', 'skirt'].indexOf(S.kind) < 0) S.kind = 'pull'; } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-ebauche.js:20'); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'tool-ebauche.js:21'); } }
  function pick(k) { return OPT[k][1].filter(function (o) { return o[0] === S[k]; })[0] || OPT[k][1][0]; }
  function even(n) { return Math.max(2, Math.round(n / 2) * 2); }

  function dims() {
    var i = +S.size, W = (D.bust[i] + pick('fit')[2]) / 2, n = NECK[S.neck] || NECK.crew;
    var A = D.arm[i] + (S.fit === 'over' ? 2 : 0), L = D.len[i] + pick('length')[2];
    var drop = Math.max(0, (W - D.cross[i]) / 2);
    var SL = Math.max(24, D.sleeve[i] - drop); if (S.sleeves === 'tq') SL = Math.round(SL * .72);
    var top = 2 * A, wr = D.wrist[i];
    var cuff = wr + (S.sleeves === 'relax' ? 4 : S.sleeves === 'tq' ? 5 : 0);
    var low = S.sleeves === 'boxy' ? top * .85 : S.sleeves === 'balloon' ? top * 1.25 : cuff;
    if (S.sleeves === 'boxy') cuff = low * .8;
    return { W: W, L: L, A: A, SL: Math.round(SL), top: top, cuff: cuff, low: low, nw: n[0], nd: n[1], nh: n[2] };
  }

  function pattern() {
    var d = dims(), g = +S.sts, r = +S.rows;
    if (!(g >= 8 && g <= 50 && r >= 8 && r <= 70)) return null;
    function st(cm) { return even(cm * g / 10); }
    function rw(cm) { return even(cm * r / 10); }
    var body = st(d.W), neck = st(d.nw), sh = (body - neck) / 2, total = rw(d.L), rib = rw(5);
    var back = ['Monter ' + body + ' m. avec des aiguilles plus fines.',
      'Côtes 2/2 sur 5 cm (' + rib + ' rangs).',
      'Passer aux aiguilles principales, jersey jusqu\'à ' + d.L + ' cm au total (' + total + ' rangs).',
      'Placer un repère sur chaque bord à ' + d.A + ' cm sous le haut (emmanchures).',
      'Rabattre ' + sh + ' m. (épaule), ' + neck + ' m. (encolure), ' + sh + ' m. (épaule).'];

    var depth = rw(d.nd), front = ['Comme le dos jusqu\'au rang ' + (total - depth) + '.'];
    if (S.neck === 'v') {
      var nb = neck / 2, k = Math.max(2, 2 * Math.floor(depth / nb / 2));
      front.push('Séparer au milieu : ' + body / 2 + ' m. de chaque côté, travaillés séparément.',
        'Côté encolure, diminuer 1 m. tous les ' + k + ' rangs, ' + nb + ' fois (reste ' + sh + ' m.).');
    } else {
      var mid = even(neck / 2), side = (neck - mid) / 2;
      var two = Math.max(0, side - Math.floor(depth / 2)), one = side - 2 * two;
      front.push('Tricoter ' + (body - mid) / 2 + ' m., rabattre ' + mid + ' m. au centre, finir le rang. Travailler chaque côté séparément.');
      if (side) front.push('Côté encolure, tous les 2 rangs : ' + (two ? 'rabattre 2 m. ' + two + ' fois' + (one > 0 ? ', puis ' : '') : '') + (one > 0 ? 'diminuer 1 m. ' + one + ' fois' : '') + ' (reste ' + sh + ' m.).');
    }
    front.push('Continuer jusqu\'au rang ' + total + ', rabattre les épaules.');

    var cuff = st(d.cuff), top = st(d.top), low = st(d.low), sr = rw(d.SL), free = sr - rib;
    var sl = ['Monter ' + cuff + ' m., côtes 2/2 sur 5 cm (' + rib + ' rangs).'];
    if (S.sleeves === 'balloon') {
      var first = Math.min(low, 2 * cuff), more = (low - first) / 2, step = Math.max(2, 2 * Math.floor(free / 3 / Math.max(1, more) / 2));
      sl.push('Au rang suivant, augmenter ' + (first - cuff) + ' m. réparties (' + first + ' m.).');
      if (more) sl.push('Augmenter 1 m. à chaque bord tous les ' + step + ' rangs, ' + more + ' fois (' + low + ' m.).');
      sl.push('Jersey jusqu\'à ' + d.SL + ' cm au total (' + sr + ' rangs).',
        'Au dernier rang, diminuer ' + (low - top) + ' m. réparties (' + top + ' m.), puis rabattre souplement.');
    } else {
      if (low > cuff && S.sleeves === 'boxy') sl.push('Au rang suivant, augmenter ' + (low - cuff) + ' m. réparties (' + low + ' m.).');
      var start = S.sleeves === 'boxy' ? low : cuff, n = (top - start) / 2;
      if (n > 0) {
        var every = 2 * Math.floor(free / n / 2);
        if (every >= 2) sl.push('Augmenter 1 m. à chaque bord tous les ' + every + ' rangs, ' + n + ' fois (' + top + ' m.).');
        else sl.push('Augmenter 2 m. à chaque bord tous les 2 rangs, ' + Math.floor(n / 2) + ' fois' + (n % 2 ? ', puis 1 m. à chaque bord 1 fois' : '') + ' (' + top + ' m.).');
      }
      sl.push('Jersey jusqu\'à ' + d.SL + ' cm au total (' + sr + ' rangs), puis rabattre souplement.');
    }

    var per = S.neck === 'v' ? d.nw + 2 * Math.sqrt(d.nw * d.nw / 4 + d.nd * d.nd) : S.neck === 'boat' ? 2 * d.nw + 2 : 2 * d.nw + 1.4 * d.nd;
    var pu = 4 * Math.round(per * g / 10 * (S.neck === 'v' ? .95 : .92) / 4);
    var band = ['Coudre une épaule.', 'Relever environ ' + pu + ' m. autour de l\'encolure.'];
    if (S.neck === 'icord') band.push('Rabattre en i-cord sur 3 m.');
    else if (S.neck === 'v') band.push('Côtes 2/2 sur 3 cm, en rangs, rabattre. Croiser les deux extrémités à la pointe du V et les coudre.');
    else band.push('Côtes 2/2 sur ' + d.nh + ' cm (' + rw(d.nh) + ' rangs), rabattre souplement.');
    band.push('Coudre la 2e épaule et le col, poser les manches entre les repères, fermer côtés et dessous de bras.');

    var area = 2 * d.W * d.L + 2 * d.SL * (d.top + d.low) / 2;
    return { meters: Math.round(area * .12 * g / 22 / 50) * 50,
      parts: [['Dos', back], ['Devant', front], ['Manches (× 2)', sl], ['Col et assemblage', band]] };
  }

  function svg() {
    var d = dims(), c = 100, hw = d.W / 2, y0 = 8, yb = y0 + d.L, ya = y0 + d.A;
    var nw = d.nw / 2, drop = 4, armLen = d.SL + 5, dx = armLen * .27, dy = armLen * .96;
    function f(a) { return a.map(function (p) { return (p[0] === +p[0] ? p[0].toFixed(1) : p[0]) + ' ' + p[1].toFixed(1); }); }
    var stroke = ' stroke="rgba(0,0,0,.28)" stroke-width=".5" stroke-linejoin="round"', col = ' fill="' + S.color + '"';
    function sleeve(s) {
      var sx = c + s * hw, sy = y0 + drop, hx = sx + s * dx, hy = sy + dy, ux = c + s * hw, uy = ya + 3;
      var w = d.cuff * .55, ix = hx - s * w, iy = hy + w * .2;
      var bulge = S.sleeves === 'balloon' ? 13 : S.sleeves === 'boxy' ? 5 : S.sleeves === 'relax' ? 2 : 0;
      var p = f([[sx, sy], [hx + s * bulge, hy - 12], [hx, hy], [ix, iy], [ix - s * bulge * .5, iy - 10], [ux, uy]]);
      return '<path d="M' + p[0] + 'Q' + p[1] + ' ' + p[2] + 'L' + p[3] + 'Q' + p[4] + ' ' + p[5] + 'Z"' + col + stroke + '/>' +
        '<path d="M' + f([[hx - s * .8, hy - 4]])[0] + 'L' + f([[ix - s * .3, iy - 4]])[0] + '"' + stroke + ' fill="none"/>';
    }
    var nd = d.nd, nl = c - nw, nr = c + nw;
    var curve = S.neck === 'v' ? 'L' + c + ' ' + (y0 + nd) + 'L' + nr + ' ' + y0 : 'C' + nl + ' ' + (y0 + nd * 1.3) + ' ' + nr + ' ' + (y0 + nd * 1.3) + ' ' + nr + ' ' + y0;
    var body = 'M' + nl + ' ' + y0 + curve + 'L' + (c + hw) + ' ' + (y0 + drop) + 'L' + (c + hw) + ' ' + yb + 'L' + (c - hw) + ' ' + yb + 'L' + (c - hw) + ' ' + (y0 + drop) + 'Z';
    var ribs = '';
    for (var x = c - hw + 2; x < c + hw; x += 2.2) ribs += 'M' + x.toFixed(1) + ' ' + (yb - 5) + 'v5';
    var h = S.neck === 'mock' ? 5 : S.neck === 'turtle' ? 11 : 0, collar = '';
    if (h) collar = '<path d="M' + nl + ' ' + (y0 - h) + 'Q' + c + ' ' + (y0 - h + 3) + ' ' + nr + ' ' + (y0 - h) + 'L' + nr + ' ' + y0 + curve.replace(/.*/, '') + 'C' + nr + ' ' + (y0 + nd * 1.3) + ' ' + nl + ' ' + (y0 + nd * 1.3) + ' ' + nl + ' ' + y0 + 'Z"' + col + stroke + '/>';
    var edge = '<path d="M' + nl + ' ' + y0 + curve + '" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="' + (S.neck === 'icord' ? 1.2 : 3) + '"/>';
    var vh = Math.max(yb, y0 + drop + dy) + 12;
    return '<svg viewBox="0 -8 200 ' + (vh + 8).toFixed(0) + '" role="img" aria-label="Aperçu du pull" style="width:100%;max-height:340px">' +
      '<path d="M' + nl + ' ' + y0 + 'Q' + c + ' ' + (y0 + 5) + ' ' + nr + ' ' + y0 + 'Z" fill="rgba(0,0,0,.35)"/>' +
      sleeve(-1) + sleeve(1) + '<path d="' + body + '"' + col + stroke + '/>' +
      '<path d="' + ribs + 'M' + (c - hw) + ' ' + (yb - 5) + 'H' + (c + hw) + '"' + stroke + ' fill="none"/>' + (h ? collar : edge) + '</svg>';
  }
  /* ---------- Pantalon « Wide-leg & flare » (d'après le patron Holst Garn Coast, XS / S) ---------- */
  function fm(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function pcalc() {
    var P = S.pn, sh = S.kind === 'shorts', len = sh ? +P.slen : +P.len, g = +P.sts, r = +P.rows;
    if (!(g >= 12 && g <= 40 && r >= 12 && r <= 60)) return null;
    function st(cm) { return Math.round(cm * g / 10); }
    function rd(cm) { return Math.max(1, Math.round(cm * r / 10)); }
    function circ(n) { return n * 10 / g; }
    var piece = P.hips - 10.5, C = even(piece * g / 10), n0 = 8, T = C + 4 * n0, half = T / 2;
    var crotch = st(9.5 + (piece - 73) * 0.25), L0 = half + crotch, rise = 14 + (+P.rise || 0);
    var E = Math.max(6, len - 2), isB = !sh && P.leg === 'B', t = [], n = 0, s = 0, fin, Kh = 0, K = 0, nd = 0, ni = 0, dsp = 0, isp = 0, Hs;
    if (!isB) {
      Hs = sh ? L0 + st([0, 6, 14][+P.sflare] || 0) : st(P.hemA); n = Math.max(0, Math.round((Hs - L0) / 4));
      s = n ? Math.max(2, Math.round((E - 10) / n * 2) / 2) : 0;
      if (n) n = Math.min(n, Math.max(0, Math.floor((E - 6) / s) + 1));
      fin = L0 + 4 * n;
      t.push(['Séparation', 0, L0]);
      for (var i = 0; i < n; i++) t.push(['Augmentation ' + (i + 1), 4 + i * s, L0 + 4 * (i + 1)]);
    } else {
      Hs = st(P.hemB); K = st(P.kneeC); Kh = Math.min(+P.knee, E - 6);
      nd = Math.max(0, Math.round((L0 - K) / 4));
      dsp = 4; if (nd > 1 && 2 + 4 * (nd - 1) > Kh - 3) dsp = Math.max(2, Math.round((Kh - 7) / (nd - 1) * 2) / 2);
      K = L0 - 4 * nd; ni = Math.max(0, Math.round((Hs - K) / 4));
      isp = ni > 1 ? Math.max(1.5, Math.round((E - 4 - Kh) / (ni - 1) * 2) / 2) : 0; fin = K + 4 * ni;
      t.push(['Séparation', 0, L0]);
      for (var d = 0; d < nd; d++) t.push(['Diminution ' + (d + 1), 2 + d * dsp, L0 - 4 * (d + 1)]);
      t.push(['Genou (droit jusqu\'à)', Kh, K]);
      for (var j = 0; j < ni; j++) t.push(['Augmentation ' + (j + 1), Kh + j * isp, K + 4 * (j + 1)]);
    }
    t.push(['Fin du jersey', E, fin]); t.push(['Bord point mousse', '+2', fin]);
    var sc = g / 20, a = Math.round(25 * sc), b5 = Math.max(1, Math.round(5 * sc));
    var m2 = Math.floor(L0 / 2), c1 = Math.floor(crotch / 2);
    var wb = ['Monter ' + C + ' m. avec 3 fils tenus ensemble (aiguilles 4,5 mm ou la taille qui donne votre échantillon). Joindre en rond sans vriller, 1 tour endroit, poser un marqueur (milieu dos).',
      'Jersey en rond sur 4 cm (≈ ' + rd(4) + ' tours), 1 tour envers (ligne de pliure), puis 4 cm de jersey (double ceinture).',
      'Déplacer le marqueur après la 1re maille et en poser un avant la dernière : ce sont les 2 marqueurs du milieu dos. Pour le milieu devant, poser un marqueur après ' + (C / 2 - 2) + ' m. depuis le 1er marqueur dos, compter 2 m. et poser un 2e marqueur.'];
    var sr = ['Rang 1 (end.) : ' + a + ' m., tourner.', 'Rang 2 (env.) : tourner en rangs raccourcis allemands (RRA), ' + 2 * a + ' m., tourner.',
      'Rang 3 : RRA, ' + Math.round(55 * sc) + ' m., tourner.', 'Rang 4 : RRA, ' + Math.round(60 * sc) + ' m., tourner.',
      'Rangs 5 à 10 : RRA, tricoter jusqu\'à ' + b5 + ' m. après le point de tour précédent, tourner (3 allers-retours).',
      'Rang 11 (end.) : RRA, tricoter jusqu\'au milieu dos. Les doubles mailles se tricotent comme une seule.'];
    var inc = ['Augmenter 1 m. de chaque côté des marqueurs devant et dos (4 m. par tour) tous les 1,5 cm (≈ ' + rd(1.5) + ' tours), 8 fois : ' + T + ' m.',
      'Tricoter jusqu\'à ' + fm(rise) + ' cm depuis la fin de la ceinture au milieu devant' + ((+P.rise) ? ' (taille plus haute : +' + P.rise + ' cm)' : ' (taille basse)') + '.',
      'Tricoter ' + half + ' m., mettre ' + half + ' m. en attente (2e jambe), monter ' + crotch + ' m. pour l\'entrejambe : ' + L0 + ' m. Joindre en rond.',
      'Marqueur 1 (jambe intérieure, début du tour) après ' + c1 + ' m. d\'entrejambe ; marqueur 2 (extérieur) ' + m2 + ' m. plus loin.'];
    var leg = [];
    if (!isB && !n) {
      leg.push('Jambes droites : pas d\'augmentation, continuer en jersey en rond.');
    } else if (!isB) {
      leg.push('Jersey 4 cm (≈ ' + rd(4) + ' tours) depuis la séparation.',
        'Augmenter 4 m. par tour (aux 2 marqueurs : M1G après chaque marqueur, M1D avant) tous les ' + fm(s) + ' cm (≈ ' + rd(s) + ' tours), ' + n + ' fois : ' + fin + ' m. (' + fm(circ(fin)) + ' cm).');
    } else {
      leg.push('Jersey 2 cm (≈ ' + rd(2) + ' tours) depuis la séparation.',
        'Diminuer 4 m. par tour (2 ens. à droite après les marqueurs, surjet simple avant) tous les ' + fm(dsp) + ' cm (≈ ' + rd(dsp) + ' tours), ' + nd + ' fois : ' + K + ' m. (' + fm(circ(K)) + ' cm).',
        'Jersey jusqu\'au genou à ' + fm(Kh) + ' cm de la séparation.',
        'Augmenter 4 m. par tour, 1er tour au genou, puis tous les ' + fm(isp) + ' cm (≈ ' + rd(isp || 2) + ' tours), ' + ni + ' fois : ' + fin + ' m. (' + fm(circ(fin)) + ' cm).');
    }
    leg.push('Jersey jusqu\'à ' + fm(E) + ' cm depuis la séparation (≈ ' + rd(E) + ' tours).',
      'Bord point mousse : *1 tour envers, 1 tour endroit* 3 fois (≈ 2 cm), rabattre souplement.',
      '2e jambe : reprendre les ' + half + ' m. en attente, relever ' + crotch + ' m. le long de l\'entrejambe, poser les marqueurs de la même façon et tricoter pareil.');
    var fin2 = ['Replier la ceinture à la ligne de pliure et la coudre à l\'intérieur en laissant une ouverture. Passer un élastique plat de 30 mm, longueur ≈ ' + fm(piece - 3 + 2) + ' cm (à ajuster à l\'essayage, 2 cm de recouvrement), le coudre et fermer.',
      'Retourner le pantalon, relever ' + C + ' m. sur la ligne de pliure (1 m. dans chaque m.), jersey en rond sur 10 cm, rabattre souplement. Rabattre le bord vers l\'extérieur (effet « yoga »).',
      'Rentrer les fils, laver à l\'eau tiède, mettre en forme et sécher à plat.'];
    var avg = function (x, y) { return (circ(x) + circ(y)) / 2; };
    var la = isB ? avg(L0, K) * Kh + avg(K, fin) * (len - Kh) : avg(L0, fin) * len;
    var area = piece * 18 + (rise + 4) * avg(C, T) + 2 * la;
    var grams = Math.max(50, Math.round(area * 0.04845 * (1 + (piece - 73) * 0.025) * sc / 50) * 50);
    return { len: len, sh: sh, C: C, T: T, L0: L0, fin: fin, n: n, s: s, nd: nd, ni: ni, dsp: dsp, isp: isp, K: K, Kh: Kh, E: E, isB: isB, piece: piece, rise: rise, w0: circ(L0) / 2, wK: circ(K) / 2, wH: circ(fin) / 2, wB: circ(T) / 2,
      grams: grams, skeins: Math.ceil(grams / 50), table: t, parts: [['Ceinture', wb], ['Rangs raccourcis (dos)', sr], ['Augmentations et séparation', inc], ['Jambe (× 2)', leg], ['Finitions', fin2]] };
  }
  function psvg(p) {
    var P = S.pn, c = 75, y0 = 6, yc = y0 + 4 + p.rise, wW = p.piece / 2, L = p.len, col = ' fill="' + S.color + '"';
    var stroke = ' stroke="rgba(0,0,0,.28)" stroke-width=".5" stroke-linejoin="round"';
    var E = p.E, pts = p.isB ? [[0, p.w0], [2, p.w0], [2 + Math.max(0, p.nd - 1) * p.dsp, p.wK], [p.Kh, p.wK], [p.Kh + Math.max(0, p.ni - 1) * p.isp, p.wH], [E, p.wH], [L, p.wH]]
      : [[0, p.w0], [4, p.w0], [4 + Math.max(0, p.n - 1) * p.s, p.wH], [E, p.wH], [L, p.wH]];
    function leg(sg) {
      var inn = c + sg * .6, o = pts.map(function (q) { return [inn + sg * q[1], yc + q[0]]; });
      var path = 'M' + inn.toFixed(1) + ' ' + yc + o.map(function (q) { return 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('') + 'L' + inn.toFixed(1) + ' ' + (yc + L) + 'Z';
      return '<path d="' + path + '"' + col + stroke + '/>';
    }
    var body = 'M' + (c - wW / 2) + ' ' + y0 + 'H' + (c + wW / 2) + 'L' + (c + .6 + p.w0) + ' ' + yc + 'H' + (c - .6 - p.w0) + 'Z';
    var hemL = '', k;
    for (k = 0; k < 2; k++) hemL += '<path d="M' + (c - .6 - pts[pts.length - 1][1]) + ' ' + (yc + L - 1 - k) + 'H' + (c - .6) + 'M' + (c + .6) + ' ' + (yc + L - 1 - k) + 'H' + (c + .6 + pts[pts.length - 1][1]) + '" stroke="rgba(0,0,0,.25)" stroke-width=".4" fill="none"/>';
    var knee = p.isB ? '<path d="M' + (c - 30) + ' ' + (yc + p.Kh) + 'H' + (c + 30) + '" stroke="rgba(0,0,0,.35)" stroke-width=".5" stroke-dasharray="2 2" fill="none"/>' : '';
    var band = '<rect x="' + (c - wW / 2) + '" y="' + y0 + '" width="' + wW + '" height="9" fill="rgba(255,255,255,.35)"' + stroke + '/>';
    return '<svg viewBox="0 0 150 ' + (yc + L + 10) + '" role="img" aria-label="Aperçu du pantalon" style="width:100%;max-height:340px">' +
      '<path d="' + body + '"' + col + stroke + '/>' + leg(-1) + leg(1) + '<path d="M' + c + ' ' + y0 + 'V' + yc + '" stroke="rgba(0,0,0,.2)" stroke-width=".4" fill="none"/>' + band + hemL + knee + '</svg>';
  }
  function ptext(p) {
    var P = S.pn;
    return (p.sh ? 'Short ' + ['droit', 'légèrement évasé', 'large'][+P.sflare] : 'Pantalon ' + (P.leg === 'B' ? 'fuselé puis évasé' : 'large droit')) + ' · hanches ' + fm(P.hips) + ' cm (pièce ' + fm(p.piece) + ' cm) · ' + (p.sh ? 'longueur ' : 'jambe ') + p.len + ' cm' + (P.rise ? ' · taille +' + P.rise + ' cm' : '') +
      '\nÉchantillon : ' + P.sts + ' m. / ' + P.rows + ' rangs = 10 cm (3 fils) · environ ' + p.grams + ' g de fil (≈ ' + p.skeins + ' pelotes de 50 g)\n' +
      p.parts.map(function (x) { return '\n' + x[0] + '\n- ' + x[1].join('\n- '); }).join('\n') +
      '\n\nTableau\n' + p.table.map(function (r) { return '- ' + r[0] + ' : ' + r[1] + ' cm → ' + r[2] + ' m.'; }).join('\n');
  }

  /* ---------- Jupe (d'après « Skirt No. 1 », My Favourite Things Knitwear) : de haut en bas, élastique, rangs raccourcis au dos ---------- */
  var SKN = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'], SKW = [68, 72, 77, 82, 88, 93, 99], SKL = [41, 43, 43, 48, 48, 50, 55];
  var SKF = [['s', 'Droite'], ['a', 'A-line douce'], ['w', 'Évasée'], ['x', 'Très évasée']];
  function scalc() {
    var K = S.sk, g = +K.sts, r = +K.rows;
    if (!(g >= 8 && g <= 30 && r >= 10 && r <= 50)) return null;
    var waist = +K.waist, L = +K.len, C = 4 * Math.max(10, Math.round(waist * g / 10 / 4)), q = C / 4, turns = +K.back || 4;
    function rd(cm) { return Math.max(1, Math.round(cm * r / 10)); }
    function circ(n) { return n * 10 / g; }
    var f = { a: 8, w: 6, x: 4 }[K.flare] || 0, R = Math.max(12, Math.round((L - 4.5) * r / 10));
    var cyc = f ? Math.max(0, Math.round((R - 12) / f)) : 0, fin = C + 12 + 4 * cyc;
    var cas = ['Monter ' + C + ' m. en montage provisoire, aiguilles 5 mm. Joindre en rond, poser le marqueur M1 (début du tour).',
      'Tricoter 10 tours. Passer aux aiguilles 5,5 mm et tricoter encore 10 tours.',
      'Reprendre les mailles du montage provisoire sur des aiguilles 5 mm. Coudre l\'élastique de 4 cm de large (≈ ' + fm(waist + 2) + ' cm, recouvrement de 0,5 cm) puis le plier dans la ceinture (la partie sur 5 mm = intérieur).',
      'Tricoter ensemble 1 m. de l\'aiguille 5,5 mm avec 1 m. de l\'aiguille 5 mm (2 ens. à l\'endroit) sur tout le tour pour fermer la ceinture.'];
    var sr = ['Aiguilles 5,5 mm : 1 tour endroit, poser M2 et M3. Tricoter ' + q + ' m., poser M2, ' + 2 * q + ' m., poser M3, ' + q + ' m. jusqu\'à M1.',
      'Rang 1 (end.) : 6 m., tourner (la 6e est une double maille).', 'Rang 2 (env.) : jusqu\'à 6 m. après M1, tourner.',
      'Rang 3 (end.) : jusqu\'à M1, 12 m., tourner.', 'Rang 4 (env.) : jusqu\'à 12 m. après M1, tourner.',
      'Continuer en tournant 6 m. plus loin à chaque fois, jusqu\'à ' + turns + ' tours de chaque côté du marqueur. Puis 1 tour endroit.'];
    var inc = ['Tour 1 : jusqu\'à 2 m. avant M2, M1D, 4 m. end., M1G, jusqu\'à 2 m. avant M3, M1D, 4 m. end., M1G, jusqu\'à M1. Tours 2 à 4 : tout à l\'endroit.',
      'Faire les tours 1 à 4 trois fois : +12 m., soit ' + (C + 12) + ' m.'];
    if (cyc) inc.push('Ensuite, tour d\'augmentation (comme le tour 1) tous les ' + f + ' tours (1 tour d\'augmentation puis ' + (f - 1) + ' tours endroit), ' + cyc + ' fois : ' + fin + ' m. (' + fm(circ(fin)) + ' cm de tour).');
    else inc.push('Jupe droite : pas d\'autre augmentation.');
    inc.push('Continuer en jersey jusqu\'à ' + fm(L) + ' cm au milieu devant, ceinture comprise (≈ ' + R + ' tours après la ceinture). Pour allonger, poursuivre le même rythme d\'augmentations.');
    var fn = ['Pour éviter que le bord roule : 1 tour en glissant 1 m. à l\'endroit, relever la m. du tour précédent côté envers sur l\'aiguille gauche et la tricoter, passer la m. glissée par-dessus. Répéter sur tout le tour.',
      'Rabattre souplement, rentrer les fils, laver et bloquer aux mesures.'];
    var area = (circ(C) + circ(fin)) / 2 * L + circ(C) * 4.5;
    return { len: L, waist: waist, C: C, fin: fin, cyc: cyc, wTop: circ(C) / 2, wBot: circ(fin) / 2, meters: Math.max(25, Math.round(area * 0.0855 * (g / 14) / 25) * 25),
      parts: [['Ceinture élastique', cas], ['Rangs raccourcis (dos)', sr], ['Augmentations et longueur', inc], ['Finitions', fn]] };
  }
  function ssvg(p) {
    var c = 75, y0 = 6, col = ' fill="' + S.color + '"', stroke = ' stroke="rgba(0,0,0,.28)" stroke-width=".5" stroke-linejoin="round"', yb = y0 + p.len;
    var d = 'M' + (c - p.wTop) + ' ' + y0 + 'H' + (c + p.wTop) + 'L' + (c + p.wBot) + ' ' + yb + 'Q' + c + ' ' + (yb + 3) + ' ' + (c - p.wBot) + ' ' + yb + 'Z';
    return '<svg viewBox="0 0 150 ' + (yb + 14) + '" role="img" aria-label="Aperçu de la jupe" style="width:100%;max-height:340px"><path d="' + d + '"' + col + stroke + '/>' +
      '<rect x="' + (c - p.wTop) + '" y="' + y0 + '" width="' + (2 * p.wTop) + '" height="4.5" fill="rgba(255,255,255,.35)"' + stroke + '/>' +
      '<path d="M' + c + ' ' + (y0 + 4.5) + 'V' + yb + '" stroke="rgba(0,0,0,.15)" stroke-width=".4" fill="none"/></svg>';
  }
  function stext(p) {
    return 'Jupe ' + SKF.filter(function (x) { return x[0] === S.sk.flare; })[0][1].toLowerCase() + ' · taille ' + fm(p.waist) + ' cm · longueur ' + fm(p.len) + ' cm · bas ' + fm(p.fin * 10 / (+S.sk.sts)) + ' cm' +
      '\nÉchantillon : ' + S.sk.sts + ' m. / ' + S.sk.rows + ' rangs = 10 cm (fils tenus en double) · environ ' + p.meters + ' m de chaque fil\n' +
      p.parts.map(function (x) { return '\n' + x[0] + '\n- ' + x[1].join('\n- '); }).join('\n');
  }

  /* ---------- Interface ---------- */
  function isPn() { return S.kind === 'pants' || S.kind === 'shorts'; }
  function calc() { return S.kind === 'skirt' ? scalc() : isPn() ? pcalc() : pattern(); }
  function text() {
    var q = calc(); if (!q) return '';
    if (S.kind === 'skirt') return stext(q);
    if (isPn()) return ptext(q);
    return 'Pull ' + SIZES[S.size] + ' · ' + ['fit', 'length', 'neck', 'sleeves'].map(function (k) { return OPT[k][0] + ' : ' + pick(k)[1]; }).join(' · ') +
      '\nÉchantillon : ' + S.sts + ' m. / ' + S.rows + ' rangs = 10 cm · environ ' + q.meters + ' m de fil\n' +
      q.parts.map(function (x) { return '\n' + x[0] + '\n- ' + x[1].join('\n- '); }).join('\n');
  }
  function dz(h) { return (window.Ebauche && window.Ebauche.dz || String)(h); }
  var BTN = 'border:1px solid var(--line);border-radius:12px;padding:8px 10px;';
  function tile(big, lab) { return '<div style="flex:1;min-width:84px;' + BTN + 'text-align:center"><div style="font-weight:700;font-size:1.05em">' + big + '</div><div class="sub">' + lab + '</div></div>'; }
  var PTABS = [['size', 'Taille'], ['leg', 'Jambe'], ['len', 'Longueur'], ['flare', 'Évasement'], ['rise', 'Hauteur']];
  var HTABS = [['size', 'Taille'], ['slen', 'Longueur'], ['sflare', 'Forme'], ['rise', 'Hauteur']];
  var KTABS = [['size', 'Taille'], ['len', 'Longueur'], ['flare', 'Forme'], ['back', 'Dos']];
  var PSL = { hips: ['Mon tour de hanches', 70, 130, 0.5], len: ['Longueur de jambe (depuis l\'entrejambe)', 50, 100, 1], knee: ['Hauteur du genou', 25, 60, 1],
    hemA: ['Tour du bas de jambe', 60, 120, 1], hemB: ['Tour du bas de jambe', 45, 100, 1], kneeC: ['Tour au genou', 28, 55, 0.5], slen: ['Longueur du short (depuis l\'entrejambe)', 5, 45, 1] };
  var SSL = { waist: ['Tour de taille de la jupe', 55, 125, 1], len: ['Longueur (milieu devant, ceinture comprise)', 25, 75, 1] };
  var POPT = { size: [[0, 'XS'], [1, 'S']], leg: [['A', 'Large droite'], ['B', 'Fuselée + évasée']], rise: [[0, 'Basse'], [3, 'Mi-haute'], [6, 'Haute']],
    slen: [[10, 'Mini'], [18, 'Court'], [28, 'Mi-cuisse'], [40, 'Bermuda']], sflare: [[0, 'Droit'], [1, 'Léger évasé'], [2, 'Large']],
    kback: [[2, 'Léger'], [4, 'Standard'], [5, 'Plus long'], [6, 'Très long']], klen: [[35, 'Micro'], [41, 'Mini'], [50, 'Courte'], [60, 'Midi']] };
  function slider(k, w) {
    var sp = (w === 'sk' ? SSL : PSL)[k], v = (w === 'sk' ? S.sk : S.pn)[k];
    return '<div class="stack" style="gap:4px"><div class="row" style="justify-content:space-between"><span class="n">' + sp[0] + '</span><b id="ebv-' + k + '">' + fm(v) + ' cm</b></div>' +
      '<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center"><button type="button" class="btn small" data-eb="nudge" data-o="' + w + '" data-k="' + k + '" data-d="-1" aria-label="Moins">−</button>' +
      '<input type="range" data-ebr="' + k + '" data-ebo="' + w + '" min="' + sp[1] + '" max="' + sp[2] + '" step="' + sp[3] + '" value="' + v + '" style="flex:1;min-width:0;accent-color:var(--accent)">' +
      '<button type="button" class="btn small" data-eb="nudge" data-o="' + w + '" data-k="' + k + '" data-d="1" aria-label="Plus">+</button></div></div>';
  }
  function choices(list, cur, act, key) {
    return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + list.map(function (x) {
      var on = String(cur) === String(x[0]);
      return '<button type="button" class="btn" data-eb="' + act + '" data-k="' + (key || '') + '" data-v="' + x[0] + '" aria-pressed="' + on + '" style="' + (on ? 'border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset;font-weight:700;' : '') + 'justify-content:center;text-align:center">' + (on ? '✓ ' : '') + x[1] + '</button>';
    }).join('') + '</div>';
  }
  function chipsRow(items, tabKey, cur, sub) {
    return '<div class="chips" style="flex-wrap:wrap">' + items.map(function (t) {
      return '<button type="button" class="chip' + (cur === t[0] ? ' on' : '') + '" data-eb="' + tabKey + '" data-v="' + t[0] + '"><span>' + t[1] + '</span>' + (sub(t[0]) ? '<br><small class="sub">' + sub(t[0]) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function kindCards() {
    var f = '" fill="' + S.color + '" stroke="rgba(0,0,0,.35)"/></svg>', h = '<svg viewBox="0 0 40 32" width="44" height="36" aria-hidden="true"><path d="';
    var ic = { pull: h + 'M12 3 L5 8 L1 20 L7 22 L10 14 V30 H30 V14 L33 22 L39 20 L35 8 L28 3 Q20 9 12 3Z' + f, pants: h + 'M11 2 H29 L33 30 H23 L20 12 L17 30 H7 Z' + f,
      shorts: h + 'M9 4 H31 L35 20 H22 L20 12 L18 20 H5 Z' + f, skirt: h + 'M12 4 H28 L37 28 H3 Z' + f };
    return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + [['pull', 'Pull'], ['pants', 'Pantalon'], ['shorts', 'Short'], ['skirt', 'Jupe']].map(function (k) {
      var on = S.kind === k[0];
      return '<button type="button" class="btn" data-eb="kind" data-v="' + k[0] + '" aria-pressed="' + on + '" style="flex-direction:column;gap:2px;padding:10px;' + (on ? 'border-color:var(--accent);box-shadow:0 0 0 2px var(--accent) inset;font-weight:700' : '') + '">' + ic[k[0]] + '<span>' + k[1] + '</span></button>';
    }).join('') + '</div>';
  }
  function preview() {
    var colors = '<div class="row" style="justify-content:center;gap:8px">' + COLORS.map(function (c) {
      return '<svg data-eb="color" data-v="' + c + '" role="button" tabindex="0" aria-label="Couleur ' + c + '" width="32" height="32" viewBox="0 0 32 32" style="flex:none;cursor:pointer"><circle cx="16" cy="16" r="13" fill="' + c + '" stroke="' + (S.color === c ? 'var(--accent)' : 'var(--line)') + '" stroke-width="' + (S.color === c ? 3 : 1) + '"/></svg>';
    }).join('') + '<button type="button" class="btn small" data-eb="random">🎲 Au hasard</button><button type="button" class="btn small" data-eb="reset">↺ Remettre</button></div>';
    var img = '', tiles = '', q = calc();
    if (S.kind === 'skirt') {
      if (q) { img = ssvg(q); tiles = tile(fm(q.C * 10 / +S.sk.sts) + ' cm', 'tour de taille') + tile(fm(q.len) + ' cm', 'longueur') + tile(fm(q.fin * 10 / +S.sk.sts) + ' cm', 'tour du bas') + tile('≈ ' + q.meters + ' m', 'par fil (en double)'); }
    } else if (isPn()) {
      if (q) { img = psvg(q); tiles = tile(fm(q.piece) + ' cm', 'hanches (pièce)') + tile(q.len + ' cm', q.sh ? 'longueur' : 'jambe') + tile(fm(q.wH * 2) + ' cm', 'tour du bas') + tile('≈ ' + q.grams + ' g', 'fil (3 brins)'); }
    } else {
      var d = dims(); img = svg();
      tiles = tile(fm(d.W) + ' cm', 'largeur à plat') + tile(fm(d.L) + ' cm', 'longueur') + tile(fm(d.SL) + ' cm', 'manche') + (q ? tile('≈ ' + q.meters + ' m', 'de fil') : '');
    }
    return '<div class="card stack" style="align-items:center;position:sticky;top:0;z-index:3;background:var(--card,var(--bg))">' + img + '<div class="row" style="justify-content:center;gap:6px;width:100%">' + tiles + '</div>' + colors + '</div>';
  }
  function gaugeCard() {
    var o = S.kind === 'skirt' ? S.sk : isPn() ? S.pn : S, k = S.kind === 'skirt' ? 'ebsin' : isPn() ? 'ebpin' : 'ebin';
    return '<div class="card stack"><h3>Votre échantillon (10 × 10 cm, jersey' + (S.kind === 'skirt' ? ', fils en double' : isPn() ? ', 3 fils' : '') + ')</h3><div class="row">' + [['sts', 'Mailles'], ['rows', 'Rangs']].map(function (a) {
      return '<label class="fl grow"><span class="n">' + a[1] + '</span><input class="in" type="number" inputmode="decimal" data-' + k + '="' + a[0] + '" value="' + (+o[a[0]] || '') + '"></label>';
    }).join('') + '</div></div>';
  }
  function options() {
    var t = S.ptab, body = '', tabs, sub, P = S.pn, K = S.sk;
    if (S.kind === 'skirt') {
      sub = function (k) { return k === 'size' ? fm(K.waist) + ' cm' : k === 'len' ? K.len + ' cm' : k === 'flare' ? SKF.filter(function (x) { return x[0] === K.flare; })[0][1] : K.back + ' tours'; };
      if (t === 'size') body = choices(SKN.map(function (n, i) { return [i, n]; }), K.size, 'sset', 'size') + slider('waist', 'sk') + '<p class="sub">Compter 2 à 4 cm de moins que votre tour de taille (jupe ajustée à l\'élastique).</p>';
      else if (t === 'len') body = choices(POPT.klen, K.len, 'sset', 'len') + slider('len', 'sk');
      else if (t === 'flare') body = choices(SKF, K.flare, 'sset', 'flare') + '<p class="sub">Plus la jupe est évasée, plus on augmente souvent. Pour une jupe longue, l\'évasement se poursuit jusqu\'à la longueur voulue.</p>';
      else body = choices(POPT.kback, K.back, 'sset', 'back') + '<p class="sub">Rangs raccourcis : nombre de tours de chaque côté, pour allonger l\'arrière de la jupe.</p>';
      tabs = KTABS;
    } else if (S.kind === 'shorts') {
      sub = function (k) { return k === 'size' ? fm(P.hips) + ' cm' : k === 'slen' ? P.slen + ' cm' : k === 'sflare' ? POPT.sflare[+P.sflare][1] : (P.rise ? '+' + P.rise + ' cm' : 'Basse'); };
      if (t === 'size') body = choices(POPT.size, P.size, 'pset', 'size') + slider('hips', 'pn') + '<p class="sub">Le short est ajusté : environ 10 cm de moins que votre tour de hanches.</p>';
      else if (t === 'slen') body = choices(POPT.slen, P.slen, 'pset', 'slen') + slider('slen', 'pn');
      else if (t === 'sflare') body = choices(POPT.sflare, P.sflare, 'pset', 'sflare') + '<p class="sub">Droit : jambes ajustées. Large : jambes évasées vers le bas.</p>';
      else body = choices(POPT.rise, P.rise, 'pset', 'rise') + '<p class="sub">Une taille plus haute ajoute quelques centimètres avant la séparation des jambes.</p>';
      tabs = HTABS;
    } else if (S.kind === 'pants') {
      sub = function (k) { return k === 'size' ? fm(P.hips) + ' cm' : k === 'leg' ? (P.leg === 'B' ? 'Fuselée' : 'Large') : k === 'len' ? P.len + ' cm' : k === 'flare' ? fm(P.leg === 'B' ? P.hemB : P.hemA) + ' cm' : (P.rise ? '+' + P.rise + ' cm' : 'Basse'); };
      if (t === 'size') body = choices(POPT.size, P.size, 'pset', 'size') + slider('hips', 'pn') + '<p class="sub">Le pantalon est ajusté : environ 10 cm de moins que votre tour de hanches.</p>';
      else if (t === 'leg') body = choices(POPT.leg, P.leg, 'pset', 'leg') + '<p class="sub">A : évasé dès la cuisse. B : fuselé jusqu\'au genou puis évasé, façon pantalon de yoga.</p>';
      else if (t === 'len') body = slider('len', 'pn') + (P.leg === 'B' ? slider('knee', 'pn') : '');
      else if (t === 'flare') body = slider(P.leg === 'B' ? 'hemB' : 'hemA', 'pn') + (P.leg === 'B' ? slider('kneeC', 'pn') : '') + '<p class="sub">Plus le tour du bas est grand, plus l\'évasement est marqué.</p>';
      else body = choices(POPT.rise, P.rise, 'pset', 'rise') + '<p class="sub">Une taille plus haute ajoute quelques centimètres avant la séparation des jambes.</p>';
      tabs = PTABS;
    } else {
      var o = OPT[S.tab];
      return chipsRow(Object.keys(OPT).map(function (k) { return [k, OPT[k][0]]; }), 'tab', S.tab, function (k) { return k === 'size' ? SIZES[S.size] : pick(k)[1]; }) +
        '<div class="card stack">' + choices(o[1].map(function (x) { return [x[0], x[1]]; }), S[S.tab], 'set', '') + '</div>' + gaugeCard();
    }
    if (!tabs.some(function (x) { return x[0] === t; })) t = 'size';
    return chipsRow(tabs, 'ptab', t, sub) + '<div class="card stack">' + body + '</div>' + gaugeCard();
  }
  function patternHtml() {
    var p = calc();
    if (!p) return '<p class="sub">Indiquez un échantillon valide.</p>';
    var head = S.kind === 'skirt' ? '≈ ' + p.meters + ' m de chaque fil (tenu en double). Aiguilles 5 mm (ceinture) et 5,5 mm.' : isPn() ? '≈ ' + p.grams + ' g de fil (≈ ' + p.skeins + ' pelotes de 50 g, prévoir 1 de réserve). 3 fils tenus ensemble.' : 'Épaules tombantes, à plat, de bas en haut. Environ ' + p.meters + ' m de fil (estimation).';
    var table = '';
    if (isPn()) table = '<details><summary><b>Tableau des diminutions / augmentations</b></summary><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><tr><th align="left">Étape</th><th>cm</th><th>m.</th></tr>' +
      p.table.map(function (r) { return '<tr style="border-top:1px solid var(--line)"><td>' + r[0] + '</td><td align="center">' + (typeof r[1] === 'number' ? fm(r[1]) : r[1]) + '</td><td align="center">' + r[2] + '</td></tr>'; }).join('') + '</table></div></details>';
    return '<div class="card stack"><h3>Votre patron</h3><p class="sub">' + head + '</p>' +
      p.parts.map(function (x, i) { return '<details' + (i < 2 ? ' open' : '') + '><summary><b>' + x[0] + '</b> · ' + x[1].length + ' étapes</summary><ol>' + x[1].map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol></details>'; }).join('') + table +
      '<button type="button" class="btn primary" data-eb="copy">Copier le patron</button></div>';
  }
  function inner() { return '<div id="ebKind">' + kindCards() + '</div><div id="ebPrev" class="stack">' + preview() + '</div><div id="ebOpts" class="stack">' + options() + '</div><div id="ebPat" class="stack">' + patternHtml() + '</div>'; }
  function put(id, h) { var el = document.getElementById(id); if (el) el.innerHTML = dz(h); }
  function refresh(part) {
    if (!document.getElementById('ebRoot')) return;
    put('ebPrev', preview()); put('ebPat', patternHtml());
    if (part !== 'live') { put('ebKind', kindCards()); put('ebOpts', options()); }
  }
  function applySize(i) { var d = PD[i]; if (d) Object.keys(d).forEach(function (k) { S.pn[k] = d[k]; }); S.pn.size = i; }
  function applySkirt(i) { S.sk.size = i; S.sk.waist = SKW[i]; S.sk.len = SKL[i]; }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-eb]'); if (!b) return;
    var a = b.getAttribute('data-eb'), v = b.getAttribute('data-v'), k = b.getAttribute('data-k');
    if (a === 'copy') { navigator.clipboard.writeText(text()).then(function () { b.textContent = 'Copié ✓'; }, function () { b.textContent = 'Copie impossible'; }); return; }
    if (a === 'kind') { S.kind = v; S.ptab = 'size'; }
    else if (a === 'tab') S.tab = v;
    else if (a === 'ptab') S.ptab = v;
    else if (a === 'color') S.color = v;
    else if (a === 'set') S[S.tab] = S.tab === 'size' ? +v : v;
    else if (a === 'pset') { if (k === 'size') applySize(+v); else S.pn[k] = k === 'leg' ? v : +v; }
    else if (a === 'sset') { if (k === 'size') applySkirt(+v); else S.sk[k] = k === 'flare' ? v : +v; }
    else if (a === 'nudge') { var sk = b.getAttribute('data-o') === 'sk', o = sk ? S.sk : S.pn, sp = (sk ? SSL : PSL)[k], nv = Math.round((+o[k] + (+b.getAttribute('data-d')) * sp[3]) * 100) / 100; o[k] = Math.min(sp[2], Math.max(sp[1], nv)); }
    else if (a === 'reset') {
      if (S.kind === 'skirt') { applySkirt(+S.sk.size || 0); S.sk.flare = 'a'; S.sk.back = 4; }
      else if (isPn()) { applySize(+S.pn.size || 0); S.pn.slen = 22; S.pn.sflare = 1; S.pn.rise = 0; }
      else { S.fit = 'reg'; S.length = 'reg'; S.neck = 'crew'; S.sleeves = 'reg'; S.size = 2; }
    }
    else if (a === 'random') {
      if (S.kind === 'skirt') { S.sk.flare = rnd(SKF)[0]; S.sk.back = rnd(POPT.kback)[0]; S.sk.len = rnd(POPT.klen)[0]; }
      else if (S.kind === 'shorts') { S.pn.slen = rnd(POPT.slen)[0]; S.pn.sflare = rnd(POPT.sflare)[0]; S.pn.rise = rnd(POPT.rise)[0]; }
      else if (S.kind === 'pants') { S.pn.leg = rnd(POPT.leg)[0]; S.pn.rise = rnd(POPT.rise)[0]; }
      else ['fit', 'length', 'neck', 'sleeves'].forEach(function (kk) { S[kk] = rnd(OPT[kk][1])[0]; });
      S.color = rnd(COLORS);
    }
    save(); refresh();
  });
  document.addEventListener('input', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-ebr'); if (!k) return;
    var o = e.target.getAttribute('data-ebo') === 'sk' ? S.sk : S.pn;
    o[k] = parseFloat(e.target.value) || 0; save();
    var l = document.getElementById('ebv-' + k); if (l) l.textContent = fm(o[k]) + ' cm';
    refresh('live');
  });
  document.addEventListener('change', function (e) {
    var t = e.target, g = function (n) { return t.getAttribute && t.getAttribute(n); }, k = g('data-ebin'), kp = g('data-ebpin'), ks = g('data-ebsin');
    if (!k && !kp && !ks) return;
    (ks ? S.sk : kp ? S.pn : S)[k || kp || ks] = parseFloat(String(t.value).replace(',', '.')) || 0; save(); refresh();
  });

  window.Ebauche = { view: function () { return '<div class="stack" id="ebRoot">' + inner() + '</div>'; }, text: text, state: S, pattern: calc,
    svg: function () { var q = calc(); return S.kind === 'skirt' ? (q ? ssvg(q) : '') : isPn() ? (q ? psvg(q) : '') : svg(); } };
})();
