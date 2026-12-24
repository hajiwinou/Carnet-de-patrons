/* Patch 195 — Journal : Lune, Moi & futur moi, Routine cheveux, Drapeaux, Semaine diner.
   Chargé à la demande par app.js. Données : d.plus (dans knitos.bujo, donc sauvegardées avec le reste). */
(function(g) {
  'use strict';
  var P = g.BJ_PLUS = {}, C = null;
  var RAD = Math.PI / 180;
  function sin(x) { return Math.sin(x * RAD); }
  function cos(x) { return Math.cos(x * RAD); }

  /* ---------- Phases de lune (Meeus, Astronomical Algorithms ch. 49) : précision de l'ordre de la minute ---------- */
  function phaseJD(k) {
    var ph = k - Math.floor(k), T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    var jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
    var E = 1 - 0.002516 * T - 0.0000074 * T2;
    var M = 2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3;
    var Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
    var F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
    var Om = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;
    var c;
    if (ph === 0 || ph === 0.5) {
      var nw = ph === 0;
      c = (nw ? -0.4072 : -0.40614) * sin(Mp) + (nw ? 0.17241 : 0.17302) * E * sin(M) + (nw ? 0.01608 : 0.01614) * sin(2 * Mp) + (nw ? 0.01039 : 0.01043) * sin(2 * F) +
        (nw ? 0.00739 : 0.00734) * E * sin(Mp - M) + (nw ? -0.00514 : -0.00515) * E * sin(Mp + M) + (nw ? 0.00208 : 0.00209) * E * E * sin(2 * M) - 0.00111 * sin(Mp - 2 * F) -
        0.00057 * sin(Mp + 2 * F) + 0.00056 * E * sin(2 * Mp + M) - 0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F) - 0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(Om);
    } else {
      c = -0.62801 * sin(Mp) + 0.17172 * E * sin(M) - 0.01183 * E * sin(Mp + M) + 0.00862 * sin(2 * Mp) + 0.00804 * sin(2 * F) + 0.00454 * E * sin(Mp - M) + 0.00204 * E * E * sin(2 * M) -
        0.0018 * sin(Mp - 2 * F) - 0.0007 * sin(Mp + 2 * F) - 0.0004 * sin(3 * Mp) - 0.00034 * E * sin(2 * Mp - M) + 0.00032 * E * sin(M + 2 * F) + 0.00032 * E * sin(M - 2 * F) -
        0.00028 * E * E * sin(Mp + 2 * M) + 0.00027 * E * sin(2 * Mp + M) - 0.00017 * sin(Om);
      var W = 0.00306 - 0.00038 * E * cos(M) + 0.00026 * cos(Mp) - 0.00002 * cos(Mp - M) + 0.00002 * cos(Mp + M) + 0.00002 * cos(2 * F);
      c += ph === 0.25 ? W : -W;
    }
    return jde + c - 69 / 86400; /* TT → UT (≈ 69 s) */
  }
  function jdToMs(jd) { return (jd - 2440587.5) * 86400000; }
  /* Liste des phases principales entre deux dates (ms). type : 0 nouvelle, 1 premier quartier, 2 pleine, 3 dernier quartier */
  P.phases = function(fromMs, toMs) {
    var y = new Date(fromMs).getUTCFullYear() + (new Date(fromMs).getUTCMonth()) / 12, k = Math.floor((y - 2000) * 12.3685) - 2, out = [];
    for (var n = 0; n < 4 * 40; n++, k += 0.25) {
      var ms = jdToMs(phaseJD(Math.round(k * 4) / 4));
      if (ms > toMs + 3 * 86400000) break;
      if (ms >= fromMs && ms <= toMs) out.push({ ms: ms, type: Math.round(((k * 4) % 4 + 4) % 4) % 4 });
    }
    return out;
  };
  /* Fraction du cycle (0 = nouvelle lune, 0.5 = pleine) à un instant donné */
  P.cycle = function(ms) {
    var ev = P.phases(ms - 33 * 86400000, ms + 33 * 86400000).filter(function(e) { return e.type === 0; }), a = null, b = null;
    ev.forEach(function(e) { if (e.ms <= ms) a = e; else if (!b) b = e; });
    return a && b ? (ms - a.ms) / (b.ms - a.ms) : 0;
  };
  var NAMES = ['Nouvelle lune', 'Premier quartier', 'Pleine lune', 'Dernier quartier'];
  var MEAN = ['Poser ses intentions, repartir à zéro', 'Passer à l’action, oser', 'Gratitude, énergie, récolte', 'Lâcher prise, faire le tri'];
  var FOLK = ['Lune du Loup', 'Lune de Neige', 'Lune du Ver', 'Lune Rose', 'Lune des Fleurs', 'Lune des Fraises', 'Lune du Cerf', 'Lune de l’Esturgeon', 'Lune des Moissons', 'Lune du Chasseur', 'Lune du Castor', 'Lune Froide'];

  /* Dessin d'une lune : f = fraction du cycle. Éclairée à droite quand elle croît, à gauche quand elle décroît. */
  function moon(f, r, cls) {
    var R = 10, c = cos(360 * f), rx = Math.abs(c) * R, lit;
    if (f < 0.02 || f > 0.98) lit = '';
    else if (Math.abs(f - 0.5) < 0.02) lit = '<circle cx="12" cy="12" r="' + R + '" class="bj-moon__lit"/>';
    else lit = '<path class="bj-moon__lit" transform="' + (f > 0.5 ? 'translate(24 0) scale(-1 1)' : '') + '" d="M12 2A10 10 0 0 1 12 22A' + rx.toFixed(2) + ' 10 0 0 ' + (c > 0 ? 0 : 1) + ' 12 2Z"/>';
    return '<svg class="bj-moon ' + (cls || '') + '" viewBox="0 0 24 24" width="' + r + '" height="' + r + '" aria-hidden="true"><circle cx="12" cy="12" r="' + R + '" class="bj-moon__dark"/>' + lit + '<circle cx="12" cy="12" r="' + R + '" class="bj-moon__ring"/></svg>';
  }
  P.moon = moon;
  function dayName(ms) { return new Date(ms).toLocaleDateString('fr-BE', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function hhmm(ms) { return new Date(ms).toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }); }

  function plus(d) { d.plus = d.plus || {}; return d.plus; }
  function nav(label) {
    return '<div class="dos-row dos-between">' + C.bjB('kxBjMonth', -1, '‹', 'dos-btn dos-btn--sm', 'Mois précédent') + label + C.bjB('kxBjMonth', 1, '›', 'dos-btn dos-btn--sm', 'Mois suivant') + '</div>';
  }
  function list(items, key, ph, id) {
    return '<ul class="bjp-list">' + items.map(function(x, i) {
      return '<li class="' + (x.done ? 'is-done' : '') + '">' + C.bjB('kxBjP', 'tog|' + key + '|' + i, x.done ? '✓' : '', 'bjp-box', x.t) + '<span>' + C.esc(x.t) + '</span>' + C.bjB('kxBjP', 'del|' + key + '|' + i, '✕', 'bjp-x', 'Retirer ' + x.t) + '</li>';
    }).join('') + '</ul>' + add(key, ph, id);
  }
  function add(key, ph, id) {
    return '<div class="dos-row"><input class="dos-input" id="bjp_' + (id || key) + '" maxlength="60" placeholder="' + ph + '" aria-label="' + ph + '">' + C.bjB('kxBjP', 'add|' + key + '|' + (id || key), 'Ajouter', 'dos-btn dos-btn--sm') + '</div>';
  }
  function hairOf(d) { var h = plus(d).hair = plus(d).hair || {}; h.rows = h.rows || [{ n: 'Jours de lavage', done: {} }, { n: 'Soin profond', done: {} }, { n: 'Huile / sérum', done: {} }]; return h; }
  function getArr(d, key) {
    if (key.indexOf('hair.') === 0) hairOf(d);
    var p = plus(d), k = key.split('.'), o = p;
    if (k[0] === 'week' && k[1]) { p.week = p.week || {}; p.week[k[1]] = p.week[k[1]] || { d: [[], [], [], [], [], [], []], note: '' }; }
    for (var i = 0; i < k.length - 1; i++) { o[k[i]] = o[k[i]] || {}; o = o[k[i]]; }
    o[k[k.length - 1]] = o[k[k.length - 1]] || [];
    return o[k[k.length - 1]];
  }

  /* ====================== 🌙 LUNE ====================== */
  function pageLune(d) {
    var m = C.bjMonth(), y = m.getFullYear(), mo = m.getMonth(), p = plus(d), marks = (p.moon = p.moon || {});
    var max = new Date(y, mo + 1, 0).getDate(), now = new Date(), isNow = now.getFullYear() === y && now.getMonth() === mo, h = '';
    h += nav(C.bjTitle(m.toLocaleDateString('fr-BE', { month: 'long' }), 'lunar calendar ' + y).replace(/<p.*p>/, '').replace('<h2', '<h2 style="margin:0"'));
    if (isNow || (C.S.bjOff || 0) === 0) {
      var f0 = P.cycle(Date.now()), ill = Math.round((1 - cos(360 * f0)) / 2 * 100);
      var nm = f0 < 0.02 || f0 > 0.98 ? 'Nouvelle lune' : Math.abs(f0 - 0.25) < 0.02 ? 'Premier quartier' : Math.abs(f0 - 0.5) < 0.02 ? 'Pleine lune' : Math.abs(f0 - 0.75) < 0.02 ? 'Dernier quartier' : f0 < 0.25 ? 'Premier croissant' : f0 < 0.5 ? 'Lune gibbeuse croissante' : f0 < 0.75 ? 'Lune gibbeuse décroissante' : 'Dernier croissant';
      h += '<div class="bjp-today">' + moon(f0, 64, 'bj-moon--big') + '<div><b>' + nm + '</b><br><span class="dos-muted">' + ill + ' % éclairée · aujourd’hui</span></div></div>';
    }
    /* arc des jours */
    var svg = '';
    for (var n = 1; n <= max; n++) {
      var ms = new Date(y, mo, n, 12).getTime(), f = P.cycle(ms), ang = -80 + (n - 1) * (160 / 30), x = 270 - 200 * cos(ang), yy = 215 + 200 * sin(ang), key = y + '-' + (mo + 1) + '-' + n;
      var today = isNow && n === now.getDate();
      svg += '<g class="bjp-arc ' + (marks[key] ? 'is-mark' : '') + (today ? ' is-today' : '') + '" data-act="kxBjP" data-v="mark|' + key + '" role="button" aria-label="Jour ' + n + '" transform="translate(' + (x - 9).toFixed(1) + ' ' + (yy - 9).toFixed(1) + ')">' + moon(f, 18) + '<text x="-4" y="13" text-anchor="end">' + n + '</text></g>';
    }
    h += '<svg class="bjp-arcsvg" viewBox="0 0 300 430" role="group" aria-label="Lunes du mois">' + svg + '</svg><p class="dos-muted bjp-hint">Touche une lune pour entourer un jour spécial (rituel, rendez-vous…).</p>';
    /* phases du mois */
    var ev = P.phases(new Date(y, mo, 1).getTime(), new Date(y, mo + 1, 1).getTime() - 1);
    h += '<h3 class="bj-h">Phases du mois</h3><ul class="bjp-phases">' + ev.map(function(e) {
      return '<li>' + moon(e.type / 4, 30) + '<div><b>' + NAMES[e.type] + '</b> <span class="dos-muted">' + dayName(e.ms) + ' · ' + hhmm(e.ms) + '</span><br><small>' + MEAN[e.type] + '</small></div></li>';
    }).join('') + '</ul>';
    /* année */
    h += '<h3 class="bj-h">Année ' + y + '</h3><div class="bjp-year">';
    var all = P.phases(new Date(y, 0, 1).getTime(), new Date(y + 1, 0, 1).getTime() - 1);
    for (var i = 0; i < 12; i++) {
      var row = all.filter(function(e) { return new Date(e.ms).getMonth() === i; }), fulls = 0;
      h += '<div class="bjp-yrow"><b>' + new Date(y, i, 1).toLocaleDateString('fr-BE', { month: 'short' }).replace('.', '') + '</b><span class="bjp-evs">' + row.map(function(e) {
        var extra = '';
        if (e.type === 2) { fulls++; extra = '<em>' + (fulls === 1 ? FOLK[i] : 'Lune bleue') + '</em>'; }
        return '<i title="' + NAMES[e.type] + ' · ' + dayName(e.ms) + '">' + moon(e.type / 4, 26) + '<small>' + new Date(e.ms).getDate() + '</small>' + extra + '</i>';
      }).join('') + '</span></div>';
    }
    h += '</div><p class="dos-muted bjp-hint">Légende : 🌑 nouvelle · 🌓 premier quartier · 🌕 pleine · 🌗 dernier quartier. Heures locales, calcul astronomique (pas besoin d’internet).</p>';
    return h;
  }

  /* ====================== 🪞 MOI / FUTUR MOI ====================== */
  function bubble(key, title, d) {
    var items = getArr(d, 'me.' + key), n = items.length, sel = C.S.bjPSel, svg = '', chips = '';
    items.forEach(function(it, i) {
      var a = (i / Math.max(n, 1)) * 360 - 90, x = 50 + 40 * cos(a), y = 50 + 40 * sin(a), x2 = 50 + 22 * cos(a), y2 = 50 + 22 * sin(a);
      svg += '<line x1="50" y1="50" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" marker-end="url(#bjpArrow)"/>';
      var id = key + ':' + i;
      chips += '<button type="button" class="bjp-chip' + (it.c ? ' is-circled' : '') + (sel === id ? ' is-sel' : '') + '" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%" data-act="kxBjP" data-v="psel|' + id + '">' + C.esc(it.t) + '</button>';
    });
    var h = '<div class="bjp-mind bjp-mind--' + key + (n ? '' : ' bjp-mind--empty') + '"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="bjpArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker></defs>' + svg + '</svg><div class="bjp-blob">' + title + '</div>' + chips + '</div>';
    if (sel && sel.indexOf(key + ':') === 0 && items[+sel.split(':')[1]]) {
      var it = items[+sel.split(':')[1]];
      h += '<div class="dos-row dos-wrap bjp-bar"><b>« ' + C.esc(it.t) + ' »</b>' + C.bjB('kxBjP', 'circ|' + sel, it.c ? 'Ne plus entourer' : 'Entourer', 'dos-btn dos-btn--sm') + C.bjB('kxBjP', 'rm|' + sel, 'Retirer', 'dos-btn dos-btn--sm') + '</div>';
    }
    return h + add('me.' + key, key === 'me' ? 'Ce qui me décrit aujourd’hui…' : 'Ce que je veux devenir…', 'me_' + key);
  }
  function pageMe(d) {
    return C.bjTitle('me · future me', 'un peu de manifestation ne fait jamais de mal ✨') + bubble('me', 'me', d) + bubble('fut', 'future me', d);
  }

  /* ====================== 💇 ROUTINE CHEVEUX ====================== */
  function pageHair(d) {
    var h0 = hairOf(d), m = C.bjMonth(), max = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    var head = '', rows = '', j;
    for (j = 1; j <= max; j++) head += '<th>' + j + '</th>';
    h0.rows.forEach(function(r, i) {
      rows += '<tr><th scope="row">' + C.bjB('kxBjP', 'hsel|' + i, C.esc(r.n), 'bj-link') + '</th>';
      for (j = 1; j <= max; j++) { var on = r.done[C.bjKey(m, j)]; rows += '<td>' + C.bjB('kxBjP', 'hday|' + i + '|' + j, '', on ? 'is-on' : '', r.n + ', jour ' + j) + '</td>'; }
      rows += '</tr>';
    });
    var h = nav(C.bjTitle('hair routine', m.toLocaleDateString('fr-BE', { month: 'long', year: 'numeric' })).replace('<h2', '<h2 style="margin:0"').replace(/<p.*p>/, '')) +
      '<div class="bj-scroll"><table class="bj-habits bjp-hair"><thead><tr><th>Suivi</th>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    if (h0.rows[C.S.bjPSel]) h += '<div class="dos-row dos-wrap bjp-bar">' + C.bjB('kxBjP', 'hdel|' + C.S.bjPSel, 'Retirer « ' + C.esc(h0.rows[C.S.bjPSel].n) + ' »', 'dos-btn dos-btn--sm') + '</div>';
    h += add('hair.new', 'Autre suivi (ex. masque, brushing)…', 'hair_new');
    h += '<h3 class="bj-h">Mes objectifs</h3>' + list(getArr(d, 'hair.goals'), 'hair.goals', 'Un objectif cheveux…');
    h += '<h3 class="bj-h">Mes produits</h3>' + list(getArr(d, 'hair.products'), 'hair.products', 'Shampoing, masque, huile…');
    h += '<h3 class="bj-h">Conseils &amp; notes</h3><textarea class="bjp-notes" rows="4" data-bjp="hair.tips" placeholder="Fréquence de lavage, astuces, ce qui marche pour toi…">' + C.esc(h0.tips || '') + '</textarea>';
    return h;
  }

  /* ====================== 🌍 DRAPEAUX ====================== */
  var CODES = ('AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW VA PS XK TW').split(' ');
  P.codes = CODES;
  var dn = null;
  function cname(c) { try { dn = dn || new Intl.DisplayNames(['fr'], { type: 'region' }); return dn.of(c) || c; } catch (e) { return c; } }
  function flag(c) { return String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)); }
  function pageFlags(d) {
    var v = (plus(d).flags = plus(d).flags || {}), n = CODES.filter(function(c) { return v[c]; }).length;
    var list = CODES.map(function(c) { return { c: c, n: cname(c) }; }).sort(function(a, b) { return a.n.localeCompare(b.n, 'fr'); });
    return C.bjTitle('flags of countries', 'tu as exploré…') + '<p class="bjp-count"><b data-bjp-n>' + n + '</b> / ' + CODES.length + ' pays</p><input class="dos-input" type="search" data-bjp-filter placeholder="Chercher un pays…" aria-label="Chercher un pays">' +
      '<div class="bjp-flags">' + list.map(function(x) {
        return '<button type="button" class="bjp-flag' + (v[x.c] ? ' is-on' : '') + '" data-name="' + C.esc(x.n.toLowerCase()) + '" data-act="kxBjP" data-v="flag|' + x.c + '" aria-pressed="' + (v[x.c] ? 'true' : 'false') + '"><i>' + flag(x.c) + '</i><span>' + C.esc(x.n) + '</span></button>';
      }).join('') + '</div>';
  }

  /* ====================== 🍒 SEMAINE DINER ====================== */
  function monday(off) { var n = new Date(); n.setHours(12, 0, 0, 0); n.setDate(n.getDate() - ((n.getDay() + 6) % 7) + 7 * (off || 0)); return n; }
  function wkKey(dt) { return dt.getFullYear() + '-' + (dt.getMonth() + 1) + '-' + dt.getDate(); }
  function pageWeek(d) {
    var off = C.S.bjWk || 0, mo = monday(off), key = wkKey(mo), W = (plus(d).week = plus(d).week || {}), w = (W[key] = W[key] || { d: [[], [], [], [], [], [], []], note: '' });
    var end = new Date(mo); end.setDate(end.getDate() + 6);
    var h = '<div class="dos-row dos-between">' + C.bjB('kxBjP', 'wk|-1', '‹', 'dos-btn dos-btn--sm', 'Semaine précédente') + '<div class="bjp-wkhead"><span>week</span><b>' + mo.getDate() + '–' + end.getDate() + ' ' + end.toLocaleDateString('fr-BE', { month: 'short' }) + '</b></div>' + C.bjB('kxBjP', 'wk|1', '›', 'dos-btn dos-btn--sm', 'Semaine suivante') + '</div><div class="bjp-diner">';
    var todayKey = wkKey(monday(0)) === key ? (new Date().getDay() + 6) % 7 : -1;
    w.d.forEach(function(tasks, i) {
      var dt = new Date(mo), k = 'week.' + key + '.d.' + i; dt.setDate(dt.getDate() + i);
      h += '<section class="bjp-day bjp-day--' + (i % 2 ? 'b' : 'a') + (i === todayKey ? ' is-today' : '') + '"><h4>' + dt.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric' }) + '</h4>' + list(tasks, k, 'Ajouter…', 'wk' + i) + '</section>';
    });
    return h + '</div><h3 class="bj-h">Notes de la semaine</h3><textarea class="bjp-notes" rows="3" data-bjp="week.' + key + '.note" placeholder="Idées, rappels, stickers à commander…">' + C.esc(w.note || '') + '</textarea>';
  }


  /* ====================== 🧩 LABYRINTHE ====================== */
  var MZ = ['#f4c430', '#4fb3d9', '#e9578a', '#7fc15a', '#f08a3c', '#9a6bd1', '#3dbfae', '#d9453a'], MZ_COLS = 12;
  /* Chemin en serpentin : une rangée, puis une case de liaison dans le couloir, etc. Retourne [{r, c}] */
  function mzPath(goal) {
    var out = [], r = 1, dir = 1;
    while (out.length < goal) {
      for (var i = 0; i < MZ_COLS && out.length < goal; i++) out.push({ r: r, c: dir > 0 ? i + 1 : MZ_COLS - i });
      if (out.length < goal) { out.push({ r: r + 1, c: dir > 0 ? MZ_COLS : 1 }); }
      r += 2; dir = -dir;
    }
    return out;
  }
  function pageMaze(d) {
    var M = (plus(d).maze = plus(d).maze || { list: [], sel: 0 }), cur = M.list[M.sel], h = C.bjTitle('run the year', 'un carreau à la fois');
    h += '<div class="bjp-chips">' + M.list.map(function(x, i) { return C.bjB('kxBjP', 'mzsel|' + i, C.esc(x.n) + ' <small>' + x.done + '/' + x.goal + '</small>', 'dos-btn dos-btn--sm' + (i === M.sel ? ' is-active' : '')); }).join('') + '</div>';
    if (cur) {
      var path = mzPath(cur.goal), rows = path[path.length - 1].r, cells = path.map(function(q, i) {
        var on = i < cur.done;
        return '<button type="button" class="bjp-mz' + (on ? ' is-on' : '') + '" style="grid-row:' + q.r + ';grid-column:' + q.c + (on ? ';background:' + MZ[Math.floor(i / MZ_COLS) % MZ.length] : '') + '" data-act="kxBjP" data-v="mz|' + i + '" aria-label="Case ' + (i + 1) + (on ? ' faite' : '') + '"></button>';
      }).join('');
      h += '<p class="bjp-count"><b>' + cur.done + '</b> / ' + cur.goal + ' · ' + Math.round(cur.done / cur.goal * 100) + ' %</p><div class="bjp-maze" style="--rows:' + rows + '">' + cells + '</div>' +
        '<div class="dos-row dos-wrap bjp-bar">' + C.bjB('kxBjP', 'mzadd1|-1', '−1', 'dos-btn dos-btn--sm') + C.bjB('kxBjP', 'mzadd1|1', '+1', 'dos-btn dos-btn--sm') + C.bjB('kxBjP', 'mzadd1|5', '+5', 'dos-btn dos-btn--sm') + C.bjB('kxBjP', 'mzadd1|10', '+10', 'dos-btn dos-btn--sm') + C.bjB('kxBjP', 'mzdel|' + M.sel, 'Supprimer', 'dos-btn dos-btn--sm') + '</div>' +
        '<p class="dos-muted bjp-hint">Touche une case pour avancer jusqu’à elle, touche la dernière case faite pour reculer d’un cran.</p>';
    }
    return h + '<div class="dos-row"><input class="dos-input" id="bjp_mz_n" maxlength="40" placeholder="Nom du défi (ex. courir, pas)" aria-label="Nom du défi"><input class="dos-input bjp-goal" id="bjp_mz_g" type="text" inputmode="numeric" placeholder="Cases" aria-label="Nombre de cases" value="100">' + C.bjB('kxBjP', 'mznew|', 'Créer', 'dos-btn dos-btn--sm') + '</div>';
  }

  /* ====================== API ====================== */
  P.render = function(t, c) {
    C = c; P._c = c; var d = c.bjData();
    return t === 'lune' ? pageLune(d) : t === 'me' ? pageMe(d) : t === 'hair' ? pageHair(d) : t === 'flags' ? pageFlags(d) : t === 'week' ? pageWeek(d) : t === 'maze' ? pageMaze(d) : '';
  };
  /* retourne true (sauver + redessiner), 'quiet' (sauver sans redessiner) ou false */
  P.act = function(v, d, c) {
    C = c; var a = String(v).split('|'), op = a[0], p = plus(d), arr, i, s;
    if (op === 'mark') { p.moon = p.moon || {}; if (p.moon[a[1]]) delete p.moon[a[1]]; else p.moon[a[1]] = 1; return true; }
    if (op === 'flag') {
      p.flags = p.flags || {}; if (p.flags[a[1]]) delete p.flags[a[1]]; else p.flags[a[1]] = 1;
      var b = document.querySelector('.bjp-flag[data-v="flag|' + a[1] + '"]'); if (b) { b.classList.toggle('is-on', !!p.flags[a[1]]); b.setAttribute('aria-pressed', p.flags[a[1]] ? 'true' : 'false'); }
      var n = document.querySelector('[data-bjp-n]'); if (n) n.textContent = CODES.filter(function(x) { return p.flags[x]; }).length;
      return 'quiet';
    }
    if (op === 'mznew') {
      var nm = (document.getElementById('bjp_mz_n') || {}).value, gl = parseInt((document.getElementById('bjp_mz_g') || {}).value, 10);
      if (!nm || !nm.trim()) { c.toast('Donne un nom au défi.'); return false; }
      if (!(gl >= 10 && gl <= 400)) { c.toast('Choisis entre 10 et 400 cases.'); return false; }
      p.maze = p.maze || { list: [], sel: 0 }; p.maze.list.push({ n: nm.trim(), goal: gl, done: 0 }); p.maze.sel = p.maze.list.length - 1; return true;
    }
    if (op === 'mzsel' || op === 'mz' || op === 'mzadd1' || op === 'mzdel') {
      var Mz = (p.maze = p.maze || { list: [], sel: 0 }), cu = Mz.list[Mz.sel];
      if (op === 'mzsel') { Mz.sel = +a[1]; return true; }
      if (op === 'mzdel') { var gone2 = Mz.list.splice(+a[1], 1)[0]; Mz.sel = 0; if (gone2) c.toast('« ' + gone2.n + ' » supprimé.'); return true; }
      if (!cu) return false;
      if (op === 'mz') { var k = +a[1]; cu.done = cu.done === k + 1 ? k : k + 1; } else cu.done = Math.max(0, Math.min(cu.goal, cu.done + +a[1]));
      return true;
    }
    if (op === 'add') {
      var inp = document.getElementById('bjp_' + a[2]), t = inp && inp.value.trim(); if (!t) { c.toast('Écris quelque chose.'); return false; }
      if (a[1] === 'hair.new') { hairOf(d).rows.push({ n: t, done: {} }); return true; }
      arr = getArr(d, a[1]); arr.push(a[1].indexOf('me.') === 0 ? { t: t } : { t: t, done: false }); return true;
    }
    if (op === 'tog') { arr = getArr(d, a[1]); if (arr[+a[2]]) arr[+a[2]].done = !arr[+a[2]].done; return true; }
    if (op === 'del') { arr = getArr(d, a[1]); var gone = arr.splice(+a[2], 1)[0]; if (gone && c.toast) c.toast('« ' + gone.t + ' » retiré.'); return true; }
    if (op === 'psel') { c.S.bjPSel = c.S.bjPSel === a[1] ? '' : a[1]; c.S.bjSel = -1; return 'render'; }
    if (op === 'circ' || op === 'rm') { s = a[1].split(':'); arr = getArr(d, 'me.' + s[0]); if (op === 'circ') { if (arr[+s[1]]) arr[+s[1]].c = !arr[+s[1]].c; } else { arr.splice(+s[1], 1); c.S.bjPSel = ''; } return true; }
    if (op === 'hsel') { c.S.bjPSel = c.S.bjPSel === +a[1] ? -1 : +a[1]; return 'render'; }
    if (op === 'hday') { var r = hairOf(d).rows[+a[1]], k = c.bjKey(c.bjMonth(), +a[2]); if (r) { if (r.done[k]) delete r.done[k]; else r.done[k] = 1; } return true; }
    if (op === 'hdel') { hairOf(d).rows.splice(+a[1], 1); c.S.bjPSel = -1; return true; }
    if (op === 'wk') { c.S.bjWk = (c.S.bjWk || 0) + +a[1]; return 'render'; }
    return false;
  };
  function init() {
    if (P._init || typeof document === 'undefined') return; P._init = true;
    document.addEventListener('change', function(e) {
      var el = e.target, path = el && el.dataset && el.dataset.bjp; if (!path || !P._c) return;
      var d = P._c.bjData(), k = path.split('.'), o = plus(d);
      if (k[0] === 'week' && k[1]) { o.week = o.week || {}; o.week[k[1]] = o.week[k[1]] || { d: [[], [], [], [], [], [], []], note: '' }; }
      for (var i = 0; i < k.length - 1; i++) { o[k[i]] = o[k[i]] || {}; o = o[k[i]]; }
      o[k[k.length - 1]] = el.value; P._c.persist(d);
    });
    document.addEventListener('input', function(e) {
      var el = e.target; if (!el || !el.hasAttribute || !el.hasAttribute('data-bjp-filter')) return;
      var q = el.value.trim().toLowerCase();
      document.querySelectorAll('.bjp-flag').forEach(function(b) { b.hidden = !!q && b.dataset.name.indexOf(q) < 0; });
    });
  }
  init();
  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
