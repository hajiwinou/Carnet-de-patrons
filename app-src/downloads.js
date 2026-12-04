/* Téléchargements / Instagram (ig*)
   SOURCE : app.js est construit par `node tools/build-app.mjs`. Édite CE fichier, pas app.js.
   Chaque « @segment » est inséré à l'endroit du même repère dans core.js (l'ordre d'app.js est conservé). */
/* @segment 1 */
  /* dreamOS 4.5 : Downloads devient l'autorité d'écriture de la configuration du service Cobalt (carnet.igApi : adresse et clé) quand il est
     engagé ; l'objet reste en mémoire (S.igCfg), l'écriture physique reste keep. La clé n'est jamais journalisée. Garde-fou : tests/jalon4_5. */
  function igCfgSet(field, value) { var h = window.DreamOSDownloadsHost; if (h && h.enabled && h.store) { h.store.setConfig(S.igCfg, field, value, keep); return; } S.igCfg[field] = value; keep('carnet.igApi', S.igCfg); }
/* @segment 2 */

  /* ===== Outil : vidéo Instagram -> MP4 (via un service compatible Cobalt) ===== */
  function igReset(keepUrl) {
    var ig = S.ig;
    if (ig.objUrl) { try { URL.revokeObjectURL(ig.objUrl); } catch (e) {} }
    S.ig = { url: keepUrl ? ig.url : '', title: '', busy: false, err: '', blob: null, objUrl: '', src: '', picker: null, direct: '', saved: false };
  }
  /* dreamOS 3.7 : la logique réseau de l'outil (client Cobalt) est déléguée au module Downloads quand il est engagé ; sinon code d'origine. */
  function dlHost() { var h = window.DreamOSDownloadsHost; return h && h.enabled ? h : null; }
  function igEndpoint() {
    var dh = dlHost(); if (dh) return dh.client.endpoint(S.igCfg.endpoint);
    var u=(S.igCfg.endpoint||'').trim();if(!u)return '';
    if(!/^https?:\/\//i.test(u))u=(/^(localhost|127\.|192\.168\.|10\.)/i.test(u)?'http://':'https://')+u;
    try{var x=new URL(u);if(!/^https?:$/.test(x.protocol)||x.username||x.password)return '';return x.href;}catch(e){return '';}
  }
  function igIsLoopback(host){var dh=dlHost();if(dh)return dh.client.isLoopback(host);return /^(localhost|127(?:\.\d{1,3}){3}|\[::1\])$/i.test(host);}
  function igNetworkCheck(ep){
    var dh=dlHost();if(dh)return dh.client.networkCheck(ep,location.protocol);
    var u=new URL(ep);
    if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw new Error('Adresse du service invalide.');
    // Localhost is valid when Cobalt runs on the device using this page.
    // Do not infer the device from the address hosting the application.
    if(location.protocol==='https:'&&u.protocol==='http:'&&!igIsLoopback(u.hostname))throw new Error('Ce service distant est en HTTP. Depuis cette application HTTPS, utilisez une adresse HTTPS, par exemple celle de Tailscale Serve.');
  }
  function igAbs(u,ep){
    var dh=dlHost();if(dh)return dh.client.absolute(u,ep,location.protocol);
    var x=new URL(u,ep);
    if(!/^https?:$/.test(x.protocol)||x.username||x.password)throw new Error('Adresse vidéo invalide renvoyée par le service.');
    if(location.protocol==='https:'&&x.protocol==='http:'&&!igIsLoopback(x.hostname))throw new Error('Le fichier vidéo est renvoyé en HTTP par un serveur distant. Vérifiez son adresse HTTPS et API_URL dans Cobalt.');
    return x.href;
  }
  async function igRequest(url,options,mode,timeout){
    var dh=dlHost();if(dh)return dh.client.request(url,options,mode,timeout);
    var ctl=new AbortController(),timer=setTimeout(function(){ctl.abort();},timeout||30000);
    try{
      var req=Object.assign({},options||{},{signal:ctl.signal});
      // Ask explicitly for media when Cobalt returns a tunnel/redirect URL.
      // Accept is a CORS-safelisted request header and does not trigger a preflight by itself.
      if(mode==='blob'){
        req.headers=Object.assign({},req.headers||{},{Accept:'video/*,application/octet-stream;q=0.9,*/*;q=0.8'});
        req.cache='no-store';
      }
      var r;
      try{ r=await fetch(url,req); }
      catch(e0){
        if(e0&&(e0.name==='DataCloneError'||/could not be cloned/i.test(e0.message||''))){
          var req2=Object.assign({},req);delete req2.signal;
          r=await Promise.race([fetch(url,req2),new Promise(function(_,rej){setTimeout(function(){var te=new Error('timeout');te.name='AbortError';rej(te);},timeout||30000);})]);
        } else throw e0;
      }
      if(mode==='blob'){
        if(!r.ok)throw new Error('Le fichier répond HTTP '+r.status+'.');
        var media=await r.blob();
        if(!media.size)throw new Error('Le serveur a renvoyé un fichier vide.');
        if(/^(text\/|application\/(json|html))/i.test(media.type||''))throw new Error('Cobalt a répondu avec une page ou un message au lieu du fichier vidéo. Vérifiez le lien de téléchargement annoncé par son API.');
        return media;
      }
      var text=await r.text(),j;
      try{j=JSON.parse(text);}catch(e){throw new Error('Réponse HTTP '+r.status+' non reconnue : utilisez l’adresse de l’API Cobalt, pas celle de son interface web.');}
      if(!r.ok)throw new Error(igErrMsg(j.error&&j.error.code)+' (HTTP '+r.status+')');
      return j;
    }catch(e){
      if(e.name==='AbortError')throw new Error('Délai dépassé. Vérifiez que Cobalt est lancé et que son adresse est correcte. Pour un accès à distance seulement, vérifiez aussi Tailscale et que le PC reste allumé.');
      if(e instanceof TypeError)throw new Error('Connexion au service impossible ou bloquée par le navigateur. Vérifiez que Cobalt est lancé, son adresse, CORS et les éventuelles autorisations d’accès au réseau local. Tailscale est nécessaire seulement si vous utilisez cette voie d’accès à distance.');
      throw e;
    }finally{clearTimeout(timer);}
  }
  function igHeaders(post){var dh=dlHost();if(dh)return dh.client.headers(post,S.igCfg.key);var h={Accept:'application/json'};if(post)h['Content-Type']='application/json';if((S.igCfg.key||'').trim())h.Authorization='Api-Key '+S.igCfg.key.trim();return h;}
  async function igTest(){
    var ig=S.ig,ep=igEndpoint();ig.err='';ig.diagnostic='';S.igOpen=true;
    if(!ep){ig.err='Collez une adresse valide pour l’API Cobalt.';render();return;}
    ig.busy=true;render();
    try{
      igNetworkCheck(ep);var j=await igRequest(ep,{headers:igHeaders(false)},'json',20000);
      if(!j.cobalt)throw new Error('Ce serveur ne s’identifie pas comme une API Cobalt. Vérifiez son adresse.');
      ig.services=Array.isArray(j.cobalt.services)?j.cobalt.services:[];
      ig.diagnostic='API Cobalt joignable depuis cet appareil'+(j.cobalt.version?' (version '+j.cobalt.version+')':'')+'. Ce test ne valide pas encore le téléchargement d’une vidéo.';
      if(j.cobalt.url){var reported=new URL(j.cobalt.url,ep),chosen=new URL(ep);if(reported.origin!==chosen.origin||reported.pathname.replace(/\/$/,'')!==chosen.pathname.replace(/\/$/,''))ig.diagnostic+=' Le serveur annonce une autre adresse pour ses fichiers. Elle doit être accessible depuis l’appareil utilisé : localhost peut convenir sur le PC qui héberge Cobalt, mais pas pour joindre ce PC depuis un téléphone.';}
    }catch(e){ig.err=e.message;}
    ig.busy=false;render();
  }
  function igErrMsg(code){
    var dh=dlHost();if(dh)return dh.client.errorMessage(code);
    code=String(code||'inconnu');
    if(/auth/.test(code))return 'Clé d’accès absente ou refusée ('+code+').';
    if(/rate|limit/.test(code))return 'Limite du service atteinte. Réessayez plus tard ('+code+').';
    if(/private|login|age/.test(code))return 'Ce contenu demande une connexion ou n’est pas accessible à cette instance ('+code+').';
    if(/unsupported|disabled/.test(code))return 'Cette plateforme ou ce type de lien n’est pas pris en charge par votre serveur ('+code+').';
    if(/unavailable|not_found|empty|fetch/.test(code))return 'Vidéo indisponible ou récupération bloquée par la plateforme ('+code+').';
    return 'Demande refusée par le service ('+code+').';
  }
  async function igUseFile(fileUrl,srcUrl){
    var ig=S.ig;
    try{
      fileUrl=igAbs(fileUrl,igEndpoint());var b=await igRequest(fileUrl,{},'blob',180000);
      if(!b.size||/text|json|html/.test(b.type))throw new Error('La réponse n’est pas un fichier vidéo.');
      var ext=ig.ext||'',mime=b.type;
      if(mime==='video/webm')ext='webm';else if(mime==='video/mp4')ext='mp4';else if(mime==='video/quicktime')ext='mov';else if(mime==='video/x-matroska')ext='mkv';
      if(!ext){var head=new Uint8Array(await b.slice(0,16).arrayBuffer());if(String.fromCharCode.apply(null,head.slice(4,8))==='ftyp')ext='mp4';else if(head[0]===0x1a&&head[1]===0x45&&head[2]===0xdf&&head[3]===0xa3)ext='webm';else ext='bin';}
      ig.ext=ext;
      if(!/^video\//.test(mime)&&['mp4','webm','mov','mkv'].includes(ext))b=new Blob([b],{type:{mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',mkv:'video/x-matroska'}[ext]});
      if(ig.objUrl)URL.revokeObjectURL(ig.objUrl);ig.blob=b;ig.objUrl=URL.createObjectURL(b);ig.src=srcUrl;if(!ig.title)ig.title='Vidéo téléchargée';ig.saved=false;
    }catch(e){ig.direct=/^https?:/i.test(fileUrl)?fileUrl:'';ig.err=e.message+' Si le lien direct s’ouvre, vous pouvez enregistrer le fichier puis l’ajouter à Documentation.';}
  }
  async function igGo(){
    var ig=S.ig,url=(ig.url||'').trim();ig.err='';ig.direct='';ig.picker=null;ig.ext='';
    try{var parsed=new URL(url);if(!/^https?:$/.test(parsed.protocol)||parsed.username||parsed.password)throw new Error();}catch(e){ig.err='Collez un lien vidéo complet en https://. Le serveur vérifiera si la plateforme est prise en charge.';render();return;}
    var ep=igEndpoint();if(!ep){ig.err='Réglez d’abord l’adresse de votre API Cobalt.';S.igOpen=true;render();return;}
    if(ig.objUrl){URL.revokeObjectURL(ig.objUrl);ig.objUrl='';ig.blob=null;}
    ig.busy=true;render();
    try{
      igNetworkCheck(ep);
      var j=await igRequest(ep,{method:'POST',headers:igHeaders(true),body:JSON.stringify({url:url,videoQuality:'1080',downloadMode:'auto',filenameStyle:'basic'})},'json',90000);
      if(j.filename){var m=String(j.filename).match(/\.([a-z0-9]{2,5})$/i);ig.ext=m?m[1].toLowerCase():'';if(!ig.title)ig.title=String(j.filename).replace(/\.[a-z0-9]{2,5}$/i,'');}
      if(j.status==='tunnel'||j.status==='redirect')await igUseFile(igAbs(j.url,ep),url);
      else if(j.status==='picker'){var vids=(j.picker||[]).filter(function(x){return x.type==='video'||x.type==='gif';});if(vids.length===1)await igUseFile(igAbs(vids[0].url,ep),url);else if(vids.length)ig.picker=vids.map(function(x){return igAbs(x.url,ep);});else ig.err='Cette publication ne contient pas de vidéo récupérable.';}
      else if(j.status==='local-processing')ig.err='Le serveur impose un assemblage sur l’appareil, non pris en charge ici. Vérifiez la configuration de traitement de Cobalt.';
      else ig.err=igErrMsg(j.error&&j.error.code);
    }catch(e){ig.err=e.message;}
    ig.busy=false;render();
  }
  function igFileName(){var dh=dlHost();if(dh)return dh.client.fileName(S.ig.title,S.ig.ext);return ((S.ig.title||'video').replace(/[\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim()||'video')+'.'+(S.ig.ext||'bin');}
  async function igToDoc(){
    var ig=S.ig;if(!ig.blob)return;
    try{var mid=docmNewId();await docmSave(mid,ig.blob);var dcx=docHost();docsAdd(dcx?dcx.engine.buildVideoPost(ig,mid,uid(),Date.now()):{id:uid(),title:(ig.title||'').trim()||'Vidéo téléchargée',category:'Tutoriel Vidéo',content:'Source : '+ig.src,media:[{id:mid,type:'video'}],created:Date.now()});ig.saved=true;render();toast('Vidéo enregistrée dans Documentation.');}catch(e){toast('Vidéo non enregistrée : '+e.message);}
  }
