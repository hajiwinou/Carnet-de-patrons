/* Verrouillage par mot de passe (pw*, checkPw…)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  function pwFailPhys(k, o) { try { if (o) localStorage.setItem(k, JSON.stringify(o)); else localStorage.removeItem(k); } catch (e) {} }
  function pwFailSet(o) { var h = setHost(); if (h && h.store) h.store.persist(PW_FAIL_KEY, o, pwFailPhys); else pwFailPhys(PW_FAIL_KEY, o); }
/* @segment 2 */
  function pwSupported() { return !!(window.crypto && crypto.subtle && crypto.getRandomValues); }
/* @segment 3 */
  async function pbkdf2(pw, salt, iter) {
    var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: iter }, key, 256));
  }
  async function hashPw(pw) {
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var d = await pbkdf2(pw, salt, PW_ITER);
    return 'pbkdf2$' + PW_ITER + '$' + b64e(salt) + '$' + b64e(d);
  }
/* @segment 4 */
  async function checkPw(pw, stored) {
    if (typeof stored !== 'string' || !stored) return false;
    try {
      if (stored.indexOf('pbkdf2$') === 0) {
        var p = stored.split('$');
        if (p.length !== 4) return false;
        var iter = parseInt(p[1], 10);
        if (!(iter >= 1000 && iter <= 5000000)) return false;
        return sameBytes(await pbkdf2(pw, b64d(p[2]), iter), b64d(p[3]));
      }
      if (/^[0-9a-f]{64}$/.test(stored)) return pwSupported() && (await legacySha256(pw)) === stored;
      if (stored.indexOf('fallback_') === 0) return legacyFallback(pw) === stored;
    } catch (e) {}
    return false;
  }
  function pwFailGet() {
    try { var o = JSON.parse(localStorage.getItem(PW_FAIL_KEY) || '{}'); return { n: o.n | 0, until: +o.until || 0 }; }
    catch (e) { return { n: 0, until: 0 }; }
  }

  function syncLockScreen() {
    var ls = $('#lockScreen');
    if (!ls) return;
    if (S.pwHash && !S.unlocked) {
      ls.hidden = false;
      document.body.style.overflow = 'hidden';
      setTimeout(function() {
        var inp = $('#unlockInput');
        if (inp) inp.focus();
      }, 50);
    } else {
      ls.hidden = true;
      document.body.style.overflow = '';
    }
  }
/* @segment 5 */
  async function tryUnlock() {
    if (unlockBusy) return;
    var inp = $('#unlockInput');
    var err = $('#unlockErr');
    var val = inp ? inp.value.trim() : '';
    if (!val) return;
    function showErr(msg) { if (err) { err.textContent = msg; err.style.display = 'block'; } }
    var st = pwFailGet(), wait = Math.ceil((st.until - Date.now()) / 1000);
    if (wait > 0) { showErr('Trop d\'essais. Réessayez dans ' + wait + ' s.'); return; }
    var stored = S.pwHash || '';
    if (stored.indexOf('pbkdf2$') === 0 && !pwSupported()) {
      showErr('Ce navigateur ne peut pas vérifier le mot de passe (une connexion HTTPS est nécessaire).');
      return;
    }
    unlockBusy = true;
    try {
      if (await checkPw(val, stored)) {
        pwFailSet(null);
        if (stored.indexOf('pbkdf2$') !== 0 && pwSupported()) {
          try { stPwHash(await hashPw(val)); } catch (e) {}
        }
        S.unlocked = true;
        if (inp) inp.value = '';
        if (err) err.style.display = 'none';
        syncLockScreen();
        render();
      } else {
        var n = st.n + 1, delay = n >= 3 ? Math.min(300, 2 * Math.pow(2, n - 3)) : 0;
        pwFailSet({ n: n, until: delay ? Date.now() + delay * 1000 : 0 });
        showErr(delay ? 'Mot de passe incorrect. Réessayez dans ' + delay + ' s.' : 'Mot de passe incorrect.');
      }
    } finally { unlockBusy = false; }
  }
/* @segment 6 */
  /* l'ancien bouton « Recentrer le compteur » de l'en-tête a été supprimé : toucher le petit numéro rouvre la bulle réduite */
  function syncCounterButton() {}
