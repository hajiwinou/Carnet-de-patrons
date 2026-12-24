/* Patch 268 : journal des erreurs (Réglages) au lieu de les avaler en silence */
(function () {
  var K = 'knitos.errlog', seen = {};
  function read() { try { return JSON.parse(localStorage.getItem(K)) || []; } catch (e) { return []; } }
  globalThis.kErr = function (e, where) {
    try {
      var m = (where || '') + ' ' + ((e && (e.name + ': ' + e.message)) || String(e));
      if (seen[m]) return; seen[m] = 1;
      console.warn('[kErr]', m, e);
      var l = read(); l.push(new Date().toISOString().slice(0, 19) + ' ' + m.slice(0, 200));
      localStorage.setItem(K, JSON.stringify(l.slice(-40)));
    } catch (x) { console.warn(x); } /* le journal ne doit jamais casser l'appli */
  };
  addEventListener('error', function (ev) { if (ev.message) globalThis.kErr(ev.error || ev.message, (ev.filename || '').split('/').pop() + ':' + ev.lineno); });
  addEventListener('unhandledrejection', function (ev) { globalThis.kErr(ev.reason, 'promesse'); });
  addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-kerr]'); if (!b) return;
    if (b.dataset.kerr === 'clear') { localStorage.removeItem(K); seen = {}; b.textContent = 'Journal vidé'; return; }
    var t = read().join('\n') || 'Aucune erreur enregistrée.';
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copié ✓'; }, function () { prompt('Journal', t); });
    else prompt('Journal', t);
  });
})();
