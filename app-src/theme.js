/* Thème, couleurs, conversion des classes (apply*, color*, bliss*, dz)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  /* Convertit des fragments d'ancien HTML (classes seulement) vers les classes dos- ; identité hors aperçu. */
  function dz(h) {
    {}
    return String(h).replace(/class="([^"]*)"/g, function(m, c) {
      var t = c.split(/\s+/).filter(Boolean), card = t.indexOf('card') >= 0, row = t.indexOf('row') >= 0;
      var o = t.map(function(x) { return x === 'card' ? (row ? 'dos-panel dos-panel--row' : 'dos-panel dos-stackpanel') : x === 'row' ? 'dos-row dos-wrap' : (DZ_MAP.hasOwnProperty(x) ? DZ_MAP[x] : x); }).filter(Boolean);
      if (card && !row) o = o.filter(function(x) { return x !== 'dos-col'; });
      return 'class="' + o.join(' ') + '"';
    }).replace(/ style="(?!grid-template-columns|background:)[^"]*"/g, '').replace(/<h3(?: class="[^"]*")?>/g, '<h3 class="dos-h3">').replace(/<input id="pjCover" type="file"/, '<input id="pjCover" class="dos-sr-only" type="file"');
  }
/* @segment 2 */

  /* ============ Application dynamique du Thème, Couleurs, Police & Fond d'écran ============ */
  function hexToRgba(hex, alpha) {
    var c = String(hex || '').replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    if (c.length !== 6) return 'rgba(255,255,255,' + alpha + ')';
    var r = parseInt(c.slice(0, 2), 16);
    var g = parseInt(c.slice(2, 4), 16);
    var b = parseInt(c.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function lumOf(hex) {
    var c = String(hex || '').replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    if (c.length !== 6) return 1;
    var v = [0, 2, 4].map(function(i) { var x = parseInt(c.substr(i, 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function mixHex(a, b, t) {
    function p(h) { var c = String(h).replace('#', ''); if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; return [0, 2, 4].map(function(i) { return parseInt(c.substr(i, 2), 16) || 0; }); }
    var x = p(a), y = p(b);
    return '#' + x.map(function(v, i) { return ('0' + Math.round(v * (1 - t) + y[i] * t).toString(16)).slice(-2); }).join('');
  }
  function applyFont(root, u) {
    if (u.theme === 'dreamos') { root.style.removeProperty('--font-body'); root.style.removeProperty('--font-head'); return; }
    var fObj = FONTS[u.font] || FONTS.jakarta;
    root.style.setProperty('--font-body', fObj.body);
    root.style.setProperty('--font-head', fObj.head);
  }
  function applyA11y() {
    if (!document.body) return;
    var c = document.body.classList, u = S.a11y;
    c.toggle('a11y-s', u.size === 's'); c.toggle('a11y-l', u.size === 'l');
    c.toggle('a11y-calm', u.motion); c.toggle('a11y-contrast', u.contrast); c.toggle('a11y-flat', !u.shadows);
  }
  function applyAppearance() {
    var root = document.documentElement;
    var u = S.ui;
    /* Aperçu Bliss : les tokens du thème règnent ; les anciens réglages restent enregistrés mais ne s'appliquent pas. */
    applyA11y();
    { root.setAttribute('data-theme', S.themeId || 'bliss'); ['--dm', '--dm-ink', '--dd', '--dp', '--dpop', '--ink', '--muted', '--ink-in', '--accent', '--accent-soft', '--bg', '--surface', '--surface-alpha', '--bg-overlay', '--font-body', '--font-head'].forEach(function(p) { root.style.removeProperty(p); }); return; }
    /* dreamOS 3.4 : délégation facultative au Theme Manager. S'il applique l'apparence (retour true), le code historique
       ci-dessous ne s'exécute pas : une seule autorité d'écriture. Absent, désactivé ou en erreur : comportement d'origine. */
    var themeHost = window.DreamOSThemeHost;
    if (themeHost && typeof themeHost.delegate === 'function' && themeHost.delegate(u, { wallpaper: applyWallpaper })) return;
    var isDark = u.theme === 'dark' || (u.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

    var dreamOn = u.theme === 'dreamos';
    if (dreamOn) root.setAttribute('data-theme', 'dreamos');
    else if (isDark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');

    /* dreamOS : palette personnalisable (mise à jour instantanée via variables CSS) */
    var DV = ['--dm', '--dm-ink', '--dd', '--dp', '--dpop', '--ink', '--muted', '--ink-in'];
    if (dreamOn) {
      var dz = Object.assign({}, DREAM_PALETTES[0][1], u.dream || {});
      /* Reconnaître les anciennes palettes enregistrées et les convertir vers leur nouvelle identité. */
      var oldDreamPresets = [
        [{ main: '#527b70', desk: '#c0d6c9', paper: '#f5f2e8', pop: '#d9a7b2' }, DREAM_PALETTES[2][1]],
        [{ main: '#9f5578', desk: '#e8b9ca', paper: '#fbf2ed', pop: '#8da9c3' }, DREAM_PALETTES[1][1]],
        [{ main: '#665d86', desk: '#c9c3dc', paper: '#f7f3f5', pop: '#d7aebc' }, DREAM_PALETTES[3][1]],
        [{ main: '#a96d57', desk: '#e8c6ae', paper: '#fbf3e9', pop: '#879eae' }, DREAM_PALETTES[4][1]]
      ];
      oldDreamPresets.forEach(function(pair) {
        var wasOld = Object.keys(pair[0]).every(function(k) { return dz[k] === pair[0][k]; });
        if (wasOld) dz = Object.assign({}, pair[1]);
      });
      stDreamPalette(dz);
      var dreamPaletteId = 'custom';
      DREAM_PALETTES.forEach(function(pl, i) {
        if (Object.keys(pl[1]).every(function(k) { return dz[k] === pl[1][k]; })) dreamPaletteId = ['ciel','cyberpop98','retrodream','pixeldream','bliss95','nuit'][i];
      });
      root.setAttribute('data-dream-palette', dreamPaletteId);
      root.style.setProperty('--dm', dz.main);
      root.style.setProperty('--dd', dz.desk);
      root.style.setProperty('--dp', dz.paper);
      root.style.setProperty('--dpop', dz.pop);
      root.style.setProperty('--dm-ink', lumOf(dz.main) > 0.55 ? '#1b1b22' : '#ffffff');
      var darkPaper = lumOf(dz.paper) < 0.4;
      root.style.setProperty('--ink', darkPaper ? '#f3eee8' : '#24242a');
      root.style.setProperty('--muted', darkPaper ? '#c9c2bb' : '#68636a');
      root.style.setProperty('--ink-in', lumOf(mixHex(dz.paper, '#ffffff', 0.35)) < 0.4 ? '#f3eee8' : '#24242a');
      ['--accent', '--accent-soft', '--bg', '--surface', '--surface-alpha', '--bg-overlay'].forEach(function(p) { root.style.removeProperty(p); });
    } else {
      DV.forEach(function(p) { root.style.removeProperty(p); });
    }

    if (!dreamOn) applyFont(root, u);

    if (dreamOn) { applyFont(root, u); return; }
    /* Couleur principale (Accent) */
    var acc = u.accent || (isDark ? '#8FA3FF' : '#2A47C9');
    root.style.setProperty('--accent', acc);
    root.style.setProperty('--accent-soft', hexToRgba(acc, isDark ? 0.22 : 0.12));

    /* Couleur de fond & cartes personnalisées */
    if (u.bgColor) {
      root.style.setProperty('--bg', u.bgColor);
    } else {
      root.style.removeProperty('--bg');
    }

    if (u.surfaceColor) {
      root.style.setProperty('--surface', u.surfaceColor);
      root.style.setProperty('--surface-alpha', hexToRgba(u.surfaceColor, 0.92));
    } else {
      root.style.removeProperty('--surface');
      root.style.removeProperty('--surface-alpha');
    }

    /* Fond d'écran personnalisé */
    var baseBg = u.bgColor || (isDark ? '#11151D' : '#F3F4F7');
    var op = typeof u.overlayOpacity === 'number' ? u.overlayOpacity : 0.72;
    root.style.setProperty('--bg-overlay', hexToRgba(baseBg, op));

    applyWallpaper(u);
  }
  /* Fond d'écran personnalisé (bloc historique déplacé tel quel, appelé aussi par le Theme Manager). */
  function applyWallpaper(u) {
    var root = document.documentElement;
    if (u.wallpaperId) {
      var wpUrl = getBlobUrl(u.wallpaperId);
      if (wpUrl) {
        root.style.setProperty('--bg-image', 'url("' + wpUrl + '")');
        document.body.classList.remove('no-wallpaper');
      } else {
        loadBlob(u.wallpaperId).then(function(b) {
          if (b) {
            var loadedUrl = getBlobUrl(u.wallpaperId);
            root.style.setProperty('--bg-image', 'url("' + loadedUrl + '")');
            document.body.classList.remove('no-wallpaper');
          }
        });
      }
    } else {
      root.style.setProperty('--bg-image', 'none');
      document.body.classList.add('no-wallpaper');
    }
  }
/* @segment 3 */
  function ico(n) {
    if (document.documentElement.getAttribute('data-theme') === 'dreamos' && DREAM_ICON_ALIAS[n]) {
      dreamDecode();
      var asset = DREAM_ICONS[DREAM_ICON_ALIAS[n]];
      if (asset) return '<img class="i dream-pixel-icon" src="' + asset + '" alt="" aria-hidden="true">';
    }
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>';
  }

  /* ============ Persistance ============ */
  function lite(p) {
    var q = JSON.parse(JSON.stringify(p));
    delete q._v;
    return q;
  }
/* @segment 4 */
  function colorNameFromHex(hex) {
    var pjx = projHost(); if (pjx) return pjx.engine.colorNameFromHex(hex);
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '';
    var n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, best = '', bd = 1e9;
    YARN_COLORS.forEach(function(c) {
      var q = parseInt(c[1].slice(1), 16), d = Math.pow(r - ((q >> 16) & 255), 2) + Math.pow(g - ((q >> 8) & 255), 2) + Math.pow(b - (q & 255), 2);
      if (d < bd) { bd = d; best = c[0]; }
    });
    return best;
  }
  function colorBtnHtml(key, c, kind) { return dz(colorBtnHtmlRaw(key, c, kind)); }
  function colorBtnHtmlRaw(key, c, kind) {
    var hex = /^#[0-9a-f]{6}$/i.test(c.hex || '') ? c.hex : '', nm = (kind === 'y' ? c.color : c.name) || (hex ? colorNameFromHex(hex) : '');
    return '<button type="button" class="ccbtn" data-act="colorOpen" data-key="' + esc(key) + '" data-cbtn="' + esc(key) + '" aria-label="Choisir la couleur du fil">' +
      '<i class="cdot' + (hex ? '' : ' none') + '"' + (hex ? ' style="background:' + hex + '"' : '') + '></i><span data-cname>' + esc(nm || 'Choisir la couleur') + '</span></button>';
  }
  function colorPalHtml(key, hex) { return dz(colorPalHtmlRaw(key, hex)); }
  function colorPalHtmlRaw(key, hex) {
    var cur = String(hex || '').toLowerCase();
    return '<div class="cgrid">' + YARN_COLORS.map(function(c) {
      return '<button type="button" class="cswatch' + (cur === c[1] ? ' on' : '') + '" style="background:' + c[1] + '" data-act="colorSet" data-key="' + esc(key) + '" data-hex="' + c[1] + '" data-name="' + esc(c[0]) + '" title="' + esc(c[0]) + '" aria-label="' + esc(c[0]) + '"></button>';
    }).join('') + '<label class="cswatch cmore" title="Autre couleur">+<input type="color" data-colorpick="' + esc(key) + '" value="' + (/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#d99eae') + '" aria-label="Autre couleur"></label></div>';
  }
  function colorTarget(pr, key) {
    var pjx = projHost(); if (pjx) return pjx.engine.colorTarget(pr, key);
    var k = String(key).split(':');
    if (k[0] === 'y') return pjYarns(pr).find(function(x) { return x.id === k[1]; });
    return (pr.plannedColors || []).find(function(x) { return x.id === k[1]; });
  }
  function colorSet(key, hex, name) {
    var pr = curPj(), c = pr && colorTarget(pr, key);
    if (!c) return;
    c.hex = hex;
    if (String(key).charAt(0) === 'y') c.color = name; else c.name = name;
    document.querySelectorAll('[data-cbtn="' + key + '"]').forEach(function(btn) {
      var d = btn.querySelector('.cdot, .dos-cdot'), s = btn.querySelector('[data-cname]');
      if (d) { d.style.background = hex; d.classList.remove('none'); d.classList.remove('dos-none'); }
      if (s) s.textContent = name;
    });
    saveSoonPj();
  }
  function colorPalClose() { document.querySelectorAll('.cpal, .dos-cpal').forEach(function(el) { el.hidden = true; el.innerHTML = ''; }); }
/* @segment 5 */

  function applyAI(p, res, keys, over) {
    var ph = patHost(); if (ph) return ph.engine.applyAI(p, res, keys, over);
    var n = 0;
    res = res || {};
    var fl = res.fields || (keys ? res : {});
    p.ev = p.ev || {};
    ALLF.forEach(function(f) {
      if (f.k.indexOf('r_') === 0) return;
      if (keys && keys.indexOf(f.k) < 0) return;
      var raw = fl[f.k], q = '';
      if (raw && typeof raw === 'object' && !Array.isArray(raw) && 'v' in raw) { q = raw.q || ''; raw = raw.v; }
      var v = coerce(f, raw);
      if (v === undefined) return;
      if (filled(p.f[f.k]) && !(over && p.ai[f.k])) return;
      p.f[f.k] = v;
      p.ai[f.k] = 1;
      if (q) p.ev[f.k] = String(q).slice(0, 160);
      n++;
    });
    if (p.f.sizes) p.f.sizes.sort(function(a, b) { return SIZES.indexOf(a) - SIZES.indexOf(b); });
    if (!keys && res.size_map && typeof res.size_map === 'object' && (!filled(p.f.size_map) || (over && p.ai.size_map))) {
      var sm = Object.keys(res.size_map).filter(function(s) { return SIZES.indexOf(s) >= 0; }).map(function(s) { return s + ' = ' + res.size_map[s]; }).join(', ');
      if (sm) { p.f.size_map = sm; p.ai.size_map = 1; n++; }
    }
    return n;
  }
/* @segment 6 */

  function applyGrids(p, res, over) {
    var ph = patHost(); if (ph) return ph.engine.applyGrids(p, res, over);
    p.gai = p.gai || {};
    var used = {}, n = 0;
    res = res || {};
    n += putGrid(p, p.g, 'measures', MEASURES, res.measures, '', over, used);
    n += putGrid(p, p.g, 'counts', COUNTS, res.counts, '', over, used);
    if (!(p.f.sizes || []).length) {
      var us = Object.keys(used).sort(function(a, b) { return SIZES.indexOf(a) - SIZES.indexOf(b); });
      if (us.length) { p.f.sizes = us; p.ai.sizes = 1; }
    }
    return n;
  }
/* @segment 7 */

  function applyOptGrids(p, list, over) {
    var ph = patHost(); if (ph) return ph.engine.applyOptGrids(p, list, over);
    var n = 0;
    if (!Array.isArray(list)) return 0;
    p.gai = p.gai || {};
    list.forEach(function(it) {
      var o = it && findOpt(p, it.group, it.name);
      if (!o) return;
      var def = GROUPDEF[o.group] || GROUPDEF.Autre;
      o.measures = o.measures || {};
      o.counts = o.counts || {};
      n += putGrid(p, o, 'measures', MEASURES.filter(function(r) { return def.m.indexOf(r[0]) >= 0; }), it.measures, o.id + '.', over, null);
      n += putGrid(p, o, 'counts', COUNTS.filter(function(r) { return def.c.indexOf(r[0]) >= 0; }), it.counts, o.id + '.', over, null);
    });
    return n;
  }
/* @segment 8 */
  function dzp(h) { {} return dz(h).replace(/<h1(?: class="dos-grow")?>/g, function(m) { return m === '<h1>' ? '<h1 class="dos-h1">' : '<h1 class="dos-h1 dos-grow">'; }); }
/* @segment 9 */

  /* Aperçu Bliss : fenêtre des maquettes PC (barre de titre colorée). Sur téléphone la barre est masquée. */
  function blissWindow(h) {
    var t = S.tab, title = '', kind = '';
    if (t === 'det') { var cp = cur(); title = 'Fiche patron' + (cp ? ' · ' + cp.title : ''); }
    else if (t === 'add') title = 'Téléchargements · Ajouter un patron';
    else if (t === 'doc') { title = 'Journal'; kind = 'wip'; }
    else if (t === 'home') { title = 'Accueil · knittingOS'; kind = 'done'; }
    else if (t === 'write') title = 'Écrire un patron';
    else if (t === 'wish') { title = 'Ma wishlist'; kind = 'done'; }
    else if (t === 'fav') { title = 'Mes patrons favoris · ' + S.patterns.filter(function(p) { return p.fav; }).length; kind = 'done'; }
    else if (t === 'pjd') { var pj = S.projects.find(function(x) { return x.id === S.curProj; }); if (!pj) return h; var st = pjStageOf(pj); title = (st === 'wip' ? 'Projet WIP' : st === 'termine' ? 'Projet terminé' : 'Projet en attente') + ' · ' + (pj.name || 'Sans nom'); kind = st === 'wip' ? 'wip' : st === 'termine' ? 'done' : 'wait'; }
    else if (t === 'calc') { var ct = S.toolSub && TOOLS.find(function(x) { return x[0] === S.toolSub; }); title = ct ? 'Outils · ' + ct[1] : 'Ma boîte à outils'; }
    else if (t === 'set') title = 'Réglages';
    else return h;
    return '<section class="dos-window' + (kind ? ' dos-window--' + kind : '') + (t === 'fav' ? ' dos-window--narrow' : '') + '" aria-label="' + esc(title) + '"><div class="dos-window__title" aria-hidden="true">' + esc(title) + '</div><div class="dos-window__body">' + h + '</div></section>';
  }
  function blissIco(n) { var t = S.themeId; var f = t && t !== 'bliss' ? 'icones/themes/sprite-' + t + '.svg' : 'icones/icones-sprite.svg'; return '<svg class="dos-icon" aria-hidden="true" focusable="false"><use href="' + f + '#ic-' + n + '"/></svg>'; }
  
  function blissOn(t) { return (t === 'lib' && (S.tab === 'lib' || S.tab === 'det' || S.tab === 'add' || S.tab === 'fav' || S.tab === 'write')) || (t === 'pj' && (S.tab === 'pj' || S.tab === 'pjd')) || S.tab === t; }
  function blissTopbar() {
    function ib(act, v, label, ic, on) { return '<button type="button" class="dos-btn dos-btn--icon" data-act="' + act + '" data-v="' + v + '" aria-label="' + label + '"' + (on ? ' aria-current="page"' : '') + '>' + blissIco(ic) + '</button>'; }
    function tb(v, label, ic) { return '<button type="button" class="dos-btn dos-topbar__wide" data-act="tab" data-v="' + v + '" aria-label="' + label + '"' + (blissOn(v) ? ' aria-current="page"' : '') + '>' + blissIco(ic) + '<span class="dos-topbar__lbl">' + label + '</span></button>'; }
    var bar = '<div class="dos-topbar"><button type="button" class="dos-logo dos-topbar__home" data-act="tab" data-v="home" aria-label="Accueil knittingOS">knittingOS</button>' +
      '<input type="search" class="dos-input dos-topbar__search dos-topbar__wide" id="tbq" placeholder="Rechercher…" aria-label="Rechercher un patron, un projet ou une épingle" autocomplete="off" value="' + esc(S.tab === 'find' ? (S.fq || '') : '') + '">' +
      ib('tab', 'find', 'Rechercher', 'top-search', S.tab === 'find').replace('class="dos-btn dos-btn--icon"', 'class="dos-btn dos-btn--icon dos-topbar__narrow"') + ib('tab', 'fav', 'Favoris', 'top-fav', S.tab === 'fav') +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="tab" data-v="wish" aria-label="Wishlist"' + (S.tab === 'wish' ? ' aria-current="page"' : '') + '>' + blissIco('top-wish') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--primary dos-btn--icon dos-topbar__narrow" data-act="kxAdd" aria-label="Ajouter un patron">' + blissIco('top-add') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--primary dos-topbar__wide" data-act="kxAdd" aria-label="Ajouter un patron">' + blissIco('top-add') + '<span class="dos-topbar__long">Ajouter un patron</span><span class="dos-topbar__short">+ Patron</span></button>' +
      tb('calc', 'Outils', 'top-tools') + tb('set', 'Paramètres', 'top-settings') +
      '<span class="dos-syncbadge dos-topbar__wide" data-state="local">Données locales</span></div>';
    var tabs = '<nav class="dos-topbar__tabs" aria-label="Rubriques"><div class="dos-tabs">' + [['home', 'Accueil'], ['lib', 'Bibliothèque'], ['pj', 'Projets'], ['idea', 'Idées'], ['doc', 'Journal']].map(function(t) {
      return '<button type="button" data-act="tab" data-v="' + t[0] + '"' + (blissOn(t[0]) ? ' aria-current="page"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div></nav>';
    return bar + tabs;
  }
  function atelierSw() {
    return '<div class="dos-seg dos-seg--one dos-atelier" role="group" aria-label="Bibliothèque ou projets">' + [['lib', 'Bibliothèque'], ['pj', 'Projets']].map(function(x) { return '<button type="button" data-act="tab" data-v="' + x[0] + '" aria-pressed="' + (S.tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function blissBottomNav() {
    if (S.tab === 'pj' || S.tab === 'pjd') S.atl = 'pj'; else if (blissOn('lib')) S.atl = 'lib';
    var T = [['home', 'Accueil', 'home', 'Accueil'], [S.atl || 'lib', 'Atelier', 'nav-lib', 'Bibliothèque et projets'], ['idea', 'Idées', 'nav-ideas', 'Idées'], ['doc', 'Journal', 'nav-journal', 'Journal'], ['calc', 'Outils', 'nav-tools', 'Outils'], ['set', 'Réglages', 'nav-settings', 'Réglages']];
    return '<nav class="dos-bottomnav" aria-label="Navigation principale">' + T.map(function(t) {
      return '<button type="button" data-act="tab" data-v="' + t[0] + '" aria-label="' + t[3] + '"' + (blissOn(t[0]) ? ' aria-current="page"' : '') + '>' + blissIco(t[2]) + t[1] + '</button>'; }).join('') + '</nav>';
  }
  /* Jalon 5.5a : lecteur PDF en aperçu Bliss. Même éléments (mêmes id, data-act, data-r) ; seules les classes changent. */
  function blissViewerInit() {
    var v = document.getElementById('viewer'); if (!v || v.getAttribute('data-bliss')) return;
    v.setAttribute('data-bliss', '1');
    var hd = v.querySelector('.vhead');
    if (hd) hd.outerHTML = '<div class="dos-vhead"><button type="button" class="dos-btn dos-btn--icon" data-act="vclose" aria-label="Fermer le lecteur">' + blissIco('close') + '</button><span class="dos-vtitle" id="vtitle"></span><span class="dos-muted" id="vpage"></span>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vdownload" aria-label="Télécharger le PDF" title="Télécharger le PDF">↓</button>' +
      '<button type="button" class="dos-btn" data-act="pdfToolsOpen">Mes outils</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" id="vmark" data-act="vmark" aria-label="Poser un repère de rang" title="Repère du rang">' + blissIco('pin') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" id="vhl" data-act="vhl" aria-label="Surligner une ligne" title="Surligner">' + blissIco('pencil') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" id="vsm" data-act="vsm" aria-label="Ajouter un marqueur de rang (stitch marker)" title="Marqueur de rang">' + blissIco('ring') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vzoomout" aria-label="Réduire">' + blissIco('minus') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vzoomin" aria-label="Agrandir">' + blissIco('plus') + '</button></div>';
    var rc = document.getElementById('vrc');
    if (rc) {
      rc.classList.add('dos-vrc');
      rc.innerHTML = '<div class="dos-vrc__menu" id="vrcMenu" hidden><span class="dos-vrc__pj dos-muted" id="vrcPj"></span>' +
        '<button type="button" class="dos-vrc__item" data-r="10">+10 rangs</button><button type="button" class="dos-vrc__item" data-r="-10">−10 rangs</button><button type="button" class="dos-vrc__item" data-r="x" id="vrcXb">+5 rangs</button>' +
        '<button type="button" class="dos-vrc__item" data-r="step">Choisir x…</button><button type="button" class="dos-vrc__item" data-r="goal">Objectif de rangs…</button><button type="button" class="dos-vrc__item" data-r="note">Note au journal…</button>' +
        '<button type="button" class="dos-vrc__item" data-r="goalDrop" id="vrcGoalDrop" hidden>Abandonner l’objectif</button><button type="button" class="dos-vrc__item" data-r="total">Rangs au total…</button>' +
        '<button type="button" class="dos-vrc__item" data-r="reset" id="vrcReset">Remettre à 0</button><button type="button" class="dos-vrc__item" data-r="min">Réduire le compteur</button></div>' +
        '<div class="dos-vrc__st" id="vrcSt" hidden></div>' +
        '<div class="dos-rangcounter"><button type="button" data-r="-1" aria-label="Moins un rang">−</button><button type="button" class="dos-rangcounter__value" id="vrcN" aria-label="Rang actuel. Toucher pour les options, glisser pour déplacer."><small>rang</small><b id="vrcV">0</b></button><button type="button" data-r="1" aria-label="Plus un rang">+1</button></div>' +
        '<div class="dos-vrc__sub" id="vrcSub" hidden></div>';
    }
  }
