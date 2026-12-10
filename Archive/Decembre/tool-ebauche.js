/* Outil « À partir d'une ébauche » : pull à épaules tombantes, à plat, de bas en haut. */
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
  var S = { size: 2, fit: 'reg', length: 'reg', neck: 'crew', sleeves: 'reg', sts: 22, rows: 30, color: COLORS[0], tab: 'size' };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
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

  function text() {
    var p = pattern(); if (!p) return '';
    return 'Pull ' + SIZES[S.size] + ' · ' + ['fit', 'length', 'neck', 'sleeves'].map(function (k) { return OPT[k][0] + ' : ' + pick(k)[1]; }).join(' · ') +
      '\nÉchantillon : ' + S.sts + ' m. / ' + S.rows + ' rangs = 10 cm · environ ' + p.meters + ' m de fil\n' +
      p.parts.map(function (x) { return '\n' + x[0] + '\n- ' + x[1].join('\n- '); }).join('\n');
  }

  function inner() {
    var p = pattern(), o = OPT[S.tab];
    var out = '<div class="card stack" style="align-items:center">' + svg() +
      '<div class="row" style="justify-content:center;gap:8px">' + COLORS.map(function (c) {
        return '<svg data-eb="color" data-v="' + c + '" role="button" tabindex="0" aria-label="Couleur ' + c + '" width="32" height="32" viewBox="0 0 32 32" style="flex:none;cursor:pointer"><circle cx="16" cy="16" r="13" fill="' + c + '" stroke="' + (S.color === c ? 'var(--accent)' : 'var(--line)') + '" stroke-width="' + (S.color === c ? 4 : 1) + '"/></svg>';
      }).join('') + '<button type="button" class="btn small" data-eb="random">Au hasard</button></div></div>' +
      '<div class="chips">' + Object.keys(OPT).map(function (k) { return '<button type="button" class="chip' + (S.tab === k ? ' on' : '') + '" data-eb="tab" data-v="' + k + '">' + OPT[k][0] + '</button>'; }).join('') + '</div>' +
      '<div class="card stack" style="gap:4px">' + o[1].map(function (x) {
        var on = String(S[S.tab]) === String(x[0]);
        return '<button type="button" class="btn" data-eb="set" data-v="' + x[0] + '" aria-pressed="' + on + '" style="justify-content:space-between' + (on ? ';border-color:var(--accent)' : '') + '"><span>' + x[1] + '</span><span>' + (on ? '✓' : '') + '</span></button>';
      }).join('') + '</div>' +
      '<div class="card stack"><h3>Votre échantillon (10 × 10 cm, jersey)</h3><div class="row">' + [['sts', 'Mailles'], ['rows', 'Rangs']].map(function (a) {
        return '<label class="fl grow"><span class="n">' + a[1] + '</span><input class="in" type="number" inputmode="decimal" data-ebin="' + a[0] + '" value="' + (+S[a[0]] || '') + '"></label>';
      }).join('') + '</div></div>';
    if (!p) return out + '<p class="sub">Indiquez un échantillon valide (8 à 50 mailles, 8 à 70 rangs).</p>';
    return out + '<div class="card stack"><h3>Votre patron</h3><p class="sub">Épaules tombantes, à plat, de bas en haut. Environ ' + p.meters + ' m de fil (estimation).</p>' +
      p.parts.map(function (x) { return '<h3>' + x[0] + '</h3><ol>' + x[1].map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol>'; }).join('') +
      '<button type="button" class="btn primary" data-eb="copy">Copier le patron</button></div>';
  }
  function refresh() { var el = document.getElementById('ebRoot'); if (el) el.innerHTML = (window.Ebauche.dz || String)(inner()); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-eb]'); if (!b) return;
    var a = b.getAttribute('data-eb'), v = b.getAttribute('data-v');
    if (a === 'copy') { navigator.clipboard.writeText(text()).then(function () { b.textContent = 'Copié ✓'; }, function () { b.textContent = 'Copie impossible'; }); return; }
    if (a === 'tab') S.tab = v;
    else if (a === 'color') S.color = v;
    else if (a === 'set') S[S.tab] = S.tab === 'size' ? +v : v;
    else ['fit', 'length', 'neck', 'sleeves'].forEach(function (k) { var o = OPT[k][1]; S[k] = o[Math.floor(Math.random() * o.length)][0]; });
    save(); refresh();
  });
  document.addEventListener('change', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-ebin'); if (!k) return;
    S[k] = parseFloat(String(e.target.value).replace(',', '.')) || 0; save(); refresh();
  });

  window.Ebauche = { view: function () { return '<div class="stack" id="ebRoot">' + inner() + '</div>'; }, text: text, state: S, pattern: pattern, svg: svg };
})();
