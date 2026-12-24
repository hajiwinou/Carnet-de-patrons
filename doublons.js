/* doublons.js — détection des doublons par contenu (empreinte PDF + miniature + noms proches) */
(function () {
  'use strict';
  var IGN = 'knitos.dupIgnore';
  function ign() { try { return JSON.parse(localStorage.getItem(IGN) || '{}'); } catch (e) { return {}; } }
  function ignSave(o) { try { localStorage.setItem(IGN, JSON.stringify(o)); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'doublons.js:6'); } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hex(buf, n) { var u = new Uint8Array(buf), s = ''; for (var i = 0; i < Math.min(n, u.length); i++) s += (u[i] < 16 ? '0' : '') + u[i].toString(16); return s; }
  async function hashBlob(b) { return hex(await crypto.subtle.digest('SHA-256', await b.arrayBuffer()), 12); }
  async function dHash(b) {
    var bmp = await createImageBitmap(b), c = document.createElement('canvas'); c.width = 9; c.height = 8;
    var x = c.getContext('2d'); x.drawImage(bmp, 0, 0, 9, 8); if (bmp.close) bmp.close();
    var d = x.getImageData(0, 0, 9, 8).data, g = [], i, j, bits = '';
    for (i = 0; i < 72; i++) g.push(d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11);
    for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) bits += g[i * 9 + j] > g[i * 9 + j + 1] ? '1' : '0';
    var out = ''; for (i = 0; i < 64; i += 4) out += parseInt(bits.substr(i, 4), 2).toString(16);
    return out;
  }
  function ham(a, b) { var n = 0; for (var i = 0; i < 16; i++) { var v = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (v) { n += v & 1; v >>= 1; } } return n; }
  function norm(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.pdf$/i, '')
      .replace(/\(\d+\)|\b(copy|copie|final|fr|en|eng|pattern|patron|modele|model)\b/g, ' ').replace(/[^a-z]+/g, ' ').trim();
  }
  function jac(a, b) {
    var A = a.split(' ').filter(function (x) { return x.length > 1; }), B = b.split(' ').filter(function (x) { return x.length > 1; });
    if (!A.length || !B.length) return 0;
    var s = {}, i, n = 0; A.forEach(function (x) { s[x] = 1; });
    var u = Object.assign({}, s); B.forEach(function (x) { u[x] = 1; if (s[x]) n++; });
    return n / Object.keys(u).length;
  }
  function groups(pats) {
    var res = [], used = {}, i, j;
    function add(kind, arr) { if (arr.length > 1) res.push({ kind: kind, ids: arr.map(function (p) { return p.id; }).sort() }); }
    var byH = {};
    pats.forEach(function (p) { var h = p.source && p.source.hash; if (h) (byH[h] = byH[h] || []).push(p); });
    Object.keys(byH).forEach(function (h) { if (byH[h].length > 1) { add('identique', byH[h]); byH[h].forEach(function (p) { used[p.id] = 1; }); } });
    var rest = pats.filter(function (p) { return !used[p.id]; }), dh = rest.filter(function (p) { return p.source && p.source.dh; }), seen = {};
    for (i = 0; i < dh.length; i++) {
      if (seen[dh[i].id]) continue;
      var g = [dh[i]];
      for (j = i + 1; j < dh.length; j++) {
        if (seen[dh[j].id]) continue;
        if (dh[i].source.pages === dh[j].source.pages && ham(dh[i].source.dh, dh[j].source.dh) <= 5) g.push(dh[j]);
      }
      if (g.length > 1) { g.forEach(function (p) { seen[p.id] = 1; used[p.id] = 1; }); add('ressemblant', g); }
    }
    rest = pats.filter(function (p) { return !used[p.id]; });
    var keys = rest.map(function (p) { return norm(p.title); }), nu = {};
    for (i = 0; i < rest.length; i++) {
      if (nu[i] || keys[i].length < 5) continue;
      var h2 = [rest[i]];
      for (j = i + 1; j < rest.length; j++) if (!nu[j] && (keys[i] === keys[j] || jac(keys[i], keys[j]) >= 0.8)) { h2.push(rest[j]); nu[j] = 1; }
      if (h2.length > 1) { nu[i] = 1; add('nom proche', h2); }
    }
    var ig = ign();
    return res.filter(function (g) { return !ig[g.ids.join('|')]; });
  }

  window.kxDup = function (B) {
    var old = document.getElementById('kxdup'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'kxdup';
    el.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;font:15px system-ui,sans-serif';
    document.body.appendChild(el);
    var box = document.createElement('div');
    box.style.cssText = 'background:#fff;color:#222;width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px;box-sizing:border-box';
    el.appendChild(box);
    var stop = false, G = [], gi = 0, snapped = false, urls = [];
    function close() { stop = true; urls.forEach(URL.revokeObjectURL.bind(URL)); el.remove(); }
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    function btn(id, t, st) { return '<button data-k="' + id + '" style="padding:11px 14px;border:0;border-radius:12px;font-size:15px;margin:4px 4px 0 0;' + (st || 'background:#eee') + '">' + t + '</button>'; }
    function head(t) { return '<h3 style="margin:0 0 8px">' + t + '</h3>'; }

    async function scan() {
      var todo = B.pats().filter(function (p) { return p.source && p.source.pdf && !p.source.hash; }), n = todo.length, i = 0;
      var thumbTodo = B.pats().filter(function (p) { return p.thumb && p.source && !p.source.dh; });
      var total = n + thumbTodo.length, done = 0;
      function ui() { box.innerHTML = head('Analyse en cours…') + '<p>' + done + ' / ' + total + '</p><div style="height:8px;background:#eee;border-radius:4px"><div style="height:8px;border-radius:4px;background:#c0558a;width:' + (total ? Math.round(done * 100 / total) : 100) + '%"></div></div><p style="color:#666;font-size:13px">Tu peux arrêter : la progression est gardée.</p>' + btn('stop', 'Arrêter et voir', 'background:#c0558a;color:#fff'); }
      ui();
      for (i = 0; i < todo.length && !stop; i++) {
        var p = todo[i];
        try { var b = await B.load(p.source.pdf); if (b) { p.source.hash = await hashBlob(b); p.source.size = b.size; } } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'doublons.js:81'); }
        B.evict(p.source.pdf); done++;
        if (done % 10 === 0) { ui(); await new Promise(function (r) { setTimeout(r, 0); }); }
        if (done % 40 === 0) B.persist();
      }
      for (i = 0; i < thumbTodo.length && !stop; i++) {
        var q = thumbTodo[i];
        try { var tb = await B.load(q.thumb); if (tb) q.source.dh = await dHash(tb); else q.source.dh = ''; } catch (e) { q.source.dh = ''; }
        B.evict(q.thumb); done++;
        if (done % 10 === 0) { ui(); await new Promise(function (r) { setTimeout(r, 0); }); }
        if (done % 40 === 0) B.persist();
      }
      B.persist();
      if (!el.isConnected) return;
      G = groups(B.pats()); gi = 0; show();
    }

    async function tiles(ids) {
      var out = '';
      for (var k = 0; k < ids.length; k++) {
        var p = B.pats().find(function (x) { return x.id === ids[k]; }); if (!p) continue;
        var img = '';
        try { var tb = p.thumb && await B.load(p.thumb); if (tb) { var u = URL.createObjectURL(tb); urls.push(u); img = '<img src="' + u + '" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;background:#eee">'; } } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'doublons.js:103'); }
        if (!img) img = '<div style="width:100%;aspect-ratio:3/4;background:#eee;border-radius:8px"></div>';
        var meta = [p.source && p.source.pages ? p.source.pages + ' p.' : '', p.source && p.source.size ? Math.round(p.source.size / 1024) + ' Ko' : '', p.fav ? '★' : '', B.projCount(p) ? B.projCount(p) + ' projet(s)' : '', p.folder ? '📁' : ''].filter(Boolean).join(' · ');
        out += '<div style="flex:1;min-width:0">' + img + '<div style="font-size:13px;font-weight:600;margin-top:4px;word-break:break-word">' + esc(p.title) + '</div><div style="font-size:12px;color:#666">' + esc(meta) + '</div>' +
          btn('view:' + p.id, '👁 PDF', 'background:#eee;padding:7px 10px;font-size:13px') + btn('keep:' + p.id, 'Garder', 'background:#c0558a;color:#fff;padding:7px 10px;font-size:13px') + '</div>';
      }
      return out;
    }
    async function show() {
      urls.forEach(URL.revokeObjectURL.bind(URL)); urls = [];
      G = G.filter(function (g) { return g.ids.filter(function (id) { return B.pats().some(function (p) { return p.id === id; }); }).length > 1; });
      if (gi >= G.length) gi = 0;
      if (!G.length) { box.innerHTML = head('Aucun doublon probable 🎉') + '<p>Tout est propre.</p>' + btn('close', 'Fermer', 'background:#c0558a;color:#fff'); return; }
      var g = G[gi], ids = g.ids.slice(0, 3);
      var kind = { identique: 'Même fichier (100 % sûr)', ressemblant: 'Couverture très semblable', 'nom proche': 'Noms proches' }[g.kind];
      box.innerHTML = head('Doublons · ' + (gi + 1) + '/' + G.length) + '<p style="margin:0 0 8px;color:#666">' + kind + (g.ids.length > 3 ? ' · +' + (g.ids.length - 3) + ' autre(s)' : '') + '</p><div style="display:flex;gap:8px">' + await tiles(ids) + '</div>' +
        '<p style="font-size:13px;color:#666;margin:8px 0 0">« Garder » fusionne les autres dans celui-ci (projets, favori et dossier conservés).</p><div style="margin-top:6px">' + btn('both', 'Pas un doublon') + btn('skip', 'Passer') + btn('close', 'Fermer') + '</div>';
    }
    box.addEventListener('click', async function (e) {
      var b = e.target.closest('button'); if (!b) return; var k = b.dataset.k || '';
      if (k === 'stop') { stop = true; G = groups(B.pats()); gi = 0; B.persist(); stop = false; show(); return; }
      if (k === 'close') return close();
      if (k === 'skip') { gi++; return show(); }
      if (k === 'both') { var ig = ign(); ig[G[gi].ids.join('|')] = 1; ignSave(ig); G.splice(gi, 1); return show(); }
      if (k.indexOf('view:') === 0) { var id = k.slice(5); close(); return B.view(id); }
      if (k.indexOf('keep:') === 0) {
        var kid = k.slice(5), g = G[gi];
        if (!snapped) { try { await B.snapshot(); } catch (_x) { globalThis.kErr && globalThis.kErr(_x, 'doublons.js:130'); } snapped = true; }
        await B.merge(kid, g.ids.filter(function (x) { return x !== kid; }));
        B.toast('Fusionné ✓'); G.splice(gi, 1); return show();
      }
    });
    scan();
  };
  window.kxDupHash = { hashBlob: hashBlob };
})();
