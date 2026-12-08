/* Projets : cartes, fiche, compteurs, matériel, finitions, échantillon, avis (pj*, viewPj*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  /* dreamOS 4.6a : Projects devient l'autorité d'écriture de la LISTE des projets et de son enregistrement quand il est engagé
     (les champs d'un projet restent modifiés en mémoire par app.js : étape 4.6c ; les médias : 4.6b). Même principe que les autres modules :
     le magasin adopte ce tableau, l'écriture physique reste keep + miroir IndexedDB. Garde-fou : tests/jalon4_6a. */
  function projStore() {
    var h = projHost(); if (!h || !h.store) return null;
    if (h.store.list() !== S.projects) h.store.adopt(S.projects, function(arr) { keep('carnet.projects', arr); IDB.put('meta_projects', JSON.stringify(arr)).catch(function() {}); });
    return h.store;
  }
  function pjSettingSave(key, value) { var h = projHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
/* @segment 2 */
  function projectsAdd(pr) { var st = projStore(); if (st) { st.addFirst(pr); return; } S.projects.unshift(pr); saveProjects(); }
  function projectsRemoveAt(i) { var st = projStore(); if (st) return st.removeAt(i); var r = S.projects.splice(i, 1)[0]; saveProjects(); return r; }
  function projectsInsertAt(i, pr) { var st = projStore(); if (st) { st.insertAt(i, pr); return; } S.projects.splice(Math.min(i, S.projects.length), 0, pr); saveProjects(); }
  function projectsReplace(next, save) { var st = projStore(); if (st) { st.replaceAll(next, save); return; } S.projects = next; if (save) saveProjects(); }
  /* dreamOS 4.6b : même règle pour les médias de projets (pjc_ / pjp_ / pji_) : identifiant, écriture et suppression passent par le module Projects
     quand il est engagé ; l'écriture physique reste saveBlob / IDB.del d'app.js. Garde-fou : tests/jalon4_6b. */
  function pjmHost() { var h = projHost(); return h && h.media ? h.media : null; }
  function pjmNewId(prefix) { var m = pjmHost(); return m ? m.newId(prefix, uid) : prefix + uid(); }
  function pjmSave(id, blob) { var m = pjmHost(); return m ? m.put(id, blob, saveBlob) : saveBlob(id, blob); }
  function pjmDiscard(id) { var m = pjmHost(); if (m) { m.discard(id, function(x) { IDB.del(x); }); return; } IDB.del(id); }
  /* dreamOS 4.6c : modifications du journal, des photos et de la couverture d'un projet = commandes du module Projects quand il est engagé
     (le projet est passé en paramètre) ; sinon code d'origine. Enregistrement (saveProjects) et suppression des médias restent à l'appelant.
     Garde-fou : tests/jalon4_6c. */
  function pjCmd() { var h = projHost(); return h && h.commands ? h.commands : null; }
  function pjAddEntry(pr, text, photos) { var c = pjCmd(); if (c) return c.addLogEntry(pr, text, photos); var e = { id: 'e' + uid(), ts: Date.now(), text: text, photos: photos }; pr.log.unshift(e); return e; }
  function pjAddTimeEntry(pr, ms, label) { var c = pjCmd(); if (c) { c.addTimeEntry(pr, ms, label); return; } pr.log.unshift({ id: 'e' + uid(), ts: Date.now(), text: label, ms: ms, photos: [] }); pr.workAt = Date.now(); pr.timer = { acc: 0, start: 0 }; }
  function pjEnsureTimer(pr) { var c = pjCmd(); if (c) { c.ensureTimer(pr); return; } if (!pr.timer) pr.timer = { acc: 0, start: 0 }; }
  function pjResetTimer(pr) { var c = pjCmd(); if (c) { c.resetTimer(pr); return; } pr.timer = { acc: 0, start: 0 }; }
  function pjEnsurePhotos(pr) { var c = pjCmd(); if (c) { c.ensurePhotos(pr); return; } if (!pr.photos) pr.photos = []; }
  function pjEnsureInspo(pr) { var c = pjCmd(); if (c) { c.ensureInspo(pr); return; } if (!Array.isArray(pr.inspo)) pr.inspo = []; }
  function pjAddPhoto(pr, id) { var c = pjCmd(); if (c) { c.addPhoto(pr, id); return; } pr.photos.push(id); }
  function pjAddCoverPhoto(pr, id) { var c = pjCmd(); if (c) { c.addCoverPhoto(pr, id); return; } if (!pr.photos) pr.photos = []; pr.photos.push(id); pr.cover = id; pr.coverPdf = false; }
  function pjAddInspoPhoto(pr, mediaId) { var c = pjCmd(); if (c) return c.addInspoPhoto(pr, mediaId); var e = { id: 'i' + uid(), mediaId: mediaId, mediaType: 'image' }; pr.inspo.push(e); return e; }
  function pjAddInspoIdea(pr, ideaId) { var c = pjCmd(); if (c) return c.addInspoIdea(pr, ideaId); var e = { id: 'i' + uid(), ideaId: ideaId }; pr.inspo.push(e); return e; }
  function pjClearCover(pr) { var c = pjCmd(); if (c) { c.clearCover(pr); return; } pr.cover = ''; }
  function pjClearCoverIf(pr, id) { var c = pjCmd(); if (c) { c.clearCoverIf(pr, id); return; } if (pr.cover === id) pr.cover = ''; }
  function pjPickCover(pr, key) { var c = pjCmd(); if (c) { c.pickCover(pr, key); return; } if (key === '__auto') { pr.cover = ''; pr.coverPdf = false; } else if (key === '__pdf') { pr.coverPdf = true; } else { pr.cover = key; pr.coverPdf = false; } }
  function pjRemovePhoto(pr, id) { var c = pjCmd(); if (c) { c.removePhoto(pr, id); return; } if (pr.cover === id) pr.cover = ''; pr.photos = (pr.photos || []).filter(function(x) { return x !== id; }); }
  /* ---- Notes vocales du journal (patch 85) : on MAINTIENT le bouton pour parler, on le RELÂCHE pour arrêter ;
         la note se réécoute dans la boîte du journal avant d'être enregistrée (entry.audio = { id: 'pja_…', ms }). ---- */
  var PJ_AUD_MAX = 120000, PJ_AUD_MIN = 500;
  function pjAudSupported() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
  function pjAudMime() { var L = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']; for (var i = 0; i < L.length; i++) { try { if (MediaRecorder.isTypeSupported(L[i])) return L[i]; } catch (e) {} } return ''; }
  function pjAudFmt(ms) { var s = Math.max(0, Math.round((ms || 0) / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function pjAudClear() { if (pjAud && pjAud.url) { try { URL.revokeObjectURL(pjAud.url); } catch (e) {} } pjAud = null; }
  function pjAudCleanup() { if (pjAud) { clearInterval(pjAud.tick); clearTimeout(pjAud.cap); if (pjAud.stream) pjAud.stream.getTracks().forEach(function(t) { t.stop(); }); } }
  function pjAudTime() { var el = document.getElementById('pjRecTime'); if (el && pjAud && pjAud.t0) el.textContent = pjAudFmt(Date.now() - pjAud.t0); }
  async function pjAudStart(btn, pointerId) {
    if (pjAud || !pjAudSupported()) { if (!pjAudSupported()) toast('Les notes vocales ne sont pas disponibles sur cet appareil.'); return; }
    var me = { st: 'req' }; pjAud = me;
    try { if (btn && pointerId != null && btn.setPointerCapture) btn.setPointerCapture(pointerId); } catch (e) {}
    var stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (er) { if (pjAud === me) pjAud = null; toast('Micro refusé : autorisez-le dans les réglages du navigateur.'); render(); return; }
    if (pjAud !== me) { stream.getTracks().forEach(function(t) { t.stop(); }); return; }   /* relâché avant l'autorisation */
    var mime = pjAudMime(), chunks = [], rec;
    try { rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
    catch (er2) { stream.getTracks().forEach(function(t) { t.stop(); }); pjAud = null; toast('Enregistrement impossible sur cet appareil.'); render(); return; }
    me.st = 'rec'; me.pid = S.curProj; me.rec = rec; me.stream = stream; me.t0 = Date.now();
    rec.ondataavailable = function(ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
    rec.onstop = function() {
      var ms = Date.now() - me.t0; pjAudCleanup();
      if (pjAud !== me) return;
      if (me.cancel || ms < PJ_AUD_MIN || !chunks.length) { pjAud = null; if (!me.cancel) toast('Maintenez le bouton pour enregistrer.'); render(); return; }
      var blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' });
      pjAud = { st: 'ready', blob: blob, ms: ms, url: URL.createObjectURL(blob), pid: me.pid }; render();
    };
    rec.start();
    var bt = document.querySelector('[data-act="pjRecHold"]'); if (bt) { bt.classList.add('is-rec'); bt.setAttribute('aria-pressed', 'true'); }
    var lv = document.getElementById('pjRecLive'); if (lv) lv.hidden = false;
    me.tick = setInterval(pjAudTime, 250); me.cap = setTimeout(function() { toast('Durée maximale atteinte (2 min).'); pjAudStop(false); }, PJ_AUD_MAX);
  }
  function pjAudStop(cancel) {
    if (!pjAud) return;
    if (pjAud.st === 'req') { pjAud = null; return; }
    if (pjAud.st !== 'rec') return;
    pjAud.cancel = !!cancel; try { if (pjAud.rec.state !== 'inactive') pjAud.rec.stop(); } catch (e) { pjAudCleanup(); pjAud = null; render(); }
  }
  function pjAudBind() {
    var sel = '[data-act="pjRecHold"]';
    document.addEventListener('pointerdown', function(e) { var b = e.target.closest && e.target.closest(sel); if (!b || (e.button != null && e.button > 0)) return; e.preventDefault(); pjAudStart(b, e.pointerId); });
    ['pointerup', 'pointercancel'].forEach(function(t) { document.addEventListener(t, function() { if (pjAud && (pjAud.st === 'rec' || pjAud.st === 'req')) pjAudStop(false); }); });
    document.addEventListener('contextmenu', function(e) { if (e.target.closest && e.target.closest(sel)) e.preventDefault(); });
    document.addEventListener('keydown', function(e) { var b = e.target.closest && e.target.closest(sel); if (b && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); pjAudStart(b, null); } });
    document.addEventListener('keyup', function(e) { if ((e.key === ' ' || e.key === 'Enter') && pjAud && pjAud.st === 'rec') pjAudStop(false); });
    window.addEventListener('blur', function() { if (pjAud && pjAud.st === 'rec') pjAudStop(false); });
  }
  function pjAudCheck() { if (pjAud && pjAud.st === 'ready' && pjAud.pid !== S.curProj) pjAudClear(); }   /* une note prête n'appartient qu'au projet où elle a été enregistrée */
  function pjAudHtml() {
    pjAudCheck();
    if (!pjAudSupported()) return '<span class="dos-muted">Les notes vocales ne sont pas disponibles sur cet appareil.</span>';
    var st = pjAud ? pjAud.st : 'idle', rec = st === 'rec' || st === 'req';
    if (st === 'ready') return '<div class="dos-aud" data-st="ready"><audio controls preload="metadata" src="' + esc(pjAud.url) + '" aria-label="Réécouter la note vocale"></audio><span class="dos-muted dos-num">' + pjAudFmt(pjAud.ms) + '</span>' +
      '<button type="button" class="dos-btn dos-btn--sm" data-act="pjAudRedo">Refaire</button><button type="button" class="dos-btn dos-btn--icon" data-act="pjAudDel" aria-label="Supprimer la note vocale">&#10005;</button></div>';
    return '<div class="dos-aud" data-st="' + (rec ? 'rec' : 'idle') + '"><button type="button" class="dos-btn dos-recbtn' + (rec ? ' is-rec' : '') + '" data-act="pjRecHold" aria-pressed="' + (rec ? 'true' : 'false') + '" aria-label="Maintenir pour enregistrer une note vocale">' +
      '<svg class="dos-recbtn__ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12h-2z"/></svg><span class="dos-recbtn__off">Maintenir pour parler</span><span class="dos-recbtn__on">Relâcher pour arrêter</span></button>' +
      '<span id="pjRecLive" class="dos-muted dos-num" aria-live="off"' + (rec ? '' : ' hidden') + '><span id="pjRecTime">0:00</span> / 2:00 max</span></div>';
  }
  function pjAudEntryHtml(en) {
    if (!en || !en.audio || !en.audio.id) return '';
    var u = getBlobUrl(en.audio.id);
    return '<div class="dos-aud dos-aud--entry"><audio controls preload="none" aria-label="Note vocale"' + (u ? ' src="' + esc(u) + '"' : ' data-blob-id="' + esc(en.audio.id) + '"') + '></audio>' + (en.audio.ms ? '<span class="dos-muted dos-num">' + pjAudFmt(en.audio.ms) + '</span>' : '') + '</div>';
  }
  /* Enregistre la note prête (s'il y en a une) et la rattache à l'entrée. Renvoie false si l'écriture échoue. */
  async function pjAudAttach(entry) {
    pjAudCheck();
    if (!pjAud || pjAud.st !== 'ready' || !entry) return true;
    try { var id = pjmNewId('pja_'); await pjmSave(id, pjAud.blob); entry.audio = { id: id, ms: pjAud.ms }; pjAudClear(); return true; }
    catch (e) { toast('Note vocale impossible à enregistrer.'); return false; }
  }
  function pjAudCommit(pr) {
    pjAudCheck();
    var text = S.pjDraft.trim(), withAudio = !!(pjAud && pjAud.st === 'ready');
    if (!text && !withAudio) { toast('Écrivez une entrée ou enregistrez une note vocale d\'abord.'); return; }
    var e = pjAddEntry(pr, text, []);
    function done() { S.pjDraft = ''; saveProjects(); render(); }
    if (!withAudio) { done(); return; }   /* sans note vocale : strictement le comportement d'avant (synchrone) */
    pjAudAttach(e).then(function(ok) { if (ok) done(); else pr.log = pr.log.filter(function(x) { return x !== e; }); });
  }
  function pjRemoveEntry(pr, entryId) { var c = pjCmd(); if (c) return c.removeLogEntry(pr, entryId); var en = pr.log.find(function(x) { return x.id === entryId; }), ph = []; if (en) { ph = (en.photos || []).slice(); if (en.audio && en.audio.id) ph.push(en.audio.id); if (pr.cover && (en.photos || []).indexOf(pr.cover) >= 0) pr.cover = ''; } pr.log = pr.log.filter(function(x) { return x.id !== entryId; }); return ph; }
  function pjRemoveInspo(pr, inspoId) { var c = pjCmd(); if (c) { c.removeInspo(pr, inspoId); return; } pr.inspo = pr.inspo.filter(function(x) { return x.id !== inspoId; }); }
  function pjAckIsland() { var c = pjCmd(); if (c) { c.ackIsland(S.projects, isIsland); return; } S.projects.forEach(function(x) { if (isIsland(x)) x.islandSeen = true; }); }
  function pjSetField(pr, field, value) { var c = pjCmd(); if (c) { c.setField(pr, field, value); return; } pr[field] = value; }
  function pjSetAgain(pr, v) { var c = pjCmd(); if (c) { c.setAgain(pr, v); return; } pr.again = v; }
  function pjSetRowsTotal(pr, v) { var c = pjCmd(); if (c) { c.setRowsTotal(pr, v); return; } pr.rowsTotal = parseInt(v, 10) || 0; }
  function pjDropGoal(pr) { var c = pjCmd(); if (c) { c.dropGoal(pr); return; } pr.sub = null; }
  function pjSetPlannedSkeins(pr, v) { var c = pjCmd(); if (c) { c.setPlannedSkeins(pr, v); return; } pr.plannedSkeins = Math.max(0, parseInt(v, 10) || 0); }
  function pjSetPlannedCount(col, v) { var c = pjCmd(); if (c) { c.setPlannedCount(col, v); return; } col.planned = Math.max(0, parseInt(v, 10) || 0); }
  function pjSetYarnField(y, f, v) { var c = pjCmd(); if (c) { c.setYarnField(y, f, v); return; } y[f] = f === 'planned' ? Math.max(0, parseInt(v, 10) || 0) : v; }
  function pjSetYarnName(y, v) { var c = pjCmd(); if (c) { c.setYarnName(y, v); return; } y.name = v; }
  function pjAddYarn(pr) { var c = pjCmd(), ys = pjYarns(pr); if (c) return c.addYarn(ys); var y = { id: 'y' + uid(), name: '', used: 0 }; ys.push(y); return y; }
  function pjRemoveYarn(pr, id) { var c = pjCmd(), ys = pjYarns(pr); if (c) { c.removeYarn(pr, ys, id); return; } pr.yarns = ys.filter(function(x) { return x.id !== id; }); }
  function pjAddPlannedColor(pr) { var c = pjCmd(); if (c) return c.addPlannedColor(pr); if (!Array.isArray(pr.plannedColors)) pr.plannedColors = []; var n = { id: 'pc' + uid(), hex: '', name: '', yarn: 'À définir' }; if (!pr.plannedColors.length && pr.plannedSkeins > 0) { n.planned = pr.plannedSkeins; pr.plannedSkeins = 0; } pr.plannedColors.push(n); return n; }
  function pjRemovePlannedColor(pr, id) { var c = pjCmd(); if (c) { c.removePlannedColor(pr, id); return; } var old = (pr.plannedColors || []).find(function(x) { return x.id === id; }); pr.plannedColors = (pr.plannedColors || []).filter(function(x) { return x.id !== id; }); if (!pr.plannedColors.length && old && old.planned > 0) pr.plannedSkeins = old.planned; }
  function pjToggleIslandReason(pr, r, on) { var c = pjCmd(); if (c) { c.toggleIslandReason(pr, r, on); return; } if (!Array.isArray(pr.islandReasons)) pr.islandReasons = []; if (on && pr.islandReasons.indexOf(r) < 0) pr.islandReasons.push(r); if (!on) pr.islandReasons = pr.islandReasons.filter(function(x) { return x !== r; }); }
  function pjDevReset(pr) { var c = pjCmd(); if (c) { c.devReset(pr); return; } delete pr.devAge; delete pr.islandSince; }
  function pjDevPause(pr, m) { var c = pjCmd(); if (c) { c.devPause(pr, m); return; } pr.devAge = Date.now() - m * 30.44 * 86400000 - 86400000; delete pr.islandSince; delete pr.islandSeen; }
  function pjCreate(o, seq) { var c = pjCmd(); if (c) return c.createProject(o, seq); var pr = { id: 'j' + uid(), seq: seq, name: o.name || 'Projet ' + seq, stage: o.stage || 'attente', patternId: o.patternId || '', cover: '', size: '', yarns: [], needles: '', rows: 0, log: [], timer: { acc: 0, start: 0 }, created: Date.now(), stageAt: {} }; pr.stageAt[pr.stage] = Date.now(); if (pr.stage === 'wip') pr.workAt = Date.now(); return pr; }
  function pjChangeStage(pr, from, st) { var c = pjCmd(); if (c) { c.changeStage(pr, from, st); return; } pr.stagePrev = from; if (st === 'termine' && pr.timer && pr.timer.start) { pr.timer.acc += Date.now() - pr.timer.start; pr.timer.start = 0; } pr.stage = st; pr.stageAt[st] = Date.now(); if (st === 'termine') { delete pr.islandSince; delete pr.islandPin; delete pr.leftIsland; } else if (st === 'wip' && from !== 'wip') { pr.workAt = Date.now(); } }
  function pjSetStageDate(pr, st, ts) { var c = pjCmd(); if (c) { c.setStageDate(pr, st, ts); return; } pr.stageAt = pr.stageAt || {}; pr.stageAt[st] = ts; }
  function pjPinToIsland(pr) { var c = pjCmd(); if (c) { c.pinToIsland(pr); return; } pr.islandPin = true; delete pr.leftIsland; pr.islandSeen = true; }
  function pjExitIsland(pr, was) { var c = pjCmd(); if (c) { c.exitIsland(pr, was); return; } delete pr.islandPin; if (was) pr.leftIsland = Date.now(); }
  function pjTouch(pr) { var c = pjCmd(); if (c) { c.touch(pr); return; } pr.workAt = Date.now(); }
  function pjEnsureLog(pr) { var c = pjCmd(); if (c) { c.ensureLog(pr); return; } if (!Array.isArray(pr.log)) pr.log = []; }
  function pjSetPatternId(pr, id) { var c = pjCmd(); if (c) { c.setPatternId(pr, id); return; } pr.patternId = id || ''; }
  function pjLinkProjects(list, id) { var c = pjCmd(); if (c) { c.linkProjects(list, id); return; } list.forEach(function(x) { x.patternId = id; }); }
  function pjUnlinkPattern(id) { var c = pjCmd(); if (c) { c.unlinkPattern(S.projects, id); return; } S.projects.forEach(function(x) { if (x.patternId === id) x.patternId = ''; }); }
  function pjRelinkPattern(from, to) { var c = pjCmd(); if (c) { c.relinkPattern(S.projects, from, to); return; } S.projects.forEach(function(x) { if (x.patternId === from) x.patternId = to; }); }
/* @segment 3 */
  function curPj() { return S.projects.find(function(x) { return x.id === S.curProj; }); }
  /* dreamOS 3.9 : le moteur pur de Projects (étape, fils et pelotes, plan de couleurs, notes, raisons WIP Island, dates) est délégué
     au module Projects quand il est engagé ; sinon code d'origine. Le projet concerné est toujours passé en paramètre. */
  function projHost() { var h = window.DreamOSProjectsHost; return h && h.enabled ? h : null; }
  function pjStageOf(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjStageOf(pr); return pr.stage === 'wip' || pr.stage === 'termine' ? pr.stage : 'attente'; }
/* @segment 4 */
  function projectsOf(pid) { return S.projects.filter(function(x) { return x.patternId === pid; }); }
  function nextPjSeq() { return S.projects.reduce(function(m, x) { return Math.max(m, x.seq || 0); }, 0) + 1; }
  function isAutoPjName(n) { var pjx = projHost(); if (pjx) return pjx.engine.isAutoPjName(n); return !n || n === 'Nouveau projet' || /^Projet \d+$/.test(n); }
  function newProject(o) {
    var seq = nextPjSeq();
    var pr = pjCreate(o, seq);
    projectsAdd(pr);
    return pr;
  }
  function lastActivity(pr) { var pjx = projHost(); if (pjx) return pjx.engine.lastActivity(pr); return (pr.log && pr.log[0] && pr.log[0].ts) || pr.stageAt[pr.stage] || pr.created; }
  function pjLegacyCover(pr) {
    var pjx = projHost(); if (pjx) return pjx.engine.pjLegacyCover(pr);
    /* ancienne couverture envoyée à part (pas une photo du projet, du journal ni de l'inspiration) */
    var c = pr.cover;
    if (!c || String(c).indexOf('pjc_') !== 0) return false;
    if ((pr.photos || []).indexOf(c) >= 0) return false;
    return !(pr.log || []).some(function(en) { return (en.photos || []).indexOf(c) >= 0; });
  }
  function pjCoverChoices(pr) {
    var out = [], seen = {};
    function add(id, grp) { if (id && !seen[id]) { seen[id] = 1; out.push({ id: id, grp: grp }); } }
    (pr.photos || []).forEach(function(id) { add(id, 'Photos du projet'); });
    if (pjLegacyCover(pr)) add(pr.cover, 'Photos du projet');
    (pr.log || []).forEach(function(en) { (en.photos || []).forEach(function(id) { add(id, 'Journal'); }); });
    inspoItems(pr).forEach(function(it) { if (it.mediaId && it.mediaType !== 'video') add(it.mediaId, 'Inspiration'); });
    var p = patternOf(pr);
    if (p) (p.photos || []).forEach(function(ph) { if (ph && ph.id) add(ph.id, 'Photos du patron'); });
    return out;
  }
  /* Couverture : 1) la première page du PDF si on l'a choisie, 2) la photo choisie (elle ne change plus,
     même si un PDF est lié ensuite), 3) sinon la première photo du projet, 4) sinon la page du PDF. */
  function pjCoverId(pr) {
    var p = patternOf(pr), th = p && p.thumb ? p.thumb : '';
    if (pr.coverPdf && th) return th;
    if (pr.cover && pjCoverChoices(pr).some(function(c) { return c.id === pr.cover; })) return pr.cover;
    if (pr.photos && pr.photos.length) return pr.photos[0];
    for (var i = 0; i < (pr.log || []).length; i++) if (pr.log[i].photos && pr.log[i].photos.length) return pr.log[i].photos[0];
    return th;
  }
  function pjCoverCardHtml(pr) {
    var p = patternOf(pr), th = p && p.thumb ? p.thumb : '', ch = pjCoverChoices(pr);
    var mode = (pr.coverPdf && th) ? 'pdf' : (pr.cover && ch.some(function(c) { return c.id === pr.cover; })) ? 'photo' : 'auto';
    var hasOwn = (pr.photos && pr.photos.length) || (pr.log || []).some(function(en) { return en.photos && en.photos.length; });
    var txt = mode === 'pdf' ? 'Couverture : la première page du PDF.' :
      mode === 'photo' ? 'Couverture : la photo choisie. Elle ne change pas, même si un PDF est lié.' :
      hasOwn ? 'Automatique : la première photo du projet.' : th ? 'Automatique : la première page du PDF.' : 'Aucune photo pour l’instant.';
    function tile(imgId, pick, label, on) {
      return '<button type="button" class="cvtile' + (on ? ' on' : '') + '" data-act="coverPick" data-id="' + esc(pick) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(label) + '">' + blobImg(imgId, label) + (on ? '<span class="cvck">✓</span>' : '') + '</button>';
    }
    var h = '<div class="card stack"><h3>Photo de couverture</h3><span class="sub">' + txt + '</span>';
    if (th) h += '<span class="sub cvgrp">Patron PDF</span><div class="cvrow">' + tile(th, '__pdf', 'Première page du PDF', mode === 'pdf') + '</div>';
    ['Photos du projet', 'Journal', 'Inspiration', 'Photos du patron'].forEach(function(g) {
      var l = ch.filter(function(c) { return c.grp === g; });
      if (!l.length) return;
      h += '<span class="sub cvgrp">' + esc(g) + '</span><div class="cvrow">' + l.map(function(c) { return tile(c.id, c.id, 'Choisir comme couverture', mode === 'photo' && pr.cover === c.id); }).join('') + '</div>';
    });
    h += '<div class="row"><label class="btn small primary" for="pjCover">+ Nouvelle photo</label><input id="pjCover" type="file" accept="image/*">' +
      '<button type="button" class="btn small" data-act="coverPick" data-id="__auto"' + (mode === 'auto' ? ' disabled' : '') + '>Automatique</button></div></div>';
    return h;
  }
  function pjPlannedTotal(pr) {
    var pjx = projHost(); if (pjx) return pjx.engine.pjPlannedTotal(pr);
    var cols = pr.plannedColors || [];
    if (cols.length) return cols.reduce(function(t, c) { return t + (c.planned > 0 ? c.planned : 0); }, 0);
    return pr.plannedSkeins > 0 ? pr.plannedSkeins : 0;
  }
  /* Au passage « En attente » → WIP : les pelotes prévues deviennent des fils avec leur nombre prévu */
  function pjApplyPlan(pr) {
    var pjx = projHost(); if (pjx) return pjx.engine.pjApplyPlan(pr);
    var ys = pjYarns(pr), cols = Array.isArray(pr.plannedColors) ? pr.plannedColors : [];
    function sync(src, base) {
      var y = src.yarnId && ys.find(function(x) { return x.id === src.yarnId; });
      if (y) { if (!(y.planned > 0) && src.planned > 0) y.planned = src.planned; return; }
      if (!(src.planned > 0 || base.hex || base.color)) return;
      y = { id: 'y' + uid(), name: '', brand: '', color: base.color || '', hex: base.hex || '', used: 0, planned: src.planned > 0 ? src.planned : 0 };
      ys.push(y); src.yarnId = y.id;
    }
    if (cols.length) cols.forEach(function(c) { sync(c, { color: c.name, hex: c.hex }); });
    else if (pr.plannedSkeins > 0) { var hold = { planned: pr.plannedSkeins, yarnId: pr.plannedYarnId }; sync(hold, {}); pr.plannedYarnId = hold.yarnId; }
  }
  function pjDeleteCardHtml(pr) {
    return '<div class="card stack"><h3>Supprimer</h3>' + (S.pjDel ? '<p class="sub">Supprimer définitivement « ' + esc(pr.name) + ' » et ses photos ?</p><div class="row"><button class="btn danger small" data-act="pjDelYes">Oui, supprimer</button><button class="btn small" data-act="pjDelNo">Annuler</button></div>' : '<button class="btn danger small" data-act="pjDel" style="align-self:flex-start">Supprimer ce projet</button>') + '</div>';
  }
/* @segment 5 */
  function pjHasPdf(pr) { var p = patternOf(pr); return !!(p && ((p.source && p.source.pdf) || pdfs.has(p.id))); }
  function setPjStage(pr, st, quiet) {
    var from = pjStageOf(pr);
    if (from === st) return;
    pjChangeStage(pr, from, st);
    if (from === 'attente') pjApplyPlan(pr);
    saveProjects();
    render();
    if (quiet) return;
    toastAct(st === 'wip' ? 'Projet en cours.' : st === 'termine' ? 'Projet terminé, bravo !' : 'Remis en attente.', 'Annuler', 'undoPj', pr.id);
  }
  function pjStageAction(pr) {
    var st = pjStageOf(pr), id = esc(pr.id);
    if (st === 'attente') return '<button class="btn small primary" data-act="pjStep" data-v="wip" data-id="' + id + '">Commencer</button>';
    if (st === 'wip') return '<button class="btn small primary" data-act="pjStep" data-v="termine" data-id="' + id + '">Marquer terminé</button>';
    return '';
  }
  /* Ordre manuel (Classer) : pr.order (nombre) ; sans ordre -> activité récente */
  function pjOrderCmp(a, b) {
    var oa = typeof a.order === 'number', ob = typeof b.order === 'number';
    if (oa && ob && a.order !== b.order) return a.order - b.order;
    if (oa !== ob) return oa ? -1 : 1;
    return lastActivity(b) - lastActivity(a);
  }
  function pjMove(id, d) {
    var pr = S.projects.find(function(x) { return x.id === id; }); if (!pr) return;
    var st = pjStageOf(pr), l = S.projects.filter(function(x) { return pjStageOf(x) === st; }).sort(pjOrderCmp);
    var i = l.indexOf(pr), j = i + d; if (j < 0 || j >= l.length) return;
    l[i] = l[j]; l[j] = pr; l.forEach(function(x, k) { x.order = k; });
    saveProjects(); render();
  }
  function pjFilter() {
    var q = (S.pjQ || '').toLowerCase().trim();
    document.querySelectorAll('[data-pjq]').forEach(function(el) { el.hidden = !!q && el.getAttribute('data-pjq').indexOf(q) < 0; });
  }
/* @segment 6 */
  function pjCardHtml(pr, ix) {
    var rank = typeof ix === 'number' ? ix + 1 : 0;
    var cid = pjCoverId(pr), p = patternOf(pr), n = (pr.log || []).length, st = pjStageOf(pr);
    var cover = cid ? blobImg(cid, pr.name) : '<span class="ph">Ajouter une photo</span>';
    var info = [];
    if (p) info.push(esc(p.title));
    if (pr.wipSet && st === 'wip') info.push('Set : ' + esc(pr.wipSet));
    if (st === 'wip' && statOn('days')) { var dsn = daysSince(pjStartTs(pr)); if (isFinite(dsn)) info.push('commencé il y a ' + dsn + ' j'); }
    if (st === 'termine' && ratingAvg(pr)) info.push('★ ' + ratingAvg(pr));
    if (st === 'termine' && pr.stageAt.termine && statOn('days')) info.push('terminé le ' + new Date(pr.stageAt.termine).toLocaleDateString('fr-BE'));
    if (n) info.push(n + ' entrée' + (n > 1 ? 's' : ''));
    var tot = tmTotal(pr);
    if (tot >= 60000 && statOn('time')) info.push('⏱ Tricoté : <span class="num" data-tmtot="' + esc(pr.id) + '">' + tmShort(tot) + '</span>');
    if (isIsland(pr)) info.push('Sur l’île depuis ' + Math.max(islandCfg().months, Math.floor((Date.now() - pjLastTouch(pr)) / 86400000 / 30.44)) + ' mois');
    var skn = pjSkeins(pr);
    if (skn && statOn('skeins')) info.push('🧶 ' + pjSkeinsTxt(pr));
    if (st === 'attente') { var ptot = pjPlannedTotal(pr); if (ptot > 0) info.push('🧶 ' + ptot + ' pelote' + (ptot > 1 ? 's' : '') + ' prévue' + (ptot > 1 ? 's' : '')); }
    {
      var stKey = st === 'attente' ? 'waiting' : st === 'wip' ? 'wip' : 'done', pid = esc(pr.id);
      var tot2 = pr.rowsTotal || 0, rw = pr.rows || 0, pct = tot2 > 0 ? Math.min(100, Math.round(rw / tot2 * 100)) : 0;
      var meta = [];
      if (st === 'wip') meta.push(tot2 > 0 ? 'Rang ' + rw + ' sur ' + tot2 + ', ' + pct + ' %' : 'Rang ' + rw);
      var infoTxt = info.filter(function(x) { return !p || x !== esc(p.title); });
      var prog = st === 'wip' && tot2 > 0 ? '<span class="dos-meter" role="img" aria-label="Avancement ' + pct + ' %"><i style="width:' + pct + '%"></i></span>' : '';
      var side = S.pjRank ? '<span class="dos-pcard__mv"><button type="button" class="dos-btn" data-act="pjMove" data-v="-1" data-id="' + pid + '" aria-label="Monter ' + esc(pr.name || 'ce projet') + '"' + (rank === 1 ? ' disabled' : '') + '>▲</button><button type="button" class="dos-btn" data-act="pjMove" data-v="1" data-id="' + pid + '" aria-label="Descendre ' + esc(pr.name || 'ce projet') + '"' + (ix === (pjListLen - 1) ? ' disabled' : '') + '>▼</button></span>' : st === 'wip' ? '<button type="button" class="dos-pcard__quick" data-act="pjQuick" data-id="' + pid + '" aria-label="Ajouter un rang à ' + esc(pr.name || 'ce projet') + '">+1</button>' :
        st === 'attente' ? '<span class="dos-pcard__quick2"><button type="button" class="dos-btn" data-act="openPj" data-id="' + pid + '">Fiche</button><button type="button" class="dos-btn dos-btn--primary" data-act="pjStep" data-v="wip" data-id="' + pid + '">Démarrer</button></span>' : '';
      return '<article class="dos-panel dos-pcard dos-pcard--row" data-pjq="' + esc(((pr.name || '') + ' ' + (p ? p.title : '')).toLowerCase()) + '"' + (S.pjQ && ((pr.name || '') + ' ' + (p ? p.title : '')).toLowerCase().indexOf(S.pjQ.toLowerCase().trim()) < 0 ? ' hidden' : '') + ' data-status="' + stKey + '"><button type="button" class="dos-pcard__main" data-act="openPj" data-id="' + pid + '">' +
        '<span class="dos-pcard__thumb">' + (cid ? blobImg(cid, pr.name) : '<span class="dos-muted">Page 1</span>') + '<i class="dos-pcard__rank">' + (rank || '') + '</i></span>' +
        '<span class="dos-pcard__txt"><b class="dos-pcard__title2">' + esc(pr.name || 'Sans nom') + '</b>' + (p ? '<span class="dos-muted">' + esc(p.title) + '</span>' : '') + prog +
        '<span class="dos-muted">' + (meta.concat(infoTxt).join(' · ')) + '</span>' + (isIsland(pr) ? islandMiniTags(pr) : '') + '</span></button>' + side + '</article>';
    }
    return '<div class="pcard"><button class="cover" data-act="openPj" data-id="' + esc(pr.id) + '" aria-label="Ouvrir le projet">' + cover + '</button><div class="pinfo">' +
      '<div class="stack" style="gap:4px"><button type="button" class="ptitle" data-act="openPj" data-id="' + esc(pr.id) + '">' + esc(pr.name || 'Sans nom') + '</button>' +
      (info.length ? '<span class="sub">' + info.join(' · ') + '</span>' : '') + (isIsland(pr) ? islandMiniTags(pr) : '') + '</div>' +
      '<div class="stack" style="gap:6px;margin-top:6px">' + pjStageAction(pr) +
      (pjHasPdf(pr) ? '<button class="btn small" data-act="viewPdf" data-id="' + esc(pr.patternId) + '" data-pj="' + esc(pr.id) + '">Voir le PDF</button>' : '') +
      '</div></div></div>';
  }
/* @segment 7 */
  function statOn(k) { var st = S.ui && S.ui.stats; return !st || st[k] !== false; }
/* @segment 8 */
  function pjYarns(pr) {
    var pjx = projHost(); if (pjx) return pjx.engine.pjYarns(pr);
    if (!Array.isArray(pr.yarns)) {
      pr.yarns = [];
      if (pr.yarn && String(pr.yarn).trim()) pr.yarns.push({ id: 'y' + uid(), name: String(pr.yarn).trim(), used: 0 });
      delete pr.yarn;
    }
    return pr.yarns;
  }
  function pjSkeins(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjSkeins(pr); return pjYarns(pr).reduce(function(t, y) { return t + (y.used || 0); }, 0); }
  function pjYarnNames(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjYarnNames(pr); return pjYarns(pr).map(function(y) { return [y.name, y.brand, y.color].join(' '); }).join(' '); }
/* @segment 9 */
  function pjStatsHtml(pr, st) {
    var out = [], id = esc(pr.id);
    if (statOn('days')) out.push('<div><b class="num">' + (st === 'wip' ? (isFinite(daysSince(pjStartTs(pr))) ? daysSince(pjStartTs(pr)) + ' j' : '—') : st === 'termine' && pr.stageAt.termine ? new Date(pr.stageAt.termine).toLocaleDateString('fr-BE') : '—') + '</b><span>' + (st === 'wip' ? 'depuis le début' : st === 'termine' ? 'terminé le' : 'pas commencé') + '</span></div>');
    if (statOn('time')) out.push('<div><b class="num" data-tmtot="' + id + '">' + tmShort(tmTotal(pr)) + '</b><span>tricoté au total</span></div>');
    if (statOn('rows')) out.push('<div><b class="num">' + (pr.rows || 0) + '</b><span>rangs comptés</span></div>');
    if (statOn('skeins')) out.push('<div><b class="num" data-skeins="' + id + '">' + pjSkeinsTxt(pr) + '</b><span>pelote(s) utilisée(s)</span></div>');
    return out.length ? '<div class="pjst" style="grid-template-columns:repeat(' + (out.length === 4 ? 2 : out.length) + ',minmax(0,1fr))">' + out.join('') + '</div>' : '';
  }
  function yarnRowHtml(y) { return dz(yarnRowHtmlRaw(y)); }
  function yarnRowHtmlRaw(y) {
    var id = esc(y.id), on = statOn('skeins');
    function fld(k, ph) { return '<input class="in" data-yf="' + k + '" data-id="' + id + '" value="' + esc(y[k] || '') + '" placeholder="' + ph + '" aria-label="' + ph + '">'; }
    return '<div class="yrow" data-yrow="' + id + '">' +
      '<div class="yl"><input class="in" data-yn="' + id + '" value="' + esc(y.name || '') + '" placeholder="Nom du fil" aria-label="Nom du fil">' +
      '<button type="button" class="icon-btn" data-act="yarnDel" data-id="' + id + '" aria-label="Retirer ce fil">&#10005;</button></div>' +
      '<div class="yl">' + fld('brand', 'Marque') + colorBtnHtml('y:' + y.id, y, 'y') + '</div><div class="cpal" data-cpal="y:' + id + '" hidden></div>' +
      (on ? '<div class="yl"><label class="yplan"><span class="sub">Pelotes prévues</span><input class="in" type="number" inputmode="numeric" min="0" step="1" data-yf="planned" data-id="' + id + '" value="' + (y.planned > 0 ? y.planned : '') + '" placeholder="0" aria-label="Pelotes prévues"></label>' +
        '<span class="yskein"' + (((y.name && String(y.name).trim()) || y.planned > 0) ? '' : ' hidden') + '><button type="button" class="icon-btn" data-act="yarnInc" data-id="' + id + '" data-v="-1" aria-label="Retirer une pelote">−</button>' +
        '<button type="button" class="btn small yinc" data-act="yarnInc" data-id="' + id + '" data-v="1" aria-label="Une pelote de plus">🧶 <b class="num" data-yused="' + id + '">' + yarnCountTxt(y) + '</b></button></span></div>' : '') +
      '</div>';
  }
  function yarnsHtml(pr) { return dz(yarnsHtmlRaw(pr)); }
  function yarnsHtmlRaw(pr) {
    return '<div class="fl"><span class="n">Fil</span><div class="stack" id="yarnList" style="gap:6px">' + pjYarns(pr).map(yarnRowHtml).join('') + '</div>' +
      '<div class="stack" style="gap:6px;align-items:flex-start"><button type="button" class="btn small" data-act="yarnAdd">+ Ajouter un fil</button>' +
      (statOn('skeins') ? '<span class="sub">Appuyez sur 🧶 à côté d\'un fil pour compter une pelote utilisée de plus.</span>' : '') + '</div></div>';
  }
/* @segment 10 */
  function pjLastTouch(pr) {
    var pjx = projHost(); if (pjx) return pjx.engine.pjLastTouch(pr);
    if (pr.timer && pr.timer.start) return Date.now();
    if (pr.devAge) return pr.devAge; // simulation de test des réglages
    var rowsAt=(pr.rts&&pr.rts.length)?pr.rts[pr.rts.length-1]:0;
    return Math.max(pr.workAt||0, rowsAt||0, (pr.stageAt&&pr.stageAt.wip)||0, pr.created||0);
  }
/* @segment 11 */
  function pjStartTs(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjStartTs(pr); var t = (pr.stageAt && pr.stageAt.wip) || pr.created; return pr.devAge ? Math.min(t, pr.devAge) : t; }
/* @segment 12 */
  function yarnCountTxt(y) { var pjx = projHost(); if (pjx) return pjx.engine.yarnCountTxt(y); return (y.used || 0) + (y.planned > 0 ? ' / ' + y.planned : ''); }
  function pjSkeinsTxt(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjSkeinsTxt(pr); var pl = pjYarns(pr).reduce(function(t, y) { return t + (y.planned || 0); }, 0); return pjSkeins(pr) + (pl > 0 ? ' / ' + pl : ''); }
/* @segment 13 */
  function tmLogMs(en) {
    var th = toolsHost(); if (th) return th.stopwatch.logMs(en);
    if (en && typeof en.ms === 'number') return en.ms;
    var m = /^Temps tricoté : (\d+):(\d\d):(\d\d)/.exec((en && en.text) || '');
    return m ? ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 : 0;
  }
  function tmTotal(pr) { var th = toolsHost(); if (th) return th.stopwatch.total(pr); var t = tmMs(pr); (pr.log || []).forEach(function(en) { t += tmLogMs(en); }); return t; }
  function tmShort(ms) {
    var th = toolsHost(); if (th) return th.stopwatch.short(ms);
    var m = Math.floor(ms / 60000), h = Math.floor(m / 60);
    if (ms > 0 && m < 1) return '< 1 min';
    return h ? h + ' h ' + (m % 60 < 10 ? '0' : '') + (m % 60) : m + ' min';
  }
  function tmMs(pr) { var th = toolsHost(); if (th) return th.stopwatch.elapsed(pr); var t = pr.timer; return t ? (t.acc || 0) + (t.start ? Date.now() - t.start : 0) : 0; }
  function tmFmt(ms) {
    var th = toolsHost(); if (th) return th.stopwatch.format(ms);
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function tmToggle(pr) {
    var th = toolsHost();
    if (th) th.stopwatch.toggle(pr, toolsCtx());
    else {
    S.projects.forEach(function(x) { if (x !== pr && x.timer && x.timer.start) { x.timer.acc += Date.now() - x.timer.start; x.timer.start = 0; } });
    pjEnsureTimer(pr);
    if (!pr.timer.start && pjStageOf(pr) === 'attente') setPjStage(pr, 'wip'); /* lancer le chrono = le projet est commencé */
    pr.workAt = Date.now();
    if (pr.timer.start) { pr.timer.acc += Date.now() - pr.timer.start; pr.timer.start = 0; } else pr.timer.start = Date.now();
    }
    saveProjects(); render();
  }
  function tmBar() {
    var r = S.projects.filter(function(x) { return x.timer && x.timer.start; })[0];
    if (!r || (S.tab === 'pjd' && S.curProj === r.id)) return '';
    return '<div class="tbar"><button class="btn small nm" data-act="openPj" data-id="' + esc(r.id) + '">⏱ ' + esc(r.name) + '</button><span class="num" data-timer="' + esc(r.id) + '">' + tmFmt(tmMs(r)) + '</span><button class="btn small primary" data-act="tmToggle" data-id="' + esc(r.id) + '">Pause</button></div>';
  }
/* @segment 14 */
  function needleOpts(cur) {
    var l = NEEDLES.slice();
    if (cur && l.indexOf(cur) < 0) l.unshift(cur);
    return '<option value="">— Choisir —</option>' + l.map(function(n) { return '<option value="' + esc(n) + '"' + (cur === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('');
  }

  function viewPj() {
    var st = S.pjStage === 'island' ? 'wip' : S.pjStage;
    var all = S.projects.filter(function(x) { return pjStageOf(x) === st; }).sort(pjOrderCmp);
    var isl = st === 'wip' ? all.filter(isIsland) : [];
    if (S.pjIsland && !isl.length) S.pjIsland = false;
    var empty = {
      attente: 'Les projets dont vous avez le patron mais que vous n\'avez pas encore commencés.',
      wip: 'Vos tricots en cours. Commencez un projet depuis « En attente ».',
      termine: 'Vos projets terminés apparaîtront ici.'
    };
    if (S.pjIsland && st === 'wip') {
      return '<div class="top"><button class="icon-btn" data-act="islandClose" aria-label="Retour aux WIP">' + ico('back') + '</button><h1 class="grow">WIP island</h1><span class="chip mute num">' + isl.length + '</span></div>' +
        '<div class="pgrid">' + isl.map(function(x, i) { return pjCardHtml(x, i); }).join('') + '</div>';
    }
    var list = st === 'wip' ? all.filter(function(x) { return !isIsland(x); }) : all;
    pjListLen = list.length; var cards, setsHtml = '';
    if (st === 'wip' && !S.pjRank) { var gr = setGroups(list), ixc = { n: 0 }; setsHtml = setSectionsHtml(gr.sets, ixc); cards = gr.rest.map(function(x) { return kxSetSel(x, pjCardHtml(x, ixc.n++)); }).join(''); }
    else cards = list.map(function(x, i) { return pjCardHtml(x, i); }).join('');
    return '<header class="dos-pagehead dos-row dos-between"><div><h1 class="dos-h1">Mes projets</h1><p class="dos-muted">Vos tricots, avec leurs compteurs et leur journal.</p> </div><span class="dos-row"><button type="button" class="dos-btn" data-act="pjRank" aria-pressed="' + !!S.pjRank + '">' + (S.pjRank ? 'OK' : 'Classer') + '</button>' + (st === 'wip' && list.length > 1 ? '<button type="button" class="dos-btn" data-act="kxSetMode" aria-pressed="' + !!KX.setMode + '">Lier en set</button>' : '') + '<button type="button" class="dos-btn dos-btn--primary" data-act="newPj">Nouveau projet</button></span></header>' +
      (S.pjRank ? '<p class="dos-muted">Classez vos projets par priorité : le 1 passe en premier.</p>' : '') +
      '<input type="search" class="dos-input dos-pjsearch" id="pjSearch" placeholder="Rechercher un projet" aria-label="Rechercher un projet" value="' + esc(S.pjQ || '') + '">' +
      '<div class="dos-seg dos-seg--one dos-spaced" role="group" aria-label="État des projets">' + PJ_STAGES.map(function(x) {
        var n = S.projects.filter(function(p) { return pjStageOf(p) === x[0]; }).length;
        return '<button type="button" data-act="pjStage" data-v="' + x[0] + '" data-status="' + (x[0] === 'attente' ? 'waiting' : x[0] === 'wip' ? 'wip' : 'done') + '" aria-pressed="' + (st === x[0]) + '">' + esc(STAGE_ONE[x[0]]) + ' (' + n + ')</button>'; }).join('') + '</div>' +
      (st === 'wip' && KX.setMode ? setPanelHtml(list) : '') +
      (st === 'wip' ? islandNoteHtml(isl.filter(function(x) { return !x.islandSeen; })) : '') +
      (st === 'wip' && isl.length ? islandFolderHtml(isl.length) : '') +
      setsHtml + (cards ? '<div class="dos-pgrid">' + cards + '</div>' : setsHtml ? '' :
        '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">' + esc(empty[st]) + '</p><button type="button" class="dos-btn dos-btn--primary" data-act="newPj">+ Nouveau projet</button></div>');
    
  }
/* @segment 15 */
  function ratingAvg(pr) {
    var pjx = projHost(); if (pjx) return pjx.engine.ratingAvg(pr);
    var r = pr.rating || {}, s = 0, n = 0;
    ['pattern', 'yarn', 'result', 'fit', 'comfort'].forEach(function(k) { if (r[k] > 0) { s += r[k]; n++; } });
    return n ? (Math.round(s / n * 10) / 10).toString().replace('.', ',') : '';
  }
  function starBtns(k, val) {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<button type="button" class="star' + (i <= val ? ' on' : '') + '" data-act="rate" data-k="' + k + '" data-v="' + i + '" aria-label="' + i + ' sur 5">★</button>';
    return h;
  }
  function ratingHtml(pr) {
    var r = pr.rating || {};
    return '<div class="card stack"><div class="row"><h3 class="grow">Mon avis</h3><span class="chip mute num" id="ratingAvg">' + (ratingAvg(pr) ? '★ ' + ratingAvg(pr) : '') + '</span></div>' +
      RATING_KEYS.map(function(c) {
        return '<div class="rrow"><div class="rl"><b>' + esc(c[1]) + '</b><span class="sub">' + esc(c[2]) + '</span></div><div class="stars" data-stars="' + c[0] + '">' + starBtns(c[0], r[c[0]] || 0) + '</div></div>';
      }).join('') +
      '<label class="toggle"><input type="checkbox" data-again="1"' + (pr.again ? ' checked' : '') + '> Je le retricoterais</label>' +
      '<label class="fl"><span class="n">Pour la prochaine fois</span><textarea class="in" rows="2" data-pj="ratingNote" placeholder="Ce que je referais autrement, modifications à noter…">' + esc(pr.ratingNote || '') + '</textarea></label></div>';
  }
  function yarnsLockedHtml(pr) { return dz(yarnsLockedHtmlRaw(pr)); }
  function yarnsLockedHtmlRaw(pr) {
    var ys = pjYarns(pr);
    return '<div class="fl"><span class="n">Fil</span>' + (ys.length ? '<div class="stack" style="gap:6px">' + ys.map(function(y) {
      var hex = /^#[0-9a-f]{6}$/i.test(y.hex || '') ? y.hex : '', det = [y.brand, y.color].filter(Boolean).join(' · ');
      return '<div class="ro yro">' + (hex ? '<i class="cdot" style="background:' + hex + '"></i>' : '') + '<span class="grow">' + esc(y.name || 'Fil sans nom') + (det ? ' <span class="sub">· ' + esc(det) + '</span>' : '') + '</span>' + (y.used ? '<span class="sub">🧶 ' + yarnCountTxt(y) + '</span>' : '') + '</div>';
    }).join('') + '</div>' : '<div class="ro">—</div>') + '</div>';
  }
/* @segment 16 */

  function plannedColorsHtml(pr) { return dz(plannedColorsHtmlRaw(pr)); }
  function plannedColorsHtmlRaw(pr) {
    if (!Array.isArray(pr.plannedColors)) pr.plannedColors = [];
    var openKey = S.colorOpen; S.colorOpen = null;
    var rows = pr.plannedColors.map(function(c) {
      var key = 'p:' + c.id;
      return '<div class="planned-color" data-pcolor-row="' + esc(c.id) + '"><div class="pc-top">' + colorBtnHtml(key, c, 'p') +
        '<label class="yplan"><span class="sub">Pelotes</span><input class="in" type="number" inputmode="numeric" min="0" step="1" data-pcplan="' + esc(c.id) + '" value="' + (c.planned > 0 ? c.planned : '') + '" placeholder="0" aria-label="Pelotes prévues pour cette couleur"></label>' +
        '<button class="icon-btn" data-act="plannedColorDel" data-id="' + esc(c.id) + '" aria-label="Retirer cette couleur">×</button></div>' +
        '<div class="cpal" data-cpal="' + esc(key) + '"' + (openKey === key ? '>' + colorPalHtml(key, c.hex) : ' hidden>') + '</div></div>';
    }).join('');
    return '<div class="card stack"><div class="row"><h3 class="grow">Couleurs de fil prévues</h3><span class="chip mute">' + pr.plannedColors.length + '</span></div>' +
      '<div class="planned-colors" id="plannedColors">' + rows + '</div>' +
      '<button type="button" class="btn small" data-act="plannedColorAdd">+ Ajouter une couleur</button>' +
      '<div class="fl"><span class="n">Pelotes prévues</span>' + (pr.plannedColors.length ?
        '<span class="sub">Total : <b class="num" data-pjplantotal>' + pjPlannedTotal(pr) + '</b> pelote(s). Indiquez le nombre pour chaque couleur ci-dessus.</span>' :
        '<input class="in" id="plannedSkeins" type="number" inputmode="numeric" min="0" step="1" data-pjplan="1" value="' + (pr.plannedSkeins > 0 ? pr.plannedSkeins : '') + '" placeholder="0" aria-label="Nombre de pelotes prévues">') +
      '<span class="sub">Ce nombre est repris automatiquement quand le projet passe en WIP.</span></div></div>';
  }



  function stitchMarkersHtml(pr) {
    var ms=(pr.stitchMarkers||[]).slice().sort(function(a,b){return (+a.row||0)-(+b.row||0);});
    return '<div class="card stack"><div class="row"><h3 class="grow">Stitch markers</h3><span class="chip mute">'+ms.length+'</span></div>' +
      '<p class="sub">Garde une trace des rangs importants de ce projet.</p>' +
      '<div class="row"><label class="fl grow"><span class="n">Rang à marquer</span><input class="in" id="stitchRow" type="number" min="1" step="1" value="'+Math.max(1,pr.rows||1)+'" inputmode="numeric"></label><label class="fl grow"><span class="n">Repère (facultatif)</span><input class="in" id="stitchLabel" maxlength="48" placeholder="ex. début des diminutions"></label></div>' +
      '<button class="btn primary" data-act="stitchAdd" data-id="'+esc(pr.id)+'">Ajouter le stitch marker</button>' +
      (ms.length?'<div class="stack" style="gap:6px">'+ms.map(function(m){return '<div class="row card" style="padding:8px 10px"><b class="num">Rang '+esc(m.row)+'</b><span class="grow">'+esc(m.label||'Repère')+'</span><button class="btn small" data-act="stitchDel" data-id="'+esc(pr.id)+'" data-mid="'+esc(m.id)+'" aria-label="Supprimer le marqueur">✕</button></div>';}).join('')+'</div>':'<span class="sub">Aucun marqueur pour le moment.</span>')+'</div>';
  }

  function pjTimerCardHtml(pr) {
    var run = !!(pr.timer && pr.timer.start), tms = tmMs(pr);
    return '<div class="card stack"><h3>Chronomètre</h3><div class="timer-big" data-timer="' + esc(pr.id) + '">' + tmFmt(tms) + '</div>' +
      '<div class="row"><button class="btn primary grow" data-act="tmToggle" data-id="' + esc(pr.id) + '">' + (run ? 'Pause' : (tms > 0 ? 'Reprendre' : 'Démarrer')) + '</button>' +
      '<button class="btn" data-act="tmLog">Ajouter au journal</button><button class="btn small" data-act="tmReset">Remettre à 0</button></div>' +
      '<span class="sub">Il continue de tourner même si vous changez de page.</span></div>';
  }
/* @segment 17 */
  function pjSetPattern(pr, id) {
    pjSetPatternId(pr, id);
    if (id && isAutoPjName(pr.name)) { var lp = S.patterns.find(function(x) { return x.id === id; }); if (lp) pjSetField(pr, 'name', lp.title); }
    saveProjects(); render();
  }
  /* Matériel & finitions (champs optionnels : pr.extras {zip,btn} ; pr.fin {bloque,fils,bz}) */
  function pjExtras(pr) { return pr.extras || {}; }
  function pjBzLabel(pr) { var e = pjExtras(pr); return e.zip && e.btn ? 'Zip et boutons' : e.zip ? 'Zip' : 'Boutons'; }
  function pjFinItems(pr) {
    var f = pr.fin || {}, e = pjExtras(pr), it = [['Bloqué', !!f.bloque, 'bloque'], ['Fils rentrés', !!f.fils, 'fils']];
    if (e.zip || e.btn) it.push([pjBzLabel(pr), !!f.bz, 'bz']);
    return it;
  }
  function pjFinCount(pr) { var it = pjFinItems(pr); return [it.filter(function(x) { return x[1]; }).length, it.length]; }
  function pjSkeinSum(pr) { var t = 0, u = 0; pjYarns(pr).forEach(function(y) { t += y.planned > 0 ? y.planned : 0; u += y.used || 0; }); return t || u ? u + ' / ' + t + ' pelotes' : 'aucun fil'; }
  function pjMatItems(pr, p, steps) {
    var e = pjExtras(pr), a = [];
    pjYarns(pr).forEach(function(y) {
      var hex = /^#[0-9a-f]{6}$/i.test(y.hex || '') ? y.hex : '';
      a.push('<li><i class="dos-dot"' + (hex ? ' style="background:' + hex + '"' : '') + '></i><span><b>Fil</b> ' + esc([y.name || 'Sans nom', y.brand, y.color].filter(Boolean).join(', ')) + (y.planned > 0 ? ' · ' + y.planned + ' pelote' + (y.planned > 1 ? 's' : '') + ' prévue' + (y.planned > 1 ? 's' : '') : '') + '</span>' + (steps && statOn('skeins') ? '<span class="yskein dos-matstep"><button type="button" class="icon-btn" data-act="yarnInc" data-id="' + esc(y.id) + '" data-v="-1" aria-label="Retirer une pelote">−</button><button type="button" class="btn small yinc" data-act="yarnInc" data-id="' + esc(y.id) + '" data-v="1" aria-label="Une pelote de plus">🧶 <b class="num" data-yused="' + esc(y.id) + '">' + yarnCountTxt(y) + '</b></button></span>' : '') + '</li>');
    });
    if (e.zip) a.push('<li><i class="dos-dot"></i><span><b>Zip</b> prévu</span></li>');
    if (e.btn) a.push('<li><i class="dos-dot"></i><span><b>Boutons</b> prévus</span></li>');
    var nl = needleListOf(pr).filter(function(e) { return e.size; });
    if (nl.length) a.push('<li><i class="dos-dot"></i><span><b>Aiguilles</b> ' + esc(nl.map(needleLabel).join(', ')) + '</span></li>');
    var nm = (pr.stitchMarkers || []).length; if (nm) a.push('<li><i class="dos-dot"></i><span><b>Marqueurs</b> ' + nm + '</span></li>');
    return a.length ? a.join('') : '<li><span class="dos-muted">Rien de prévu pour l\'instant.</span></li>';
  }
  function pjMatCardHtml(pr, p, st) {
    var e = pjExtras(pr), ro = st === 'termine';
    return '<div class="dos-pjmat"><div class="dos-row dos-between"><b>Matériel</b><span class="dos-muted">' + pjSkeinSum(pr) + '</span></div><ul class="dos-matlist">' + pjMatItems(pr, p, st === 'wip') + '</ul>' +
      (ro || st === 'wip' ? '' : '<span class="dos-label">Zip et boutons</span><div class="dos-szs dos-szs--2"><button type="button" class="dos-btn dos-szbtn" data-act="pjExtra" data-v="zip" aria-pressed="' + !!e.zip + '">Zip</button><button type="button" class="dos-btn dos-szbtn" data-act="pjExtra" data-v="btn" aria-pressed="' + !!e.btn + '">Boutons</button></div><span class="dos-muted">Si vous en prévoyez, la case correspondante apparaît dans les finitions du projet terminé.</span>') + '</div>';
  }
  /* WIP : bloc repliable (fermé par défaut) = zip, boutons, fils (ajout / modification) */
  function pjMatEditHtml(pr) {
    var e = pjExtras(pr);
    return '<div class="dos-pjmat dos-matedit"><div class="dos-row dos-between"><b>Modifier le matériel</b></div><span class="dos-label">Zip et boutons</span><div class="dos-szs dos-szs--2"><button type="button" class="dos-btn dos-szbtn" data-act="pjExtra" data-v="zip" aria-pressed="' + !!e.zip + '">Zip</button><button type="button" class="dos-btn dos-szbtn" data-act="pjExtra" data-v="btn" aria-pressed="' + !!e.btn + '">Boutons</button></div><span class="dos-muted">Si vous en prévoyez, la case correspondante apparaît dans les finitions du projet terminé.</span>' + yarnsHtmlRaw(pr) + '</div>';
  }
  function pjFinTileHtml(pr, open) {
    var c = pjFinCount(pr), it = pjFinItems(pr);
    var tile = '<button type="button" class="dos-minitile" data-act="pjFinTog" aria-expanded="' + !!open + '"><span class="dos-muted">Finitions</span><b>' + c[0] + ' / ' + c[1] + '</b>' + it.map(function(x) { return '<span class="dos-fin"><i class="dos-dot' + (x[1] ? ' is-on' : '') + '"></i>' + esc(x[0]) + '</span>'; }).join('') + '</button>';
    var f = pr.fin || {}, panel = open ? '<div class="dos-finpanel">' + it.map(function(x) {
      return '<div><span class="dos-label">' + esc(x[0]) + '</span><div class="dos-szs dos-szs--2" role="group" aria-label="' + esc(x[0]) + '"><button type="button" class="dos-btn dos-szbtn" data-act="pjFin" data-v="' + x[2] + '" data-n="0" aria-pressed="' + !x[1] + '">Pas encore</button><button type="button" class="dos-btn dos-szbtn" data-act="pjFin" data-v="' + x[2] + '" data-n="1" aria-pressed="' + x[1] + '">Oui</button></div></div>'; }).join('') +
      (c[0] === c[1] ? '<p class="dos-muted"><b>Prêt à porter.</b></p>' : '<p class="dos-muted">Il reste ' + (c[1] - c[0]) + ' finition' + (c[1] - c[0] > 1 ? 's' : '') + ' avant de le porter.</p>') + '</div>' : '';
    return '<div class="dos-mini">' + tile + '<div class="dos-minitile dos-minitile--mat"><span class="dos-muted">Matériel</span><b>' + pjSkeinSum(pr) + '</b><span class="dos-muted">Marqueurs</span><b>' + (pr.stitchMarkers || []).length + '</b></div></div>' + panel;
  }
  /* Gauge (champ optionnel pr.gauge {pat:{st,r}, me:{st,r}}) ; patron pré-rempli depuis la fiche du patron */
  function pjGaugeVal(pr, p, who, k) {
    var g = (pr.gauge && pr.gauge[who]) || {}; if (g[k] !== undefined && g[k] !== '') return g[k];
    if (who === 'pat' && p && p.f) return p.f[k === 'st' ? 'gauge_sts' : 'gauge_rows'] || '';
    return '';
  }
  function pjGaugeSum(pr, p) {
    function f(w) { var a = pjGaugeVal(pr, p, w, 'st'), b = pjGaugeVal(pr, p, w, 'r'); return a || b ? (a || '?') + '×' + (b || '?') : 'à saisir'; }
    return 'Patron ' + f('pat') + ' · Moi ' + f('me');
  }
  function pjGaugeHtml(pr, p, ro) {
    function cell(w, t, sub) {
      var dis = ro ? ' disabled' : '';
      return '<div class="dos-gc"><span class="dos-label">' + t + '</span><small class="dos-muted">' + sub + '</small>' +
        '<label class="dos-muted" for="gg' + w + 's">Mailles / 10 cm</label><input class="dos-input" id="gg' + w + 's" type="number" inputmode="decimal" data-gg="' + w + '.st" value="' + esc(pjGaugeVal(pr, p, w, 'st')) + '"' + dis + '>' +
        '<label class="dos-muted" for="gg' + w + 'r">Rangs / 10 cm</label><input class="dos-input" id="gg' + w + 'r" type="number" inputmode="decimal" data-gg="' + w + '.r" value="' + esc(pjGaugeVal(pr, p, w, 'r')) + '"' + dis + '></div>';
    }
    return '<details class="dos-panel dos-pj-gauge"' + (S.pjGaugeOpen ? ' open' : '') + ' data-gd><summary class="dos-row dos-between"><b>Gauge</b><small class="dos-muted" id="ggsum">' + esc(pjGaugeSum(pr, p)) + '</small></summary><div class="dos-two">' +
      cell('pat', 'Gauge du patron', pr.gauge && pr.gauge.pat ? 'Saisie' : (p && p.f && (p.f.gauge_sts || p.f.gauge_rows) ? 'Détectée dans le patron' : 'À ajouter')) + cell('me', 'Ma gauge', 'Mon échantillon') + '</div></details>';
  }
  function pjTagsHtml(pr) {
    var t = pr.rtags || {};
    return '<div class="dos-szs dos-szs--2">' + [['clair', 'Instructions claires'], ['taille', 'Taille juste'], ['trop', 'Trop compliqué']].map(function(x) {
      return '<button type="button" class="dos-btn dos-szbtn" data-act="pjTag" data-v="' + x[0] + '" aria-pressed="' + !!t[x[0]] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  /* Sections repliables : S.pjFold[id] (true = ouverte). open = état par défaut. */
  function pjFold(id, html, anchor, open) {
    var o = S.pjFold && S.pjFold[id] !== undefined ? S.pjFold[id] : open, i = html.indexOf(anchor);
    if (i < 0) return html;
    var btn = '<button type="button" class="dos-btn dos-btn--icon dos-foldtog" data-act="pjFold" data-id="' + id + '" aria-expanded="' + !!o + '" aria-label="' + (o ? 'Replier' : 'Déplier') + ' cette section">' + (o ? '▾' : '▸') + '</button>';
    html = html.slice(0, i + anchor.length) + btn + html.slice(i + anchor.length);
    return html.replace(/^<div class="/, '<div data-fold="' + id + '" class="dos-foldable' + (o ? '' : ' is-closed') + ' ');
  }
  function pjSizeChips(pr, p) {
    var cur = pr.size || '', l = (p && p.f && p.f.sizes && p.f.sizes.length) ? p.f.sizes.slice() : ['XS', 'S', 'M', 'L', 'XL', '2XL'];
    if (cur && l.indexOf(cur) < 0) l.unshift(cur);
    return '<div class="dos-pjsz"><span class="dos-label">Taille tricotée</span><div class="dos-szs">' + l.map(function(z) {
      return '<button type="button" class="dos-btn dos-szbtn" data-act="pjSize" data-v="' + esc(z) + '" aria-pressed="' + (cur === z) + '">' + esc(z) + '</button>'; }).join('') + '</div></div>';
  }
  /* Aiguilles multiples (patch 113) : pr.needleList = [{size, type}] ; pr.needles garde la 1re taille (compatibilité). */
  var NEEDLE_USES = ['Côtes', 'Corps', 'Jacquard', 'Manches', 'Col', 'Autre']; /* usage, rangé dans le champ « type » ; une ancienne valeur reste proposée */
  function needleListOf(pr) { if (Array.isArray(pr.needleList)) return pr.needleList; return pr.needles ? [{ size: pr.needles, type: '' }] : []; }
  function needleLabel(e) { return e.size + (e.type ? ' · ' + e.type.toLowerCase() : ''); }
  function needleSet(pr, list) { pr.needleList = list; var f = list.filter(function(e) { return e.size; })[0]; pr.needles = f ? f.size : ''; saveSoonPj(); }
  function pjNeedleSel(pr) {
    var l = needleListOf(pr);
    if (!S.pjHeadEdit) return '<div class="dos-pjneedle"><span class="dos-label">Aiguilles</span>' + (l.filter(function(e) { return e.size; }).map(function(e) { return '<b class="dos-needleline">' + esc(needleLabel(e)) + '</b>'; }).join('') || '<span class="dos-muted">Non renseignées</span>') + '</div>';
    return '<div class="dos-pjneedle"><span class="dos-label">Aiguilles</span>' + l.map(function(e, i) {
      return '<div class="dos-needlerow"><select class="dos-select" data-needle="' + i + ':size" aria-label="Taille">' + needleOpts(e.size || '') + '</select><select class="dos-select" data-needle="' + i + ':type" aria-label="Utilisation"><option value="">Pour…</option>' + (e.type && NEEDLE_USES.indexOf(e.type) < 0 ? NEEDLE_USES.concat(e.type) : NEEDLE_USES).map(function(x) { return '<option value="' + esc(x) + '"' + (e.type === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select><button type="button" class="dos-btn dos-btn--icon dos-btn--sm" data-act="kxNeedleDel" data-v="' + i + '" aria-label="Retirer ces aiguilles">✕</button></div>'; }).join('') +
      '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNeedleAdd">+ Ajouter des aiguilles</button></div>';
  }
  function pjTabsHtml(pr, st) {
    var t = S.pjTab === 'notes' ? 'notes' : 'suivi';
    return '<div class="dos-tabs dos-tabs--full" role="tablist"><button type="button" role="tab" data-act="pjTabSet" data-v="suivi" aria-selected="' + (t === 'suivi') + '">' + (st === 'attente' ? 'Préparation' : 'Suivi') + '</button><button type="button" role="tab" data-act="pjTabSet" data-v="notes" aria-selected="' + (t === 'notes') + '">Notes</button></div>';
  }
  /* Compteurs supplémentaires (champ optionnel pr.counters : [{id, n, v, ev}]) ; ev = rappel tous les N rangs */
  function pjExtraHtml(pr) {
    var rw = pr.rows || 0, l = Array.isArray(pr.counters) ? pr.counters : [];
    var rows = l.map(function(c) {
      var rem = '';
      if (c.ev > 1) { var k = rw % c.ev, n = c.ev - k; rem = k === 0 && rw > 0 ? '<b>À faire ce rang</b>' : 'dans ' + n + (n > 1 ? ' rangs' : ' rang'); }
      return '<div class="dos-crow"><span class="dos-crow__n">' + esc(c.n) + (rem ? '<small class="dos-muted">' + rem + '</small>' : '') + '</span><span class="dos-step"><button type="button" class="dos-btn" data-act="pjCInc" data-v="-1" data-id="' + esc(c.id) + '" aria-label="Retirer 1 à ' + esc(c.n) + '">−</button><output>' + (c.v || 0) + '</output><button type="button" class="dos-btn" data-act="pjCInc" data-v="1" data-id="' + esc(c.id) + '" aria-label="Ajouter 1 à ' + esc(c.n) + '">+</button><button type="button" class="dos-btn dos-btn--icon" data-act="pjCDel" data-id="' + esc(c.id) + '" aria-label="Supprimer le compteur ' + esc(c.n) + '">×</button></span></div>';
    }).join('');
    return '<div class="dos-extra">' + rows + '<div class="dos-row dos-wrap"><input class="dos-input" id="pjCn" placeholder="Nom du compteur" aria-label="Nom du compteur"><input class="dos-input" id="pjCe" type="number" min="2" inputmode="numeric" placeholder="Rappel tous les N rangs" aria-label="Rappel tous les N rangs, facultatif"><button type="button" class="dos-btn" data-act="pjCAdd">Ajouter</button></div></div>';
  }
  function pjSummaryHtml(pr, st) {
    var tot = pr.rowsTotal || 0, rw = pr.rows || 0, pct = tot > 0 ? Math.min(100, Math.round(rw / tot * 100)) : 0;
    var seg = '<div class="dos-seg dos-seg--one" role="group" aria-label="Avancement">' + PJ_STAGES.map(function(x) {
      return '<button type="button" data-act="pjStep" data-id="' + esc(pr.id) + '" data-v="' + x[0] + '" data-status="' + (x[0] === 'attente' ? 'waiting' : x[0] === 'wip' ? 'wip' : 'done') + '" aria-pressed="' + (st === x[0]) + '">' + esc(STAGE_ONE[x[0]]) + '</button>';
    }).join('') + '</div>';
    if (st === 'attente') return '<div class="dos-pjsum">' + seg + '</div>';
    var ms = tmTotal(pr), rest = (st === 'wip' && rw > 0 && tot > rw && ms > 0) ? Math.round((tot - rw) * ms / rw / 3600000) : 0;
    var rav = st === 'termine' ? ratingAvg(pr) : 0;
    var t3 = '<div class="dos-pjsum__tiles"><div class="dos-panel"><b class="dos-num">' + (tot > 0 ? (st === 'termine' ? tot : rw) + '/' + tot : rw) + '</b><span class="dos-muted">rangs</span></div>' +
      (st === 'termine' ? '<button type="button" class="dos-panel dos-tile-btn" data-act="pjRateTog" aria-expanded="' + !!S.pjRateOpen + '"><b class="dos-num">' + (rav ? rav + ' / 5' : 'Pas notée') + '</b><span class="dos-muted">note du patron</span></button>' : (tot > 0 ? '<div class="dos-panel"><b class="dos-num">' + pct + ' %</b><span class="dos-muted">avancement</span></div>' : '')) +
      (statOn('time') ? '<div class="dos-panel"><b class="dos-num" data-tmtot="' + esc(pr.id) + '">' + tmShort(ms) + '</b><span class="dos-muted">' + (rest ? 'reste ~' + rest + ' h' : st === 'termine' ? 'temps' : 'tricoté') + '</span></div>' : '') + '</div>';
    var bar = st === 'wip' && tot > 0 ? '<span class="dos-meter" role="img" aria-label="Avancement ' + pct + ' %"><i style="width:' + pct + '%"></i></span>' : '';
    return '<div class="dos-pjsum">' + seg + t3 + bar + (st === 'termine' && S.pjRateOpen ? '<div class="dos-panel dos-ratepanel">' + dz(ratingHtml(pr)) + pjTagsHtml(pr) + '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="pjRedo">Retricoter ce patron</button><span class="dos-muted">Crée un nouveau projet « En attente » avec le même patron, la même taille et les mêmes aiguilles.</span></div>' : '') + (st === 'termine' ? '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="pjRedo">Refaire ce patron</button>' : '') + '</div>';
  }
  /* Fenêtres du projet (couverture, chrono, compteurs) : S.pjPop = 'cover' | 'timer' | 'counter' ; redessinées après chaque action tant qu'elles sont ouvertes. */
  function pjCounterBodyHtml(pr) {
    return '<div class="dos-counterbar"><button type="button" class="dos-btn dos-btn--icon dos-counterbar__side" data-act="pjRows" data-v="-1" aria-label="Moins un rang">−</button><span class="dos-counterbar__mid"><span class="dos-bigcount" data-rowcount aria-live="polite">' + (pr.rows || 0) + '</span><small class="dos-muted">' + (pr.rowsTotal > 0 ? 'rang sur ' + pr.rowsTotal : 'rangs') + '</small></span><button type="button" class="dos-btn dos-btn--primary dos-btn--icon dos-counterbar__side" data-act="pjRows" data-v="1" aria-label="Plus un rang">+1</button></div>' +
      '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="pjRows" data-v="10">+10</button><button type="button" class="dos-btn" data-act="pjRows" data-v="x" aria-label="Ajouter x rangs">+' + rowStepX() + '</button><button type="button" class="dos-btn" data-act="pjRows" data-v="0">Remettre à 0</button></div>' +
      '<div class="pj-sub" data-pjsub>' + pjSubHtml(pr) + '</div>' + pjExtraHtml(pr);
  }
  function pjPopSync() {
    var el = $('#dlg'); if (!el) return;
    var k = S.pjPop, pr = k && S.tab === 'pjd' ? curPj() : null;
    if (!pr) { S.pjPop = ''; if (el.dataset.pj) { delete el.dataset.pj; el.hidden = true; el.innerHTML = ''; } return; }
    el.dataset.pj = '1';
    var title = k === 'cover' ? 'Photo de couverture' : k === 'timer' ? 'Chronomètre' : 'Compteurs';
    var body = k === 'cover' ? pjCoverCardHtml(pr) : k === 'timer' ? pjTimerCardHtml(pr) : '<div class="card stack"><h3>Compteurs</h3>' + pjCounterBodyHtml(pr) + '</div>';
    el.innerHTML = dz('<div class="box dos-pjpop" role="dialog" aria-modal="true" aria-label="' + title + '">' + body + '<button type="button" class="btn" data-act="kxPjPopClose">Fermer</button></div>');
    el.hidden = false;
  }
  function viewPjd() {
    var pr = curPj();
    if (!pr) { S.tab = 'pj'; return viewPj(); }
    var st = pjStageOf(pr), p = patternOf(pr);
    var pats = S.patterns.slice().sort(function(a, b) { return String(a.title).localeCompare(String(b.title), 'fr'); });
    var h = ('<header class="dos-pagehead dos-row dos-pjbar" data-status="' + (st === 'attente' ? 'waiting' : st === 'wip' ? 'wip' : 'done') + '"><button type="button" class="dos-btn dos-btn--icon" data-act="tab" data-v="pj" aria-label="Retour aux projets">' + blissIco('back') + '</button><input class="dos-input" id="pjName" data-pj="name" value="' + esc(pr.name) + '" aria-label="Nom du projet"><span class="dos-pill" data-status="' + (st === 'attente' ? 'waiting' : st === 'wip' ? 'wip' : 'done') + '">' + esc(STAGE_ONE[st] || st) + '</span></header>');
    var cv = pjCoverId(pr);
    var kPdf = ('<button type="button" class="dos-btn dos-btn--primary" data-act="viewPdf" data-id="' + (p ? esc(p.id) : '') + '" data-pj="' + esc(pr.id) + '">Voir le PDF</button>');
    var pjHead = ('<section class="dos-panel dos-pjhead"><div class="dos-pjhead__bar"><button type="button" class="dos-btn dos-btn--sm" data-act="kxHeadEdit" aria-pressed="' + !!S.pjHeadEdit + '">' + (S.pjHeadEdit ? 'Terminé' : 'Modifier') + '</button></div><div class="dos-pjhead__side"><div class="dos-pjhead__cover">' + (cv ? blobImg(cv, 'Miniature') : '<span class="dos-muted">Pas de photo</span>') + '</div><button type="button" class="dos-btn dos-btn--sm" data-act="pjCoverTog" aria-expanded="' + !!S.pjCoverOpen + '">Changer</button>' + (S.pjHeadEdit ? '' : dz(pjNeedleSel(pr))) + '</div><div class="dos-pjhead__info">' + (S.pjHeadEdit ? patPickHtml(pr, pats) : '<span class="dos-label">Patron lié</span><b>' + esc(p ? p.title : 'Aucun patron lié') + '</b>') +
      (p ? (pjHasPdf(pr) ? kPdf + (st === 'wip' ? '<span class="dos-muted">Compteur de rangs dans le PDF · rang ' + (pr.rows || 0) + '</span>' : st === 'attente' ? '<span class="dos-muted">Compteur de rangs dans le PDF : le projet passe en WIP dès que vous comptez un rang.</span>' : '') : '') + '<button type="button" class="dos-btn" data-act="open" data-id="' + esc(p.id) + '">Fiche du patron</button>' +
        (pjHasPdf(pr) ? '' : '<span class="dos-muted">Pas de PDF enregistré.</span>') : '<span class="dos-muted">Liez un patron pour le consulter d\'un appui.</span>') + dz(pjSizeChips(pr, p)) + '</div>' + (S.pjHeadEdit ? '<div class="dos-pjhead__needles">' + dz(pjNeedleSel(pr)) + '</div>' : '') + (st === 'termine' ? pjFinTileHtml(pr, S.pjFinOpen) : '') + '</section>');
    h += '<div class="stack' + ((' dos-pjstack')) + '"' + ((' data-tab="' + (S.pjTab === 'notes' ? 'notes' : 'suivi') + '"')) + '>' + ((pjSummaryHtml(pr, st) + pjHead + pjTabsHtml(pr, st))) +
      /* 2. infos du projet + statistiques */
      (('<section class="dos-panel dos-pj-infos"><div class="dos-panel__head"><h2 class="dos-h3">Infos du projet</h2></div><div class="dos-panel__body">')) + (ISLAND_VISIBLE && st==='wip' && !isIsland(pr)?'<button class="' + (('dos-btn')) + '" data-act="sendIsland" data-id="'+esc(pr.id)+'">Envoyer à WIP island</button>':'') + islandBackHtml(pr) + (isIsland(pr) ? '<div class="note info">Ce projet est classé dans WIP Island. Il y restera jusqu’à ce que tu le marques comme terminé.</div>' : '') +
      (st === 'wip' ? dz(pjMatCardHtml(pr, p, st)) + pjFold('matedit', dz(pjMatEditHtml(pr)), '<b>Modifier le matériel</b>', false) : pjFold('mat', dz(pjMatCardHtml(pr, p, st)), '<b>Matériel</b>', true)) +
      (st === 'attente' ? plannedColorsHtml(pr) : '') +
      (isIsland(pr) ? islandReasonsHtml(pr) : '') +
      (st === 'attente' || st === 'wip' ? '' : st === 'termine' ? yarnsLockedHtml(pr) : yarnsHtml(pr)) +
      dz(st === 'termine' ? '<span class="sub">Projet terminé : ces infos sont figées. Repassez-le en WIP pour les modifier ; photos et journal restent ouverts.</span>' : '') + (('</div></section>'));
    if (st !== 'termine') h += pjGaugeHtml(pr, p, false);
    if (st === 'wip') h += pjFold('stitch', dz(stitchMarkersHtml(pr)), '</h3>', false);
    if (st === 'attente') return h + pjFold('timer', dz(pjTimerCardHtml(pr)), '</h3>', true) + pjFold('inspo', inspoHtml(pr), '</h3>', false) + '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="pjStep" data-v="wip" data-id="' + esc(pr.id) + '">Démarrer le projet</button>' + dz(pjDeleteCardHtml(pr)) + '</div>';
    if (inspoItems(pr).length) h += pjFold('inspo', inspoHtml(pr), '</h3>', false);
    /* 3. photos : carrousel */
    var phs = []; if (pjLegacyCover(pr)) phs.push(pr.cover); (pr.photos || []).forEach(function(id) { if (phs.indexOf(id) < 0) phs.push(id); });
    h += '<section class="dos-panel dos-pj-photos"><div class="dos-panel__head dos-row dos-between"><h2 class="dos-h3">Photos</h2>' + (phs.length ? '<span class="dos-tag">' + phs.length + '</span>' : '') +
      '<label class="dos-btn dos-btn--primary" for="pjAddPh">Ajouter une photo</label><input id="pjAddPh" class="dos-sr-only" type="file" accept="image/*" multiple></div><div class="dos-panel__body">' +
      (phs.length ? '<div class="pjcw">' + (phs.length > 1 ? '<button type="button" class="pjcar-nav pjcar-prev" data-act="pjCar" data-v="-1" aria-label="Photo précédente">‹</button><button type="button" class="pjcar-nav pjcar-next" data-act="pjCar" data-v="1" aria-label="Photo suivante">›</button>' : '') +
        '<div class="pjcar">' + phs.map(function(id) {
          return '<div class="pjslide"><button type="button" class="pjsl-img" data-act="lightbox" data-id="' + esc(id) + '" aria-label="Agrandir la photo">' + blobImg(id, 'Photo du projet') + '</button>' +
            '<button type="button" class="pjsl-x" data-act="pjPhotoDel" data-id="' + esc(id) + '" aria-label="Supprimer la photo">&#10005;</button></div>';
        }).join('') + '</div></div>' : '<p class="dos-muted">Aucune photo pour l\'instant. Ajoutez celles de votre tricot : elles s\'afficheront ici en carrousel.</p>') + '</div></section>';
    /* chronomètre + compteur de rang : une ligne, deux colonnes ; « Compléter » ouvre une fenêtre */
    if (st === 'wip') {
      var tms = tmMs(pr), run = !!(pr.timer && pr.timer.start);
      h += '<section class="dos-panel dos-pj-tools" aria-label="Chronomètre et compteur de rang"><div class="dos-tool"><small class="dos-muted">Chrono</small><span class="dos-tool__val timer-big" data-timer="' + esc(pr.id) + '">' + tmFmt(tms) + '</span>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="tmToggle" data-id="' + esc(pr.id) + '">' + (run ? 'Pause' : (tms > 0 ? 'Reprendre' : 'Démarrer')) + '</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxPjPop" data-v="timer">Compléter</button></div></div>' +
        '<div class="dos-tool"><small class="dos-muted">Compteur de rang' + (pr.rowsTotal > 0 ? ' · sur ' + pr.rowsTotal : '') + '</small><span class="dos-tool__val"><button type="button" class="dos-btn dos-btn--icon dos-btn--sm" data-act="pjRows" data-v="-1" aria-label="Moins un rang">−</button><b class="dos-tool__n" data-rowcount aria-live="polite">' + (pr.rows || 0) + '</b><button type="button" class="dos-btn dos-btn--primary dos-btn--icon dos-btn--sm" data-act="pjRows" data-v="1" aria-label="Plus un rang">+1</button></span>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--sm" data-act="kxPjPop" data-v="counter">Compléter</button></div></div></section>' + sprHtml(pr);
    }
    /* journal */
    {
      h += '<section class="dos-panel dos-pj-journal"><div class="dos-panel__head"><h2 class="dos-h3">Journal de progression</h2></div><div class="dos-panel__body">' +
        '<textarea class="dos-input" id="pjDraft" rows="3" aria-label="Nouvelle entrée de journal" placeholder="Une entrée de journal : avancement, modifications, mesures, idées…">' + esc(S.pjDraft) + '</textarea>' +
        pjAudHtml() + '<div class="dos-row dos-wrap"><label class="dos-btn dos-btn--primary" for="pjPhotos">Ajouter des photos</label><input id="pjPhotos" class="dos-sr-only" type="file" accept="image/*" multiple><button type="button" class="dos-btn" data-act="pjAddNote">Ajouter l\'entrée</button></div>' +
        '<span class="dos-muted">Les photos et la note vocale sont ajoutées avec le texte écrit ci-dessus. La date et l\'heure sont enregistrées automatiquement.</span></div></section>';
      (pr.log || []).forEach(function(en) {
        if (S.pjEdit === en.id) {
          h += '<section class="dos-panel dos-pj-journal"><div class="dos-panel__body"><label class="dos-stack"><span>Date et heure</span><input class="dos-input" type="datetime-local" id="pjEditTs" value="' + localInput(en.ts) + '"></label>' +
            '<label class="dos-stack"><span>Texte</span><textarea class="dos-input" id="pjEditText" rows="4">' + esc(en.text || '') + '</textarea></label>' +
            '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="pjEditSave" data-id="' + esc(en.id) + '">Enregistrer</button><button type="button" class="dos-btn" data-act="pjEditCancel">Annuler</button></div></div></section>';
          return;
        }
        h += '<section class="dos-panel dos-pj-journal"><div class="dos-panel__body"><div class="dos-row dos-between"><span class="dos-muted">' + fmtEntryDate(en.ts) + '</span><span class="dos-row">' +
          '<button type="button" class="dos-btn dos-btn--icon" data-act="pjEditEntry" data-id="' + esc(en.id) + '" aria-label="Modifier l\'entrée">&#9998;</button>' +
          (S.pjDelEntry === en.id ? '<button type="button" class="dos-btn dos-btn--danger" data-act="pjDelEntryYes" data-id="' + esc(en.id) + '">Supprimer</button><button type="button" class="dos-btn" data-act="pjDelEntryNo">Annuler</button>' : '<button type="button" class="dos-btn dos-btn--icon" data-act="pjDelEntry" data-id="' + esc(en.id) + '" aria-label="Supprimer l\'entrée">&#10005;</button>') + '</span></div>' +
          (en.text ? '<p class="dos-entrytext">' + esc(en.text) + '</p>' : '') + pjAudEntryHtml(en) +
          ((en.photos || []).length ? '<div class="pjph">' + en.photos.map(function(id) { return '<button type="button" data-act="lightbox" data-id="' + esc(id) + '" aria-label="Agrandir la photo">' + blobImg(id, 'Progression') + '</button>'; }).join('') + '</div>' : '') + '</div></section>';
      });
    }
    h += dz(pjDeleteCardHtml(pr)) + '</div>';
    return h;
  }
  function projectsBlock(p, noNew) {
    var l = projectsOf(p.id);
    return '<div class="card stack" style="margin-bottom:12px"><div class="row"><h3 class="grow">Projets avec ce patron</h3><span class="chip mute num">' + l.length + '</span></div>' +
      l.map(function(pr) { return '<button type="button" class="btn" style="justify-content:space-between;text-align:left" data-act="openPj" data-id="' + esc(pr.id) + '"><span>' + esc(pr.name) + '</span><span class="sub">' + esc(PJ_ONE[pjStageOf(pr)]) + '</span></button>'; }).join('') +
      (noNew ? '' : '<button class="btn primary small" data-act="newProjFor" data-id="' + esc(p.id) + '" style="align-self:flex-start">+ Nouveau projet avec ce patron</button>') + '</div>';
  }
/* @segment 18 */
  function stageOf(p) { return p.stage === 'wip' || p.stage === 'termine' ? p.stage : 'attente'; }
/* @segment 19 */
  function setStage(p, st, quiet) {
    var from = stageOf(p);
    if (from === st) return;
    patSetStage(p, from, st);
    persist();
    if (st === 'termine') S.open.result = 1;
    render();
    if (quiet) return;
    if (st === 'wip') toastAct('« ' + p.title + ' » est en cours.', 'Annuler', 'undoStage', p.id);
    else if (st === 'termine') toastAct(hasResultPhoto(p) ? 'Projet terminé, bravo !' : 'Projet terminé ! Pensez à ajouter la photo du résultat.', 'Annuler', 'undoStage', p.id);
    else toastAct('Remis en attente.', 'Annuler', 'undoStage', p.id);
  }
  function daysSince(ts) { var pjx = projHost(); if (pjx) return pjx.engine.daysSince(ts); return Math.max(0, Math.floor((Date.now() - ts) / 86400000)); }
/* @segment 20 */
  function rowSpec() {
    var ph = patHost(); if (ph) return ph.engine.rowSpec();
    return 'Lignes de "measures" (cm) :\n' + MEASURES.map(function(m) { return m[0] + ' = ' + m[1]; }).join('\n') + '\n\nLignes de "counts" :\n' + COUNTS.map(function(m) { return m[0] + ' = ' + m[1]; }).join('\n');
  }
/* @segment 21 */

  /* ===== Objectif de rangs (compteur précis) =====
     Les rangs restent TOUS comptés dans pr.rows (statistiques) ; pr.sub n'est qu'un objectif temporaire. */
  function rowStepX() { var v = parseInt(load('carnet.rowStep', 5), 10); return v >= 2 && v <= 999 ? v : 5; }
  function subAdvance(pr, d) {
    var th = toolsHost(); if (th) return th.counter.advanceGoal(pr, d, toolsCtx());
    var sb = pr && pr.sub;
    if (!sb || !(sb.target > 0) || !d) return false;
    sb.n = Math.max(0, (sb.n || 0) + d);
    if (sb.n >= sb.target) {
      var t = sb.target; pr.sub = null; pr.subDone = (pr.subDone || 0) + 1;
      toast('Objectif de ' + t + ' rangs atteint 🎉 Vos rangs restent comptés.');
      return true;
    }
    return false;
  }
  function rowsApply(pr, n) { var was = pr.rows || 0, r = rowsApplyRaw(pr, n), d = (pr.rows || 0) - was; if (d > 0 && d <= 200) gameRows(d); return r; }
  function rowsApplyRaw(pr, n) {
    var th = toolsHost(); if (th) return th.counter.apply(pr, n, toolsCtx());
    var was = pr.rows || 0;
    pr.rows = n === 0 ? 0 : Math.max(0, was + n);
    if (pr.rows === was) return false;
    if (n > 0 && pjStageOf(pr) === 'attente') setPjStage(pr, 'wip'); /* compter un rang = le projet est commencé */
    if (n === 1) { (pr.rts = pr.rts || []).push(Date.now()); if (pr.rts.length > 40) pr.rts.shift(); }
    else if (n === -1) { if (pr.rts && pr.rts.length) pr.rts.pop(); }
    else pr.rts = [];
    pr.workAt = Date.now();
    if (n !== 0) subAdvance(pr, pr.rows - was);
    return true;
  }
  function askGoal(pr) {
    return dlgOpen({ title: 'Objectif de rangs', text: 'Combien de rangs voulez-vous tricoter ? Ce compteur disparaît une fois l’objectif atteint ; tous vos rangs restent comptés dans vos statistiques.', input: true, value: pr.sub && pr.sub.target ? String(pr.sub.target) : '', ok: 'Valider', placeholder: 'ex. 20',
      check: function(v) { return /^\d{1,4}$/.test(v) && parseInt(v, 10) > 0 ? '' : 'Entrez un nombre entier (1 à 9999).'; } }).then(function(v) {
      if (v == null) return false;
      var t = parseInt(v, 10), keep0 = pr.sub && pr.sub.n < t ? pr.sub.n : 0;
      pr.sub = { target: t, n: keep0, at: Date.now() };
      return true;
    });
  }
  function askStepX() {
    return dlgOpen({ title: 'Choisir x', text: 'Nombre de rangs ajoutés par le bouton « +x » (de 2 à 999).', input: true, value: String(rowStepX()), ok: 'Enregistrer', placeholder: 'ex. 5',
      check: function(v) { var n = parseInt(v, 10); return /^\d{1,3}$/.test(v) && n >= 2 ? '' : 'Entrez un nombre entre 2 et 999.'; } }).then(function(v) {
      if (v == null) return false;
      toolsSave('carnet.rowStep', parseInt(v, 10));
      return true;
    });
  }
  function pjSubHtml(pr) { return dz(pjSubHtmlRaw(pr)); }
  function pjSubHtmlRaw(pr) {
    var sb = pr && pr.sub;
    if (sb && sb.target > 0) return '<span class="sub">Objectif : <b>' + (sb.n || 0) + ' / ' + sb.target + ' rangs</b></span>' +
      '<span><button type="button" class="pj-lk" data-act="pjGoal">modifier</button> · <button type="button" class="pj-lk" data-act="pjXSet">choisir x (+' + rowStepX() + ')</button> · <button type="button" class="pj-lk" data-act="pjGoalDrop">abandonner</button></span>';
    return '<span><button type="button" class="pj-lk" data-act="pjGoal">＋ objectif de rangs</button> · <button type="button" class="pj-lk" data-act="pjXSet">choisir x (+' + rowStepX() + ')</button></span>';
  }
  function pjSubRefresh(pr) {
    document.querySelectorAll('[data-pjsub]').forEach(function(el) { el.innerHTML = pjSubHtml(pr); });
    document.querySelectorAll('[data-act="pjRows"][data-v="x"]').forEach(function(el) { el.textContent = '+' + rowStepX(); });
  }
/* @segment 22 */
  function journalToolProject() {
    var id=S.pdfToolReturn && S.pdfToolReturn.projectId || S.tnPj;
    return S.projects.find(function(p){return p.id===id && pjStageOf(p)==='wip';});
  }
