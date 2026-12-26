/* Patch 308 : photo d'une grille -> cases (recadrage + couleurs). */
window.ChartPhoto = function(file, done) {
  var img = new Image(), d = document.createElement('div'), m = [0, 0, 0, 0];
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff;color:#222;overflow:auto;padding:16px 16px 90px';
  var num = function(id, t, v) { return '<label>' + t + ' <input id="' + id + '" type="number" inputmode="numeric" value="' + v + '" style="width:70px;font-size:16px"></label> '; };
  d.innerHTML = '<h3>Photo → grille</h3><p>Glisse les curseurs pour que le cadre rouge longe exactement le bord des cases.</p><canvas style="width:100%"></canvas>' +
    ['Gauche', 'Droite', 'Haut', 'Bas'].map(function(t, i) { return '<label style="display:block">' + t + '<input type="range" data-m="' + i + '" min="0" max="45" step="0.1" value="0" style="width:100%"></label>'; }).join('') +
    '<p>' + num('cpw', 'Mailles', 20) + num('cph', 'Rangs', 20) + num('cpk', 'Couleurs (2 à 4)', 2) + '</p><label><input id="cpn" type="checkbox" checked> Cases blanches = pas de maille</label>' +
    '<p><button type="button" class="btn primary" id="cpok">Dessiner la grille</button> <button type="button" class="btn" id="cpno">Annuler</button></p>';
  var cv = d.querySelector('canvas'), x = cv.getContext('2d'), q = function(id) { return d.querySelector('#' + id); };
  var n = function(id, a, b) { return Math.max(a, Math.min(b, parseInt(q(id).value, 10) || a)); };
  var box = function() { var x0 = cv.width * m[0] / 100, y0 = cv.height * m[2] / 100; return [x0, y0, cv.width * (100 - m[1]) / 100 - x0, cv.height * (100 - m[3]) / 100 - y0]; };
  var draw = function() {
    x.drawImage(img, 0, 0, cv.width, cv.height); var b = box(), w = n('cpw', 1, 100), h = n('cph', 1, 100);
    x.strokeStyle = 'rgba(230,0,60,.5)'; x.lineWidth = 1; x.beginPath();
    for (var i = 0; i <= w; i++) { x.moveTo(b[0] + i * b[2] / w, b[1]); x.lineTo(b[0] + i * b[2] / w, b[1] + b[3]); }
    for (var j = 0; j <= h; j++) { x.moveTo(b[0], b[1] + j * b[3] / h); x.lineTo(b[0] + b[2], b[1] + j * b[3] / h); }
    x.stroke();
  };
  var dist = function(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); };
  d.addEventListener('input', function(e) { if (e.target.dataset.m) m[+e.target.dataset.m] = +e.target.value; draw(); });
  q('cpno').onclick = function() { d.remove(); };
  q('cpok').onclick = function() {
    x.drawImage(img, 0, 0, cv.width, cv.height);
    var b = box(), w = n('cpw', 5, 100), h = n('cph', 5, 100), k = n('cpk', 2, 4), skip = q('cpn').checked, cols = [];
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
      var cw = b[2] / w, ch = b[3] / h, p = x.getImageData(b[0] + (c + .3) * cw, b[1] + (r + .3) * ch, Math.max(1, cw * .4), Math.max(1, ch * .4)).data, s = [[], [], []];
      for (var i = 0; i < p.length; i += 4) for (var t = 0; t < 3; t++) s[t].push(p[i + t]);
      cols.push(s.map(function(a) { a.sort(function(u, v) { return u - v; }); return a[a.length >> 1]; }));
    }
    var white = cols.map(function(c) { return skip && c[0] > 225 && c[1] > 225 && c[2] > 210; }), used = cols.filter(function(c, i) { return !white[i]; });
    if (!used.length) return alert('Je ne vois que du blanc : vérifie le cadrage.');
    var cen = [used[0]];
    while (cen.length < k) cen.push(used.reduce(function(best, c) { var f = function(z) { return Math.min.apply(null, cen.map(function(e) { return dist(z, e); })); }; return f(c) > f(best) ? c : best; }));
    var near = function(c) { var j = 0; cen.forEach(function(e, i) { if (dist(c, e) < dist(c, cen[j])) j = i; }); return j; };
    for (var it = 0; it < 8; it++) cen = cen.map(function(e, i) { var g = used.filter(function(c) { return near(c) === i; }); return g.length ? [0, 1, 2].map(function(t) { return Math.round(g.reduce(function(a, c) { return a + c[t]; }, 0) / g.length); }) : e; });
    var count = cen.map(function(e, i) { return used.filter(function(c) { return near(c) === i; }).length; });
    var pal = cen.map(function(e, i) { return { n: count[i], hex: '#' + e.map(function(v) { return ('0' + v.toString(16)).slice(-2); }).join('') }; }).sort(function(a, b) { return b.n - a.n; }).map(function(o) { return o.hex; });
    var rgb = pal.map(function(h) { return [1, 3, 5].map(function(i) { return parseInt(h.substr(i, 2), 16); }); });
    cen = rgb; var cells = [];
    for (var y = 0; y < h; y++) cells.push(cols.slice(y * w, (y + 1) * w).map(function(c, i) { return white[y * w + i] ? 'none' : pal[near(c)]; }));
    d.remove(); done(cells, pal);
  };
  img.onload = function() { cv.width = Math.min(1600, img.width); cv.height = Math.round(img.height * cv.width / img.width); document.body.appendChild(d); draw(); };
  img.src = URL.createObjectURL(file);
};
