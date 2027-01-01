/* Patch 375 : « Ma page », page publique libre façon Skyblog (éditeur du Journal + page.html). */
(function () {
  var KEY = 'knitos.page';
  var ONLINE = true; /* true = publication par Supabase (supabase-pages.sql) */
  var COL = [['fond', 'Fond'], ['boite', 'Blocs'], ['texte', 'Texte'], ['accent', 'Titres'], ['bord', 'Bordures']];
  var SEL = { police: ['Police', { ronde: '"Arial Rounded MT Bold",system-ui', machine: 'ui-monospace,Menlo,monospace', livre: 'Georgia,serif', manuscrite: '"Bradley Hand","Segoe Print",cursive', bulle: '"Comic Sans MS","Chalkboard SE",cursive', simple: 'system-ui' }], motif: ['Motif du fond', { emojis: 1, uni: 1, damier: 1, pois: 1, rayures: 1, carreaux: 1, image: 1 }], cadre: ['Forme des blocs', { fenetre: 1, simple: 1, arrondi: 1, pointille: 1 }], colonnes: ['Colonnes', { 1: 1, 2: 1, 3: 1 }], effet: ['Grand titre', { ombre: 1, neon: 1, simple: 1 }] };
  var PETS = ['🐙', '🐢', '🐱', '🐰', '🦊', '🐸', '🦄', '🐧'];
  var PRE = { fraise: ['#ffd9e6', '#fffafc', '#5a1c36', '#e83e7c', '#e83e7c', 'ronde', 'emojis', 'arrondi'], ocean: ['#bfe8ff', '#f6fcff', '#123e5c', '#0d7fc2', '#0d7fc2', 'ronde', 'emojis', 'arrondi'], foret: ['#cfe8c4', '#fbfff6', '#25401f', '#4e8a35', '#4e8a35', 'livre', 'emojis', 'arrondi'], galaxie: ['#1b1446', '#2b2266', '#f1eeff', '#ffd45e', '#8f7bea', 'ronde', 'emojis', 'arrondi'], skyblog: ['#000000', '#1c1c1c', '#f2f2f2', '#ff3fa4', '#6a6a6a', 'simple', 'uni', 'simple'], y2k: ['#fff0fa', '#ffffff', '#33202d', '#ff5fb2', '#7a1650', 'machine', 'damier', 'fenetre'], doux: ['#f3efe6', '#fffdf8', '#43382f', '#7c9a6d', '#b9a98f', 'livre', 'carreaux', 'arrondi'], nuit: ['#14163a', '#222657', '#e8e9ff', '#8ff0e0', '#6c70c9', 'ronde', 'pois', 'pointille'] };
  var TOP = [['pseudo', 'Nom de la page'], ['titre', 'Grand titre'], ['intro', 'Sous-titre'], ['stickers', 'Stickers (les emojis que tu veux)']];
  var DEF = { posts: null, pub: false, fait: false, avatar: '🐙', nomc: '', humeur: 'a envie de tricoter', av: '', pseudo: '', titre: 'Mon blog tricot', intro: 'Bienvenue chez moi', stickers: '🧶 ⭐ 💖', fond: '#000000', boite: '#1c1c1c', texte: '#f2f2f2', accent: '#ff3fa4', bord: '#6a6a6a', police: 'simple', motif: 'uni', cadre: 'simple', colonnes: '1', effet: 'ombre', bg: '', blocs: null, slug: '', secret: '' };
  var CSS = '.sk{padding:12px;border-radius:12px;overflow:hidden;font-size:14px;line-height:1.5}.sk *{box-sizing:border-box}.sk header{text-align:center;padding:10px;margin-bottom:12px;background:var(--x);border:3px solid var(--b);border-radius:18px}.skp>div{display:flex;gap:14px;align-items:center}.skpet{font-size:64px;line-height:1.1;text-align:center;flex:none;width:96px}.skpet img{border-radius:50%;aspect-ratio:1;object-fit:cover;margin:0}.sk h1{font:inherit;font-size:34px;font-weight:900;line-height:1.1;color:var(--a);margin:6px 0;overflow-wrap:anywhere}.sk--ombre h1{text-shadow:3px 3px 0 var(--b)}.sk--neon h1{text-shadow:0 0 6px var(--a),0 0 18px var(--a)}' +
    '.skg{display:grid;gap:12px;align-items:start;grid-template-columns:repeat(auto-fit,minmax(max(150px,calc((100% - (var(--n) - 1)*12px)/var(--n))),1fr))}.sk section{background:var(--x);border:2px solid var(--b);min-width:0}.sk section>b{display:block;padding:4px 10px;color:var(--a);border-bottom:2px solid var(--b)}.sk section>div{padding:10px;white-space:pre-line;overflow-wrap:anywhere}.sk img{display:block;width:100%;margin-bottom:8px}.sk a{color:var(--a)}.sk .skw{grid-column:1/-1}.skm{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;font-size:10px;text-align:center}.skm i{border:1px solid var(--b);border-radius:50%;aspect-ratio:1;display:grid;place-items:center;font-style:normal}.skbar{height:8px;border:1px solid var(--b)}.skbar i{display:block;height:100%;background:var(--a)}.skc{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:11px;text-align:center}' +
    '.sk--fenetre section>b:after{content:"_ □ ×";float:right}.sk--arrondi section{border-radius:18px;overflow:hidden}.sk--pointille section,.sk--pointille section>b{border-style:dashed}.pgts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pgt{display:grid;gap:4px;justify-items:center;align-content:center;min-height:78px;padding:8px 4px;border:2px solid currentColor;border-radius:14px;background:transparent;color:inherit;font:inherit;font-size:12px}.pgt i{font-size:28px;font-style:normal}.pgt.on{background:#ffd3ec;color:#4a1032;box-shadow:3px 3px 0 #ff5fb2}.pgsteps{margin-bottom:10px}.pgb{border:2px solid currentColor;border-radius:12px;padding:10px}.pgb summary{font-weight:700;min-height:28px}.pgb>div{display:grid;gap:8px;margin-top:8px}.pged{display:grid;gap:10px;margin-top:14px}.pged label{display:grid;gap:4px}.pged fieldset{display:grid;gap:8px;min-width:0}.pgrow{display:flex;flex-wrap:wrap;gap:8px}';
  function css() { if (document.getElementById('y2css')) return; var s = document.createElement('style'); s.id = 'y2css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  /* Reprend les pages faites avec le patch 374 (champs fixes -> blocs). */
  function fix(o) {
    var d = Object.assign({}, DEF, o);
    if (!Array.isArray(d.posts)) d.posts = [];
    if (!Array.isArray(d.blocs)) {
      d.blocs = [];
      var add = function (t, x, img) { if (x || img) d.blocs.push({ t: t, x: x || '', img: img || '' }); };
      add('Bienvenue', d.bienvenue || (o.pseudo === undefined ? 'Raconte ce que tu veux ici ♡' : ''), d.photo);
      [1, 2, 3].forEach(function (n) { add('Ma création', d['l' + n], d['c' + n]); });
      add('En-cours', d.encours); add('Coin blog', d.blog); add('Pense-bête', d.pensebete); add('En écoute', o.musique); add('Liens', d.liens);
      ['bienvenue', 'photo', 'c1', 'c2', 'c3', 'l1', 'l2', 'l3', 'encours', 'blog', 'pensebete', 'musique', 'liens', 'message', 'theme'].forEach(function (k) { delete d[k]; });
    }
    return d;
  }
  function get() { var d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} return fix(d); }
  function put(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { say('Stockage plein : non enregistré.'); return false; } if (API.onSave) API.onSave(); return true; }
  function say(t) { var n = document.getElementById('pgmsg'); if (n) n.textContent = t; else alert(t); }
  function ok(v) { return /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v || ''); }
  function text(v) { return esc(v).replace(/https?:\/\/[^\s<]+/g, function (u) { return '<a target="_blank" rel="noopener nofollow" href="' + u + '">' + u + '</a>'; }); }
  var SRC = { wip: 'Sur mes aiguilles', fini: 'Mes trophées', mood: 'Mon mood du mois', level: 'Level 10 Life', habit: 'Mes habitudes', books: 'Ma bibliothèque', movies: 'Mes films', series: 'Mes séries', blog: 'Mon blog' };
  var HUE = ['#e8679a', '#a88bd0', '#6c7fd8', '#4fa8a0', '#e0705a', '#f0a04b', '#e7c94f', '#c77dca', '#6dbd7a', '#62b6d9'];
  /* Copie ce qu'affiche un bloc du bujo : seuls les blocs ajoutés sont lus. */
  function collect(k) {
    var b = {}; try { b = JSON.parse(localStorage.getItem('knitos.bujo')) || {}; } catch (e) {}
    var n = new Date(), pre = n.getFullYear() + '-' + (n.getMonth() + 1) + '-', days = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(), all = Array.from({ length: days }, function (_, i) { return i + 1; });
    var pj = API.projects ? API.projects() : [], of = function (st) { return pj.filter(function (p) { return p.stage === st; }); };
    if (k === 'wip' || k === 'fini') return of(k === 'wip' ? 'wip' : 'termine').slice(-9).map(function (p) { return p.name || 'Projet'; });
    if (k === 'stats') return [of('wip').length, of('termine').length, of('attente').length];
    if (k === 'mood') return all.map(function (j) { var m = (b.mood || {})[pre + j]; return m === undefined ? -1 : +m; });
    if (k === 'level') return (b.areas || []).map(function (a) { return [a.n, +a.v || 0, 10]; });
    if (k === 'habit') return (b.habits || []).map(function (h) { return [h.n, all.filter(function (j) { return (h.done || {})[pre + j]; }).length, days]; });
    if (k === 'blog') return (API.blog ? API.blog() : []).slice().sort(function (x, y) { return (y.created || 0) - (x.created || 0); }).slice(0, 3).map(function (p) { return [p.title || 'Sans titre', String(p.content || '').slice(0, 600)]; });
    return (b[k] || []).slice(-6).map(function (x) { return { t: x.t, r: +x.r || 0, img: x.img || '' }; });
  }
  function snap(d) { return Object.assign({}, d, { stats: collect('stats'), blocs: d.blocs.map(function (x) { return x.k ? Object.assign({}, x, { data: collect(x.k) }) : x; }) }); }
  function widget(k, a) {
    if (!Array.isArray(a) || !a.length) return '<i>Rien à afficher pour l’instant.</i>';
    if (k === 'wip' || k === 'fini') return '<div class="skc">' + a.map(function (n) { return '<div><span style="font-size:32px">' + (k === 'wip' ? '🧶' : '🏆') + '</span><br>' + esc(n) + '</div>'; }).join('') + '</div>';
    if (k === 'mood') return '<div class="skm">' + a.map(function (m, i) { return '<i style="background:' + (HUE[m] || 'transparent') + '">' + (i + 1) + '</i>'; }).join('') + '</div>';
    if (k === 'level' || k === 'habit') return a.map(function (r) { return '<div>' + esc(r[0]) + ' <small>' + (+r[1]) + '/' + (+r[2]) + '</small><div class="skbar"><i style="width:' + Math.min(100, 100 * r[1] / r[2] || 0) + '%"></i></div></div>'; }).join('');
    if (k === 'blog') return a.map(function (p) { return '<b>' + esc(p[0]) + '</b><div>' + text(p[1]) + '</div>'; }).join('<hr>');
    return '<div class="skc">' + a.map(function (x) { return '<div>' + (ok(x.img) ? '<img alt="" src="' + x.img + '">' : '') + esc(x.t) + '<br>' + '★'.repeat(Math.max(0, Math.min(5, x.r | 0))) + '</div>'; }).join('') + '</div>';
  }
  function page(d) {
    css();
    var c = {}; COL.forEach(function (k) { c[k[0]] = /^#[0-9a-f]{6}$/i.test(d[k[0]]) ? d[k[0]] : DEF[k[0]]; });
    var v = {}; Object.keys(SEL).forEach(function (k) { v[k] = Object.prototype.hasOwnProperty.call(SEL[k][1], d[k]) ? d[k] : DEF[k]; });
    var b = c.bord + '55', m = { damier: 'background-image:repeating-conic-gradient(' + b + ' 0 25%,transparent 0 50%);background-size:28px 28px', pois: 'background-image:radial-gradient(' + c.bord + ' 20%,transparent 22%);background-size:22px 22px', rayures: 'background-image:repeating-linear-gradient(45deg,' + b + ' 0 10px,transparent 10px 20px)', carreaux: 'background-image:linear-gradient(' + b + ' 2px,transparent 2px),linear-gradient(90deg,' + b + ' 2px,transparent 2px);background-size:24px 24px', image: ok(d.bg) ? 'background-image:url(' + d.bg + ');background-size:cover' : '' }[v.motif] || '';
    if (v.motif === 'emojis') m = 'background-image:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" font-size="22" opacity=".45"><text x="8" y="30">' + esc(Array.from(String(d.stickers).split(' ')[0] || '⭐').slice(0, 2).join('')) + '</text><text x="52" y="75">' + esc(d.avatar) + '</text></svg>').replace(/'/g, '%27') + '")';
    var st = Array.isArray(d.stats) ? d.stats : [0, 0, 0];
    var card = '<section class="skw skp"><b>' + esc(d.pseudo || 'Mon profil') + '</b><div><div class="skpet">' + (ok(d.av) ? '<img alt="" src="' + d.av + '">' : esc(d.avatar)) + '</div><div><strong>' + esc(d.nomc || 'Mon compagnon') + '</strong><br>' + esc(d.humeur) + '<br>🧶 ' + (+st[0]) + ' en cours<br>🏆 ' + (+st[1]) + ' terminés<br>⏳ ' + (+st[2]) + ' en attente</div></div></section>';
    return '<div class="sk sk--' + v.cadre + ' sk--' + v.effet + '" style="' + esc('--a:' + c.accent + ';--b:' + c.bord + ';--x:' + c.boite + ';--n:' + v.colonnes + ';color:' + c.texte + ';background-color:' + c.fond + ';font-family:' + SEL.police[1][v.police] + ';' + m) + '"><header><div style="font-size:24px">' + esc(d.stickers) + '</div><h1>' + esc(d.titre) + '</h1><div>' + esc(d.intro) + '</div></header><div class="skg">' + card + (d.posts || []).map(function (p) { return '<section class="skw"><b>' + esc(p.t || 'Post') + '</b><div>' + (ok(p.img) ? '<img alt="" src="' + p.img + '">' : '') + text(p.x) + '<br><small>' + esc(p.date) + '</small></div></section>'; }).join('') +
      d.blocs.map(function (x) { return '<section' + (x.w ? ' class="skw"' : '') + '><b>' + esc(x.t) + '</b><div>' + (ok(x.img) ? '<img alt="" src="' + x.img + '">' : '') + text(x.x) + (x.k ? widget(x.k, x.data) : '') + '</div></section>'; }).join('') + '</div></div>';
  }
  /* L'adresse et la clé publique sont lues dans commu-config.js, quel que soit le nom des variables. */
  function cfg() {
    return fetch('commu-config.js', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (s) {
      var u = s.match(/https:\/\/[a-z0-9-]+\.supabase\.co/i), k = s.match(/sb_publishable_[\w-]+|eyJ[\w-]+\.[\w-]+\.[\w-]+/);
      if (!u || !k) throw new Error('Supabase n’est pas configuré dans commu-config.js.');
      return { u: u[0], k: k[0] };
    });
  }
  function rpc(fn, body) {
    return cfg().then(function (c) {
      var h = { apikey: c.k, 'Content-Type': 'application/json' }; if (c.k.indexOf('eyJ') === 0) h.Authorization = 'Bearer ' + c.k;
      return fetch(c.u + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(body) });
    }).then(function (r) { return r.text().then(function (x) { var j = x ? JSON.parse(x) : null; if (!r.ok) throw new Error(r.status === 404 ? 'Lance d’abord supabase-pages.sql dans Supabase.' : (j && j.message) || 'Erreur ' + r.status); return j; }); });
  }
  function link(s) { return new URL('page.html?u=' + encodeURIComponent(s), location.href).href; }
  function btn(a, i, t) { return '<button type="button" class="dos-btn dos-btn--sm" data-pgdo="' + a + '" data-i="' + i + '">' + t + '</button>'; }
  function field(k, label, v) { return '<label>' + label + '<input class="dos-input" maxlength="80" data-pg="' + k + '" value="' + esc(v) + '"></label>'; }
  var STEP = 'home', OPEN = -1, DRAFT = null;
  var ICO = { wip: '🧶', fini: '🏆', mood: '🌈', level: '🫙', habit: '✅', books: '📚', movies: '🎬', series: '📺', blog: '📝' };
  function tile(a, i, ico, label, on) { return '<button type="button" class="pgt' + (on ? ' on' : '') + '" data-pgdo="' + a + '" data-i="' + i + '"' + (on ? ' aria-pressed="true"' : '') + '><i aria-hidden="true">' + ico + '</i>' + label + '</button>'; }
  function options(d) {
    var h;
    if (STEP === 'pet') {
      h = '<div class="pgts">' + PETS.map(function (p) { return tile('pet', p, p, '', d.avatar === p); }).join('') + '</div>' + field('nomc', 'Son nom', d.nomc) + field('humeur', 'Son humeur', d.humeur) + pick('av', '📷 Ma propre image de profil');
    } else if (STEP === 'head') {
      h = field('pseudo', 'Mon pseudo', d.pseudo) + TOP.slice(1).map(function (f) { return field(f[0], f[1], d[f[0]]); }).join('');
    } else if (STEP === 'decor') {
      h = '<p>Choisis un style, puis change ce que tu veux. L’aperçu suit en direct.</p><div class="pgts">' + Object.keys(PRE).map(function (k) { return tile('pre', k, '<span style="display:inline-block;width:34px;height:34px;border-radius:50%;border:3px solid ' + PRE[k][3] + ';background:' + PRE[k][0] + '"></span>', k); }).join('') + '</div><div class="pgrow">' + COL.map(function (k) { return '<label>' + k[1] + '<input type="color" data-pg="' + k[0] + '" value="' + esc(d[k[0]]) + '"></label>'; }).join('') + '</div>' +
        Object.keys(SEL).map(function (k) { return '<label>' + SEL[k][0] + '<select class="dos-input" data-pg="' + k + '">' + Object.keys(SEL[k][1]).map(function (o) { return '<option' + (d[k] === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>'; }).join('') + pick('bg', '🖼 Ma propre image de fond');
    } else if (STEP === 'share') {
      h = '<p><b>Privée</b> : visible seulement par toi. <b>Publique</b> : visible dans Découvrir par tout le monde. Après une modification, touche à nouveau « Rendre publique ».</p>' + field('slug', 'Adresse de ma page (a-z, 0-9, tirets)', d.slug) + '<div class="pgts">' + tile('see', 0, '👀', 'Voir ma page') + tile('file', 0, '📤', 'Exporter') + (ONLINE ? tile('pub', 0, '🌍', 'Rendre publique') + tile('unpub', 0, '🔒', 'Rendre privée') : '') + '</div>';
    } else {
      h = '<b>Ajouter quelque chose</b><div class="pgts">' + tile('add', 0, '📌', 'Encadré fixe') + Object.keys(SRC).map(function (k) { return tile('src', k, ICO[k], SRC[k]); }).join('') + '</div><b>Mes blocs (touche pour modifier)</b>' +
        d.blocs.map(function (x, i) { return '<details class="pgb" data-n="' + i + '"' + (i === OPEN ? ' open' : '') + '><summary>' + (ICO[x.k] || '✏️') + ' ' + esc(x.t || 'Sans titre') + '</summary><div>' + field('t:' + i, 'Titre', x.t) + (x.k ? '<p>Ce bloc se remplit tout seul depuis ton journal.</p>' : '<label>Texte<textarea class="dos-input" rows="3" data-pg="x:' + i + '">' + esc(x.x) + '</textarea></label>' + pick(i, '📷 Photo')) + '<div class="pgrow">' + btn('up', i, '↑ Monter') + btn('down', i, '↓ Descendre') + btn('wide', i, x.w ? 'Largeur normale' : 'Pleine largeur') + (x.img ? btn('noimg', i, 'Retirer la photo') : '') + btn('del', i, 'Supprimer') + '</div></div></details>'; }).join('');
    }
    return h;
  }
  function pick(k, label) { return '<label class="dos-btn">' + label + '<input type="file" accept="image/*" data-pgimg="' + k + '" hidden></label>'; }
  function big(a, i, label) { return '<button type="button" class="dos-btn dos-btn--primary" data-pgdo="' + a + '" data-i="' + i + '">' + label + '</button>'; }
  function view() {
    css(); var d = get(), h;
    if (!d.fait) {
    return '<div id="pgroot" class="pged"><h2 class="dos-h2">Crée ta page en 3 touches ✨</h2>' + field('pseudo', '1. Ton pseudo', d.pseudo) + '<b>2. Ton compagnon</b><div class="pgts">' + PETS.map(function (p) { return tile('pet', p, p, '', d.avatar === p); }).join('') + '</div><b>3. Ton univers (un appui crée la page)</b><div class="pgts">' + ['fraise', 'ocean', 'foret', 'galaxie', 'y2k', 'skyblog'].map(function (k) { return tile('make', k, '<span style="display:inline-block;width:34px;height:34px;border-radius:50%;border:3px solid ' + PRE[k][3] + ';background:' + PRE[k][0] + '"></span>', k); }).join('') + '</div><p id="pgmsg" role="status"></p></div>';
    }
    if (DRAFT) h = '<h2 class="dos-h2">' + (DRAFT.i < 0 ? 'Nouveau post' : 'Modifier le post') + '</h2><label>Titre (si tu veux)<input class="dos-input" maxlength="80" data-pgd="t" value="' + esc(DRAFT.t) + '"></label><label>Ton texte<textarea class="dos-input" rows="6" data-pgd="x">' + esc(DRAFT.x) + '</textarea></label>' + (ok(DRAFT.img) ? '<img alt="" style="max-width:100%;max-height:220px;object-fit:contain" src="' + DRAFT.img + '">' + btn('noshot', 0, 'Retirer la photo') : '') + pick('post', '📷 Ajouter une photo') + big('send', 0, DRAFT.i < 0 ? 'Poster ♡' : 'Enregistrer') + btn('cancel', 0, 'Annuler') + '<p id="pgmsg" role="status"></p>';
    else if (STEP === 'home') h = big('new', 0, '✏️ Nouveau post') + btn('step', 'menu', '⚙️ Options de ma page') + (d.pub && ONLINE ? btn('pub', 0, '🌍 Mettre à jour ma page publique') : '') + '<p id="pgmsg" role="status"></p><div id="pgprev">' + page(snap(d)) + '</div>' +
      (d.posts.length ? '<details class="pgb"><summary>Modifier mes posts</summary><div>' + d.posts.map(function (p, i) { return '<div class="pgrow"><span style="flex:1 0 100%;overflow-wrap:anywhere">' + esc(p.t || p.x.slice(0, 30) || 'Photo') + '</span>' + btn('editpost', i, 'Modifier') + btn('delpost', i, 'Supprimer') + '</div>'; }).join('') + '</div></details>' : '');
    else if (STEP === 'menu') h = btn('step', 'home', '← Retour à ma page') + '<h2 class="dos-h2">Options de ma page</h2><div class="pgts">' + tile('step', 'head', '🔤', 'Titres') + tile('step', 'pet', esc(d.avatar), 'Compagnon') + tile('step', 'decor', '🎨', 'Décor') + tile('step', 'bloc', '🧩', 'Encadrés') + tile('step', 'share', '📤', 'Partager') + '</div><p id="pgmsg" role="status"></p>';
    else h = btn('step', 'menu', '← Options') + options(d) + '<p id="pgmsg" role="status"></p><b>Aperçu</b><div id="pgprev" style="max-height:45vh;overflow:auto">' + page(snap(d)) + '</div>';
    return '<div id="pgroot" class="pged">' + h + '</div>';
  }
  document.addEventListener('toggle', function (e) { var t = e.target; if (t.className !== 'pgb') return; var n = +t.getAttribute('data-n'); if (t.open) OPEN = n; else if (OPEN === n) OPEN = -1; }, true);
  function save(d) {
    var html = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(d.pseudo || 'Ma page') + '</title><style>' + CSS + '</style></head><body style="margin:0 auto;max-width:900px;padding:8px">' + page(snap(d)) + '</body></html>';
    var f = new File([html], (d.slug || 'ma-page') + '.html', { type: 'text/html' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function (e) { if (e.name !== 'AbortError') say('Partage impossible.'); }); return; }
    var l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(l.href); }, 5000);
  }
  function open(d) {
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;padding:calc(env(safe-area-inset-top, 0px) + 8px) 0 0;background:' + (/^#[0-9a-f]{6}$/i.test(d.fond) ? d.fond : '#fff');
    o.innerHTML = '<button type="button" class="dos-btn dos-btn--sm" style="margin:0 8px 8px">← Retour</button>' + page(d);
    o.lastChild.style.borderRadius = '0'; o.lastChild.style.minHeight = '100%'; o.firstChild.onclick = function () { o.remove(); }; document.body.appendChild(o);
  }
  function discover() {
    css();
    rpc('list_pages', {}).then(function (l) {
      var n = document.getElementById('pgdisc'); if (!n) return;
      n.innerHTML = l && l.length ? l.map(function (p) { return tile('visit', esc(p.slug), esc(p.avatar || '🧶'), esc(p.pseudo || p.slug)); }).join('') : '<p>Aucune page publique pour l’instant. Sois la première !</p>';
    }).catch(function (e) { var n = document.getElementById('pgdisc'); if (n) n.textContent = e.message; });
    return '<div id="pgdisc" class="pgts">Chargement…</div>';
  }
  function prev(d) { var n = document.getElementById('pgprev'); if (n) n.innerHTML = page(snap(d)); }
  function redraw() { var n = document.getElementById('pgroot'); if (n) n.outerHTML = view(); }
  function edit(e) {
    var el = e.target, f = el.getAttribute && el.getAttribute('data-pgd'); if (f && DRAFT) { DRAFT[f] = el.value; return; }
    var k = el.getAttribute && el.getAttribute('data-pg'); if (!k) return;
    var d = get(), p = k.split(':');
    if (p[1]) d.blocs[+p[1]][p[0]] = el.value; else d[k] = k === 'slug' ? el.value.toLowerCase().replace(/[^a-z0-9-]/g, '') : el.value;
    put(d); prev(d);
  }
  document.addEventListener('input', edit);
  document.addEventListener('change', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-pgimg'); if (k === null || k === undefined) return edit(e);
    if (!el.files[0]) return;
    var url = URL.createObjectURL(el.files[0]), im = new Image();
    im.onload = function () {
      var s = Math.min(1, (k === 'bg' ? 800 : k === 'av' ? 240 : 500) / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); var d = get(), v = c.toDataURL('image/jpeg', 0.68);
      if (k === 'post') { if (DRAFT) { DRAFT.img = v; redraw(); } return; }
      if (k === 'av') d.av = v; else if (k === 'bg') { d.bg = v; d.motif = 'image'; } else d.blocs[+k].img = v;
      if (new Blob([JSON.stringify(d)]).size > 750000) return say('Page trop lourde : retire une photo avant d’en ajouter.');
      if (put(d)) redraw();
    };
    im.onerror = function () { URL.revokeObjectURL(url); say('Image illisible.'); };
    im.src = url;
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pgdo]'); if (!b) return;
    var a = b.getAttribute('data-pgdo'), i = b.getAttribute('data-i'), d = get();
    if (a === 'pet') { d.avatar = i; put(d); redraw(); return; }
    if (a === 'make') {
      COL.map(function (k) { return k[0]; }).concat('police', 'motif', 'cadre').forEach(function (k, j) { d[k] = PRE[i][j]; });
      if (d.blocs.length < 2) d.blocs = [{ t: 'Bienvenue', x: (d.blocs[0] || {}).x || 'Coucou, bienvenue chez moi ♡', img: (d.blocs[0] || {}).img || '' }, { t: 'Sur mes aiguilles', x: '', img: '', k: 'wip' }, { t: 'Mes trophées', x: '', img: '', k: 'fini' }];
      if (d.titre === DEF.titre) d.titre = 'Chez ' + (d.pseudo || 'moi');
      if (!d.slug) d.slug = d.pseudo.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '').slice(0, 30);
      d.fait = true; if (put(d)) redraw(); return;
    }
    if (a === 'visit') return rpc('get_page', { p_slug: i }).then(function (p) { if (p) open(fix(p)); }).catch(function (err) { alert(err.message); });
    if (a === 'see') return open(snap(d));
    if (a === 'file') return save(d);
    if (a === 'step') { STEP = i; redraw(); return; }
    if (a === 'new') { DRAFT = { i: -1, t: '', x: '', img: '' }; redraw(); return; }
    if (a === 'cancel') { DRAFT = null; redraw(); return; }
    if (a === 'noshot') { DRAFT.img = ''; redraw(); return; }
    if (a === 'editpost') { var p0 = d.posts[+i]; DRAFT = { i: +i, t: p0.t, x: p0.x, img: p0.img }; redraw(); b = document.getElementById('pgroot'); if (b) b.scrollIntoView(); return; }
    if (a === 'delpost') { if (confirm('Supprimer ce post ?')) { d.posts.splice(+i, 1); if (put(d)) redraw(); } return; }
    if (a === 'send') {
      if (!DRAFT.t.trim() && !DRAFT.x.trim() && !DRAFT.img) return say('Écris quelque chose ou ajoute une photo.');
      var post = { t: DRAFT.t.trim(), x: DRAFT.x, img: DRAFT.img, date: DRAFT.i < 0 ? new Date().toLocaleDateString('fr-BE') : d.posts[DRAFT.i].date };
      if (DRAFT.i < 0) d.posts.unshift(post); else d.posts[DRAFT.i] = post;
      if (put(d)) { DRAFT = null; redraw(); } return;
    }
    if (a !== 'pub' && a !== 'unpub') {
      var l = d.blocs, n = +i;
      if (a === 'pre') COL.map(function (k) { return k[0]; }).concat('police', 'motif', 'cadre').forEach(function (k, j) { d[k] = PRE[i][j]; });
      else if (a === 'add') l.push({ t: 'Nouveau bloc', x: '', img: '' });
      else if (a === 'src') l.push({ t: SRC[i], x: '', img: '', k: i });
      else if (a === 'wide') l[n].w = !l[n].w;
      else if (a === 'noimg') l[n].img = '';
      else if (a === 'del') { if (!confirm('Supprimer ce bloc ?')) return; l.splice(n, 1); }
      else { var m = n + (a === 'up' ? -1 : 1); if (m < 0 || m >= l.length) return; l.splice(m, 0, l.splice(n, 1)[0]); }
      if (a === 'add' || a === 'src') OPEN = l.length - 1; else if (a === 'up' || a === 'down') OPEN = m; else if (a === 'del') OPEN = -1;
      if (put(d)) redraw(); return;
    }
    if (!/^[a-z0-9-]{3,30}$/.test(d.slug)) return say('Choisis une adresse de 3 à 30 caractères.');
    if (!d.secret) { d.secret = Array.from(crypto.getRandomValues(new Uint8Array(24)), function (n) { return n.toString(16).padStart(2, '0'); }).join(''); put(d); }
    say('Envoi…');
    var pub = Object.assign({}, snap(d)); delete pub.secret; delete pub.slug; delete pub.pub; pub.posts = pub.posts.slice(); while (pub.posts.length && new Blob([JSON.stringify(pub)]).size > 750000) pub.posts.pop();
    rpc(a === 'pub' ? 'publish_page' : 'unpublish_page', a === 'pub' ? { p_slug: d.slug, p_secret: d.secret, p_data: pub } : { p_slug: d.slug, p_secret: d.secret }).then(function () {
      var now = get(); now.pub = a === 'pub'; put(now); var n = document.getElementById('pgmsg'); if (!n) return;
      n.innerHTML = a === 'pub' ? 'Publiée : <a target="_blank" rel="noopener" href="' + esc(link(d.slug)) + '">' + esc(link(d.slug)) + '</a>' : 'Page retirée.';
    }).catch(function (err) { say(err.message); });
  });
  var API = window.PagePerso = { view: view, discover: discover, onSave: null, show: function (el, slug) {
    rpc('get_page', { p_slug: slug }).then(function (d) { if (!d) { el.textContent = 'Cette page n’existe pas.'; return; } el.innerHTML = page(fix(d)); document.title = d.pseudo || slug; }).catch(function (e) { el.textContent = e.message; });
  } };
})();
