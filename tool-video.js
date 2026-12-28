/* Outil « Montage vidéo » (patch 314, options : patch 315, galerie : patch 316, voix off / calques / modèles : patch 317), chargé à la première ouverture par app.js (viewToolVideo).
   Tout reste sur l'appareil. Chaque montage (et sa vidéo exportée « x_id ») est gardé dans sa propre base IndexedDB « kos_montage »
   (hors sauvegardes Dropbox, les vidéos sont trop lourdes).
   L'interface est un seul nœud DOM, replacé à chaque rendu de la page (l'état est ainsi conservé). Classes « vd- ». */
(function () {
  var B = window.AtelierBridge || { toast: function () {} };
  var FMT = { '9:16': [720, 1280], '4:5': [720, 900], '1:1': [720, 720], '16:9': [1280, 720], yt: [1920, 1080], short: [1080, 1920] };
  var clips = [], sel = -1, fmt = '9:16', fit = 'cover', music = null, keepSound = true;
  var cur = 0, local = 0, playing = false, busy = false, seeking = false, last = 0, rec = null, result = null, wake = null;
  var ac = null, out = null, dest = null, musicVol = 0.8, tab = 'clip', hist = [], db = null, timer = 0, restored = false;
  var it = 0, drag = null, voices = [], mic = null, shot = document.createElement('canvas'), shotFor = -1;
  var pid = '', pname = '', meta = {}, cover = null, gal = false, urls = [];
  /* Patch 325 : zones Instagram, polices, calage sur la musique, reel express. */
  var guide = false, clean = false, beat = null, quick = { a: [], b: [], c: [] }, first = [];
  /* Patch 326 : plans du « premier reel » = [nom, conseil, secondes, texte]. */
  var PLANS = [['L’accroche', 'Le résultat porté ou un gros plan sur le point.', 2, 'Mon premier reel 🧶'], ['Les pelotes', 'Pose-les près d’une fenêtre, puis approche doucement.', 2, 'Tout commence ici'], ['Tes mains', 'Téléphone posé, filme quelques mailles.', 2.5, 'Maille après maille'], ['La pièce qui grandit', 'À plat, en la lissant avec la main.', 2.5, 'Ça avance !'], ['Porté', 'Recule, puis tourne doucement sur toi.', 4, 'Et voilà ✨']];
  /* Patch 327 : filigrane, gardé pour tous les montages. */
  var mark = { s: '', pos: 'bl' };
  try { mark = Object.assign(mark, JSON.parse(localStorage.getItem('carnet.filigrane') || '{}')); } catch (e) { globalThis.kErr && globalThis.kErr(e, 'tool-video.js:mark'); }
  var FONT = { sys: 'system-ui,sans-serif', dm: '"DM Sans",sans-serif', pixel: '"Pixelify Sans",monospace', main: '"Snell Roundhand","Bradley Hand","Dancing Script",cursive', chic: 'Didot,Georgia,serif' };
  var LOOK = { none: [], nb: [['saturation', '#808080', 1]], chaud: [['soft-light', '#ff9a3c', 0.6]], froid: [['soft-light', '#3c8cff', 0.6]], vintage: [['saturation', '#808080', 0.5], ['soft-light', '#c8964b', 0.8]], clair: [['screen', '#ffffff', 0.18]], sombre: [['multiply', '#000000', 0.25]] };

  var css = document.createElement('style');
  css.textContent = '.vd{display:flex;flex-direction:column;gap:10px;max-width:520px;margin:0 auto;width:100%}' +
    '.vd canvas{display:block;margin:0 auto;max-width:100%;max-height:48vh;background:#000;border-radius:14px}' +
    '.vd-row{display:flex;gap:8px;align-items:center}.vd-row>*{flex:1;min-width:0}' +
    '.vd button,.vd-file,.vd select,.vd input[type=text]{min-height:48px;border:1px solid var(--line,#ccc);border-radius:12px;background:var(--surface,#fff);color:var(--ink,#222);font:inherit;font-size:16px;padding:6px 8px;box-sizing:border-box}' +
    '.vd-file{display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer}.vd-file input{position:absolute;width:1px;height:1px;opacity:0}' +
    '.vd button.vd-main,.vd-file.vd-main{background:var(--accent,#a4506a);color:var(--accent-ink,#fff);border-color:transparent;font-weight:700}' +
    '.vd button:disabled{opacity:.4}.vd input[type=range]{width:100%;height:36px;accent-color:var(--accent,#a4506a)}' +
    '.vd-strip{display:flex;gap:6px;overflow-x:auto;padding:4px 0;-webkit-overflow-scrolling:touch}' +
    '.vd-strip button{flex:0 0 72px;height:72px;padding:0;position:relative;background:#000 center/cover;color:#fff;overflow:hidden}' +
    '.vd-strip button.on{border:3px solid var(--accent,#a4506a)}.vd-strip span{position:absolute;right:3px;bottom:2px;font-size:11px;background:#000a;padding:0 4px;border-radius:5px}' +
    '.vd label.vd-l{font-size:14px;display:block}.vd [hidden]{display:none!important}.vd-card{display:grid;grid-template-columns:72px 1fr;gap:8px;align-items:center}.vd-card img{width:72px;height:96px;object-fit:cover;border-radius:10px;background:#000}.vd-card .vd-row{grid-column:1/-1}.vd video{width:100%;max-height:60vh;background:#000;border-radius:12px;grid-column:1/-1}.vd canvas.drag{touch-action:none;outline:2px dashed var(--accent,#a4506a)}.vd button.sel{border:2px solid var(--accent,#a4506a);font-weight:700}';
  document.head.appendChild(css);

  var root = document.createElement('div'); root.className = 'vd';
  root.innerHTML = '<button type="button" data-v="gal">🎞 Mes vidéos</button><div class="vd" data-r="gal" hidden></div><div class="vd" data-r="main"><canvas></canvas>' +
    '<div class="vd-row"><button type="button" data-v="play" aria-label="Lecture ou pause">▶</button><small data-r="time"></small></div>' +
    '<input type="range" data-r="seek" min="0" step="0.05" value="0" aria-label="Position">' +
    '<div class="vd-strip" data-r="strip"></div><button type="button" data-v="first">🌱 Mon premier reel</button><div class="vd" data-r="first" hidden><small>Filme en vertical, téléphone stable, avec la lumière du jour. Dépose tes plans un par un (2 minimum).</small>' + PLANS.map(function (p, i) { return '<div><b>' + (i + 1) + '. ' + p[0] + '</b> · ' + p[2] + ' s<br><small>' + p[1] + ' Texte : « ' + p[3] + ' »</small></div><label class="vd-file"><span data-r="f' + i + 'L">＋ Ajouter ce plan</span><input type="file" data-f="' + i + '" accept="video/*,image/*"></label>'; }).join('') + '<button type="button" class="vd-main" data-v="fgo">Créer mon reel</button></div><button type="button" data-v="quick">⚡ Reel express (15 s)</button><div class="vd" data-r="quick" hidden><label class="vd-file"><span data-r="qaL">1. Début</span><input type="file" data-q="a" accept="video/*,image/*"></label><label class="vd-file"><span data-r="qbL">2. Avancement (plusieurs)</span><input type="file" data-q="b" accept="video/*,image/*" multiple></label><label class="vd-file"><span data-r="qcL">3. Porté</span><input type="file" data-q="c" accept="video/*,image/*"></label><button type="button" class="vd-main" data-v="qgo">Créer mon reel</button></div><button type="button" data-v="tpl">✨ Modèles depuis un projet</button><div class="vd" data-r="tpl" hidden><select data-r="proj" aria-label="Projet"></select><div class="vd-row"><button type="button" data-v="ba">Avant / après</button><button type="button" data-v="prog">Progression</button></div></div>' +
    '<label class="vd-file vd-main">＋ Vidéos / photos<input type="file" data-r="add" accept="video/*,image/*" multiple></label>' +
    '<div class="vd" data-r="edit"><div class="vd-row"><button type="button" data-vtab="clip">Clip</button><button type="button" data-vtab="style">Style</button><button type="button" data-vtab="text">Texte</button><button type="button" data-vtab="son">Son</button></div><div class="vd" data-pane="clip"><div class="vd-row"><button type="button" data-v="left" aria-label="Déplacer avant">◀</button><button type="button" data-v="right" aria-label="Déplacer après">▶</button><button type="button" data-v="split">✂</button><button type="button" data-v="dup" aria-label="Dupliquer">⧉</button><button type="button" data-v="del" aria-label="Supprimer">🗑</button></div><div data-r="trim"><label class="vd-l">Début <b data-r="inL"></b><input type="range" data-r="in" min="0" max="1" step="0.1"></label><label class="vd-l">Fin <b data-r="outL"></b><input type="range" data-r="out" min="0" max="1" step="0.1"></label><label class="vd-l">Vitesse<select data-r="speed"><option value="0.25">×0,25 (ralenti)</option><option value="0.5">×0,5</option><option value="1">Normale</option><option value="1.5">×1,5</option><option value="2">×2</option><option value="3">×3 (accéléré)</option></select></label></div><label class="vd-l" data-r="photo">Durée de la photo <b data-r="durL"></b><input type="range" data-r="dur" min="1" max="10" step="0.5"></label></div><div class="vd" data-pane="style"><div class="vd-row"><label class="vd-l">Filtre<select data-r="look"><option value="none">Aucun</option><option value="nb">Noir et blanc</option><option value="chaud">Chaud</option><option value="froid">Froid</option><option value="vintage">Vintage</option><option value="clair">Clair</option><option value="sombre">Sombre</option></select></label><label class="vd-l">Mouvement<select data-r="anim"><option value="none">Fixe</option><option value="in">Zoom avant</option><option value="outz">Zoom arrière</option></select></label></div><div class="vd-row"><button type="button" data-v="rot">⟳ Tourner</button><button type="button" data-v="flip">⇋ Miroir</button><button type="button" data-v="fade">Fondu noir</button><button type="button" data-v="cross">Enchaîné</button></div><button type="button" data-v="all">Appliquer filtre et transitions à tous</button><button type="button" data-v="cover">🖼 Couverture = cette image</button></div><div class="vd" data-pane="text"><div class="vd-row"><button type="button" data-v="addt">＋ Texte</button><button type="button" data-v="delt">Retirer</button></div><div class="vd-row"><button type="button" data-v="stick" data-s="🧶">🧶</button><button type="button" data-v="stick" data-s="❤️">❤️</button><button type="button" data-v="stick" data-s="✨">✨</button><button type="button" data-v="stick" data-s="🧵">🧵</button><button type="button" data-v="stick" data-s="🌸">🌸</button><button type="button" data-v="stick" data-s="🎉">🎉</button></div><select data-r="layer" aria-label="Élément à modifier"></select><input type="text" data-r="text" placeholder="Ton texte" aria-label="Texte"><div class="vd-row"><label class="vd-l">Taille<select data-r="size"><option value="20">Petit</option><option value="14">Moyen</option><option value="9">Grand</option><option value="6">Très grand</option></select></label><label class="vd-l">Couleur<select data-r="color"><option value="#ffffff">Blanc</option><option value="#000000">Noir</option><option value="#ffd84d">Jaune</option><option value="#ff8fb8">Rose</option><option value="#7fd8ff">Bleu</option></select></label><label class="vd-l">Style<select data-r="band"><option value="0">Contour</option><option value="1">Bandeau</option><option value="2">Étiquette rose</option><option value="3">Ombre douce</option></select></label></div><label class="vd-l">Police<select data-r="font"><option value="sys">Simple</option><option value="dm">Moderne</option><option value="pixel">Pixel</option><option value="main">Manuscrite</option><option value="chic">Chic</option></select></label><label class="vd-l">Filigrane (sur toute la vidéo)<input type="text" data-r="mark" maxlength="40" placeholder="ex. @mon.pseudo" style="width:100%"></label><select data-r="markpos" aria-label="Place du filigrane"><option value="bl">En bas à gauche</option><option value="tl">En haut à gauche</option><option value="c">Au milieu</option></select><button type="button" data-v="guide">▦ Zones cachées par Instagram</button><small>Glisse un texte ou un sticker sur l’image pour le placer.</small></div><div class="vd" data-pane="son"><div class="vd-row"><button type="button" data-v="voice">🎙 Voix off</button><button type="button" data-v="vdel">Effacer voix et bruitages</button></div><label class="vd-l">Volume de ce clip <b data-r="volL"></b><input type="range" data-r="vol" min="0" max="1" step="0.05"></label><div class="vd-row"><label class="vd-file"><span data-r="musicL">♫ Musique</span><input type="file" data-r="music" accept="audio/*"></label><button type="button" data-v="sound"></button></div><b>Bruitages</b><small>Place le curseur, puis touche un son.</small><div class="vd-row"><button type="button" data-v="sfx" data-s="pop">🫧 Pop</button><button type="button" data-v="sfx" data-s="ding">🔔 Ding</button><button type="button" data-v="sfx" data-s="magie">✨ Magie</button></div><div class="vd-row"><button type="button" data-v="sfx" data-s="swoosh">💨 Swoosh</button><button type="button" data-v="sfx" data-s="clic">🥢 Aiguilles</button><button type="button" data-v="sfx" data-s="tada">🎉 Tada</button></div><label class="vd-file">＋ Mon propre son<input type="file" data-r="sfxfile" accept="audio/*"></label><small data-r="sounds"></small><button type="button" data-v="slast">↶ Retirer le dernier son</button><button type="button" data-v="beat">🥁 Caler sur la musique</button><div class="vd" data-r="beat" hidden><small>La musique joue : touche « Tap » à chaque fois que tu veux changer de clip.</small><button type="button" class="vd-main" data-v="tap" style="min-height:96px">👏 Tap</button><div class="vd-row"><button type="button" data-v="beatok">✔ Terminer</button><button type="button" data-v="beatx">✕ Annuler</button></div></div><label class="vd-l">Volume de la musique <b data-r="mvolL"></b><input type="range" data-r="mvol" min="0" max="1" step="0.05"></label></div></div><div class="vd-row"><select data-r="fmt" aria-label="Format"><option>9:16</option><option>4:5</option><option>1:1</option><option>16:9</option><option value="yt">YouTube HD (16:9)</option><option value="short">YouTube Shorts HD</option></select><select data-r="fit" aria-label="Cadrage"><option value="cover">Remplir</option><option value="contain">Entier</option></select></div><div class="vd-row"><button type="button" data-v="undo">↶ Annuler</button><button type="button" data-v="new">Nouveau</button></div>' +
    '<button type="button" class="vd-main" data-v="export">Exporter la vidéo</button>' +
    '<button type="button" class="vd-main" data-v="share" hidden>Enregistrer / partager</button></div>';

  /* Patch 334 : écran d'accueil du montage et lecteur façon téléphone */
  (function () {
    var main = root.querySelector('[data-r="main"]'), hero = document.createElement('div'), box = document.createElement('div');
    hero.className = 'vd-hero'; hero.innerHTML = '<span aria-hidden="true">🎬</span><b>Ton prochain reel</b><small>Ajoute tes vidéos, ou laisse-toi guider.</small>';
    box.className = 'vd-starts';
    var f = main.querySelector('[data-v="first"]'); main.insertBefore(hero, main.firstChild); main.insertBefore(box, f);
    [['first', '🌱', 'Guidé', 'plan par plan'], ['quick', '⚡', 'Express', '15 secondes'], ['tpl', '✨', 'Modèles', 'un projet']].forEach(function (x) {
      var b = main.querySelector('[data-v="' + x[0] + '"]'); if (!b) return;
      b.innerHTML = '<i aria-hidden="true">' + x[1] + '</i><b>' + x[2] + '</b><small>' + x[3] + '</small>'; box.appendChild(b);
    });
    var st = document.createElement('style'), E = '.vd[data-r="main"]:has([data-r="strip"]:empty)';
    st.textContent = '.vd-starts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
      '.vd .vd-starts button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:108px;padding:8px 4px;border:2px solid var(--ink);border-radius:18px;background:var(--paper);box-shadow:0 4px 0 var(--ink)}' +
      '.vd-starts i{font-style:normal;font-size:32px}.vd-starts small{font-size:12px;opacity:.7}' +
      '.vd-hero{display:none}' +
      E + ' .vd-hero{display:flex;order:-3;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:180px;border:2px solid var(--ink);border-radius:28px;background:repeating-linear-gradient(90deg,var(--pink) 0 14px,var(--surface-alt) 14px 28px);text-align:center;padding:16px}' +
      '.vd-hero span{font-size:48px}.vd-hero b,.vd-hero small{background:var(--paper);border-radius:10px;padding:2px 10px}.vd-hero b{font-size:20px}' +
      E + ' .vd-file.vd-main{order:-2;min-height:64px;font-size:18px}' + E + ' .vd-starts{order:-1}' +
      E + ' canvas,' + E + ' .vd-row:has([data-v="play"]),' + E + ' [data-r="seek"],' + E + ' .vd-row:has([data-r="fmt"]),' + E + ' .vd-row:has([data-v="undo"]),' + E + ' [data-r="edit"],' + E + ' [data-v="export"]{display:none}' +
      '.vd[data-r="main"] canvas{border:6px solid var(--ink);border-radius:26px;max-height:56vh}' +
      '.vd .vd-row [data-v="play"]{flex:0 0 56px;height:56px;border-radius:50%;background:var(--accent);color:var(--paper)}' +
      '.vd .vd-strip{background:var(--ink);border-radius:12px;padding:8px}.vd .vd-strip:empty{display:none}' +
      '.vd [data-vtab]{border-radius:22px;font-weight:700}';
    document.head.appendChild(st);
  })();

  function $(r) { return root.querySelector('[data-r="' + r + '"]'); }
  var cv = root.querySelector('canvas'), cx = cv.getContext('2d');
  function len(c) { return (c.out - c.in) / c.speed; }
  function total() { return clips.reduce(function (s, c) { return s + len(c); }, 0); }
  function start(i) { return clips.slice(0, i).reduce(function (s, c) { return s + len(c); }, 0); }
  function fm(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60).toFixed(1)).slice(-4); }

  /* ---- Son ---- */
  function audio() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createGain(); out.connect(ac.destination);
      if (ac.createMediaStreamDestination) { dest = ac.createMediaStreamDestination(); out.connect(dest); }
    }
    if (ac.state !== 'running') ac.resume();
    clips.map(function (c) { return c.el; }).concat(music ? [music.el] : [], voices.map(function (v) { return v.el; })).forEach(function (el) {
      if (!el.play || el.vdOk) return;
      el.vdOk = 1; el.muted = false;
      try { var g = ac.createGain(); ac.createMediaElementSource(el).connect(g); g.connect(out); el.vdGain = g; } catch (e) { globalThis.kErr && globalThis.kErr(e, 'tool-video.js:audio'); }
      var p = el.play(); el.pause(); if (p) p.catch(function () {});   /* iOS : débloque la lecture pendant le geste */
    });
  }

  function volume(el, v) { if (el.vdGain) el.vdGain.gain.value = v; el.muted = !v; }

  /* ---- Dessin ---- */
  function draw() {
    var W = cv.width, H = cv.height, c = clips[cur];
    cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
    if (!c) return;
    var el = c.el, w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
    var p = Math.min(1, Math.max(0, local / len(c)));
    if (w && h) {
      var turn = c.rot % 180 !== 0, bw = turn ? h : w, bh = turn ? w : h;
      var k = Math[fit === 'cover' ? 'max' : 'min'](W / bw, H / bh) * (c.anim === 'in' ? 1 + 0.15 * p : c.anim === 'outz' ? 1.15 - 0.15 * p : 1);
      cx.save(); cx.translate(W / 2, H / 2); if (c.flip) cx.scale(-1, 1); cx.rotate(c.rot * Math.PI / 180);
      cx.drawImage(el, -w * k / 2, -h * k / 2, w * k, h * k); cx.restore();
    }
    /* Modes de fusion plutôt que ctx.filter, absent de Safari. */
    LOOK[c.look].forEach(function (f) { cx.save(); cx.globalCompositeOperation = f[0]; cx.globalAlpha = f[2]; cx.fillStyle = f[1]; cx.fillRect(0, 0, W, H); cx.restore(); });
    c.items.forEach(function (o) { item(o, W, H); });
    if (c.fade && playing) { var t = Math.min(local, len(c) - local); if (t < 0.4) { cx.fillStyle = 'rgba(0,0,0,' + (1 - Math.max(0, t) / 0.4) + ')'; cx.fillRect(0, 0, W, H); } }
    if (c.cross && playing && shotFor === cur && local < 0.6) { cx.globalAlpha = 1 - local / 0.6; cx.drawImage(shot, 0, 0, W, H); cx.globalAlpha = 1; }
    watermark(W, H);
    if (guide && fmt === '9:16' && !rec && !clean) zones(W, H);
  }
  function watermark(W, H) {
    if (!mark.s) return;
    var mid = mark.pos === 'c', x = mid ? W / 2 : W * 0.05, y = H * (mid ? 0.55 : mark.pos === 'tl' ? 0.17 : 0.765);
    cx.save(); cx.globalAlpha = mid ? 0.4 : 0.75; cx.font = '700 ' + Math.round(W / (mid ? 14 : 24)) + 'px ' + FONT.sys; cx.textAlign = mid ? 'center' : 'left'; cx.textBaseline = 'middle';
    cx.shadowColor = 'rgba(0,0,0,.7)'; cx.shadowBlur = W / 90; cx.fillStyle = '#fff'; cx.fillText(mark.s, x, y, W * 0.75); cx.restore();
  }
  /* Repères approximatifs, jamais exportés. */
  function zones(W, H) {
    cx.save(); cx.fillStyle = 'rgba(255,60,120,.3)';
    cx.fillRect(0, 0, W, H * 0.14); cx.fillRect(0, H * 0.78, W, H * 0.22); cx.fillRect(W * 0.84, H * 0.45, W * 0.16, H * 0.33);
    cx.fillStyle = '#fff'; cx.font = '600 ' + Math.round(W / 26) + 'px system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText('Zone cachée', W / 2, H * 0.07); cx.fillText('Légende Instagram', W / 2, H * 0.89); cx.restore();
  }
  function pill(x, y, w, h) { var r = h / 2; cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  /* Dessine un calque et mémorise sa zone (pour le déplacer au doigt). */
  function item(o, W, H) {
    if (!o.s) return;
    var size = Math.round(W / o.size) * (o.st ? 2.5 : 1), lines = [], line = '';
    cx.font = '700 ' + size + 'px ' + (FONT[o.font] || FONT.sys); cx.textAlign = 'center'; cx.textBaseline = 'middle';
    o.s.split(/\s+/).forEach(function (word) {
      var t = line ? line + ' ' + word : word;
      if (line && cx.measureText(t).width > W * 0.88) { lines.push(line); line = word; } else line = t;
    });
    lines.push(line);
    cx.lineJoin = 'round'; cx.lineWidth = size / 5; cx.strokeStyle = o.color === '#000000' ? '#fff' : '#000';
    var wide = 0;
    lines.forEach(function (l, i) {
      var x = W * o.x, y = H * o.y + (i - (lines.length - 1) / 2) * size * 1.2, lw = Math.min(W * 0.94, cx.measureText(l).width + size * 0.6);
      wide = Math.max(wide, lw);
      var ink = o.color;
      if (o.st) { cx.fillStyle = ink; cx.fillText(l, x, y, W * 0.94); return; }
      cx.save();
      if (o.band === '1') { cx.fillStyle = o.color === '#000000' ? '#fffc' : '#000a'; cx.fillRect(x - lw / 2, y - size * 0.6, lw, size * 1.2); }
      else if (o.band === '2') { pill(x - lw / 2, y - size * 0.62, lw, size * 1.24); cx.fillStyle = '#ffe3ee'; cx.fill(); cx.lineWidth = Math.max(2, size / 14); cx.strokeStyle = '#d9628f'; cx.stroke(); ink = o.color === '#ffffff' || o.color === '#ff8fb8' ? '#8a2d55' : o.color; }
      else if (o.band === '3') { cx.shadowColor = o.color === '#000000' ? '#fff' : 'rgba(0,0,0,.7)'; cx.shadowBlur = size / 4; cx.shadowOffsetY = size / 14; }
      else cx.strokeText(l, x, y, W * 0.94);
      cx.fillStyle = ink; cx.fillText(l, x, y, W * 0.94); cx.restore();
    });
    o.box = [W * o.x - wide / 2, H * o.y - lines.length * size * 0.6, wide, lines.length * size * 1.2];
  }
  function layer(s, st) { return { s: s, x: 0.5, y: st ? 0.4 : 0.72, size: '14', color: '#ffffff', band: '0', font: 'sys', st: st ? 1 : 0 }; }
  /* Les calques sont remplacés, jamais modifiés en place : « Annuler » reste juste. */
  function edit(c, i, patch) { c.items = c.items.map(function (o, j) { return j === i ? Object.assign({}, o, patch) : o; }); }
  function addLayer(s, st) { var c = clips[sel]; if (!c) return; snap(); c.items = c.items.concat([layer(s, st)]); it = c.items.length - 1; changed(); }
  function loadFonts() { if (document.fonts) Promise.all([document.fonts.load('700 40px "DM Sans"'), document.fonts.load('700 40px "Pixelify Sans"')]).then(function () { draw(); }, function () {}); }
  function canDrag() { var c = clips[sel]; return !!c && !busy && !beat && !mic && tab === 'text' && c.items.length > 0; }
  function point(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
  function clock() {
    var t = start(cur) + local; $('seek').max = total(); $('seek').value = t;
    $('time').textContent = fm(t) + ' / ' + fm(total());
  }

  /* ---- Lecture ---- */
  function seekEl(el, t) {
    return new Promise(function (ok) {
      if (Math.abs(el.currentTime - t) < 0.05 && el.readyState >= 2) return ok();
      var done = function () { clearTimeout(to); el.removeEventListener('seeked', done); ok(); }, to = setTimeout(done, 3000);
      el.addEventListener('seeked', done); el.currentTime = t;
    });
  }
  function pauseAll() { clips.forEach(function (c) { if (c.video) c.el.pause(); }); if (music) music.el.pause(); voices.forEach(function (v) { v.el.pause(); }); }
  /* Place la tête de lecture ; pendant l'export l'enregistrement attend que l'image soit prête. */
  async function go(i, t) {
    seeking = true; pauseAll(); if (rec && rec.state === 'recording') rec.pause();
    if (playing && i === cur + 1 && clips[i] && clips[i].cross) { shot.width = cv.width; shot.height = cv.height; shot.getContext('2d').drawImage(cv, 0, 0); shotFor = i; } else if (i !== cur) shotFor = -1;
    cur = i; local = t; var c = clips[i];
    if (c && c.video) await seekEl(c.el, c.in + t * c.speed);
    if (music && playing) await seekEl(music.el, (start(i) + t) % (music.el.duration || 1));
    if (playing && c) {
      if (c.video) { c.el.playbackRate = c.speed; volume(c.el, keepSound ? c.vol * (mic ? 0.15 : 1) : 0); await c.el.play().catch(function () {}); }
      if (music) { volume(music.el, musicVol * (mic ? 0.15 : 1)); music.el.play().catch(function () {}); }
    }
    if (rec && rec.state === 'paused') rec.resume();
    last = performance.now(); seeking = false; draw(); clock();
  }
  function tick(now) {
    if (!playing) return;
    requestAnimationFrame(tick);
    if (seeking) return;
    var c = clips[cur]; if (!c) return stop();
    local = c.video ? Math.max(0, c.el.currentTime - c.in) / c.speed : local + (now - last) / 1000; last = now;
    if (local >= len(c) - 0.03 || (c.video && c.el.ended)) {
      if (cur + 1 < clips.length) go(cur + 1, 0); else { local = len(c); if (rec) finish(); else stop(); }
      return;
    }
    if (rec && !cover && local > 0.45) mkCover();
    voices.forEach(function (v) {
      var t = start(cur) + local - v.at;
      if (t < 0 || t >= v.dur) return v.el.pause();
      if (v.el.paused) { v.el.currentTime = t; volume(v.el, 1); v.el.play().catch(function () {}); }
    });
    draw(); clock();
  }
  async function play() {
    if (!clips.length) return;
    audio(); playing = true; root.querySelector('[data-v="play"]').textContent = '❚❚';
    if (start(cur) + local >= total() - 0.1) { cur = 0; local = 0; }
    await go(cur, local); requestAnimationFrame(tick);
  }
  function stop() { if (beat) { beat = null; ui(); } playing = false; pauseAll(); if (mic && mic.state === 'recording') mic.stop(); root.querySelector('[data-v="play"]').textContent = '▶'; draw(); clock(); }

  /* ---- Voix off : enregistrée pendant la lecture, à partir de la position actuelle ---- */
  function mkVoice(file, fid, at, dur) { var el = new Audio(); el.preload = 'auto'; el.src = URL.createObjectURL(file); return { el: el, fid: fid, at: at, dur: dur }; }
  async function voice() {
    if (mic) return stop();
    if (!clips.length) return;
    if (!window.MediaRecorder || !navigator.mediaDevices) return B.toast('Micro indisponible.');
    stop(); audio(); var stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return B.toast('Autorise le micro pour enregistrer.'); }
    var chunks = [], r = new MediaRecorder(stream), at = start(cur) + local, t0;
    if (at >= total() - 0.1) { at = 0; cur = 0; local = 0; }
    r.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    r.onstart = function () { t0 = performance.now(); };
    r.onstop = function () {
      stream.getTracks().forEach(function (t) { t.stop(); }); mic = null; stop();
      var file = new Blob(chunks, { type: r.mimeType }), fid = 'v' + uid(), dur = (performance.now() - t0) / 1000;
      if (file.size) { store('f', function (s) { s.put(file, fid); }); voices = voices.concat([mkVoice(file, fid, at, dur)]); B.toast('Voix off ajoutée ✔'); }
      changed();
    };
    mic = r; r.start(); ui(); await play();
  }

  /* ---- Calage sur la musique : un tap = fin du clip en cours ---- */
  function showClip(i) { var c = clips[i]; if (!c) return; cur = sel = i; local = 0; if (c.video) seekEl(c.el, c.in).then(draw); else draw(); }
  function beatStart() {
    if (!music) return B.toast('Ajoute d’abord une musique.');
    if (!clips.length) return;
    stop(); audio(); beat = { taps: [] }; showClip(0);
    music.el.currentTime = 0; volume(music.el, musicVol); var p = music.el.play(); if (p) p.catch(function () {});
    ui();
  }
  function beatTap() {
    var t = music.el.currentTime, prev = beat.taps.length ? beat.taps[beat.taps.length - 1] : 0;
    if (t - prev < 0.3) return;
    beat.taps.push(t);
    if (beat.taps.length >= clips.length) return beatEnd(true);
    showClip(beat.taps.length); ui();
  }
  function beatEnd(apply) {
    var taps = beat.taps, short = 0, prev = 0; beat = null; music.el.pause();
    if (apply && taps.length) {
      snap();
      taps.forEach(function (t, i) {
        var c = Object.assign({}, clips[i]), want = (t - prev) * c.speed; prev = t;
        if (c.video && want > c.max) { want = c.max; short++; }
        if (c.video && c.in + want > c.max) c.in = c.max - want;
        c.out = c.in + want; clips[i] = c;
      });
      B.toast(short ? short + ' vidéo(s) trop courte(s) pour le rythme.' : 'Clips calés sur la musique ✔');
    }
    sel = 0; changed();
  }

  /* ---- Reel express : début → avancement → porté, environ 15 s ---- */
  function quickLabels() {
    [['a', '1. Début'], ['b', '2. Avancement (plusieurs)'], ['c', '3. Porté']].forEach(function (x) { var n = quick[x[0]].length; $('q' + x[0] + 'L').textContent = x[1] + (n ? ' ✔ ' + n : ''); });
  }
  async function express() {
    if (!quick.a.length || !quick.c.length) return B.toast('Choisis au moins le début et le porté.');
    var mid = quick.b.slice(0, 16), groups = [[quick.a.slice(0, 1), mid.length ? 4 : 7, 'Le début'], [mid, mid.length ? 7 / mid.length : 0, 'En cours…'], [quick.c.slice(0, 1), mid.length ? 4 : 8, 'Porté ✨']];
    stop(); await write(); blank(); pname = 'Reel express'; fmt = $('fmt').value = '9:16'; size(); busy = true; ui();
    for (var g = 0; g < groups.length; g++) {
      for (var i = 0; i < groups[g][0].length; i++) {
        var c = await load(groups[g][0][i]); if (!c) continue;
        c.out = c.video ? Math.min(c.max, groups[g][1]) : groups[g][1]; c.cross = clips.length > 0; if (!c.video) c.anim = 'in';
        if (!i) c.items = [Object.assign(layer(groups[g][2], false), { band: '2', font: 'pixel' })];
        clips.push(c);
      }
    }
    quick = { a: [], b: [], c: [] }; quickLabels(); $('quick').hidden = true; busy = false; sel = clips.length ? 0 : -1; changed();
  }

  async function firstReel() {
    var picked = PLANS.map(function (p, i) { return { p: p, file: first[i] }; }).filter(function (x) { return x.file; });
    if (picked.length < 2) return B.toast('Ajoute au moins 2 plans.');
    stop(); await write(); blank(); pname = 'Mon premier reel'; fmt = $('fmt').value = '9:16'; size(); busy = true; ui();
    for (var i = 0; i < picked.length; i++) {
      var p = picked[i].p, c = await load(picked[i].file); if (!c) continue;
      c.out = c.video ? Math.min(c.max, p[2]) : p[2]; c.cross = clips.length > 0; if (!c.video) c.anim = 'in';
      c.items = [Object.assign(layer(p[3], false), { band: '2', font: 'pixel' })];
      clips.push(c);
    }
    first = []; PLANS.forEach(function (p, i) { $('f' + i + 'L').textContent = '＋ Ajouter ce plan'; });
    $('first').hidden = true; busy = false; sel = clips.length ? 0 : -1; changed(); loadFonts();
  }

  /* ---- Bruitages : sons fabriqués ici (WAV), rangés avec les voix off pour être lus et exportés pareil ---- */
  var SFX = { pop: 0.14, ding: 0.9, magie: 0.8, swoosh: 0.45, clic: 0.4, tada: 0.8 };
  function wav(name) {
    var sr = 22050, n = Math.round(SFX[name] * sr), v = new DataView(new ArrayBuffer(44 + n * 2)), ph = 0, lp = 0;
    function str(o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); }
    function tone(f, x) { return x < 0 ? 0 : Math.sin(2 * Math.PI * f * x); }
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) {
      var x = i / sr, p = x / SFX[name], s = 0;
      if (name === 'pop') { ph += 2 * Math.PI * (300 + 900 * p) / sr; s = Math.sin(ph) * (1 - p); }
      else if (name === 'ding') s = (tone(1320, x) + 0.4 * tone(2640, x)) * Math.exp(-5 * x) * 0.7;
      else if (name === 'magie') [1047, 1319, 1568, 2093, 2637].forEach(function (f, k) { var d = x - k * 0.08; if (d >= 0) s += tone(f, d) * Math.exp(-9 * d) * 0.35; });
      else if (name === 'swoosh') { lp += (Math.random() * 2 - 1 - lp) * (0.02 + 0.3 * Math.sin(Math.PI * p)); s = lp * Math.sin(Math.PI * p) * 1.8; }
      else if (name === 'clic') [0, 0.16].forEach(function (at) { var d = x - at; if (d >= 0) s += (tone(2900, d) + Math.random() - 0.5) * Math.exp(-90 * d) * 0.6; });
      else [523, 659, 784, 1047].forEach(function (f, k) { var d = x - (k < 3 ? k * 0.1 : 0.3); if (d >= 0) s += tone(f, d) * Math.exp(-4 * d) * 0.3; });
      v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s * Math.min(1, (1 - p) * 12))) * 26000, true);
    }
    return new Blob([v], { type: 'audio/wav' });
  }
  function addSound(file, dur) {
    var at = start(cur) + local, fid = 'v' + uid(); if (at >= total() - 0.1) at = Math.max(0, total() - dur);
    store('f', function (s) { s.put(file, fid); });
    var snd = mkVoice(file, fid, at, dur); voices = voices.concat([snd]);
    audio(); snd.el.currentTime = 0; volume(snd.el, 1); var p = snd.el.play(); if (p) p.catch(function () {});
    result = null; ui(); save(); B.toast('Son ajouté à ' + fm(at) + ' ✔');
  }
  async function ownSound(file) {
    if (!clips.length) return;
    var url = URL.createObjectURL(file), el = new Audio(), ready = once(el, 'loadedmetadata'); el.preload = 'metadata'; el.src = url;
    try { await ready; addSound(file, isFinite(el.duration) ? el.duration : 3); } catch (e) { B.toast('Son illisible.'); }
    URL.revokeObjectURL(url);
  }

  /* ---- Modèles à partir des photos d’un projet ---- */
  function templates() {
    var box = $('tpl'), list = B.projects ? B.projects() : [], s = $('proj');
    box.hidden = !box.hidden; s.textContent = '';
    list.forEach(function (p) { s.add(new Option(p.name + ' (' + p.ids.length + ' photos)', p.id)); });
    if (!list.length) { box.hidden = true; B.toast('Aucun projet avec des photos.'); }
  }
  async function build(kind) {
    var p = B.projects().filter(function (x) { return String(x.id) === $('proj').value; })[0]; if (!p) return;
    if (p.ids.length < 2) return B.toast('Il faut au moins 2 photos dans ce projet.');
    var ids = kind === 'ba' ? [p.ids[0], p.ids[p.ids.length - 1]] : p.ids.slice(-20);
    stop(); await write(); blank(); pname = (kind === 'ba' ? 'Avant après ' : 'Progression ') + p.name; busy = true; ui();
    for (var i = 0; i < ids.length; i++) {
      var blob = await B.load(ids[i]); if (!blob || /^video|pdf/.test(blob.type)) continue;
      var c = await load(new File([blob], 'photo.jpg', { type: blob.type || 'image/jpeg' }));
      if (!c) continue;
      c.out = kind === 'ba' ? 2.5 : 1.5; c.cross = clips.length > 0; c.anim = 'in';
      c.items = [Object.assign(layer(kind === 'ba' ? (i ? 'Après' : 'Avant') : 'Étape ' + (clips.length + 1), false), { band: '1' })];
      clips.push(c);
    }
    busy = false; sel = clips.length ? 0 : -1; $('tpl').hidden = true; changed();
  }

  /* ---- Import ---- */
  function once(el, ev) {
    return new Promise(function (ok, ko) {
      var to = setTimeout(ko, 15000);
      el.addEventListener(ev, function () { clearTimeout(to); ok(); }, { once: true });
      el.addEventListener('error', function () { clearTimeout(to); ko(); }, { once: true });
    });
  }
  async function load(file, fid) {
    var url = URL.createObjectURL(file), video = /^video\//.test(file.type) || /\.(mp4|mov|webm|m4v)$/i.test(file.name), el;
    try {
      if (video) el = await mkVideo(url);
      else { el = new Image(); var p = once(el, 'load'); el.src = url; await p; }
    } catch (e) { URL.revokeObjectURL(url); B.toast('Fichier illisible : ' + file.name); return null; }
    var t = document.createElement('canvas'); t.width = t.height = 144;
    var w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight, k = Math.max(144 / w, 144 / h);
    if (w && h) t.getContext('2d').drawImage(el, (144 - w * k) / 2, (144 - h * k) / 2, w * k, h * k);
    var d = video ? el.duration : 3;
    if (!fid) { fid = 'f' + uid(); store('f', function (s) { s.put(file, fid); }); }
    return { fid: fid, el: el, url: url, video: video, max: d, in: 0, out: d, th: t.toDataURL('image/jpeg', 0.7), items: [], cross: false, speed: 1, vol: 1, look: 'none', anim: 'none', rot: 0, flip: false, fade: false };
  }
  async function mkVideo(url) {
    var el = document.createElement('video'); el.playsInline = true; el.muted = true; el.preload = 'auto';
    var p = once(el, 'loadedmetadata'); el.src = url; await p;
    if (!isFinite(el.duration)) { p = once(el, 'durationchange'); el.currentTime = 1e9; await p; }
    var pl = el.play(); if (pl) await pl.catch(function () {}); el.pause();
    await seekEl(el, Math.min(0.1, el.duration / 2));
    return el;
  }
  /* ---- Brouillon ---- */
  function store(name, fn) {
    if (!db) db = new Promise(function (ok, ko) {
      var r = indexedDB.open('kos_montage', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('f'); r.result.createObjectStore('s'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); };
    });
    return db.then(function (d) {
      return new Promise(function (ok, ko) { var t = d.transaction(name, 'readwrite'), q = fn(t.objectStore(name)); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { ko(t.error); }; });
    }).catch(function (e) { globalThis.kErr && globalThis.kErr(e, 'tool-video.js:store'); });
  }
  function bare(c) { var o = Object.assign({}, c); delete o.el; delete o.url; delete o.th; return o; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function state() { return { clips: clips.map(bare), music: music && { fid: music.fid, name: music.name }, fmt: fmt, fit: fit, keepSound: keepSound, musicVol: musicVol, voices: voices.map(function (v) { return { fid: v.fid, at: v.at, dur: v.dur }; }) }; }
  function write() {
    clearTimeout(timer); timer = 0;
    if (!pid || (!clips.length && !music && !meta.xsig)) return Promise.resolve();
    var d = Object.assign(state(), meta, { id: pid, name: pname, th: !meta.cov && clips[0] ? clips[0].th : meta.th });
    d.sig = JSON.stringify(state()); if (d.sig !== meta.sig) d.at = Date.now();
    meta.sig = d.sig; meta.at = d.at; meta.th = d.th;
    return store('s', function (s) { s.put(d, pid); });
  }
  function save() { clearTimeout(timer); timer = setTimeout(write, 600); }
  function blank() { pid = 'p' + uid(); pname = 'Montage du ' + new Date().toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' }); meta = {}; clips = []; music = null; voices = []; shotFor = -1; it = 0; hist = []; sel = -1; cur = 0; local = 0; result = null; }
  function all() { return store('s', function (s) { return s.getAll(); }).then(function (a) { return (a || []).filter(function (d) { return d && d.id; }).sort(function (x, y) { return y.at - x.at; }); }); }
  function getFile(k) { return store('f', function (s) { return s.get(k); }); }
  function mkMusic(file, fid) { var el = new Audio(); el.preload = 'auto'; el.loop = true; el.src = URL.createObjectURL(file); return { el: el, name: file.name, fid: fid }; }
  async function restore() {
    if (restored) return; restored = true;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    /* Brouillon unique du patch 315 : devient le premier montage de la galerie. */
    var old = await store('s', function (s) { return s.get('draft'); });
    if (old) { var id = 'p' + uid(); await store('s', function (s) { s.put(Object.assign(old, { id: id, name: 'Brouillon', at: Date.now() }), id); s.delete('draft'); }); }
    var list = await all();
    if (list.length && !clips.length) await open(list[0]); else if (!pid) blank();
  }
  async function open(d) {
    stop(); await (timer ? write() : null); blank(); busy = true; ui();
    pid = d.id; pname = d.name; meta = { at: d.at, sig: d.sig, xsig: d.xsig, th: d.th, cov: d.cov };
    fmt = d.fmt; fit = d.fit; keepSound = d.keepSound; musicVol = d.musicVol; $('fmt').value = fmt; $('fit').value = fit;
    var done = {};
    for (var i = 0; i < d.clips.length; i++) {
      var o = d.clips[i], f = await getFile(o.fid);
      if (!f) continue;
      var c = done[o.fid] ? await copy(done[o.fid]) : await load(f, o.fid);
      if (c) { done[o.fid] = c; Object.assign(c, o);
        if (!o.items) c.items = o.text ? [{ s: o.text, x: 0.5, y: +o.pos, size: o.tsize || '14', color: o.color || '#ffffff', band: o.band || '0', st: 0 }] : [];
        clips.push(c); }
    }
    if (d.music) { var m = await getFile(d.music.fid); if (m) music = mkMusic(m, d.music.fid); }
    for (var j = 0; j < (d.voices || []).length; j++) { var w = d.voices[j], vf = await getFile(w.fid); if (vf) voices.push(mkVoice(vf, w.fid, w.at, w.dur)); }
    busy = false; sel = clips.length ? 0 : -1; size(); changed();
  }
  /* ---- Galerie ---- */
  async function gallery(on) {
    stop(); gal = on; var box = $('gal');
    urls.forEach(URL.revokeObjectURL); urls = []; box.textContent = '';
    box.hidden = !on; $('main').hidden = on;
    root.querySelector('[data-v="gal"]').textContent = on ? '‹ Retour au montage' : '🎞 Mes vidéos';
    if (!on) return;
    await write(); var list = await all(); if (!gal) return;
    if (!list.length) box.textContent = 'Aucune vidéo pour le moment.';
    list.forEach(function (d) {
      var e = document.createElement('div'); e.className = 'vd-card'; e.dataset.id = d.id;
      var img = new Image(); img.alt = ''; if (d.th) img.src = d.th;
      var info = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small');
      b.textContent = d.name; s.textContent = !d.xsig ? 'Brouillon' : d.xsig === d.sig ? 'Exportée ✔' : 'Modifiée depuis l’export';
      info.append(b, document.createElement('br'), s);
      var r1 = document.createElement('div'), r2 = document.createElement('div'); r1.className = r2.className = 'vd-row';
      function btn(row, g, label) { var x = document.createElement('button'); x.type = 'button'; x.dataset.g = g; x.textContent = label; row.appendChild(x); }
      btn(r1, 'edit', 'Modifier'); btn(r1, 'name', 'Renommer'); btn(r1, 'del', '🗑');
      e.append(img, info, r1);
      if (d.xsig) { btn(r2, 'see', '▶ Voir'); btn(r2, 'share', 'Partager'); btn(r2, 'ig', 'Instagram'); if (d.fmt === 'yt' || d.fmt === '16:9') btn(r2, 'thumb', '🖼 Miniature'); e.appendChild(r2); }
      box.appendChild(e);
    });
  }
  async function galAct(g, card) {
    var id = card.dataset.id, d = await store('s', function (s) { return s.get(id); }); if (!d) return;
    if (g === 'edit') { await gallery(false); if (id !== pid) await open(d); return; }
    if (g === 'name') {
      var n = window.prompt('Nom de la vidéo', d.name); if (!n) return;
      d.name = n.slice(0, 60); if (id === pid) pname = d.name;
      await store('s', function (s) { s.put(d, id); }); return gallery(true);
    }
    if (g === 'del') {
      if (!window.confirm('Supprimer « ' + d.name + ' » ?')) return;
      await store('s', function (s) { s.delete(id); });
      if (id === pid) { blank(); changed(); }
      var used = {}; (await all()).concat([state()]).forEach(function (p) { p.clips.forEach(function (c) { used[c.fid] = 1; }); if (p.music) used[p.music.fid] = 1; (p.voices || []).forEach(function (w) { used[w.fid] = 1; }); });
      var gone = d.clips.map(function (c) { return c.fid; }).concat(d.music ? [d.music.fid] : [], (d.voices || []).map(function (w) { return w.fid; })).filter(function (k) { return !used[k]; }).concat(['x_' + id, 'c_' + id]);
      await store('f', function (s) { gone.forEach(function (k) { s.delete(k); }); });
      return gallery(true);
    }
    /* Patch 336 : la couverture sert de miniature YouTube. */
    if (g === 'thumb') {
      var img = await getFile('c_' + id); if (!img) return B.toast('Choisis d’abord une couverture.');
      var th = new File([img], 'miniature.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [th] })) return navigator.share({ files: [th] }).catch(function () {});
      var l = document.createElement('a'); l.href = URL.createObjectURL(th); l.download = th.name; urls.push(l.href); l.click(); return;
    }
    var file = await getFile('x_' + id); if (!file) return B.toast('Vidéo introuvable : exporte à nouveau.');
    if (g === 'see') { var v = card.querySelector('video') || card.appendChild(document.createElement('video')); v.controls = v.playsInline = true; if (!v.src) { v.src = URL.createObjectURL(file); urls.push(v.src); } var p = v.play(); if (p) p.catch(function () {}); }
    if (g === 'share') { result = file; share(); }
    if (g === 'ig') toInstagram(id, d.name);
  }
  /* L'outil Photos Instagram est chargé au besoin ; le post garde la couverture et l'identifiant de la vidéo. */
  async function toInstagram(id, name) {
    try {
      if (!window.Photos) await new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = 'tool-photos.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
      var img = await getFile('c_' + id);
      B.toast(await window.Photos.addVideo(img, id, name) ? 'Ajoutée à Photos Instagram ✔' : 'Déjà dans Photos Instagram (couverture à jour).');
    } catch (e) { globalThis.kErr && globalThis.kErr(e, 'tool-video.js:ig'); B.toast('Envoi vers Instagram impossible.'); }
  }
  function setCover() {
    cur = sel; clean = true; draw();
    cv.toBlob(async function (b) {
      if (!b) return;
      var t = document.createElement('canvas'); t.width = 144; t.height = Math.round(144 * cv.height / cv.width); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height);
      var id = pid; await store('f', function (s) { s.put(b, 'c_' + id); });
      meta.cov = true; meta.th = t.toDataURL('image/jpeg', 0.7); await write(); B.toast('Couverture choisie ✔');
    }, 'image/jpeg', 0.9);
    clean = false; draw();
  }
  function mkCover() { cover = 1; cv.toBlob(function (b) { cover = b; }, 'image/jpeg', 0.9); }
  /* Chaque morceau a son propre lecteur, pour un enchaînement sans accroc. */
  async function copy(c) {
    var b = Object.assign({}, c);
    if (c.video) try { b.el = await mkVideo(c.url); } catch (e) { globalThis.kErr && globalThis.kErr(e, 'tool-video.js:copy'); }
    return b;
  }
  function snap() { hist.push(clips.map(function (c) { return Object.assign({}, c); })); if (hist.length > 30) hist.shift(); }
  function undo() { if (!hist.length) return B.toast('Rien à annuler.'); clips = hist.pop(); if (sel < 0 && clips.length) sel = 0; changed(); }
  async function reset() { stop(); await write(); blank(); changed(); B.toast('L’ancien montage est dans « Mes vidéos ».'); }
  async function add(files) {
    stop(); snap(); busy = true; ui();
    for (var i = 0; i < files.length; i++) { var c = await load(files[i]); if (c) clips.push(c); }
    busy = false; if (sel < 0 && clips.length) sel = 0;
    changed();
  }
  async function split() {
    var c = clips[cur];
    if (!c || local < 0.2 || len(c) - local < 0.2) return B.toast('Place le curseur au milieu d’un clip.');
    var at = c.in + local * c.speed; snap(); busy = true; ui();
    var a = Object.assign({}, c), b = await copy(c); busy = false;
    a.out = at; b.in = at; clips.splice(cur, 1, a, b); sel = cur + 1; changed();
  }
  async function duplicate() {
    var c = clips[sel]; if (!c) return;
    snap(); busy = true; ui(); var b = await copy(c); busy = false; clips.splice(++sel, 0, b); changed();
  }

  /* ---- Interface ---- */
  function ui() {
    var c = clips[sel], strip = $('strip'); strip.textContent = '';
    clips.forEach(function (k, i) {
      var b = document.createElement('button'), s = document.createElement('span');
      b.type = 'button'; b.className = i === sel ? 'on' : ''; b.style.backgroundImage = 'url(' + k.th + ')'; b.setAttribute('aria-label', 'Clip ' + (i + 1));
      s.textContent = len(k).toFixed(1) + ' s'; b.appendChild(s);
      b.onclick = function () { if (busy) return; stop(); sel = i; ui(); go(i, 0); };
      strip.appendChild(b);
    });
    $('edit').hidden = !c;
    if (c) {
      $('trim').hidden = !c.video; $('photo').hidden = c.video;
      $('in').max = $('out').max = c.max; $('in').value = c.in; $('out').value = c.out; $('inL').textContent = fm(c.in); $('outL').textContent = fm(c.out);
      it = Math.max(0, Math.min(it, c.items.length - 1));
      var o = c.items[it], ly = $('layer'); ly.textContent = '';
      c.items.forEach(function (x, i) { ly.add(new Option((i + 1) + '. ' + (x.s.slice(0, 24) || 'Texte vide'), i)); });
      ly.hidden = c.items.length < 2; ly.value = it;
      $('text').value = o ? o.s : ''; ['size', 'color', 'band', 'font'].forEach(function (r) { $(r).value = o && o[r] != null ? o[r] : $(r).options[r === 'size' ? 1 : 0].value; });
      $('dur').value = len(c); $('durL').textContent = len(c).toFixed(1) + ' s';
      ['speed', 'vol', 'look', 'anim'].forEach(function (r) { $(r).value = c[r]; });
      $('volL').textContent = Math.round(c.vol * 100) + ' %';
      ['flip', 'fade', 'cross'].forEach(function (v) { root.querySelector('[data-v="' + v + '"]').classList.toggle('sel', c[v]); });
    }
    $('mark').value = mark.s; $('markpos').value = mark.pos;
    $('mvol').value = musicVol; $('mvolL').textContent = Math.round(musicVol * 100) + ' %';
    root.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.dataset.pane !== tab; });
    root.querySelectorAll('[data-vtab]').forEach(function (b) { b.classList.toggle('sel', b.dataset.vtab === tab); });
    root.querySelector('[data-v="sound"]').textContent = keepSound ? '🔊 Son des clips' : '🔇 Clips muets';
    $('musicL').textContent = music ? '♫ ' + music.name.slice(0, 16) + ' ✕' : '♫ Musique';
    cv.classList.toggle('drag', canDrag());
    $('beat').hidden = !beat; root.querySelector('[data-v="beat"]').hidden = !!beat;
    root.querySelector('[data-v="tap"]').textContent = beat ? '👏 Tap (' + beat.taps.length + ' / ' + clips.length + ')' : '👏 Tap';
    root.querySelector('[data-v="guide"]').classList.toggle('sel', guide);
    root.querySelector('[data-v="voice"]').textContent = mic ? '⏹ Arrêter' : '🎙 Voix off';
    root.querySelector('[data-v="vdel"]').hidden = root.querySelector('[data-v="slast"]').hidden = !voices.length;
    $('sounds').textContent = voices.length ? 'Sons et voix placés à : ' + voices.map(function (v) { return fm(v.at); }).join(' · ') : '';
    root.querySelectorAll('button,input,select').forEach(function (e) { e.disabled = (busy && !(rec && e.dataset.v === 'export')) || (!!mic && e.dataset.v !== 'voice') || (!!beat && ['tap', 'beatok', 'beatx'].indexOf(e.dataset.v) < 0); });
    root.querySelector('[data-v="export"]').textContent = rec ? 'Annuler l’export' : busy ? 'Patiente…' : 'Exporter la vidéo';
    if (!clips.length) root.querySelector('[data-v="export"]').disabled = true;
    root.querySelector('[data-v="share"]').hidden = !result;
  }
  function changed() {
    result = null;
    if (sel >= clips.length) sel = clips.length - 1;
    if (cur >= clips.length) cur = Math.max(0, clips.length - 1);
    ui(); save();
    if (clips.length) go(Math.max(0, sel), 0); else { local = 0; draw(); clock(); }
  }
  function size() { cv.width = FMT[fmt][0]; cv.height = FMT[fmt][1]; draw(); }

  /* ---- Export (en temps réel) ---- */
  async function exportVideo() {
    if (rec) return finish(true);
    if (!window.MediaRecorder || !cv.captureStream) return B.toast('Export impossible avec ce navigateur.');
    stop(); audio();
    var type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(function (t) { return MediaRecorder.isTypeSupported(t); });
    var stream = cv.captureStream(30), chunks = [];
    if (dest) dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
    try { rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: cv.width * cv.height > 1e6 ? 10e6 : 6e6 } : {}); }
    catch (e) { return B.toast('Export impossible avec ce navigateur.'); }
    draw();
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      stream.getVideoTracks().forEach(function (t) { t.stop(); });
      if (!rec.cancel) { var m = (rec.mimeType || type || 'video/webm').split(';')[0]; result = new File(chunks, 'montage.' + (m.indexOf('mp4') > 0 ? 'mp4' : 'webm'), { type: m }); keepExport(result); }
      rec = null; busy = false; if (wake) wake.release().catch(function () {}); wake = null; ui();
    };
    result = null; cover = null; busy = true; cur = 0; local = 0; ui();
    await write();
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }, function () {});
    B.toast('Export en cours : garde l’écran ouvert.');
    playing = true; var r = rec;
    r.start(1000); r.pause();
    await go(0, 0); requestAnimationFrame(tick);
  }
  async function keepExport(file) {
    if (!cover || cover === 1) await new Promise(function (ok) { cv.toBlob(function (b) { cover = b; ok(); }, 'image/jpeg', 0.9); });
    var id = pid, img = (meta.cov && await getFile('c_' + id)) || cover;
    await store('f', function (s) { s.put(file, 'x_' + id); s.put(img, 'c_' + id); });
    var ok = await getFile('x_' + id);
    if (ok) { meta.xsig = JSON.stringify(state()); await write(); }
    B.toast(ok ? 'Vidéo prête ✔ (dans Mes vidéos)' : 'Vidéo prête, mais pas assez de place pour la galerie.');
  }
  function finish(cancel) { if (!rec) return; var r = rec; r.cancel = !!cancel; stop(); if (r.state !== 'inactive') r.stop(); }
  function share() {
    if (!result) return;
    if (navigator.canShare && navigator.canShare({ files: [result] })) return navigator.share({ files: [result] }).catch(function (e) { if (e.name !== 'AbortError') download(); });
    download();
  }
  function download() { var a = document.createElement('a'); a.href = URL.createObjectURL(result); a.download = result.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }

  root.addEventListener('click', function (e) {
    var gb = e.target.closest('button[data-g]'); if (gb) return galAct(gb.dataset.g, gb.closest('.vd-card'));
    var tb = e.target.closest('[data-vtab]'); if (tb) { tab = tb.dataset.vtab; return ui(); }
    var b = e.target.closest('[data-v]'); if (!b) return;
    var v = b.dataset.v;
    if (v === 'gal') { if (!busy) gallery(!gal); return; }
    if (v === 'export') return exportVideo();
    if (busy || (mic && v !== 'voice')) return;
    if (beat) { if (v === 'tap') beatTap(); else if (v === 'beatok') beatEnd(true); else if (v === 'beatx') beatEnd(false); return; }
    if (v === 'beat') return beatStart();
    if (v === 'share') return share();
    if (v === 'play') return playing ? stop() : play();
    if (v === 'sound') { keepSound = !keepSound; stop(); return changed(); }
    stop();
    if (v === 'undo') return undo();
    if (v === 'quick') { $('quick').hidden = !$('quick').hidden; return; }
    if (v === 'qgo') return express();
    if (v === 'first') { $('first').hidden = !$('first').hidden; return; }
    if (v === 'fgo') return firstReel();
    if (v === 'guide') { guide = !guide; if (guide && fmt !== '9:16') B.toast('Repères visibles en 9:16.'); ui(); return draw(); }
    if (v === 'voice') return voice();
    if (v === 'vdel') { voices = []; return changed(); }
    if (v === 'sfx') { if (clips.length) addSound(wav(b.dataset.s), SFX[b.dataset.s]); return; }
    if (v === 'slast') { voices = voices.slice(0, -1); result = null; ui(); return save(); }
    if (v === 'tpl') return templates();
    if (v === 'ba' || v === 'prog') return build(v);
    if (v === 'addt') return addLayer('Texte', false);
    if (v === 'stick') return addLayer(b.dataset.s, true);
    if (v === 'cover') return setCover();
    if (v === 'new') return reset();
    if (v === 'split') return split();
    if (v === 'dup') return duplicate();
    var c = clips[sel]; if (!c) return;
    var j = sel + (v === 'left' ? -1 : 1);
    if ((v === 'left' || v === 'right') && (j < 0 || j >= clips.length)) return;
    snap();
    if (v === 'del') clips.splice(sel, 1);
    else if (v === 'rot') c.rot = (c.rot + 90) % 360;
    else if (v === 'flip' || v === 'fade' || v === 'cross') c[v] = !c[v];
    else if (v === 'delt') c.items = c.items.filter(function (o, i) { return i !== it; });
    else if (v === 'all') { clips.forEach(function (k) { k.look = c.look; k.fade = c.fade; k.cross = c.cross; }); B.toast('Appliqué à tous les clips.'); }
    else { clips[sel] = clips[j]; clips[j] = c; sel = j; }
    changed();
  });
  root.addEventListener('input', function (e) {
    var r = e.target.dataset.r, v = e.target.value, c = clips[sel];
    if (r === 'seek') { stop(); var t = +v, i = 0; while (i < clips.length - 1 && t >= len(clips[i])) t -= len(clips[i++]); sel = i; ui(); return go(i, t); }
    if (r === 'fmt') { fmt = v; result = null; size(); save(); return ui(); }
    if (r === 'mark' || r === 'markpos') {
      mark[r === 'mark' ? 's' : 'pos'] = v;
      try { localStorage.setItem('carnet.filigrane', JSON.stringify(mark)); } catch (er) { globalThis.kErr && globalThis.kErr(er, 'tool-video.js:mark'); }
      result = null; root.querySelector('[data-v="share"]').hidden = true; return draw();
    }
    if (r === 'mvol') { musicVol = +v; result = null; if (music) volume(music.el, musicVol); save(); return ui(); }
    if (r === 'fit') { fit = v; result = null; draw(); save(); return ui(); }
    if (!c) return;
    if (r === 'layer') { it = +v; return ui(); }
    if (['text', 'size', 'color', 'band', 'font'].indexOf(r) >= 0) {
      stop(); cur = sel;
      if (!c.items.length) { if (r !== 'text') return; c.items = [layer('', false)]; it = 0; }
      edit(c, it, r === 'text' ? { s: v } : (function () { var p = {}; p[r] = v; return p; })());
      result = null; root.querySelector('[data-v="share"]').hidden = true; save(); draw(); if (r === 'font') loadFonts(); cv.classList.toggle('drag', canDrag()); return;
    }
    if (['look', 'anim', 'vol', 'speed'].indexOf(r) >= 0) {
      stop(); c[r] = r === 'vol' || r === 'speed' ? +v : v; result = null; root.querySelector('[data-v="share"]').hidden = true; save();
      $('volL').textContent = Math.round(c.vol * 100) + ' %';
      if (r === 'speed') return changed();
      cur = sel; return draw();
    }
    if (r === 'in' || r === 'out' || r === 'dur') {
      stop(); result = null;
      if (r === 'in') c.in = Math.min(+v, c.out - 0.2); else if (r === 'out') c.out = Math.max(+v, c.in + 0.2); else c.out = c.in + +v;
      save();
      $('inL').textContent = fm(c.in); $('outL').textContent = fm(c.out); $('durL').textContent = len(c).toFixed(1) + ' s';
      go(sel, r === 'out' ? Math.max(0, len(c) - 0.05) : 0);
    }
  });
  root.addEventListener('pointerdown', function (e) { if (/^(in|out|dur|speed|look|anim)$/.test(e.target.dataset.r)) snap(); });
  cv.addEventListener('pointerdown', function (e) {
    if (!canDrag()) return;
    stop(); cur = sel; draw();
    var c = clips[sel], p = point(e), x = p[0] * cv.width, y = p[1] * cv.height;
    for (var i = c.items.length - 1; i >= 0; i--) {
      var o = c.items[i], b = o.box;
      if (b && x > b[0] - 20 && x < b[0] + b[2] + 20 && y > b[1] - 20 && y < b[1] + b[3] + 20) {
        snap(); it = i; drag = { dx: o.x - p[0], dy: o.y - p[1] }; cv.setPointerCapture(e.pointerId); return ui();
      }
    }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var p = point(e), lim = function (n) { return Math.min(0.95, Math.max(0.05, n)); };
    edit(clips[sel], it, { x: lim(p[0] + drag.dx), y: lim(p[1] + drag.dy) }); draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { if (drag) { drag = null; changed(); } }); });
  root.addEventListener('change', function (e) {
    var r = e.target.dataset.r;
    if (mic || beat) return;
    if (e.target.dataset.q) { quick[e.target.dataset.q] = Array.from(e.target.files); e.target.value = ''; return quickLabels(); }
    var n = e.target.dataset.f;
    if (n) { if (e.target.files[0]) { first[n] = e.target.files[0]; $('f' + n + 'L').textContent = '✔ Plan ajouté (toucher pour changer)'; } e.target.value = ''; return; }
    if (r === 'sfxfile') { var own = e.target.files[0]; e.target.value = ''; if (own) { stop(); ownSound(own); } return; }
    if (r === 'add') { var f = Array.from(e.target.files); e.target.value = ''; add(f); }
    else if (r === 'music' && e.target.files[0]) {
      stop(); var file = e.target.files[0], fid = 'm' + Date.now().toString(36); store('f', function (s) { s.put(file, fid); });
      music = mkMusic(file, fid); e.target.value = ''; changed();
    } else if (r === 'in' || r === 'out' || r === 'dur') ui();
  });
  /* Toucher « Musique ✕ » retire la musique au lieu d'ouvrir le sélecteur. */
  $('music').addEventListener('click', function (e) { if (music) { e.preventDefault(); stop(); music = null; changed(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (mic) stop(); if (rec) { finish(true); B.toast('Export interrompu : garde l’appli ouverte.'); } else if (playing || beat) stop(); } });

  function mount() {
    var h = document.getElementById('vdHost');
    if (h && root.parentNode !== h) { h.textContent = ''; h.appendChild(root); size(); ui(); clock(); restore().then(loadFonts); }
  }
  /* Page quittée : on arrête le son et l'export. */
  setInterval(function () { if (!root.isConnected) { if (rec) finish(true); else if (playing || mic || beat) stop(); } }, 500);

  window.Montage = { view: function () { setTimeout(mount, 0); return '<div id="vdHost"></div>'; } };
})();
