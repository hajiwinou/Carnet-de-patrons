/* Appels IA (ai*, prov*, prompt*, call*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  /* OmniRoute : configuré dès qu'une adresse est saisie (la clé est facultative) */
  function provReady(id) {
    if (id === 'omniroute') return !!((S.ai.urls && S.ai.urls.omniroute) || '').trim();
    return !!(S.ai.keys[id] || '').trim();
  }
  function provVision(id) {
    if (id === 'omniroute') return S.ai.omniVision !== false;
    return !!AI_PROVIDERS[id].vision;
  }
  function omniEndpoint() {
    var u = ((S.ai.urls && S.ai.urls.omniroute) || '').trim().replace(/\/+$/, '');
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = (/^(localhost|127\.|192\.168\.|10\.)/i.test(u) ? 'http://' : 'https://') + u;
    if (/\/chat\/completions$/i.test(u)) return u;
    if (!/\/v1$/i.test(u)) u += '/v1';
    return u + '/chat/completions';
  }
  function hasAnyAiKey() { return PROVIDER_IDS.some(provReady); }
/* @segment 2 */

  /* ============ Moteur Multi-IA ============ */
  function extractJsonBlock(text) {
    var clean = String(text || '').trim();
    clean = clean.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    var first = clean.indexOf('{');
    var last = clean.lastIndexOf('}');
    if (first >= 0 && last > first) clean = clean.slice(first, last + 1);
    return JSON.parse(clean);
  }

  async function callSingleProvider(provId, prompt, options) {
    var prov = AI_PROVIDERS[provId];
    var apiKey = (S.ai.keys[provId] || '').trim();
    if (!provReady(provId)) {
      var noKeyErr = new Error((provId === 'omniroute' ? 'Adresse du serveur non configurée pour ' : 'Clé API non configurée pour ') + prov.name);
      noKeyErr.code = 'no_key';
      throw noKeyErr;
    }
    var model = (S.ai.models[provId] || prov.model).trim();
    var hasImages = !!(options.images && options.images.length);
    if (hasImages && !provVision(provId)) {
      var noVisErr = new Error(prov.name + ' ne supporte pas la lecture d\'images.');
      noVisErr.code = 'no_vision';
      throw noVisErr;
    }

    if (provId === 'gemini') {
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
      var parts = [{ text: prompt }];
      if (hasImages) {
        for (var i = 0; i < options.images.length; i++) {
          var b = options.images[i];
          var b64 = await blobToBase64(b);
          parts.push({ inlineData: { mimeType: b.type || 'image/jpeg', data: b64 } });
        }
      }
      var payload = { contents: [{ role: 'user', parts: parts }] };
      if (options.json) payload.generationConfig = { responseMimeType: 'application/json' };

      var resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(payload),
        signal: options.signal
      });
      var data = await resp.json().catch(function() { return null; });
      if (!resp.ok) {
        var e1 = new Error((data && data.error && data.error.message) || ('Erreur HTTP ' + resp.status));
        e1.status = resp.status;
        throw e1;
      }
      var txt = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
      if (!txt) throw new Error('Réponse vide de Gemini');
      return options.json ? extractJsonBlock(txt) : txt;
    }

    var endpoint = provId === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' :
      provId === 'openrouter' ? 'https://openrouter.ai/api/v1/chat/completions' :
      provId === 'omniroute' ? omniEndpoint() :
      'https://api.openai.com/v1/chat/completions';

    var headers = { 'Content-Type': 'application/json' };
    if (apiKey || provId !== 'omniroute') headers['Authorization'] = 'Bearer ' + apiKey;
    if (provId === 'openrouter') {
      headers['HTTP-Referer'] = window.location.href || 'https://carnet-patrons.local';
      headers['X-Title'] = 'knittingOS';
    }

    var userContent;
    if (hasImages) {
      userContent = [{ type: 'text', text: prompt }];
      for (var j = 0; j < options.images.length; j++) {
        var imgBlob = options.images[j];
        var imgB64 = await blobToBase64(imgBlob);
        userContent.push({ type: 'image_url', image_url: { url: 'data:' + (imgBlob.type || 'image/jpeg') + ';base64,' + imgB64 } });
      }
    } else {
      userContent = prompt;
    }

    var bodyObj = { model: model, messages: [{ role: 'user', content: userContent }], temperature: 0.1 };
    if (options.json && provId !== 'openrouter' && provId !== 'omniroute') bodyObj.response_format = { type: 'json_object' };

    var r2;
    try {
      r2 = await fetch(endpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(bodyObj),
        signal: options.signal
      });
    } catch (netErr) {
      if (netErr && netErr.name === 'AbortError') throw netErr;
      if (provId === 'omniroute') {
        var ne = new Error('OmniRoute injoignable. Vérifiez l\'adresse : elle doit être accessible depuis cet appareil (en https si l\'appli est ouverte en ligne).');
        ne.code = 'network';
        throw ne;
      }
      throw netErr;
    }
    var d2 = await r2.json().catch(function() { return null; });
    if (!r2.ok) {
      var e2 = new Error((d2 && d2.error && d2.error.message) || ('Erreur HTTP ' + r2.status));
      e2.status = r2.status;
      throw e2;
    }
    var reply = d2 && d2.choices && d2.choices[0] && d2.choices[0].message && d2.choices[0].message.content;
    if (!reply) throw new Error('Réponse vide de ' + prov.name);
    return options.json ? extractJsonBlock(reply) : reply;
  }

  async function callAI(prompt, options) {
    options = options || {};
    var isVision = !!(options.images && options.images.length);
    var preferred = isVision ? S.ai.prefVision : S.ai.prefText;

    var queue = [];
    if (preferred && AI_PROVIDERS[preferred] && provReady(preferred) && (!isVision || provVision(preferred))) {
      queue.push(preferred);
    }
    if (S.ai.autoFailover || !queue.length) {
      PROVIDER_IDS.forEach(function(id) {
        if (queue.indexOf(id) < 0 && provReady(id) && (!isVision || provVision(id))) {
          queue.push(id);
        }
      });
    }

    if (!queue.length) {
      var err = new Error(isVision ?
        'Aucune IA vision configurée. Ajoutez une clé Gemini ou OpenRouter, ou une adresse OmniRoute, dans Réglages > IA.' :
        'Aucune IA configurée. Ajoutez une clé API ou une adresse OmniRoute dans Réglages > IA.');
      err.code = 'missing_config';
      throw err;
    }

    var lastErr = null;
    for (var i = 0; i < queue.length; i++) {
      var provId = queue[i];
      if (options.signal && options.signal.aborted) {
        var ae = new Error('Annulé');
        ae.code = 'cancelled';
        throw ae;
      }
      try {
        var result = await callSingleProvider(provId, prompt, options);
        if (i > 0) toast('Bascule automatique vers ' + AI_PROVIDERS[provId].name + '.');
        return { data: result, provider: AI_PROVIDERS[provId].name, providerId: provId };
      } catch (e) {
        if (e && (e.name === 'AbortError' || e.code === 'cancelled')) { e.code = 'cancelled'; throw e; }
        lastErr = e;
        if (i + 1 < queue.length) {
          S.busy = AI_PROVIDERS[provId].name + ' indisponible → bascule vers ' + AI_PROVIDERS[queue[i + 1]].name + '…';
          render();
        }
      }
    }
    throw lastErr || new Error('Toutes les IA configurées ont échoué.');
  }

  function aiMsg(e) {
    if (!e) return 'L\'analyse a échoué.';
    if (e.code === 'cancelled') return 'Analyse annulée.';
    if (e.code === 'missing_config') return e.message;
    if (e.status === 429) return 'Quota gratuit atteint sur vos clés configurées.';
    if (e.status === 401 || e.status === 403) return 'Clé API invalide ou refusée.';
    return 'Erreur IA : ' + (e.message || 'réessayez');
  }

  async function testProviderKey(provId) {
    S.aiTestStatus[provId] = { state: 'testing', msg: 'Test en cours…' };
    render();
    try {
      await callSingleProvider(provId, 'Réponds uniquement par le mot OK.', { json: false });
      S.aiTestStatus[provId] = { state: 'ok', msg: 'Clé valide et fonctionnelle !' };
    } catch (e) {
      S.aiTestStatus[provId] = { state: 'bad', msg: (e && e.message) || 'Échec du test' };
    }
    render();
  }
/* @segment 3 */
  function hasResultPhoto(p) { return (p.photos || []).some(function(x) { return x.kind === 'fini'; }); }
/* @segment 4 */

  function prompt1(txt) {
    return 'Tu es spécialiste des patrons de tricot. Lis TOUT le texte ci-dessous et remplis la fiche technique. Réponds avec un seul objet JSON, sans autre texte :\n' +
      '{"fields":{"<clé>":{"v":<valeur>,"q":"citation courte du patron, 15 mots maximum"}},"size_map":{"XS":"nom ou numéro"},"options":[{"group":"<groupe>","name":"<nom du choix>","desc":"<une phrase>","fields":{"<clé>":<valeur>},"q":"citation courte"}]}\n\n' +
      'Règles :\n1. N\'invente rien. Omets toute clé absente.\n2. Pour un champ à choix, "v" reprend exactement une valeur de la liste.\n3. Tailles : associe les tailles du patron aux étiquettes XS, S, M, L, XL, XXL, 3XL.\n4. VARIANTES : mets chaque choix dans "options". Groupes possibles :\n' + groupSpec() + '\n5. Ne remplis aucune clé commençant par r_.\n\nChamps :\n' + specText(null) + '\n\nTexte du patron :\n' + txt;
  }

  function prompt2(txt, p) {
    return 'Tu lis un patron de tricot pour remplir deux tableaux par taille. Tailles proposées : ' + sizeInfo(p) + '.\n' +
      'Réponds uniquement avec un objet JSON : {"measures":{"<ligne>":{"<taille>":nombre}},"counts":{"<ligne>":{"<taille>":nombre}},"options":[{"group":"<groupe>","name":"<nom>","measures":{...},"counts":{...}}]}\n\n' +
      'Variantes connues :\n' + optList(p) + '\n\n' + rowSpec() + '\n\nTexte du patron :\n' + txt;
  }

  function promptVisual(p) {
    var empty = ALLF.filter(function(f) { return f.k.indexOf('r_') !== 0 && !filled(p.f[f.k]); }).map(function(f) { return f.k; });
    return 'Ces images sont des pages d\'un patron de tricot. Complète la fiche. Tailles : ' + sizeInfo(p) + '.\n' +
      'Réponds uniquement avec un objet JSON {"fields":{"<clé>":{"v":<valeur>,"q":"source"}},"measures":{...},"counts":{...}}.\n\n' +
      'Champs encore vides :\n' + specText(empty.slice(0, 40)) + '\n\n' + rowSpec();
  }
/* @segment 5 */

  async function aiVisual(p) {
    var d = await getPdf(p);
    if (!d) { toast('Associez d\'abord le PDF.'); return; }
    var pdf = d.pdf, total = Math.min(pdf.numPages, 12), per = 3, n = 0, usedProv = '';
    try {
      for (var a = 1; a <= total; a += per) {
        var b = Math.min(total, a + per - 1);
        S.busy = 'Lecture des pages ' + a + ' à ' + b + '…';
        render();
        var imgs = await renderPages(pdf, a, b);
        var res = await callAI(promptVisual(p), { images: imgs, json: true, signal: sig() });
        usedProv = res.provider;
        n += applyAI(p, res.data, null, false) + applyGrids(p, res.data, false) + applyOptGrids(p, res.data && res.data.options, false);
      }
      persist();
      toast(n ? n + ' valeurs ajoutées (' + usedProv + ').' : 'Rien de nouveau.');
    } catch (e) { toast(aiMsg(e)); }
    S.busy = '';
    render();
  }

  async function aiPhoto(p) {
    var ph = (p.photos || []).filter(function(x) { return x.kind !== 'fini'; }).slice(0, 3);
    if (!ph.length) ph = (p.photos || []).slice(0, 3);
    if (!ph.length) { toast('Ajoutez une photo d\'abord.'); return; }
    S.busy = 'Analyse visuelle des photos…';
    render();
    try {
      var bl = (await Promise.all(ph.map(function(x) { return loadBlob(x.id); }))).filter(Boolean);
      var prompt = 'Ces images montrent un modèle de tricot. Décris ce que tu vois pour remplir une fiche. Réponds uniquement avec un objet JSON {clé:valeur}.\n\nChamps :\n' + specText(PHOTO_KEYS);
      var res = await callAI(prompt, { images: bl, json: true, signal: sig() });
      var n = applyAI(p, res.data, PHOTO_KEYS, false);
      persist();
      toast(n ? n + ' champs proposés via ' + res.provider + '.' : 'Rien de nouveau détecté.');
    } catch (e) { toast(aiMsg(e)); }
    S.busy = '';
    render();
  }

  async function aiRead(p) {
    var d = await getPdf(p);
    if (!d) { toast('Associez le PDF.'); return false; }
    var pdf = d.pdf, total = Math.min(pdf.numPages, 12), out = [], per = 3, usedProv = '';
    try {
      for (var a = 1; a <= total; a += per) {
        var b = Math.min(total, a + per - 1);
        S.busy = 'Transcription OCR des pages ' + a + ' à ' + b + '…';
        render();
        var imgs = await renderPages(pdf, a, b);
        var res = await callAI('Transcris fidèlement le texte de ces pages d\'un patron de tricot, sans rien résumer. Réponds uniquement avec la transcription.', { images: imgs, signal: sig() });
        usedProv = res.provider;
        out.push(res.data);
      }
      patSetTranscript(p, out.join('\n\f\n'));
      persist();
      toast('Texte transcrit via ' + usedProv + '.');
      return true;
    } catch (e) { toast(aiMsg(e)); return false; }
  }
