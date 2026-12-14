/* Boutons du haut « vivants » : l'appui se voit, même sur un tap rapide. */
(function() {
  var cur = null;
  function clear() { if (cur) { cur.classList.remove('is-pressed'); cur = null; } }
  document.addEventListener('pointerdown', function(e) {
    var b = e.target.closest && e.target.closest('.dream-quick-actions button');
    if (!b) return;
    clear(); cur = b; b.classList.add('is-pressed');
  }, true);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(ev) {
    document.addEventListener(ev, function() { setTimeout(clear, 140); }, true);
  });
  document.addEventListener('click', function(e) {
    var b = e.target.closest && e.target.closest('.dream-quick-actions button');
    if (!b) return;
    if (b.dataset.go) { delete b.dataset.go; return; }
    e.stopImmediatePropagation(); e.preventDefault();
    b.classList.add('is-pressed');
    setTimeout(function() { if (b.isConnected) { b.dataset.go = '1'; b.click(); } }, 130);
  }, true);
})();

/* Patch 172 : donne un nom accessible aux champs et boutons qui n'en ont pas (lecteurs d'écran, VoiceOver). */
(function() {
  var T = null;
  function nameOf(e) {
    if (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title) return true;
    if (e.labels && e.labels.length) return true;
    if (e.closest('label')) return true;
    if (e.tagName === 'BUTTON' || e.tagName === 'A' || e.tagName === 'SUMMARY') return !!(e.textContent || '').trim();
    return false;
  }
  function guess(e) {
    var p = e.getAttribute('placeholder'); if (p) return p;
    var prev = e.previousElementSibling;
    if (prev && /^(LABEL|SPAN|SMALL|H\d|P|B)$/.test(prev.tagName) && (prev.textContent || '').trim()) return prev.textContent.trim().slice(0, 60);
    var box = e.closest('.card,.prov-card,section,.stack,.dos-panel');
    var h = box && box.querySelector('h1,h2,h3,b');
    if (h && (h.textContent || '').trim()) return h.textContent.trim().slice(0, 60);
    var a = e.getAttribute('data-act') || e.getAttribute('data-aipref') || e.getAttribute('data-stat') || e.id || '';
    return a ? String(a).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_:]+/g, ' ') : '';
  }
  function fix() {
    T = null;
    var els = document.querySelectorAll('select,input:not([type=hidden]),textarea,button,[role=button]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.hasAttribute('data-a11y') || nameOf(e)) continue;
      var g = guess(e); if (g) e.setAttribute('aria-label', g);
      e.setAttribute('data-a11y', '1');
    }
  }
  function soon() { if (!T) T = setTimeout(fix, 300); }
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  soon();
})();
