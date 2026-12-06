/* Réglages et sauvegarde (st*, backup*, restore*, viewSettings*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  async function needZip() { if (!window.JSZip) await loadLib(LIB_ZIP); }
/* @segment 2 */
  /* Valeurs des réglages (Jalon 4.9b) : module engagé → commande du module ; sinon code d'origine. */
  function stCmd() { var h = setHost(); return h && h.commands ? h.commands : null; }
  function stUiField(k, v) { var c = stCmd(); if (c) { c.setUiField(S.ui, k, v); return; } S.ui[k] = k === 'overlayOpacity' ? parseFloat(v) : v; }
  function stDreamColor(k, v) { var c = stCmd(); if (c) { c.setDreamColor(S.ui, DREAM_PALETTES[0][1], k, v); return; } S.ui.dream = Object.assign({}, DREAM_PALETTES[0][1], S.ui.dream || {}); S.ui.dream[k] = v; }
  function stDreamPalette(p) { var c = stCmd(); if (c) { c.setDreamPalette(S.ui, p); return; } S.ui.dream = Object.assign({}, p); }
  function stAccent(v) { var c = stCmd(); if (c) { c.setAccent(S.ui, v); return; } S.ui.accent = v; }
  function stResetColors() { var c = stCmd(); if (c) { c.resetColors(S.ui); return; } S.ui.bgColor = ''; S.ui.surfaceColor = ''; S.ui.accent = '#2A47C9'; }
  function stStat(k, on) { var c = stCmd(); if (c) { c.setStat(S.ui, k, on); return; } var o = Object.assign({}, S.ui.stats || {}); o[k] = on; S.ui.stats = o; }
  function stIsland(which, v, on) {
    var c = stCmd(); if (c) return c.setIslandOption(S.ui, which, v, on, ISLAND_ANIMALS[0].id);
    var io = Object.assign({ on: false, months: 3, animal: ISLAND_ANIMALS[0].id }, S.ui.island || {});
    if (which === 'on') io.on = on; else if (which === 'animal') io.animal = v; else io.months = Math.max(1, parseInt(v, 10) || 3);
    S.ui.island = io; return io;
  }
  function stEnableIsland() { var c = stCmd(); if (c) { c.enableIsland(S.ui); return; } S.ui.island = Object.assign({}, S.ui.island || {}, { on: true }); }
  function stUiValue(k, v) { var c = stCmd(); if (c) { c.setUiValue(S.ui, k, v); return; } S.ui[k] = v; }
  function stAiUrl(id, v) { var c = stCmd(); if (c) { c.setProviderUrl(S.ai, id, v); return; } S.ai.urls[id] = v.trim(); }
  function stAiKey(id, v) { var c = stCmd(); if (c) { c.setProviderKey(S.ai, id, v); return; } S.ai.keys[id] = v; }
  function stAiDefaults(id, vision) {
    var c = stCmd(); if (c) { c.adoptDefaultProviders(S.ai, id, vision, provReady); return; }
    if (!S.ai.prefText || !provReady(S.ai.prefText)) S.ai.prefText = id;
    if (vision && (!S.ai.prefVision || !provReady(S.ai.prefVision))) S.ai.prefVision = id;
  }
  function stAiOmni(on) { var c = stCmd(); if (c) { c.setOmniVision(S.ai, on); return; } S.ai.omniVision = on; }
  function stAiModel(id, v) { var c = stCmd(); if (c) { c.setModel(S.ai, id, v); return; } S.ai.models[id] = v; }
  function stAiPref(k, v) { var c = stCmd(); if (c) { c.setPreference(S.ai, k, v); return; } S.ai[k] = v; }
  function stAiFailover(on) { var c = stCmd(); if (c) { c.setAutoFailover(S.ai, on); return; } S.ai.autoFailover = on; }
  function stOpt(k, checkbox, on, v) { var c = stCmd(); if (c) { c.setOption(S.opts, k, checkbox, on, v); return; } S.opts[k] = checkbox ? on : Math.max(1, parseInt(v, 10) || S.opts[k]); }
  function stPwHash(h) { S.pwHash = h; setKeep('carnet.pwHash', h); }
/* @segment 3 */
  function b64e(buf) { var a = new Uint8Array(buf), s = ''; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function b64d(str) { var b = atob(str), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function sameBytes(x, y) { if (x.length !== y.length) return false; var r = 0; for (var i = 0; i < x.length; i++) r |= x[i] ^ y[i]; return r === 0; }
/* @segment 4 */
  async function safetySnapshot() {
    await persistNow();
    var snap={at:Date.now(),patterns:S.patterns.map(lite),projects:S.projects,folders:S.folders,docs:S.docs,ideas:S.ideas,boards:S.boards,grids:S.grids,scratchpad:S.scratchpad};
    await IDB.put('meta_snapshot_'+snap.at,JSON.stringify(snap));
    var keys=(await IDB.keys()).filter(function(k) { return String(k).startsWith('meta_snapshot_'); }).sort();
    for(var i=0;i<keys.length-8;i++) await IDB.del(keys[i]);
  }
/* @segment 5 */

  function blobToBase64(blob) {
    return new Promise(function(resolve, reject) {
      var fr = new FileReader();
      fr.onload = function() {
        var res = String(fr.result || '');
        var idx = res.indexOf(',');
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
  }
/* @segment 6 */
  function optList(p) {
    var ph = patHost(); if (ph) return ph.engine.optList(p);
    var l = (p.opts || []).map(function(o) { var d = GROUPDEF[o.group] || GROUPDEF.Autre; return '- groupe "' + o.group + '", nom "' + o.name + '" (lignes permises : ' + d.m.concat(d.c).join(', ') + ')'; });
    return l.length ? l.join('\n') : '(aucune variante détectée)';
  }
/* @segment 7 */
  function restoreCounter() {
    var p=S.patterns.find(function(x){return x.id===(V.pid || V.id);});
    var pr=VRC.pr && S.projects.find(function(x){return x.id===VRC.pr.id;});
    if(!pr && p) pr=vrcProject(p,V.pjId);
    if(!pr) {toast('Ouvrez le PDF depuis un projet (en attente ou en cours) pour afficher son compteur.');return;}
    VRC.pr=pr; var el=$('#vrc');el.hidden=false;el.classList.remove('min','custom','scrolling');el.style.left='';el.style.top='';
    $('#vrcMenu').hidden=true;$('#vrcV').textContent=pr.rows||0;$('#vrcPj').textContent='Projet : '+pr.name;
    vrKeep('carnet.vrcMin',0);vrKeep('carnet.vrcPos',null);vrcStat();vrcSubUi();vrcPlace(null);syncCounterButton();
  }
/* @segment 8 */

  function buildFiles() {
    var ps = selected(), f = {};
    f['patterns.jsonl'] = ps.map(function(p) {
      var c = proc(p);
      return JSON.stringify({
        id: p.id, title: p.title, status: p.status, stage: stageOf(p), folder: p.folder || null, source: p.source,
        fields: p.f, options: p.opts || [], measures: p.g.measures, counts: p.g.counts,
        photos: (p.photos || []).map(function(x) { return { id: x.id, file: photoFile(x), kind: x.kind }; }),
        raw: p.raw || '', text: c.clean, chunks: c.chunks
      });
    }).join('\n');

    f['chunks.jsonl'] = ps.flatMap(function(p) {
      return proc(p).chunks.map(function(c) {
        return JSON.stringify({
          pattern_id: p.id, chunk: c.i, section: c.section, text: c.text, words: c.words,
          garment: p.f.garment || null, sizes: p.f.sizes || [], language: p.f.language || null
        });
      });
    }).join('\n');

    f['finetune.jsonl'] = ps.filter(function(p) { return (p.raw || '').trim(); }).map(function(p) {
      var imgs = (p.photos || []).filter(function(x) { return x.kind !== 'fini'; }).map(photoFile);
      return JSON.stringify({
        messages: [{ role: 'user', content: brief(p) }, { role: 'assistant', content: proc(p).clean }],
        images: imgs,
        finished_images: (p.photos || []).filter(function(x) { return x.kind === 'fini'; }).map(photoFile)
      });
    }).join('\n');

    f['documentation.json'] = JSON.stringify(S.docs, null, 2);
    f['idees.json'] = JSON.stringify({ ideas: S.ideas, boards: S.boards, scratchpad: S.scratchpad }, null, 2);
    return f;
  }

  function downloadBlob(filename, data) {
    try {
      var blob = data instanceof Blob ? data : new Blob([data], { type: 'application/octet-stream' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function() { if(a.isConnected)a.remove(); URL.revokeObjectURL(url); }, 300000);
      return true;
    } catch (e) { toast('Téléchargement impossible.'); return false; }
  }

  async function exportZip() {
    try { await needZip(); } catch (e) { toast('Module ZIP indisponible (connexion requise la première fois).'); return; }
    S.busy = 'Préparation de l\'archive complète…';
    render();
    try {
      var files = buildFiles(), z = new JSZip();
      Object.keys(files).forEach(function(k) { z.file(k, files[k]); });
      if (S.exp.photos) {
        var ids = {};
        selected().forEach(function(p) { (p.photos || []).forEach(function(x) { ids[x.id] = 1; }); });
        var idList = Object.keys(ids);
        for (var i = 0; i < idList.length; i++) {
          var bl = await loadBlob(idList[i]);
          if (bl) z.file('photos/' + idList[i] + '.jpg', bl);
        }
      }
      var blob = await z.generateAsync({ type: 'blob' });
      S.busy = '';
      render();
      if (downloadBlob('atelier-tricot-sauvegarde.zip', blob)) toast('Archive complète téléchargée !');
    } catch (e) {
      S.busy = '';
      render();
      toast('Erreur lors de la création de l\'archive.');
    }
  }
/* @segment 9 */
  async function shareOrDownload(name, blob, type) {
    try {
      var file = new File([blob], name, { type: type || 'application/zip' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return true;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return false;
    }
    return downloadBlob(name, blob);
  }
/* @segment 10 */
  async function zipCrc(blob) {
    var crc=0xffffffff;
    for(var off=0;off<blob.size;off+=1048576) {
      var bytes=new Uint8Array(await blob.slice(off,off+1048576).arrayBuffer());
      for(var i=0;i<bytes.length;i++) crc=ZIP_CRC_TABLE[(crc^bytes[i])&255]^(crc>>>8);
    }
    return (crc^0xffffffff)>>>0;
  }
  async function buildStoredZip(entries,onprogress) {
    if(entries.length>65535) throw new Error('Trop de fichiers pour un ZIP standard.');
    var parts=[],central=[],offset=0,centralSize=0,encoder=new TextEncoder(),d=new Date();
    var date=((Math.max(1980,d.getFullYear())-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
    var time=(d.getHours()<<11)|(d.getMinutes()<<5)|Math.floor(d.getSeconds()/2);
    for(var i=0;i<entries.length;i++) {
      var en=entries[i],bl=en.blob,name=encoder.encode(en.name);
      if(bl.size>=0xffffffff || offset+bl.size+30+name.length>=0xffffffff) throw new Error('Archive supérieure à la limite de 4 Go. Exportez par lots.');
      var crc=await zipCrc(bl),h=new Uint8Array(30+name.length),v=new DataView(h.buffer);
      v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(10,time,true);v.setUint16(12,date,true);
      v.setUint32(14,crc,true);v.setUint32(18,bl.size,true);v.setUint32(22,bl.size,true);v.setUint16(26,name.length,true);h.set(name,30);
      var ch=new Uint8Array(46+name.length),cv=new DataView(ch.buffer);
      cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(12,time,true);cv.setUint16(14,date,true);
      cv.setUint32(16,crc,true);cv.setUint32(20,bl.size,true);cv.setUint32(24,bl.size,true);cv.setUint16(28,name.length,true);cv.setUint32(42,offset,true);ch.set(name,46);
      parts.push(h,bl);central.push(ch);centralSize+=ch.length;offset+=h.length+bl.size;
      if(onprogress) onprogress(i+1,entries.length,en.name);
      await new Promise(function(r){setTimeout(r,0);});
    }
    if(offset+centralSize+22>=0xffffffff) throw new Error('Archive trop volumineuse pour ce format ZIP.');
    var end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,entries.length,true);ev.setUint16(10,entries.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);
    return new Blob(parts.concat(central,[end]),{type:'application/zip'});
  }
/* @segment 11 */
  function backupPanel(text,ready) {
    var el=document.getElementById('backupPanel'),A=backupArtifact;
    if(!el) {el=document.createElement('div');el.id='backupPanel';el.className='backup-panel';document.body.appendChild(el);}
    var multi=!!(A && A.parts && A.parts.length>1),last=!multi || A.idx>=A.parts.length-1,tag=multi?' (partie '+(A.idx+1)+'/'+A.parts.length+')':'',btns='';
    if(ready) {
      btns='<button class="btn primary" data-act="backupDownload">Télécharger le ZIP'+tag+'</button><button class="btn" data-act="backupShare">Partager / Enregistrer dans Fichiers'+tag+'</button>';
      if(multi && !last) btns+='<button class="btn" data-act="backupNext">Préparer la partie suivante ('+(A.idx+2)+'/'+A.parts.length+')</button>';
      btns+='<p class="sub">'+(multi ? 'La sauvegarde est découpée en '+A.parts.length+' fichiers : enregistrez chaque partie, puis préparez la suivante. Pour restaurer, sélectionnez toutes les parties ensemble (ou une par une, en commençant par la partie 1).' : 'La préparation est terminée. Touchez un bouton puis vérifiez que le fichier est bien enregistré. Aucun enregistrement automatique sur votre appareil ne peut être garanti.')+'</p><button class="btn small" data-act="backupClose">Fermer</button>';
    }
    el.innerHTML='<div class="card stack"><h2>Sauvegarde ZIP complète</h2><p id="backupProgress" role="status">'+esc(text)+'</p>'+btns+'</div>';
  }
  function backupProgress(text) {var el=document.getElementById('backupProgress');if(el)el.textContent=text;}
  async function backupBuildPart(i) {
    var A=backupArtifact,P=A.parts[i],types={},multi=A.parts.length>1,list=(i===0?[A.dataEntry]:[]);
    P.items.forEach(function(it) {types[it.key]=it.blob.type||'';list.push({name:it.name,blob:it.blob});});
    list.push({name:'types.json',blob:new Blob([JSON.stringify(types)],{type:'application/json'})});
    A.blob=null; /* libère la partie précédente */
    var out=await buildStoredZip(list,function(k,n){backupProgress('Création '+(multi?'de la partie '+(i+1)+'/'+A.parts.length:'du ZIP')+' : '+Math.round(k/n*100)+' %');});
    A.idx=i;A.blob=out;
    A.name='carnet-sauvegarde-'+A.stamp+(multi?'-partie-'+bkPad(i+1)+'-sur-'+bkPad(A.parts.length):'')+'.zip';
    var msg='ZIP prêt : '+bkSize(out.size)+(multi?' (partie '+(i+1)+' sur '+A.parts.length+')':'')+'.';
    if(i===0) msg+=' Total des fichiers : '+bkSize(A.totalBytes)+(A.detail?' — '+A.detail:'')+'.';
    backupPanel(msg+' Choisissez où le conserver.',true);
  }
  async function backupNext() {
    var A=backupArtifact;
    if(!A || backupRunning || A.idx>=A.parts.length-1)return;
    backupRunning=true;
    try {await backupBuildPart(A.idx+1);}
    catch(e) {backupPanel('Échec : '+(e.message||'erreur inconnue')+'.',false);document.getElementById('backupPanel').querySelector('.card').insertAdjacentHTML('beforeend','<button class="btn" data-act="backupClose">Fermer</button>');console.error(e);}
    finally {backupRunning=false;}
  }
  async function fullBackup() {
    if(backupRunning) {toast('Une sauvegarde est déjà en préparation.');return;}
    if(S.importRunning) {toast('Attendez la fin de l’import avant la sauvegarde complète.');return;}
    if(backupArtifact) {backupPanel('Un ZIP est déjà prêt. Téléchargez-le ou fermez ce panneau pour en préparer un nouveau.',true);return;}
    backupRunning=true;backupPanel('Lecture des données et des fichiers…',false);
    try {
      // Export also works if the browser can no longer persist the catalog.
      try {await persistNow();} catch(e) {console.warn('Export de secours depuis la mémoire',e);}
      var data={v:1,at:Date.now(),patterns:S.patterns.map(lite),folders:S.folders,projects:S.projects,grids:S.grids,docs:S.docs,ideas:S.ideas,wish:S.wish,boards:S.boards,scratchpad:S.scratchpad,ui:{wallpaperId:S.ui.wallpaperId||'',stats:S.ui.stats||null,island:S.ui.island||null}};
      data.viewer = {}; try { for (var ki = 0; ki < localStorage.length; ki++) { var kk = localStorage.key(ki); if (/^carnet\.(vhl|vmark|vsm|vpos|archiveBureau)\./.test(kk)) data.viewer[kk] = load(kk, null); } } catch (e) {}
      var keys=Array.from(new Set((await IDB.keys()).concat(Array.from(blobs.keys())))).filter(function(k){return !String(k).startsWith('meta_');});
      var required=new Set();
      function refs(x,key) {
        if(!x)return;
        if(typeof x==='string') {if(/^(pdf_|img_|th_|docm_|pjc_|pjp_|pja_|wall_|idea_|inspo_)/.test(x) && !['raw','text','content','note','name','title','file'].includes(key))required.add(x);return;}
        if(Array.isArray(x))x.forEach(function(y){refs(y,key);});else if(typeof x==='object')Object.keys(x).forEach(function(k){refs(x[k],k);});
      }
      refs(data,'');
      required.forEach(function(k){if(!keys.includes(k))throw new Error('Fichier référencé manquant : '+k);});
      var items=[],sizes={},total=0;
      for(var i=0;i<keys.length;i++) {
        backupProgress('Lecture des fichiers : '+(i+1)+' / '+keys.length);
        var bl=blobs.get(keys[i]) || await IDB.get(keys[i]);
        if(!bl) {if(required.has(keys[i]))throw new Error('Fichier illisible : '+keys[i]);continue;}
        if(!(bl instanceof Blob))throw new Error('Contenu non reconnu : '+keys[i]);
        items.push({name:'blobs/'+keys[i],blob:bl,key:keys[i]});
        var pf=(String(keys[i]).match(/^[a-z]+_/)||['autre'])[0];
        if(!sizes[pf])sizes[pf]=[0,0];
        sizes[pf][0]+=bl.size;sizes[pf][1]++;total+=bl.size;
      }
      /* découpe en parties de 200 Mo maximum (un fichier plus gros reste seul dans sa partie) */
      var parts=[],curP={items:[],size:0};
      items.forEach(function(it) {
        if(curP.items.length && curP.size+it.blob.size>BACKUP_PART_BYTES) {parts.push(curP);curP={items:[],size:0};}
        curP.items.push(it);curP.size+=it.blob.size;
      });
      parts.push(curP);
      var detail=Object.keys(sizes).sort(function(a,b){return sizes[b][0]-sizes[a][0];}).slice(0,4).map(function(k){return (BACKUP_LABELS[k]||k)+' '+bkSize(sizes[k][0])+' ('+sizes[k][1]+')';}).join(' · ');
      var stamp=new Date().toISOString().replace(/[:.]/g,'-');
      backupArtifact={parts:parts,idx:0,stamp:stamp,dataEntry:{name:'data.json',blob:new Blob([JSON.stringify(data)],{type:'application/json'})},blob:null,name:'',totalBytes:total,detail:detail,done:{}};
      await backupBuildPart(0);
    } catch(e) {
      backupArtifact=null;
      backupPanel('Échec : '+(e.message||'erreur inconnue')+'. Aucun ZIP complet n’a été annoncé comme enregistré.',false);
      document.getElementById('backupPanel').querySelector('.card').insertAdjacentHTML('beforeend','<button class="btn" data-act="backupClose">Fermer</button>');
      console.error(e);
    } finally {backupRunning=false;}
  }
  function backupMarkDone() {
    var A=backupArtifact;if(!A)return;
    A.done[A.idx]=true;
    if(Object.keys(A.done).length>=A.parts.length)setKeep('carnet.lastBackup',Date.now());
  }
  function backupDownload() {
    var A=backupArtifact;
    if(!A||!A.blob)return;
    if(downloadBlob(A.name,A.blob)) {backupMarkDone();backupProgress('Téléchargement demandé. Vérifiez le fichier dans vos téléchargements ou Fichiers.');}
  }
  async function backupShare() {
    var A=backupArtifact;
    if(!A||!A.blob)return;
    try {
      var f=new File([A.blob],A.name,{type:'application/zip'});
      if(navigator.share && navigator.canShare && navigator.canShare({files:[f]})) {
        await navigator.share({files:[f],title:'Sauvegarde du carnet'});backupMarkDone();backupProgress('Partage terminé. Vérifiez que le fichier est conservé dans Fichiers.');
      } else backupDownload();
    } catch(e) {if(e.name!=='AbortError')backupProgress('Partage impossible : '+e.message+'. Essayez « Télécharger le ZIP ».');}
  }
  async function restoreBlobsFrom(zipObj) {
    var types = {};
    if (zipObj.file('types.json')) types = JSON.parse(await zipObj.file('types.json').async('string'));
    var names = [];
    zipObj.folder('blobs').forEach(function(rel, entry) { if (!entry.dir) names.push(rel); });
    for (var i = 0; i < names.length; i++) {
      var raw = await zipObj.file('blobs/' + names[i]).async('blob');
      var ty = types[names[i]] || (names[i].indexOf('pdf_') === 0 ? 'application/pdf' : 'image/jpeg');
      await saveBlob(names[i], new Blob([raw], { type: ty }));
    }
    return names.length;
  }
  async function restoreFull(zipObj) {
    var data = JSON.parse(await zipObj.file('data.json').async('string'));
    await restoreBlobsFrom(zipObj);
    patternsReplace(mergeById(S.patterns, data.patterns));
    foldersReplace(mergeById(S.folders, data.folders));
    projectsReplace(mergeById(S.projects, data.projects));
    migratePjV32();
    saveProjects();
    gridsReplace(mergeById(S.grids, data.grids), true);
    docsReplace(mergeById(S.docs, data.docs));
    ideasReplace(mergeById(S.ideas, data.ideas));
    if (data.wish && typeof data.wish === 'object') { S.wish.yarns = mergeById(S.wish.yarns, data.wish.yarns || []); S.wish.patterns = mergeById(S.wish.patterns, data.wish.patterns || []); wishSave(); }
    if (data.boards) { boardsReplace(mergeById(S.boards, data.boards), true); }
    if (data.scratchpad && !S.scratchpad) { S.scratchpad = data.scratchpad; toolsSave('carnet.scratchpad', S.scratchpad); }
    if (data.ui && data.ui.stats && !S.ui.stats) { stUiValue('stats', data.ui.stats); saveUiCfg(); }
    if (data.ui && data.ui.island && !S.ui.island) { stUiValue('island', data.ui.island); saveUiCfg(); }
    if (data.ui && data.ui.wallpaperId && !S.ui.wallpaperId) { stUiValue('wallpaperId', data.ui.wallpaperId); saveUiCfg(); }
    if (data.viewer && typeof data.viewer === 'object') Object.keys(data.viewer).forEach(function(k) { if (/^carnet\.(vhl|vmark|vsm|vpos|archiveBureau)\./.test(k) && load(k, null) == null) keep(k, data.viewer[k]); });
    saveFolders(); saveDocs(); saveIdeas(); persist();
    thumbTried = {};
  }
  async function restoreParts(list) {
    S.busy = 'Restauration en cours…';
    render();
    try {
      await needZip();
      list = list.slice().sort(function(a, b) { return a.name.localeCompare(b.name); });
      var full = false, nb = 0;
      for (var i = 0; i < list.length; i++) {
        S.busy = 'Restauration : partie ' + (i + 1) + ' / ' + list.length + '…';
        render();
        var z = await JSZip.loadAsync(list[i]);
        if (z.file('data.json')) { await restoreFull(z); full = true; }
        else nb += await restoreBlobsFrom(z);
        z = null;
      }
      thumbTried = {};
      S.busy = '';
      render();
      toast(full ? 'Sauvegarde complète restaurée : patrons, PDF et photos.' : nb + ' fichier(s) restauré(s). Restaurez aussi la partie 1, qui contient les patrons.');
    } catch (e) {
      S.busy = '';
      render();
      toast('Fichier invalide.');
      console.error(e);
    }
  }
  async function restoreBackup(arg) {
    var list = Array.isArray(arg) ? arg : [arg], file = list[0];
    if (list.length > 1 || /-partie-\d+-sur-\d+/i.test(file.name || '')) { return restoreParts(list); }
    S.busy = 'Restauration en cours…';
    render();
    try {
      var jsonlText = '';
      var zipObj = null;
      if (/\.zip$/i.test(file.name)) {
        await needZip(); zipObj = await JSZip.loadAsync(file);
        if (zipObj.file('data.json')) {
          await restoreFull(zipObj);
          S.busy = '';
          render();
          toast('Sauvegarde complète restaurée : patrons, PDF et photos.');
          return;
        }
        var entry = zipObj.file('patterns.jsonl');
        if (entry) jsonlText = await entry.async('string');
        var docEntry = zipObj.file('documentation.json');
        if (docEntry) { docsReplace(JSON.parse(await docEntry.async('string')), true); }
        var ideaEntry = zipObj.file('idees.json');
        if (ideaEntry) {
          var idData = JSON.parse(await ideaEntry.async('string'));
          if (idData.ideas) { ideasReplace(idData.ideas, true); }
          if (idData.boards) { boardsReplace(idData.boards, true); }
          if (typeof idData.scratchpad === 'string') { S.scratchpad = idData.scratchpad; toolsSave('carnet.scratchpad', S.scratchpad); }
        }
      } else {
        jsonlText = await file.text();
      }
      if (jsonlText) {
        var lines = jsonlText.split('\n').map(function(l) { return l.trim(); }).filter(Boolean);
        for (var i = 0; i < lines.length; i++) {
          var rec = JSON.parse(lines[i]);
          if (!rec || !rec.id) continue;
          var photos = [];
          if (Array.isArray(rec.photos)) {
            for (var j = 0; j < rec.photos.length; j++) {
              var ph = rec.photos[j];
              var phId = ph.id || patmNewId('img_');
              if (zipObj && ph.file && zipObj.file(ph.file)) {
                await patmRestore(phId, await zipObj.file(ph.file).async('blob'));
              }
              photos.push({ id: phId, kind: ph.kind || 'modele' });
            }
          }
          var pat = patRestore(rec, photos);
          patternsUpsert(pat);
        }
        persist();
      }
      S.busy = '';
      render();
      toast('Sauvegarde restaurée avec succès !');
    } catch (e) {
      S.busy = '';
      render();
      toast('Fichier invalide.');
    }
  }
/* @segment 12 */  function themePanel() {
    var motifs = {
      bliss: '<path d="M16 28C5 20 4 14 9 11c3-2 6 0 7 3 2-3 5-5 8-3 5 3 2 9-8 17Z" fill="currentColor"/><path d="M7 5h2m-1-1v2M25 7h2m-1-1v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      baroque: '<path d="M16 4c-8 0-11 8-5 12-6 4-3 12 5 12s11-8 5-12c6-4 3-12-5-12Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 8v16M11 16h10" stroke="currentColor" stroke-width="1.4"/><path d="M4 5c3 0 4 2 4 4M28 5c-3 0-4 2-4 4" fill="none" stroke="currentColor"/>',
      aero: '<path d="M16 3C10 12 8 16 8 21a8 8 0 0 0 16 0c0-5-2-9-8-18Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11 22c3-1 5-4 6-8" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      pearl: '<path d="M16 4c6 0 11 5 11 11s-5 11-11 11S5 21 5 15 10 4 16 4Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M16 8c2 4 4 6 8 7-4 1-6 3-8 7-2-4-4-6-8-7 4-1 6-3 8-7Z" fill="currentColor" opacity=".8"/>',
      ethereal: '<path d="M16 27C8 22 5 16 8 10c2-4 6-4 8 0 2-4 6-4 8 0 3 6 0 12-8 17Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M16 10v15M10 14l6 3 6-3" stroke="currentColor" stroke-width="1.2" fill="none"/>',
      circus: '<path d="M16 3 19 12 29 13 21 19 24 29 16 23 8 29 11 19 3 13 13 12Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="16" r="3" fill="currentColor"/>',
      backrooms: '<path d="M4 28V5h24v23M4 11h24M11 5v6m10-6v6M9 28V16h14v12M14 16v12" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 5V2h8v3" fill="none" stroke="currentColor"/>',
      gothic: '<path d="M16 3C10 10 7 15 7 20a9 9 0 0 0 18 0c0-5-3-10-9-17Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 12v15M11 17h10M13 14l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.5"/>'
    };
    return '<section class="dos-panel dos-theme-panel" aria-labelledby="themeT"><div class="dos-panel__body dos-col"><h2 class="dos-h2" id="themeT">Thème</h2><div class="dos-themegrid" role="group" aria-label="Thème">' +
      THEMES.map(function(t) { return '<button type="button" class="dos-themecard dos-themecard--' + t[0] + '" data-theme="' + t[0] + '" data-act="themePick" data-v="' + t[0] + '" aria-pressed="' + (S.themeId === t[0]) + '"><span class="dos-themecard__top"><span>' + t[1] + '</span><svg class="dos-themecard__motif" viewBox="0 0 32 32" aria-hidden="true">' + motifs[t[0]] + '</svg></span><span class="dos-themecard__dots" aria-hidden="true"><i></i><i></i><i></i></span></button>'; }).join('') + '</div></div></section>';
  }
  function a11yPanel() {
    var u = S.a11y;
    function tg(k, label, on) { return '<button type="button" class="dos-btn dos-btn--chip" data-act="a11yTog" data-v="' + k + '" aria-pressed="' + on + '">' + label + ' : ' + (on ? 'oui' : 'non') + '</button>'; }
    return '<section class="dos-panel" aria-labelledby="a11yT"><div class="dos-panel__body dos-col"><h2 class="dos-h2" id="a11yT">Accessibilité</h2>' +
      '<div class="dos-seg" role="group" aria-label="Taille du texte">' + [['s', 'S'], ['m', 'M'], ['l', 'L']].map(function(x) { return '<button type="button" data-act="a11ySize" data-v="' + x[0] + '" aria-pressed="' + (u.size === x[0]) + '" aria-label="Taille du texte ' + x[1] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="dos-row dos-wrap">' + tg('motion', 'Réduire les animations', u.motion) + tg('contrast', 'Contraste renforcé', u.contrast) + tg('shadows', 'Ombres des fenêtres', u.shadows) + '</div></div></section>';
  }
  function viewSettings() { return (('<div class="dos-pagehead"><h1 class="dos-h1">Réglages</h1></div>')) + ((themePanel() + a11yPanel())) + dz(viewSettingsRaw()); }
  function viewSettingsRaw() {
    var u = S.ui;
    var configuredText = PROVIDER_IDS.filter(provReady);
    var configuredVision = configuredText.filter(provVision);

    var aiCards = PROVIDER_IDS.map(function(id) {
      var p = AI_PROVIDERS[id];
      var keyVal = S.ai.keys[id] || '';
      var hasKey = provReady(id);
      var isOmni = id === 'omniroute';
      var ts = S.aiTestStatus[id];
      return '<div class="prov-card' + (hasKey ? ' active' : '') + '">' +
        '<div class="row">' +
        '<div class="grow"><h3>' + esc(p.name) + '</h3><span class="sub">' + esc(p.freeNote) + '</span></div>' +
        '<span class="chip ' + (provVision(id) ? 'ok' : 'mute') + '">' + (provVision(id) ? 'Texte + Vision' : 'Texte seul') + '</span>' +
        '</div>' +
        (isOmni ? '<input class="in" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" data-aiurl="' + id + '" placeholder="' + esc(p.urlPlaceholder) + '" value="' + esc((S.ai.urls && S.ai.urls[id]) || '') + '">' : '') +
        '<div class="row">' +
        '<input class="in grow" type="password" data-aikey="' + id + '" placeholder="' + esc(p.placeholder) + '" value="' + esc(keyVal) + '">' +
        '<button class="btn small" data-act="testAi" data-v="' + id + '"' + (hasKey ? '' : ' disabled') + '>Tester</button>' +
        '</div>' +
        '<details><summary class="hint" style="cursor:pointer">Modèle & lien clé API</summary>' +
        '<div class="stack" style="margin-top:8px">' +
        '<a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" style="font-size:13px">↗ ' + esc(p.urlLabel) + '</a>' +
        '<input class="in" type="text" data-aimodel="' + id + '" value="' + esc(S.ai.models[id] || p.model) + '">' +
        (isOmni ? '<span class="sub">Modèle : <b>auto</b>, le nom d\'un combo OmniRoute, ou un modèle précis (ex. <i>if/kimi-k2-thinking</i>).</span>' +
          '<label class="toggle"><input type="checkbox" data-aiomnivision="1"' + (S.ai.omniVision !== false ? ' checked' : '') + '> Ce modèle sait lire les images (PDF scannés, photos)</label>' +
          '<span class="sub">L\'adresse doit être joignable depuis cet appareil : « localhost » ne marche que si l\'appli tourne sur le même ordinateur. Sur téléphone, utilisez l\'adresse https de votre serveur ou de votre tunnel.</span>' : '') +
        '</div></details>' +
        (ts ? '<div class="note ' + (ts.state === 'ok' ? 'ok' : ts.state === 'bad' ? 'bad' : 'info') + '">' + esc(ts.msg) + '</div>' : '') +
        '</div>';
    }).join('');

    var ps = selected();

    return '' +
      '<div class="stack">' +

      /* 1. Apparence, Police, Couleurs & Fond d'écran (aperçu Bliss : retiré, données conservées ; thèmes, polices et fond reviennent aux jalons 6-7) */
      (('')) +

      /* 1b. Statistiques des projets */
      '<details class="sec"><summary><h3>Statistiques des projets</h3></summary><div class="body">' +
      '<p class="sub">Choisissez celles qui s\'affichent sur la page d\'un projet (et dans la liste). Le changement est immédiat.</p>' +
      PJ_STATS.map(function(x) { return '<label class="toggle"><input type="checkbox" data-stat="' + x[0] + '"' + (statOn(x[0]) ? ' checked' : '') + '> ' + esc(x[1]) + '</label>'; }).join('') +
      '</div></details>' +

      /* 1c. WIP island */
(ISLAND_VISIBLE ?       '<details class="sec"><summary><h3>WIP island</h3>' + (islandCfg().on ? '<span class="chip ok">Actif</span>' : '<span class="chip mute">Désactivé</span>') + '</summary><div class="body">' +
      '<p class="sub">Un WIP resté sans modification (rangs, journal, fils, photos, infos, chronomètre) plus longtemps que la durée choisie part sur l\'île : il reste dans WIP mais se range dans un dossier « WIP island » (avec l\'animal de votre choix). Dès que vous le modifiez, il sort du dossier.</p>' +
      '<label class="toggle"><input type="checkbox" data-island="on"' + (islandCfg().on ? ' checked' : '') + '> Ranger automatiquement les WIP inactifs dans « WIP island »</label>' +
      '<label class="fl"><span class="n">Animal du dossier</span><select class="in" data-island="animal">' + ISLAND_ANIMALS.map(function(x) { return '<option value="' + esc(x.id) + '"' + (islandCfg().animal === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fl"><span class="n">Après combien de mois sans activité de tricot ?</span><input class="in" type="number" inputmode="numeric" min="1" step="1" data-island="months" value="' + islandCfg().months + '" style="max-width:120px"></label>' +
      '</div></details>' : '') +

      /* 2. Protection par mot de passe */
      '<details class="sec"><summary><h3>Verrou de l\'application</h3>' + (S.pwHash ? '<span class="chip ok">Actif</span>' : '<span class="chip mute">Désactivé</span>') + '</summary><div class="body">' +
      '<p class="sub">Masque l\'application derrière un mot de passe sur cet appareil, par exemple si quelqu\'un utilise votre téléphone. Ce n\'est pas un chiffrement : les données restent stockées dans le navigateur. Pour les protéger vraiment, utilisez aussi le verrouillage de votre appareil.</p>' +
      '<div class="row">' +
      '<input class="in grow" type="password" id="newPwIn" placeholder="' + (S.pwHash ? 'Nouveau mot de passe…' : 'Choisir un mot de passe…') + '">' +
      '<button class="btn primary small" data-act="setPw">' + (S.pwHash ? 'Modifier' : 'Activer') + '</button>' +
      '</div>' +
      (S.pwHash ? '<div class="row"><button class="btn small" data-act="lockNow">Verrouiller maintenant</button><button class="btn small danger" data-act="removePw">Désactiver le verrou</button></div>' : '') +
      '</div></details>' +

      /* 3. Gestionnaire Multi-IA */
      '<details class="sec"><summary><h3>Clés API et multi-IA</h3>' + (configuredText.length ? '<span class="chip ok">' + configuredText.length + ' active(s)</span>' : '') + '</summary><div class="body">' +
      '<label class="fl"><span class="n">IA prioritaire (Texte & Fiches)</span><select class="in" data-aipref="prefText">' +
      (configuredText.length ? configuredText.map(function(id) { return '<option value="' + id + '"' + (S.ai.prefText === id ? ' selected' : '') + '>' + esc(AI_PROVIDERS[id].name) + '</option>'; }).join('') : '<option value="">Ajoutez une clé ci-dessous</option>') +
      '</select></label>' +
      '<label class="fl"><span class="n">IA prioritaire (Vision & PDF)</span><select class="in" data-aipref="prefVision">' +
      (configuredVision.length ? configuredVision.map(function(id) { return '<option value="' + id + '"' + (S.ai.prefVision === id ? ' selected' : '') + '>' + esc(AI_PROVIDERS[id].name) + '</option>'; }).join('') : '<option value="">Ajoutez une clé Gemini/OpenRouter ou OmniRoute</option>') +
      '</select></label>' +
      '<label class="toggle"><input type="checkbox" data-aifailover="1"' + (S.ai.autoFailover ? ' checked' : '') + '> Basculer automatiquement si le quota est atteint</label>' +
      aiCards +
      '</div></details>' +

      /* 4. Export Dataset & Sauvegarde complète */
      '<details class="sec"><summary><h3>Sauvegarde et export IA</h3></summary><div class="body">' +
      '<p class="sub num">' + ps.length + ' patron(s) · ' + S.docs.length + ' article(s) · ' + S.ideas.length + ' idée(s)</p>' +
      '<label class="toggle"><input type="checkbox" data-exp="valid"' + (S.exp.valid ? ' checked' : '') + '> Exporter uniquement les patrons validés</label>' +
      '<label class="toggle"><input type="checkbox" data-exp="photos"' + (S.exp.photos ? ' checked' : '') + '> Inclure les photos dans l\'archive ZIP</label>' +
      '<p class="sub">' + storText() + '</p>' +
      '<button class="btn primary" data-act="fullBackup">Sauvegarde complète : patrons, PDF et photos (.zip)</button>' +
      '<p class="sub">À faire de temps en temps et à garder dans Fichiers ou iCloud. En cas de perte, « Restaurer » remet tout en place.</p>' +
      '<button class="btn" data-act="zip">Export pour l\'IA (.zip)</button>' +
      '<div class="row">' +
      '<button class="btn small" data-act="file" data-v="patterns.jsonl">patterns.jsonl</button>' +
      '<button class="btn small" data-act="file" data-v="finetune.jsonl">finetune.jsonl</button>' +
      '</div>' +
      '<div style="border-top:1px solid var(--line);padding-top:10px">' +
      '<label class="btn small" for="restoreIn">Restaurer depuis une archive (.zip / .jsonl)</label>' +
      '<input id="restoreIn" type="file" multiple accept=".zip,.jsonl,application/zip,application/json">' +
      '</div>' +
      '</div></details>' +

      /* 5. Développeur */
(ISLAND_VISIBLE ?       '<details class="sec"><summary><h3>Développeur 🛠️</h3></summary><div class="body">' +
      '<p class="sub">Pour tester WIP island sans attendre : choisissez un WIP et faites-le « vieillir ». Il se comporte alors comme s\'il avait été commencé et modifié pour la dernière fois il y a ce nombre de mois. Toute vraie modification du WIP met fin à la simulation. Activez d\'abord WIP island ci-dessus.</p>' +
      (function() {
        var wl = S.projects.filter(function(x) { return pjStageOf(x) === 'wip'; });
        if (!wl.length) return '<p class="sub">Aucun projet en WIP pour l\'instant.</p>';
        return '<label class="fl"><span class="n">Projet WIP</span><select class="in" data-dev="pj">' + wl.map(function(x) { return '<option value="' + esc(x.id) + '">' + esc(x.name || 'Sans nom') + (x.devAge ? ' (simulation active)' : '') + '</option>'; }).join('') + '</select></label>' +
          '<label class="fl"><span class="n">Durée de pause simulée (mois)</span><input class="in" type="number" inputmode="numeric" min="1" step="1" data-dev="months" value="' + (islandCfg().months + 1) + '" style="max-width:120px"></label>' +
          '<div class="row"><button class="btn primary small" data-act="devAge">Faire vieillir ce WIP</button><button class="btn small" data-act="devReset">Annuler la simulation</button></div>';
      })() +
      '</div></details>' : '') +

      '</div>';
  }

  /* ============ Composants existants (Patrons, Fiche, Ajout) ============ */
  function storText() {
    var st = S.stor;
    if (!st) return 'Stockage : vérification…';
    var mb = st.usage ? ' · ' + Math.round(st.usage / 1048576) + ' Mo utilisés' : '';
    var proto = location.protocol === 'file:' ? ' Fichier ouvert directement : le navigateur peut vider ces données, surtout sur iPhone. Hébergez le carnet sur une adresse web puis « Ajouter à l\'écran d\'accueil », ou sauvegardez régulièrement.' : '';
    return 'Stockage du navigateur : ' + (st.persisted ? 'protégé (non effacé automatiquement)' : 'non garanti') + mb + '.' + proto;
  }
/* @segment 13 */


  function backupBanner() {
    if (!S.patterns.length || S.bkHide) return '';
    var last = load('carnet.lastBackup', 0), old = !last || daysSince(last) >= 7;
    var local = location.protocol === 'file:';
    if (!old && !local) return '';
    var msg = local ?
      'Le carnet est ouvert depuis un fichier : le navigateur peut effacer ces données. ' :
      '';
    msg += last ? 'Dernière sauvegarde : il y a ' + daysSince(last) + ' j.' : 'Aucune sauvegarde faite pour le moment.';
    return '<div class="note warn" style="margin-bottom:10px"><div class="grow">' + esc(msg) +
      '<div class="row" style="margin-top:8px"><button class="btn small primary" data-act="fullBackup">Sauvegarder maintenant</button><button class="btn small" data-act="bkHide">Plus tard</button></div></div></div>';
  }
/* @segment 14 */
  function safetyControlsHtml() {
    return '<section class="card stack"><h2>Sauvegarde et récupération</h2><button class="btn" data-act="recoverLocal">Rechercher des patrons perdus sur cet appareil</button><button class="btn primary" data-act="fullBackup">Sauvegarde ZIP complète</button><p class="sub">Les instantanés restent sur cet appareil. Conservez aussi un ZIP ailleurs. La recherche peut retrouver des patrons supprimés volontairement.</p></section>';
  }
/* @segment 15 */

  function optGridHtml(o, i, sizes, kind, rows) {
    if (!rows.length) return '';
    return '<div class="scroll-x"><table class="grid"><thead><tr><th></th>' + sizes.map(function(s) { return '<th>' + s + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(r) {
        return '<tr><td>' + esc(r[1]) + '</td>' + sizes.map(function(s) {
          var v = ((o[kind] || {})[r[0]] || {})[s];
          return '<td><input type="number" inputmode="decimal" step="any" data-oi="' + i + '" data-og="' + kind + '" data-r="' + r[0] + '" data-s="' + s + '" value="' + esc(v === undefined ? '' : v) + '"></td>';
        }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function optsHtml(p) {
    var list = p.opts || [], sizes = (p.f.sizes && p.f.sizes.length) ? p.f.sizes : SIZES;
    var cards = list.map(function(o, i) {
      var def = GROUPDEF[o.group] || GROUPDEF.Autre;
      var fs = def.fields.map(function(k) {
        var f = fieldDef(k), v = o.f[k], inp;
        if (f.t === 'select') inp = '<select class="in" data-oi="' + i + '" data-of="f:' + k + '"><option value="">—</option>' + f.o.map(function(x) { return '<option' + (v === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>';
        else if (f.t === 'number') inp = '<input class="in" type="number" inputmode="decimal" step="any" data-oi="' + i + '" data-of="f:' + k + '" value="' + esc(v === undefined ? '' : v) + '">';
        else inp = '<input class="in" type="text" data-oi="' + i + '" data-of="f:' + k + '" value="' + esc(v || '') + '">';
        return '<label class="fl"><span class="n">' + esc(f.l) + '</span>' + inp + '</label>';
      }).join('');
      var ms = MEASURES.filter(function(r) { return def.m.indexOf(r[0]) >= 0; }), cs = COUNTS.filter(function(r) { return def.c.indexOf(r[0]) >= 0; });
      return '<div class="opt"><div class="row"><select class="in grow" data-oi="' + i + '" data-of="group">' + GROUP_NAMES.map(function(g) { return '<option' + (o.group === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' +
        (o.ai ? '<span class="ai">IA</span>' : '') + '<button class="btn small danger" data-act="delOpt" data-i="' + i + '">Retirer</button></div>' +
        '<label class="fl"><span class="n">Nom de l\'option</span><input class="in" type="text" data-oi="' + i + '" data-of="name" value="' + esc(o.name) + '"></label>' +
        '<label class="fl"><span class="n">Description</span><textarea class="in" rows="2" data-oi="' + i + '" data-of="desc">' + esc(o.desc || '') + '</textarea></label>' +
        fs + optGridHtml(o, i, sizes, 'measures', ms) + optGridHtml(o, i, sizes, 'counts', cs) + '</div>';
    }).join('');
    return '<details class="sec" data-sec="opts"' + (S.open.opts || list.length ? ' open' : '') + '><summary><h3>Variantes et options</h3><span class="sub num">' + list.length + '</span></summary><div class="body">' +
      cards + '<button class="btn small" data-act="addOpt" style="align-self:flex-start">Ajouter une option</button></div></details>';
  }
/* @segment 16 */

  async function restoreAuxiliary() {
    for(var k of ['projects','folders','docs','ideas','boards','grids','scratchpad','ui']) {
      try { var raw=await IDB.get('meta_kv_carnet.'+k); if(raw) { if(k==='docs') docsReplace(JSON.parse(raw)); else if(k==='ideas') ideasReplace(JSON.parse(raw)); else if(k==='boards') boardsReplace(JSON.parse(raw)); else if(k==='grids') gridsReplace(JSON.parse(raw)); else if(k==='projects') projectsReplace(JSON.parse(raw)); else S[k]=JSON.parse(raw); } } catch(e) {console.warn(e);}
    }
  }
/* @segment 17 */

  function restoreFromMirror() {
    return restoreAuxiliary().then(function() { return IDB.get('meta_patterns').then(function(m) {
      if (!m) return;
      var o = JSON.parse(m);
      var lsTs = load('carnet.ts', 0);
      if (o && Array.isArray(o.list) && o.list.length && (!S.patterns.length || (o.ts || 0) > lsTs)) {
        patternsReplace(o.list);
        patKeep('carnet.patterns', o.list);
        patKeep('carnet.ts', o.ts || Date.now());
      }
    }).catch(function() {}).then(function() {
      return IDB.get('meta_projects').then(function(m) {
        if (m && !S.projects.length) { var l = JSON.parse(m); if (Array.isArray(l)) { projectsReplace(l, true); } }
      }).catch(function() {});
    }).then(function() {
      return IDB.get('meta_grids').then(function(m) {
        if (m && !S.grids.length) { var l = JSON.parse(m); if (Array.isArray(l)) { gridsReplace(l, true); } }
      }).catch(function() {});
    }).then(function() {
      return IDB.get('meta_folders').then(function(m) {
        if (m && !S.folders.length) { var f = JSON.parse(m); if (Array.isArray(f)) { foldersReplace(f); patKeep('carnet.folders', f); } }
      }).catch(function() {});
    }); });
  }
