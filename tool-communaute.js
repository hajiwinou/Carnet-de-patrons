/* Communauté (patch 354) : groupes ouverts / fermés, discussion, KAL et tours (Supabase) */
window.Commu = (function() {
  var sb, uid, ready = false, chan, C = window.COMMU_CONFIG || {};
  var S = { up: false, g: null, tab: 'chat', groups: [], mine: {}, last: {}, msgs: [], events: [], members: [], code: '', draft: '', form: '', err: '' };
  var esc = function(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var day = function(d) { return d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : ''; };
  var hm = function(d) { return new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); };
  var btn = function(a, label, id, cls) { return '<button type="button" class="dos-btn ' + (cls || '') + '" data-cm="' + a + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + label + '</button>'; };
  var inp = function(n, label, type, extra) { return '<input class="dos-input" name="' + n + '" type="' + (type || 'text') + '" placeholder="' + label + '" aria-label="' + label + '" ' + (extra || '') + '>'; };

  function paint(bottom) {
    var el = document.getElementById('cm'); if (!el) return;
    var box = el.querySelector('.cm-msgs'), low = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 80, top = box ? box.scrollTop : 0;
    var focus = document.activeElement && document.activeElement.id === 'cmMsg';
    el.innerHTML = html();
    box = el.querySelector('.cm-msgs'); if (box) box.scrollTop = bottom || low ? box.scrollHeight : top;
    if (focus && document.getElementById('cmMsg')) document.getElementById('cmMsg').focus();
  }
  async function q(p) { var r = await p; if (r.error) throw r.error; return r.data; }
  async function run(fn) {
    S.err = '';
    try { await fn(); } catch (e) { S.err = !navigator.onLine ? 'Pas de connexion internet.' : e.message === 'Invalid login credentials' ? 'E-mail ou mot de passe incorrect.' : e.message || 'Action impossible.'; }
    paint();
  }

  async function init() {
    if (!C.url || !C.key) { ready = true; return paint(); }
    await run(async function() {
      if (!window.supabase) await new Promise(function(ok, ko) { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'; s.onload = ok; s.onerror = function() { s.remove(); ko(new Error('Chargement impossible.')); }; document.head.appendChild(s); });
      sb = window.supabase.createClient(C.url, C.key);
      var d = await q(sb.auth.getSession()); uid = d.session && d.session.user.id;
      ready = true;
      if (uid) await list();
    });
    ready = true; paint();
  }
  async function list() {
    var r = await Promise.all([q(sb.from('cm_groups').select('*').order('name')), q(sb.from('cm_members').select('group_id,role').eq('user_id', uid))]);
    S.groups = r[0]; S.mine = {};
    r[1].forEach(function(m) { S.mine[m.group_id] = m.role; });
    await Promise.all(S.groups.filter(isIn).map(async function(g) { S.last[g.id] = (await q(sb.from('cm_messages').select('body,created_at').eq('group_id', g.id).order('id', { ascending: false }).limit(1)))[0]; }));
  }
  function isIn(g) { var r = S.mine[g.id]; return r === 'admin' || r === 'member'; }
  function close() { if (chan) sb.removeChannel(chan); chan = null; S.g = null; S.draft = ''; S.form = ''; }
  async function open(id) {
    close();
    S.g = S.groups.find(function(g) { return g.id === id; }); S.tab = 'chat'; S.msgs = []; S.code = '';
    paint();
    chan = sb.channel('cm-' + id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cm_messages', filter: 'group_id=eq.' + id }, function() { msgs().then(function() { paint(); }, function() {}); }).subscribe();
    await msgs(); paint(true);
  }
  async function msgs() {
    var id = S.g && S.g.id; if (!id) return;
    var d = await q(sb.from('cm_messages').select('*,cm_profiles(pseudo)').eq('group_id', id).order('id', { ascending: false }).limit(100));
    if (S.g && S.g.id === id) S.msgs = d.reverse();
  }
  async function tab(t) {
    S.tab = t; S.form = ''; paint();
    if (t === 'chat') { await msgs(); return; }
    if (t === 'ev') S.events = await q(sb.from('cm_events').select('*,cm_parts(user_id,done,cm_profiles(pseudo))').eq('group_id', S.g.id).order('starts', { ascending: false }));
    else {
      S.members = await q(sb.from('cm_members').select('user_id,role,cm_profiles(pseudo)').eq('group_id', S.g.id));
      if (S.mine[S.g.id] === 'admin' && !S.g.is_open) { var c = await q(sb.from('cm_codes').select('code').eq('group_id', S.g.id)); S.code = c[0] ? c[0].code : ''; }
    }
  }

  function html() {
    var err = S.err ? '<p class="note bad" role="alert">' + esc(S.err) + '</p>' : '';
    if (!ready) return '<p class="dos-muted">Chargement…</p>';
    if (!C.url || !C.key) return '<h1 class="dos-h1">Communauté</h1><p>Il reste à relier ton serveur : remplis <b>commu-config.js</b> (voir PATCH-354.md).</p>';
    if (!sb) return err + btn('retry', 'Réessayer');
    if (!uid) return '<h1 class="dos-h1">Communauté</h1>' + err + '<form class="cm-form" data-cmf="auth">' + (S.up ? inp('pseudo', 'Pseudo', 'text', 'required maxlength="30"') : '') + inp('email', 'E-mail', 'email', 'required autocomplete="email"') + inp('pw', 'Mot de passe', 'password', 'required minlength="6"') +
      '<button class="dos-btn dos-btn--primary">' + (S.up ? 'Créer mon compte' : 'Me connecter') + '</button>' + btn('mode', S.up ? 'J’ai déjà un compte' : 'Créer un compte') + '</form>';
    return err + (S.g ? groupHtml() : listHtml());
  }
  function row(g, sub, action) { return '<li><button type="button" class="cm-row" data-cm="' + action + '" data-id="' + g.id + '"><span class="cm-av" aria-hidden="true">' + esc(Array.from(g.name)[0]) + '</span><span class="cm-row__txt"><b>' + esc(g.name) + '</b><span class="dos-muted">' + esc(sub) + '</span></span>' + (action === 'join' ? '<span class="dos-tag">Rejoindre</span>' : g.is_open ? '' : '<span aria-label="Groupe fermé">🔒</span>') + '</button></li>'; }
  function listHtml() {
    var mine = S.groups.filter(isIn).sort(function(a, b) { var t = function(g) { return (S.last[g.id] || g).created_at || ''; }; return t(b).localeCompare(t(a)); });
    var others = S.groups.filter(function(g) { return g.is_open && !S.mine[g.id]; });
    return '<h1 class="dos-h1">Communauté</h1><div class="cm-bar">' + btn('form', 'Nouveau groupe', 'new', 'dos-btn--primary') + btn('form', 'J’ai un code', 'code') + btn('out', 'Déconnexion') + '</div>' +
      (S.form === 'new' ? '<form class="cm-form" data-cmf="new">' + inp('name', 'Nom du groupe', 'text', 'required maxlength="60"') + inp('descr', 'Description', 'text', 'maxlength="300"') + '<select class="dos-input" name="open" aria-label="Accès"><option value="1">Ouvert à tous</option><option value="">Fermé, sur code</option></select><button class="dos-btn dos-btn--primary">Créer le groupe</button></form>' : '') +
      (S.form === 'code' ? '<form class="cm-form" data-cmf="code">' + inp('code', 'Code d’invitation', 'text', 'required') + '<button class="dos-btn dos-btn--primary">Rejoindre</button></form>' : '') +
      (mine.length ? '<ul class="cm-list">' + mine.map(function(g) { var l = S.last[g.id]; return row(g, l ? l.body : g.descr, 'open'); }).join('') + '</ul>' : '<p class="dos-muted">Aucun groupe pour l’instant : crées-en un ou rejoins-en un.</p>') +
      (others.length ? '<h2>Groupes ouverts</h2><ul class="cm-list">' + others.map(function(g) { return row(g, g.descr, 'join'); }).join('') + '</ul>' : '');
  }
  function groupHtml() {
    var adm = S.mine[S.g.id] === 'admin';
    var h = '<div class="cm-head">' + btn('back', '‹ Retour') + '<b>' + esc(S.g.name) + '</b></div><div class="dos-seg" role="group" aria-label="Rubriques du groupe">' + [['chat', 'Discussion'], ['ev', 'KAL et tours'], ['mem', 'Membres']].map(function(t) { return '<button type="button" data-cm="tab" data-id="' + t[0] + '" aria-pressed="' + (S.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (S.tab === 'chat') {
      var prev = '';
      return h + '<div class="cm-msgs">' + (S.msgs.map(function(m) {
        var d = day(m.created_at), sep = d !== prev ? '<p class="cm-day">' + d + '</p>' : '', me = m.user_id === uid; prev = d;
        return sep + '<div class="cm-msg' + (me ? ' cm-msg--me' : '') + '">' + (me ? '' : '<b>' + esc(m.cm_profiles.pseudo) + '</b>') + '<span>' + esc(m.body) + '</span><small>' + hm(m.created_at) + (me || adm ? ' <button type="button" data-cm="del" data-id="' + m.id + '" aria-label="Supprimer le message">✕</button>' : '') + '</small></div>';
      }).join('') || '<p class="dos-muted">Dis bonjour au groupe.</p>') + '</div><form class="cm-send" data-cmf="send"><textarea class="dos-input" id="cmMsg" name="body" rows="1" maxlength="2000" placeholder="Message" aria-label="Message">' + esc(S.draft) + '</textarea><button class="dos-btn dos-btn--primary">Envoyer</button></form>';
    }
    if (S.tab === 'ev') return h + (adm ? btn('form', 'Organiser', 'ev', 'dos-btn--primary') : '') +
      (S.form === 'ev' ? '<form class="cm-form" data-cmf="ev"><select class="dos-input" name="kind" aria-label="Type"><option value="kal">KAL</option><option value="tour">Tour</option></select>' + inp('title', 'Titre', 'text', 'required maxlength="80"') + '<label>Début' + inp('starts', 'Début', 'date') + '</label><label>Fin' + inp('ends', 'Fin', 'date') + '</label><textarea class="dos-input" name="steps" rows="4" placeholder="Une étape par ligne" aria-label="Étapes"></textarea><button class="dos-btn dos-btn--primary">Publier</button></form>' : '') +
      (S.events.map(function(e) {
        var n = e.steps.length || 1, me = e.cm_parts.find(function(p) { return p.user_id === uid; });
        return '<section class="dos-panel"><div class="dos-panel__body"><span class="dos-tag">' + (e.kind === 'kal' ? 'KAL' : 'Tour') + '</span> <b>' + esc(e.title) + '</b><p class="dos-muted">' + [day(e.starts), day(e.ends)].filter(Boolean).join(' au ') + '</p>' +
          (e.steps.length ? '<ol>' + e.steps.map(function(s, i) { return '<li' + (me && i < me.done ? ' class="cm-done"' : '') + '>' + esc(s) + '</li>'; }).join('') + '</ol>' : '') +
          e.cm_parts.map(function(p) { return '<div class="cm-part"><span>' + esc(p.cm_profiles.pseudo) + '</span><progress max="' + n + '" value="' + p.done + '"></progress><span>' + Math.min(p.done, n) + '/' + n + '</span></div>'; }).join('') +
          '<div class="cm-bar">' + (me ? (me.done < n ? btn('step', 'Étape finie', e.id, 'dos-btn--primary') : '') + (me.done ? btn('unstep', 'Annuler une étape', e.id) : '') + btn('quit', 'Me désinscrire', e.id) : btn('part', 'Participer', e.id, 'dos-btn--primary')) + (adm ? btn('evdel', 'Supprimer', e.id) : '') + '</div></div></section>';
      }).join('') || '<p class="dos-muted">Pas encore de KAL ni de tour.</p>');
    return h + (adm && S.code ? '<p>Code d’invitation : <b>' + esc(S.code) + '</b> ' + btn('copy', 'Copier') + '</p>' : '') +
      '<ul class="cm-list">' + S.members.filter(function(m) { return adm || m.role !== 'banned'; }).map(function(m) { return '<li class="cm-part"><span>' + esc(m.cm_profiles.pseudo) + (m.role === 'admin' ? ' (admin)' : m.role === 'banned' ? ' (exclu)' : '') + '</span>' + (adm && m.role !== 'admin' ? btn(m.role === 'banned' ? 'unban' : 'ban', m.role === 'banned' ? 'Réintégrer' : 'Exclure', m.user_id) : '') + '</li>'; }).join('') + '</ul>' +
      (adm ? btn('gdel', 'Supprimer le groupe') : btn('leave', 'Quitter le groupe'));
  }

  var acts = {
    mode: function() { S.up = !S.up; },
    form: function(id) { S.form = S.form === id ? '' : id; },
    out: async function() { await sb.auth.signOut(); close(); uid = null; S.groups = []; S.last = {}; },
    open: open,
    join: async function(id) { await q(sb.rpc('cm_join', { g: id })); await list(); await open(id); },
    back: async function() { close(); paint(); await list(); },
    tab: tab,
    del: async function(id) { if (!confirm('Supprimer ce message ?')) return; await q(sb.from('cm_messages').delete().eq('id', id)); await msgs(); },
    part: async function(id) { await q(sb.from('cm_parts').insert({ event_id: id })); await tab('ev'); },
    step: function(id) { return step(id, 1); },
    unstep: function(id) { return step(id, -1); },
    quit: async function(id) { await q(sb.from('cm_parts').delete().eq('event_id', id).eq('user_id', uid)); await tab('ev'); },
    evdel: async function(id) { if (!confirm('Supprimer cet événement ?')) return; await q(sb.from('cm_events').delete().eq('id', id)); await tab('ev'); },
    copy: function() { return navigator.clipboard.writeText(S.code); },
    ban: function(id) { return role(id, 'banned'); },
    unban: function(id) { return role(id, 'member'); },
    leave: async function() { if (!confirm('Quitter ce groupe ?')) return; await q(sb.from('cm_members').delete().eq('group_id', S.g.id).eq('user_id', uid)); await acts.back(); },
    gdel: async function() { if (!confirm('Supprimer le groupe et tous ses messages ?')) return; await q(sb.from('cm_groups').delete().eq('id', S.g.id)); await acts.back(); }
  };
  async function step(id, d) {
    var me = S.events.find(function(e) { return e.id === id; }).cm_parts.find(function(p) { return p.user_id === uid; });
    await q(sb.from('cm_parts').update({ done: Math.max(0, me.done + d) }).eq('event_id', id).eq('user_id', uid)); await tab('ev');
  }
  async function role(id, r) { await q(sb.from('cm_members').update({ role: r }).eq('group_id', S.g.id).eq('user_id', id)); await tab('mem'); }

  var forms = {
    auth: async function(f) {
      var d = await q(S.up ? sb.auth.signUp({ email: f.email, password: f.pw, options: { data: { pseudo: f.pseudo } } }) : sb.auth.signInWithPassword({ email: f.email, password: f.pw }));
      if (!d.session) { S.up = false; throw new Error('Confirme ton e-mail, puis connecte-toi.'); }
      uid = d.session.user.id; await list();
    },
    new: async function(f) { var id = await q(sb.rpc('cm_create', { n: f.name.trim(), d: f.descr.trim(), o: !!f.open })); await list(); await open(id); },
    code: async function(f) { var id = await q(sb.rpc('cm_join', { c: f.code })); await list(); await open(id); },
    send: async function() {
      var body = S.draft.trim(); if (!body) return;
      S.draft = '';
      try { await q(sb.from('cm_messages').insert({ group_id: S.g.id, body: body })); } catch (e) { S.draft = body; throw e; }
      await msgs(); paint(true);
    },
    ev: async function(f) {
      await q(sb.from('cm_events').insert({ group_id: S.g.id, kind: f.kind, title: f.title.trim(), starts: f.starts || null, ends: f.ends || null, steps: f.steps.split('\n').map(function(s) { return s.trim(); }).filter(Boolean) }));
      await tab('ev');
    }
  };
  document.addEventListener('click', function(e) {
    var b = e.target.closest && e.target.closest('[data-cm]'); if (!b) return;
    var a = b.getAttribute('data-cm'); if (a === 'retry') return init();
    run(function() { return acts[a](b.getAttribute('data-id')); });
  });
  document.addEventListener('submit', function(e) {
    var k = e.target.getAttribute('data-cmf'); if (!k) return;
    e.preventDefault();
    var f = Object.fromEntries(new FormData(e.target));
    run(function() { return forms[k](f); });
  });
  document.addEventListener('input', function(e) { if (e.target.id === 'cmMsg') S.draft = e.target.value; });
  document.addEventListener('visibilitychange', function() { if (!document.hidden && S.g && S.tab === 'chat' && document.getElementById('cm')) run(msgs); });

  init();
  return { view: function() { setTimeout(function() { var b = document.querySelector('#cm .cm-msgs'); if (b) b.scrollTop = b.scrollHeight; }); return '<div id="cm">' + html() + '</div>'; } };
})();
