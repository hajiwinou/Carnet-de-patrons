/* sewingOS : bibliothèque de patrons de couture. Base IndexedDB à part, ne touche pas aux données tricot. */
(function () {
  'use strict';
  var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  var TYPES = ['Haut', 'Robe', 'Jupe', 'Pantalon', 'Veste', 'Accessoire', 'Autre'];
  var STATUS = ['À coudre', 'En cours', 'Cousu'];
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
  var STEPS = ['Imprimer à 100 %', 'Mesurer le carré test (5 × 5 cm)', 'Assembler les planches', 'Couper le tissu', 'Coudre', 'Finitions'];
  var root, list = [], cur = null, tab = 'planches', q = '', filter = 'Tous', db, docs = new Map();

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open() { return db || (db = new Promise(function (ok, ko) { var r = indexedDB.open('sewingOS', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { db = null; ko(r.error); }; })); }
  function store(mode, fn) { return open().then(function (d) { return new Promise(function (ok, ko) { var t = d.transaction('p', mode), r = fn(t.objectStore('p')); t.oncomplete = function () { ok(r.result); }; t.onerror = t.onabort = function () { ko(t.error); }; }); }); }
  function save(p) { return store('readwrite', function (s) { return s.put(p); }).catch(function () { alert('Enregistrement impossible (stockage plein ?).'); }); }
  function script(src) { return new Promise(function (ok, ko) { var e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = ko; document.head.appendChild(e); }); }
  async function pdf(file) {
    if (!docs.has(file.blob)) {
      if (!window.pdfjsLib) await script(CDN + 'pdf.js/3.11.174/pdf.min.js');
      pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + 'pdf.js/3.11.174/pdf.worker.min.js';
      var a = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
      docs.set(file.blob, pdfjsLib.getDocument({ data: await file.blob.arrayBuffer(), cMapUrl: a + 'cmaps/', cMapPacked: true, standardFontDataUrl: a + 'standard_fonts/' }).promise);
    }
    return docs.get(file.blob);
  }
  async function draw(file, n, width) {
    var page = await (await pdf(file)).getPage(n), v = page.getViewport({ scale: 1 });
    v = page.getViewport({ scale: width / v.width });
    var c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
    return c;
  }
  /* Repère les étiquettes A1, B3… pour recomposer le plan d'assemblage */
  async function mapPlates(file) {
    var d = await pdf(file); file.pages = [];
    for (var n = 1; n <= d.numPages; n++) {
      var t = await (await d.getPage(n)).getTextContent();
      var hit = t.items.map(function (i) { return i.str.trim(); }).find(function (s) { return /^[A-H]\d{1,2}$/.test(s); });
      file.pages.push({ n: n, label: hit || '' });
    }
  }

  async function importFiles(files) {
    var pdfs = [], name = '';
    status('Lecture des fichiers…');
    try {
      for (var f of files) {
        if (/\.zip$/i.test(f.name)) {
          if (!window.JSZip) await script(CDN + 'jszip/3.10.1/jszip.min.js');
          name = f.name;
          var z = await JSZip.loadAsync(f);
          for (var e of Object.values(z.files)) {
            var base = e.name.split('/').pop();
            if (!e.dir && /\.pdf$/i.test(base) && base.indexOf('._') !== 0 && e.name.indexOf('__MACOSX') < 0)
              pdfs.push({ name: base, blob: new Blob([await e.async('arraybuffer')], { type: 'application/pdf' }) });
          }
        } else if (/\.pdf$/i.test(f.name) && f.name.indexOf('._') !== 0) pdfs.push({ name: f.name, blob: f });
      }
      if (!pdfs.length) return status('Aucun PDF trouvé. Choisis des PDF ou un ZIP.');
      pdfs.forEach(function (x) { x.guide = /instruction|tuto|guide|manual/i.test(x.name); });
      name = (name || pdfs[0].name).replace(/\.(zip|pdf)$/i, '').replace(/_/g, ' ').replace(/\(?PAH Only\)?|home ?printer|instructions/gi, '').trim();
      var p = { id: Date.now(), name: name, author: '', type: /dress|robe/i.test(name) ? 'Robe' : /blouse|top|shirt/i.test(name) ? 'Haut' : 'Autre', status: STATUS[0], size: '', fabric: '', notes: '', done: [], files: pdfs };
      status('Préparation de la couverture…');
      try { var g = pdfs.find(function (x) { return x.guide; }) || pdfs[0]; p.cover = (await draw(g, 1, 360)).toDataURL('image/jpeg', .8); } catch (e2) { /* hors ligne : couverture plus tard */ }
      await save(p); list.unshift(p); cur = p; tab = 'planches'; render();
    } catch (err) { status('Import impossible. Vérifie le fichier et ta connexion.'); }
  }
  function status(t) { var s = root.querySelector('.sw-status'); if (s) s.textContent = t; }

  function opts(a, v) { return a.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + x + '</option>'; }).join(''); }
  function library() {
    var shown = list.filter(function (p) { return (filter === 'Tous' || p.status === filter) && (p.name + ' ' + p.author + ' ' + p.type).toLowerCase().indexOf(q.toLowerCase()) >= 0; });
    return '<div class="sw-tools"><input class="sw-in" id="swq" type="search" placeholder="Chercher un patron" aria-label="Chercher un patron" value="' + esc(q) + '">' +
      '<div class="sw-chips">' + ['Tous'].concat(STATUS).map(function (s) { return '<button data-f="' + s + '" aria-pressed="' + (s === filter) + '">' + s + '</button>'; }).join('') + '</div></div>' +
      '<div class="sw-grid">' + shown.map(function (p) {
        return '<button class="sw-card" data-id="' + p.id + '"><span class="sw-cover">' + (p.cover ? '<img src="' + p.cover + '" alt="">' : '✂️') + '</span><b>' + esc(p.name) + '</b><span>' + esc(p.type) + ', ' + p.status.toLowerCase() + (p.size ? ', taille ' + p.size : '') + '</span></button>';
      }).join('') + '</div>' + (shown.length ? '' : '<p class="sw-empty">' + (list.length ? 'Aucun patron ne correspond.' : 'Ta boîte à patrons est vide. Ajoute un ZIP ou les PDF d’un patron.') + '</p>');
  }
  function detail() {
    var p = cur, body = '';
    if (tab === 'fiche') {
      body = '<div class="sw-form"><label>Nom<input class="sw-in" data-k="name" value="' + esc(p.name) + '"></label><label>Créateur<input class="sw-in" data-k="author" value="' + esc(p.author) + '"></label>' +
        '<label>Type<select class="sw-in" data-k="type">' + opts(TYPES, p.type) + '</select></label><label>Statut<select class="sw-in" data-k="status">' + opts(STATUS, p.status) + '</select></label>' +
        '<label>Ma taille<select class="sw-in" data-k="size">' + opts([''].concat(SIZES), p.size) + '</select></label><label>Tissu et métrage<input class="sw-in" data-k="fabric" value="' + esc(p.fabric) + '"></label>' +
        '<label class="sw-wide">Notes<textarea class="sw-in" data-k="notes" rows="4">' + esc(p.notes) + '</textarea></label></div>' +
        '<h3>Avancement</h3>' + STEPS.map(function (s, i) { return '<label class="sw-step"><input type="checkbox" data-step="' + i + '"' + (p.done.indexOf(i) >= 0 ? ' checked' : '') + '>' + s + '</label>'; }).join('') +
        '<button class="sw-btn sw-del" data-a="del">Supprimer ce patron</button>';
    } else {
      body = p.files.map(function (f, i) { return { f: f, i: i }; }).filter(function (x) { return x.f.guide === (tab === 'guide'); }).map(function (x) {
        return '<section><div class="sw-fh"><h3>' + esc(x.f.name.replace(/\.pdf$/i, '')) + '</h3><button class="sw-btn" data-dl="' + x.i + '">Télécharger le PDF</button></div><div class="sw-plan" data-file="' + x.i + '"><p>Chargement des pages…</p></div></section>';
      }).join('') || '<p class="sw-empty">Aucun PDF dans cette rubrique.</p>';
      if (tab === 'planches') body = '<p class="sw-tip">Les planches sont rangées comme sur la table : une lettre par ligne, les numéros de gauche à droite. Imprime à 100 %.</p>' + body;
    }
    return '<button class="sw-btn" data-a="back">‹ Mes patrons</button><h2>' + esc(p.name) + '</h2><div class="sw-chips">' +
      [['planches', 'Planches'], ['guide', 'Instructions'], ['fiche', 'Ma fiche']].map(function (t) { return '<button data-tab="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' + body;
  }
  function render() {
    root.innerHTML = '<header><button class="sw-logo" data-a="switch">sewingOS ▾</button><label class="sw-btn sw-add">Ajouter un patron<input type="file" accept=".pdf,.zip" multiple hidden></label></header><main><p class="sw-status" role="status"></p>' + (cur ? detail() : library()) + '</main>';
    if (cur && tab !== 'fiche') pages(cur).catch(function () { status('Affichage impossible : une connexion est nécessaire au premier usage. Le téléchargement reste disponible.'); });
  }
  async function pages(p) {
    for (var box of root.querySelectorAll('.sw-plan')) {
      var f = p.files[box.dataset.file];
      if (!f.pages) { await mapPlates(f); await save(p); }
      if (!box.isConnected) return;
      box.innerHTML = '';
      var plan = !f.guide && f.pages.some(function (x) { return x.label; });
      var cols = plan ? Math.max.apply(null, f.pages.map(function (x) { return +x.label.slice(1) || 1; })) : 0;
      if (plan) box.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(72px,1fr))';
      var rows = f.pages.map(function (x) { return x.label.charAt(0); }).filter(Boolean).sort();
      var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; seen.unobserve(e.target); draw(f, +e.target.dataset.n, 260).then(function (c) { e.target.prepend(c); }); }); }, { rootMargin: '200px' });
      f.pages.forEach(function (x) {
        var b = document.createElement('button'); b.className = 'sw-page'; b.dataset.n = x.n; b.dataset.file = box.dataset.file;
        b.innerHTML = '<span>' + (x.label || 'p. ' + x.n) + '</span>';
        if (plan && x.label) { b.style.gridColumn = +x.label.slice(1); b.style.gridRow = rows.indexOf(x.label[0]) < 0 ? 'auto' : x.label.charCodeAt(0) - rows[0].charCodeAt(0) + 1; }
        else if (plan) b.style.display = 'none'; /* couverture : reste dans le PDF */
        box.appendChild(b); seen.observe(b);
      });
    }
  }
  async function zoom(b) {
    var d = document.createElement('div'); d.className = 'sw-zoom';
    d.innerHTML = '<button class="sw-btn">Fermer</button>';
    d.firstChild.onclick = function () { d.remove(); };
    root.appendChild(d);
    d.appendChild(await draw(cur.files[b.dataset.file], +b.dataset.n, 1400));
  }

  function menu(anchor) {
    var old = document.querySelector('.sw-menu'); if (old) return old.remove();
    var m = document.createElement('div'), r = anchor.getBoundingClientRect(); m.className = 'sw-menu';
    m.style.cssText = 'top:' + (r.bottom + 6) + 'px;left:' + r.left + 'px';
    m.innerHTML = '<button data-os="knit">🧶 knittingOS</button><button data-os="sew">🪡 sewingOS</button>';
    m.onclick = function (e) {
      var os = e.target.dataset.os; if (!os) return; m.remove();
      if (os === 'sew') show();
      else { if (root) root.hidden = true; var h = document.querySelector('#topbar [data-v="home"]:not(.dos-topbar__home), .dos-bottomnav [data-v="home"]'); if (h) h.click(); }
    };
    document.body.appendChild(m);
  }
  function show() {
    if (!root) {
      root = document.createElement('div'); root.id = 'sewingOS'; document.body.appendChild(root);
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
        if (d.a === 'switch') return menu(b);
        if (d.a === 'back') cur = null;
        else if (d.a === 'del') { if (!confirm('Supprimer ce patron et ses PDF ?')) return; store('readwrite', function (s) { return s.delete(cur.id); }); list = list.filter(function (p) { return p !== cur; }); cur = null; }
        else if (d.id) { cur = list.find(function (p) { return p.id == d.id; }); tab = 'planches'; }
        else if (d.tab) tab = d.tab;
        else if (d.f) filter = d.f;
        else if (d.dl) { var f = cur.files[d.dl], a = document.createElement('a'); a.href = URL.createObjectURL(f.blob); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); return; }
        else if (b.className === 'sw-page') return zoom(b);
        else return;
        render();
      });
      root.addEventListener('input', function (e) {
        var t = e.target;
        if (t.id === 'swq') { q = t.value; render(); var i = root.querySelector('#swq'); i.focus(); return; }
        if (t.dataset.k) { cur[t.dataset.k] = t.value; save(cur); }
        if (t.dataset.step) { var n = +t.dataset.step; cur.done = cur.done.filter(function (x) { return x !== n; }); if (t.checked) cur.done.push(n); save(cur); }
      });
      root.addEventListener('change', function (e) { if (e.target.type === 'file') importFiles(Array.from(e.target.files)); });
      store('readonly', function (s) { return s.getAll(); }).then(function (a) { list = a.reverse(); render(); });
    }
    root.hidden = false; render();
  }
  document.addEventListener('click', function (e) {
    var logo = e.target.closest('.dos-topbar__home');
    if (logo) { e.preventDefault(); e.stopPropagation(); menu(logo); }
    else if (!e.target.closest('.sw-menu,.sw-logo')) { var m = document.querySelector('.sw-menu'); if (m) m.remove(); }
  }, true);
  var lock = document.getElementById('lockScreen');
  if (lock) new MutationObserver(function () { if (!lock.hidden && root) root.hidden = true; }).observe(lock, { attributes: true });
})();
