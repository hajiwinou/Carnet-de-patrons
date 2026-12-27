/* Outil « Montage vidéo » (patch 314, options : patch 315), chargé à la première ouverture par app.js (viewToolVideo).
   Tout reste sur l'appareil. Le brouillon est gardé dans sa propre base IndexedDB « kos_montage »
   (hors sauvegardes Dropbox, les vidéos sont trop lourdes).
   L'interface est un seul nœud DOM, replacé à chaque rendu de la page (l'état est ainsi conservé). Classes « vd- ». */
(function () {
  var B = window.AtelierBridge || { toast: function () {} };
  var FMT = { '9:16': [720, 1280], '4:5': [720, 900], '1:1': [720, 720], '16:9': [1280, 720] };
  var clips = [], sel = -1, fmt = '9:16', fit = 'cover', music = null, keepSound = true;
  var cur = 0, local = 0, playing = false, busy = false, seeking = false, last = 0, rec = null, result = null, wake = null;
  var ac = null, out = null, dest = null, musicVol = 0.8, tab = 'clip', hist = [], db = null, timer = 0, restored = false;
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
    '.vd label.vd-l{font-size:14px;display:block}.vd [hidden]{display:none!important}.vd button.sel{border:2px solid var(--accent,#a4506a);font-weight:700}';
  document.head.appendChild(css);

  var root = document.createElement('div'); root.className = 'vd';
  root.innerHTML = '<canvas></canvas>' +
    '<div class="vd-row"><button type="button" data-v="play" aria-label="Lecture ou pause">▶</button><small data-r="time"></small></div>' +
    '<input type="range" data-r="seek" min="0" step="0.05" value="0" aria-label="Position">' +
    '<div class="vd-strip" data-r="strip"></div>' +
    '<label class="vd-file vd-main">＋ Vidéos / photos<input type="file" data-r="add" accept="video/*,image/*" multiple></label>' +
    '<div class="vd" data-r="edit"><div class="vd-row"><button type="button" data-vtab="clip">Clip</button><button type="button" data-vtab="style">Style</button><button type="button" data-vtab="text">Texte</button><button type="button" data-vtab="son">Son</button></div><div class="vd" data-pane="clip"><div class="vd-row"><button type="button" data-v="left" aria-label="Déplacer avant">◀</button><button type="button" data-v="right" aria-label="Déplacer après">▶</button><button type="button" data-v="split">✂</button><button type="button" data-v="dup" aria-label="Dupliquer">⧉</button><button type="button" data-v="del" aria-label="Supprimer">🗑</button></div><div data-r="trim"><label class="vd-l">Début <b data-r="inL"></b><input type="range" data-r="in" min="0" max="1" step="0.1"></label><label class="vd-l">Fin <b data-r="outL"></b><input type="range" data-r="out" min="0" max="1" step="0.1"></label><label class="vd-l">Vitesse<select data-r="speed"><option value="0.25">×0,25 (ralenti)</option><option value="0.5">×0,5</option><option value="1">Normale</option><option value="1.5">×1,5</option><option value="2">×2</option><option value="3">×3 (accéléré)</option></select></label></div><label class="vd-l" data-r="photo">Durée de la photo <b data-r="durL"></b><input type="range" data-r="dur" min="1" max="10" step="0.5"></label></div><div class="vd" data-pane="style"><div class="vd-row"><label class="vd-l">Filtre<select data-r="look"><option value="none">Aucun</option><option value="nb">Noir et blanc</option><option value="chaud">Chaud</option><option value="froid">Froid</option><option value="vintage">Vintage</option><option value="clair">Clair</option><option value="sombre">Sombre</option></select></label><label class="vd-l">Mouvement<select data-r="anim"><option value="none">Fixe</option><option value="in">Zoom avant</option><option value="outz">Zoom arrière</option></select></label></div><div class="vd-row"><button type="button" data-v="rot">⟳ Tourner</button><button type="button" data-v="flip">⇋ Miroir</button><button type="button" data-v="fade">Fondu</button></div><button type="button" data-v="all">Appliquer filtre et fondu à tous</button></div><div class="vd" data-pane="text"><input type="text" data-r="text" placeholder="Texte sur ce clip" aria-label="Texte sur ce clip"><div class="vd-row"><label class="vd-l">Position<select data-r="pos"><option value="0.12">Haut</option><option value="0.5">Milieu</option><option value="0.82">Bas</option></select></label><label class="vd-l">Taille<select data-r="tsize"><option value="20">Petit</option><option value="14">Moyen</option><option value="9">Grand</option></select></label></div><div class="vd-row"><label class="vd-l">Couleur<select data-r="color"><option value="#ffffff">Blanc</option><option value="#000000">Noir</option><option value="#ffd84d">Jaune</option><option value="#ff8fb8">Rose</option><option value="#7fd8ff">Bleu</option></select></label><label class="vd-l">Style<select data-r="band"><option value="0">Contour</option><option value="1">Bandeau</option></select></label></div></div><div class="vd" data-pane="son"><label class="vd-l">Volume de ce clip <b data-r="volL"></b><input type="range" data-r="vol" min="0" max="1" step="0.05"></label><div class="vd-row"><label class="vd-file"><span data-r="musicL">♫ Musique</span><input type="file" data-r="music" accept="audio/*"></label><button type="button" data-v="sound"></button></div><label class="vd-l">Volume de la musique <b data-r="mvolL"></b><input type="range" data-r="mvol" min="0" max="1" step="0.05"></label></div></div><div class="vd-row"><select data-r="fmt" aria-label="Format"><option>9:16</option><option>4:5</option><option>1:1</option><option>16:9</option></select><select data-r="fit" aria-label="Cadrage"><option value="cover">Remplir</option><option value="contain">Entier</option></select></div><div class="vd-row"><button type="button" data-v="undo">↶ Annuler</button><button type="button" data-v="new">Nouveau</button></div>' +
    '<button type="button" class="vd-main" data-v="export">Exporter la vidéo</button>' +
    '<button type="button" class="vd-main" data-v="share" hidden>Enregistrer / partager</button>';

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
    clips.map(function (c) { return c.el; }).concat(music ? [music.el] : []).forEach(function (el) {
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
    text(c, W, H);
    if (c.fade && playing) { var t = Math.min(local, len(c) - local); if (t < 0.4) { cx.fillStyle = 'rgba(0,0,0,' + (1 - Math.max(0, t) / 0.4) + ')'; cx.fillRect(0, 0, W, H); } }
  }
  function text(c, W, H) {
    if (!c.text) return;
    var size = Math.round(W / c.tsize), lines = [], line = '';
    cx.font = '700 ' + size + 'px system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    c.text.split(/\s+/).forEach(function (word) {
      var t = line ? line + ' ' + word : word;
      if (line && cx.measureText(t).width > W * 0.88) { lines.push(line); line = word; } else line = t;
    });
    lines.push(line);
    cx.lineJoin = 'round'; cx.lineWidth = size / 5; cx.strokeStyle = c.color === '#000000' ? '#fff' : '#000';
    lines.forEach(function (l, i) { var y = H * c.pos + (i - (lines.length - 1) / 2) * size * 1.2; if (+c.band) { var bw = Math.min(W * 0.94, cx.measureText(l).width + size * 0.6); cx.fillStyle = c.color === '#000000' ? '#fffc' : '#000a'; cx.fillRect((W - bw) / 2, y - size * 0.6, bw, size * 1.2); }
      else cx.strokeText(l, W / 2, y, W * 0.94);
      cx.fillStyle = c.color; cx.fillText(l, W / 2, y, W * 0.94); });
  }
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
  function pauseAll() { clips.forEach(function (c) { if (c.video) c.el.pause(); }); if (music) music.el.pause(); }
  /* Place la tête de lecture ; pendant l'export l'enregistrement attend que l'image soit prête. */
  async function go(i, t) {
    seeking = true; pauseAll(); if (rec && rec.state === 'recording') rec.pause();
    cur = i; local = t; var c = clips[i];
    if (c && c.video) await seekEl(c.el, c.in + t * c.speed);
    if (music && playing) await seekEl(music.el, (start(i) + t) % (music.el.duration || 1));
    if (playing && c) {
      if (c.video) { c.el.playbackRate = c.speed; volume(c.el, keepSound ? c.vol : 0); await c.el.play().catch(function () {}); }
      if (music) { volume(music.el, musicVol); music.el.play().catch(function () {}); }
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
    draw(); clock();
  }
  async function play() {
    if (!clips.length) return;
    audio(); playing = true; root.querySelector('[data-v="play"]').textContent = '❚❚';
    if (start(cur) + local >= total() - 0.1) { cur = 0; local = 0; }
    await go(cur, local); requestAnimationFrame(tick);
  }
  function stop() { playing = false; pauseAll(); root.querySelector('[data-v="play"]').textContent = '▶'; draw(); clock(); }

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
    if (!fid) { fid = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); store('f', function (s) { s.put(file, fid); }); }
    return { fid: fid, el: el, url: url, video: video, max: d, in: 0, out: d, th: t.toDataURL('image/jpeg', 0.7), text: '', pos: '0.82', tsize: '14', color: '#ffffff', band: '0', speed: 1, vol: 1, look: 'none', anim: 'none', rot: 0, flip: false, fade: false };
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
  function save() {
    clearTimeout(timer);
    timer = setTimeout(function () { store('s', function (s) { s.put({ clips: clips.map(bare), music: music && { fid: music.fid, name: music.name }, fmt: fmt, fit: fit, keepSound: keepSound, musicVol: musicVol }, 'draft'); }); }, 600);
  }
  function mkMusic(file, fid) { var el = new Audio(); el.preload = 'auto'; el.loop = true; el.src = URL.createObjectURL(file); return { el: el, name: file.name, fid: fid }; }
  async function restore() {
    if (restored) return; restored = true;
    var d = await store('s', function (s) { return s.get('draft'); });
    if (!d || clips.length) return;
    busy = true; ui();
    fmt = d.fmt; fit = d.fit; keepSound = d.keepSound; musicVol = d.musicVol; $('fmt').value = fmt; $('fit').value = fit;
    var done = {};
    for (var i = 0; i < d.clips.length; i++) {
      var o = d.clips[i], f = await store('f', function (s) { return s.get(o.fid); });
      if (!f) continue;
      var c = done[o.fid] ? await copy(done[o.fid]) : await load(f, o.fid);
      if (c) { done[o.fid] = c; clips.push(Object.assign(c, o)); }
    }
    if (d.music) { var m = await store('f', function (s) { return s.get(d.music.fid); }); if (m) music = mkMusic(m, d.music.fid); }
    busy = false; sel = clips.length ? 0 : -1; size(); changed();
  }
  /* Chaque morceau a son propre lecteur, pour un enchaînement sans accroc. */
  async function copy(c) {
    var b = Object.assign({}, c);
    if (c.video) try { b.el = await mkVideo(c.url); } catch (e) { globalThis.kErr && globalThis.kErr(e, 'tool-video.js:copy'); }
    return b;
  }
  function snap() { hist.push(clips.map(function (c) { return Object.assign({}, c); })); if (hist.length > 30) hist.shift(); }
  function undo() { if (!hist.length) return B.toast('Rien à annuler.'); clips = hist.pop(); if (sel < 0 && clips.length) sel = 0; changed(); }
  function reset() {
    if (!window.confirm('Effacer ce montage et recommencer ?')) return;
    clips.forEach(function (c) { URL.revokeObjectURL(c.url); }); clips = []; hist = []; music = null; sel = -1;
    store('f', function (s) { s.clear(); }); changed();
  }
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
      $('dur').value = len(c); $('durL').textContent = len(c).toFixed(1) + ' s';
      ['text', 'pos', 'tsize', 'color', 'band', 'speed', 'vol', 'look', 'anim'].forEach(function (r) { $(r).value = c[r]; });
      $('volL').textContent = Math.round(c.vol * 100) + ' %';
      ['flip', 'fade'].forEach(function (v) { root.querySelector('[data-v="' + v + '"]').classList.toggle('sel', c[v]); });
    }
    $('mvol').value = musicVol; $('mvolL').textContent = Math.round(musicVol * 100) + ' %';
    root.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.dataset.pane !== tab; });
    root.querySelectorAll('[data-vtab]').forEach(function (b) { b.classList.toggle('sel', b.dataset.vtab === tab); });
    root.querySelector('[data-v="sound"]').textContent = keepSound ? '🔊 Son des clips' : '🔇 Clips muets';
    $('musicL').textContent = music ? '♫ ' + music.name.slice(0, 16) + ' ✕' : '♫ Musique';
    root.querySelectorAll('button,input,select').forEach(function (e) { e.disabled = busy && !(rec && e.dataset.v === 'export'); });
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
    try { rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 6e6 } : {}); }
    catch (e) { return B.toast('Export impossible avec ce navigateur.'); }
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      stream.getVideoTracks().forEach(function (t) { t.stop(); });
      if (!rec.cancel) { var m = (rec.mimeType || type || 'video/webm').split(';')[0]; result = new File(chunks, 'montage.' + (m.indexOf('mp4') > 0 ? 'mp4' : 'webm'), { type: m }); B.toast('Vidéo prête ✔'); }
      rec = null; busy = false; if (wake) wake.release().catch(function () {}); wake = null; ui();
    };
    result = null; busy = true; cur = 0; local = 0; ui();
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }, function () {});
    B.toast('Export en cours : garde l’écran ouvert.');
    playing = true; var r = rec;
    r.start(1000); r.pause();
    await go(0, 0); requestAnimationFrame(tick);
  }
  function finish(cancel) { if (!rec) return; var r = rec; r.cancel = !!cancel; stop(); if (r.state !== 'inactive') r.stop(); }
  function share() {
    if (!result) return;
    if (navigator.canShare && navigator.canShare({ files: [result] })) return navigator.share({ files: [result] }).catch(function (e) { if (e.name !== 'AbortError') download(); });
    download();
  }
  function download() { var a = document.createElement('a'); a.href = URL.createObjectURL(result); a.download = result.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }

  root.addEventListener('click', function (e) {
    var tb = e.target.closest('[data-vtab]'); if (tb) { tab = tb.dataset.vtab; return ui(); }
    var b = e.target.closest('[data-v]'); if (!b) return;
    var v = b.dataset.v;
    if (v === 'export') return exportVideo();
    if (busy) return;
    if (v === 'share') return share();
    if (v === 'play') return playing ? stop() : play();
    if (v === 'sound') { keepSound = !keepSound; stop(); return changed(); }
    stop();
    if (v === 'undo') return undo();
    if (v === 'new') return reset();
    if (v === 'split') return split();
    if (v === 'dup') return duplicate();
    var c = clips[sel]; if (!c) return;
    var j = sel + (v === 'left' ? -1 : 1);
    if ((v === 'left' || v === 'right') && (j < 0 || j >= clips.length)) return;
    snap();
    if (v === 'del') clips.splice(sel, 1);
    else if (v === 'rot') c.rot = (c.rot + 90) % 360;
    else if (v === 'flip' || v === 'fade') c[v] = !c[v];
    else if (v === 'all') { clips.forEach(function (k) { k.look = c.look; k.fade = c.fade; }); B.toast('Appliqué à tous les clips.'); }
    else { clips[sel] = clips[j]; clips[j] = c; sel = j; }
    changed();
  });
  root.addEventListener('input', function (e) {
    var r = e.target.dataset.r, v = e.target.value, c = clips[sel];
    if (r === 'seek') { stop(); var t = +v, i = 0; while (i < clips.length - 1 && t >= len(clips[i])) t -= len(clips[i++]); sel = i; ui(); return go(i, t); }
    if (r === 'fmt') { fmt = v; result = null; size(); save(); return ui(); }
    if (r === 'mvol') { musicVol = +v; result = null; if (music) volume(music.el, musicVol); save(); return ui(); }
    if (r === 'fit') { fit = v; result = null; draw(); save(); return ui(); }
    if (!c) return;
    if (['text', 'pos', 'tsize', 'color', 'band', 'look', 'anim', 'vol', 'speed'].indexOf(r) >= 0) {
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
  root.addEventListener('change', function (e) {
    var r = e.target.dataset.r;
    if (r === 'add') { var f = Array.from(e.target.files); e.target.value = ''; add(f); }
    else if (r === 'music' && e.target.files[0]) {
      stop(); var file = e.target.files[0], fid = 'm' + Date.now().toString(36); store('f', function (s) { s.put(file, fid); });
      music = mkMusic(file, fid); e.target.value = ''; changed();
    } else if (r === 'in' || r === 'out' || r === 'dur') ui();
  });
  /* Toucher « Musique ✕ » retire la musique au lieu d'ouvrir le sélecteur. */
  $('music').addEventListener('click', function (e) { if (music) { e.preventDefault(); stop(); music = null; changed(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (rec) { finish(true); B.toast('Export interrompu : garde l’appli ouverte.'); } else if (playing) stop(); } });

  function mount() {
    var h = document.getElementById('vdHost');
    if (h && root.parentNode !== h) { h.textContent = ''; h.appendChild(root); size(); ui(); clock(); restore(); }
  }
  /* Page quittée : on arrête le son et l'export. */
  setInterval(function () { if (!root.isConnected) { if (rec) finish(true); else if (playing) stop(); } }, 500);

  window.Montage = { view: function () { setTimeout(mount, 0); return '<div id="vdHost"></div>'; } };
})();
