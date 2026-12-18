(function() {
  'use strict';
  var GM = window.GEMINI_MODELS || { pro: 'gemini-pro-latest', flash: 'gemini-flash-latest', lite: 'gemini-flash-lite-latest', chain: ['gemini-flash-latest', 'gemini-flash-lite-latest'], fix: function(m) { return m === 'gemini-2.5-flash' ? 'gemini-flash-latest' : m === 'gemini-2.5-pro' ? 'gemini-pro-latest' : m; } };

  /* ---- Jalon 8.2 : le thème Bliss est le seul rendu (le repli ?bliss=0 est retiré). ---- */
  try { localStorage.removeItem('wp_bliss_preview'); } catch (e) {}
  { ['theme/tokens.css', 'theme/fonts.css', 'theme/components.css'].forEach(function(h) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); }); document.body.classList.add('bliss-preview'); document.documentElement.setAttribute('data-theme', 'bliss'); }
  var DZ_MAP = { btn: 'dos-btn', primary: 'dos-btn--primary', danger: 'dos-btn--danger', small: '', grow: 'dos-grow', 'in': 'dos-input', sub: 'dos-muted', n: 'dos-muted', fl: 'dos-stack', stack: 'dos-col', chip: 'dos-tag', mute: '', num: '',
    'timer-big': 'dos-timer', ro: 'dos-readonly', toggle: 'dos-check', star: 'dos-star', stars: 'dos-stars', rrow: 'dos-ratingrow', rl: 'dos-ratinglabel', pjst: 'dos-statgrid', cvtile: 'dos-cvtile', cvck: 'dos-cvck', cvrow: 'dos-cvrow', cvgrp: 'dos-cvgrp', on: 'dos-on', 'icon-btn': 'dos-btn dos-btn--icon', ccbtn: 'dos-btn dos-colorbtn', cdot: 'dos-cdot', none: 'dos-none', cgrid: 'dos-cgrid', cswatch: 'dos-swatch', cmore: 'dos-swatch--more', yrow: 'dos-yrow', yl: 'dos-yline', yplan: 'dos-yplan', yskein: 'dos-yskein', yinc: 'dos-yinc',
    'pc-top': 'dos-row', 'planned-color': 'dos-plannedcolor', 'planned-colors': 'dos-col', cpal: 'dos-cpal', masonry: 'dos-masonry', 'masonry-sm': 'dos-masonry--sm', pin: 'dos-pin', 'inspo-pin': 'dos-pin--inspo', 'pin-body': 'dos-pin__body', 'pin-x': 'dos-pin__x', 'pj-lk': 'dos-linkbtn', sec: 'dos-disclosure', selbar: 'dos-selbar', 'pin-pick': 'dos-pin__pick', picked: 'dos-pin--picked', empty: 'dos-empty', chips: 'dos-row dos-wrap', note: 'dos-note', info: '', hub: 'dos-toolhub', hubt: 'dos-tooltile', 'prov-card': 'dos-provcard', hint: 'dos-muted', 'ideas-cols': 'dos-ideas', dropzone: 'dos-dropzone', 'import-files': 'dos-col', ai: 'dos-aibadge', core: 'dos-coredot', seg: 'dos-seg dos-seg--wrap', 'blog-post': 'dos-post', 'blog-content': 'dos-postbody', search: 'dos-search', top: 'dos-pagehead dos-row', kc: 'dos-kc', 'kc-disp': 'dos-kc__disp', 'kc-expr': 'dos-kc__expr', 'kc-big': 'dos-kc__big', 'kc-pad': 'dos-kc__pad', 'kc-k': 'dos-kc__key', fn: 'dos-kc__key--fn', op: 'dos-kc__key--op', eq: 'dos-kc__key--eq', 'calc-res': 'dos-result', 'scroll-x': 'dos-scrollbox', ccell: 'dos-gridcell', chunk: 'dos-chunk', pcol: 'dos-colorpick', 'ig-prev': 'dos-igprev',
    patpick: 'dos-patpick', 'patpick-btn': 'dos-patpick__btn', 'patpick-cur': 'dos-patpick__cur', 'patpick-pop': 'dos-patpick__pop', 'patpick-list': 'dos-patpick__list', 'patpick-opt': 'dos-patpick__opt', 'patpick-none': 'dos-patpick__none' };
  /* Convertit des fragments d'ancien HTML (classes seulement) vers les classes dos- ; identité hors aperçu. */
  function dz(h) {
    {}
    return String(h).replace(/class="([^"]*)"/g, function(m, c) {
      var t = c.split(/\s+/).filter(Boolean), card = t.indexOf('card') >= 0, row = t.indexOf('row') >= 0;
      var o = t.map(function(x) { return x === 'card' ? (row ? 'dos-panel dos-panel--row' : 'dos-panel dos-stackpanel') : x === 'row' ? 'dos-row dos-wrap' : (DZ_MAP.hasOwnProperty(x) ? DZ_MAP[x] : x); }).filter(Boolean);
      if (card && !row) o = o.filter(function(x) { return x !== 'dos-col'; });
      return 'class="' + o.join(' ') + '"';
    }).replace(/ style="(?!grid-template-columns|background:)[^"]*"/g, '').replace(/<h3(?: class="[^"]*")?>/g, '<h3 class="dos-h3">').replace(/<input id="pjCover" type="file"/, '<input id="pjCover" class="dos-sr-only" type="file"');
  }
  /* Bibliothèques lourdes chargées seulement au premier usage */
  var LIB_PDF = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var LIB_ZIP = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
  var LIB_SRI = {};
  LIB_SRI[LIB_PDF] = 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e';
  LIB_SRI[LIB_ZIP] = 'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG';
  var libP = {};
  function loadLib(src) {
    if (!libP[src]) libP[src] = new Promise(function(res, rej) {
      var el = document.createElement('script');
      if (LIB_SRI[src]) { el.integrity = LIB_SRI[src]; el.crossOrigin = 'anonymous'; }
      el.src = src; el.onload = res;
      el.onerror = function() { delete libP[src]; rej(new Error('Chargement impossible')); };
      document.head.appendChild(el);
    });
    return libP[src];
  }
  async function pdfLib() {
    if (!window.pdfjsLib) await loadLib(LIB_PDF);
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    return pdfjsLib;
  }
  /* Polices standard + CMaps : sans eux, le texte de nombreux PDF reste invisible */
  var PDFJS_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
  function pdfOpen(data) {
    return pdfLib().then(function(L) {
      return L.getDocument({ data: data, cMapUrl: PDFJS_CDN + 'cmaps/', cMapPacked: true, standardFontDataUrl: PDFJS_CDN + 'standard_fonts/', useSystemFonts: true, disableFontFace: true }).promise;
    });
  }
  async function needZip() { if (!window.JSZip) await loadLib(LIB_ZIP); }

  /* ============ Catalogue des Polices & Thèmes ============ */
  var FONTS = {
    jakarta: { name: 'Plus Jakarta Sans (Moderne & doux)', body: "'Plus Jakarta Sans', system-ui, sans-serif", head: "'Plus Jakarta Sans', system-ui, sans-serif" },
    dm: { name: 'DM Sans (Géométrique & épuré)', body: "'DM Sans', system-ui, sans-serif", head: "'DM Sans', system-ui, sans-serif" },
    lora: { name: 'Lora & Playfair (Éditorial / Magazine)', body: "'Lora', Georgia, serif", head: "'Playfair Display', Georgia, serif" },
    times: { name: 'Times New Roman (Classique Serif)', body: "'Times New Roman', Times, Georgia, serif", head: "'Times New Roman', Times, Georgia, serif" },
    inter: { name: 'Inter & Space Grotesk (Classique)', body: "'Inter', system-ui, sans-serif", head: "'Space Grotesk', sans-serif" },
    system: { name: 'Police système (Apple / Android)', body: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", head: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }
  };

  var ACCENT_PRESETS = [
    ['#2A47C9', 'Bleu Cobalt'],
    ['#9D4E6C', 'Vieux Rose'],
    ['#2E6F5E', 'Vert Sauge'],
    ['#B85D3B', 'Terracotta'],
    ['#6B4C9A', 'Prune Doux'],
    ['#1E293B', 'Ardoise']
  ];

  /* ============ Catalogue des fournisseurs IA ============ */
  var AI_PROVIDERS = {
    gemini: {
      id: 'gemini',
      name: 'Google Gemini',
      model: GM.flash,
      vision: true,
      freeNote: 'Quota gratuit quotidien généreux — recommandé pour les PDF et photos.',
      placeholder: 'AIzaSy...',
      url: 'https://aistudio.google.com/app/apikey',
      urlLabel: 'Créer une clé gratuite sur Google AI Studio'
    },
    groq: {
      id: 'groq',
      name: 'Groq (Llama 3.3 70B)',
      model: 'llama-3.3-70b-versatile',
      vision: false,
      freeNote: 'Gratuit et ultra-rapide — idéal en secours ou pour l\'analyse de texte.',
      placeholder: 'gsk_...',
      url: 'https://console.groq.com/keys',
      urlLabel: 'Créer une clé gratuite sur Groq Console'
    },
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter (Modèles gratuits)',
      model: 'google/gemini-2.0-flash-exp:free',
      vision: true,
      freeNote: 'Agrégateur avec accès gratuit à Gemini Flash, Llama et Mistral.',
      placeholder: 'sk-or-v1-...',
      url: 'https://openrouter.ai/keys',
      urlLabel: 'Créer une clé gratuite sur OpenRouter'
    },
    openai: {
      id: 'openai',
      name: 'OpenAI (GPT-4o mini)',
      model: 'gpt-4o-mini',
      vision: true,
      freeNote: 'Nécessite un compte OpenAI avec crédits actifs.',
      placeholder: 'sk-proj-...',
      url: 'https://platform.openai.com/api-keys',
      urlLabel: 'Gérer vos clés sur OpenAI Platform'
    },
    omniroute: {
      id: 'omniroute',
      name: 'OmniRoute (passerelle multi-IA)',
      model: 'auto',
      vision: true,
      freeNote: 'Une seule adresse pour 60+ IA, avec bascule et modèles gratuits gérés par OmniRoute.',
      placeholder: 'Clé API OmniRoute (facultative si non exigée)',
      urlPlaceholder: 'https://mon-omniroute.exemple.com/v1',
      url: 'https://github.com/ChrisCompton/omniroute',
      urlLabel: 'Installer OmniRoute (GitHub)'
    }
  };
  var PROVIDER_IDS = ['gemini', 'groq', 'openrouter', 'openai', 'omniroute'];

  /* ============ Stockage IndexedDB pour PDF, Photos, Vidéos & Fond d'écran ============ */
  var IDB = {
    db: null,
    open: function() {
      var self = this;
      if (self.db) return Promise.resolve(self.db);
      return new Promise(function(resolve, reject) {
        if (!window.indexedDB) return reject(new Error('IndexedDB non supporté'));
        var req = indexedDB.open('carnet_patrons_db', 1);
        req.onupgradeneeded = function(e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains('blobs')) {
            db.createObjectStore('blobs');
          }
        };
        req.onsuccess = function(e) {
          self.db = e.target.result;
          resolve(self.db);
        };
        req.onerror = function() {
          reject(req.error || new Error('Erreur IndexedDB'));
        };
      });
    },
    put: function(id, blob) {
      return this.open().then(function(db) {
        return new Promise(function(resolve, reject) {
          var tx = db.transaction('blobs', 'readwrite');
          tx.objectStore('blobs').put(blob, id);
          tx.oncomplete = function() { resolve(id); };
          tx.onerror = tx.onabort = function() { reject(tx.error || new Error('Transaction interrompue')); };
        });
      });
    },
    get: function(id) {
      return this.open().then(function(db) {
        return new Promise(function(resolve, reject) {
          var tx = db.transaction('blobs', 'readonly');
          var req = tx.objectStore('blobs').get(id);
          req.onsuccess = function() { resolve(req.result || null); };
          req.onerror = function() { reject(req.error); };
        });
      });
    },
    keys: function() {
      return this.open().then(function(db) {
        return new Promise(function(resolve, reject) {
          var tx = db.transaction('blobs', 'readonly'), req = tx.objectStore('blobs').getAllKeys();
          req.onsuccess = function() { resolve(req.result || []); };
          req.onerror = function() { reject(req.error || new Error('Lecture du stockage impossible')); };
        });
      });
    },
    del: function(id) {
      return this.open().then(function(db) {
        return new Promise(function(resolve) {
          var tx = db.transaction('blobs', 'readwrite');
          tx.objectStore('blobs').delete(id);
          tx.oncomplete = function() { resolve(); };
          tx.onerror = function() { resolve(); };
        });
      });
    }
  };

  var blobs = new Map();
  var blobUrls = new Map();

  function getBlobUrl(id) {
    if (!id) return '';
    if (blobUrls.has(id)) return blobUrls.get(id);
    if (blobs.has(id)) {
      var u = URL.createObjectURL(blobs.get(id));
      blobUrls.set(id, u);
      return u;
    }
    return '';
  }

  async function saveBlob(id, blob) {
    blobs.set(id, blob);
    dbxSoon(60000);
    if (blobUrls.has(id)) {
      URL.revokeObjectURL(blobUrls.get(id));
      blobUrls.delete(id);
    }
    try {
      await IDB.put(id, blob);
    } catch (e) {
      storageFailure(e); throw e;
    }
    return id;
  }

  async function loadBlob(id) {
    if (!id) return null;
    if (blobs.has(id)) return blobs.get(id);
    try {
      var b = await IDB.get(id);
      if (b) {
        blobs.set(id, b);
        return b;
      }
    } catch (e) {}
    return null;
  }

  /* Les médias stockés en IndexedDB ne sont lus qu'à l'approche de l'écran.
     Cela évite de charger toutes les photos d'une longue bibliothèque à chaque rendu. */
  var observedBlobImages = new WeakSet();
  function hydrateBlobImage(el) {
    var id = el && el.getAttribute('data-blob-id');
    if (!id) return;
    var cached = getBlobUrl(id);
    if (cached) {
      if (el.src !== cached) el.src = cached;
      el.removeAttribute('data-blob-id');
      return;
    }
    loadBlob(id).then(function(b) {
      if (b && document.body.contains(el)) {
        el.src = getBlobUrl(id);
        el.removeAttribute('data-blob-id');
      }
    });
  }
  var blobImageObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      blobImageObserver.unobserve(entry.target);
      hydrateBlobImage(entry.target);
    });
  }, { rootMargin: '360px 0px' }) : null;
  function resolveLazyMedia() {
    document.querySelectorAll('[data-blob-id]').forEach(function(el) {
      if (observedBlobImages.has(el)) return;
      observedBlobImages.add(el);
      if (blobImageObserver && !getBlobUrl(el.getAttribute('data-blob-id'))) {
        blobImageObserver.observe(el);
      } else {
        hydrateBlobImage(el);
      }
    });
  }

  /* ============ Schéma des données Patrons ============ */
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
  /* Patch 142 : toutes les tailles proposables (lettres + numéros des patrons « taille 1, 2, 3… ») */
  var SIZES_ALL = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  var KINDS = [['modele', 'Photo du patron'], ['fini', 'Résultat tricoté'], ['croquis', 'Croquis']];
  var MEASURES = [
    ['bust', 'Tour de poitrine fini'], ['waist', 'Tour de taille'], ['hip', 'Tour de hanches'],
    ['length', 'Longueur totale'], ['back_len', 'Longueur jusqu\'à l\'emmanchure'], ['armhole', 'Hauteur d\'emmanchure'],
    ['shoulder', 'Largeur d\'épaules'], ['neck_w', 'Largeur d\'encolure'], ['sleeve', 'Longueur de manche'],
    ['upper_arm', 'Tour de bras'], ['wrist', 'Tour de poignet'], ['hem_h', 'Hauteur des côtes du bas']
  ];
  var COUNTS = [
    ['caston', 'Montage du corps'], ['chest', 'Mailles au tour de poitrine'], ['waist', 'Mailles à la taille'],
    ['hip', 'Mailles aux hanches'], ['sl_caston', 'Montage des manches'], ['sl_max', 'Mailles de manche (max)'],
    ['neck', 'Mailles d\'encolure'], ['shoulder', 'Mailles par épaule'], ['rows_body', 'Rangs du corps'],
    ['rows_sleeve', 'Rangs de manche'], ['yarn_m', 'Métrage nécessaire (m)']
  ];
  var CORE_ROWS = { measures: ['bust', 'length', 'shoulder', 'sleeve'], counts: ['caston', 'chest'] };

  var GROUPDEF = {
    'Manches': { fields: ['sleeves', 'sleeve_shape', 'cuffs'], m: ['sleeve', 'upper_arm', 'wrist'], c: ['sl_caston', 'sl_max', 'rows_sleeve'] },
    'Encolure': { fields: ['neckline', 'neck_finish'], m: ['neck_w'], c: ['neck'] },
    'Bas et longueur': { fields: ['length', 'hem'], m: ['length', 'back_len', 'hem_h'], c: ['caston', 'hip', 'rows_body'] },
    'Fermeture': { fields: ['closure', 'buttons'], m: [], c: [] },
    'Poches': { fields: ['pockets'], m: [], c: [] },
    'Finitions': { fields: ['hem', 'cuffs', 'neck_finish', 'bind_off', 'blocking'], m: [], c: [] },
    'Autre': { fields: [], m: [], c: [] }
  };
  var GROUP_NAMES = Object.keys(GROUPDEF);

  var SCHEMA = [
    {
      id: 'ident', t: 'Identité du patron',
      why: 'Classe le patron et permet de filtrer les données par type de vêtement et de niveau.',
      f: [
        { k: 'designer', l: 'Créateur·rice', t: 'text' },
        { k: 'language', l: 'Langue du patron', t: 'select', o: ['Français', 'Anglais', 'Autre'], core: 1 },
        { k: 'garment', l: 'Type de vêtement', t: 'select', o: ['Pull', 'Cardigan', 'Gilet sans manches', 'Top / débardeur', 'Robe', 'Jupe', 'Pantalon / short', 'Bonnet', 'Écharpe / snood', 'Châle', 'Chaussettes', 'Mitaines / gants', 'Couverture', 'Sac', 'Autre'], core: 1 },
        { k: 'target', l: 'Public', t: 'select', o: ['Femme', 'Homme', 'Enfant', 'Bébé', 'Unisexe'], core: 1 },
        { k: 'difficulty', l: 'Niveau', t: 'select', o: ['Débutant', 'Facile', 'Intermédiaire', 'Avancé'], core: 1 },
        { k: 'season', l: 'Saison', t: 'select', o: ['Été', 'Mi-saison', 'Hiver', 'Toute saison'] }
      ]
    },
    {
      id: 'shape', t: 'Silhouette et coupe',
      why: 'Ce que l\'IA doit reconnaître sur une photo ou un croquis pour choisir la bonne construction.',
      f: [
        { k: 'silhouette', l: 'Silhouette', t: 'select', o: ['Droite', 'Trapèze', 'Ajustée', 'Boxy', 'Oversize', 'Cropped', 'Longue / tunique'], core: 1 },
        { k: 'ease_cm', l: 'Aisance au buste', t: 'number', u: 'cm', h: 'Positif = ample, négatif = ajusté', core: 1 },
        { k: 'length', l: 'Longueur du vêtement', t: 'select', o: ['Cropped (au-dessus de la taille)', 'Taille', 'Hanches', 'Mi-cuisse', 'Genou ou plus'], core: 1 },
        { k: 'neckline', l: 'Encolure', t: 'select', o: ['Rond', 'V', 'Bateau', 'Carré', 'Col roulé', 'Col montant', 'Col châle', 'Capuche', 'Ouvert (sans col)'], core: 1 },
        { k: 'sleeves', l: 'Manches', t: 'select', o: ['Longues', '3/4', 'Courtes', 'Sans manches', 'Bretelles'], core: 1 },
        { k: 'sleeve_shape', l: 'Forme des manches', t: 'select', o: ['Droite', 'Ajustée', 'Évasée', 'Ballon', 'Chauve-souris', 'Raglan effilé'] },
        { k: 'shoulder', l: 'Type d\'épaule', t: 'select', o: ['Tombante (drop)', 'Montée (set-in)', 'Raglan', 'Empiècement rond (yoke)', 'Saddle'], core: 1 },
        { k: 'construction', l: 'Construction', t: 'select', o: ['De haut en bas, sans couture', 'De bas en haut, sans couture', 'À plat, pièces cousues', 'Une seule pièce', 'De côté en côté'], core: 1 },
        { k: 'shaping_notes', l: 'Notes de forme', t: 'long', h: 'Taille cintrée, dos plus long, fentes latérales…' }
      ]
    },
    {
      id: 'sizes', t: 'Tailles et mesures',
      why: 'La base du patron multi-tailles. Les tableaux relient chaque taille à des mesures finies et à des nombres de mailles.',
      f: [
        { k: 'sizes', l: 'Tailles proposées', t: 'multi', o: SIZES_ALL, core: 1 },
        { k: 'size_system', l: 'Système de tailles du patron', t: 'select', o: ['Tailles vêtement (XS à 3XL)', 'Tour de poitrine (cm)', 'Âge enfant'] },
        { k: 'model_size', l: 'Taille portée sur la photo', t: 'text', core: 1 },
        { k: 'model_info', l: 'Mensurations du modèle', t: 'text', h: 'Taille, tour de poitrine…' },
        { k: 'size_map', l: 'Noms des tailles dans le patron', t: 'text', h: 'Ex. : XS = 34, S = 36, M = 38' },
        { k: '@measures' },
        { k: '@counts' }
      ]
    },
    {
      id: 'gauge', t: 'Échantillon',
      why: 'Permet de recalculer les mailles pour n\'importe quel échantillon (multi-gauge).',
      f: [
        { k: 'gauge_sts', l: 'Mailles pour 10 cm', t: 'number', core: 1 },
        { k: 'gauge_rows', l: 'Rangs pour 10 cm', t: 'number', core: 1 },
        { k: 'gauge_stitch', l: 'Point de l\'échantillon', t: 'select', o: ['Jersey', 'Côtes 1/1', 'Côtes 2/2', 'Point mousse', 'Point de riz', 'Point fantaisie', 'Torsades', 'Jacquard'], core: 1 },
        { k: 'needle_mm', l: 'Aiguilles', t: 'number', u: 'mm', core: 1 },
        { k: 'needle_type', l: 'Type d\'aiguilles', t: 'select', o: ['Circulaire', 'Droites', 'Double pointes', 'Mixte'] },
        { k: 'gauge_blocked', l: 'Mesuré', t: 'select', o: ['Après blocage', 'Avant blocage'], core: 1 },
        { k: 'gauge_range', l: 'Autres échantillons proposés', t: 'text', h: 'Ex. : 18 m. = tailles XS–S' }
      ]
    },
    {
      id: 'yarn', t: 'Fil',
      why: 'Associe un échantillon et un rendu (tombé, volume) à un type de fil.',
      f: [
        { k: 'yarn_name', l: 'Fil utilisé', t: 'text', core: 1 },
        { k: 'yarn_weight', l: 'Grosseur du fil', t: 'select', o: ['Dentelle', 'Fingering / 4 plis', 'Sport', 'DK', 'Worsted', 'Aran', 'Bulky', 'Super bulky'], core: 1 },
        { k: 'yarn_fiber', l: 'Composition', t: 'text', core: 1 },
        { k: 'yarn_meters', l: 'Mètres pour 100 g', t: 'number' },
        { k: 'yarn_colors', l: 'Nombre de couleurs', t: 'number' },
        { k: 'yarn_sub', l: 'Substituts conseillés', t: 'long' }
      ]
    },
    {
      id: 'stitches', t: 'Points et techniques',
      why: 'Liste ce que l\'IA devra savoir écrire : points, répétitions, augmentations, diminutions, montage.',
      f: [
        { k: 'stitches', l: 'Points utilisés', t: 'multi', o: ['Jersey', 'Côtes', 'Point mousse', 'Point de riz', 'Torsades', 'Ajouré', 'Jacquard', 'Intarsia', 'Mailles glissées', 'Bobbles', 'Rayures', 'Boutonnières'], core: 1 },
        { k: 'repeat', l: 'Multiple de mailles', t: 'text', h: 'Ex. : multiple de 4 + 2' },
        { k: 'cast_on', l: 'Montage', t: 'select', o: ['Classique', 'Italien', 'Provisoire', 'Tubulaire', 'Au crochet', 'Autre'] },
        { k: 'increases', l: 'Augmentations', t: 'text', h: 'Ex. : M1L / M1R, jetés' },
        { k: 'decreases', l: 'Diminutions', t: 'text', h: 'Ex. : 2 m. ens., surjet simple' },
        { k: 'short_rows', l: 'Rangs raccourcis', t: 'select', o: ['Non', 'Oui, rangs raccourcis', 'Oui, allemands (DS)', 'Oui, wrap & turn'] },
        { k: 'charts', l: 'Présentation des motifs', t: 'select', o: ['Texte seulement', 'Diagrammes seulement', 'Texte et diagrammes'], core: 1 }
      ]
    },
    {
      id: 'finish', t: 'Finitions',
      why: 'Les finitions changent le rendu final : elles doivent être décrites séparément pour pouvoir être choisies.',
      f: [
        { k: 'hem', l: 'Bas du vêtement', t: 'text', core: 1 },
        { k: 'cuffs', l: 'Poignets', t: 'text' },
        { k: 'neck_finish', l: 'Finition de l\'encolure', t: 'text', core: 1 },
        { k: 'closure', l: 'Fermeture', t: 'text', h: 'Boutons, zip, aucune…' },
        { k: 'buttons', l: 'Nombre de boutons', t: 'number' },
        { k: 'pockets', l: 'Poches', t: 'select', o: ['Aucune', 'Plaquées', 'Invisibles', 'Fentes'] },
        { k: 'bind_off', l: 'Rabat', t: 'select', o: ['Classique', 'Élastique', 'Tubulaire', 'Autre'] },
        { k: 'assembly', l: 'Ordre d\'assemblage', t: 'long' },
        { k: 'blocking', l: 'Blocage', t: 'text' }
      ]
    },
    {
      id: 'writing', t: 'Rédaction du patron',
      why: 'Définit le style d\'écriture que l\'IA devra reproduire pour que le patron reste fluide à lire.',
      f: [
        { k: 'notation', l: 'Notation', t: 'select', o: ['Abréviations françaises', 'Abréviations anglaises', 'Mots complets'] },
        { k: 'structure', l: 'Écriture des tailles', t: 'select', o: ['Une section par taille', 'Toutes les tailles entre parenthèses', 'Tableau par taille'], core: 1 },
        { k: 'parts', l: 'Parties du patron', t: 'text', h: 'Dos, devant, manches, finitions…', core: 1 },
        { k: 'abbrev', l: 'Glossaire du patron', t: 'long' },
        { k: 'errata', l: 'Erreurs connues', t: 'long' }
      ]
    },
    {
      id: 'result', t: 'Résultat tricoté',
      why: 'Compare le patron à la réalité. C\'est ce qui apprend à l\'IA si un patron donne bien l\'objet de la photo.',
      f: [
        { k: 'r_size', l: 'Taille tricotée', t: 'text' },
        { k: 'r_sts', l: 'Mailles obtenues pour 10 cm', t: 'number' },
        { k: 'r_rows', l: 'Rangs obtenus pour 10 cm', t: 'number' },
        { k: 'r_bust', l: 'Tour de poitrine mesuré', t: 'number', u: 'cm' },
        { k: 'r_length', l: 'Longueur mesurée', t: 'number', u: 'cm' },
        { k: 'r_fit', l: 'Écart au patron', t: 'select', o: ['Conforme', 'Plus petit', 'Plus grand', 'Plus court', 'Plus long'] },
        { k: 'r_rating', l: 'Conformité à la photo (1 à 5)', t: 'select', o: ['1', '2', '3', '4', '5'], core: 1 },
        { k: 'r_hours', l: 'Heures de tricot', t: 'number' },
        { k: 'r_yarn', l: 'Fil réellement utilisé', t: 'text' },
        { k: 'r_mods', l: 'Modifications faites', t: 'long' },
        { k: 'r_issues', l: 'Problèmes rencontrés', t: 'long' }
      ]
    }
  ];

  var ALLF = [];
  SCHEMA.forEach(function(s) {
    s.f.forEach(function(f) {
      if (f.k[0] !== '@') ALLF.push(f);
    });
  });
  var PHOTO_KEYS = ['garment', 'target', 'silhouette', 'length', 'neckline', 'sleeves', 'sleeve_shape', 'shoulder', 'construction', 'stitches', 'hem', 'cuffs', 'neck_finish', 'closure', 'pockets', 'yarn_weight', 'shaping_notes'];

  /* ============ Persistance localStorage ============ */
  function load(k, d) {
    try {
      var v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  }
  function keep(k, v) {
    if(k !== 'carnet.patterns' && k !== 'carnet.ts') IDB.put('meta_kv_'+k,JSON.stringify(v)).catch(storageFailure);
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }

  var savedOpts = load('carnet.opts', {});
  var defaultAiConfig = {
    keys: {
      gemini: savedOpts.apiKey || '',
      groq: '',
      openrouter: '',
      openai: '',
      omniroute: ''
    },
    urls: { omniroute: '' },
    omniVision: true,
    models: {
      gemini: GM.flash,
      groq: 'llama-3.3-70b-versatile',
      openrouter: 'google/gemini-2.0-flash-exp:free',
      openai: 'gpt-4o-mini',
      omniroute: 'auto'
    },
    prefText: 'gemini',
    prefVision: 'gemini',
    autoFailover: true
  };

  var DREAM_PALETTES = [
    ['Ciel', { main: '#315b91', desk: '#8fb5d8', paper: '#f7f0e7', pop: '#d99eae' }],
    ['Cyberpop 98', { main: '#24102f', desk: '#d889f4', paper: '#fff0fb', pop: '#00ddc2' }],
    ['Retro Dream', { main: '#55486f', desk: '#b9a8ff', paper: '#fff4e8', pop: '#f4a7d0' }],
    ['Pixel Dream', { main: '#6842a6', desk: '#bba4ff', paper: '#fbf1ff', pop: '#f08bdc' }],
    ['Bliss 95', { main: '#1556b8', desk: '#80bdf4', paper: '#f8f3e5', pop: '#65d8f2' }],
    ['Nuit', { main: '#2a3a6e', desk: '#1d2540', paper: '#e9e6f2', pop: '#e58fb0' }]
  ];
  var defaultUi = {
    dream: Object.assign({}, DREAM_PALETTES[0][1]),
    theme: load('carnet.theme', 'dreamos'),
    accent: '#315B91',
    bgColor: '',
    surfaceColor: '',
    font: 'jakarta',
    wallpaperId: '',
    overlayOpacity: 0.72
  };

  var pjAud = null;   /* note vocale en cours : { st: 'req'|'rec'|'ready', blob, ms, url } (jamais persistée tant qu'elle n'est pas ajoutée au journal) */
  var S = {
    ui: Object.assign({}, defaultUi, load('carnet.ui', {})),
    pwHash: (function() { var h = load('carnet.pwHash', ''); return (typeof h === 'string' && /^(pbkdf2\$\d+\$[A-Za-z0-9+\/=]+\$[A-Za-z0-9+\/=]+|[0-9a-f]{64}|fallback_-?\d+)$/.test(h)) ? h : ''; })(),
    unlocked: false,
    group: (function(g) { return (g === 'garment' || g === 'author' || g === 'folder' || g === 'all') ? g : 'garment'; })(load('carnet.group', 'garment')),
    favAuthors: load('carnet.favAuthors', []),
    docQ: '',
    docCat: '',
    toolQ: '',
    themeId: (function(v) { return v === 'baroque' || v === 'aero' || v === 'ethereal' || v === 'circus' || v === 'pearl' || v === 'backrooms' || v === 'gothic' ? v : 'bliss'; })(load('carnet.themeId', 'bliss')),
    a11y: (function(o) { o = o && typeof o === 'object' ? o : {}; return { size: (o.size === 's' || o.size === 'l') ? o.size : 'm', motion: o.motion === true, contrast: o.contrast === true, shadows: o.shadows !== false }; })(load('carnet.a11y', {})),
    fOpen: '',
    toolRecent: (function(r) { return Array.isArray(r) ? r.filter(function(x) { return typeof x === 'string'; }).slice(0, 3) : []; })(load('carnet.toolRecent', [])),
    toolSheet: null,
    toolFav: null,
    docSearch: false,
    ig: { url: '', title: '', busy: false, err: '', blob: null, objUrl: '', src: '', picker: null, direct: '', saved: false },
    igCfg: Object.assign({ endpoint: '', key: '' }, load('carnet.igApi', {})),
    collapsedGroups: load('carnet.collapsed', {}),
    libHub: true, libColl: false, collOpen: '', collPick: '', fStatus: 'all', fFav: false, fNoFolder: false, fProj: false, fGar: '',
    fStage: 'all',
    newAuth: null,
    stor: null,
    bkHide: false,
    fDiff: 'all',
    folders: load('carnet.folders', []),
    renameId: null,
    delF: null,
    tab: 'home',
    toolSub: '',
    grids: load('carnet.grids', []),
    gridName: '',
    curGrid: null,
    gridDel: null,
    projects: load('carnet.projects', []),
    pjStage: load('carnet.pjStage', 'wip'),
    pjView: load('carnet.pjView', 'list'),
    curProj: null,
    pjDraft: '',
    pjDel: false,
    pjDelEntry: null,
    rg: { sts: 20, rows: 28, width: 48, height: 38, garment: '', photoUrl: '', res: null },
    chart: Object.assign({ mode: 'color', w: 15, h: 15, tool: 0, palette: ['#ffffff', '#b45309', '#1c1917', '#d97706'], cells: { color: [], lace: [], cables: [] } }, load('carnet.chart', {})),
    cur: null,
    sub: 'fiche',
    editMode: false,
    activeSize: '',
    tv: 'clean',
    q: '',
    patterns: load('carnet.patterns', []),
    /* Nouveaux modules : Documentation (Blog), Idées (Pinterest + Bloc-note), Outils (Rangs Raccourcis + Convertisseur d'échantillon) */
    docs: load('carnet.docs', []),
    docEditorOpen: false,
    docDraft: { title: '', category: 'Technique', content: '', media: [] },
    ideas: load('carnet.ideas', []),
    wish: (function(w) { w = w && typeof w === 'object' ? w : {}; if (!Array.isArray(w.yarns)) w.yarns = []; if (!Array.isArray(w.patterns)) w.patterns = []; if (!w.seeded) { w.seeded = 1; w.yarns = wishSeed().concat(w.yarns); } return w; })(load('carnet.wish', null)),
    boards: load('carnet.boards', []),
    ideaBoard: 'all',
    ideaTag: 'all',
    pinOpen: null,
    pinSel: null,
    bulkBoard: '',
    bulkTag: '',
    fq: '',
    inspoTarget: null,
    scratchpad: load('carnet.scratchpad', ''),
    ideaDraft: { title: '', note: '', tag: 'Inspiration', mediaId: '', mediaType: '' },
    sr: {
      totalSts: 60,
      centreSts: 20,
      turns: 4,
      method: 'gSR',
      dir: 'topdown'
    },
    r3: Object.assign({ sts: '', rows: '', per: '10', cm: '', nSts: '', nRows: '', tab: 'cm', pSts: '', pRows: '', aSts: '', aRows: '', even: false }, load('carnet.r3', {})),
    gaugeCalc: {
      patSts: 20,
      patRows: 28,
      mySts: 18,
      myRows: 26,
      mode: 'sts',
      val: 100
    },
    open: ({}),
    log: [],
    busy: '',
    opts: Object.assign({ expand: false, headers: true, min: 20, max: 30, auto: true, autoFile: '' }, savedOpts),
    ai: Object.assign({}, defaultAiConfig, load('carnet.ai', {})),
    aiTestStatus: {},
    exp: { valid: false, photos: true },
    sim: { sts: '', rows: '' },
    delAsk: false
  };
  S.ai.keys = Object.assign({}, defaultAiConfig.keys, S.ai.keys || {});
  S.ai.models = Object.assign({}, defaultAiConfig.models, S.ai.models || {});
  S.ai.urls = Object.assign({}, defaultAiConfig.urls, S.ai.urls || {});
  if (S.ai.models.gemini) S.ai.models.gemini = GM.fix(S.ai.models.gemini);

  if (!S.pwHash) S.unlocked = true;

  /* Réglages (Jalon 4.9a) : module engagé → il écrit lui-même les réglages et le fond d'écran wp_* ; sinon code d'origine. */
  function setHost() { var h = window.DreamOSSettingsHost; return h && h.enabled ? h : null; }
  function setKeep(key, value) { var h = setHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function setWpNewId() { var h = setHost(); if (h && h.media) return h.media.newId(uid); return 'wp_' + uid(); }
  function setWpPut(id, blob) { var h = setHost(); if (h && h.media) return h.media.put(id, blob, saveBlob); return saveBlob(id, blob); }
  function setWpDiscard(id) { var h = setHost(); if (h && h.media) h.media.discard(id, function(x) { IDB.del(x); }); else IDB.del(id); }
  function pwFailPhys(k, o) { try { if (o) localStorage.setItem(k, JSON.stringify(o)); else localStorage.removeItem(k); } catch (e) {} }
  function pwFailSet(o) { var h = setHost(); if (h && h.store) h.store.persist(PW_FAIL_KEY, o, pwFailPhys); else pwFailPhys(PW_FAIL_KEY, o); }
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
  function saveAiCfg() { setKeep('carnet.ai', S.ai); }
  var uiT = null;
  function saveUiCfg() { setKeep('carnet.ui', S.ui); applyAppearance(); }
  function saveUiSoon() { applyAppearance(); clearTimeout(uiT); uiT = setTimeout(function() { setKeep('carnet.ui', S.ui); }, 300); }
  /* dreamOS 4.1 : quand le module Documentation est engagé, il est la seule autorité d'écriture des articles (carnet.docs).
     Il adopte CE tableau (même référence) : les lectures de S.docs restent valides et le retour arrière retrouve les mêmes données.
     Toute écriture sur S.docs passe par les quatre fonctions ci-dessous (garde-fou : tests/jalon4_1). */
  function docsStore() {
    var h = window.DreamOSDocumentationHost; if (!h || !h.enabled || !h.store) return null;
    var st = h.store; if (st.list() !== S.docs) st.adopt(S.docs, function(arr) { keep('carnet.docs', arr); });
    return st;
  }
  function saveDocs() { var st = docsStore(); if (st) { st.save(); return; } keep('carnet.docs', S.docs); }
  function docsAdd(post) { var st = docsStore(); if (st) { st.add(post); return; } S.docs.unshift(post); saveDocs(); }
  function docsRemoveAt(i) { var st = docsStore(); if (st) return st.removeAt(i); var r = S.docs.splice(i, 1)[0]; saveDocs(); return r; }
  function docsInsertAt(i, post) { var st = docsStore(); if (st) { st.insertAt(i, post); return; } S.docs.splice(Math.min(i, S.docs.length), 0, post); saveDocs(); }
  function docsReplace(next, save) { var st = docsStore(); if (st) { st.replaceAll(next, save); return; } S.docs = next; if (save) saveDocs(); }
  /* dreamOS 4.2 : mêmes règles pour les médias d'articles (docm_*) : création d'identifiant, écriture et suppression passent par le
     module Documentation quand il est engagé ; l'écriture physique reste saveBlob / IDB.del d'app.js (passées en paramètre). */
  function docmNewId() { var h = window.DreamOSDocumentationHost; return h && h.enabled && h.media ? h.media.newId(uid) : 'docm_' + uid(); }
  function docmSave(id, blob) { var h = window.DreamOSDocumentationHost; return h && h.enabled && h.media ? h.media.put(id, blob, saveBlob) : saveBlob(id, blob); }
  function docmDiscard(media) { var h = window.DreamOSDocumentationHost, del = function(id) { IDB.del(id); }; if (h && h.enabled && h.media) { h.media.discard(media, del); return; } if (media) media.forEach(function(m) { IDB.del(m.id); }); }
  /* dreamOS 4.3 : Library devient l'autorité d'écriture des idées (carnet.ideas), des tableaux (carnet.boards) et des médias ideam_*
     quand il est engagé. Même principe que Documentation : le magasin adopte les tableaux d'app.js (même référence), l'écriture physique
     reste keep / saveBlob / IDB.del d'app.js. Toute écriture passe par les fonctions ci-dessous (garde-fou : tests/jalon4_3). */
  function libStore(kind) {
    var h = window.DreamOSLibraryHost; if (!h || !h.enabled || !h.store) return null;
    var c = h.store[kind]; if (c.list() !== S[kind]) c.adopt(S[kind], function(arr) { keep('carnet.' + kind, arr); });
    return c;
  }
  function libMedia() { var h = window.DreamOSLibraryHost; return h && h.enabled && h.media ? h.media : null; }
  function saveIdeas() { var c = libStore('ideas'); if (c) { c.save(); return; } keep('carnet.ideas', S.ideas); }
  function saveBoards() { var c = libStore('boards'); if (c) { c.save(); return; } keep('carnet.boards', S.boards); }
  function ideasAdd(item) { var c = libStore('ideas'); if (c) { c.addFirst(item); return; } S.ideas.unshift(item); saveIdeas(); }
  function ideasAddMany(made) { var c = libStore('ideas'); if (c) { c.addMany(made); return; } S.ideas = made.concat(S.ideas); saveIdeas(); }
  function ideasRemoveAt(i) { var c = libStore('ideas'); if (c) return c.removeAt(i); var r = S.ideas.splice(i, 1)[0]; saveIdeas(); return r; }
  function ideasInsertAt(i, item) { var c = libStore('ideas'); if (c) { c.insertAt(i, item); return; } S.ideas.splice(Math.min(i, S.ideas.length), 0, item); saveIdeas(); }
  function ideasRemoveByIds(ids) { var c = libStore('ideas'); if (c) { c.removeByIds(ids); return; } S.ideas = S.ideas.filter(function(x) { return ids.indexOf(x.id) < 0; }); saveIdeas(); }
  function ideasPatch(items, p) { var c = libStore('ideas'); if (c) { c.patch(items, p); return; } items.forEach(function(it) { var q = typeof p === 'function' ? p(it) : p; if (q) Object.assign(it, q); }); saveIdeas(); }
  function ideasReplace(next, save) { var c = libStore('ideas'); if (c) { c.replaceAll(next, save); return; } S.ideas = next; if (save) saveIdeas(); }
  function boardsAppend(b) { var c = libStore('boards'); if (c) { c.append(b); return; } S.boards.push(b); saveBoards(); }
  function boardsRename(b, name) { var c = libStore('boards'); if (c) { c.rename(b, name); return; } b.name = name; saveBoards(); }
  function boardsRemove(id) { var c = libStore('boards'); if (c) { c.removeById(id); return; } S.boards = S.boards.filter(function(x) { return x.id !== id; }); saveBoards(); }
  function boardsReplace(next, save) { var c = libStore('boards'); if (c) { c.replaceAll(next, save); return; } S.boards = next; if (save) saveBoards(); }
  function ideamNewId() { var m = libMedia(); return m ? m.newId(uid) : 'ideam_' + uid(); }
  function ideamSave(id, blob) { var m = libMedia(); return m ? m.put(id, blob, saveBlob) : saveBlob(id, blob); }
  function ideamDiscard(id) { var m = libMedia(); if (m) { m.discard(id, function(x) { IDB.del(x); }); return; } IDB.del(id); }
  /* dreamOS 4.5 : Downloads devient l'autorité d'écriture de la configuration du service Cobalt (carnet.igApi : adresse et clé) quand il est
     engagé ; l'objet reste en mémoire (S.igCfg), l'écriture physique reste keep. La clé n'est jamais journalisée. Garde-fou : tests/jalon4_5. */
  function igCfgSet(field, value) { var h = window.DreamOSDownloadsHost; if (h && h.enabled && h.store) { h.store.setConfig(S.igCfg, field, value, keep); return; } S.igCfg[field] = value; keep('carnet.igApi', S.igCfg); }
  /* dreamOS 4.4 : Tools devient l'autorité d'écriture des grilles (carnet.grids), du graphique (carnet.chart), du calculateur 3 (carnet.r3),
     du pas de rangs (carnet.rowStep) et du bloc-notes (carnet.scratchpad) quand il est engagé. Les grilles (tableau) suivent le principe de
     l'adoption du même tableau ; les valeurs d'état de l'écran (chart, r3, scratchpad) restent éditées en mémoire par app.js, mais leur ENREGISTREMENT
     passe par toolsSave(). L'écriture physique reste celle d'app.js (keep + miroir IndexedDB des grilles). Garde-fou : tests/jalon4_4. */
  function toolsStore() {
    var h = toolsHost(); if (!h || !h.store) return null;
    var g = h.store.grids; if (g.list() !== S.grids) g.adopt(S.grids, function(arr) { keep('carnet.grids', arr); IDB.put('meta_grids', JSON.stringify(arr)).catch(function() {}); });
    return h.store;
  }
  function toolsSave(key, value) { var h = toolsHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function saveGrids() { var t = toolsStore(); if (t) { t.grids.save(); return; } keep('carnet.grids', S.grids); IDB.put('meta_grids', JSON.stringify(S.grids)).catch(function() {}); }
  function gridsAdd(g) { var t = toolsStore(); if (t) { t.grids.addFirst(g); return; } S.grids.unshift(g); saveGrids(); }
  function gridsPatch(g, data) { var t = toolsStore(); if (t) { t.grids.patch(g, data); return; } Object.assign(g, data); saveGrids(); }
  function gridsRemoveAt(i) { var t = toolsStore(); if (t) return t.grids.removeAt(i); var r = S.grids.splice(i, 1)[0]; saveGrids(); return r; }
  function gridsInsertAt(i, g) { var t = toolsStore(); if (t) { t.grids.insertAt(i, g); return; } S.grids.splice(Math.min(i, S.grids.length), 0, g); saveGrids(); }
  function gridsReplace(next, save) { var t = toolsStore(); if (t) { t.grids.replaceAll(next, save); return; } S.grids = next; if (save) saveGrids(); }
  /* OmniRoute : configuré dès qu'une adresse est saisie (la clé est facultative) */
  function provReady(id) {
    if (id === 'omniroute') return !!((S.ai.urls && S.ai.urls.omniroute) || '').trim();
    if (id === 'gemini') return gemKeys().length > 0;
    return !!(S.ai.keys[id] || '').trim();
  }
  function gemKeys() {
    var out = [], seen = {};
    [(S.ai.keys.gemini || '')].concat(String(S.ai.geminiExtra || '').split(/[\s,;]+/)).forEach(function(k) { k = String(k).trim(); if (k && !seen[k]) { seen[k] = 1; out.push(k); } });
    return out;
  }
  var GEM_DEAD = {}, GEM_NEXT = 0;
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

  var thumbTried = {}, thumbQ = false;
  var V = { id: null, pdf: null, zoom: 1, pages: [], running: false, again: false };
  var pdfs = new Map(), procCache = new Map(), saveTimers = {};

  /* ============ Application dynamique du Thème, Couleurs, Police & Fond d'écran ============ */
  function hexToRgba(hex, alpha) {
    var c = String(hex || '').replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    if (c.length !== 6) return 'rgba(255,255,255,' + alpha + ')';
    var r = parseInt(c.slice(0, 2), 16);
    var g = parseInt(c.slice(2, 4), 16);
    var b = parseInt(c.slice(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function lumOf(hex) {
    var c = String(hex || '').replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    if (c.length !== 6) return 1;
    var v = [0, 2, 4].map(function(i) { var x = parseInt(c.substr(i, 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function mixHex(a, b, t) {
    function p(h) { var c = String(h).replace('#', ''); if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; return [0, 2, 4].map(function(i) { return parseInt(c.substr(i, 2), 16) || 0; }); }
    var x = p(a), y = p(b);
    return '#' + x.map(function(v, i) { return ('0' + Math.round(v * (1 - t) + y[i] * t).toString(16)).slice(-2); }).join('');
  }
  function applyFont(root, u) {
    if (u.theme === 'dreamos') { root.style.removeProperty('--font-body'); root.style.removeProperty('--font-head'); return; }
    var fObj = FONTS[u.font] || FONTS.jakarta;
    root.style.setProperty('--font-body', fObj.body);
    root.style.setProperty('--font-head', fObj.head);
  }
  function applyA11y() {
    if (!document.body) return;
    var c = document.body.classList, u = S.a11y;
    c.toggle('a11y-s', u.size === 's'); c.toggle('a11y-l', u.size === 'l');
    c.toggle('a11y-calm', u.motion); c.toggle('a11y-contrast', u.contrast); c.toggle('a11y-flat', !u.shadows);
  }
  function applyAppearance() {
    var root = document.documentElement;
    var u = S.ui;
    /* Aperçu Bliss : les tokens du thème règnent ; les anciens réglages restent enregistrés mais ne s'appliquent pas. */
    applyA11y();
    { root.setAttribute('data-theme', S.themeId || 'bliss'); ['--dm', '--dm-ink', '--dd', '--dp', '--dpop', '--ink', '--muted', '--ink-in', '--accent', '--accent-soft', '--bg', '--surface', '--surface-alpha', '--bg-overlay', '--font-body', '--font-head'].forEach(function(p) { root.style.removeProperty(p); }); return; }
    /* dreamOS 3.4 : délégation facultative au Theme Manager. S'il applique l'apparence (retour true), le code historique
       ci-dessous ne s'exécute pas : une seule autorité d'écriture. Absent, désactivé ou en erreur : comportement d'origine. */
    var themeHost = window.DreamOSThemeHost;
    if (themeHost && typeof themeHost.delegate === 'function' && themeHost.delegate(u, { wallpaper: applyWallpaper })) return;
    var isDark = u.theme === 'dark' || (u.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

    var dreamOn = u.theme === 'dreamos';
    if (dreamOn) root.setAttribute('data-theme', 'dreamos');
    else if (isDark) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');

    /* dreamOS : palette personnalisable (mise à jour instantanée via variables CSS) */
    var DV = ['--dm', '--dm-ink', '--dd', '--dp', '--dpop', '--ink', '--muted', '--ink-in'];
    if (dreamOn) {
      var dz = Object.assign({}, DREAM_PALETTES[0][1], u.dream || {});
      /* Reconnaître les anciennes palettes enregistrées et les convertir vers leur nouvelle identité. */
      var oldDreamPresets = [
        [{ main: '#527b70', desk: '#c0d6c9', paper: '#f5f2e8', pop: '#d9a7b2' }, DREAM_PALETTES[2][1]],
        [{ main: '#9f5578', desk: '#e8b9ca', paper: '#fbf2ed', pop: '#8da9c3' }, DREAM_PALETTES[1][1]],
        [{ main: '#665d86', desk: '#c9c3dc', paper: '#f7f3f5', pop: '#d7aebc' }, DREAM_PALETTES[3][1]],
        [{ main: '#a96d57', desk: '#e8c6ae', paper: '#fbf3e9', pop: '#879eae' }, DREAM_PALETTES[4][1]]
      ];
      oldDreamPresets.forEach(function(pair) {
        var wasOld = Object.keys(pair[0]).every(function(k) { return dz[k] === pair[0][k]; });
        if (wasOld) dz = Object.assign({}, pair[1]);
      });
      stDreamPalette(dz);
      var dreamPaletteId = 'custom';
      DREAM_PALETTES.forEach(function(pl, i) {
        if (Object.keys(pl[1]).every(function(k) { return dz[k] === pl[1][k]; })) dreamPaletteId = ['ciel','cyberpop98','retrodream','pixeldream','bliss95','nuit'][i];
      });
      root.setAttribute('data-dream-palette', dreamPaletteId);
      root.style.setProperty('--dm', dz.main);
      root.style.setProperty('--dd', dz.desk);
      root.style.setProperty('--dp', dz.paper);
      root.style.setProperty('--dpop', dz.pop);
      root.style.setProperty('--dm-ink', lumOf(dz.main) > 0.55 ? '#1b1b22' : '#ffffff');
      var darkPaper = lumOf(dz.paper) < 0.4;
      root.style.setProperty('--ink', darkPaper ? '#f3eee8' : '#24242a');
      root.style.setProperty('--muted', darkPaper ? '#c9c2bb' : '#68636a');
      root.style.setProperty('--ink-in', lumOf(mixHex(dz.paper, '#ffffff', 0.35)) < 0.4 ? '#f3eee8' : '#24242a');
      ['--accent', '--accent-soft', '--bg', '--surface', '--surface-alpha', '--bg-overlay'].forEach(function(p) { root.style.removeProperty(p); });
    } else {
      DV.forEach(function(p) { root.style.removeProperty(p); });
    }

    if (!dreamOn) applyFont(root, u);

    if (dreamOn) { applyFont(root, u); return; }
    /* Couleur principale (Accent) */
    var acc = u.accent || (isDark ? '#8FA3FF' : '#2A47C9');
    root.style.setProperty('--accent', acc);
    root.style.setProperty('--accent-soft', hexToRgba(acc, isDark ? 0.22 : 0.12));

    /* Couleur de fond & cartes personnalisées */
    if (u.bgColor) {
      root.style.setProperty('--bg', u.bgColor);
    } else {
      root.style.removeProperty('--bg');
    }

    if (u.surfaceColor) {
      root.style.setProperty('--surface', u.surfaceColor);
      root.style.setProperty('--surface-alpha', hexToRgba(u.surfaceColor, 0.92));
    } else {
      root.style.removeProperty('--surface');
      root.style.removeProperty('--surface-alpha');
    }

    /* Fond d'écran personnalisé */
    var baseBg = u.bgColor || (isDark ? '#11151D' : '#F3F4F7');
    var op = typeof u.overlayOpacity === 'number' ? u.overlayOpacity : 0.72;
    root.style.setProperty('--bg-overlay', hexToRgba(baseBg, op));

    applyWallpaper(u);
  }
  /* Fond d'écran personnalisé (bloc historique déplacé tel quel, appelé aussi par le Theme Manager). */
  function applyWallpaper(u) {
    var root = document.documentElement;
    if (u.wallpaperId) {
      var wpUrl = getBlobUrl(u.wallpaperId);
      if (wpUrl) {
        root.style.setProperty('--bg-image', 'url("' + wpUrl + '")');
        document.body.classList.remove('no-wallpaper');
      } else {
        loadBlob(u.wallpaperId).then(function(b) {
          if (b) {
            var loadedUrl = getBlobUrl(u.wallpaperId);
            root.style.setProperty('--bg-image', 'url("' + loadedUrl + '")');
            document.body.classList.remove('no-wallpaper');
          }
        });
      }
    } else {
      root.style.setProperty('--bg-image', 'none');
      document.body.classList.add('no-wallpaper');
    }
  }
  applyAppearance();

  /* ============ Verrou de l'application (PBKDF2 + sel) ============
     C'est un verrou d'affichage : il masque l'application, il ne chiffre pas les données. */
  var PW_ITER = 600000, PW_MIN = 4, PW_FAIL_KEY = 'carnet.pwFail';
  function pwSupported() { return !!(window.crypto && crypto.subtle && crypto.getRandomValues); }
  function b64e(buf) { var a = new Uint8Array(buf), s = ''; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function b64d(str) { var b = atob(str), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function sameBytes(x, y) { if (x.length !== y.length) return false; var r = 0; for (var i = 0; i < x.length; i++) r |= x[i] ^ y[i]; return r === 0; }
  async function pbkdf2(pw, salt, iter) {
    var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: iter }, key, 256));
  }
  async function hashPw(pw) {
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var d = await pbkdf2(pw, salt, PW_ITER);
    return 'pbkdf2$' + PW_ITER + '$' + b64e(salt) + '$' + b64e(d);
  }
  /* Anciens formats (SHA-256 simple, hash de secours) : lus une dernière fois pour migrer */
  async function legacySha256(str) {
    var hashBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(hashBuf)).map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function legacyFallback(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) { h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
    return 'fallback_' + h;
  }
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

  var unlockBusy = false;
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

  $('#unlockBtn').addEventListener('click', tryUnlock);
  $('#unlockInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') tryUnlock();
  });

  function $(s, el) { return (el || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function cur() { return S.patterns.find(function(p) { return p.id === S.cur; }); }

  var tt;
  function toastAct(m, label, act, id) {
    var t = $('#toast');
    t.innerHTML = esc(m) + ' <button type="button" data-act="' + act + '" data-id="' + esc(id || '') + '">' + esc(label) + '</button>';
    t.style.display = 'block';
    clearTimeout(tt);
    tt = setTimeout(function() { t.style.display = 'none'; }, 7000);
  }
  function toast(m) {
    var t = $('#toast');
    t.textContent = m;
    t.style.display = 'block';
    clearTimeout(tt);
    tt = setTimeout(function() { t.style.display = 'none'; }, 3800);
  }

  var ICON = {
    t_ig: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    t_calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 11h2M14 11h2M8 15h2M14 15h2M8 18h2M14 18h2"/>',
    t_sr: '<path d="M3 6h7"/><path d="M3 12h13"/><path d="M3 18h7"/><path d="M13 7l5 5-5 5"/>',
    t_r3: '<path d="M4 7h9M4 12h6M4 17h9"/><path d="M16 6l4 4-4 4"/><path d="M20 18h-5"/>',
    t_gauge: '<rect x="3" y="8" width="18" height="8" rx="1"/><path d="M7 8v4M11 8v3M15 8v4M19 8v3"/>',
    t_rag: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    t_chart: '<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    pj: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2h6v4H9z"/><path d="M9 14l2 2 4-4"/>',
    lib: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
    add: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="10" y2="14"/><line x1="14" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    idea: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    ai: '<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/>',
    exp: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    fav: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>'
  };
  /* dreamOS: bibliothèque d'icônes pixel-art intégrée (aucun fichier externe requis). */
  var DREAM_ICONS = {"photo":"assets/icons/photo.png","cloud":"assets/icons/cloud.png","chart":"assets/icons/chart.png","settings":"assets/icons/settings.png","camera":"assets/icons/camera.png","yarn":"assets/icons/yarn.png","search":"assets/icons/search.png","palette":"assets/icons/palette.png","folder":"assets/icons/folder.png","pdf":"assets/icons/pdf.png","recycle":"assets/icons/recycle.png","calculator":"assets/icons/calculator.png","sweater":"assets/icons/sweater.png","computer":"assets/icons/computer.png","bookmark":"assets/icons/bookmark.png","notebook":"assets/icons/notebook.png"};
  /* Icônes pixel-art DreamOS dédiées aux catégories de patrons et aux dossiers. */
  Object.assign(DREAM_ICONS, {
    'cat_pull': 'assets/icons/cat_pull.png',
    'cat_cardigan': 'assets/icons/cat_cardigan.png',
    'cat_vest': 'assets/icons/cat_vest.png',
    'cat_top': 'assets/icons/cat_top.png',
    'cat_dress': 'assets/icons/cat_dress.png',
    'cat_skirt': 'assets/icons/cat_skirt.png',
    'cat_beanie': 'assets/icons/cat_beanie.png',
    'cat_scarf': 'assets/icons/cat_scarf.png',
    'cat_shawl': 'assets/icons/cat_shawl.png',
    'cat_socks': 'assets/icons/cat_socks.png',
    'cat_mittens': 'assets/icons/cat_mittens.png',
    'cat_blanket': 'assets/icons/cat_blanket.png',
    'cat_bag': 'assets/icons/cat_bag.png',
    'cat_pants': 'assets/icons/cat_pants.png',
    'cat_other': 'assets/icons/cat_other.png',
    'folder_pixel': 'assets/icons/folder_pixel.png'
  });
  var dreamDecoded = false;
  function dreamDecode() {
    if (dreamDecoded) return;
    dreamDecoded = true;
    Object.keys(DREAM_ICONS).forEach(function(k) {
      try {
        var m = /^data:([^;]+);base64,(.*)$/.exec(DREAM_ICONS[k]); if (!m) return;
        var bin = atob(m[2]), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        DREAM_ICONS[k] = URL.createObjectURL(new Blob([arr], { type: m[1] }));
      } catch (e) {}
    });
  }
  DREAM_ICONS.star_pixel = "data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2013%2013%22%20shape-rendering=%22crispEdges%22%3E%3Crect%20x=%226%22%20y=%220%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%225%22%20y=%221%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%226%22%20y=%221%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%221%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%225%22%20y=%222%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%226%22%20y=%222%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%222%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%224%22%20y=%223%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%225%22%20y=%223%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%226%22%20y=%223%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%223%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%228%22%20y=%223%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%220%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%221%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%222%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%223%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%224%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%225%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%226%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%228%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%229%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%2210%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%2211%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%2212%22%20y=%224%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%221%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%222%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%223%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23fff6c4%22/%3E%3Crect%20x=%224%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23fff6c4%22/%3E%3Crect%20x=%225%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%226%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%228%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%229%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%2210%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%2211%22%20y=%225%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%222%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%223%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%224%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%23fff6c4%22/%3E%3Crect%20x=%225%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%226%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%228%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%229%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%2210%22%20y=%226%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%223%22%20y=%227%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%224%22%20y=%227%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%225%22%20y=%227%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%226%22%20y=%227%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%227%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%228%22%20y=%227%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%229%22%20y=%227%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%223%22%20y=%228%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%224%22%20y=%228%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%225%22%20y=%228%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%226%22%20y=%228%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%227%22%20y=%228%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%228%22%20y=%228%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%229%22%20y=%228%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%222%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%223%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%224%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%225%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%226%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%227%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%228%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%229%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%2210%22%20y=%229%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%222%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%223%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%224%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%225%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%227%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%228%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%229%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%2210%22%20y=%2210%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%221%22%20y=%2211%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%222%22%20y=%2211%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%223%22%20y=%2211%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%229%22%20y=%2211%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%2210%22%20y=%2211%22%20width=%221%22%20height=%221%22%20fill=%22%23ffd35c%22/%3E%3Crect%20x=%2211%22%20y=%2211%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%221%22%20y=%2212%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%222%22%20y=%2212%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%2210%22%20y=%2212%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3Crect%20x=%2211%22%20y=%2212%22%20width=%221%22%20height=%221%22%20fill=%22%2355486f%22/%3E%3C/svg%3E";
  var DREAM_ICON_ALIAS = {
    t_ig: 'camera', t_calc: 'calculator', t_r3: 'calculator', fav: 'star_pixel',
    lib: 'notebook', pj: 'sweater', calc: 'calculator', doc: 'pdf',
    idea: 'bookmark', settings: 'settings', add: 'folder', find: 'search',
    t_rag: 'yarn', t_chart: 'chart', ai: 'computer', exp: 'cloud',
    photo: 'photo', camera: 'camera', palette: 'palette', recycle: 'recycle',
    cat_pull: 'cat_pull', cat_cardigan: 'cat_cardigan', cat_vest: 'cat_vest', cat_top: 'cat_top',
    cat_dress: 'cat_dress', cat_skirt: 'cat_skirt', cat_beanie: 'cat_beanie', cat_scarf: 'cat_scarf',
    cat_shawl: 'cat_shawl', cat_socks: 'cat_socks', cat_mittens: 'cat_mittens', cat_blanket: 'cat_blanket',
    cat_bag: 'cat_bag', cat_pants: 'cat_pants', cat_other: 'cat_other', folder_pixel: 'folder_pixel'
  };
  function ico(n) {
    if (document.documentElement.getAttribute('data-theme') === 'dreamos' && DREAM_ICON_ALIAS[n]) {
      dreamDecode();
      var asset = DREAM_ICONS[DREAM_ICON_ALIAS[n]];
      if (asset) return '<img class="i dream-pixel-icon" src="' + asset + '" alt="" aria-hidden="true">';
    }
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>';
  }

  /* ============ Persistance ============ */
  function lite(p) {
    var q = JSON.parse(JSON.stringify(p));
    delete q._v;
    return q;
  }
  var patJson = {}, allDirty = true, mirrorT = null, mirrorStr = null;
  
  function saveSoon(p) {
    delete patJson[p.id];
    clearTimeout(saveTimers[p.id]);
    saveTimers[p.id] = setTimeout(function() { persist(true); }, 500);
  }
  var persistTimer = null;
  function persistPhys(light) {
    if (!light) patJson = {};
    clearTimeout(persistTimer);
    persistTimer = setTimeout(persistNowPhys, 250);
  }
  function mirrorFlush() {
    if (mirrorT) { clearTimeout(mirrorT); mirrorT = null; }
    if (mirrorStr) { var m = mirrorStr; mirrorStr = null; IDB.put('meta_patterns', m).catch(function() {}); }
  }
  function persistFlush() {
    if (persistTimer) { clearTimeout(persistTimer); persistTimer = null; persistNowPhys(); }
    mirrorFlush();
  }
  window.addEventListener('pagehide', persistFlush);
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') persistFlush(); });
  var durableQueue = Promise.resolve(), storageAlertAt = 0;
  function storageFailure(e) {
    console.error(e);
    if(Date.now()-storageAlertAt<8000) return;
    storageAlertAt=Date.now();
    toast('Échec de sauvegarde : gardez cette page ouverte et exportez un ZIP. ' + (e.message || 'Stockage indisponible'));
    if(!document.getElementById('storageFailure')) {
      var el=document.createElement('div'); el.id='storageFailure'; el.className='note bad';
      el.innerHTML='<span>Certaines modifications ne sont pas sauvegardées.</span><button class="btn small" data-act="fullBackup">Exporter un ZIP</button>'; document.body.appendChild(el);
    }
  }
  function persistNowPhys() {
    persistTimer=null;
    var json=JSON.stringify(S.patterns.map(lite)), ts=Date.now();
    durableQueue=durableQueue.catch(function() {}).then(async function() {
      try { await IDB.put('meta_patterns',JSON.stringify({ts:ts,list:JSON.parse(json)})); }
      catch(e) { storageFailure(e); throw e; }
      try { localStorage.setItem('carnet.patterns',json); localStorage.setItem('carnet.ts',JSON.stringify(ts)); }
      catch(e) { console.warn('Cache local plein, copie IndexedDB conservée',e); }
      dbxSoon();
    });
    durableQueue.catch(function() {}); return durableQueue;
  }
  async function safetySnapshot() {
    await persistNow();
    var snap={at:Date.now(),patterns:S.patterns.map(lite),projects:S.projects,folders:S.folders,docs:S.docs,ideas:S.ideas,boards:S.boards,grids:S.grids,scratchpad:S.scratchpad};
    await IDB.put('meta_snapshot_'+snap.at,JSON.stringify(snap));
    var keys=(await IDB.keys()).filter(function(k) { return String(k).startsWith('meta_snapshot_'); }).sort();
    for(var i=0;i<keys.length-10;i++) await IDB.del(keys[i]);
  }
  var autoSnapBusy=false;
  async function autoSnapshot() {
    if(autoSnapBusy || S.importRunning || Date.now()-load('carnet.lastSnap',0)<6*3600000) return;
    autoSnapBusy=true;
    try { await safetySnapshot(); keep('carnet.lastSnap',Date.now()); } catch(e) { console.warn('Instantané auto échoué',e); }
    autoSnapBusy=false;
  }
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') autoSnapshot(); });
  setTimeout(autoSnapshot, 10000);
  async function recoverLocalPatterns() {
    if(S.importRunning) { toast('Attendez la fin de l’import.'); return; }
    S.busy='Analyse des données encore présentes sur cet appareil…'; render();
    try {
      var keys=await IDB.keys(), snapshots=keys.filter(function(k) { return String(k).startsWith('meta_snapshot_'); }).sort().reverse();
      var COLS=['patterns','projects','folders','grids','docs','ideas','boards'], LAB={patterns:'patron(s)',projects:'projet(s)',folders:'dossier(s)',grids:'grille(s)',docs:'document(s)',ideas:'idée(s)',boards:'tableau(x)'};
      var found={}, seen={}, orphans=[];
      COLS.forEach(function(c) { found[c]=[]; seen[c]={}; (S[c]||[]).forEach(function(x) { if(x && x.id) seen[c][x.id]=1; }); });
      function take(c, list) { (list||[]).forEach(function(x) { if(x && x.id && !seen[c][x.id]) { seen[c][x.id]=1; found[c].push(x); } }); }
      /* sources, de la plus récente à la plus ancienne : copies miroir puis instantanés */
      try { var m=JSON.parse(await IDB.get('meta_patterns')); take('patterns', m && (m.list || m)); } catch(e) {}
      try { take('patterns', JSON.parse(localStorage.getItem('carnet.patterns')||'[]')); } catch(e) {}
      for(var k of snapshots) {
        var snap; try { snap=JSON.parse(await IDB.get(k)); } catch(e) { continue; }
        COLS.forEach(function(c) { take(c, snap[c]); });
      }
      /* PDF présents sans fiche */
      var known={}; S.patterns.concat(found.patterns).forEach(function(p) { if(p.source && p.source.pdf) known[p.source.pdf]=1; docsOf(p).forEach(function(d) { known[d.id]=1; }); });
      for(var k of keys.filter(function(k) { return String(k).startsWith('pdf_') && !known[k]; })) {
        var bl=await IDB.get(k); if(bl && bl.arrayBuffer) orphans.push({k:k, name:bl.name||''});
      }
      var allStr=''; try { allStr=JSON.stringify([S.patterns,S.projects,S.folders,S.grids,S.docs,S.ideas,S.boards,S.wish].concat(COLS.map(function(c) { return found[c]; }))); } catch(e) {}
      var photoOrph=keys.filter(function(k) { return String(k).startsWith('img_') && allStr.indexOf(k)<0; });
      var lines=COLS.filter(function(c) { return found[c].length; }).map(function(c) { return found[c].length+' '+LAB[c]; });
      if(orphans.length) lines.push(orphans.length+' PDF sans fiche');
      if(photoOrph.length) lines.push(photoOrph.length+' photo(s) sans fiche');
      S.busy=''; render();
      if(!lines.length) { toast('Rien à récupérer : tout est déjà présent.'); return; }
      var ex=found.patterns.slice(0,3).map(function(p) { return p.title || 'Sans titre'; }).concat(orphans.slice(0,3-Math.min(3,found.patterns.length)).map(function(o) { return o.name || 'PDF'; }));
      if(!await askConfirm('Rétablir ces données ?', 'Trouvé : '+lines.join(', ')+'.'+(ex.length ? ' Par ex. : '+ex.join(', ')+'.' : '')+' Cela inclut des éléments peut-être supprimés volontairement. Rien d’actuel ne sera remplacé.', 'Rétablir')) return;
      S.busy='Rétablissement…'; render();
      found.patterns.forEach(function(p) { patternsAppend(p); });
      var rest={}; COLS.forEach(function(c) { if(c!=='patterns') rest[c]=found[c]; });
      if(COLS.some(function(c) { return c!=='patterns' && found[c].length; })) await restoreData(rest);
      orphans.forEach(function(o,i) { patternsAppend(newPattern(o.name ? o.name.replace(/\.pdf$/i,'') : 'Patron récupéré '+(i+1),'',{pdf:o.k,file:o.name || 'PDF récupéré'})); });
      if(photoOrph.length) { var pp=newPattern('Photos récupérées ('+photoOrph.length+')','',{file:'Photos récupérées'}); photoOrph.forEach(function(id) { patAddPhoto(pp,id,'modele'); }); patternsAppend(pp); }
      await safetySnapshot(); toast('Récupéré : '+lines.join(', ')+'.');
    } catch(e) { storageFailure(e); }
    S.busy='';render();
  }
  /* ===== Fenêtres intégrées (remplacent prompt / confirm du navigateur) ===== */
  var DLG = null;
  function dlgOpen(o) {
    if (DLG) dlgClose(null);
    return new Promise(function(resolve) {
      DLG = { o: o, resolve: resolve, back: document.activeElement };
      var el = $('#dlg');
      el.innerHTML = dz('<div class="box" role="' + (o.input ? 'dialog' : 'alertdialog') + '" aria-modal="true" aria-labelledby="dlgT"' + (o.text ? ' aria-describedby="dlgD"' : '') + '>' +
        '<h2 id="dlgT">' + esc(o.title) + '</h2>' +
        (o.text ? '<p class="sub u-font-size-14px" id="dlgD">' + esc(o.text) + '</p>' : '') +
        (o.choices ? '<div class="stack" style="max-height:50vh;overflow:auto">' + o.choices.map(function(c, i) { return '<label class="note" style="display:block;cursor:pointer"><input type="' + (o.multi ? 'checkbox' : 'radio') + '" name="dlgCh" value="' + i + '"' + (o.multi ? (c.off ? '' : ' checked') : (i === 0 ? ' checked' : '')) + '> <b>' + esc(c.label) + '</b><br><span class="sub">' + esc(c.sub) + '</span></label>'; }).join('') + '</div>' : '') +
        (o.input ? '<input class="in" id="dlgIn" type="text" maxlength="80" autocomplete="off" value="' + esc(o.value || '') + '" placeholder="' + esc(o.placeholder || '') + '" aria-label="' + esc(o.title) + '"><div class="note bad" id="dlgErr" role="alert" hidden></div>' : '') +
        '<div class="row"><button type="button" class="btn grow" data-act="dlgNo" id="dlgNo">Annuler</button><button type="button" class="btn grow ' + (o.danger ? 'danger' : 'primary') + '" data-act="dlgYes" id="dlgYes">' + esc(o.ok || 'OK') + '</button></div></div>');
      el.hidden = false;
      var inp = $('#dlgIn');
      if (inp) { inp.focus(); inp.select(); } else { var fb = $(o.danger ? '#dlgNo' : '#dlgYes'); if (fb) fb.focus(); }
    });
  }
  function dlgClose(val) {
    var d = DLG; if (!d) return;
    DLG = null;
    var el = $('#dlg'); el.hidden = true; el.innerHTML = '';
    try { if (d.back && d.back.focus && document.contains(d.back)) d.back.focus(); } catch (e) {}
    d.resolve(val);
  }
  function dlgSubmit() {
    if (!DLG) return;
    if (DLG.o.choices && DLG.o.multi) { dlgClose(Array.from(document.querySelectorAll('#dlg input[name=dlgCh]:checked')).map(function(x) { return +x.value; })); return; }
    if (DLG.o.choices) { var rc = $('#dlg input[name=dlgCh]:checked'); dlgClose(rc ? +rc.value : null); return; }
    if (!DLG.o.input) { dlgClose(true); return; }
    var v = ($('#dlgIn').value || '').trim(), err = '';
    if (!v) err = 'Entrez un nom.';
    else if (DLG.o.check) err = DLG.o.check(v) || '';
    if (err) { var eb = $('#dlgErr'); eb.textContent = err; eb.hidden = false; $('#dlgIn').focus(); return; }
    dlgClose(v);
  }
  function askName(title, value, ok, check) { return dlgOpen({ title: title, input: true, value: value, ok: ok, placeholder: 'Nom du tableau', check: check }); }
  function askConfirm(title, text, ok) { return dlgOpen({ title: title, text: text, ok: ok, danger: true }); }
  $('#dlg').addEventListener('click', function(e) { if (e.target === this) dlgClose(null); });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'tbq') { e.preventDefault(); S.fq = e.target.value; S.tab = 'find'; S.delAsk = false; render(); window.scrollTo(0, 0); return; }
    if (!DLG) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dlgClose(null); }
    else if (e.key === 'Enter' && e.target && e.target.id === 'dlgIn') { e.preventDefault(); e.stopPropagation(); dlgSubmit(); }
    else if (e.key === 'Tab') {
      var f = Array.prototype.slice.call($('#dlg').querySelectorAll('input,button')).filter(function(x) { return !x.disabled && !x.hidden; });
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  function boardNameCheck(exceptId) {
    return function(v) { return S.boards.some(function(b) { return b.id !== exceptId && String(b.name).trim().toLowerCase() === v.toLowerCase(); }) ? 'Un tableau porte déjà ce nom.' : ''; };
  }

  /* ===== Suppressions annulables ===== */
  var pend = null, pendT = null;
  function finalizePend() {
    if (!pend) return;
    clearTimeout(pendT); var p = pend; pend = null;
    try { p.fin(); } catch (e) {}
  }
  function deferDelete(msg, undo, fin) {
    finalizePend();
    pend = { undo: undo, fin: fin };
    toastAct(msg, 'Annuler', 'undoDel', '');
    pendT = setTimeout(finalizePend, 7500);
  }
  function undoPend() {
    if (!pend) return;
    clearTimeout(pendT); var p = pend; pend = null;
    p.undo(); render(); toast('Rétabli.');
  }
  function removeGridSoft(id) {
    var gi = S.grids.findIndex(function(g) { return g.id === id; });
    if (gi < 0) return;
    var g = S.grids[gi], wasCur = S.curGrid === id;
    gridsRemoveAt(gi);
    if (wasCur) S.curGrid = null;
    deferDelete('Grille « ' + g.name + ' » supprimée.', function() {
      gridsInsertAt(Math.min(gi, S.grids.length), g);
      if (wasCur && !S.curGrid) S.curGrid = g.id;
    }, function() {});
    render();
  }
  function removeFolderSoft(id) {
    var fi = S.folders.findIndex(function(f) { return f.id === id; });
    if (fi < 0) return;
    var df = S.folders[fi], moved = S.patterns.filter(function(x) { return x.folder === df.id; });
    moved.forEach(function(x) { delete x.folder; });
    foldersRemoveAt(fi);
    S.delF = null; S.renameId = null;
    saveFolders(); persist();
    deferDelete('Dossier « ' + df.name + ' » supprimé' + (moved.length ? ' (' + moved.length + ' patron' + (moved.length > 1 ? 's' : '') + ' sorti' + (moved.length > 1 ? 's' : '') + ' du dossier)' : '') + '.', function() {
      foldersInsertAt(fi, df);
      moved.forEach(function(x) { x.folder = df.id; });
      saveFolders(); persist();
    }, function() {});
    render();
  }
  function removePSoft(p) {
    var pi = S.patterns.indexOf(p), links = S.projects.filter(function(x) { return x.patternId === p.id; });
    patternsRemoveAt(pi);
    pjLinkProjects(links, '');
    delete patJson[p.id];
    saveProjects(); persist();
    deferDelete('Patron supprimé.', function() {
      patternsInsertAt(pi, p);
      pjLinkProjects(links, p.id);
      saveProjects(); persist();
    }, function() {
      patmDiscardAll(p);
    });
  }
  function removeP(p) {
    patmDiscardAll(p);
    patternsRemoveById(p.id);
    pjUnlinkPattern(p.id);
    saveProjects();
    persist();
  }
  function saveFoldersPhys() { keep('carnet.folders', S.folders); IDB.put('meta_folders', JSON.stringify(S.folders)).catch(function() {}); }

  /* ============ Traitement du texte & Chunks ============ */
  var ABBR = [
    [/\bk2tog\b/gi, '2 mailles ensemble à l\'endroit (k2tog)'],
    [/\bp2tog\b/gi, '2 mailles ensemble à l\'envers (p2tog)'],
    [/\bssk\b/gi, 'surjet simple (ssk)'],
    [/\byo\b/gi, 'jeté (yo)'],
    [/\bm1l\b/gi, 'augmentation inclinée à gauche (m1l)'],
    [/\bm1r\b/gi, 'augmentation inclinée à droite (m1r)'],
    [/\bsts\b/gi, 'mailles'],
    [/\brnds?\b/gi, 'tour'],
    [/\brep\b/gi, 'répéter'],
    [/\bfoll\b/gi, 'suivant'],
    [/\bbeg\b/gi, 'début'],
    [/\bcont\b/gi, 'continuer'],
    [/\binc\b/gi, 'augmenter'],
    [/\bdec\b/gi, 'diminuer'],
    [/\balt\b/gi, 'alterner'],
    [/\bapprox\b/gi, 'environ'],
    [/\bpatt\b/gi, 'motif'],
    [/\brs\b/g, 'endroit de l\'ouvrage'],
    [/\bws\b/g, 'envers de l\'ouvrage'],
    [/\bend\.(?=\s|$)/gi, 'endroit'],
    [/\benv\.(?=\s|$)/gi, 'envers'],
    [/\bjers\.(?=\s|$)/gi, 'jersey'],
    [/\baug\.(?=\s|$)/gi, 'augmentation'],
    [/\bdim\.(?=\s|$)/gi, 'diminution'],
    [/\brgs?\b\.?/gi, 'rang']
  ];

  /* dreamOS 3.8 : le moteur pur de Patterns (nettoyage de texte, schéma de fiche, IA, grilles) est délégué au module Patterns
     quand il est engagé ; sinon code d'origine. Le patron concerné est toujours passé en paramètre. */
  function patHost() { var h = window.DreamOSPatternsHost; return h && h.enabled ? h : null; }

  /* dreamOS 4.7a : liste des patrons et des dossiers = magasin du module Patterns quand il est engagé (il adopte les tableaux de S, même référence) ;
     l'écriture physique reste ici (persistPhys / persistNowPhys / saveFoldersPhys). Sinon code d'origine. Garde-fou : tests/jalon4_7a. */
  function patStore() {
    var h = patHost(); if (!h || !h.store) return null;
    var ps = h.store.patterns;
    if (ps.list() !== S.patterns) ps.adopt(S.patterns, { save: function(a, light) { persistPhys(light); }, saveNow: function() { return persistNowPhys(); } });
    return ps;
  }
  function fldStore() {
    var h = patHost(); if (!h || !h.store) return null;
    var fs = h.store.folders;
    if (fs.list() !== S.folders) fs.adopt(S.folders, { save: function() { saveFoldersPhys(); } });
    return fs;
  }
  function persist(light) { var s = patStore(); if (s) { s.save(light); return; } persistPhys(light); }
  function persistNow() { var s = patStore(); if (s) return s.saveNow(); return persistNowPhys(); }
  function saveFolders() { var s = fldStore(); if (s) { s.save(); return; } saveFoldersPhys(); }
  function patKeep(key, value) { var h = patHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function patternsAppend(p) { var s = patStore(); if (s) return s.append(p); S.patterns.push(p); return p; }
  function patternsPrepend(p) { var s = patStore(); if (s) return s.prepend(p); S.patterns.unshift(p); return p; }
  function patternsRemoveAt(i) { var s = patStore(); if (s) return s.removeAt(i); return S.patterns.splice(i, 1)[0]; }
  function patternsInsertAt(i, p) { var s = patStore(); if (s) { s.insertAt(i, p); return; } S.patterns.splice(Math.min(i, S.patterns.length), 0, p); }
  function patternsRemoveById(id) { var s = patStore(); if (s) { s.removeById(id); return; } S.patterns = S.patterns.filter(function(x) { return x.id !== id; }); }
  function patternsUpsert(p) { var s = patStore(); if (s) return s.upsert(p); var i = S.patterns.findIndex(function(x) { return x.id === p.id; }); if (i >= 0) S.patterns[i] = p; else S.patterns.unshift(p); return p; }
  function patternsReplace(next) { var s = patStore(); if (s) { s.replaceAll(next); return; } S.patterns = next; }
  function foldersAppend(f) { var s = fldStore(); if (s) return s.append(f); S.folders.push(f); return f; }
  function foldersRemoveAt(i) { var s = fldStore(); if (s) return s.removeAt(i); return S.folders.splice(i, 1)[0]; }
  function foldersInsertAt(i, f) { var s = fldStore(); if (s) { s.insertAt(i, f); return; } S.folders.splice(Math.min(i, S.folders.length), 0, f); }
  function foldersReplace(next) { var s = fldStore(); if (s) { s.replaceAll(next); return; } S.folders = next; }
  /* dreamOS 4.7b : médias de patrons (pdf_ / th_ / img_) = passerelle du module Patterns quand il est engagé ; sinon code d'origine. */
  function patmHost() { var h = patHost(); return h && h.media ? h.media : null; }
  function patmNewId(prefix) { var m = patmHost(); return m ? m.newId(prefix, uid) : prefix + uid(); }
  function patmIdFor(prefix, pid) { var m = patmHost(); return m ? m.idFor(prefix, pid) : prefix + pid; }
  function patmSave(id, blob) { var m = patmHost(); return m ? m.put(id, blob, saveBlob) : saveBlob(id, blob); }
  function patmRestore(id, blob) { var m = patmHost(); return m ? m.restore(id, blob, saveBlob) : saveBlob(id, blob); }
  /* Plusieurs PDF : p.source.docs = [{ id, name }] en plus du patron principal (p.source.pdf). */
  function docsOf(p) { return (p && p.source && Array.isArray(p.source.docs)) ? p.source.docs.filter(function(d) { return d && typeof d.id === 'string'; }) : []; }
  function patAddDoc(p, id, name) { var c = patCmd(); if (c && c.addDoc) { c.addDoc(p, id, name); return; } p.source = p.source || {}; p.source.docs = docsOf(p).concat([{ id: id, name: name }]); }
  function patRenameDoc(p, id, name) { var c = patCmd(); if (c && c.renameDoc) { c.renameDoc(p, id, name); return; } docsOf(p).forEach(function(d) { if (d.id === id) d.name = name; }); }
  function patRemoveDoc(p, id) { var c = patCmd(); if (c && c.removeDoc) { c.removeDoc(p, id); return; } if (p.source) p.source.docs = docsOf(p).filter(function(d) { return d.id !== id; }); }
  async function addExtraDoc(p, f) {
    if (!f || !/\.pdf$/i.test(f.name || '') && f.type !== 'application/pdf') { toast('Choisissez un fichier PDF.'); return; }
    S.busy = 'Enregistrement du document…'; render();
    try {
      var buf = await f.arrayBuffer(); await pdfOpen(new Uint8Array(buf.slice(0)));
      var id = patmIdFor('pdf_', p.id + '_d' + uid());
      await patmSave(id, f);
      patAddDoc(p, id, (f.name || 'Document').replace(/\.pdf$/i, '').slice(0, 80));
      persist(); toast('Document ajouté.');
    } catch (e) { toast('Ce PDF ne peut pas être lu.'); }
    S.busy = ''; render();
  }
  function patmDiscard(id) { var m = patmHost(); if (m) { m.discard(id, function(x) { IDB.del(x); }); return; } IDB.del(id); }
  function patmDiscardAll(p) { if (p.source && p.source.pdf) patmDiscard(p.source.pdf); docsOf(p).forEach(function(d) { patmDiscard(d.id); }); if (p.thumb) patmDiscard(p.thumb); (p.photos || []).forEach(function(ph) { if (ph.id) patmDiscard(ph.id); }); }
  /* dreamOS 4.7c : modifications directes d'un patron = commandes du module Patterns quand il est engagé (le patron est passé en paramètre) ; sinon code d'origine.
     Enregistrement (persist / saveSoon), médias et rendu restent à l'appelant. Garde-fou : tests/jalon4_7c. */
  function patCmd() { var h = patHost(); return h && h.commands ? h.commands : null; }
  function patSetField(p, f, v) { var c = patCmd(); if (c) { c.setField(p, f, v); return; } p[f] = v; }
  function patSetRaw(p, v) { var c = patCmd(); if (c) { c.setRaw(p, v); return; } p.raw = v.slice(0, 90000); p._v = (p._v || 0) + 1; }
  function patSetTranscript(p, text) { var c = patCmd(); if (c) { c.setTranscript(p, text); return; } p.raw = text; p.scanned = false; p._v = (p._v || 0) + 1; }
  function patMarkScanned(p) { var c = patCmd(); if (c) { c.markScanned(p); return; } p.scanned = true; }
  function patSetFolderField(p, v) { var c = patCmd(); if (c) { c.setFolderField(p, v); return; } if (v) p.folder = v; else delete p.folder; }
  function patSetFolder(p, id) { var c = patCmd(); if (c) { c.setFolder(p, id); return; } p.folder = id; }
  function patSetPhotoKind(p, i, v) { var c = patCmd(); if (c) { c.setPhotoKind(p, i, v); return; } p.photos[+i].kind = v; }
  function patAddPhoto(p, id, kind) { var c = patCmd(); if (c) { c.addPhoto(p, id, kind); return; } p.photos = (p.photos || []).concat([{ id: id, kind: kind }]); }
  function patSetStage(p, from, st) { var c = patCmd(); if (c) { c.setStage(p, from, st); return; } p.stage = st; p.stageAt = p.stageAt || {}; p.stageAt[st] = Date.now(); p.stagePrev = from; }
  function patRename(p, name) { var c = patCmd(); if (c) { c.rename(p, name); return; } p.title = name; p.source = p.source || {}; p.source.file = name + '.pdf'; }
  function patEnsureSource(p) { var c = patCmd(); if (c) { c.ensureSource(p); return; } p.source = p.source || {}; }
  function patSetSourcePdf(p, id) { var c = patCmd(); if (c) { c.setSourcePdf(p, id); return; } p.source.pdf = id; }
  function patSetSourceFileDefault(p, name) { var c = patCmd(); if (c) { c.setSourceFileDefault(p, name); return; } p.source.file = p.source.file || name; }
  function patSetSourcePages(p, n) { var c = patCmd(); if (c) { c.setSourcePages(p, n); return; } p.source.pages = n; }
  function patClearThumb(p) { var c = patCmd(); if (c) { c.clearThumb(p); return; } delete p.thumb; }
  function patSetThumb(p, id) { var c = patCmd(); if (c) { c.setThumb(p, id); return; } p.thumb = id; }
  function patSetFact(p, k, v) { var c = patCmd(); if (c) { c.setFact(p, k, v); return; } if (v === '' || v === undefined) delete p.f[k]; else p.f[k] = v; delete p.ai[k]; }
  function patSetChipFact(p, k, arr) { var c = patCmd(); if (c) { c.setChipFact(p, k, arr); return; } if (arr.length) p.f[k] = arr; else delete p.f[k]; }
  function patAddOption(p) { var c = patCmd(); if (c) { c.addOption(p); return; } p.opts = p.opts || []; p.opts.push({ id: uid(), group: 'Manches', name: '', desc: '', f: {}, measures: {}, counts: {}, ai: 0 }); }
  function patRemoveOption(p, i) { var c = patCmd(); if (c) { c.removeOption(p, i); return; } p.opts.splice(+i, 1); }
  function patSetOptionGrid(o, g, r, s, v) { var c = patCmd(); if (c) { c.setOptionGrid(o, g, r, s, v); return; } var gg = o[g] = o[g] || {}; gg[r] = gg[r] || {}; if (v === '') delete gg[r][s]; else gg[r][s] = parseFloat(v); }
  function patSetOptionFact(o, k, v) { var c = patCmd(); if (c) { c.setOptionFact(o, k, v); return; } if (v === '' || v === undefined) delete o.f[k]; else o.f[k] = v; o.ai = 0; }
  function patSetOptionProp(o, k, v) { var c = patCmd(); if (c) { c.setOptionProp(o, k, v); return; } o[k] = v; o.ai = 0; }
  function patCreate(title, raw, source) { var c = patCmd(); if (c) return c.createPattern(title, raw, source); return { id: uid(), title: title || 'Patron sans titre', created: Date.now(), status: 'brouillon', source: source || {}, raw: raw || '', f: {}, g: { measures: {}, counts: {} }, photos: [], ai: {}, ev: {}, gai: {}, opts: [] }; }
  function patMarkGuess(p, k, v, ev) { var c = patCmd(); if (c) { c.markGuess(p, k, v, ev); return; } p.f[k] = v; p.ai[k] = 1; p.ev[k] = ev; }
  function patRestore(rec, photos) { var c = patCmd(); if (c) return c.restorePattern(rec, photos); return { id: rec.id, title: rec.title || 'Patron restauré', created: rec.created || Date.now(), status: rec.status || 'brouillon', stage: rec.stage || undefined, folder: rec.folder || undefined, source: rec.source || {}, raw: rec.raw || rec.text || '', f: rec.fields || {}, g: { measures: rec.measures || {}, counts: rec.counts || {} }, photos: photos, ai: {}, ev: {}, gai: {}, opts: rec.options || [] }; }
  function patSetAnalysis(p, n, provider) { var c = patCmd(); if (c) { c.setAnalysis(p, n, provider); return; } p.analysis = { at: Date.now(), n: n, opts: (p.opts || []).length, provider: provider }; }
  function patNewFolder(name) { var c = patCmd(); if (c) return c.createFolder(name); return { id: 'd' + uid(), name: name, created: Date.now() }; }
  function patRenameFolder(f, name) { var c = patCmd(); if (c) { c.renameFolder(f, name); return; } f.name = name; }
  function patToggleFavAuthor(key) { var c = patCmd(); if (c) c.toggleFavAuthor(S.favAuthors, key); else { var i = S.favAuthors.indexOf(key); if (i >= 0) S.favAuthors.splice(i, 1); else S.favAuthors.push(key); } patKeep('carnet.favAuthors', S.favAuthors); }
  function patToggleGroup(id) { var c = patCmd(); if (c) c.toggleGroup(S.collapsedGroups, id); else { var cur = S.collapsedGroups[id] !== undefined ? !!S.collapsedGroups[id] : true; S.collapsedGroups[id] = cur ? 0 : 1; } patKeep('carnet.collapsed', S.collapsedGroups); }
  function patCollapseGroups(ids) { var c = patCmd(); if (c) c.collapseGroups(S.collapsedGroups, ids); else ids.forEach(function(id) { S.collapsedGroups[id] = 1; }); patKeep('carnet.collapsed', S.collapsedGroups); }
  function patExpandGroups(ids) { var c = patCmd(); if (c) c.expandGroups(S.collapsedGroups, ids); else ids.forEach(function(id) { delete S.collapsedGroups[id]; }); patKeep('carnet.collapsed', S.collapsedGroups); }
  function patSetGroup(v) { S.group = v; patKeep('carnet.group', v); }
  function cleanText(raw, o) {
    var ph = patHost(); if (ph) return ph.engine.cleanText(raw, o);
    var pages = String(raw || '').split('\f').map(function(s) {
      return s.split('\n').map(function(l) { return l.trim(); });
    });
    if (o.headers && pages.length >= 3) {
      var cnt = new Map(), key = function(l) { return l.replace(/\d+/g, '#').toLowerCase(); };
      pages.forEach(function(pg) {
        var ed = new Set(pg.slice(0, 2).concat(pg.slice(-2)).filter(Boolean).map(key));
        ed.forEach(function(k) { cnt.set(k, (cnt.get(k) || 0) + 1); });
      });
      var th = Math.max(2, Math.ceil(pages.length * 0.5));
      pages = pages.map(function(pg) {
        return pg.filter(function(l, i) {
          if (!l) return true;
          var edge = i < 2 || i >= pg.length - 2;
          return !(edge && cnt.get(key(l)) >= th && l.length < 90);
        });
      });
    }
    var t = pages.map(function(pg) { return pg.join('\n'); }).join('\n');
    t = t.normalize('NFC').replace(/[\u00AD]/g, '').replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/\u00A0/g, ' ')
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[•▪●◦]\s*/g, '- ')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
    t = t.replace(/^\s*(?:page\s*)?\d{1,3}\s*(?:\/|sur|of)?\s*\d{0,3}\s*$/gim, '');
    t = t.replace(/([a-zà-ÿ])-\n([a-zà-ÿ])/g, '$1$2');
    t = t.replace(/([^\n.:;!?)\]])\n(?=[a-zàâçéèêëîïôûùüÿœ(])/g, '$1 ');
    t = t.replace(/(\d),(\d+)(\s*(?:mm|cm|m|g|kg|%))/g, '$1.$2$3')
      .replace(/(\d)\s*(?:millim[eè]tres?|mm)\b/gi, '$1 mm')
      .replace(/(\d)\s*(?:centim[eè]tres?|cm)\b/gi, '$1 cm');
    if (o.expand) ABBR.forEach(function(a) { t = t.replace(a[0], a[1]); });
    t = t.split('\n').map(function(l) { return l.replace(/[ \t]+/g, ' ').trim(); }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return t;
  }

  var HEAD = /^(taille|tailles|dos|devant|manches?|encolure|finitions?|montage|empi[eè]cement|assemblage|body|back|front|sleeves?|neck|neckline|yoke|finishing|assembly|mat[eé]riel|fournitures|[eé]chantillon|gauge|abr[eé]viations|materials)\b.{0,32}$/i;
  function isHeading(l) {
    var ph = patHost(); if (ph) return ph.engine.isHeading(l);
    return l.length < 46 && !/[.;]$/.test(l) && (HEAD.test(l) || (/^[A-ZÉÈÀÂÊÎÔÛÇ0-9 '\/&:-]{4,}$/.test(l) && /[A-ZÉÈÀ]{3}/.test(l)));
  }

  function chunkText(clean, o) {
    var ph = patHost(); if (ph) return ph.engine.chunkText(clean, o);
    var min = Math.max(5, +o.min || 20), max = Math.max(min + 2, +o.max || 30), out = [], section = '', buf = [];
    function flush() {
      if (buf.length) {
        out.push({ section: section, text: buf.join(' '), words: buf.length });
        buf = [];
      }
    }
    function units(s) {
      var w = s.split(/\s+/).filter(Boolean);
      if (w.length <= max) return [w];
      var parts = s.replace(/([,;:])\s+/g, '$1\u0001').split('\u0001'), res = [];
      parts.forEach(function(p) {
        var pw = p.split(/\s+/).filter(Boolean);
        for (var i = 0; i < pw.length; i += max) res.push(pw.slice(i, i + max));
      });
      return res;
    }
    clean.split('\n').forEach(function(line) {
      line = line.trim();
      if (!line) { flush(); return; }
      if (isHeading(line)) { flush(); section = line.replace(/:$/, ''); return; }
      if (/^(rang|tour|row|rnd|rd)\b/i.test(line) && buf.length >= min / 2) flush();
      line.replace(/([.!?])\s+(?=[A-ZÉÈÀ0-9*(\[])/g, '$1\u0001').split('\u0001').forEach(function(sent) {
        units(sent).forEach(function(w) {
          if (buf.length + w.length > max) flush();
          buf = buf.concat(w);
          if (buf.length >= min) flush();
        });
      });
    });
    flush();
    return out.map(function(c, i) { c.i = i + 1; return c; });
  }

  function proc(p) {
    var k = p.id + '|' + (p.raw || '').length + '|' + (p._v || 0) + '|' + JSON.stringify(S.opts);
    var c = procCache.get(k);
    if (!c) {
      var clean = cleanText(p.raw || '', S.opts);
      c = { clean: clean, chunks: chunkText(clean, S.opts) };
      procCache.set(k, c);
    }
    return c;
  }

  /* ============ PDF & Images ============ */
  async function pdfToPages(file) {
    var buf = await file.arrayBuffer();
    var pdf = await pdfOpen(new Uint8Array(buf.slice(0))), pages = [];
    for (var n = 1; n <= pdf.numPages; n++) {
      var page = await pdf.getPage(n), tc = await page.getTextContent(), rows = [];
      tc.items.forEach(function(it) {
        if (!it.str) return;
        var y = Math.round(it.transform[5]), x = it.transform[4], row = rows.find(function(r) { return Math.abs(r.y - y) <= 2; });
        if (!row) { row = { y: y, items: [] }; rows.push(row); }
        row.items.push({ x: x, s: it.str, w: it.width });
      });
      rows.sort(function(a, b) { return b.y - a.y; });
      pages.push(rows.map(function(r) {
        r.items.sort(function(a, b) { return a.x - b.x; });
        var s = '', px = null;
        r.items.forEach(function(it) {
          if (px !== null && it.x - px > 1.5 && !/^\s/.test(it.s) && !/\s$/.test(s)) s += ' ';
          s += it.s;
          px = it.x + it.w;
        });
        return s.replace(/\s+/g, ' ').trim();
      }).filter(Boolean));
    }
    return { pages: pages, pdf: pdf };
  }

  async function shrink(file, max) {
    var bmp;
    try {
      bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (e) {
      bmp = await new Promise(function(res, rej) {
        var im = new Image();
        im.onload = function() { res(im); };
        im.onerror = rej;
        im.src = URL.createObjectURL(file);
      });
    }
    var w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight, r = Math.min(1, max / Math.max(w, h));
    var c = document.createElement('canvas');
    c.width = Math.round(w * r);
    c.height = Math.round(h * r);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise(function(res) { c.toBlob(function(b) { res(b); }, 'image/jpeg', 0.86); });
  }

  async function addPhotos(p, files, kind) {
    S.busy = 'Enregistrement des photos…';
    render();
    var n = 0;
    for (var i = 0; i < files.length; i++) {
      try {
        var b = await shrink(files[i], 1600);
        var id = patmNewId('img_');
        await patmSave(id, b);
        patAddPhoto(p, id, kind);
        n++;
      } catch (e) {
        toast('Photo ignorée');
      }
    }
    S.busy = '';
    persist();
    render();
    if (n) toast(n + ' photo(s) ajoutée(s).');
  }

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

  /* ============ Moteur Multi-IA ============ */
  function extractJsonBlock(text) {
    var clean = String(text || '').trim();
    clean = clean.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    var first = clean.indexOf('{');
    var last = clean.lastIndexOf('}');
    if (first >= 0 && last > first) clean = clean.slice(first, last + 1);
    return JSON.parse(clean);
  }

  /* Limite Gemini : délai conseillé (limite par minute) et limite du jour. */
  function geminiQuotaInfo(data) {
    var out = { retry: 0, daily: false }, det = data && data.error && data.error.details;
    (Array.isArray(det) ? det : []).forEach(function(d) {
      if (d && d.retryDelay) out.retry = Math.max(out.retry, Math.ceil(parseFloat(d.retryDelay) || 0));
      (d && d.violations || []).forEach(function(v) { if (/PerDay/i.test(String(v.quotaId || ''))) out.daily = true; });
    });
    return out;
  }
  async function callSingleProvider(provId, prompt, options) {
    var prov = AI_PROVIDERS[provId];
    var apiKey = (S.ai.keys[provId] || '').trim();
    if (!provReady(provId)) {
      var noKeyErr = new Error((provId === 'omniroute' ? 'Adresse du serveur non configurée pour ' : 'Clé API non configurée pour ') + prov.name);
      noKeyErr.code = 'no_key';
      throw noKeyErr;
    }
    var model = (options.model || S.ai.models[provId] || prov.model).trim();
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

      var gk = gemKeys(), data = null, lastErr = null, tried = 0;
      for (var gi = 0; gi < gk.length; gi++) {
        var idx = (GEM_NEXT + gi) % gk.length, kk = gk[idx];
        if (GEM_DEAD[kk] && GEM_DEAD[kk] > Date.now() && gk.length > 1) continue;
        tried++;
        var resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': kk },
          body: JSON.stringify(payload),
          signal: options.signal
        });
        data = await resp.json().catch(function() { return null; });
        if (resp.ok) { GEM_NEXT = idx; lastErr = null; break; }
        var e1 = new Error((data && data.error && data.error.message) || ('Erreur HTTP ' + resp.status));
        e1.status = resp.status;
        var qi = geminiQuotaInfo(data); e1.retry = qi.retry; e1.daily = qi.daily;
        lastErr = e1;
        if (resp.status === 429 && qi.daily) GEM_DEAD[kk] = arNextReset().getTime();
        else if (resp.status === 429) { GEM_DEAD[kk] = Date.now() + Math.max(qi.retry, 5) * 1000; }
        else if (resp.status !== 400 && resp.status !== 401 && resp.status !== 403) break;
        if (gk.length < 2) break;
      }
      if (!tried && gk.length) {
        var e2 = new Error('Toutes les clés Gemini ont atteint leur limite.'); e2.status = 429; e2.daily = true; e2.allKeys = gk.length; throw e2;
      }
      if (lastErr && !options._fb && (lastErr.status === 404 || /no longer available|not found|not supported for generateContent|is not available/i.test(lastErr.message || ''))) {
        var nx = (GM.chain || []).filter(function(m) { return m !== model; })[0];
        if (nx) return callSingleProvider(provId, prompt, Object.assign({}, options, { model: nx, _fb: 1 }));
      }
      if (lastErr) {
        if (gk.length > 1 && lastErr.status === 429) {
          lastErr.allKeys = gk.length;
          var live = gk.filter(function(k) { return !(GEM_DEAD[k] > Date.now()); }).length;
          var allDaily = gk.every(function(k) { return GEM_DEAD[k] > Date.now() + 120000; });
          lastErr.daily = allDaily;
          if (!allDaily) lastErr.retry = Math.max(5, Math.min.apply(null, gk.map(function(k) { return Math.ceil(((GEM_DEAD[k] || 0) - Date.now()) / 1000); })));
        }
        throw lastErr;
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

    if (options.only) queue = AI_PROVIDERS[options.only] && provReady(options.only) && (!isVision || provVision(options.only)) ? [options.only] : [];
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
        if (e && (e.name === 'AbortError' || e.code === 'cancelled')) { var ce2 = new Error('Annulé'); ce2.code = 'cancelled'; throw ce2; }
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

  /* ============ Heuristiques & Contrôles ============ */
  function guessAuthor(t) {
    if (/madeby\.?\s*rosh|roshni\s+brooks/i.test(String(t || '').slice(0, 8000))) return 'Roshni Brooks';
    var ph = patHost(); if (ph) return ph.engine.guessAuthor(t);
    t = String(t || '').slice(0, 8000);
    var junk = /^(copyright|copyrights|copy|all|tous|toutes|droits?|rights?|reserved|r[eé]serv[eé]s?|pattern|patron|design|designs|www|http)(?![\p{L}])/iu;
    var cues = /(editor and designer|designed by|design by|designer|pattern by|created by|conçu par|créé par|modèle de|créatrice|créateur)\s*:?\s*/ig, m;
    while ((m = cues.exec(t))) {
      var rest = t.slice(m.index + m[0].length, m.index + m[0].length + 70);
      var n = rest.match(/^([A-ZÀ-Ý][\p{L}'’.-]+(?:[ \t]+[A-ZÀ-Ý][\p{L}'’.-]+){0,3})/u);
      if (n && !junk.test(n[1])) return n[1].trim().replace(/[.,;:]+$/, '');
    }
    var c = t.match(/©\s*(?:[Cc]opyright\s*)?(?:\d{4}\s*)?([A-ZÀ-Ý][\p{L}'’.-]+(?:[ \t]+[A-ZÀ-Ý][\p{L}'’.-]+){0,2})/u);
    return c && !junk.test(c[1]) ? c[1].trim() : '';
  }

  var GARMENT_RE = [
    [/cardigan|gilet\b/i, 'Cardigan'], [/sweater|pullover|jumper|\bpull\b/i, 'Pull'],
    [/\b(?:hat|beanie|bonnet)\b/i, 'Bonnet'], [/scarf|snood|[eé]charpe|cowl/i, 'Écharpe / snood'],
    [/shawl|ch[aâ]le/i, 'Châle'], [/\bsocks?\b|chaussettes/i, 'Chaussettes'],
    [/mittens?|gloves?|mitaines|gants/i, 'Mitaines / gants'], [/blanket|couverture|plaid/i, 'Couverture'],
    [/\bdress\b|\brobe\b/i, 'Robe'], [/\bskirt\b|\bjupe\b/i, 'Jupe'],
    [/\b(?:tee|t-?shirt)\b/i, 'Top / débardeur'],
    [/\b(?:trousers?|pants?|shorts?)\b|\bpantalon(?:s)?\b|\bshort\b/i, 'Pantalon / short'],
    [/\b(?:tank|top|d[eé]bardeur)\b/i, 'Top / débardeur'], [/\bvest\b/i, 'Gilet sans manches'],
    [/\bbag\b|\bsac\b/i, 'Sac']
  ];
  function guessGarment(t) {
    var ph = patHost(); if (ph) return ph.engine.guessGarment(t);
    t = String(t || '').slice(0, 4000);
    for (var i = 0; i < GARMENT_RE.length; i++) if (GARMENT_RE[i][0].test(t)) return GARMENT_RE[i][1];
    return '';
  }

  /* ============ Projets ============ */
  var PJ_STAGES = [['attente', 'En attente'], ['wip', 'WIP'], ['termine', 'Terminés']];
  var PJ_ONE = { attente: 'En attente', wip: 'WIP', termine: 'Terminé' };
  var pjTimer = null;
  /* dreamOS 4.6a : Projects devient l'autorité d'écriture de la LISTE des projets et de son enregistrement quand il est engagé
     (les champs d'un projet restent modifiés en mémoire par app.js : étape 4.6c ; les médias : 4.6b). Même principe que les autres modules :
     le magasin adopte ce tableau, l'écriture physique reste keep + miroir IndexedDB. Garde-fou : tests/jalon4_6a. */
  function projStore() {
    var h = projHost(); if (!h || !h.store) return null;
    if (h.store.list() !== S.projects) h.store.adopt(S.projects, function(arr) { keep('carnet.projects', arr); IDB.put('meta_projects', JSON.stringify(arr)).catch(function() {}); });
    return h.store;
  }
  function pjSettingSave(key, value) { var h = projHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function saveProjects() {
    // Sauvegarder une fiche ne constitue pas une reprise du tricot :
    // seules les actions de travail (chronomètre / rangs) réinitialisent l'inactivité.
    var st = projStore(); if (st) { st.save(); return; }
    keep('carnet.projects', S.projects);
    IDB.put('meta_projects', JSON.stringify(S.projects)).catch(function() {});
  }
  function saveProjectsQuiet() { saveProjects(); }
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
    me.forEdit = (btn && btn.closest && btn.closest('[data-pjedit]')) ? S.pjEdit : null;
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
      pjAud = { st: 'ready', blob: blob, ms: ms, url: URL.createObjectURL(blob), pid: me.pid, forEdit: me.forEdit }; render();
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
  function pjAudHtml(inEdit) {
    pjAudCheck();
    if (pjAud && !!pjAud.forEdit !== !!inEdit) return '<span class="dos-muted">Une note vocale est déjà en cours dans ' + (inEdit ? 'le brouillon d’une nouvelle entrée.' : 'la modification d’une entrée.') + '</span>';
    if (!pjAudSupported()) return '<span class="dos-muted">Les notes vocales ne sont pas disponibles sur cet appareil.</span>';
    var st = pjAud ? pjAud.st : 'idle', rec = st === 'rec' || st === 'req';
    if (st === 'ready') return '<div class="dos-aud" data-st="ready"><audio controls preload="metadata" src="' + esc(pjAud.url) + '" aria-label="Réécouter la note vocale"></audio><span class="dos-muted dos-num">' + pjAudFmt(pjAud.ms) + '</span>' +
      '<button type="button" class="dos-btn dos-btn--sm" data-act="pjAudRedo">Refaire</button><button type="button" class="dos-btn dos-btn--icon" data-act="pjAudDel" aria-label="Supprimer la note vocale">&#10005;</button></div>';
    return '<div class="dos-aud" data-st="' + (rec ? 'rec' : 'idle') + '"><button type="button" class="dos-btn dos-recbtn' + (rec ? ' is-rec' : '') + '" data-act="pjRecHold" aria-pressed="' + (rec ? 'true' : 'false') + '" aria-label="Maintenir pour enregistrer une note vocale">' +
      '<svg class="dos-recbtn__ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12h-2z"/></svg><span class="dos-recbtn__off">Maintenir pour parler</span><span class="dos-recbtn__on">Relâcher pour arrêter</span></button>' +
      '<span id="pjRecLive" class="dos-muted dos-num" aria-live="off"' + (rec ? '' : ' hidden') + '><span id="pjRecTime">0:00</span> / 2:00 max</span></div>';
  }
  /* J-04 : médias d'une entrée en cours de modification. Les retraits sont différés jusqu'à « Enregistrer » ; les photos ajoutées sont écrites tout de suite et annulées si on quitte. */
  function pjEditReset(discard) {
    if (discard) { (S.pjEditAdd || []).forEach(function(id) { pjmDiscard(id); }); if (pjAud && pjAud.forEdit) { if (pjAud.st === 'ready') pjAudClear(); else pjAudStop(true); } }
    S.pjEditAdd = []; S.pjEditDrop = {}; S.pjEditAudDrop = false; S.pjEditTx = null; S.pjEditTs = null;
  }
  document.addEventListener('input', function(e) { if (e.target.id === 'pjEditText') S.pjEditTx = e.target.value; else if (e.target.id === 'pjEditTs') S.pjEditTs = e.target.value; });
  function pjEditMediaHtml(en) {
    var drop = S.pjEditDrop || {}, add = S.pjEditAdd || [], h = '<div class="dos-stack"><span>Photos et note vocale</span>';
    var ph = (en.photos || []).concat(add);
    if (ph.length) h += '<div class="pjph">' + ph.map(function(id) {
      var off = !!drop[id];
      return '<span style="display:inline-flex;flex-direction:column;gap:4px;align-items:center;' + (off ? 'opacity:.4' : '') + '">' + blobImg(id, 'Photo') + '<button type="button" class="dos-btn dos-btn--sm" data-act="pjEditRmPh" data-id="' + esc(id) + '">' + (off ? 'Annuler le retrait' : 'Retirer') + '</button></span>';
    }).join('') + '</div>';
    if (en.audio && en.audio.id) h += S.pjEditAudDrop
      ? '<p class="sub">Note vocale retirée à l’enregistrement.</p><button type="button" class="dos-btn dos-btn--sm" data-act="pjEditRmAud">Annuler le retrait</button>'
      : pjAudEntryHtml(en) + '<button type="button" class="dos-btn dos-btn--sm" data-act="pjEditRmAud">Retirer la note vocale</button>';
    h += '<span class="dos-muted">' + (en.audio && en.audio.id && !S.pjEditAudDrop ? 'Nouvelle note vocale (remplace l’actuelle à l’enregistrement)' : 'Ajouter une note vocale') + '</span>' + pjAudHtml(true);
    h += '<label class="dos-btn dos-btn--sm" for="pjEditPhotos">Ajouter des photos</label><input id="pjEditPhotos" class="dos-sr-only" type="file" accept="image/*" multiple></div>';
    return h;
  }
  function pjAudEntryHtml(en) {
    if (!en || !en.audio || !en.audio.id) return '';
    var u = getBlobUrl(en.audio.id);
    return '<div class="dos-aud dos-aud--entry"><audio controls preload="none" aria-label="Note vocale"' + (u ? ' src="' + esc(u) + '"' : ' data-blob-id="' + esc(en.audio.id) + '"') + '></audio>' + (en.audio.ms ? '<span class="dos-muted dos-num">' + pjAudFmt(en.audio.ms) + '</span>' : '') + '</div>';
  }
  /* Enregistre la note prête (s'il y en a une) et la rattache à l'entrée. Renvoie false si l'écriture échoue. */
  async function pjAudAttach(entry) {
    pjAudCheck();
    if (!pjAud || pjAud.st !== 'ready' || pjAud.forEdit || !entry) return true;
    try { var id = pjmNewId('pja_'); await pjmSave(id, pjAud.blob); entry.audio = { id: id, ms: pjAud.ms }; pjAudClear(); return true; }
    catch (e) { toast('Note vocale impossible à enregistrer.'); return false; }
  }
  function pjAudCommit(pr) {
    pjAudCheck();
    var text = S.pjDraft.trim(), withAudio = !!(pjAud && pjAud.st === 'ready' && !pjAud.forEdit);
    if (!text && !withAudio) { toast('Écrivez une entrée ou enregistrez une note vocale d\'abord.'); return; }
    var e = pjAddEntry(pr, text, []);
    function done() { S.pjDraft = ''; saveProjects(); render(); }
    if (!withAudio) { done(); return; }   /* sans note vocale : strictement le comportement d'avant (synchrone) */
    pjAudAttach(e).then(function(ok) { if (ok) done(); else { pr.log = pr.log.filter(function(x) { return x !== e; }); saveProjects(); render(); } });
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
  function saveSoonPj() { clearTimeout(pjTimer); pjTimer = setTimeout(function() { pjTimer = null; saveProjects(); }, 500); }
  window.addEventListener('pagehide', function() { if (pjTimer) { clearTimeout(pjTimer); pjTimer = null; saveProjects(); } });
  function curPj() { return S.projects.find(function(x) { return x.id === S.curProj; }); }
  /* dreamOS 3.9 : le moteur pur de Projects (étape, fils et pelotes, plan de couleurs, notes, raisons WIP Island, dates) est délégué
     au module Projects quand il est engagé ; sinon code d'origine. Le projet concerné est toujours passé en paramètre. */
  function projHost() { var h = window.DreamOSProjectsHost; return h && h.enabled ? h : null; }
  function pjStageOf(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjStageOf(pr); return pr.stage === 'wip' || pr.stage === 'termine' ? pr.stage : 'attente'; }
  function patternOf(pr) { return pr.patternId ? S.patterns.find(function(p) { return p.id === pr.patternId; }) : null; }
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
  function blobImg(id, alt) {
    var url = getBlobUrl(id);
    if (url) return '<img alt="' + esc(alt) + '" loading="lazy" decoding="async" src="' + esc(url) + '">';
    return '<img alt="' + esc(alt) + '" loading="lazy" decoding="async" data-blob-id="' + esc(id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">';
  }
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
  var pjListLen = 0;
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
      '<div class="stack u-gap-4px"><button type="button" class="ptitle" data-act="openPj" data-id="' + esc(pr.id) + '">' + esc(pr.name || 'Sans nom') + '</button>' +
      (info.length ? '<span class="sub">' + info.join(' · ') + '</span>' : '') + (isIsland(pr) ? islandMiniTags(pr) : '') + '</div>' +
      '<div class="stack u-gap-6px-margin-top-6px">' + pjStageAction(pr) +
      (pjHasPdf(pr) ? '<button class="btn small" data-act="viewPdf" data-id="' + esc(pr.patternId) + '" data-pj="' + esc(pr.id) + '">Voir le PDF</button>' : '') +
      '</div></div></div>';
  }
  /* ===== Patch 182 : plusieurs modes d'affichage des projets (liste, grille, mosaïque, compact) ===== */
  var PJ_VIEWS = [['list', 'Liste', '☰'], ['grid', 'Grille', '▦'], ['mosaic', 'Mosaïque', '▥'], ['compact', 'Compact', '≡']];
  function pjViewMode() { var m = S.pjView; return S.pjRank || !PJ_VIEWS.some(function(x) { return x[0] === m; }) ? 'list' : m; }
  function pjGridCls() { return 'dos-pgrid dos-pv-' + pjViewMode(); }
  function pjMetaLine(pr, st) {
    var p = patternOf(pr), tot2 = pr.rowsTotal || 0, rw = pr.rows || 0, out = [];
    if (st === 'wip') out.push(tot2 > 0 ? 'Rang ' + rw + '/' + tot2 + ' · ' + Math.min(100, Math.round(rw / tot2 * 100)) + ' %' : 'Rang ' + rw);
    else if (st === 'termine') { if (ratingAvg(pr)) out.push('★ ' + ratingAvg(pr)); if (pr.stageAt && pr.stageAt.termine) out.push(new Date(pr.stageAt.termine).toLocaleDateString('fr-BE')); }
    else { var pt = pjPlannedTotal(pr); if (pt > 0) out.push('🧶 ' + pt + ' pelote' + (pt > 1 ? 's' : '')); }
    if (!out.length && p) out.push(esc(p.title));
    return out.join(' · ');
  }
  function pjActionBtn(pr, st, cls) {
    var pid = esc(pr.id), nm = esc(pr.name || 'ce projet');
    if (st === 'wip') return '<button type="button" class="' + cls + '" data-act="pjQuick" data-id="' + pid + '" aria-label="Ajouter un rang à ' + nm + '">+1</button>';
    if (st === 'attente') return '<button type="button" class="' + cls + '" data-act="pjStep" data-v="wip" data-id="' + pid + '" aria-label="Démarrer ' + nm + '">Démarrer</button>';
    return '';
  }
  function pjCardMode(pr, ix) {
    var mode = pjViewMode();
    if (mode === 'list') return pjCardHtml(pr, ix);
    var st = pjStageOf(pr), cid = pjCoverId(pr), p = patternOf(pr), pid = esc(pr.id);
    var key = esc(((pr.name || '') + ' ' + (p ? p.title : '')).toLowerCase());
    var hid = S.pjQ && ((pr.name || '') + ' ' + (p ? p.title : '')).toLowerCase().indexOf(S.pjQ.toLowerCase().trim()) < 0 ? ' hidden' : '';
    var stKey = st === 'attente' ? 'waiting' : st === 'wip' ? 'wip' : 'done';
    var tot2 = pr.rowsTotal || 0, pct = tot2 > 0 ? Math.min(100, Math.round((pr.rows || 0) / tot2 * 100)) : 0;
    var title = esc(pr.name || 'Sans nom'), rank = typeof ix === 'number' ? ix + 1 : 0;
    var img = cid ? blobImg(cid, pr.name) : '<span class="dos-muted">' + esc(String(pr.name || '?').charAt(0).toUpperCase()) + '</span>';
    var meter = st === 'wip' && tot2 > 0 ? '<span class="dos-meter" role="img" aria-label="Avancement ' + pct + ' %"><i style="width:' + pct + '%"></i></span>' : '';
    var head = ' data-pjq="' + key + '"' + hid + ' data-status="' + stKey + '"';
    if (mode === 'grid') {
      return '<article class="dos-panel dos-pvcard"' + head + '><button type="button" class="dos-pvcard__cover" data-act="openPj" data-id="' + pid + '" aria-label="Ouvrir ' + title + '">' + img + '<i class="dos-pcard__rank">' + (rank || '') + '</i></button>' +
        '<div class="dos-pvcard__body"><b class="dos-pvcard__title">' + title + '</b><span class="dos-muted">' + pjMetaLine(pr, st) + '</span>' + meter + pjActionBtn(pr, st, 'dos-btn dos-btn--primary dos-pvcard__act') + '</div></article>';
    }
    if (mode === 'mosaic') {
      return '<article class="dos-pvmos"' + head + '><button type="button" class="dos-pvmos__main" data-act="openPj" data-id="' + pid + '" aria-label="Ouvrir ' + title + '">' + (cid ? img : '<span class="dos-pvmos__ph">' + img + '</span>') +
        '<span class="dos-pvmos__cap"><b>' + title + '</b><small>' + pjMetaLine(pr, st) + '</small>' + (st === 'wip' && tot2 > 0 ? '<span class="dos-pvmos__bar"><i style="width:' + pct + '%"></i></span>' : '') + '</span></button>' +
        (st === 'wip' ? pjActionBtn(pr, st, 'dos-pvmos__quick') : '') + '</article>';
    }
    return '<article class="dos-panel dos-pvrow"' + head + '><button type="button" class="dos-pvrow__main" data-act="openPj" data-id="' + pid + '"><span class="dos-pvrow__thumb">' + img + '</span>' +
      '<span class="dos-pvrow__txt"><b>' + title + '</b><small class="dos-muted">' + pjMetaLine(pr, st) + '</small>' + meter + '</span></button>' + pjActionBtn(pr, st, 'dos-btn dos-pvrow__act') + '</article>';
  }
  function pjViewSwitchHtml() {
    var cur = pjViewMode();
    return '<div class="dos-pvswitch" role="group" aria-label="Affichage des projets">' + PJ_VIEWS.map(function(x) {
      return '<button type="button" class="dos-btn dos-btn--sm" data-act="pjView" data-v="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '"' + (S.pjRank ? ' disabled' : '') + '><span aria-hidden="true">' + x[2] + '</span> ' + x[1] + '</button>';
    }).join('') + '</div>';
  }
  /* ===== v32 : journal daté, fils multiples, statistiques configurables ===== */
  var PJ_STATS = [
    ['days', 'Jours depuis le début (ou date de fin)'],
    ['time', 'Temps tricoté au total'],
    ['rows', 'Rangs comptés'],
    ['skeins', 'Pelotes utilisées (bouton 🧶 à côté de chaque fil)']
  ];
  function statOn(k) { var st = S.ui && S.ui.stats; return !st || st[k] !== false; }
  function fmtEntryDate(ts) {
    var pjx = projHost(); if (pjx) return pjx.engine.fmtEntryDate(ts);
    var d = new Date(ts);
    return d.toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' });
  }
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
  function migratePjV32() {
    var ch = false;
    var chrono = S.projects.slice().sort(function(a, b) { return (a.created || 0) - (b.created || 0); }), n = 0;
    chrono.forEach(function(pr) {
      n++;
      if (!pr.seq) { pr.seq = n; ch = true; }
      if (!pr.name || pr.name === 'Nouveau projet') { pr.name = 'Projet ' + pr.seq; ch = true; }
    });
    S.projects.forEach(function(pr) {
      if (!Array.isArray(pr.log)) { pr.log = []; ch = true; }
      if (pr.notes && String(pr.notes).trim()) {
        pr.log.push({ id: 'e' + uid(), ts: pr.created || Date.now(), text: String(pr.notes).trim(), photos: [] });
        pr.log.sort(function(a, b) { return (b.ts || 0) - (a.ts || 0); });
        ch = true;
      }
      if ('notes' in pr) { delete pr.notes; ch = true; }
      if (!Array.isArray(pr.yarns)) { pjYarns(pr); ch = true; }
    });
    if (ch) saveProjects();
  }
  var SIZES_STD = [
    ['Adulte', ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL']],
    ['Enfant / bébé', ['Naissance', '1 mois', '3 mois', '6 mois', '12 mois', '18 mois', '2 ans', '3 ans', '4 ans', '6 ans', '8 ans', '10 ans', '12 ans', '14 ans']],
    ['Autre', ['Taille unique', 'Sur mesure']]
  ];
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
    return '<div class="fl"><span class="n">Fil</span><div class="stack u-gap-6px" id="yarnList">' + pjYarns(pr).map(yarnRowHtml).join('') + '</div>' +
      '<div class="stack u-gap-6px-align-items-flex-start"><button type="button" class="btn small" data-act="yarnAdd">+ Ajouter un fil</button>' +
      (statOn('skeins') ? '<span class="sub">Appuyez sur 🧶 à côté d\'un fil pour compter une pelote utilisée de plus.</span>' : '') + '</div></div>';
  }

  /* ===== v33 : WIP island ===== */
  /* Pour ajouter un animal : ajouter une ligne { id, name, img } (img = image en data: ou lien) */
  var ISLAND_ANIMALS = [
  { id: 'tortue', name: 'Tortue', img: 'assets/island/tortue.webp' },
  { id: 'tortue2', name: 'Tortue (banderole)', img: 'assets/island/tortue2.webp' },
  { id: 'narval', name: 'Narval', img: 'assets/island/narval.webp' },
  { id: 'poulpe', name: 'Poulpe', img: 'assets/island/poulpe.webp' },
  { id: 'etoile', name: 'Étoile de mer', img: 'assets/island/etoile.webp' },
  { id: 'mouton', name: 'Mouton', img: 'assets/island/mouton.webp' },
  { id: 'chat', name: 'Chat', img: 'assets/island/chat.webp' },
  { id: 'chien', name: 'Dalmatien', img: 'assets/island/chien.webp' },
  { id: 'chenille', name: 'Chenille', img: 'assets/island/chenille.webp' }
  ];
  /* WIP island masqué pour l'instant : tous les WIP restent dans la liste WIP, normalement. Les données (islandPin, raisons, réglages) ne sont ni modifiées ni supprimées. Remettre true pour le réactiver. */
  var ISLAND_VISIBLE = false;
  function islandCfg() { var c = S.ui && S.ui.island; return { on: ISLAND_VISIBLE && !!(c && c.on), months: Math.max(1, parseInt(c && c.months, 10) || 3), animal: (c && c.animal) || ISLAND_ANIMALS[0].id }; }
  function islandAnimal() { var id = islandCfg().animal; return ISLAND_ANIMALS.find(function(x) { return x.id === id; }) || ISLAND_ANIMALS[0]; }
  function pjLastTouch(pr) {
    var pjx = projHost(); if (pjx) return pjx.engine.pjLastTouch(pr);
    if (pr.timer && pr.timer.start) return Date.now();
    if (pr.devAge) return pr.devAge; // simulation de test des réglages
    var rowsAt=(pr.rts&&pr.rts.length)?pr.rts[pr.rts.length-1]:0;
    return Math.max(pr.workAt||0, rowsAt||0, (pr.stageAt&&pr.stageAt.wip)||0, pr.created||0);
  }
  function isIsland(pr) {
    var c = islandCfg();
    if (!c.on || pjStageOf(pr) !== 'wip') return false;
    // Une fois sur l'île, le projet y reste jusqu'à ce qu'il soit terminé.
    if (pr.islandPin || pr.islandSince) return true;
    if ((Date.now() - pjLastTouch(pr)) > c.months * 30.44 * 86400000) {
      pr.islandSince = pjLastTouch(pr) + c.months * 30.44 * 86400000;
      saveProjectsQuiet();
      return true;
    }
    return false;
  }
  /* Appelée juste avant qu'une modification fasse sortir un WIP de l'île : on garde la trace pour pouvoir le remettre */
  function islandExit(pr) {
    if (!ISLAND_VISIBLE) return;
    var was = isIsland(pr);
    pjExitIsland(pr, was);
    if (was) {
      toastAct('« ' + (pr.name || 'Sans nom') + ' » est sorti de WIP island.', 'Remettre sur l’île', 'islandBack', pr.id);
    }
  }
  function islandBackHtml(pr) {
    if (pjStageOf(pr) !== 'wip' || !islandCfg().on || isIsland(pr) || !pr.leftIsland || (Date.now() - pr.leftIsland) > 7 * 86400000) return '';
    return '<div class="note info"><div class="grow">Ce WIP vient de sortir de WIP island. Sorti sans faire exprès ?</div><button type="button" class="btn small" data-act="islandBack" data-id="' + esc(pr.id) + '">Remettre sur l’île</button></div>';
  }
  function pjStartTs(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjStartTs(pr); var t = (pr.stageAt && pr.stageAt.wip) || pr.created; return pr.devAge ? Math.min(t, pr.devAge) : t; }
  function islandFolderHtml(n) {
    var an = islandAnimal();
    return '<div class="island-entry"><button type="button" class="isl-folder" data-act="islandOpen" aria-label="Ouvrir le dossier WIP island : ' + n + ' projets"><img src="' + an.img + '" alt="' + esc(an.name) + '"><span class="sr-only">WIP island</span></button></div>';
  }
  var ISLAND_REASON_GROUPS = [
    ['Envie', [
      ['demotivated', 'Plus envie de le tricoter'], ['pattern', 'Le modèle ne me plaît plus'], ['colors', 'Les couleurs ne me plaisent plus'],
      ['newproj', 'Un autre projet est prioritaire'], ['boring', 'Trop répétitif'], ['pause', 'Pause volontaire']]],
    ['Technique', [
      ['modifications', 'À modifier'], ['mistake', 'Erreur à défaire'], ['gauge', 'Problème d’échantillon'],
      ['fit', 'La taille ne convient pas'], ['confusing', 'Patron difficile à suivre'], ['sleeve', 'Sleeve Island'], ['secondsock', 'Second sock syndrome']]],
    ['Matériel', [
      ['yarn', 'Manque de fil'], ['needles', 'Manque d’aiguilles'], ['buttons', 'J’attends boutons / accessoires']]],
    ['Vie', [
      ['time', 'Pas le temps en ce moment'], ['season', 'Pas la bonne saison'], ['lostnotes', 'Notes ou patron perdus'],
      ['finishing', 'Il ne reste que les finitions'], ['blocking', 'À bloquer / essayer'], ['gift', 'Cadeau sans urgence']]]
  ];
  var ISLAND_REASONS = [];
  ISLAND_REASON_GROUPS.forEach(function(g) { g[1].forEach(function(r) { ISLAND_REASONS.push(r); }); });
  function islandReasonLabel(id) { var pjx = projHost(); if (pjx) return pjx.engine.islandReasonLabel(id); var r = ISLAND_REASONS.find(function(x) { return x[0] === id; }); return r ? r[1] : ''; }
  function islandReasonList(pr) { var pjx = projHost(); if (pjx) return pjx.engine.islandReasonList(pr); return (Array.isArray(pr.islandReasons) ? pr.islandReasons : []).map(islandReasonLabel).filter(Boolean); }
  function islandChosenHtml(pr) {
    var ls = islandReasonList(pr);
    return ls.length ? ls.map(function(l) { return '<span class="chip mute">' + esc(l) + '</span>'; }).join('') : '<span class="sub">Aucune raison choisie</span>';
  }
  function islandMiniTags(pr) {
    var ls = islandReasonList(pr);
    if (!ls.length) return '';
    return '<div class="itags mini">' + ls.slice(0, 2).map(function(l) { return '<span class="chip mute">' + esc(l) + '</span>'; }).join('') + (ls.length > 2 ? '<span class="chip mute">+' + (ls.length - 2) + '</span>' : '') + '</div>';
  }
  function islandReasonsHtml(pr) {
    var chosen = Array.isArray(pr.islandReasons) ? pr.islandReasons : [], open = S.islandOpen === pr.id;
    return '<div class="card stack u-gap-8px"><div class="row"><h3 class="grow">Pourquoi sur l’île ?</h3>' +
      '<button type="button" class="btn small" data-act="islandReasonsToggle" data-id="' + esc(pr.id) + '">' + (open ? 'Fermer' : chosen.length ? 'Modifier' : 'Choisir') + '</button></div>' +
      '<div class="itags" id="islandChosen">' + islandChosenHtml(pr) + '</div>' +
      (open ? ISLAND_REASON_GROUPS.map(function(g) {
        return '<div class="igroup"><span class="sub">' + esc(g[0]) + '</span><div class="itags">' + g[1].map(function(r) {
          var on = chosen.indexOf(r[0]) >= 0;
          return '<label class="itag' + (on ? ' on' : '') + '"><input type="checkbox" data-island-reason="' + r[0] + '"' + (on ? ' checked' : '') + '><span>' + esc(r[1]) + '</span></label>';
        }).join('') + '</div></div>';
      }).join('') : '') + '</div>';
  }
  function islandNoteHtml(fresh) {
    if (!fresh.length) return '';
    var m = islandCfg().months;
    var t = fresh.length === 1 ? '« ' + esc(fresh[0].name || 'Sans nom') + ' » est parti sur l\'île 🏝️ : il n\'a pas bougé depuis ' + m + ' mois ou plus.' : fresh.length + ' WIP sont partis sur l\'île 🏝️ : ils n\'ont pas bougé depuis ' + m + ' mois ou plus.';
    return '<div class="note info u-margin-bottom-12px"><div class="grow">' + t + ' Retrouve-' + (fresh.length === 1 ? 'le' : 'les') + ' dans le dossier « WIP island ».</div><button class="btn small" data-act="islandAck">OK</button></div>';
  }
  function localInput(ts) {
    var d = new Date(ts), p = function(n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function yarnCountTxt(y) { var pjx = projHost(); if (pjx) return pjx.engine.yarnCountTxt(y); return (y.used || 0) + (y.planned > 0 ? ' / ' + y.planned : ''); }
  function pjSkeinsTxt(pr) { var pjx = projHost(); if (pjx) return pjx.engine.pjSkeinsTxt(pr); var pl = pjYarns(pr).reduce(function(t, y) { return t + (y.planned || 0); }, 0); return pjSkeins(pr) + (pl > 0 ? ' / ' + pl : ''); }

  /* ===== Chronomètre ===== */
  /* dreamOS 3.5 : logique du chronomètre et du compteur déléguée au module Tools quand il est engagé ; sinon code d'origine. */
  function toolsHost() { var h = window.DreamOSToolsHost; return h && h.enabled ? h : null; }
  function toolsCtx() {
    return {
      projects: S.projects, stageOf: pjStageOf,
      startProject: function(x) { setPjStage(x, 'wip'); },
      onGoalReached: function(t) { toast('Objectif de ' + t + ' rangs atteint 🎉 Vos rangs restent comptés.'); }
    };
  }
  function tmLogMs(en) {
    var th = toolsHost(); if (th) return th.stopwatch.logMs(en);
    if (en && typeof en.ms === 'number') return en.ms;
    var m = /^Temps tricoté : (\d+):(\d\d):(\d\d)/.exec((en && en.text) || '');
    return m ? ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 : 0;
  }
  /* Patch 187 : un chrono par partie. pr.timer = chrono affiché (pr.part), pr.chronos = temps des autres. */
  var TM_MAIN = 'Tout le projet', TM_PARTS = [TM_MAIN, 'Corps', 'Manches', 'Col'];
  function tmPart(pr) { return pr.part || TM_MAIN; }
  function tmOthers(pr) { var t = 0, c = pr.chronos || {}; Object.keys(c).forEach(function(k) { if (k !== tmPart(pr)) t += c[k] || 0; }); return t; }
  function tmSelect(pr, name) {
    name = String(name || '').trim().slice(0, 30); if (!name || name === tmPart(pr)) return;
    pjEnsureTimer(pr);
    var run = !!pr.timer.start, c = pr.chronos || (pr.chronos = {});
    c[tmPart(pr)] = tmMs(pr);
    pr.part = name; pr.timer = { acc: c[name] || 0, start: run ? Date.now() : 0 };
    delete c[name];
    saveProjects(); render();
  }
  function tmTotal(pr) { return tmOthers(pr) + tmTotalCur(pr); }
  function tmTotalCur(pr) { var th = toolsHost(); if (th) return th.stopwatch.total(pr); var t = tmMs(pr); (pr.log || []).forEach(function(en) { t += tmLogMs(en); }); return t; }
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
  /* Dernier signe d'activité depuis le démarrage du chrono : dernier rang compté ou dernière entrée du journal */
  function tmLastAct(pr) {
    var s = (pr.timer && pr.timer.start) || 0, best = 0, now = Date.now();
    [pr.lastRowAt, pr.log && pr.log[0] && pr.log[0].ts].forEach(function(t) { if (t && t > s && t <= now && t > best) best = t; });
    return best;
  }
  function tmWhen(t) {
    var d = new Date(t), hm = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === new Date().toDateString() ? hm : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' à ' + hm;
  }
  function tmBar() {
    var r = S.projects.filter(function(x) { return x.timer && x.timer.start; })[0];
    if (!r || (S.tab === 'pjd' && S.curProj === r.id)) return '';
    return '<div class="tbar"><button class="btn small nm" data-act="openPj" data-id="' + esc(r.id) + '">⏱ ' + esc(r.name) + '</button><span class="num" data-timer="' + esc(r.id) + '">' + tmFmt(tmMs(r)) + '</span><button class="btn small primary" data-act="tmToggle" data-id="' + esc(r.id) + '">Pause</button></div>';
  }
  setInterval(function() {
    document.querySelectorAll('[data-timer]').forEach(function(el) {
      var pr = S.projects.find(function(x) { return x.id === el.dataset.timer; });
      if (pr) el.textContent = tmFmt(tmMs(pr));
    });
    document.querySelectorAll('[data-tmtot]').forEach(function(el) {
      var pr = S.projects.find(function(x) { return x.id === el.dataset.tmtot; });
      if (pr) el.textContent = tmShort(tmTotal(pr));
    });
  }, 1000);

  /* ===== Aiguilles ===== */
  var NEEDLES = ['2 mm', '2.25 mm', '2.5 mm', '2.75 mm', '3 mm', '3.25 mm', '3.5 mm', '3.75 mm', '4 mm', '4.5 mm', '5 mm', '5.5 mm', '6 mm', '6.5 mm', '7 mm', '8 mm', '9 mm', '10 mm', '12 mm', '15 mm'];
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
        '<div class="' + pjGridCls() + '">' + isl.map(function(x, i) { return pjCardMode(x, i); }).join('') + '</div>';
    }
    var list = st === 'wip' ? all.filter(function(x) { return !isIsland(x); }) : all;
    pjListLen = list.length; var cards, setsHtml = '';
    if (st === 'wip' && !S.pjRank) { var gr = setGroups(list), ixc = { n: 0 }; setsHtml = setSectionsHtml(gr.sets, ixc); cards = gr.rest.map(function(x) { return kxSetSel(x, pjCardMode(x, ixc.n++)); }).join(''); }
    else cards = list.map(function(x, i) { return pjCardMode(x, i); }).join('');
    return '<header class="dos-pagehead dos-row dos-between"><div><h1 class="dos-h1">Mes projets</h1><p class="dos-muted">Vos tricots, avec leurs compteurs et leur journal.</p> </div><span class="dos-row"><button type="button" class="dos-btn" data-act="pjRank" aria-pressed="' + !!S.pjRank + '">' + (S.pjRank ? 'OK' : 'Classer') + '</button>' + (st === 'wip' && list.length > 1 ? '<button type="button" class="dos-btn" data-act="kxSetMode" aria-pressed="' + !!KX.setMode + '">Lier en set</button>' : '') + '<button type="button" class="dos-btn dos-btn--primary" data-act="newPj">Nouveau projet</button></span></header>' +
      (S.pjRank ? '<p class="dos-muted">Classez vos projets par priorité : le 1 passe en premier.</p>' : '') +
      '<input type="search" class="dos-input dos-pjsearch" id="pjSearch" placeholder="Rechercher un projet" aria-label="Rechercher un projet" value="' + esc(S.pjQ || '') + '">' +
      '<div class="dos-seg dos-seg--one dos-spaced" role="group" aria-label="État des projets">' + PJ_STAGES.map(function(x) {
        var n = S.projects.filter(function(p) { return pjStageOf(p) === x[0]; }).length;
        return '<button type="button" data-act="pjStage" data-v="' + x[0] + '" data-status="' + (x[0] === 'attente' ? 'waiting' : x[0] === 'wip' ? 'wip' : 'done') + '" aria-pressed="' + (st === x[0]) + '">' + esc(STAGE_ONE[x[0]]) + ' (' + n + ')</button>'; }).join('') + '</div>' + pjViewSwitchHtml() +
      (st === 'wip' && KX.setMode ? setPanelHtml(list) : '') +
      (st === 'wip' ? islandNoteHtml(isl.filter(function(x) { return !x.islandSeen; })) : '') +
      (st === 'wip' && isl.length ? islandFolderHtml(isl.length) : '') +
      setsHtml + (cards ? '<div class="' + pjGridCls() + '">' + cards + '</div>' : setsHtml ? '' :
        '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">' + esc(empty[st]) + '</p><button type="button" class="dos-btn dos-btn--primary" data-act="newPj">+ Nouveau projet</button></div>');
    
  }
  /* ===== Projets terminés : infos figées + notes en étoiles ===== */
  var RATING_KEYS = [
    ['pattern', 'Le patron', 'Clair, agréable à suivre'],
    ['yarn', 'Le fil', 'Toucher, rendu, tenue'],
    ['result', 'Le résultat final', 'Est-ce que j’adore le tricot fini ?'],
    ['fit', 'La coupe / la taille', 'Va-t-il bien ?'],
    ['comfort', 'Le confort au porté', 'Je le mets souvent ?'],
    ['difficulty', 'La difficulté ressentie', '1 = facile, 5 = très difficile']
  ];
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
    return '<div class="fl"><span class="n">Fil</span>' + (ys.length ? '<div class="stack u-gap-6px">' + ys.map(function(y) {
      var hex = /^#[0-9a-f]{6}$/i.test(y.hex || '') ? y.hex : '', det = [y.brand, y.color].filter(Boolean).join(' · ');
      return '<div class="ro yro">' + (hex ? '<i class="cdot" style="background:' + hex + '"></i>' : '') + '<span class="grow">' + esc(y.name || 'Fil sans nom') + (det ? ' <span class="sub">· ' + esc(det) + '</span>' : '') + '</span>' + (y.used ? '<span class="sub">🧶 ' + yarnCountTxt(y) + '</span>' : '') + '</div>';
    }).join('') + '</div>' : '<div class="ro">—</div>') + '</div>';
  }

  /* ===== Couleurs de fil : on choisit au lieu d'écrire ===== */
  var YARN_COLORS = [
    ['Blanc', '#ffffff'], ['Écru', '#f1e9d8'], ['Crème', '#f7ecc9'], ['Beige', '#d9c3a0'], ['Camel', '#b98a55'], ['Marron', '#7b5233'], ['Chocolat', '#4b3022'],
    ['Gris perle', '#cfd3d6'], ['Gris', '#8c9096'], ['Anthracite', '#3d4147'], ['Noir', '#1a1a1a'],
    ['Rose pâle', '#f5d3dc'], ['Rose poudré', '#e3a9b8'], ['Rose vif', '#e0507f'], ['Fuchsia', '#b8236b'], ['Corail', '#ee7d6b'], ['Rouge', '#c62d2d'], ['Bordeaux', '#7a1f2e'],
    ['Orange', '#ec8a2d'], ['Moutarde', '#d6a21f'], ['Jaune', '#f2d43c'],
    ['Vert menthe', '#b9e0c4'], ['Vert sauge', '#9fb59a'], ['Vert', '#4f9a5a'], ['Vert sapin', '#25523b'], ['Kaki', '#7a7a45'],
    ['Turquoise', '#3fb5b0'], ['Bleu ciel', '#a9d2ee'], ['Bleu', '#3d78c4'], ['Bleu marine', '#1f2f5c'],
    ['Lavande', '#c4b2e0'], ['Violet', '#7a4fa8'], ['Prune', '#52284f']
  ];
  function colorNameFromHex(hex) {
    var pjx = projHost(); if (pjx) return pjx.engine.colorNameFromHex(hex);
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '';
    var n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, best = '', bd = 1e9;
    YARN_COLORS.forEach(function(c) {
      var q = parseInt(c[1].slice(1), 16), d = Math.pow(r - ((q >> 16) & 255), 2) + Math.pow(g - ((q >> 8) & 255), 2) + Math.pow(b - (q & 255), 2);
      if (d < bd) { bd = d; best = c[0]; }
    });
    return best;
  }
  function colorBtnHtml(key, c, kind) { return dz(colorBtnHtmlRaw(key, c, kind)); }
  function colorBtnHtmlRaw(key, c, kind) {
    var hex = /^#[0-9a-f]{6}$/i.test(c.hex || '') ? c.hex : '', nm = (kind === 'y' ? c.color : c.name) || (hex ? colorNameFromHex(hex) : '');
    return '<button type="button" class="ccbtn" data-act="colorOpen" data-key="' + esc(key) + '" data-cbtn="' + esc(key) + '" aria-label="Choisir la couleur du fil">' +
      '<i class="cdot' + (hex ? '' : ' none') + '"' + (hex ? ' style="background:' + hex + '"' : '') + '></i><span data-cname>' + esc(nm || 'Choisir la couleur') + '</span></button>';
  }
  function colorPalHtml(key, hex) { return dz(colorPalHtmlRaw(key, hex)); }
  function colorPalHtmlRaw(key, hex) {
    var cur = String(hex || '').toLowerCase();
    return '<div class="cgrid">' + YARN_COLORS.map(function(c) {
      return '<button type="button" class="cswatch' + (cur === c[1] ? ' on' : '') + '" style="background:' + c[1] + '" data-act="colorSet" data-key="' + esc(key) + '" data-hex="' + c[1] + '" data-name="' + esc(c[0]) + '" title="' + esc(c[0]) + '" aria-label="' + esc(c[0]) + '"></button>';
    }).join('') + '<label class="cswatch cmore" title="Autre couleur">+<input type="color" data-colorpick="' + esc(key) + '" value="' + (/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#d99eae') + '" aria-label="Autre couleur"></label></div>';
  }
  function colorTarget(pr, key) {
    var pjx = projHost(); if (pjx) return pjx.engine.colorTarget(pr, key);
    var k = String(key).split(':');
    if (k[0] === 'y') return pjYarns(pr).find(function(x) { return x.id === k[1]; });
    return (pr.plannedColors || []).find(function(x) { return x.id === k[1]; });
  }
  function colorSet(key, hex, name) {
    var pr = curPj(), c = pr && colorTarget(pr, key);
    if (!c) return;
    c.hex = hex;
    if (String(key).charAt(0) === 'y') c.color = name; else c.name = name;
    document.querySelectorAll('[data-cbtn="' + key + '"]').forEach(function(btn) {
      var d = btn.querySelector('.cdot, .dos-cdot'), s = btn.querySelector('[data-cname]');
      if (d) { d.style.background = hex; d.classList.remove('none'); d.classList.remove('dos-none'); }
      if (s) s.textContent = name;
    });
    saveSoonPj();
  }
  function colorPalClose() { document.querySelectorAll('.cpal, .dos-cpal').forEach(function(el) { el.hidden = true; el.innerHTML = ''; }); }

  /* ===== Inspiration d'un projet (tableau façon Pinterest) ===== */
  function inspoItems(pr) {
    pjEnsureInspo(pr);
    return pr.inspo.map(function(e) {
      if (e.ideaId) {
        var it = S.ideas.find(function(x) { return x.id === e.ideaId; });
        return it ? { e: e, mediaId: it.mediaId, mediaType: it.mediaType, title: it.title, note: it.note } : null;
      }
      return { e: e, mediaId: e.mediaId, mediaType: e.mediaType || 'image', title: '', note: '' };
    }).filter(Boolean);
  }
  function inspoAddIdeas(pr, ids) {
    pjEnsureInspo(pr);
    var n = 0;
    ids.forEach(function(id) {
      if (!S.ideas.some(function(x) { return x.id === id; })) return;
      if (pr.inspo.some(function(e) { return e.ideaId === id; })) return;
      pjAddInspoIdea(pr, id); n++;
    });
    return n;
  }
  function inspoMediaTag(mediaId, type, alt) {
    if (!mediaId) return '';
    if (type === 'video') {
      var u = getBlobUrl(mediaId);
      return u ? '<video controls playsinline src="' + esc(u) + '"></video>' : '<video controls playsinline data-blob-id="' + esc(mediaId) + '"></video>';
    }
    return '<button type="button" class="inspo-img" data-act="lightbox" data-id="' + esc(mediaId) + '" aria-label="Voir en plein écran">' + blobImg(mediaId, alt || 'Inspiration') + '</button>';
  }
  function inspoHtml(pr) { return dz(inspoHtmlRaw(pr)); }
  function inspoHtmlRaw(pr) {
    var items = inspoItems(pr);
    return '<div class="card stack"><div class="row"><h3 class="grow">Inspiration</h3>' + (items.length ? '<span class="chip mute num">' + items.length + '</span>' : '') + '</div>' +
      '<div class="row"><label class="btn small primary" for="inspoAddPh">+ Photos</label><input id="inspoAddPh" type="file" accept="image/*" multiple>' +
      '<button type="button" class="btn small" data-act="inspoFromIdeas">+ Depuis mes idées</button></div>' +
      (items.length ? '<div class="masonry masonry-sm">' + items.map(function(it) {
        return '<div class="pin inspo-pin">' + inspoMediaTag(it.mediaId, it.mediaType, it.title) +
          '<button type="button" class="pin-x" data-act="inspoDel" data-id="' + esc(it.e.id) + '" aria-label="Retirer de l’inspiration">&#10005;</button>' +
          ((it.title || (!it.mediaId && it.note)) ? '<div class="pin-body">' + (it.title ? '<h3>' + esc(it.title) + '</h3>' : '') + (!it.mediaId && it.note ? '<p class="sub u-color-var-ink">' + esc(it.note) + '</p>' : '') + '</div>' : '') + '</div>';
      }).join('') + '</div>' : '<p class="sub">Ajoutez des photos d’inspiration ou piochez dans vos idées : elles s’afficheront ici en tableau.</p>') + '</div>';
  }
  function inspoBannerHtml() { return dz(inspoBannerRaw()); }
  function inspoBannerRaw() {
    if (!S.inspoTarget) return '';
    var p = S.projects.find(function(x) { return x.id === S.inspoTarget; });
    if (!p) { S.inspoTarget = null; return ''; }
    return '<div class="note info">Touchez les épingles à ajouter à l’inspiration de « ' + esc(p.name || 'Sans nom') + ' ». Elles resteront aussi dans vos idées.</div>';
  }
  function inspoPickBarHtml(n) {
    var dis = n ? '' : ' disabled';
    return '<div class="selbar"><div class="row"><b class="grow">' + n + ' sélectionnée' + (n > 1 ? 's' : '') + '</b><button class="btn small" data-act="pinPickAll">Tout</button><button class="btn small" data-act="pinPickNone">Aucune</button></div>' +
      '<div class="row u-flex-wrap-nowrap"><button class="btn grow" data-act="inspoPickCancel">Annuler</button><button class="btn primary grow" data-act="inspoPickDone"' + dis + '>Ajouter au projet</button></div></div>';
  }
  function inspoSendRowHtml(dis) {
    var att = S.projects.filter(function(x) { return pjStageOf(x) === 'attente'; });
    if (!att.length) return '';
    return '<div class="row u-flex-wrap-nowrap"><select class="in grow" id="bulkProj" aria-label="Projet en attente">' + att.map(function(p) { return '<option value="' + esc(p.id) + '">' + esc(p.name || 'Sans nom') + '</option>'; }).join('') +
      '</select><button class="btn small" data-act="pinBulk" data-v="toproj"' + dis + '>Vers ce projet</button></div>';
  }
  function inspoChipsFor(ideaId) {
    var names = S.projects.filter(function(pr) { return (pr.inspo || []).some(function(e) { return e.ideaId === ideaId; }); }).map(function(pr) { return pr.name || 'Sans nom'; });
    return names.length ? '<div class="chips">' + names.map(function(n) { return '<span class="chip mute">📌 ' + esc(n) + '</span>'; }).join('') + '</div>' : '';
  }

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
      (ms.length?'<div class="stack u-gap-6px">'+ms.map(function(m){return '<div class="row card u-padding-8px-10px"><b class="num">Rang '+esc(m.row)+'</b><span class="grow">'+esc(m.label||'Repère')+'</span><button class="btn small" data-act="stitchDel" data-id="'+esc(pr.id)+'" data-mid="'+esc(m.id)+'" aria-label="Supprimer le marqueur">✕</button></div>';}).join('')+'</div>':'<span class="sub">Aucun marqueur pour le moment.</span>')+'</div>';
  }

  function tmPartsHtml(pr) {
    var cur = tmPart(pr), c = pr.chronos || {}, names = TM_PARTS.slice();
    Object.keys(c).concat(cur).forEach(function(k) { if (names.indexOf(k) < 0) names.push(k); });
    return '<div class="dos-row dos-wrap">' + names.map(function(k) {
      var ms = k === cur ? tmMs(pr) : c[k] || 0;
      return '<button type="button" class="dos-btn dos-btn--sm' + (k === cur ? ' dos-btn--primary' : '') + '" data-act="kxTmPart" data-v="' + esc(k) + '" aria-pressed="' + (k === cur) + '">' + esc(k) + (ms >= 60000 ? ' · ' + tmShort(ms) : '') + '</button>';
    }).join('') + '</div><div class="row"><input class="in grow" id="tmNew" maxlength="30" placeholder="Autre (ex. Capuche)" aria-label="Nom du nouveau chrono"><button type="button" class="btn small" data-act="kxTmAdd">Créer</button></div>';
  }
  function pjTimerCardHtml(pr) {
    var run = !!(pr.timer && pr.timer.start), tms = tmMs(pr);
    return '<div class="card stack"><h3>Chrono · ' + esc(tmPart(pr)) + '</h3>' + tmPartsHtml(pr) + '<div class="timer-big" data-timer="' + esc(pr.id) + '">' + tmFmt(tms) + '</div>' +
      '<div class="row"><button class="btn primary grow" data-act="tmToggle" data-id="' + esc(pr.id) + '">' + (run ? 'Pause' : (tms > 0 ? 'Reprendre' : 'Démarrer')) + '</button><button type="button" class="dos-btn dos-btn--sm" data-act="tmFix" data-id="' + esc(pr.id) + '">Corriger</button>' +
      '<button class="btn" data-act="tmLog">Ajouter au journal</button><button class="btn small" data-act="tmReset">Remettre à 0</button></div>' +
      '<span class="sub">Il continue de tourner même si vous changez de page.</span></div>';
  }
  /* Choix du patron : liste déroulante avec une case de recherche en première ligne */
  function patPickHtml(pr, pats) { return dz(patPickHtmlRaw(pr, pats)); }
  function patPickHtmlRaw(pr, pats) {
    var cur = pats.find(function(x) { return x.id === pr.patternId; });
    function opt(id, label, key) {
      return '<button type="button" class="patpick-opt' + ((pr.patternId || '') === id ? ' on' : '') + '" role="option" data-act="patPickSet" data-id="' + esc(id) + '" data-k="' + esc(key) + '">' + esc(label) + '</button>';
    }
    return '<div class="fl patpick" id="patPick"><span class="n">Patron lié</span>' +
      '<button type="button" class="in patpick-btn" data-act="patPickOpen" aria-haspopup="listbox" aria-expanded="false"><span class="patpick-cur">' + esc(cur ? cur.title : '— Aucun —') + '</span><span aria-hidden="true">▾</span></button>' +
      '<div class="patpick-pop" hidden><input class="in" type="search" id="patPickQ" placeholder="Rechercher un patron…" autocomplete="off" autocapitalize="none" aria-label="Rechercher un patron">' +
      '<div class="patpick-list" role="listbox">' + opt('', '— Aucun —', '') +
      pats.map(function(x) { return opt(x.id, x.title, gkey((x.title || '') + ' ' + ((x.f && x.f.designer) || ''))); }).join('') +
      '<div class="sub patpick-none" hidden>Aucun patron ne correspond.</div></div></div></div>';
  }
  function patPickFilter(q) {
    var k = gkey(q), root = document.getElementById('patPick'), n = 0;
    if (!root) return;
    root.querySelectorAll('.patpick-opt, .dos-patpick__opt').forEach(function(b) {
      var show = !k || b.dataset.id === '' || (b.dataset.k || '').indexOf(k) >= 0;
      b.hidden = !show; if (show && b.dataset.id !== '') n++;
    });
    var none = root.querySelector('.patpick-none, .dos-patpick__none'); if (none) none.hidden = !(k && !n);
  }
  function patPickClose() {
    var root = document.getElementById('patPick'); if (!root) return;
    var pop = root.querySelector('.patpick-pop, .dos-patpick__pop'), btn = root.querySelector('.patpick-btn, .dos-patpick__btn');
    if (pop) pop.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false');
  }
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
  /* Patch 142 : sélecteur de taille à onglets (Patron / Lettres / Numéros / Âge / Autre) + saisie libre, sur toute la largeur de la carte */
  var PJ_SZ = [
    ['abc', 'Lettres', ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL']],
    ['num', 'Numéros', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']],
    ['age', 'Âge', ['Naissance', '1 mois', '3 mois', '6 mois', '12 mois', '18 mois', '2 ans', '3 ans', '4 ans', '6 ans', '8 ans', '10 ans', '12 ans', '14 ans']],
    ['aut', 'Autre', ['Taille unique', 'Sur mesure']]
  ];
  var SZ_ALIAS = { XXL: '2XL', XXXL: '3XL', XXXXL: '4XL', XXXXXL: '5XL' };
  function szNorm(z) { var u = String(z == null ? '' : z).trim().toUpperCase(); return SZ_ALIAS[u] || u; }
  function pjSizeChips(pr, p) {
    var cur = pr.size || '', cn = szNorm(cur), ps = (p && p.f && p.f.sizes && p.f.sizes.length) ? p.f.sizes.slice() : null;
    var grps = (ps ? [['pat', 'Patron', ps]] : []).concat(PJ_SZ), gi = -1, has = function(x) { return x[2].some(function(z) { return szNorm(z) === cn; }); };
    S.pjSzGrp = S.pjSzGrp || {};
    grps.forEach(function(x, i) { if (x[0] === S.pjSzGrp[pr.id]) gi = i; });
    if (gi < 0 && cn) grps.forEach(function(x, i) { if (gi < 0 && has(x)) gi = i; });
    if (gi < 0 && cn) grps.forEach(function(x, i) { if (x[0] === 'aut') gi = i; });
    if (gi < 0) gi = 0;
    var g = grps[gi], list = g[2].slice();
    if (cur && g[0] === 'aut' && !list.some(function(z) { return szNorm(z) === cn; })) list.unshift(cur);
    return '<div class="dos-pjsz"><div class="dos-pjsz__head"><span class="dos-label">Taille tricotée</span>' + (cur ? '<b class="dos-pjsz__cur">' + esc(cur) + '</b>' : '<span class="dos-muted">à choisir</span>') + '</div>' +
      '<div class="dos-pjsz__grp" role="tablist" aria-label="Type de taille">' + grps.map(function(x, i) { return '<button type="button" role="tab" data-act="pjSzGrp" data-v="' + x[0] + '" aria-selected="' + (i === gi) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="dos-szs' + (g[0] === 'age' || g[0] === 'aut' ? ' dos-szs--wide' : '') + '">' + list.map(function(z) {
        return '<button type="button" class="dos-btn dos-szbtn" data-act="pjSize" data-v="' + esc(z) + '" aria-pressed="' + (szNorm(z) === cn) + '">' + esc(z) + '</button>'; }).join('') + '</div>' +
      (g[0] === 'aut' ? '<div class="dos-pjsz__free"><input class="dos-input" id="pjSzFree" type="text" maxlength="16" placeholder="Autre (ex. 38, 4-5 ans…)" aria-label="Taille personnalisée"><button type="button" class="dos-btn" data-act="pjSizeFree">OK</button></div>' : '') + '</div>';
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
    if (S.defiOpen) { if (DLG) return; el.dataset.pj = '1'; el.innerHTML = dz('<div class="box dos-pjpop" role="dialog" aria-modal="true" aria-label="Défi tricot">' + defiHtml() + '<button type="button" class="btn" data-act="kxDefiClose">Fermer</button></div>'); el.hidden = false; return; }
    if (!pr) { S.pjPop = ''; if (el.dataset.pj) { delete el.dataset.pj; el.hidden = true; el.innerHTML = ''; } return; }
    el.dataset.pj = '1';
    var title = k === 'cover' ? 'Photo de couverture' : k === 'timer' ? 'Chronomètre' : 'Compteurs';
    var body = k === 'cover' ? pjCoverCardHtml(pr) : k === 'timer' ? pjTimerCardHtml(pr) : '<div class="card stack"><h3>Compteurs</h3>' + pjCounterBodyHtml(pr) + '</div>';
    el.innerHTML = dz('<div class="box dos-pjpop" role="dialog" aria-modal="true" aria-label="' + title + '">' + body + '<button type="button" class="btn" data-act="kxPjPopClose">Fermer</button></div>');
    el.hidden = false;
  }
  /* Tableur → formulaire (tableur.js, chargé à la demande) */
  var XLS_AUTHOR_RE = /roshni|madeby\.?\s*rosh|rosh\s*brooks/i;
  function xlsAuthorOf(p) { return !!(p && XLS_AUTHOR_RE.test([p.f && p.f.designer, p.title, String(p.raw || '').slice(0, 3000)].join(' '))); }
  function xlsHost() {
    return { S: S, esc: esc, toast: toast, render: render, saveBlob: saveBlob, loadBlob: loadBlob, delBlob: function(id) { blobs.delete(id); return IDB.del(id); }, needZip: needZip, askConfirm: askConfirm,
      saveProjects: saveProjects, savePattern: function(p) { saveSoon(p); }, hasPdf: function(p) { return !!(pdfs.has(p.id) || (p.source && p.source.pdf)); } };
  }
  function xlsOpen(pid, pj) {
    var go = function() { window.knTableur.open(xlsHost(), pid, pj); };
    if (window.knTableur && window.knTableur.open) { go(); return; }
    toast('Ouverture du tableur…');
    var sc = document.createElement('script'); sc.src = 'tableur.js'; sc.onload = go; sc.onerror = function() { toast('Module indisponible, réessaie.'); }; document.head.appendChild(sc);
  }
  /* Exporter un lot de patrons pour les envoyer à Claude (zip : PDF + texte + rapport de lecture) */
  function cpInfoText() {
    var sel = S.cpSel || {}, n = 0, sz = 0, unk = 0;
    S.patterns.forEach(function(p) { if (!sel[p.id]) return; n++; if (S.cpPdf) { if (p.source && p.source.size) sz += p.source.size; else if (p.source && p.source.pdf) unk++; } });
    if (!n) return 'Aucun patron coché.';
    return n + ' patron(s) · ' + (S.cpPdf ? 'avec PDF : environ ' + (Math.round(sz / 104857.6) / 10) + ' Mo' + (unk ? ' + ' + unk + ' PDF de taille inconnue' : '') : 'texte seul : très léger (quelques Ko)');
  }
  function cpCardHtml() {
    var list = S.patterns.slice().sort(function(a, b) { return String(a.title).localeCompare(String(b.title), 'fr'); });
    if (!list.length) return '';
    var sel = S.cpSel || {};
    return '<details class="dos-panel dos-cp"' + (S.cpOpen ? ' open' : '') + '><summary class="dos-panel__head"><h2 class="dos-h3">Exporter des patrons pour Claude</h2></summary><div class="dos-panel__body">' +
      '<p class="dos-muted">Par défaut, le zip ne contient que le texte des patrons et un rapport de lecture (gauge, tailles, passages compris ou non) : c’est léger et ça suffit pour améliorer l’outil. Coche « Inclure les PDF » seulement si je te le demande.</p>' +
      '<label class="dos-cp-row"><input type="checkbox" data-cppdf="1"' + (S.cpPdf ? ' checked' : '') + '> <span>Inclure les PDF (plus lourd)</span></label>' +
      '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="cpAll">Tout cocher / décocher</button><button type="button" class="dos-btn dos-btn--primary" data-act="cpMake">Créer le zip</button></div>' +
      '<p class="dos-muted" data-cpinfo>' + esc(cpInfoText()) + '</p>' +
      '<div class="dos-cp-list">' + list.map(function(p) { var has = !!(p.source && p.source.pdf);
        return '<label class="dos-cp-row"><input type="checkbox" data-cp="' + esc(p.id) + '"' + (sel[p.id] ? ' checked' : '') + '> <span>' + esc(p.title) + (has ? '' : ' <i class="dos-muted">(sans PDF)</i>') + '</span></label>'; }).join('') + '</div></div></details>';
  }
  if (!window.__cpInit) {
    window.__cpInit = true;
    document.addEventListener('change', function(e) {
      var el = e.target; if (!el || !el.dataset) return;
      if (el.dataset.cp) { S.cpSel = S.cpSel || {}; S.cpSel[el.dataset.cp] = el.checked; }
      else if (el.dataset.cppdf) { S.cpPdf = el.checked; }
      else return;
      var inf = document.querySelector('[data-cpinfo]'); if (inf) inf.textContent = cpInfoText();
    });
    document.addEventListener('toggle', function(e) { if (e.target && e.target.classList && e.target.classList.contains('dos-cp')) S.cpOpen = e.target.open; }, true);
  }
  function cpName(s) { return String(s || 'patron').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'patron'; }
  async function cpMake() {
    var ids = S.patterns.filter(function(p) { return S.cpSel && S.cpSel[p.id]; }).map(function(p) { return p.id; });
    if (!ids.length) { toast('Coche au moins un patron.'); return; }
    toast('Création du zip…');
    try {
      await needZip();
      if (!window.knGauge) await new Promise(function(r) { var sc = document.createElement('script'); sc.src = 'gauge.js'; sc.onload = r; sc.onerror = r; document.head.appendChild(sc); });
      var z = new window.JSZip(), rep = ['RAPPORT DE LECTURE — ' + new Date().toLocaleDateString('fr-FR'), ''], used = {};
      for (var i = 0; i < ids.length; i++) {
        var p = S.patterns.find(function(x) { return x.id === ids[i]; }); if (!p) continue;
        var nm = cpName(p.title); if (used[nm]) nm += ' ' + (++used[nm]); else used[nm] = 1;
        var line = [(i + 1) + '. ' + p.title + (p.f && p.f.designer ? ' — ' + p.f.designer : '')];
        if (p.source && p.source.pdf && !S.cpPdf) line.push('   PDF : non inclus (texte seul)'); else if (p.source && p.source.pdf) { var b = await loadBlob(p.source.pdf); if (b) { z.file(nm + '.pdf', b); line.push('   PDF : oui (' + Math.round(b.size / 1024) + ' Ko)'); } else line.push('   PDF : introuvable'); } else line.push('   PDF : aucun');
        docsOf(p).forEach(function(d) { line.push('   autre document : ' + (d.name || d.id)); });
        if (p.sheet) { var xb = await loadBlob('xls_' + p.id); if (xb) { z.file(nm + ' (tableur).xlsx', xb); line.push('   tableur : oui'); } }
        if (p.raw) z.file('texte/' + nm + '.txt', p.raw);
        if (window.knGauge && p.raw) { var r = window.knGauge.report(p.raw); line.push('   gauge : ' + (r.gauge ? r.gauge.sts + ' m x ' + (r.gauge.rows || '?') + ' rangs / 10 cm' : 'NON LUE') + ' · tailles : ' + (r.sizes.length ? r.sizes.join(' ') : 'non lues') + (r.st ? ' · recalculés ' + r.st.auto + ' / à vérifier ' + r.st.warn : '') + ' · statut : ' + r.status); }
        else if (!p.raw) line.push('   texte : aucun (PDF scanné ?)');
        rep.push(line.join('\n'), '');
      }
      z.file('RAPPORT.txt', rep.join('\n'));
      var out = await z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      downloadBlob('Patrons pour Claude.zip', out);
      toast('Zip prêt (' + Math.round(out.size / 1048576 * 10) / 10 + ' Mo) : envoie-le dans la conversation avec Claude.');
    } catch (e) { toast('Export impossible : ' + (e && e.message || e)); }
  }
  function gauOpen(pid) {
    var go = function() { window.knGauge.open(xlsHost(), pid); };
    if (window.knGauge && window.knGauge.open) { go(); return; }
    var sc = document.createElement('script'); sc.src = 'gauge.js'; sc.onload = go; sc.onerror = function() { toast('Module indisponible, réessaie.'); }; document.head.appendChild(sc);
  }
  function gauBtnHtml(p) { return p ? '<button type="button" class="dos-btn" data-act="gauOpen" data-id="' + esc(p.id) + '">🧮 Adapter à ma gauge</button>' : ''; }
  function xlsBtnHtml(p, pj) {
    if (!p) return '';
    var has = !!p.sheet, au = xlsAuthorOf(p);
    var h = '<button type="button" class="dos-btn' + (has ? ' dos-btn--primary' : '') + '" data-act="xlsOpen" data-id="' + esc(p.id) + '"' + (pj ? ' data-pj="' + esc(pj) + '"' : '') + '>📊 ' + (has ? 'Tableur / formulaire' : 'Ajouter le tableur') + '</button>';
    if (au && !has) h += '<span class="dos-muted">Patron Roshni Brooks : le tableur se remplit ici.</span>';
    return h;
  }
  function xlsSummaryHtml(p) {
    var l = p && p.sheetLast; if (!l || !l.out || !l.out.length) return '';
    var d = new Date(l.at).toLocaleDateString('fr-FR');
    return '<details class="dos-xls-sum"><summary>📊 Mes chiffres du tableur <span class="dos-muted">(' + d + (l.pjName ? ' · ' + esc(l.pjName) : '') + ')</span></summary><div class="dos-xls-chips">' +
      l.out.map(function(o) { var sh = /^[A-Za-z]{1,3}$/.test(o.l); return '<span class="dos-chip" title="' + esc(o.l) + '">' + (sh ? '<b>[' + esc(o.l) + ']</b>' : esc(String(o.l).slice(0, 24))) + ' ' + String(o.v).replace('.', ',') + '</span>'; }).join('') + '</div></details>';
  }
  function pjJournalHtml(pr) {
    var h = '';
    {
      h += '<section class="dos-panel dos-pj-journal"><div class="dos-panel__head"><h2 class="dos-h3">Journal de progression</h2></div><div class="dos-panel__body">' +
        '<textarea class="dos-input" id="pjDraft" rows="3" aria-label="Nouvelle entrée de journal" placeholder="Une entrée de journal : avancement, modifications, mesures, idées…">' + esc(S.pjDraft) + '</textarea>' +
        pjAudHtml() + '<div class="dos-row dos-wrap"><label class="dos-btn dos-btn--primary" for="pjPhotos">Ajouter des photos</label><input id="pjPhotos" class="dos-sr-only" type="file" accept="image/*" multiple><button type="button" class="dos-btn" data-act="pjAddNote">Ajouter l\'entrée</button></div>' +
        '<span class="dos-muted">Les photos et la note vocale sont ajoutées avec le texte écrit ci-dessus. La date et l\'heure sont enregistrées automatiquement.</span></div></section>';
      (pr.log || []).forEach(function(en) {
        if (S.pjEdit === en.id) {
          h += '<section class="dos-panel dos-pj-journal" data-pjedit="1"><div class="dos-panel__body"><label class="dos-stack"><span>Date et heure</span><input class="dos-input" type="datetime-local" id="pjEditTs" value="' + (S.pjEditTs || localInput(en.ts)) + '"></label>' +
            '<label class="dos-stack"><span>Texte</span><textarea class="dos-input" id="pjEditText" rows="4">' + esc(S.pjEditTx != null ? S.pjEditTx : (en.text || '')) + '</textarea></label>' +
            pjEditMediaHtml(en) + '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="pjEditSave" data-id="' + esc(en.id) + '">Enregistrer</button><button type="button" class="dos-btn" data-act="pjEditCancel">Annuler</button></div></div></section>';
          return;
        }
        h += '<section class="dos-panel dos-pj-journal"><div class="dos-panel__body"><div class="dos-row dos-between"><span class="dos-muted">' + fmtEntryDate(en.ts) + '</span><span class="dos-row">' +
          '<button type="button" class="dos-btn dos-btn--icon" data-act="pjEditEntry" data-id="' + esc(en.id) + '" aria-label="Modifier l\'entrée">&#9998;</button>' +
          (S.pjDelEntry === en.id ? '<button type="button" class="dos-btn dos-btn--danger" data-act="pjDelEntryYes" data-id="' + esc(en.id) + '">Supprimer</button><button type="button" class="dos-btn" data-act="pjDelEntryNo">Annuler</button>' : '<button type="button" class="dos-btn dos-btn--icon" data-act="pjDelEntry" data-id="' + esc(en.id) + '" aria-label="Supprimer l\'entrée">&#10005;</button>') + '</span></div>' +
          (en.text ? '<p class="dos-entrytext">' + esc(en.text) + '</p>' : '') + pjAudEntryHtml(en) + (en.draw ? '<button type="button" class="dos-btn dos-btn--sm" data-act="pjDrawEdit" data-id="' + esc(en.id) + '">✏️ Modifier le dessin</button>' : '') +
          ((en.photos || []).length ? '<div class="pjph">' + en.photos.map(function(id) { return '<button type="button" data-act="lightbox" data-id="' + esc(id) + '" aria-label="Agrandir la photo">' + blobImg(id, 'Progression') + '</button>'; }).join('') + '</div>' : '') + '</div></section>';
      });
    }
    return h;
  }

  function viewPjd() {
    var pr = curPj();
    if (!pr) { S.tab = 'pj'; return viewPj(); }
    var st = pjStageOf(pr), p = patternOf(pr);
    var pats = S.patterns.slice().sort(function(a, b) { return String(a.title).localeCompare(String(b.title), 'fr'); });
    var h = ('<header class="dos-pagehead dos-row dos-pjbar" data-status="' + (st === 'attente' ? 'waiting' : st === 'wip' ? 'wip' : 'done') + '"><button type="button" class="dos-btn dos-btn--icon" data-act="tab" data-v="pj" aria-label="Retour aux projets">' + blissIco('back') + '</button><input class="dos-input" id="pjName" data-pj="name" value="' + esc(pr.name) + '" aria-label="Nom du projet"><span class="dos-pill" data-status="' + (st === 'attente' ? 'waiting' : st === 'wip' ? 'wip' : 'done') + '">' + esc(STAGE_ONE[st] || st) + '</span></header>');
    var cv = pjCoverId(pr);
    var kPdf = ('<button type="button" class="dos-btn dos-btn--primary" data-act="viewPdf" data-id="' + (p ? esc(p.id) : '') + '" data-pj="' + esc(pr.id) + '">Voir le PDF</button>');
    var pjHead = ('<section class="dos-panel dos-pjhead"><div class="dos-pjhead__bar"><button type="button" class="dos-btn dos-btn--sm dos-pjhead__del" data-act="pjDel" aria-label="Supprimer ce projet" title="Supprimer ce projet">✕</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxHeadEdit" aria-pressed="' + !!S.pjHeadEdit + '">' + (S.pjHeadEdit ? 'Terminé' : 'Modifier') + '</button></div>' + (S.pjDel ? '<div class="dos-pjhead__confirm" role="alertdialog" aria-label="Confirmer la suppression"><span>Supprimer définitivement « ' + esc(pr.name) + ' » et ses photos ?</span><div class="dos-pjhead__confbtns"><button type="button" class="dos-btn dos-btn--sm dos-btn--danger" data-act="pjDelYes">Oui, supprimer</button><button type="button" class="dos-btn dos-btn--sm" data-act="pjDelNo">Annuler</button></div></div>' : '') + '<div class="dos-pjhead__side"><div class="dos-pjhead__cover">' + (cv ? blobImg(cv, 'Miniature') : '<span class="dos-muted">Pas de photo</span>') + '</div><button type="button" class="dos-btn dos-btn--sm" data-act="pjCoverTog" aria-expanded="' + !!S.pjCoverOpen + '">Changer</button>' + (S.pjHeadEdit ? '' : dz(pjNeedleSel(pr))) + '</div><div class="dos-pjhead__info">' + (S.pjHeadEdit ? patPickHtml(pr, pats) : '<span class="dos-label">Patron lié</span><b>' + esc(p ? p.title : 'Aucun patron lié') + '</b>') +
      (p ? (pjHasPdf(pr) ? kPdf + (st === 'wip' ? '<span class="dos-muted">Compteur de rangs dans le PDF · rang ' + (pr.rows || 0) + '</span>' : st === 'attente' ? '<span class="dos-muted">Compteur de rangs dans le PDF : le projet passe en WIP dès que vous comptez un rang.</span>' : '') : '') + '<button type="button" class="dos-btn" data-act="open" data-id="' + esc(p.id) + '">Fiche du patron</button>' +
        (pjHasPdf(pr) ? '' : '<span class="dos-muted">Pas de PDF enregistré.</span>') : '<span class="dos-muted">Liez un patron pour le consulter d\'un appui.</span>') + kxXpatHtml(pr) + '</div>' + dz(pjSizeChips(pr, p)) + (S.pjHeadEdit ? '<div class="dos-pjhead__needles">' + dz(pjNeedleSel(pr)) + '</div>' : '') + (st === 'termine' ? pjFinTileHtml(pr, S.pjFinOpen) : '') + '</section>');
    h += '<div class="stack' + ((' dos-pjstack')) + '"' + ((' data-tab="' + (S.pjTab === 'notes' ? 'notes' : 'suivi') + '"')) + '>' + ((pjSummaryHtml(pr, st) + pjHead + (p ? '<section class="dos-panel dos-xls-card"><div class="dos-panel__body"><div class="dos-row dos-wrap">' + gauBtnHtml(p) + (p.sheet || xlsAuthorOf(p) ? xlsBtnHtml(p, pr.id) : '') + '</div>' + xlsSummaryHtml(p) + '</div></section>' : '') + kxPjExtraHtml(pr) + pjTabsHtml(pr, st))) +
      /* 2. infos du projet + statistiques */
      (('<section class="dos-panel dos-pj-infos"><div class="dos-panel__head"><h2 class="dos-h3">Infos du projet</h2></div><div class="dos-panel__body">')) + (ISLAND_VISIBLE && st==='wip' && !isIsland(pr)?'<button class="' + (('dos-btn')) + '" data-act="sendIsland" data-id="'+esc(pr.id)+'">Envoyer à WIP island</button>':'') + islandBackHtml(pr) + (isIsland(pr) ? '<div class="note info">Ce projet est classé dans WIP Island. Il y restera jusqu’à ce que tu le marques comme terminé.</div>' : '') +
      (st === 'wip' ? dz(pjMatCardHtml(pr, p, st)) + pjFold('matedit', dz(pjMatEditHtml(pr)), '<b>Modifier le matériel</b>', false) : pjFold('mat', dz(pjMatCardHtml(pr, p, st)), '<b>Matériel</b>', true)) +
      (st === 'attente' ? plannedColorsHtml(pr) : '') +
      (isIsland(pr) ? islandReasonsHtml(pr) : '') +
      (st === 'attente' || st === 'wip' ? '' : st === 'termine' ? yarnsLockedHtml(pr) : yarnsHtml(pr)) +
      dz(st === 'termine' ? '<span class="sub">Projet terminé : ces infos sont figées. Repassez-le en WIP pour les modifier ; photos et journal restent ouverts.</span>' : '') + (('</div></section>'));
    if (st !== 'termine') h += pjGaugeHtml(pr, p, false);
    if (st === 'wip') h += pjFold('stitch', dz(stitchMarkersHtml(pr)), '</h3>', false);
    if (st === 'attente') return h + pjFold('timer', dz(pjTimerCardHtml(pr)), '</h3>', true) + pjFold('inspo', inspoHtml(pr), '</h3>', false) + toolShortcutsHtml(pr) + pjJournalHtml(pr) + '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="pjStep" data-v="wip" data-id="' + esc(pr.id) + '">Démarrer le projet</button>' + '</div>';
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
      h += '<section class="dos-panel dos-pj-tools" aria-label="Chronomètre et compteur de rang"><div class="dos-tool"><small class="dos-muted">Chrono' + (pr.part && pr.part !== TM_MAIN ? ' · ' + esc(pr.part) : '') + '</small><span class="dos-tool__val timer-big" data-timer="' + esc(pr.id) + '">' + tmFmt(tms) + '</span>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="tmToggle" data-id="' + esc(pr.id) + '">' + (run ? 'Pause' : (tms > 0 ? 'Reprendre' : 'Démarrer')) + '</button><button type="button" class="dos-btn dos-btn--sm" data-act="tmFix" data-id="' + esc(pr.id) + '">Corriger</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxPjPop" data-v="timer">Mes chronos</button></div></div>' +
        '<div class="dos-tool"><small class="dos-muted">Compteur de rang' + (pr.rowsTotal > 0 ? ' · sur ' + pr.rowsTotal : '') + '</small><span class="dos-tool__val"><button type="button" class="dos-btn dos-btn--icon dos-btn--sm" data-act="pjRows" data-v="-1" aria-label="Moins un rang">−</button><b class="dos-tool__n" data-rowcount aria-live="polite">' + (pr.rows || 0) + '</b><button type="button" class="dos-btn dos-btn--primary dos-btn--icon dos-btn--sm" data-act="pjRows" data-v="1" aria-label="Plus un rang">+1</button></span>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--sm" data-act="kxPjPop" data-v="counter">Compléter</button></div></div></section>' + toolShortcutsHtml(pr) + sprHtml(pr);
    } else h += toolShortcutsHtml(pr);   /* terminé : les outils restent accessibles */
    /* journal */
    h += pjJournalHtml(pr);
    h += '</div>';
    return h;
  }
  function projectsBlock(p, noNew) {
    var l = projectsOf(p.id);
    return '<div class="card stack u-margin-bottom-12px"><div class="row"><h3 class="grow">Projets avec ce patron</h3><span class="chip mute num">' + l.length + '</span></div>' +
      l.map(function(pr) { return '<button type="button" class="btn u-justify-content-space-between-text-align-left" data-act="openPj" data-id="' + esc(pr.id) + '"><span>' + esc(pr.name) + '</span><span class="sub">' + esc(PJ_ONE[pjStageOf(pr)]) + '</span></button>'; }).join('') +
      (noNew ? '' : '<button class="btn primary small u-align-self-flex-start" data-act="newProjFor" data-id="' + esc(p.id) + '">+ Nouveau projet avec ce patron</button>') + '</div>';
  }
  function migrateStages() {
    if (load('carnet.migPj', 0)) return;
    S.patterns.forEach(function(p) {
      if (p.stage === 'wip' || p.stage === 'termine') {
        var pr = newProject({ name: p.title, patternId: p.id, stage: p.stage });
        if (p.stageAt && p.stageAt[p.stage]) pjSetStageDate(pr, p.stage, p.stageAt[p.stage]);
      }
    });
    saveProjects();
    pjSettingSave('carnet.migPj', 1);
  }

  var STAGES = [['attente', 'En attente'], ['wip', 'WIP'], ['termine', 'Terminés']];
  var STAGE_ONE = { attente: 'En attente', wip: 'WIP', termine: 'Terminé' };
  function stageOf(p) { return p.stage === 'wip' || p.stage === 'termine' ? p.stage : 'attente'; }
  function hasResultPhoto(p) { return (p.photos || []).some(function(x) { return x.kind === 'fini'; }); }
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
  
  

  /* ============ Auteurs connus ============ */
  function knownAuthors() {
    var map = {};
    S.patterns.forEach(function(p) {
      var a = normAuthor(p.f && p.f.designer);
      if (!a) return;
      var k = gkey(a);
      map[k] = map[k] || { n: {}, c: 0 };
      map[k].n[a] = (map[k].n[a] || 0) + 1;
      map[k].c++;
    });
    return Object.keys(map).map(function(k) {
      var best = Object.keys(map[k].n).sort(function(x, y) { return map[k].n[y] - map[k].n[x]; })[0];
      return best;
    }).sort(function(a, b) { return a.localeCompare(b, 'fr'); });
  }
  function canonAuthor(a) {
    var k = gkey(a), l = knownAuthors();
    for (var i = 0; i < l.length; i++) if (gkey(l[i]) === k) return l[i];
    return normAuthor(a);
  }
  function authorFieldHtml(p, f, lab, badge, hint, ev) {
    var cur = normAuthor(p.f.designer), l = knownAuthors(), k = gkey(cur), showNew = S.newAuth === p.id;
    var sel = '<select class="in" id="f_designer_sel" data-authsel="1" aria-label="Auteur"><option value="">—</option>' +
      l.map(function(a) { return '<option value="' + esc(a) + '"' + (!showNew && gkey(a) === k ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') +
      '<option value="__new__"' + (showNew ? ' selected' : '') + '>+ Nouvel auteur…</option></select>';
    var inp = showNew ? '<input class="in" id="f_designer" data-k="designer" type="text" placeholder="Nom du créateur ou de la créatrice" value="' + esc(showNew ? '' : cur) + '">' : '';
    return '<div class="fl"><label for="f_designer_sel">' + lab + '</label>' + sel + inp + hint + ev + '</div>';
  }

  /* ============ Doublons ============ */
  var D = null;
  function dupKey(n) { return gkey(String(n || '').replace(/\.pdf$/i, '')); }
  function findDup(f) {
    var k = dupKey(f.name);
    return S.patterns.find(function(p) { return dupKey((p.source && p.source.file) || '') === k || dupKey(p.title) === k; });
  }
  function nameTaken(name, exceptId) {
    var k = dupKey(name);
    return S.patterns.some(function(p) { return p.id !== exceptId && (dupKey((p.source && p.source.file) || '') === k || dupKey(p.title) === k); });
  }
  function renameP(p, name) {
    patRename(p, name);
    persist();
  }
  function dupAutoName(f) {
    var base = f.name.replace(/\.pdf$/i, ''), n = 2;
    while (nameTaken(base + ' (' + n + ')')) n++;
    return base + ' (' + n + ').pdf';
  }
  function askDup(f, old) {
    return new Promise(function(resolve) {
      D = { step: 1, f: f, old: old, total: S.dupTotal || 0, resolve: resolve, oldName: old.title, newName: f.name.replace(/\.pdf$/i, '') + ' (2)', err: '' };
      renderDupe();
    });
  }
  function closeDupe(res) {
    var r = D && D.resolve;
    D = null;
    var el = $('#dupe');
    el.hidden = true;
    el.innerHTML = '';
    if (r) r(res);
  }
  function renderDupe() {
    var el = $('#dupe');
    if (!D) { el.hidden = true; return; }
    var h = '';
    if (D.step === 1) {
      h = '<h2>Ce fichier existe déjà</h2><p>« ' + esc(D.f.name) + ' » ' + (D_WHY === 'same' ? 'a exactement le même contenu qu\'un patron déjà présent (« ' + esc(D.old.title) + ' »), même avec un autre nom.' : 'porte le même nom qu\'un patron déjà présent dans votre carnet (« ' + esc(D.old.title) + ' »).') + '</p><p><b>Voulez-vous garder les deux ?</b></p>' +
        '<div class="row"><button class="btn primary grow" data-act="dupBoth">Oui, garder les deux</button><button class="btn grow" data-act="dupNo">Non</button></div>' +
        (D.total > 1 ? '<div class="stack u-gap-8px-border-top-1px-solid-var-line-padding-top-10px"><span class="sub"><b>' + D.total + ' fichiers</b> de cet import sont déjà dans votre carnet. Une seule réponse pour tous :</span>' +
          '<button class="btn" data-act="dupAllBoth">Tout garder (les deux versions)</button>' +
          '<button class="btn" data-act="dupAllNew">Tout remplacer (le nouveau remplace l\'ancien)</button>' +
          '<button class="btn small u-align-self-flex-start" data-act="dupAllOld">Tout ignorer (garder les anciens)</button></div>' : '');
    } else if (D.step === 2) {
      h = '<h2>Renommer pour les distinguer</h2><p class="sub">Modifiez le nom de l\'ancien PDF, du nouveau, ou des deux. Les deux noms doivent être différents.</p>' +
        '<label class="fl"><span class="n">Ancien PDF</span><input class="in" id="dupOld" type="text" value="' + esc(D.oldName) + '"></label>' +
        '<label class="fl"><span class="n">Nouveau PDF</span><input class="in" id="dupNew" type="text" value="' + esc(D.newName) + '"></label>' +
        (D.err ? '<div class="note bad">' + esc(D.err) + '</div>' : '') +
        '<div class="row"><button class="btn primary grow" data-act="dupOk">Valider</button><button class="btn grow" data-act="dupBack">Retour</button></div>';
    } else {
      h = '<h2>Lequel garder ?</h2><p class="sub">Un seul des deux restera dans votre carnet.</p>' +
        '<button class="btn primary" data-act="dupKeepOld">Garder l\'ancien</button><span class="sub u-margin-top-6px">Le nouveau fichier est ignoré.</span>' +
        '<button class="btn" data-act="dupKeepNew">Garder le nouveau</button><span class="sub u-margin-top-6px">Il remplace l\'ancien : la fiche, les photos et le PDF de l\'ancien sont supprimés.</span>' +
        '<button class="btn small u-align-self-flex-start" data-act="dupBack">Retour</button>';
    }
    el.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + h + '</div>';
    el.hidden = false;
  }

  function newPattern(title, raw, source) {
    var p = patCreate(title, raw, source);
    var a = guessAuthor(raw);
    if (a) patMarkGuess(p, 'designer', a, 'Repéré dans le texte');
    var g = guessGarment((title || '') + ' ' + (raw || '').slice(0, 1500));
    if (g) patMarkGuess(p, 'garment', g, 'Déduit du titre');
    return p;
  }

  function gkey(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function normAuthor(s) { var ph = patHost(); if (ph) return ph.engine.normAuthor(s); return String(s || '').replace(/\s+/g, ' ').replace(/[.,;:]+$/, '').trim(); }

  /* « Copyright », « All rights reserved »… ne sont pas des auteurs : jamais traités comme tels (affichage, regroupements, rangement). */
  function isFakeAuthor(s) { return /^(©|copyright|copyrights|copy|all rights|tous droits|droits? reserv|rights? reserved)/.test(gkey(s)); }
  function realAuthor(p) { var a = normAuthor(p.f.designer); return isFakeAuthor(a) ? '' : a; }
  function fakeFolders() { return S.folders.filter(function(f) { return isFakeAuthor(f.name); }); }
  function fakeAuthorPatterns() { return S.patterns.filter(function(p) { return p.f.designer && isFakeAuthor(p.f.designer); }); }
  function fixFakeAuthors() {
    var fp = fakeAuthorPatterns(), ff = fakeFolders(), moved = 0;
    fp.forEach(function(p) { patSetFact(p, 'designer', ''); });
    ff.forEach(function(f) {
      S.patterns.forEach(function(p) { if (p.folder === f.id) { patSetFolderField(p, ''); moved++; } });
      var i = S.folders.indexOf(f); if (i >= 0) foldersRemoveAt(i);
    });
    saveFolders(); persist();
    toast(ff.length ? 'Faux dossier retiré : ' + moved + ' patron' + (moved > 1 ? 's' : '') + ' remis dans « À classer ».' : 'Faux auteur effacé sur ' + fp.length + ' patron' + (fp.length > 1 ? 's' : '') + '.');
    render();
  }
  function folderFor(name) {
    var k = gkey(name), f = S.folders.find(function(x) { return gkey(x.name) === k; });
    if (!f) { f = patNewFolder(name); foldersAppend(f); saveFolders(); }
    return f;
  }
  function autoFile(p, mode) {
    var name = mode === 'author' ? normAuthor(p.f.designer) : String(p.f.garment || '');
    if (!name || p.folder) return false;
    patSetFolder(p, folderFor(name).id);
    persist();
    return true;
  }
  function autoFileAll(mode) {
    var n = 0;
    S.patterns.forEach(function(p) { if (autoFile(p, mode)) n++; });
    toast(n ? n + ' patron(s) classé(s).' : 'Rien à classer.');
  }

  function filled(v) { var ph = patHost(); if (ph) return ph.engine.filled(v); return Array.isArray(v) ? v.length > 0 : (v !== undefined && v !== null && v !== ''); }
  function completeness(p) {
    var ph = patHost(); if (ph) return ph.engine.completeness(p);
    var tot = 0, done = 0;
    ALLF.forEach(function(f) { if (f.core) { tot++; if (filled(p.f[f.k])) done++; } });
    var sizes = p.f.sizes || [];
    ['measures', 'counts'].forEach(function(g) {
      CORE_ROWS[g].forEach(function(r) {
        sizes.forEach(function(s) {
          tot++;
          if (filled((p.g[g][r] || {})[s])) done++;
        });
      });
    });
    tot += 2;
    var ph = p.photos || [];
    if (ph.some(function(x) { return x.kind !== 'fini'; })) done++;
    if (ph.some(function(x) { return x.kind === 'fini'; })) done++;
    return tot ? done / tot : 0;
  }

  function checks(p) {
    var ph = patHost(); if (ph) return ph.engine.checks(p);
    var out = [], f = p.f, sizes = f.sizes || [], g = p.g, gs = +f.gauge_sts, gr = +f.gauge_rows;
    if (!(p.raw || '').trim()) out.push(['bad', 'Aucun texte de patron. Importez un PDF ou collez le texte.']);
    if (!gs || !gr) out.push(['bad', 'Échantillon incomplet : indiquez les mailles et les rangs pour 10 cm.']);
    if (!sizes.length) out.push(['bad', 'Aucune taille sélectionnée.']);
    MEASURES.forEach(function(m) {
      var vals = sizes.map(function(s) { return [s, +(g.measures[m[0]] || {})[s]]; }).filter(function(x) { return x[1]; });
      for (var i = 1; i < vals.length; i++) {
        if (vals[i][1] < vals[i - 1][1]) {
          out.push(['warn', m[1] + ' : la taille ' + vals[i][0] + ' (' + vals[i][1] + ') est plus petite que ' + vals[i - 1][0] + ' (' + vals[i - 1][1] + ').']);
          break;
        }
      }
    });
    var okc = 0;
    if (gs) sizes.forEach(function(s) {
      var b = +(g.measures.bust || {})[s], c = +(g.counts.chest || {})[s];
      if (b && c) {
        var w = c / gs * 10, d = Math.abs(w - b) / b;
        if (d > 0.04) out.push(['warn', 'Taille ' + s + ' : ' + c + ' mailles donnent ~' + Math.round(w) + ' cm au lieu de ' + b + ' cm.']);
        else okc++;
      }
    });
    if (okc) out.push(['ok', okc + ' taille(s) : mailles et tour de poitrine concordent avec l\'échantillon.']);
    var ph = p.photos || [];
    if (!ph.some(function(x) { return x.kind !== 'fini'; })) out.push(['warn', 'Pas de photo ni de croquis du patron.']);
    if (!ph.some(function(x) { return x.kind === 'fini'; })) out.push(['warn', 'Pas de photo du résultat tricoté.']);
    return out;
  }

  /* ============ Extraction IA ============ */
  function coerce(f, v) {
    var ph = patHost(); if (ph) return ph.engine.coerce(f, v);
    if (v === undefined || v === null || v === '') return undefined;
    if (f.t === 'select') { v = String(v); return f.o.indexOf(v) >= 0 ? v : undefined; }
    if (f.t === 'multi') {
      if (!Array.isArray(v)) return undefined;
      v = v.filter(function(x) { return f.o.indexOf(x) >= 0; });
      return v.length ? v : undefined;
    }
    if (f.t === 'number') { v = parseFloat(v); return isNaN(v) ? undefined : v; }
    return String(v).slice(0, 600);
  }
  function fieldDef(k) { var ph = patHost(); if (ph) return ph.engine.fieldDef(k); return ALLF.find(function(x) { return x.k === k; }); }

  function applyAI(p, res, keys, over) {
    var ph = patHost(); if (ph) return ph.engine.applyAI(p, res, keys, over);
    var n = 0;
    res = res || {};
    var fl = res.fields || (keys ? res : {});
    p.ev = p.ev || {};
    ALLF.forEach(function(f) {
      if (f.k.indexOf('r_') === 0) return;
      if (keys && keys.indexOf(f.k) < 0) return;
      var raw = fl[f.k], q = '';
      if (raw && typeof raw === 'object' && !Array.isArray(raw) && 'v' in raw) { q = raw.q || ''; raw = raw.v; }
      var v = coerce(f, raw);
      if (v === undefined) return;
      if (filled(p.f[f.k]) && !(over && p.ai[f.k])) return;
      p.f[f.k] = v;
      p.ai[f.k] = 1;
      if (q) p.ev[f.k] = String(q).slice(0, 160);
      n++;
    });
    if (p.f.sizes) p.f.sizes.sort(function(a, b) { return SIZES_ALL.indexOf(a) - SIZES_ALL.indexOf(b); });
    if (!keys && res.size_map && typeof res.size_map === 'object' && (!filled(p.f.size_map) || (over && p.ai.size_map))) {
      var sm = Object.keys(res.size_map).filter(function(s) { return SIZES.indexOf(s) >= 0; }).map(function(s) { return s + ' = ' + res.size_map[s]; }).join(', ');
      if (sm) { p.f.size_map = sm; p.ai.size_map = 1; n++; }
    }
    return n;
  }

  function putGrid(p, target, kind, rows, src, prefix, over, used) {
    var ph = patHost(); if (ph) return ph.engine.putGrid(p, target, kind, rows, src, prefix, over, used);
    var n = 0;
    if (!src || typeof src !== 'object') return 0;
    rows.forEach(function(r) {
      var row = src[r[0]];
      if (!row || typeof row !== 'object') return;
      Object.keys(row).forEach(function(sz) {
        if (SIZES.indexOf(sz) < 0) return;
        var v = parseFloat(row[sz]);
        if (isNaN(v)) return;
        var t = target[kind][r[0]] = target[kind][r[0]] || {}, key = prefix + kind + '.' + r[0] + '.' + sz;
        if (!filled(t[sz]) || (over && p.gai[key])) {
          t[sz] = v;
          p.gai[key] = 1;
          if (used) used[sz] = 1;
          n++;
        }
      });
    });
    return n;
  }

  function applyGrids(p, res, over) {
    var ph = patHost(); if (ph) return ph.engine.applyGrids(p, res, over);
    p.gai = p.gai || {};
    var used = {}, n = 0;
    res = res || {};
    n += putGrid(p, p.g, 'measures', MEASURES, res.measures, '', over, used);
    n += putGrid(p, p.g, 'counts', COUNTS, res.counts, '', over, used);
    if (!(p.f.sizes || []).length) {
      var us = Object.keys(used).sort(function(a, b) { return SIZES.indexOf(a) - SIZES.indexOf(b); });
      if (us.length) { p.f.sizes = us; p.ai.sizes = 1; }
    }
    return n;
  }

  function findOpt(p, g, name) {
    var ph = patHost(); if (ph) return ph.engine.findOpt(p, g, name);
    var k = (String(g) + '|' + String(name)).toLowerCase();
    return (p.opts || []).find(function(o) { return (o.group + '|' + o.name).toLowerCase() === k; });
  }

  function applyOptGrids(p, list, over) {
    var ph = patHost(); if (ph) return ph.engine.applyOptGrids(p, list, over);
    var n = 0;
    if (!Array.isArray(list)) return 0;
    p.gai = p.gai || {};
    list.forEach(function(it) {
      var o = it && findOpt(p, it.group, it.name);
      if (!o) return;
      var def = GROUPDEF[o.group] || GROUPDEF.Autre;
      o.measures = o.measures || {};
      o.counts = o.counts || {};
      n += putGrid(p, o, 'measures', MEASURES.filter(function(r) { return def.m.indexOf(r[0]) >= 0; }), it.measures, o.id + '.', over, null);
      n += putGrid(p, o, 'counts', COUNTS.filter(function(r) { return def.c.indexOf(r[0]) >= 0; }), it.counts, o.id + '.', over, null);
    });
    return n;
  }

  function mergeOptions(p, list, over) {
    var ph = patHost(); if (ph) return ph.engine.mergeOptions(p, list, over);
    if (!Array.isArray(list)) return 0;
    p.opts = p.opts || [];
    var n = 0;
    if (over) p.opts = p.opts.filter(function(o) { return !o.ai; });
    list.forEach(function(o) {
      if (!o || !o.name || !GROUPDEF[o.group]) return;
      if (findOpt(p, o.group, o.name)) return;
      var def = GROUPDEF[o.group], of = {};
      Object.keys(o.fields || {}).forEach(function(k) {
        if (def.fields.indexOf(k) < 0) return;
        var f = fieldDef(k);
        if (!f) return;
        var raw = o.fields[k];
        if (raw && typeof raw === 'object' && 'v' in raw) raw = raw.v;
        var v = coerce(f, raw);
        if (v !== undefined) of[k] = v;
      });
      p.opts.push({
        id: uid(), group: o.group, name: String(o.name).slice(0, 80),
        desc: String(o.desc || '').slice(0, 500), f: of, measures: {}, counts: {},
        q: String(o.q || '').slice(0, 160), ai: 1
      });
      n++;
    });
    return n;
  }

  function specText(keys) {
    var ph = patHost(); if (ph) return ph.engine.specText(keys);
    return ALLF.filter(function(f) { return keys ? keys.indexOf(f.k) >= 0 : f.k.indexOf('r_') !== 0; }).map(function(f) {
      return f.k + ' (' + ({
        text: 'texte court', long: 'texte', number: 'nombre' + (f.u ? ' en ' + f.u : ''),
        select: 'une valeur parmi : ' + (f.o || []).join(' | '),
        multi: 'liste de valeurs parmi : ' + (f.o || []).join(' | ')
      }[f.t]) + ') = ' + f.l;
    }).join('\n');
  }
  function groupSpec() {
    var ph = patHost(); if (ph) return ph.engine.groupSpec();
    return GROUP_NAMES.map(function(g) { var d = GROUPDEF[g]; return '- ' + g + (d.fields.length ? ' (clés permises : ' + d.fields.join(', ') + ')' : ''); }).join('\n');
  }
  function rowSpec() {
    var ph = patHost(); if (ph) return ph.engine.rowSpec();
    return 'Lignes de "measures" (cm) :\n' + MEASURES.map(function(m) { return m[0] + ' = ' + m[1]; }).join('\n') + '\n\nLignes de "counts" :\n' + COUNTS.map(function(m) { return m[0] + ' = ' + m[1]; }).join('\n');
  }
  function optList(p) {
    var ph = patHost(); if (ph) return ph.engine.optList(p);
    var l = (p.opts || []).map(function(o) { var d = GROUPDEF[o.group] || GROUPDEF.Autre; return '- groupe "' + o.group + '", nom "' + o.name + '" (lignes permises : ' + d.m.concat(d.c).join(', ') + ')'; });
    return l.length ? l.join('\n') : '(aucune variante détectée)';
  }
  function sizeInfo(p) {
    return (p.f.sizes && p.f.sizes.length ? p.f.sizes.join(', ') : 'à déterminer parmi XS, S, M, L, XL, XXL, 3XL') + (p.f.size_map ? '. Noms dans le patron : ' + p.f.size_map : '');
  }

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

  function sig() {
    if (!S.ctl || S.ctl.signal.aborted) S.ctl = new AbortController();
    return S.ctl.signal;
  }

  async function analyze(p, o) {
    o = o || {};
    var over = !!o.over;
    if (!(p.raw || '').trim()) { toast('Ajoutez d\'abord le texte du patron.'); return false; }
    var txt = proc(p).clean.slice(0, 70000), n = 0, opt = 0, ok = false, usedProvider = '';
    var signal = sig();
    try {
      S.busy = 'Étape 1 sur 2 : fiche, tailles et variantes…';
      render();
      var r1 = await callAI(prompt1(txt), { json: true, signal: signal });
      usedProvider = r1.provider;
      n += applyAI(p, r1.data, null, over);
      opt += mergeOptions(p, r1.data && r1.data.options, over);
      persist();
      ok = true;
    } catch (e) {
      toast(aiMsg(e));
      if (e && e.code === 'cancelled') { S.busy = ''; render(); return false; }
    }
    if (ok) {
      try {
        S.busy = 'Étape 2 sur 2 : tableaux par taille…';
        render();
        var r2 = await callAI(prompt2(txt, p), { json: true, signal: signal });
        usedProvider = r2.provider || usedProvider;
        n += applyGrids(p, r2.data, over) + applyOptGrids(p, r2.data && r2.data.options, over);
      } catch (e) {
        toast(aiMsg(e));
      }
      patSetAnalysis(p, n, usedProvider);
      persist();
      toast(n + ' valeurs remplies via ' + usedProvider + '.');
    }
    if (ok && S.opts.autoFile && !p.folder) autoFile(p, S.opts.autoFile);
    S.busy = '';
    render();
    return ok;
  }

  async function renderPages(pdf, a, b) {
    var imgs = [];
    for (var n = a; n <= b; n++) {
      var page = await pdf.getPage(n), vp = page.getViewport({ scale: 1.5 }), c = document.createElement('canvas');
      c.width = vp.width;
      c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      imgs.push(await new Promise(function(r) { c.toBlob(r, 'image/jpeg', 0.85); }));
    }
    return imgs;
  }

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

  async function readAndAnalyze(p) {
    var ok = await aiRead(p);
    S.busy = '';
    render();
    if (ok && S.opts.auto) await analyze(p);
  }

  /* ============ Import PDF, Miniatures et Visionneuse ============ */
  async function storeThumb(p, pdf) {
    var page = await pdf.getPage(1), v0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 360 / v0.width });
    var c = document.createElement('canvas');
    c.width = Math.round(vp.width);
    c.height = Math.round(vp.height);
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    var b = await new Promise(function(res) { c.toBlob(res, 'image/jpeg', 0.8); });
    var tid = patmIdFor('th_', p.id);
    await patmSave(tid, b);
    patSetThumb(p, tid);
    persist();
    if (S.tab === 'lib') render();
  }

  async function handleFiles(files) {
    if(S.importRunning) {toast('Un import est déjà en cours.');return;}
    S.importRunning=true; S.importStop=false; S.importRows=files.map(function(f){return {name:f.name,status:'En attente'};});
    var dupAll = null, dupSeen = {};
    S.dupTotal = files.filter(function(f) {
      if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') return false;
      var k = dupKey(f.name), d = !!dupSeen[k] || !!findDup(f);
      dupSeen[k] = 1; return d;
    }).length;
    if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){});
    try {await safetySnapshot();} catch(e) {S.importRunning=false;storageFailure(e);return;}
    S.tab = 'add';
    var last = null, made = [];
    for (var i = 0; i < files.length; i++) {
      if(S.importStop) break;
      var item=S.importRows[i],pendingReplace=null;item.status='Lecture en cours';
      var f = files[i];
      if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
        item.status='Format non supporté'; S.log.unshift({ ok: 0, m: f.name + ' : format non supporté (PDF uniquement).' });
        continue;
      }
      var fname = f.name, old = findDup(f), fHash = await dupHashFile(f); D_WHY = '';
      if (!old && fHash) { var hp = S.patterns.find(function(x) { return x.source && x.source.hash === fHash; }); if (hp) { old = hp; D_WHY = 'same'; } }
      if (old) {
        var dd;
        if (dupAll) dd = { action: dupAll };
        else {
          S.busy = '';
          render();
          dd = await askDup(f, old);
          if (dd.all) dupAll = dd.action;
        }
        if (dd.action === 'old') { item.status='Ignoré (doublon)';
          S.log.unshift({ ok: 1, m: f.name + ' : ignoré, l\'ancien est conservé.' });
          continue;
        }
        if (dd.action === 'new') {
          pendingReplace=old;
        }
        if (dd.action === 'both') {
          renameP(old, dd.oldName);
          fname = dd.newName + '.pdf';
        }
        if (dd.action === 'bothAuto') { fname = dupAutoName(f); }
      }
      S.busy = 'Lecture de ' + fname + '…';
      render();
      try {
        var r = await pdfToPages(f);
        var raw = r.pages.map(function(pg) { return pg.join('\n'); }).join('\n\f\n');
        var chars = raw.replace(/\s/g, '').length;
        var p = newPattern(fname.replace(/\.pdf$/i, ''), raw.slice(0, 90000), { file: fname, pages: r.pages.length });
        if (chars < 150 * Math.max(1, Math.min(r.pages.length, 3))) patMarkScanned(p);
        var pdfId = patmIdFor('pdf_', p.id);
        await patmSave(pdfId, f);
        patSetSourcePdf(p, pdfId);
        if (fHash) { p.source.hash = fHash; p.source.size = f.size; }
        pdfs.set(p.id, r);
        if (S.opts.autoFile) autoFile(p, S.opts.autoFile);
        if (S.opts.autoProj) newProject({ name: p.title, patternId: p.id, stage: 'attente' });
        patternsPrepend(p);
        clearTimeout(persistTimer);persistTimer=null;
        try {await persistNow();} catch(e) {patternsRemoveById(p.id);throw e;}
        if(pendingReplace) {
          /* le nouveau patron reprend les projets et le dossier de l'ancien */
          pjRelinkPattern(pendingReplace.id, p.id);
          if (pendingReplace.folder && !p.folder) patSetFolder(p, pendingReplace.folder);
          pdfs.delete(pendingReplace.id);removeP(pendingReplace);await persistNow();
        }
        last = p;
        made.push(p);
        try {await storeThumb(p,r.pdf);await persistNow();} catch(e) {console.warn(e);}
        item.status='Enregistré'; if(r.pdf.destroy) await r.pdf.destroy();pdfs.delete(p.id);blobs.delete(pdfId);
        S.log.unshift({ ok: 1, m: fname + ' : ' + r.pages.length + ' page(s) importée(s).' });
      } catch (e) {
        item.status='Échec : '+(e.message || 'lecture ou stockage impossible');
        S.log.unshift({ok:0,m:fname+' : '+item.status});
        if(e.name==='QuotaExceededError' || document.getElementById('storageFailure')) S.importStop=true;
      }
    }
    S.importRunning=false;S.importRows.forEach(function(x){if(x.status==='En attente') x.status='Non traité (arrêt)';});
    try {await safetySnapshot();} catch(e) {storageFailure(e);}
    S.bkHide=false; S.busy = '';
    if (last && files.length === 1) openP(last.id);
    else render();

    if (S.opts.auto && made.length && hasAnyAiKey()) {
      for (var j = 0; j < made.length; j++) {
        var q = made[j];
        if (q.scanned) {
          var rd = await aiRead(q);
          S.busy = '';
          if (!rd) continue;
        }
        await analyze(q);
      }
    }
  }

  async function getPdf(p, docId) {
    var key = docId ? p.id + '@' + docId : p.id;
    var d = pdfs.get(key);
    if (d && d.pdf) return d;
    if (docId ? !docsOf(p).some(function(x) { return x.id === docId; }) : (!p.source || !p.source.pdf)) return null;
    try {
      var b = await loadBlob(docId || p.source.pdf);
      if (!b) return null;
      var buf = await b.arrayBuffer();
      var pdf = await pdfOpen(new Uint8Array(buf));
      d = { pdf: pdf };
      pdfs.set(key, d);
      return d;
    } catch (e) { return null; }
  }

  async function queueThumbs() {
    if (thumbQ) return;
    thumbQ = true;
    try {
      var list = S.patterns.slice();
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (p.thumb) { await loadBlob(p.thumb); continue; }
        if (thumbTried[p.id]) continue;
        if (!(pdfs.has(p.id) || (p.source && p.source.pdf))) continue;
        thumbTried[p.id] = 1;
        var d = await getPdf(p);
        if (!d) continue;
        await storeThumb(p, d.pdf);
      }
      resolveLazyMedia();
    } catch (e) {}
    thumbQ = false;
  }

  async function attachPdf(p, f) {
    S.busy = 'Enregistrement du PDF…';
    render();
    try {
      var buf = await f.arrayBuffer();
      var pdf = await pdfOpen(new Uint8Array(buf.slice(0)));
      pdfs.set(p.id, { pdf: pdf });
      patEnsureSource(p);
      var pdfId = patmIdFor('pdf_', p.id);
      await patmSave(pdfId, f);
      patSetSourcePdf(p, pdfId);
      patSetSourceFileDefault(p, f.name);
      patSetSourcePages(p, pdf.numPages);
      patClearThumb(p);
      await storeThumb(p, pdf);
      persist();
      toast('PDF associé au patron.');
    } catch (e) { toast('Impossible d\'associer ce PDF.'); }
    S.busy = '';
    render();
  }

  /* dreamOS 3.10 : les calculs purs du lecteur PDF (page courante, durées, zoom, position du compteur, surcouches) sont délégués au
     module PDF Reader quand il est engagé ; sinon code d'origine. Les mesures du DOM sont passées en paramètres. */
  function pdfHost() { var h = window.DreamOSPdfReaderHost; return h && h.enabled ? h : null; }
  /* Données du lecteur (Jalon 4.8) : module engagé → écriture et modifications par le module ; sinon code d'origine. */
  function vrKeep(key, value) { var h = pdfHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function vrCmd() { var h = pdfHost(); return h && h.commands ? h.commands : null; }
  function vrToggleMark(i, fy, L) {
    var c = vrCmd(); if (c) return c.toggleMark(V, i, fy, L);
    var o = V.mark;
    if (o && o.i === i && Math.abs(o.y - fy) < 0.012) { V.mark = null; return { removed: true, prev: o }; }
    V.mark = { i: i, y: L ? L.y1 : fy };
    return { removed: false, prev: o };
  }
  function vrToggleSm(i, fy, L) {
    var c = vrCmd(); if (c) return c.toggleSideMarker(V, i, fy, L);
    var sa = V.sm[i] = V.sm[i] || [];
    var sx = L ? Math.max(0.012, L.x0 - 0.03) : 0.02, sy = L ? (L.y0 + L.y1) / 2 : fy;
    var sk = sa.findIndex(function(m) { return Math.abs(m.y - sy) < 0.008; }), placed;
    if (sk >= 0) { sa.splice(sk, 1); placed = false; } else { sa.push({ x: sx, y: sy }); placed = true; }
    if (!sa.length) delete V.sm[i];
    return placed;
  }
  function vrToggleHl(i, fx, fy, L) {
    var c = vrCmd(); if (c) { c.toggleHighlight(V, i, fx, fy, L); return; }
    var a = V.hl[i] = V.hl[i] || [];
    var k = a.findIndex(function(h) { return fy >= h.y0 && fy <= h.y1 && fx >= h.x0 - 0.02 && fx <= h.x1 + 0.02; });
    if (k >= 0) a.splice(k, 1); else a.push(L || { x0: 0.05, x1: 0.95, y0: Math.max(0, fy - 0.01), y1: fy + 0.012 });
  }
  function vrPosValue(k, f) { var c = vrCmd(); if (c) return c.readingPosition(k, f); return { i: k, f: f }; }
  function vrCounterPos(r, vb) { var c = vrCmd(); if (c) return c.counterPosition(r, vb); return { x: (r.left - vb.left) / vb.width, y: (r.top - vb.top) / vb.height }; }
  function vrCounterMin(m) { var c = vrCmd(); if (c) return c.counterMin(m); return m ? 1 : 0; }
  function pageLabel() {
    var box = $('#vscroll'), ref = box.scrollTop + box.clientHeight / 3, n = 1;
    var pdx = pdfHost();
    if (pdx) { var e0 = pdx.engine; $('#vpage').textContent = e0.pageLabelText(e0.pageIndexAt(V.pages.map(function(pg) { return pg.el.offsetTop; }), ref, 0) + 1, V.pages.length); return; }
    V.pages.forEach(function(pg, i) { if (pg.el.offsetTop <= ref) n = i + 1; });
    $('#vpage').textContent = V.pages.length ? n + ' / ' + V.pages.length : '';
  }

  async function renderVisible() {
    if (V.running) { V.again = true; return; }
    V.running = true;
    try {
      do {
        V.again = false;
        var box = $('#vscroll'), top = box.scrollTop, bot = top + box.clientHeight;
        var mid = top + box.clientHeight / 2, order = V.pages.map(function(q, k) { return k; });
        order.sort(function(a, b) { return Math.abs(V.pages[a].el.offsetTop - mid) - Math.abs(V.pages[b].el.offsetTop - mid); });
        for (var oi = 0; oi < order.length && V.pdf; oi++) {
          var i = order[oi];
          var pg = V.pages[i], el = pg.el, y = el.offsetTop, h = el.offsetHeight;
          var near = !(y + h < top - 900 || y > bot + 900), far = (y + h < top - 3000 || y > bot + 3000);
          if (far && pg.done) { vClear(pg); continue; }
          if (!near || pg.done) continue;
          var page = await V.pdf.getPage(i + 1);
          if (!V.pdf) break;
          var v0 = page.getViewport({ scale: 1, rotation: vRotOf(page) }), dpr = Math.min(window.devicePixelRatio || 1, V.zoom > 1 ? 1.5 : 2);
          var w0 = el.clientWidth || 320, sc0 = w0 * dpr / v0.width;
          if (v0.width * v0.height * sc0 * sc0 > 12e6) sc0 = Math.sqrt(12e6 / (v0.width * v0.height));
          var c = null, tries = [1, 0.6, 0.35];
          for (var ti = 0; ti < tries.length && !c; ti++) {
            try {
              var vp = page.getViewport({ scale: sc0 * tries[ti], rotation: vRotOf(page) });
              var cc = document.createElement('canvas');
              cc.width = Math.max(1, Math.floor(vp.width));
              cc.height = Math.max(1, Math.floor(vp.height));
              var ctx = cc.getContext('2d');
              await page.render({ canvasContext: ctx, viewport: vp, intent: ti ? 'print' : 'display' }).promise;
              c = cc;
            } catch (re) { c = null; }
          }
          if (!c) {
            pg.done = true;
            if (!el.querySelector('.vrr-err')) {
              var er = document.createElement('div');
              er.className = 'vrr-err';
              er.textContent = 'Cette page n’a pas pu s’afficher dans le lecteur. Touchez « Télécharger » pour l’ouvrir avec une autre application.';
              el.insertBefore(er, el.firstChild);
            }
            continue;
          }
          var oc = el.querySelector('canvas');
          if (oc) el.replaceChild(c, oc); else el.insertBefore(c, el.firstChild);
          el.style.aspectRatio = '';
          pg.done = Math.abs(el.clientWidth - w0) < 3;
          if (!pg.done) V.again = true;
        }
      } while (V.again && V.pdf);
    } catch (e) {}
    V.running = false;
  }

  /* Rotation des pages (⟲ ⟳) : mémorisée par patron, s'ajoute à la rotation propre du PDF */
  function vRotOf(page) { return (((page && page.rotate) || 0) + (V.rot || 0) + 360) % 360; }
  async function vRotate(d) {
    if (!V.pdf) return;
    vposNow();
    V.rot = (((V.rot || 0) + d) % 360 + 360) % 360;
    vrKeep('carnet.vrot.' + V.id, V.rot);
    V.tc = {};
    await buildViewer();
    toast(V.rot ? '🔄 Page tournée de ' + V.rot + '°' : '🔄 Orientation d’origine');
  }

  async function buildViewer() {
    var box = $('#vscroll');
    box.innerHTML = '';
    box.style.setProperty('--z', V.zoom);
    V.pages = [];
    var first = await V.pdf.getPage(1), v = first.getViewport({ scale: 1, rotation: vRotOf(first) }), ar = v.width + ' / ' + v.height;
    for (var n = 1; n <= V.pdf.numPages; n++) {
      var d = document.createElement('div');
      d.className = 'vpage dos-vpage';
      d.innerHTML = '<div class="vov dos-vov"></div>';
      d.style.aspectRatio = ar;
      box.appendChild(d);
      V.pages.push({ el: d, done: false, ar: ar });
    }
    box.scrollTop = 0;
    vOv();
    vRestore(); /* le PDF s'ouvre directement au repère (sinon à la dernière position lue) */
    pageLabel();
    renderVisible();
  }

  async function openViewer(p, pjId, docId) {
    recentPush(p.id);
    S.busy = 'Ouverture du PDF…';
    render();
    var d = await getPdf(p, docId);
    S.busy = '';
    render();
    if (!d) { toast('PDF introuvable.'); return; }
    V.id = docId ? p.id + '@' + docId : p.id; V.pid = p.id; V.docId = docId || ''; V.pjId=pjId || ''; 
    V.pdf = d.pdf;
    V.zoom = 1;
    V.rot = +load('carnet.vrot.' + V.id, 0) || 0;
    V.mark = load('carnet.vmark.' + p.id, null); V.hl = load('carnet.vhl.' + p.id, {}); V.sm = load('carnet.vsm.' + p.id, {}); V.dark = 0; V.tool = ''; V.tc = {};
    var vd = docId ? docsOf(p).find(function(x) { return x.id === docId; }) : null, vt = $('#vtitle');
    vt.textContent = p.title + (vd ? ' · ' + vd.name : docsOf(p).length ? ' · patron principal' : '') + (docsOf(p).length ? ' ▾' : '');
    if (docsOf(p).length) { vt.setAttribute('data-act', 'vdocs'); vt.setAttribute('role', 'button'); vt.setAttribute('tabindex', '0'); } else { vt.removeAttribute('data-act'); vt.removeAttribute('role'); vt.removeAttribute('tabindex'); }
    $('#viewer').hidden = false;
    vTools(); vWake(true);
    toast(navigator.wakeLock ? '☀️ Écran gardé allumé pendant la lecture' : '⚠️ Ce navigateur ne peut pas garder l’écran allumé');
    document.body.style.overflow = 'hidden';
    vrcOpen(p, pjId);
    buildViewer();
  }

  async function downloadCurrentPdf() {
    var p = S.patterns.find(function(x) { return x.id === (V.pid || V.id); });
    if (!p) { toast('PDF introuvable.'); return; }
    var doc = V.docId ? docsOf(p).find(function(x) { return x.id === V.docId; }) : null;
    var blobId = V.docId || (p.source && p.source.pdf);
    if (!blobId) { toast('Fichier PDF indisponible.'); return; }
    try {
      var blob = await loadBlob(blobId);
      if (!blob) throw new Error('missing');
      var url = URL.createObjectURL(new Blob([await blob.arrayBuffer()], { type: 'application/pdf' }));
      var a = document.createElement('a');
      var base = (doc && doc.name) || p.title || 'patron';
      base = String(base).replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'patron';
      a.href = url; a.download = base + '.pdf'; a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
      toast('Téléchargement lancé.');
    } catch (e) { toast('Impossible de télécharger ce PDF.'); }
  }

  function closeViewer() {
    var sheet=document.getElementById('pdfToolSheet');if(sheet)sheet.remove();S.pdfToolReturn=null;SHEET.mode='';
    $('#viewer').classList.remove('tools-open');$('#viewer').style.removeProperty('--vsh');
    clearTimeout(V.pt); vposNow(); vWake(false);
    var hadRows = vrcClose();
    $('#viewer').hidden = true;
    document.body.style.overflow = '';
    V.pdf = null;
    V.pages = [];
    $('#vscroll').innerHTML = '';
    if (hadRows && (S.tab === 'pjd' || S.tab === 'pj')) render();
  }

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
  function rowsApply(pr, n) { var was = pr.rows || 0, r = rowsApplyRaw(pr, n), d = (pr.rows || 0) - was; if (d > 0) pr.lastRowAt = Date.now(); if (d > 0 && d <= 200) gameRows(d);
    try { if (SPR && SPR.id === pr.id && d > 0 && d <= 200) { (SPR.log = SPR.log || []).push({ t: Date.now(), e: sprEl(), n: d }); sprPersist(); } } catch (e) {}
    return r; }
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
  function vrcSubUi() {
    var box = $('#vrcSub'), pr = VRC.pr; if (!box) return;
    if (!pr) { box.hidden = true; box.innerHTML = ''; return; }
    var sb = pr.sub, x = rowStepX();
    box.hidden = false;
    box.innerHTML = sb && sb.target > 0
      ? '<button type="button" class="vrc-sl" data-r="goalMenu" aria-label="Objectif de rangs : options">' + (sb.n || 0) + ' / ' + sb.target + '</button><button type="button" data-r="10" aria-label="Ajouter dix rangs">+10</button><button type="button" data-r="x" aria-label="Ajouter ' + x + ' rangs">+' + x + '</button>'
      : '<button type="button" class="vrc-sl" data-r="goal">＋ objectif de rangs</button>';
    box.innerHTML += '<button type="button" data-r="note" aria-label="Écrire une note dans le journal" title="Note au journal">📝</button>';
    box.querySelectorAll('button').forEach(function(b) { b.classList.add('dos-btn', 'dos-btn--chip'); });
    var xb = $('#vrcXb'); if (xb) xb.textContent = '+' + x + ' rangs';
    var gd = $('#vrcGoalDrop'); if (gd) gd.hidden = !(sb && sb.target > 0);
  }

  /* ===== Compteur de rangs sur le PDF ===== */
  var VRC = { pr: null, t: null, x: 0, y: 0, drag: false, arm: 0, st: null };
  function vrcProject(p, pjId) {
    var l = projectsOf(p.id), pr = pjId && l.find(function(x) { return x.id === pjId; });
    if(pjId) return pr && (pjStageOf(pr)==='wip' || pjStageOf(pr)==='attente') ? pr : null;
    var lw = l.filter(function(x) { return pjStageOf(x) === 'wip'; }).sort(function(a, b) { return (b.act || 0) - (a.act || 0); });
    if (!lw.length) lw = l.filter(function(x) { return pjStageOf(x) === 'attente'; });
    return lw.length===1 ? lw[0] : null;
  }
  function vrcOpen(p, pjId) {
    var el = $('#vrc'), pr = vrcProject(p, pjId);
    VRC.pr = pr; syncCounterButton();
    if (!pr) { el.hidden = true; return; }
    var pos = load('carnet.vrcPos', null), mn = load('carnet.vrcMin', 0);
    el.hidden = false; el.classList.toggle('min', !!mn); syncCounterButton();
    $('#vrcMenu').hidden = true;
    $('#vrcPj').textContent = 'Projet : ' + (pr.name || 'Sans nom');
    $('#vrcV').textContent = pr.rows || 0;
    vrcStat(); vrcSubUi();
    vrcPlace(pos);
  }
  /* l'ancien bouton « Recentrer le compteur » de l'en-tête a été supprimé : toucher le petit numéro rouvre la bulle réduite */
  function syncCounterButton() {}
  function restoreCounter() {
    var p=S.patterns.find(function(x){return x.id===(V.pid || V.id);});
    var pr=VRC.pr && S.projects.find(function(x){return x.id===VRC.pr.id;});
    if(!pr && p) pr=vrcProject(p,V.pjId);
    if(!pr) {toast('Ouvrez le PDF depuis un projet (en attente ou en cours) pour afficher son compteur.');return;}
    VRC.pr=pr; var el=$('#vrc');el.hidden=false;el.classList.remove('min','custom','scrolling');el.style.left='';el.style.top='';
    $('#vrcMenu').hidden=true;$('#vrcV').textContent=pr.rows||0;$('#vrcPj').textContent='Projet : '+pr.name;
    vrKeep('carnet.vrcMin',0);vrKeep('carnet.vrcPos',null);vrcStat();vrcSubUi();vrcPlace(null);syncCounterButton();
  }
  var SHEET = { mode: '', snap: 'half', page: 1 };
  function vCurPage() {
    var box = $('#vscroll'), ref = box.scrollTop + 90, k = 0;
    var pdx = pdfHost(); if (pdx) return pdx.engine.pageIndexAt(V.pages.map(function(pg) { return pg.el.offsetTop; }), ref, 0) + 1;
    V.pages.forEach(function(pg, i) { if (pg.el.offsetTop <= ref) k = i; });
    return k + 1;
  }
  function sheetTitle() {
    if (SHEET.mode === 'note') return 'Note au journal';
    var cur = TOOLS.find(function(t) { return t[0] === S.toolSub; });
    return cur ? cur[1] : 'Outils du PDF';
  }
  function sheetHeadHtml() {
    var back = SHEET.mode !== 'note' && S.toolSub ? '<button class="icon-btn" data-act="toolSub" data-v="" aria-label="Retour à la liste des outils">‹</button>' : '';
    return dz(back) + '<h2 class="dos-h3 dos-grow">' + esc(sheetTitle()) + '</h2><button type="button" class="dos-btn" data-act="pdfToolsReturn" aria-label="Fermer et revenir au PDF">Fermer ' + blissIco('close') + '</button>';
    
  }
  function noteCtx(pr) {
    var pdx = pdfHost(); if (pdx) return pdx.engine.noteCtxText(!!V.pages.length, SHEET.page, pr && pr.rows);
    var parts = [];
    if (V.pages.length) parts.push('p. ' + (SHEET.page || 1));
    if (pr && pr.rows) parts.push('rang ' + pr.rows);
    return parts.join(' · ');
  }
  function noteSheetHtml(pr) {
    return '<div class="dos-col"><textarea class="dos-input" id="pdfNoteText" rows="2" aria-label="Note au journal" placeholder="Une idée, une modification, une remarque…">' + esc(S.pdfNote || '') + '</textarea>' +
      '<span class="dos-muted">Ajoutée au journal' + (noteCtx(pr) ? ' · ' + esc(noteCtx(pr)) : '') + '</span>' +
      '<div class="dos-row dos-end"><button type="button" class="dos-btn" data-act="pdfNoteClear">Effacer</button><button type="button" class="dos-btn dos-btn--primary" data-act="pdfNoteSave">Enregistrer</button></div></div>';
    
  }
  function sheetVsh(panel) {
    var sh = document.getElementById('pdfToolSheet'), kb = sh ? (parseFloat(sh.style.bottom) || 0) : 0;
    $('#viewer').style.setProperty('--vsh', Math.round(panel.offsetHeight + kb) + 'px');
  }
  function sheetSize(panel, snap) {
    var vh = window.innerHeight;
    var pdx = pdfHost();
    if (pdx) { var hs = pdx.engine.sheetHeights(vh, snap); if (snap !== 'compact') SHEET.snap = snap; panel.style.height = hs.height; panel.style.maxHeight = hs.maxHeight; sheetVsh(panel); return; }
    if (snap === 'compact') { panel.style.height = ''; panel.style.maxHeight = Math.round(vh * 0.6) + 'px'; }
    else { SHEET.snap = snap; panel.style.maxHeight = ''; panel.style.height = Math.round(vh * (snap === 'full' ? 0.9 : 0.52)) + 'px'; }
    sheetVsh(panel);
  }
  function sheetDrag(panel) {
    var top = panel.querySelector('.pdf-tool-top, .dos-pdfsheet__top'), st = null;
    top.addEventListener('pointerdown', function(e) {
      if (e.target.closest('button')) return;
      st = { y: e.clientY, h: panel.offsetHeight, moved: false, id: e.pointerId };
      try { top.setPointerCapture(e.pointerId); } catch (x) {}
      panel.style.transition = 'none';
    });
    top.addEventListener('pointermove', function(e) {
      if (!st || e.pointerId !== st.id) return;
      var dy = e.clientY - st.y;
      if (Math.abs(dy) > 6) st.moved = true;
      if (!st.moved) return;
      panel.style.maxHeight = ''; panel.style.height = Math.max(80, Math.min(window.innerHeight * 0.92, st.h - dy)) + 'px';
      sheetVsh(panel);
    });
    function end(e) {
      if (!st || e.pointerId !== st.id) return;
      var was = st, vh = window.innerHeight, compact = panel.classList.contains('compact'), h = panel.offsetHeight;
      st = null; panel.style.transition = '';
      if (!was.moved) { if (!compact) sheetSize(panel, SHEET.snap === 'full' ? 'half' : 'full'); return; }
      if (h < (compact ? was.h * 0.6 : vh * 0.3)) { returnToPdf(); return; }
      if (compact) { sheetSize(panel, 'compact'); return; }
      sheetSize(panel, h > vh * 0.72 ? 'full' : 'half');
    }
    top.addEventListener('pointerup', end); top.addEventListener('pointercancel', end);
  }
  function sheetKeyboard() {
    var vv = window.visualViewport, sh = document.getElementById('pdfToolSheet');
    if (!vv || !sh) return;
    sh.style.bottom = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) + 'px';
    var pn = sh.querySelector('.pdf-tool-panel, .dos-pdfsheet__panel'); if (pn) sheetVsh(pn);
  }
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', sheetKeyboard); window.visualViewport.addEventListener('scroll', sheetKeyboard); }
  function openPdfSheet(mode) {
    if (!V.pdf) return;
    if (S.toolSheet) { S.toolSub = S.toolSheet.prevSub || ''; S.toolSheet = null; toolSheetSync(); }
    if (document.getElementById('pdfToolSheet') && SHEET.mode === mode) { returnToPdf(); return; }
    vrcFlush(); var pr = VRC.pr;
    if (mode === 'note' && !pr) { toast('Ouvrez le PDF depuis un projet en cours pour écrire dans son journal.'); return; }
    if (!S.pdfToolReturn) {
      S.pdfToolReturn = { tab: S.tab, sub: S.sub, curProj: S.curProj, toolSub: S.toolSub, scroll: window.scrollY, tnPj: S.tnPj, projectId: pr ? pr.id : '' };
      S.tnPj = pr ? pr.id : '';
      S.toolSub = '';
    }
    SHEET.mode = mode; SHEET.page = vCurPage();
    vposNow();
    var old = document.getElementById('pdfToolSheet'); if (old) old.remove();
    var sheet = document.createElement('div');
    sheet.id = 'pdfToolSheet'; sheet.className = ('dos-pdfsheet');
    sheet.innerHTML = '<section class="' + (('dos-pdfsheet__panel')) + (mode === 'note' ? ' compact' : '') + '" role="dialog" aria-label="' + (mode === 'note' ? 'Note au journal' : 'Outils du PDF') + '"><div class="' + (('dos-pdfsheet__top')) + '"><div class="' + (('dos-sheet__handle')) + '"></div><div class="' + (('dos-pdfsheet__head')) + '" id="pdfToolHead">' + sheetHeadHtml() + '</div></div><div id="pdfToolSheetBody">' + (mode === 'note' ? noteSheetHtml(pr) : viewTools() + toolNoteHtml()) + '</div></section>';
    $('#viewer').appendChild(sheet);
    $('#viewer').classList.add('tools-open');
    var panel = sheet.querySelector('.pdf-tool-panel, .dos-pdfsheet__panel');
    sheetSize(panel, mode === 'note' ? 'compact' : SHEET.snap);
    sheetDrag(panel);
    if (mode === 'note') { var ta = $('#pdfNoteText'); if (ta) setTimeout(function() { ta.focus(); }, 80); }
  }
  function openPdfTools() { openPdfSheet('tools'); }
  function returnToPdf() {
    var ctx = S.pdfToolReturn; if (!ctx) return;
    var sheet = document.getElementById('pdfToolSheet'); if (sheet) sheet.remove();
    var vw = $('#viewer'); vw.classList.remove('tools-open'); vw.style.removeProperty('--vsh');
    SHEET.mode = '';
    S.toolSub = ctx.toolSub || ''; S.tnPj = ctx.tnPj || ''; S.pdfToolReturn = null;
    render();
    document.body.style.overflow = 'hidden'; vWake(true);
    if (VRC.pr) { $('#vrcV').textContent = VRC.pr.rows || 0; vrcStat(); vrcSubUi(); vrcPlace(load('carnet.vrcPos', null)); }
    syncCounterButton();
  }
  function journalToolProject() {
    var id=S.pdfToolReturn && S.pdfToolReturn.projectId || S.tnPj;
    return S.projects.find(function(p){return p.id===id && pjStageOf(p)==='wip';});
  }
  function vrcFmt(ms) {
    var pdx = pdfHost(); if (pdx) return pdx.engine.vrcFmt(ms);
    var s = Math.round(ms / 1000);
    if (s < 60) return s + ' s';
    var m = Math.floor(s / 60);
    if (m < 60) return m + ' min' + (m < 10 && s % 60 ? ' ' + String(s % 60).padStart(2, '0') : '');
    return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
  }
  function vrcStat() {
    var el = $('#vrcSt'), pr = VRC.pr;
    if (!pr) { el.hidden = true; return; }
    var pdx = pdfHost(); if (pdx) { var o2 = pdx.engine.vrcStatText(pr); el.textContent = o2; el.hidden = !o2; return; }
    var t = pr.rts || [], iv = [], i;
    for (i = 1; i < t.length; i++) { var d = t[i] - t[i - 1]; if (d > 0 && d < 900000) iv.push(d); }
    var tot = pr.rowsTotal || 0, rows = pr.rows || 0, out = '';
    if (iv.length) {
      var l = iv.slice(-20), avg = l.reduce(function(a, b) { return a + b; }, 0) / l.length;
      out = '⏱ ' + vrcFmt(avg) + ' / rang';
      if (tot > rows) out += ' · reste ≈ ' + vrcFmt(avg * (tot - rows));
      else if (tot) out += ' · terminé 🎉';
    } else if (tot) out = rows + ' / ' + tot + ' rangs';
    el.textContent = out; el.hidden = !out;
  }
  function vrcPlace(pos) {
    var el = $('#vrc'), box = $('#viewer');
    if (!pos || typeof pos.x !== 'number') { el.classList.remove('custom'); el.style.left = el.style.top = ''; return; }
    var W = box.clientWidth, H = box.clientHeight, w = el.offsetWidth, h = el.offsetHeight;
    var pdx = pdfHost(); if (pdx) { var xy = pdx.engine.placeXY(pos, W, H, w, h); el.classList.add('custom'); el.style.left = xy.x + 'px'; el.style.top = xy.y + 'px'; return; }
    var x = Math.max(4, Math.min(W - w - 4, pos.x * W)), y = Math.max(4, Math.min(H - h - 4, pos.y * H));
    el.classList.add('custom'); el.style.left = x + 'px'; el.style.top = y + 'px';
  }
  function vrcFlush() { if (VRC.t) { clearTimeout(VRC.t); VRC.t = null; saveProjectsQuiet(); } }
  function vrcClose() {
    var had = !!VRC.pr; vrcFlush(); VRC.pr = null; $('#vrc').hidden = true; $('#vrcMenu').hidden = true; return had;
  }
  function vrcAdd(n) {
    var pr = VRC.pr; if (!pr) return;
    if (!rowsApply(pr, n)) return;
    vrcStat(); vrcSubUi();
    var v = $('#vrcV'), nb = $('#vrcN');
    v.textContent = pr.rows;
    nb.classList.remove('bump'); void nb.offsetWidth; nb.classList.add('bump');
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    clearTimeout(VRC.t); VRC.t = setTimeout(function() { VRC.t = null; saveProjectsQuiet(); }, 600);
  }
  pjAudBind();
  blissViewerInit(); /* avant la liaison des événements du compteur */
  (function() {
    var el = $('#vrc'), menu = $('#vrcMenu'), rst = $('#vrcReset'), sd = null;
    function disarm() { VRC.arm = 0; rst.classList.remove('arm'); rst.textContent = 'Remettre à 0'; }
    el.addEventListener('click', function(e) {
      var b = e.target.closest('[data-r]');
      if (!b) { return; }
      var r = b.dataset.r;
      if (r === 'reset') {
        if (!VRC.arm) { VRC.arm = 1; rst.classList.add('arm'); rst.textContent = 'Appuyer encore pour confirmer'; clearTimeout(VRC.st); VRC.st = setTimeout(disarm, 3000); }
        else { disarm(); vrcAdd(0); menu.hidden = true; }
        return;
      }
      if (r === 'total') {
        menu.hidden = true;
        dlgOpen({ title: 'Nombre de rangs au total', text: 'Sert à estimer le temps restant (0 pour effacer).', input: true, value: VRC.pr && VRC.pr.rowsTotal ? String(VRC.pr.rowsTotal) : '', ok: 'Enregistrer', placeholder: 'ex. 180', check: function(v) { return /^\d{1,5}$/.test(v) ? '' : 'Entrez un nombre.'; } }).then(function(v) {
          if (v == null || !VRC.pr) return;
          pjSetRowsTotal(VRC.pr, v); vrcFlush(); saveProjectsQuiet(); vrcStat();
        });
        return;
      }
      if (r === 'note') { menu.hidden = true; openPdfSheet('note'); return; }
      if (r === 'x') { vrcAdd(rowStepX()); menu.hidden = true; return; }
      if (r === 'step') { menu.hidden = true; askStepX().then(function(ok) { if (ok) vrcSubUi(); }); return; }
      if (r === 'goalMenu') { menu.hidden = !menu.hidden; return; }
      if (r === 'goal') {
        menu.hidden = true;
        var gp = VRC.pr; if (!gp) return;
        askGoal(gp).then(function(ok) { if (ok) { saveProjectsQuiet(); vrcSubUi(); toast('Objectif de ' + gp.sub.target + ' rangs enregistré.'); } });
        return;
      }
      if (r === 'goalDrop') {
        menu.hidden = true;
        askConfirm('Abandonner l’objectif ?', 'Ce compteur précis sera supprimé. Vos rangs restent comptés.', 'Abandonner').then(function(y) { if (y && VRC.pr) { pjDropGoal(VRC.pr); saveProjectsQuiet(); vrcSubUi(); } });
        return;
      }
      if (r === 'min') { var m = !el.classList.contains('min'); el.classList.toggle('min', m); vrKeep('carnet.vrcMin', vrCounterMin(m)); syncCounterButton(); menu.hidden = true; vrcPlace(load('carnet.vrcPos', null)); return; }
      vrcAdd(parseInt(r, 10));
      if (r === '10' || r === '-10') menu.hidden = true;
    });
    /* le numéro : toucher = options, glisser = déplacer le compteur */
    var nb = $('#vrcN');
    nb.addEventListener('pointerdown', function(e) {
      sd = { x: e.clientX, y: e.clientY, r: el.getBoundingClientRect(), moved: false, id: e.pointerId };
      try { nb.setPointerCapture(e.pointerId); } catch (x) {}
    });
    nb.addEventListener('pointermove', function(e) {
      if (!sd || e.pointerId !== sd.id) return;
      var dx = e.clientX - sd.x, dy = e.clientY - sd.y;
      if (!sd.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
      sd.moved = true; menu.hidden = true;
      var vb = $('#viewer').getBoundingClientRect(), w = sd.r.width, h = sd.r.height;
      var x = Math.max(4, Math.min(vb.width - w - 4, sd.r.left - vb.left + dx)), y = Math.max(4, Math.min(vb.height - h - 4, sd.r.top - vb.top + dy));
      el.classList.add('custom'); el.style.left = x + 'px'; el.style.top = y + 'px';
    });
    function end(e) {
      if (!sd || e.pointerId !== sd.id) return;
      var was = sd; sd = null;
      if (was.moved) {
        var vb = $('#viewer').getBoundingClientRect(), r = el.getBoundingClientRect();
        vrKeep('carnet.vrcPos', vrCounterPos(r, vb));
      } else if (e.type === 'pointerup') { disarm(); if(el.classList.contains('min'))restoreCounter();else menu.hidden = !menu.hidden; }
    }
    nb.addEventListener('keydown',function(e){if(e.key==='Enter' || e.key===' '){e.preventDefault();if(el.classList.contains('min'))restoreCounter();else menu.hidden=!menu.hidden;}});
    nb.addEventListener('pointerup', end); nb.addEventListener('pointercancel', end);
    /* toucher ailleurs ferme le menu */
    $('#vscroll').addEventListener('pointerdown', function() { menu.hidden = true; disarm(); }, { passive: true });
    window.addEventListener('resize', function() { if (VRC.pr) vrcPlace(load('carnet.vrcPos', null)); });
    window.addEventListener('pagehide', vrcFlush);
  })();

  /* ===== Zoom (pincement / Ctrl+molette / boutons sur PC) ===== */
  function vClear(pg) {
    var oc = pg.el.querySelector('canvas');
    if (oc) oc.remove();
    pg.el.style.aspectRatio = pg.ar; pg.done = false;
  }
  function setZoom(z, mx, my) {
    if (!V.pdf) return;
    var pdx = pdfHost(); z = pdx ? pdx.engine.clampZoom(z) : Math.max(0.6, Math.min(4, z));
    if (Math.abs(z - V.zoom) < 0.001) return;
    var box = $('#vscroll'), r = box.getBoundingClientRect();
    if (mx == null) { mx = r.left + r.width / 2; my = r.top + r.height / 2; }
    var cx = mx - r.left, cy = my - r.top;
    var fx = (box.scrollLeft + cx) / Math.max(1, box.scrollWidth), fy = (box.scrollTop + cy) / Math.max(1, box.scrollHeight);
    V.zoom = z; box.style.setProperty('--z', z);
    box.scrollLeft = fx * box.scrollWidth - cx; box.scrollTop = fy * box.scrollHeight - cy;
    clearTimeout(V.zt); V.zt = setTimeout(vRerender, 220);
  }
  function vRerender() {
    if (!V.pdf) return;
    var box = $('#vscroll'), top = box.scrollTop, bot = top + box.clientHeight;
    V.pages.forEach(function(pg) {
      var y = pg.el.offsetTop, h = pg.el.offsetHeight;
      if (y + h < top - 900 || y > bot + 900) vClear(pg); else pg.done = false;
    });
    renderVisible();
  }
  (function() {
    var sc = $('#vscroll'), pz = null;
    function dist(e) { return Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }
    function mid(e) { return [(e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2]; }
    sc.addEventListener('touchstart', function(e) { if (e.touches.length === 2) { pz = { d: dist(e), z: V.zoom }; V.pinch = 1; } }, { passive: true });
    sc.addEventListener('touchmove', function(e) {
      if (!pz || e.touches.length !== 2) return;
      e.preventDefault();
      var m = mid(e); setZoom(pz.z * dist(e) / pz.d, m[0], m[1]);
    }, { passive: false });
    function end(e) { if (pz && e.touches.length < 2) { pz = null; setTimeout(function() { V.pinch = 0; }, 350); } }
    sc.addEventListener('touchend', end); sc.addEventListener('touchcancel', end);
    sc.addEventListener('wheel', function(e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault(); setZoom(V.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX, e.clientY);
    }, { passive: false });
  })();

  /* Page figée sur iPhone : pas de zoom de la page par pincement (Safari ignore user-scalable=no). Le zoom du lecteur PDF passe par ses propres événements « touch » et par − / +. */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function(n) { document.addEventListener(n, function(e) { e.preventDefault(); }, { passive: false }); });

  /* ===== Écran allumé pendant la lecture ===== */
  var WL = null;
  async function vWake(on) {
    try {
      if (on) {
        if (!WL && navigator.wakeLock) { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', function() { WL = null; }); }
      } else if (WL) { var w = WL; WL = null; await w.release(); }
    } catch (e) { WL = null; }
  }
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'visible' && V.pdf) vWake(true); });

  /* ===== Repère du rang, surlignage, mode sombre ===== */
  function vTools() {
    $('#vmark').classList.toggle('on', V.tool === 'mark');
    $('#vhl').classList.toggle('on', V.tool === 'hl');
    $('#vmark').setAttribute('aria-pressed', V.tool === 'mark' ? 'true' : 'false');
    $('#vhl').setAttribute('aria-pressed', V.tool === 'hl' ? 'true' : 'false');
    $('#vsm').classList.toggle('on', V.tool === 'sm');
    $('#vsm').setAttribute('aria-pressed', V.tool === 'sm' ? 'true' : 'false');
    $('#vmark').title = V.tool === 'mark' ? 'Repère actif — toucher le PDF pour poser, toucher ici pour annuler' : 'Poser un repère de rang';
    V.dark=0;
    $('#vscroll').className = 'vscroll dos-vscroll d' + (V.dark || 0) + (V.tool ? ' tool' : '');
  }
  function vToolSet(t) {
    V.tool = V.tool === t ? '' : t; vTools();
    var msg = {
      mark: ['Repère activé : touchez la ligne où vous en êtes. Il se désactive après la pose.', 'Repère annulé.'],
      hl: ['Surlignage activé : touchez une ligne pour la surligner, touchez-la encore pour l’enlever.', 'Surlignage désactivé.'],
      sm: ['Marqueurs activés : touchez une ligne pour poser un marqueur dans la marge, touchez-le encore pour l’enlever.', 'Marqueurs désactivés.']
    }[t];
    toast(msg[V.tool ? 0 : 1]);
  }
  function vOvPage(i) {
    var pg = V.pages[i], o = pg && pg.el.querySelector('.vov');
    if (!o) return;
    var pdx = pdfHost(); if (pdx) { o.innerHTML = pdx.engine.overlayHtml(V.hl, V.mark, V.sm, i); return; }
    var h = '';
    (V.hl[i] || []).forEach(function(r) { h += '<i class="vhl" style="left:' + r.x0 * 100 + '%;top:' + r.y0 * 100 + '%;width:' + (r.x1 - r.x0) * 100 + '%;height:' + (r.y1 - r.y0) * 100 + '%"></i>'; });
    if (V.mark && V.mark.i === i) h += '<i class="vmk" style="top:' + V.mark.y * 100 + '%"></i>';
    ((V.sm && V.sm[i]) || []).forEach(function(m) { h += '<i class="vsm" style="left:' + m.x * 100 + '%;top:' + m.y * 100 + '%"></i>'; });
    o.innerHTML = h;
  }
  function vOv() { V.pages.forEach(function(pg, i) { vOvPage(i); }); }
  function vRestore() {
    var box = $('#vscroll'), useMark = !!(V.mark && V.pages[V.mark.i]), t = useMark ? V.mark : load('carnet.vpos.' + V.id, null);
    if (!t || !V.pages[t.i]) return;
    var el = V.pages[t.i].el, f = useMark ? V.mark.y : t.f;
    var pdx = pdfHost(); if (pdx) { box.scrollTop = pdx.engine.restoreTop(el.offsetTop, el.offsetHeight, f, box.clientHeight, useMark); return; }
    box.scrollTop = Math.max(0, el.offsetTop + f * el.offsetHeight - (useMark ? box.clientHeight * 0.3 : 90));
  }
  function vposNow() {
    if (!V.pdf || !V.pages.length) return;
    var box = $('#vscroll'), ref = box.scrollTop + 90, k = 0;
    var pdx = pdfHost();
    if (pdx) k = pdx.engine.pageIndexAt(V.pages.map(function(pg) { return pg.el.offsetTop; }), ref, 0); else V.pages.forEach(function(pg, i) { if (pg.el.offsetTop <= ref) k = i; });
    var el = V.pages[k].el;
    if (pdx) { vrKeep('carnet.vpos.' + V.id, vrPosValue(k, pdx.engine.posFraction(ref, el.offsetTop, el.offsetHeight).f)); return; }
    vrKeep('carnet.vpos.' + V.id, vrPosValue(k, Math.max(0, Math.min(1, (ref - el.offsetTop) / Math.max(1, el.offsetHeight)))));
  }
  function vposSave() { clearTimeout(V.pt); V.pt = setTimeout(vposNow, 600); }
  async function vLine(i, fx, fy) {
    try {
      var page = await V.pdf.getPage(i + 1), v0 = page.getViewport({ scale: 1, rotation: vRotOf(page) }), W = v0.width, H = v0.height;
      var tc = V.tc[i] || (V.tc[i] = await page.getTextContent());
      var its = [];
      tc.items.forEach(function(t) {
        if (!t.str || !t.str.trim()) return;
        var hh = t.height || Math.abs(t.transform[3]) || 10;
        var a = v0.convertToViewportPoint(t.transform[4], t.transform[5]), b = v0.convertToViewportPoint(t.transform[4] + t.width, t.transform[5] + hh);
        var yt = Math.min(a[1], b[1]), yb = Math.max(a[1], b[1]), hv = yb - yt;
        its.push({ x0: Math.min(a[0], b[0]) / W, x1: Math.max(a[0], b[0]) / W, y0: yt / H, y1: (yb + hv * 0.25) / H, m: (yt + hv * 0.6) / H, hh: hv / H });
      });
      var best = null, bd = 1e9;
      its.forEach(function(t) { var d = Math.abs(t.m - fy); if (d < bd) { bd = d; best = t; } });
      if (!best || bd > best.hh * 1.3) return null;
      var row = its.filter(function(t) { return Math.abs(t.m - best.m) < best.hh * 0.5; });
      return {
        x0: Math.max(0, Math.min.apply(null, row.map(function(t) { return t.x0; })) - 0.006),
        x1: Math.min(1, Math.max.apply(null, row.map(function(t) { return t.x1; })) + 0.006),
        y0: Math.min.apply(null, row.map(function(t) { return t.y0; })),
        y1: Math.max.apply(null, row.map(function(t) { return t.y1; }))
      };
    } catch (e) { return null; }
  }
  $('#vscroll').addEventListener('click', function(e) {
    if (!V.tool || V.pinch || !V.pdf) return;
    var el = e.target.closest('.vpage'); if (!el) return;
    var i = V.pages.findIndex(function(pg) { return pg.el === el; }); if (i < 0) return;
    var r = el.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    vLine(i, fx, fy).then(function(L) {
      if (!V.pdf) return;
      if (V.tool === 'mark') {
        var mk = vrToggleMark(i, fy, L), o = mk.prev;
        if (mk.removed) { vrKeep('carnet.vmark.' + V.id, null); vOvPage(i); V.tool='';vTools();toast('Repère retiré · mode désactivé'); return; }
        if (o) vOvPage(o.i);
        vOvPage(i); vrKeep('carnet.vmark.' + V.id, V.mark);
        V.tool='';vTools();
        toast('Repère posé et enregistré ✓');
      } else if (V.tool === 'sm') {
        if (vrToggleSm(i, fy, L)) toast('Marqueur posé dans la marge ✓'); else toast('Marqueur retiré.');
        vOvPage(i); vrKeep('carnet.vsm.' + V.id, V.sm);
      } else {
        vrToggleHl(i, fx, fy, L);
        vOvPage(i); vrKeep('carnet.vhl.' + V.id, V.hl);
      }
    });
  });

  function openP(id) {
    recentPush(id);
    S.cur = id;
    S.tab = 'det';
    S.sub = 'fiche';
    S.editMode = false;
    S.activeSize = '';
    S.delAsk = false;
    S.sim = { sts: '', rows: '' };
    render();
    window.scrollTo(0, 0);
  }

  /* ============ Export & Sauvegarde ============ */
  function brief(p) {
    var f = p.f, b = [];
    b.push('Crée un patron de tricot' + (f.garment ? ' : ' + f.garment.toLowerCase() : '') + (f.target ? ' pour ' + f.target.toLowerCase() : '') + '.');
    var d = [];
    ['silhouette', 'length', 'neckline', 'sleeves', 'sleeve_shape', 'shoulder', 'construction'].forEach(function(k) { if (filled(f[k])) d.push(f[k]); });
    if (d.length) b.push('Coupe : ' + d.join(', ') + '.');
    if (filled(f.ease_cm)) b.push('Aisance au buste : ' + f.ease_cm + ' cm.');
    if ((f.sizes || []).length) b.push('Tailles : ' + f.sizes.join(', ') + '.');
    if (f.gauge_sts && f.gauge_rows) b.push('Échantillon : ' + f.gauge_sts + ' mailles et ' + f.gauge_rows + ' rangs pour 10 cm.');
    return b.join(' ');
  }

  function photoFile(ph) { return 'photos/' + ph.id + '.jpg'; }
  function selected() { return S.patterns.filter(function(p) { return !S.exp.valid || p.status === 'validé'; }); }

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

  function mergeById(cur, inc) {
    var out = (cur || []).slice();
    (inc || []).forEach(function(x) {
      var i = x && x.id ? out.findIndex(function(y) { return y.id === x.id; }) : -1;
      if (i >= 0) out[i] = x; else out.push(x);
    });
    return out;
  }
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
  var backupRunning=false, backupArtifact=null;
  var ZIP_CRC_TABLE=(function(){var a=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;a[n]=c>>>0;}return a;})();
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
  var BACKUP_PART_BYTES = 200 * 1048576; /* taille max d'une partie du ZIP (200 Mo) */
  var BACKUP_LABELS = {pdf_:'PDF',img_:'photos',th_:'miniatures',docm_:'médias doc',pjc_:'photos projets',pjp_:'photos projets',pja_:'notes vocales',wall_:'fonds',idea_:'idées',inspo_:'inspiration',igp_:'photos Instagram'};
  function bkSize(n) {return n>=1073741824 ? (n/1073741824).toFixed(1).replace('.',',')+' Go' : Math.max(1,Math.round(n/1048576))+' Mo';}
  function bkPad(n) {return (n<10?'0':'')+n;}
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
      var data={v:1,at:Date.now(),patterns:S.patterns.map(lite),folders:S.folders,projects:S.projects,grids:S.grids,docs:S.docs,ideas:S.ideas,wish:S.wish,boards:S.boards,scratchpad:S.scratchpad,bujo:bjBackup(),ui:{wallpaperId:S.ui.wallpaperId||'',stats:S.ui.stats||null,island:S.ui.island||null}};
      data.viewer = {}; try { for (var ki = 0; ki < localStorage.length; ki++) { var kk = localStorage.key(ki); if (/^carnet\.(vhl|vmark|vsm|vpos|archiveBureau)\./.test(kk)) data.viewer[kk] = load(kk, null); } } catch (e) {}
      var keys=Array.from(new Set((await IDB.keys()).concat(Array.from(blobs.keys())))).filter(function(k){return !String(k).startsWith('meta_');});
      var required=new Set();
      function refs(x,key) {
        if(!x)return;
        if(typeof x==='string') {if(/^(pdf_|img_|th_|docm_|pjc_|pjp_|pja_|wall_|idea_|inspo_)/.test(x) && !['raw','text','content','note','name','title','file'].includes(key))required.add(x);return;}
        if(Array.isArray(x))x.forEach(function(y){refs(y,key);});else if(typeof x==='object')Object.keys(x).forEach(function(k){refs(x[k],k);});
      }
      refs(data,'');
      data.photosIg = load('carnet.photosIg', []); /* liste, ordre et légendes des posts Instagram (ajoutée après le contrôle des références : une légende n'est pas un fichier) */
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
    await restoreData(data);
  }
  async function restoreData(data) {
    patternsReplace(mergeById(S.patterns, data.patterns));
    foldersReplace(mergeById(S.folders, data.folders));
    projectsReplace(mergeById(S.projects, data.projects));
    migratePjV32();
    saveProjects();
    gridsReplace(mergeById(S.grids, data.grids), true);
    docsReplace(mergeById(S.docs, data.docs));
    ideasReplace(mergeById(S.ideas, data.ideas));
    bjRestore(data.bujo);
    if (data.wish && typeof data.wish === 'object') { S.wish.yarns = mergeById(S.wish.yarns, data.wish.yarns || []); S.wish.patterns = mergeById(S.wish.patterns, data.wish.patterns || []); wishSave(); }
    if (data.boards) { boardsReplace(mergeById(S.boards, data.boards), true); }
    if (data.scratchpad && !S.scratchpad) { S.scratchpad = data.scratchpad; toolsSave('carnet.scratchpad', S.scratchpad); }
    if (data.ui && data.ui.stats && !S.ui.stats) { stUiValue('stats', data.ui.stats); saveUiCfg(); }
    if (data.ui && data.ui.island && !S.ui.island) { stUiValue('island', data.ui.island); saveUiCfg(); }
    if (data.ui && data.ui.wallpaperId && !S.ui.wallpaperId) { stUiValue('wallpaperId', data.ui.wallpaperId); saveUiCfg(); }
    if (Array.isArray(data.photosIg) && data.photosIg.length && !(load('carnet.photosIg', []) || []).length) keep('carnet.photosIg', data.photosIg);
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
  async function pickBackup(list) {
    var groups = {}, order = [];
    list.forEach(function(f) { var key = /\.zip$/i.test(f.name) ? f.name.replace(/-partie-\d+-sur-\d+/i, '') : f.name; if (!groups[key]) { groups[key] = []; order.push(key); } groups[key].push(f); });
    var infos = [];
    try { await needZip(); } catch (e) { return list; }
    for (var key of order) {
      var fs = groups[key].slice().sort(function(a, b) { return a.name.localeCompare(b.name); }), info = null;
      if (/\.zip$/i.test(fs[0].name)) {
        try { var z = await JSZip.loadAsync(fs[0]), de = z.file('data.json'); if (de) info = JSON.parse(await de.async('string')); } catch (e) {}
      }
      var size = fs.reduce(function(t, f) { return t + f.size; }, 0), mm = /-sur-(\d+)/i.exec(fs[0].name), exp = mm ? +mm[1] : 1;
      var when = new Date(info && info.at ? info.at : fs[0].lastModified).toLocaleString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      var parts = [];
      if (info) [['patterns', 'patron(s)'], ['projects', 'projet(s)'], ['grids', 'grille(s)'], ['docs', 'document(s)'], ['ideas', 'idée(s)'], ['folders', 'dossier(s)']].forEach(function(c) { if ((info[c[0]] || []).length) parts.push(info[c[0]].length + ' ' + c[1]); });
      else parts.push('contenu non détaillé (ancien format ou partie sans données)');
      parts.push((size / 1048576).toFixed(1) + ' Mo' + (exp > 1 ? ' · ' + fs.length + '/' + exp + ' partie(s)' + (fs.length < exp ? ' ⚠ incomplet' : '') : ''));
      infos.push({ label: when + ' — ' + fs[0].name.replace(/-partie-\d+-sur-\d+/i, ''), sub: parts.join(' · '), files: fs, full: !!info });
    }
    if (infos.length === 1 && !infos[0].full) return list;
    infos.sort(function(a, b) { return b.label < a.label ? -1 : 1; });
    var i = await dlgOpen({ title: infos.length > 1 ? 'Quelle sauvegarde restaurer ?' : 'Restaurer cette sauvegarde ?', text: 'Les éléments existants sont fusionnés, ceux de la sauvegarde remplacent leurs doublons.', choices: infos, ok: 'Restaurer' });
    return i === null || i === undefined ? null : infos[i].files;
  }
  async function restoreBackup(arg) {
    var list = Array.isArray(arg) ? arg : [arg];
    if (list.length && list[0] && list[0].name) { S.busy = 'Lecture des sauvegardes…'; render(); var pk = await pickBackup(list); S.busy = ''; render(); if (!pk) return; list = pk; }
    var file = list[0];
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

  /* ============ Outils Tricot : 1) Calculateur de Rangs Raccourcis & 2) Convertisseur d'échantillon ============ */
  function computeShortRows() {
    var total = Math.max(4, parseInt(S.sr.totalSts, 10) || 60);
    var centre = Math.max(0, Math.min(total - 4, parseInt(S.sr.centreSts, 10) || 20));
    var turns = Math.max(1, Math.min(30, parseInt(S.sr.turns, 10) || 4));
    var sideSts = total - centre;
    var sideEach = Math.floor(sideSts / 2);
    var remSide = sideSts % 2;

    if (sideEach < turns) {
      return { error: 'Pas assez de mailles sur les côtés (' + sideEach + ' m. par côté) pour effectuer ' + turns + ' allers-retours. Réduisez les mailles centrales ou le nombre de tours.' };
    }

    var baseStep = Math.floor(sideEach / turns);
    var extra = sideEach % turns;
    var segments = [];
    for (var i = 0; i < turns; i++) {
      segments.push(baseStep + (i < extra ? 1 : 0));
    }

    var methodNames = {
      gSR: { name: 'Rangs raccourcis à l\'allemande (German Short Rows)', turn: 'tourner l\'ouvrage et faire une maille double (DS)', resolve: 'tricoter les 2 brins de la maille double ensemble' },
      wnt: { name: 'Enrouler et tourner (Wrap & Turn)', turn: 'enrouler la maille suivante (W&T) et tourner', resolve: 'relever le fil enroulé et le tricoter ensemble avec sa maille' },
      shadow: { name: 'Rangs raccourcis japonais / Shadow Wraps', turn: 'faire une maille jumelle (Shadow Wrap) et tourner', resolve: 'tricoter les deux boucles de la maille jumelle ensemble' }
    };
    var mInfo = methodNames[S.sr.method] || methodNames.gSR;

    var steps = [];
    var cActual = centre + remSide;
    if (S.sr.dir === 'topdown') {
      steps.push('Rang d\'installation (Endroit) : tricoter jusqu\'au marqueur central, tricoter les ' + cActual + ' mailles centrales, puis tricoter ' + segments[0] + ' m., ' + mInfo.turn + '.');
      steps.push('Rang 2 (Envers) : tricoter jusqu\'au marqueur central, tricoter les ' + cActual + ' mailles centrales, puis tricoter ' + segments[0] + ' m., ' + mInfo.turn + '.');
      var cum = segments[0];
      for (var t = 1; t < turns; t++) {
        cum += segments[t];
        steps.push('Aller-retour ' + (t + 1) + ' (Endroit) : tricoter jusqu\'au point de tour précédent, ' + mInfo.resolve + ', tricoter ' + segments[t] + ' m. supplémentaires (' + cum + ' m. depuis le centre), ' + mInfo.turn + '.');
        steps.push('Aller-retour ' + (t + 1) + ' (Envers) : tricoter jusqu\'au point de tour précédent, ' + mInfo.resolve + ', tricoter ' + segments[t] + ' m. supplémentaires (' + cum + ' m. depuis le centre), ' + mInfo.turn + '.');
      }
      steps.push('Rang de finition : tricoter jusqu\'au bout du rang en résolvant le dernier point de tour (' + mInfo.resolve + '), puis au rang suivant résoudre le dernier point de tour de l\'autre côté.');
    } else {
      var startPos = total - segments[0];
      steps.push('Rang 1 (Endroit) : tricoter ' + startPos + ' m. (laisser ' + segments[0] + ' m. non tricotées à la fin), ' + mInfo.turn + '.');
      var inner = startPos - segments[0];
      steps.push('Rang 2 (Envers) : tricoter ' + inner + ' m. (laisser ' + segments[0] + ' m. non tricotées de l\'autre côté), ' + mInfo.turn + '.');
      for (var k = 1; k < turns; k++) {
        inner -= segments[k];
        steps.push('Aller-retour ' + (k + 1) + ' (Endroit) : tricoter ' + inner + ' m. (s\'arrêter ' + segments[k] + ' m. avant le point de tour précédent), ' + mInfo.turn + '.');
        inner -= segments[k];
        steps.push('Aller-retour ' + (k + 1) + ' (Envers) : tricoter ' + inner + ' m. (s\'arrêter ' + segments[k] + ' m. avant le point de tour précédent), ' + mInfo.turn + '.');
      }
      steps.push('Finition : reprendre le tricot sur toutes les mailles en résolvant chaque point de tour (' + mInfo.resolve + ') au passage.');
    }

    return {
      total: total,
      centre: cActual,
      sideEach: sideEach,
      segments: segments,
      methodName: mInfo.name,
      steps: steps
    };
  }

  /* ===== Patch 145 : assistant « normes » des rangs raccourcis =====
     pièce → zone → effet recherché → hauteur à ajouter (cm, ajustable) → rangs → allers-retours, puis envoi au calculateur.
     Les valeurs sont des repères courants (top-down), à ajuster avec l'échantillon et un essayage. */
  var SR_PIECES = { top: ['Haut / pull', ['neck', 'back', 'shoulder', 'bust']], dress: ['Robe', ['neck', 'back', 'shoulder', 'bust', 'rear', 'belly']], skirt: ['Jupe', ['rear', 'belly']], pants: ['Pantalon', ['rear', 'belly']] };
  /* lv : [libellé, cm conseillés, repère mini, repère maxi] */
  var SR_ZONES = {
    neck: { l: 'Encolure dos', dir: 'topdown', h: 'Rehausse l’arrière de l’encolure pour que le col ne tire pas sur la nuque.', w: 'Centrés sur le milieu du dos, tout au début du haut (sous l’encolure).',
      lv: [['Col plat, nuque fine', 1.5, 1, 2], ['Standard', 2.5, 2, 3.5], ['Col haut ou dos très rond', 4, 3.5, 5]] },
    back: { l: 'Dos (omoplates)', dir: 'topdown', h: 'Ajoute de la hauteur au dos pour que le pull ne remonte pas derrière.', w: 'Centrés sur le dos, entre les marqueurs d’emmanchures, avant de continuer le corps.',
      lv: [['Dos plutôt droit', 1.5, 1, 2], ['Dos légèrement rond', 2.5, 2, 3.5], ['Dos rond ou forte carrure', 4, 3.5, 5]] },
    shoulder: { l: 'Épaules (pente)', dir: 'bottomup', h: 'Forme la pente des épaules : plus il y a de hauteur, plus la pente est marquée.', w: 'De chaque côté, de l’emmanchure vers l’encolure, avant de fermer les épaules.',
      lv: [['Épaules droites', 1.5, 1, 2], ['Pente standard', 3, 2.5, 3.5], ['Épaules très tombantes', 4.5, 4, 5.5]] },
    bust: { l: 'Poitrine', dir: 'topdown', h: 'Ajoute de la longueur devant pour que l’ourlet reste droit sur la poitrine. Repère : environ la moitié de l’écart entre le tour de poitrine et le haut de poitrine.', w: 'Devant seulement, centrés sur la poitrine, sous les emmanchures.',
      lv: [['Petite poitrine (écart ≈ 5 cm)', 2.5, 2, 3], ['Poitrine moyenne (écart ≈ 8–10 cm)', 4, 3.5, 5], ['Poitrine forte (écart ≥ 12 cm)', 6, 5.5, 8]] },
    rear: { l: 'Bas du dos / fessiers', dir: 'topdown', h: 'Ajoute de la longueur derrière pour que l’ourlet reste droit sur les fessiers au lieu de remonter.', hp: 'Rehausse le haut du dos de la ceinture (fond du pantalon) pour qu’il ne descende pas derrière.', w: 'Au dos seulement, centrés, sous la taille puis en descendant vers les fessiers.',
      lv: [['Fessiers plats', 2, 1.5, 2.5], ['Fessiers moyens', 3.5, 3, 4], ['Fessiers généreux ou dos cambré', 5, 4.5, 6]],
      pants: [['Fessiers plats', 3, 2.5, 3.5], ['Fessiers moyens', 4.5, 4, 5], ['Fessiers généreux ou dos cambré', 6, 5.5, 7]] },
    belly: { l: 'Ventre (devant)', dir: 'topdown', h: 'Ajoute de la longueur devant pour que l’ourlet ne remonte pas sur le ventre.', w: 'Devant seulement, centrés, sous la taille.',
      lv: [['Ventre plat', 2, 1.5, 2.5], ['Léger arrondi', 3.5, 3, 4], ['Ventre marqué', 5, 4.5, 6.5]] }
  };
  function srN(n) { return String(n).replace('.', ','); }
  function srClamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function srAdvState() {
    var a = S.srAdv; if (!a) a = S.srAdv = load('carnet.srAdv', null) || {};
    if (!SR_PIECES[a.p]) a.p = 'top';
    if (SR_PIECES[a.p][1].indexOf(a.z) < 0) a.z = SR_PIECES[a.p][1][0];
    if (a.lv !== 0 && a.lv !== 1 && a.lv !== 2) a.lv = 1;
    a.r10 = srClamp(parseInt(a.r10, 10) || 30, 10, 80); a.ec = srClamp(parseInt(a.ec, 10) || 10, 2, 30);
    if (!(a.cm > 0)) a.cm = null;
    return a;
  }
  function srAdvCalc() {
    var a = srAdvState(), z = SR_ZONES[a.z], lvs = (a.p === 'pants' && z.pants) ? z.pants : z.lv, L = lvs[a.lv], cm = a.cm != null ? a.cm : L[1];
    var rows = Math.max(2, Math.round(cm * a.r10 / 10)), turns = srClamp(Math.round(rows / 2), 1, 30);
    return { a: a, z: z, lvs: lvs, L: L, cm: cm, rows: rows, turns: turns, real: Math.round(turns * 200 / a.r10) / 10 };
  }
  function srAdvHtml() {
    var c = srAdvCalc(), a = c.a, z = c.z, pc = a.p === 'pants';
    var seg = function(k, v, txt, on) { return '<button type="button" class="sra__b" data-act="srAdv" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + !!on + '">' + txt + '</button>'; };
    var stp = function(act, d, lab) { return '<button type="button" class="sra__s" data-act="' + act + '" data-v="' + d + '" aria-label="' + lab + '">' + (d < 0 ? '−' : '+') + '</button>'; };
    var pcs = Object.keys(SR_PIECES).map(function(k) { return seg('p', k, SR_PIECES[k][0], a.p === k); }).join('');
    var zns = SR_PIECES[a.p][1].map(function(k) { return seg('z', k, SR_ZONES[k].l, a.z === k); }).join('');
    var lvs = c.lvs.map(function(L, i) { return '<button type="button" class="sra__lv" data-act="srAdv" data-k="lv" data-v="' + i + '" aria-pressed="' + (a.cm == null && a.lv === i) + '"><b>' + esc(L[0]) + '</b><small>' + srN(L[1]) + ' cm · repère ' + srN(L[2]) + '–' + srN(L[3]) + ' cm</small></button>'; }).join('');
    var out = c.cm < c.L[2] || c.cm > c.L[3];
    return '<div id="srAdv"><div class="card stack sra">' +
      '<h2>Combien de rangs raccourcis ?</h2>' +
      '<p class="sub">Choisis la pièce, la zone et l’effet : tu obtiens la hauteur à ajouter, le nombre de rangs et d’allers-retours.</p>' +
      '<div class="sra__lbl">1 · Pièce</div><div class="sra__seg">' + pcs + '</div>' +
      '<div class="sra__lbl">2 · Zone</div><div class="sra__seg">' + zns + '</div>' +
      '<p class="sra__hint">' + esc(pc && z.hp ? z.hp : z.h) + '</p>' +
      '<div class="sra__lbl">3 · Effet recherché</div><div class="sra__lvs">' + lvs + '</div>' +
      (a.z === 'bust' ? '<div class="sra__row"><span>Je connais mon écart (tour de poitrine − haut de poitrine)</span><span class="sra__stp">' + stp('srEc', -1, 'Moins 1 cm') + '<b>' + a.ec + ' cm</b>' + stp('srEc', 1, 'Plus 1 cm') + '</span></div>' : '') +
      '<div class="sra__res"><div class="sra__big">' + stp('srCm', -0.5, 'Moins 0,5 cm') + '<span><b>+' + srN(c.cm) + ' cm</b><small>' + (a.cm != null ? 'valeur ajustée' : 'norme conseillée') + '</small></span>' + stp('srCm', 0.5, 'Plus 0,5 cm') + '</div>' +
        (a.cm != null ? '<button type="button" class="sra__lnk" data-act="srReset">↺ Revenir à la norme (' + srN(c.L[1]) + ' cm)</button>' : '') +
        (out ? '<small class="sra__warn">En dehors du repère (' + srN(c.L[2]) + '–' + srN(c.L[3]) + ' cm) : à vérifier sur un essayage.</small>' : '') + '</div>' +
      '<div class="sra__row"><span>Mon échantillon : rangs pour 10 cm</span><span class="sra__stp">' + stp('srRg', -1, 'Moins un rang') + '<b>' + a.r10 + '</b>' + stp('srRg', 1, 'Plus un rang') + '</span></div>' +
      '<div class="sra__out"><b>≈ ' + c.rows + ' rangs</b> de hauteur → <b>' + c.turns + ' aller' + (c.turns > 1 ? 's' : '') + '-retour' + (c.turns > 1 ? 's' : '') + '</b> par côté (' + (c.turns * 2) + ' rangs, soit ≈ ' + srN(c.real) + ' cm)</div>' +
      '<p class="sra__where">📍 ' + esc(z.w) + '</p>' +
      '<button type="button" class="sra__go" data-act="srApply">Utiliser ' + c.turns + ' aller' + (c.turns > 1 ? 's' : '') + '-retour' + (c.turns > 1 ? 's' : '') + ' dans le calculateur ↓</button>' +
      '<small class="sub">Repères indicatifs courants en tricot top-down : ajuste avec ton échantillon et un essayage (− / + pour modifier la hauteur).</small>' +
      '</div></div>';
  }

  function viewToolShortRows() {
    var res = computeShortRows();
    var sr = S.sr;
    return '<div class="stack">' + srAdvHtml() +
      '<div class="card stack">' +
      '<p class="sub">Calculez automatiquement la répartition symétrique de vos rangs raccourcis (encolure dos, épaules tombantes, bas du dos) avec instructions rang par rang.</p>' +
      '<div class="row">' +
      '<label class="fl grow"><span class="n">Nombre total de mailles</span><input class="in" type="number" inputmode="numeric" data-sr="totalSts" value="' + sr.totalSts + '"></label>' +
      '<label class="fl grow"><span class="n">Mailles centrales (repos)</span><input class="in" type="number" inputmode="numeric" data-sr="centreSts" value="' + sr.centreSts + '"></label>' +
      '</div>' +
      '<div class="row">' +
      '<label class="fl grow"><span class="n">Allers-retours par côté</span><input class="in" type="number" inputmode="numeric" data-sr="turns" value="' + sr.turns + '"></label>' +
      '<label class="fl grow"><span class="n">Sens du tricot</span><select class="in" data-sr="dir">' +
      '<option value="topdown"' + (sr.dir === 'topdown' ? ' selected' : '') + '>Du centre vers les côtés (ex. encolure)</option>' +
      '<option value="bottomup"' + (sr.dir === 'bottomup' ? ' selected' : '') + '>Des côtés vers le centre (ex. épaules)</option>' +
      '</select></label>' +
      '</div>' +
      '<label class="fl"><span class="n">Technique de rangs raccourcis</span><select class="in" data-sr="method">' +
      '<option value="gSR"' + (sr.method === 'gSR' ? ' selected' : '') + '>Rangs raccourcis à l\'allemande (German Short Rows)</option>' +
      '<option value="wnt"' + (sr.method === 'wnt' ? ' selected' : '') + '>Enrouler et tourner (Wrap & Turn)</option>' +
      '<option value="shadow"' + (sr.method === 'shadow' ? ' selected' : '') + '>Rangs raccourcis japonais (Shadow Wraps)</option>' +
      '</select></label>' +
      '</div>' +
      '<div id="srRes">' + (res.error ? '<div class="note bad">' + esc(res.error) + '</div>' :
        '<div class="card stack">' +
        '<div class="row"><h2 class="grow">Répartition calculée</h2><button class="btn small" data-act="copySr">Copier les instructions</button>' + (S.toolSheet && S.toolSheet.projectId ? '<button class="btn small primary" data-act="tsNote">Ajouter aux notes du projet</button>' : '') + '</div>' +
        '<div class="chips">' +
        '<span class="chip">Centre : ' + res.centre + ' m.</span>' +
        '<span class="chip">Chaque côté : ' + res.sideEach + ' m.</span>' +
        '<span class="chip ok">Segments : ' + res.segments.join(' - ') + ' m.</span>' +
        '</div>' +
        '<div class="stack u-gap-8px-margin-top-4px">' +
        res.steps.map(function(st, idx) {
          return '<div class="chunk"><small>Étape ' + (idx + 1) + '</small><span>' + esc(st) + '</span></div>';
        }).join('') +
        '</div>' +
        '</div>') + '</div>' +
      '</div>';
  }

  function patchFrom(html, id) {
    var tmp = document.createElement('div'); tmp.innerHTML = html;
    var n = tmp.querySelector('#' + id), c = document.getElementById(id);
    if (n && c) c.innerHTML = n.innerHTML;
  }

  function viewToolGauge() {
    var r = S.r3, tab = r.tab || 'cm', per = r3Num(r.per) || 10, ps = r3Num(r.sts), pr = r3Num(r.rows);
    var ev = !!r.even;
    function nS(x) { return ev ? Math.round(x / 2) * 2 : Math.round(x); }
    function box(label, big, small) { return '<div class="calc-res"><span class="sub u-color-var-ink">' + label + '</span><div class="big">' + big + '</div>' + (small ? '<span class="sub">' + small + '</span>' : '') + '</div>'; }
    function note(t) { return '<div class="note info">' + t + '</div>'; }
    function inp(k, ph, st) { return '<input class="in" data-r3="' + k + '" type="text" inputmode="decimal" step="' + (st || 1) + '" autocomplete="off" placeholder="' + ph + '" value="' + esc(r[k]) + '">'; }
    function chips(k, vals) { return '<div class="ga__quick" role="group" aria-label="Valeurs rapides">' + vals.map(function(v) { return '<button type="button" class="ga__chip" data-act="gaSet" data-k="' + k + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>'; }
    function adj(k, ds) { return '<div class="ga__quick" role="group" aria-label="Ajuster la valeur">' + ds.map(function(d) { return '<button type="button" class="ga__chip ga__chip--adj" data-act="gaAdd" data-k="' + k + '" data-d="' + d + '">' + (d < 0 ? '−' : '+') + Math.abs(d) + '</button>'; }).join('') + '</div>'; }
    var res = '';
    if (tab !== 'r3' && !ps && !pr) res = note('Renseignez d’abord votre gauge ci-dessus.');
    else if (tab === 'cm') {
      var cm = r3Num(r.cm);
      if (!cm) res = note('Entrez une mesure en cm (ou touchez un raccourci).');
      else {
        if (ps) { var s = cm * ps / per; res += box(r3Fmt(cm) + ' cm = ', nS(s) + ' mailles', 'Valeur exacte : ' + r3Fmt(s)); }
        if (pr) { var w = cm * pr / per; res += box(r3Fmt(cm) + ' cm = ', Math.round(w) + ' rangs', 'Valeur exacte : ' + r3Fmt(w)); }
      }
    } else if (tab === 'tocm') {
      var a = r3Num(r.nSts), b = r3Num(r.nRows);
      if (!a && !b) res = note('Entrez un nombre de mailles et/ou de rangs.');
      else {
        if (a && ps) res += box(r3Fmt(a) + ' mailles = ', r3Fmt(a * per / ps) + ' cm', '');
        if (b && pr) res += box(r3Fmt(b) + ' rangs = ', r3Fmt(b * per / pr) + ' cm', '');
        if (!res) res = note('Il manque la gauge correspondante (mailles ou rangs).');
      }
    } else if (tab === 'r3') {
      var ra = r3Num(r.ra), rb = r3Num(r.rb), rc = r3Num(r.rc);
      if (!ra || !rb || !rc) res = note('Remplis les trois cases : « si A correspond à B, alors C correspond à ? ».');
      else res = box(r3Fmt(rc) + ' → ', r3Fmt(rc * rb / ra), r3Fmt(ra) + ' ↔ ' + r3Fmt(rb) + ' (produit en croix : ' + r3Fmt(rc) + ' × ' + r3Fmt(rb) + ' ÷ ' + r3Fmt(ra) + ')');
    } else {
      var qs = r3Num(r.pSts), qr = r3Num(r.pRows), as = r3Num(r.aSts), ar = r3Num(r.aRows);
      if (!qs && !qr) res = note('Entrez la gauge du patron (ci-dessus).');
      else if (!as && !ar) res = note('Entrez les mailles et/ou rangs du patron à adapter.');
      else {
        if (as && qs && ps) res += box(as + ' mailles du patron → ', nS(as * ps / qs) + ' mailles', 'Écart de gauge : ' + (ps >= qs ? '+' : '') + Math.round((ps - qs) / qs * 100) + ' %');
        if (ar && qr && pr) res += box(ar + ' rangs du patron → ', Math.round(ar * pr / qr) + ' rangs', 'Écart de gauge : ' + (pr >= qr ? '+' : '') + Math.round((pr - qr) / qr * 100) + ' %');
        if (!res) res = note('Il manque la gauge (patron et vôtre) correspondante.');
      }
    }
    var unit = (ps || pr) ? '<span class="sub">' + (ps ? '1 maille ≈ ' + r3Fmt(per / ps * 10).replace(/,0$/, '') + ' mm' : '') + (ps && pr ? ' · ' : '') + (pr ? '1 rang ≈ ' + r3Fmt(per / pr * 10).replace(/,0$/, '') + ' mm' : '') + '</span>' : '<span class="sub">Ex. : 22 mailles et 30 rangs pour 10 cm. Un seul des deux suffit.</span>';
    var tabs = [['cm', 'cm → mailles'], ['tocm', 'mailles → cm'], ['adapt', 'Adapter un patron'], ['r3', 'Règle de 3']];
    var body = '';
    if (tab === 'cm') body = '<label class="fl"><span class="n">Mesure en cm</span>' + inp('cm', 'ex. 48', 0.5) + '</label>' + chips('cm', [[10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50'], [60, '60'], [80, '80'], [100, '100']]) + adj('cm', [-5, -1, 1, 5]);
    else if (tab === 'tocm') body = '<div class="row"><label class="fl grow"><span class="n">Mailles</span>' + inp('nSts', 'ex. 106') + '</label><label class="fl grow"><span class="n">Rangs</span>' + inp('nRows', 'ex. 140') + '</label></div>';
    else if (tab === 'r3') body = '<p class="sub ga__sentence">Si <b>A</b> correspond à <b>B</b>, alors <b>C</b> correspond à <b>?</b> (ex. : 100 m pour 50 g → 850 m pour ? g)</p><label class="fl"><span class="n">A</span>' + inp('ra', 'ex. 100') + '</label><label class="fl"><span class="n">B (correspond à A)</span>' + inp('rb', 'ex. 50') + '</label><label class="fl"><span class="n">C (ce que tu as)</span>' + inp('rc', 'ex. 850') + '</label><button type="button" class="ga__chip" data-act="gaSwap">⇄ Inverser A et B</button>';
    else body = '<div class="stack u-gap-8px-padding-10px-border-1px-solid-var-line-border-radius-12px"><h3>Gauge du patron</h3><div class="row"><label class="fl grow"><span class="n">Mailles</span>' + inp('pSts', 'ex. 20') + '</label><label class="fl grow"><span class="n">Rangs</span>' + inp('pRows', 'ex. 28') + '</label></div></div>' +
      '<div class="row"><label class="fl grow"><span class="n">Mailles du patron</span>' + inp('aSts', 'ex. 100') + '</label><label class="fl grow"><span class="n">Rangs du patron</span>' + inp('aRows', 'ex. 140') + '</label></div>';
    return '<div class="stack">' +
      '<div class="card stack"><h2>Ma gauge</h2>' +
      '<div class="row"><label class="fl grow"><span class="n">Mailles</span>' + inp('sts', 'ex. 22', 0.5) + '</label><label class="fl grow"><span class="n">Rangs</span>' + inp('rows', 'ex. 30', 0.5) + '</label></div>' +
      '<label class="fl"><span class="n">pour combien de cm ?</span>' + inp('per', '10') + '</label>' + chips('per', [[10, '10 cm'], [5, '5 cm'], ['10,16', '4 po']]) +
      '<div id="gaUnit">' + unit + '</div></div>' +
      '<div class="card stack"><div class="ga__tabs" role="group" aria-label="Que calculer ?">' + tabs.map(function(t) { return '<button type="button" data-act="gaTab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      body +
      (tab === 'r3' ? '' : '<div class="ga__even" role="group" aria-label="Arrondi des mailles"><span>Mailles :</span><button type="button" class="ga__chip" data-act="gaEven" data-v="0" aria-pressed="' + !ev + '">exactes</button><button type="button" class="ga__chip" data-act="gaEven" data-v="1" aria-pressed="' + ev + '">paires</button></div>') +
      '<div id="gaRes" class="stack">' + res + '</div>' +
      '<div class="ga__acts"><button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="gaCopy">Copier le résultat</button><button type="button" class="dos-btn dos-btn--big" data-act="gaClear">Effacer</button></div></div></div>';
  }

  /* ---- Outil : patron sur mesure depuis une photo ---- */
  function even(n) { return Math.round(n / 2) * 2; }
  function viewToolRag() {
    var g = S.rg, res = g.res;
    var garments = ['Pull', 'Cardigan', 'Gilet sans manches', 'Top / débardeur', 'Robe', 'Jupe', 'Pantalon / short', 'Bonnet', 'Écharpe / snood', 'Châle', 'Chaussettes', 'Mitaines / gants', 'Couverture', 'Sac', 'Autre'];
    var out = '';
    if (res) {
      var refs = S.patterns.filter(function(p) { return !res.garment || p.f.garment === res.garment; }).slice(0, 6);
      out = '<div class="card stack"><h3>Résultat</h3>' +
        '<div class="note info"><div>Calcul simple à partir de votre échantillon. La lecture automatique de la photo par IA n\'est pas branchée dans cet outil : choisissez vous-même le type de pièce et les dimensions.</div></div>' +
        '<div class="card stack u-gap-6px-font-variant-numeric-tabular-nums">' +
        '<span>Montage : <b>' + res.cast + ' mailles</b> pour ' + res.width + ' cm</span>' +
        '<span>Hauteur du corps : <b>' + res.rows + ' rangs</b> pour ' + res.height + ' cm</span>' +
        '<span class="sub">Échantillon : ' + res.sts + ' m. et ' + res.rws + ' rangs pour 10 cm.</span></div>' +
        '<h3>Patrons de votre carnet à consulter' + (res.garment ? ' (' + esc(res.garment) + ')' : '') + '</h3>' +
        (refs.length ? refs.map(function(p) {
          return '<button type="button" class="btn u-justify-content-flex-start-text-align-left" data-act="open" data-id="' + esc(p.id) + '">' + esc(p.title) + (p.f.gauge_sts ? ' · ' + esc(p.f.gauge_sts) + ' m./10 cm' : '') + '</button>';
        }).join('') : '<p class="sub">Aucun patron correspondant dans le carnet.</p>') + '</div>';
    }
    return '<div class="stack"><div class="card stack">' +
      '<p class="sub">Importez une photo d\'inspiration, indiquez votre échantillon et les dimensions voulues.</p>' +
      '<label class="btn" for="rgPhoto">' + (g.photoUrl ? 'Changer la photo' : 'Choisir une photo') + '</label><input id="rgPhoto" type="file" accept="image/*">' +
      (g.photoUrl ? '<img alt="Photo d\'inspiration" src="' + esc(g.photoUrl) + '" class="u-max-height-240px-object-fit-contain-border-radius-12px-align-self-center">' : '') +
      '<div class="row"><label class="fl grow"><span class="n">Mailles (10 cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="sts" value="' + esc(g.sts) + '"></label>' +
      '<label class="fl grow"><span class="n">Rangs (10 cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="rows" value="' + esc(g.rows) + '"></label></div>' +
      '<div class="row"><label class="fl grow"><span class="n">Largeur voulue (cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="width" value="' + esc(g.width) + '"></label>' +
      '<label class="fl grow"><span class="n">Hauteur voulue (cm)</span><input class="in" type="number" inputmode="decimal" step="any" data-rg="height" value="' + esc(g.height) + '"></label></div>' +
      '<label class="fl"><span class="n">Type de pièce</span><select class="in" data-rg="garment"><option value="">—</option>' + garments.map(function(o) { return '<option' + (g.garment === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn primary" data-act="rgRun">Calculer</button></div>' + out + '</div>';
  }

  /* ---- Outil : grilles de points ---- */
  var CHART_TOOLS = {
    color: [['Fond', '#ffffff'], ['Principal', '#b45309'], ['Contraste', '#1c1917'], ['Accent', '#d97706']],
    lace: [['Endroit', '|'], ['Envers', '-'], ['Jeté', '○'], ['2 m. ens.', '/'], ['Surjet', '\\']],
    cables: [['Endroit', '|'], ['Envers', '-'], ['Torsade G', '⋔'], ['Torsade D', '⋍']]
  };
  function chartTools(mode) {
    if (mode === 'color') { var pl = S.chart.palette, nm = ['Fond', 'Principal', 'Contraste', 'Accent']; return nm.map(function(n, i) { return [n, pl[i]]; }); }
    return CHART_TOOLS[mode];
  }
  function chartGrid() {
    var c = S.chart, w = Math.max(5, Math.min(40, parseInt(c.w, 10) || 15)), h = Math.max(5, Math.min(40, parseInt(c.h, 10) || 15));
    var blank = c.mode === 'color' ? c.palette[0] : '';
    var old = c.cells[c.mode] || [], g = [];
    for (var r = 0; r < h; r++) {
      g.push([]);
      for (var x = 0; x < w; x++) g[r].push((old[r] && old[r][x] !== undefined) ? old[r][x] : blank);
    }
    c.cells[c.mode] = g;
    return g;
  }
  function chartCell(r, x, v) {
    var color = S.chart.mode === 'color';
    return '<button type="button" class="ccell" data-act="cell" data-r="' + r + '" data-c="' + x + '" aria-label="Rang ' + (r + 1) + ', maille ' + (x + 1) + '"' + (color ? ' style="background:' + esc(v) + '"' : '') + '>' + (color ? '' : esc(v)) + '</button>';
  }
  function drawGrid(cells, mode, cs) {
    var h = cells.length, w = cells[0].length, c = document.createElement('canvas');
    c.width = w * cs + 1; c.height = h * cs + 1;
    var x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
    for (var r = 0; r < h; r++) for (var q = 0; q < w; q++) {
      var v = cells[r][q];
      if (mode === 'color') { x.fillStyle = v || '#ffffff'; x.fillRect(q * cs, r * cs, cs, cs); }
      else if (v) { x.fillStyle = '#1c1917'; x.font = 'bold ' + Math.round(cs * 0.6) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, q * cs + cs / 2, r * cs + cs / 2 + 1); }
    }
    x.strokeStyle = '#c9ccd3'; x.lineWidth = 1;
    for (var i = 0; i <= w; i++) { x.beginPath(); x.moveTo(i * cs + .5, 0); x.lineTo(i * cs + .5, h * cs); x.stroke(); }
    for (var j = 0; j <= h; j++) { x.beginPath(); x.moveTo(0, j * cs + .5); x.lineTo(w * cs, j * cs + .5); x.stroke(); }
    return c;
  }
  function gridThumb(cells, mode) {
    var big = drawGrid(cells, mode, 12), sc = Math.min(1, 112 / Math.max(big.width, big.height));
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(big.width * sc)); c.height = Math.max(1, Math.round(big.height * sc));
    c.getContext('2d').drawImage(big, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }
  var MODE_NAMES = { color: 'Couleurs', lace: 'Dentelle', cables: 'Torsades' };
  function savedGridsHtml() {
    var c = S.chart, curG = S.grids.find(function(g) { return g.id === S.curGrid; });
    var out = '<div class="card stack"><h3>Mes grilles</h3>' +
      '<div class="row"><input class="in grow" id="gridName" placeholder="Nom de la grille" value="' + esc(S.gridName) + '" aria-label="Nom de la grille"><button class="btn primary" data-act="gridSave">' + (curG ? 'Mettre à jour' : 'Enregistrer') + '</button></div>' +
      '<div class="row">' + (curG ? '<button class="btn small" data-act="gridSaveNew">Enregistrer comme nouvelle</button>' : '') + '<button class="btn small" data-act="gridNew">Nouvelle grille vide</button><button class="btn small" data-act="gridPng">Exporter en image</button></div>';
    if (curG) out += '<span class="sub">Grille ouverte : « ' + esc(curG.name) + ' »</span>';
    if (!S.grids.length) out += '<p class="sub">Aucune grille enregistrée pour l\'instant.</p>';
    out += S.grids.map(function(g) {
      return '<div class="row u-flex-wrap-nowrap-gap-10px-border-top-1px-solid-var-line-padding-top-10px"><img class="gthumb" alt="" src="' + esc(g.thumb || '') + '">' +
        '<div class="grow stack u-gap-2px"><b class="u-overflow-wrap-anywhere">' + esc(g.name) + '</b><span class="sub">' + esc(MODE_NAMES[g.mode] || g.mode) + ' · ' + g.w + '×' + g.h + ' · ' + new Date(g.ts).toLocaleDateString('fr-BE') + '</span></div>' +
        '<button class="btn small" data-act="gridOpen" data-id="' + esc(g.id) + '">Ouvrir</button><button class="icon-btn" data-act="gridDel" data-id="' + esc(g.id) + '" aria-label="Supprimer la grille">&#10005;</button></div>';
    }).join('');
    return out + '</div>';
  }
  function gridSave(asNew) {
    var c = S.chart, cells = c.cells[c.mode], name = (S.gridName || '').trim();
    if (!cells || !cells.length) { toast('La grille est vide.'); return; }
    if (!name) { toast('Donnez un nom à la grille.'); return; }
    var data = { name: name, mode: c.mode, w: cells[0].length, h: cells.length, cells: JSON.parse(JSON.stringify(cells)), ts: Date.now(), thumb: gridThumb(cells, c.mode) };
    var ex = !asNew && S.grids.find(function(g) { return g.id === S.curGrid; });
    if (ex) gridsPatch(ex, data);
    else { data.id = 'g' + uid(); gridsAdd(data); S.curGrid = data.id; }
    render(); toast(ex ? 'Grille mise à jour.' : 'Grille enregistrée.');
  }
  function viewToolChart() {
    var c = S.chart, g = chartGrid(), tools = chartTools(c.mode);
    if (c.tool >= tools.length) c.tool = 0;
    var modes = [['color', 'Couleurs (jacquard)'], ['lace', 'Dentelle'], ['cables', 'Torsades']];
    return '<div class="stack"><div class="card stack"><h2>Grilles de points</h2>' +
      '<label class="fl"><span class="n">Type de grille</span><select class="in" data-chartcfg="mode">' + modes.map(function(m) { return '<option value="' + m[0] + '"' + (c.mode === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="row"><label class="fl grow"><span class="n">Largeur (mailles)</span><input class="in" type="number" inputmode="numeric" min="5" max="40" data-chartcfg="w" value="' + g[0].length + '"></label>' +
      '<label class="fl grow"><span class="n">Hauteur (rangs)</span><input class="in" type="number" inputmode="numeric" min="5" max="40" data-chartcfg="h" value="' + g.length + '"></label></div>' +
      '<div class="chips">' + tools.map(function(t, i) {
        return '<button type="button" class="chip' + (c.tool === i ? ' on' : '') + '" data-act="ctool" data-v="' + i + '">' + (c.mode === 'color' ? '<span style="display:inline-block;width:14px;height:14px;border-radius:3px;border:1px solid var(--line);background:' + t[1] + ';margin-right:6px;vertical-align:-2px"></span>' : '<b class="u-margin-right-6px">' + esc(t[1]) + '</b>') + esc(t[0]) + '</button>';
      }).join('') + '</div>' +
      (c.mode === 'color' ? '<div class="row u-gap-14px">' + tools.map(function(t, i) { return '<label class="fl u-align-items-center"><span class="n">' + esc(t[0]) + '</span><input type="color" class="pcol" data-cc="' + i + '" value="' + esc(t[1]) + '"></label>'; }).join('') + '</div>' : '') +
      '<div class="scroll-x u-border-1px-solid-var-line-border-radius-12px-padding-8px-max-height-60vh-overflow-auto"><div id="cgrid" style="grid-template-columns:repeat(' + g[0].length + ',30px);display:grid;gap:1px;width:max-content;background:var(--line)">' +
      g.map(function(row, r) { return row.map(function(v, x) { return chartCell(r, x, v); }).join(''); }).join('') + '</div></div>' +
      '<div class="row"><button class="btn small" data-act="cclear">Effacer la grille</button></div>' +
      '<p class="sub">Appuyez sur une case pour appliquer l\'outil choisi. Chaque type de grille garde son propre dessin.</p></div>' + savedGridsHtml() + '</div>';
  }

  var TOOLS = [
    ['dup', 'Doublons & ménage', 'Repère les patrons en double (même PDF, même couverture, noms proches) et fusionne-les.'],
    ['eb', 'À partir d\'une ébauche', 'Composez votre pull (construction, col, côtes, laine) et obtenez le patron.'],
    ['draw', 'Dessiner une inspo', 'Croque pulls, jupes et robes au stylet ou au doigt, en couleurs, puis épingle le dessin à tes idées.'],
    ['mesures', 'Mes mesures', 'Guide plein écran pour prendre tes mesures, une par une, avec images. Sauvegardées sur l’appareil.'],
    ['sr', 'Rangs raccourcis', 'Calculez les rangs raccourcis pour les épaules, le dos ou le col.'],
    ['gauge', 'Échantillon & règle de 3', 'Convertissez cm ↔ mailles/rangs et adaptez un patron à votre échantillon.'],
    ['rag', 'Depuis une photo', 'Montage et rangs sur mesure à partir d\'une photo d\'inspiration.'],
    ['stripes', 'Rayures (stripes)', 'Agence tes couleurs en bandes, répète le motif et envoie-le dans ton compteur de rangs.'],
    ['chart', 'Grilles de points', 'Dessinez des diagrammes : jacquard, dentelle, torsades.'],
    ['feed', 'Photos Instagram', 'Range tes photos, glisse-les pour trouver l’ordre de ta grille, fais des carrousels et légende-les.'],
    ['ig', 'Télécharger une vidéo (Cobalt)', 'Liens des plateformes prises en charge par votre serveur ; enregistrement sur l’appareil ou dans le Journal.'],
    ['calc', 'Calculatrice', 'Additions, pourcentages et calculs rapides, aux couleurs de votre thème.']
  ];

  /* ===== Outil : vidéo Instagram -> MP4 (via un service compatible Cobalt) ===== */
  function igReset(keepUrl) {
    var ig = S.ig;
    if (ig.objUrl) { try { URL.revokeObjectURL(ig.objUrl); } catch (e) {} }
    S.ig = { url: keepUrl ? ig.url : '', title: '', busy: false, err: '', blob: null, objUrl: '', src: '', picker: null, direct: '', saved: false };
  }
  /* dreamOS 3.7 : la logique réseau de l'outil (client Cobalt) est déléguée au module Downloads quand il est engagé ; sinon code d'origine. */
  function dlHost() { var h = window.DreamOSDownloadsHost; return h && h.enabled ? h : null; }
  /* Adresse Tailscale sans port = serveur de sauvegarde : Cobalt est sur la même machine, port 8443. */
  function igCobaltPort(u) { try { var x = new URL(u); if (/\.ts\.net$/i.test(x.hostname) && x.protocol === 'https:' && !x.port && x.pathname === '/') { x.port = '8443'; return x.href; } } catch (e) {} return u; }
  function igEndpoint() { return igCobaltPort(igEndpointRaw()); }
  function igEndpointRaw() {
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
    try{var mid=docmNewId();await docmSave(mid,ig.blob);var dcx=docHost();docsAdd(dcx?dcx.engine.buildVideoPost(ig,mid,uid(),Date.now()):{id:uid(),title:(ig.title||'').trim()||'Vidéo téléchargée',category:'Tutoriel Vidéo',content:'Source : '+ig.src,media:[{id:mid,type:'video'}],created:Date.now()});ig.saved=true;render();toast('Vidéo enregistrée dans le Journal.');}catch(e){toast('Vidéo non enregistrée : '+e.message);}
  }
  function viewToolIg(){
    var ig=S.ig,cfgOpen=S.igOpen||!igEndpoint();
    var setup='<details class="sec"'+(cfgOpen?' open':'')+'><summary><h3>Service Cobalt et accès à distance</h3></summary><div class="body"><p class="sub">Sur le PC qui exécute Cobalt, conservez votre adresse locale habituelle : localhost et 127.0.0.1 sont autorisés. Depuis le téléphone, utilisez une adresse qui permet de joindre ce PC, par exemple celle de Tailscale Serve en HTTPS. Le PC doit rester allumé et Cobalt actif.</p><label class="fl"><span class="n">Adresse de l’API Cobalt — locale sur PC ou HTTPS à distance</span><input class="in" data-ig="endpoint" placeholder="Adresse habituelle de Cobalt sur ce PC, ou adresse HTTPS Tailscale" value="'+esc(S.igCfg.endpoint)+'" autocomplete="off"></label><label class="fl"><span class="n">Clé d’accès, si nécessaire</span><input class="in" type="password" data-ig="key" value="'+esc(S.igCfg.key)+'" autocomplete="off"></label><button class="btn small" data-act="igTest"'+(ig.busy?' disabled':'')+'>Tester depuis cet appareil</button><p class="sub">Si le serveur répond mais pas le fichier, vérifiez l’adresse de téléchargement annoncée par Cobalt (API_URL). L’accès depuis le navigateur dépend aussi de CORS et de ses autorisations réseau. Ne modifiez pas votre configuration locale si elle fonctionne.</p>'+(ig.diagnostic?'<p role="status">'+esc(ig.diagnostic)+'</p>':'')+(ig.services&&ig.services.length?'<p class="sub">Plateformes annoncées par votre instance : '+esc(ig.services.join(', '))+'. La disponibilité dépend de sa configuration et des restrictions des plateformes.</p>':'')+'</div></details>';
    var res='';
    if(ig.blob)res='<div class="card stack ig-prev"><video controls playsinline src="'+esc(ig.objUrl)+'"></video><span class="sub">Format reçu : '+esc((ig.ext||'inconnu').toUpperCase())+'. Aucun renommage artificiel en MP4.</span>'+(/^(jpe?g|png|webp|gif|heic|avif)$/i.test(ig.ext||'')?'<span class="sub" style="color:#c0392b">⚠ Cobalt a renvoyé une IMAGE, pas une vidéo. Le lien désigne probablement une photo ou un carrousel (essayez le lien du reel sans « ?img_index=… »), ou Instagram n\u2019a pas donné la vidéo à Cobalt.</span>':'')+'<label class="fl"><span class="n">Titre de la vidéo</span><input class="in" id="igTitle" value="'+esc(ig.title)+'"></label><div class="row"><button class="btn primary grow" data-act="igDevice">Télécharger sur mon appareil</button><button class="btn grow" data-act="igDoc"'+(ig.saved?' disabled':'')+'>'+(ig.saved?'Enregistrée':'Enregistrer dans le Journal')+'</button></div><button class="btn small" data-act="igNew">Nouvelle vidéo</button></div>';
    else if(ig.picker)res='<div class="card stack"><h3>Plusieurs vidéos trouvées</h3>'+ig.picker.map(function(u,i){return '<button class="btn" data-act="igPick" data-v="'+i+'">Vidéo '+(i+1)+'</button>';}).join('')+'</div>';
    return '<div class="stack"><div class="card stack"><label class="fl"><span class="n">Lien de la vidéo</span><input class="in" id="igUrl" type="url" inputmode="url" placeholder="Collez le lien complet de la vidéo" value="'+esc(ig.url)+'" autocomplete="off"></label><button class="btn primary" data-act="igGo"'+(ig.busy?' disabled':'')+'>'+(ig.busy?'Récupération en cours…':'Récupérer la vidéo')+'</button><span class="sub">Plusieurs plateformes sont possibles selon votre serveur Cobalt. Contenus publics uniquement, dans le respect des droits de leur auteur.</span></div>'+(ig.err?'<div class="note warn"><div>'+esc(ig.err)+(ig.direct?'<div class="row"><a class="btn small" href="'+esc(ig.direct)+'" target="_blank" rel="noopener">Ouvrir le fichier directement</a></div>':'')+'</div></div>':'')+res+setup+'</div>';
  }
  function r3Num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; }
  function r3Fmt(n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); }
  /* ===== Notes de WIP depuis les outils ===== */
  function toolNoteText() {
    var t = S.toolSub, tt = TOOLS.find(function(x) { return x[0] === t; }), body = '';
    function boxes(ids) {
      var out = [];
      ids.forEach(function(id) {
        var el = document.getElementById(id);
        if (el) Array.prototype.forEach.call(el.querySelectorAll('.calc-res, .dos-result'), function(n) { out.push(n.innerText.replace(/\s*\n\s*/g, ' ').trim()); });
      });
      return out;
    }
    if (t === 'sr') {
      var r = computeShortRows();
      if (!r.error) body = (S.srAdvNote ? S.srAdvNote + '\n' : '') + r.methodName + '\nTotal : ' + r.total + ' m. · Centre : ' + r.centre + ' m. · Chaque côté : ' + r.sideEach + ' m. · Segments : ' + r.segments.join(' - ') + ' m.\n' + r.steps.join('\n');
    } else if (t === 'gauge') {
      var rr = S.r3, b3 = boxes(['gaRes']);
      if (b3.length) body = 'Gauge : ' + (rr.sts ? rr.sts + ' m.' : '') + (rr.sts && rr.rows ? ' et ' : '') + (rr.rows ? rr.rows + ' rgs' : '') + ' pour ' + (rr.per || 10) + ' cm' + (rr.tab === 'adapt' ? ' · Patron : ' + (rr.pSts || '?') + ' m. / ' + (rr.pRows || '?') + ' rgs' : '') + '\n' + b3.join('\n');
    } else if (t === 'eb') {
      body = window.Ebauche ? window.Ebauche.text() : '';
    } else if (t === 'rag') {
      var rs = S.rg && S.rg.res;
      if (rs) body = (rs.garment ? rs.garment + ' · ' : '') + 'Échantillon : ' + rs.sts + ' m. et ' + rs.rws + ' rgs pour 10 cm\nMontage : ' + rs.cast + ' mailles pour ' + rs.width + ' cm\nHauteur du corps : ' + rs.rows + ' rangs pour ' + rs.height + ' cm';
    } else if (t === 'chart') {
      var c = S.chart, g = chartGrid(), tools = chartTools(c.mode), has = false, lines = [];
      var names = { color: 'Jacquard', lace: 'Dentelle', cables: 'Torsades' };
      for (var y = g.length - 1; y >= 0; y--) {
        var cells = g[y].map(function(v) {
          if (c.mode === 'color') { var k = c.palette.indexOf(v); if (k > 0) has = true; return 'ABCD'.charAt(k < 0 ? 0 : k); }
          if (v) has = true; return v || '.';
        });
        lines.push('Rang ' + (g.length - y) + ' : ' + cells.join(' '));
      }
      if (has) body = 'Grille ' + (names[c.mode] || '') + (S.gridName ? ' « ' + S.gridName + ' »' : '') + ' — ' + g[0].length + ' mailles × ' + g.length + ' rangs (lecture de bas en haut)' +
        (c.mode === 'color' ? '\nLégende : ' + tools.map(function(x, i) { return 'ABCD'.charAt(i) + ' = ' + x[0] + ' (' + x[1] + ')'; }).join(', ') : '') + '\n' + lines.join('\n');
    } else if (t === 'ig') {
      if (S.ig && (S.ig.url || S.ig.title)) body = 'Vidéo : ' + (S.ig.title ? S.ig.title + ' — ' : '') + (S.ig.url || '');
    } else if (t === 'stripes') {
      body = window.Rayures ? window.Rayures.text() : '';
    } else if (t === 'calc') {
      var kd = kcState();
      if (kd.expr) { var kcv = kcCalc(kd.expr); if (kcv.ok) body = 'Calcul : ' + (kd.done ? String(kd.last || '').replace(/ =$/, '') : kcShow(kd.expr)) + ' = ' + kcFmtNum(kcv.v); }
    }
    if (!body) return '';
    return '— ' + (tt ? tt[1] : 'Outil') + ' —\n' + body;
  }
  function toolNoteHtml() { return dz(toolNoteRaw()); }
  function toolNoteRaw() {
    var wips = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; });
    var h = '<div class="card stack u-margin-top-12px"><h2>Ajouter au journal d’un WIP</h2>';
    if (!wips.length) return h + '<p class="sub">Aucun projet en WIP pour l’instant.</p></div>';
    var ctx=S.pdfToolReturn, bound=ctx && ctx.projectId;
    var target=journalToolProject();
    if(bound) return h+'<p>Projet lié au PDF : <strong>'+esc(target ? target.name : 'Ce WIP n’est plus disponible')+'</strong></p><label class="fl"><span class="n">Ajouter une description (facultatif)</span><textarea class="in" id="toolJournalDescription" rows="3" placeholder="Décris ce que tu as fait, les essais, les ajustements…">'+esc(S.toolJournalDescription||'')+'</textarea></label><button class="btn primary" data-act="tnSave"'+(!target?' disabled':'')+'>Enregistrer dans ce journal</button><p class="sub">Le résultat de l’outil et ta description seront ajoutés ensemble.</p></div>';
    var sel = S.tnPj || '';
    return h + '<label class="fl"><span class="n">Projet WIP</span><select class="in" data-tn="pj"><option value="">— Choisir un WIP —</option>' +
      wips.map(function(p) { return '<option value="' + esc(p.id) + '"' + (sel === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fl"><span class="n">Ajouter une description (facultatif)</span><textarea class="in" id="toolJournalDescription" rows="3" placeholder="Décris ce que tu as fait, les essais, les ajustements…">'+esc(S.toolJournalDescription||'')+'</textarea></label>' +
      '<button class="btn primary" data-act="tnSave">Enregistrer dans le journal</button>' +
      '<span class="sub">Le résultat de l’outil et ta description seront ajoutés ensemble.</span></div>';
  }
  /* ===== Outil : calculatrice ===== */
  function kcState() { return S.kc || (S.kc = { expr: '', done: false, last: '', err: '' }); }
  function kcFmtNum(n) {
    if (!isFinite(n)) return 'Erreur';
    var r = parseFloat(n.toPrecision(12));
    if (Math.abs(r) >= 1e15 || (r !== 0 && Math.abs(r) < 1e-9)) return String(r).replace('.', ',').replace('-', '−');
    return r.toLocaleString('fr-FR', { maximumFractionDigits: 10 }).replace('-', '−');
  }
  function kcShow(ex) {
    var out = '', prev = '';
    for (var i = 0; i < ex.length; i++) {
      var c = ex.charAt(i), isOp = /[+−×÷]/.test(c), un = c === '−' && (prev === '' || /[+−×÷(]/.test(prev));
      if (c === '.') c = ',';
      out += (isOp && !un) ? ' ' + c + ' ' : c;
      prev = ex.charAt(i);
    }
    return out;
  }
  function kcEval(s) {
    var i = 0;
    function pk() { return s.charAt(i); }
    function num() {
      var st = i;
      while (i < s.length && /[0-9.]/.test(s.charAt(i))) i++;
      var v = parseFloat(s.slice(st, i));
      if (i === st || isNaN(v)) throw new Error('x');
      return v;
    }
    function primary() {
      if (pk() === '(') { i++; var v = expr(); if (pk() !== ')') throw new Error('x'); i++; return { v: v, pct: false }; }
      return { v: num(), pct: false };
    }
    function unary() {
      if (pk() === '−') { i++; var u = unary(); return { v: -u.v, pct: false }; }
      var p = primary();
      while (pk() === '%') { i++; p = { v: p.v / 100, pct: true }; }
      return p;
    }
    function term() {
      var a = unary(), pct = a.pct, v = a.v;
      while (pk() === '×' || pk() === '÷') {
        var op = s.charAt(i++), b = unary();
        if (op === '×') v = v * b.v; else { if (b.v === 0) throw new Error('div0'); v = v / b.v; }
        pct = false;
      }
      return { v: v, pct: pct };
    }
    function expr() {
      var left = term().v;
      while (pk() === '+' || pk() === '−') {
        var op = s.charAt(i++), t = term(), r = t.pct ? left * t.v : t.v;
        left = op === '+' ? left + r : left - r;
      }
      return left;
    }
    var res = expr();
    if (i !== s.length) throw new Error('x');
    return res;
  }
  function kcCalc(src) {
    var s = String(src || '').replace(/[+−×÷.(]+$/, '');
    if (!s) return { err: '' };
    var open = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
    while (open-- > 0) s += ')';
    try {
      var v = kcEval(s);
      if (!isFinite(v)) return { err: 'Résultat impossible' };
      return { ok: true, v: v };
    } catch (e) { return { err: e.message === 'div0' ? 'Division par zéro' : 'Calcul incomplet' }; }
  }
  function kcDisplay() {
    var st = kcState();
    if (st.err) return { ex: st.last || kcShow(st.expr), rs: st.err, bad: true };
    if (st.done) return { ex: st.last || '', rs: kcFmtNum(parseFloat(st.expr.replace('−', '-'))) };
    var c = kcCalc(st.expr);
    if (c.ok && /[+−×÷%]/.test(st.expr.replace(/^−/, ''))) return { ex: kcShow(st.expr), rs: kcFmtNum(c.v) };
    return { ex: '', rs: st.expr ? kcShow(st.expr) : '0' };
  }
  function kcRefresh() {
    var ex = document.getElementById('kcExpr'), rs = document.getElementById('kcRes');
    if (!ex || !rs) return;
    var d = kcDisplay();
    ex.textContent = d.ex; rs.textContent = d.rs; rs.classList.toggle('err', !!d.bad);
  }
  function kcKey(k) {
    var st = kcState(), e = st.expr, last = e.slice(-1), isOp = /[+−×÷]/;
    st.err = '';
    if (k === 'AC') { st.expr = ''; st.done = false; st.last = ''; kcRefresh(); return; }
    if (k === 'DEL') { if (st.done) { st.expr = ''; st.done = false; st.last = ''; } else st.expr = e.slice(0, -1); kcRefresh(); return; }
    if (k === '=') {
      if (st.done) { kcRefresh(); return; }
      var c = kcCalc(e);
      if (c.ok) {
        var r = parseFloat(c.v.toPrecision(12)), str = String(r);
        if (/e/i.test(str)) { st.last = kcShow(e) + ' = ' + kcFmtNum(r); st.expr = ''; st.done = false; }
        else if (/[+−×÷%(]/.test(e.replace(/^−/, ''))) { st.last = kcShow(e) + ' ='; st.expr = str.replace('-', '−'); st.done = true; }
      } else if (c.err) st.err = c.err;
      kcRefresh(); return;
    }
    if (st.done) {
      if (/[0-9.]|PAR/.test(k)) { st.expr = ''; e = ''; last = ''; st.last = ''; }
      st.done = false;
    }
    if (/^[0-9]$/.test(k)) { if (last === ')' || last === '%') e += '×'; e += k; }
    else if (k === '.') {
      if (last === ')' || last === '%') e += '×';
      var seg = e.match(/[0-9.]*$/)[0];
      if (seg.indexOf('.') < 0) { if (!seg) e += '0'; e += '.'; }
    }
    else if (isOp.test(k)) {
      if (!e) { if (k === '−') e = '−'; }
      else if (e === '−') { /* rien */ }
      else if (isOp.test(last)) {
        if (k === '−' && (last === '×' || last === '÷')) e += k;
        else e = e.replace(/[+−×÷]+$/, '') + k;
      }
      else if (last === '(') { if (k === '−') e += k; }
      else e += k;
    }
    else if (k === '%') { if (/[0-9)%]/.test(last)) e += '%'; }
    else if (k === 'PAR') {
      var o = (e.match(/\(/g) || []).length, cl = (e.match(/\)/g) || []).length;
      if (o > cl && /[0-9)%]/.test(last)) e += ')';
      else { if (/[0-9)%]/.test(last)) e += '×'; e += '('; }
    }
    st.expr = e;
    kcRefresh();
  }
  function viewToolCalc() {
    var d = kcDisplay();
    function key(label, k, cls, aria) { return '<button type="button" class="kc-k' + (cls ? ' ' + cls : '') + '" data-act="kcKey" data-v="' + k + '"' + (aria ? ' aria-label="' + aria + '"' : '') + '>' + label + '</button>'; }
    return '<div class="card stack kc">' +
      '<div class="kc-disp" aria-live="polite"><div class="kc-expr" id="kcExpr">' + esc(d.ex) + '</div><div class="kc-big' + (d.bad ? ' err' : '') + '" id="kcRes">' + esc(d.rs) + '</div></div>' +
      '<div class="kc-pad">' +
      key('AC', 'AC', 'fn', 'Tout effacer') + key('⌫', 'DEL', 'fn', 'Effacer le dernier signe') + key('%', '%', 'op', 'Pourcentage') + key('÷', '÷', 'op', 'Divisé par') +
      key('7', '7') + key('8', '8') + key('9', '9') + key('×', '×', 'op', 'Multiplié par') +
      key('4', '4') + key('5', '5') + key('6', '6') + key('−', '−', 'op', 'Moins') +
      key('1', '1') + key('2', '2') + key('3', '3') + key('+', '+', 'op', 'Plus') +
      key('( )', 'PAR', 'fn', 'Parenthèse') + key('0', '0') + key(',', '.', '', 'Virgule') + key('=', '=', 'eq', 'Égal') +
      '</div>' +
      '<p class="sub">Astuce : « 200 + 10 % » donne 220. Le résultat peut être ajouté au journal d’un WIP, plus bas.</p></div>';
  }
  document.addEventListener('keydown', function(e) {
    if (S.toolSub !== 'calc' || !document.getElementById('kcRes') || DLG) return;
    var t = e.target; if (t && /^(input|textarea|select)$/i.test(t.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var map = { '*': '×', '/': '÷', '-': '−', ',': '.', 'Enter': '=', Backspace: 'DEL', Escape: 'AC', Delete: 'AC' };
    var k = map[e.key] || e.key;
    if (/^[0-9.+%=]$|^[×÷−]$|^(DEL|AC)$/.test(k)) { e.preventDefault(); kcKey(k); }
  });

  var TOOL_ICO = { eb: 'image', sr: 'triangle', gauge: 'ruler', rag: 'image', r3: 'divide', chart: 'grid', stripes: 'grid', mesures: 'ruler', ig: 'video', calc: 'calc', feed: 'image', draw: 'pencil' };
  /* Boutons − / + autour des champs numériques (maquette, règles communes des outils).
     Structure seulement : le clic ne fait que changer la valeur du champ puis déclenche son événement « input » habituel. */
  /* Outil « À partir d'une ébauche » (tool-ebauche.js), chargé à la première ouverture. */
  window.DessinHost = {
    toast: function(m) { toast(m); }, download: function(n, b) { downloadBlob(n, b); },
    saveIdea: async function(blob, title, json) {
      try { var id = ideamNewId(), jid = json ? ideamNewId() : ''; await ideamSave(id, blob); if (jid) await ideamSave(jid, new Blob([json], { type: 'application/json' })); ideasAdd({ id: uid(), title: title, tag: 'Inspiration', note: '', mediaId: id, draw: jid, mediaType: 'image', boards: [], created: Date.now() }); toast('Dessin épinglé dans tes idées !'); }
      catch (e) { toast('Enregistrement impossible : ' + ((e && e.message) || 'erreur')); }
    }
  };
  function viewToolDessin() {
    if (window.Dessin) return window.Dessin.view();
    var sc = document.createElement('script'); sc.src = 'tool-dessin.js'; sc.onload = function() { render(); if (S.toolSheet) toolSheetSync(); }; document.head.appendChild(sc);
    return '<p class="sub">Chargement de l’outil de dessin…</p>';
  }
  window.knStripeHost = function() {
    var pj = curPj();
    return {
      yarns: pj && Array.isArray(pj.yarns) ? pj.yarns.filter(function(y) { return y && /^#[0-9a-f]{6}$/i.test(y.hex || ''); }).map(function(y) { return { name: String(y.color || y.name || 'Fil').slice(0, 24), hex: y.hex }; }) : [],
      toast: function(m) { toast(m); },
      send: function(bands) {
        if (!bands.length) return 'Rien à envoyer.';
        if (!REP) { REP = repNew(''); }
        var end = 0;
        bands.forEach(function(b) {
          var a = REP.marks[b.row] = (REP.marks[b.row] || []).filter(function(k) { return k !== 'o'; }); a.push('o');
          REP.notes[b.row] = String(b.name).slice(0, 24);
          end = Math.max(end, b.row + b.n);
        });
        REP.n = Math.min(999, Math.max(REP.n || 0, end)); REP.free = true; repSave(); try { repSync(); } catch (e) {}
        return bands.length + ' changements de couleur ajoutés au compteur ✓';
      }
    };
  };
  function viewToolMesures() {
    if (window.Mesures) return window.Mesures.view();
    var sc = document.createElement('script'); sc.src = 'tool-mesures.js'; sc.onload = function() { render(); if (S.toolSheet) toolSheetSync(); }; document.head.appendChild(sc);
    return '<p class="sub">Chargement…</p>';
  }
  function viewToolRayures() {
    if (window.Rayures) return window.Rayures.view();
    var sc = document.createElement('script'); sc.src = 'tool-rayures.js'; sc.onload = function() { render(); if (S.toolSheet) toolSheetSync(); }; document.head.appendChild(sc);
    return '<p class="sub">Chargement…</p>';
  }
  function viewToolEbauche() {
    if (window.Ebauche) return window.Ebauche.view();
    var sc = document.createElement('script'); sc.src = 'tool-ebauche.js'; sc.onload = function() { render(); if (S.toolSheet) toolSheetSync(); }; document.head.appendChild(sc);
    return '<p class="sub">Chargement…</p>';
  }
  /* Outil « Photos Instagram » (tool-photos.js), chargé à la première ouverture.
     AtelierBridge donne à l'outil l'accès au stockage de l'appli (photos en IndexedDB, liste en localStorage) sans exposer le reste. */
  window.AtelierBridge = {
    keep: keep, toast: toast, save: saveBlob, load: loadBlob, url: getBlobUrl, idb: IDB,
    del: function(id) { var u = blobUrls.get(id); if (u) { try { URL.revokeObjectURL(u); } catch (e) {} blobUrls.delete(id); } blobs.delete(id); return IDB.del(id); }
  };
  function viewToolFeed() {
    if (window.Photos) return window.Photos.view();
    var sc = document.createElement('script'); sc.src = 'tool-photos.js'; sc.onload = function() { render(); }; document.head.appendChild(sc);
    return '<p class="sub">Chargement…</p>';
  }
  function toolSteppers(h) {
    return String(h).replace(/<input class="in"([^>]*?)(type="(?:number|text)")([^>]*?inputmode="(?:numeric|decimal)"[^>]*)>/g, function(m) {
      if (m.indexOf('type="color"') >= 0 || m.indexOf('type="file"') >= 0) return m;
      var lab = (/data-(sr|gc|rg|r3|chartcfg)=/.test(m)) ? m : null;
      if (!lab) return m;
      return '<span class="dos-stepper"><button type="button" class="dos-btn dos-btn--icon" data-act="stepNum" data-d="-1" aria-label="Diminuer">−</button>' + m + '<button type="button" class="dos-btn dos-btn--icon" data-act="stepNum" data-d="1" aria-label="Augmenter">+</button></span>';
    });
  }
  /* ===== Patch 146 : outils en feuille, raccourcis du projet, notes du projet, hub par intention =====
     Un outil s'ouvre en feuille PAR-DESSUS la page (S.toolSheet) : la page dessous n'est pas rechargée, on la retrouve où on l'a laissée.
     Depuis la fiche d'un projet, la feuille est liée au projet : échantillon prérempli et bouton « Ajouter aux notes du projet » (journal du projet). */
  var TOOL_GROUPS = [
    ['calc', 'Calculer', 'Rangs raccourcis, échantillon, proportions et calculs rapides.', 'calc', ['mesures', 'sr', 'gauge', 'calc']],
    ['make', 'Créer', 'Partir d’une ébauche, d’une photo ou d’un diagramme, ou préparer ta grille Instagram.', 'pencil', ['eb', 'draw', 'rag', 'chart', 'stripes', 'feed']],
    ['get', 'Récupérer', 'Garder une vidéo pour la revoir plus tard.', 'video', ['ig']],
    ['tidy', 'Ranger', 'Trouver et fusionner les patrons en double.', 'filter', ['dup']]
  ];
  var TOOL_BIG = ['sr', 'gauge', 'draw', 'stripes'];
  /* Page entière : outils de création (ébauche, photo, grilles, Instagram, vidéo). Feuille : calculs rapides (calcul, rangs raccourcis, échantillon). */
  var TOOL_PAGE = ['mesures', 'eb', 'draw', 'rag', 'chart', 'stripes', 'feed', 'ig'];
  var TOOL_SHORT = ['calc', 'sr', 'gauge', 'draw', 'stripes'];
  var TOOL_SHORT_LBL = { calc: 'Calcul', r3: 'Règle de 3', sr: 'Rangs raccourcis', gauge: 'Échantillon', draw: 'Dessin', stripes: 'Rayures' };
  function toolById(id) { if (id === 'r3') id = 'gauge'; return TOOLS.find(function(t) { return t[0] === id; }); }
  function toolWithSub(sub, fn) { var o = S.toolSub; S.toolSub = sub || ''; try { return fn(); } finally { S.toolSub = o; } }
  function toolFavs() {
    if (!Array.isArray(S.toolFav)) { var f = load('carnet.toolFav', []); if (Array.isArray(f)) f = f.map(function(x) { return x === 'r3' ? 'gauge' : x; }); S.toolFav = Array.isArray(f) ? f.filter(function(x, i) { return typeof x === 'string' && toolById(x) && f.indexOf(x) === i; }) : []; }
    return S.toolFav;
  }
  function toolFavToggle(id) {
    if (!toolById(id)) return;
    var f = toolFavs(), i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    setKeep('carnet.toolFav', f);
    toast(i >= 0 ? 'Retiré des favoris' : 'Épinglé en haut des outils ★');
  }
  function toolRecentPush(id) { S.toolRecent = (S.toolRecent || []).map(function(x) { return x === 'r3' ? 'gauge' : x; }); S.toolRecent = [id].concat(S.toolRecent.filter(function(x) { return x !== id; })).slice(0, 3); setKeep('carnet.toolRecent', S.toolRecent); }
  function toolBodyFor(id) {
    return toolSteppers(id === 'mesures' ? viewToolMesures() : id === 'stripes' ? viewToolRayures() : id === 'eb' ? viewToolEbauche() : id === 'draw' ? viewToolDessin() : id === 'gauge' ? viewToolGauge() : id === 'rag' ? viewToolRag() : id === 'chart' ? viewToolChart() : id === 'ig' ? viewToolIg() : id === 'feed' ? viewToolFeed() : id === 'calc' ? viewToolCalc() : viewToolShortRows());
  }

  /* --- Échantillon du projet → outils --- */
  function toolNum(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; }
  function toolFmtN(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function toolPjGauge(pr) {
    var p = patternOf(pr);
    return { meSt: toolNum(pjGaugeVal(pr, p, 'me', 'st')), meR: toolNum(pjGaugeVal(pr, p, 'me', 'r')), patSt: toolNum(pjGaugeVal(pr, p, 'pat', 'st')), patR: toolNum(pjGaugeVal(pr, p, 'pat', 'r')) };
  }
  /* Remplit l'outil avec la gauge du projet (la mienne d'abord, à défaut celle du patron). Renvoie ce qui a été rempli, pour l'afficher. */
  function toolPrefill(id, pr) {
    var g = toolPjGauge(pr), out = [];
    var st = g.meSt || g.patSt, rw = g.meR || g.patR;
    var tag = function(own) { return own ? '' : ' (gauge du patron)'; };
    if (id === 'sr') {
      if (rw) { var a = srAdvState(); a.r10 = srClamp(Math.round(rw), 10, 80); out.push('rangs pour 10 cm : ' + a.r10 + tag(!!g.meR)); }
    } else if (id === 'gauge' || id === 'r3') {
      if (st) S.r3.sts = String(st);
      if (rw) S.r3.rows = String(rw);
      if (st || rw) { S.r3.per = '10'; out.push('échantillon pour 10 cm' + tag(!!(g.meSt || g.meR))); }
      if (g.patSt) S.r3.pSts = String(g.patSt);
      if (g.patR) S.r3.pRows = String(g.patR);
      if (g.patSt || g.patR) out.push('gauge du patron');
    } else if (id === 'rag') {
      if (st) S.rg.sts = st;
      if (rw) S.rg.rows = rw;
      if (st || rw) out.push('échantillon' + tag(!!(g.meSt || g.meR)));
    }
    return out;
  }
  function toolShortcutsHtml(pr, ids) {
    return '<section class="dos-panel dos-pj-shortcuts" aria-label="Outils rapides"><div class="dos-pj-shortcuts__row">' + (ids || TOOL_SHORT).map(function(id) {
      var t = toolById(id); if (!t) return '';
      return '<button type="button" class="dos-pj-shortcut" data-act="toolOpen" data-v="' + id + '" title="' + esc(t[1]) + '" aria-label="' + esc(t[1]) + ' : s’ouvre par-dessus le projet">' + blissIco(TOOL_ICO[id] || 'flask') + '<span>' + esc(TOOL_SHORT_LBL[id] || t[1]) + '</span></button>';
    }).join('') + '</div></section>';
  }

  /* --- Feuille d'outil --- */
  function toolSheetProject() { var ts = S.toolSheet; return ts && ts.projectId ? (S.projects.find(function(x) { return x.id === ts.projectId; }) || null) : null; }
  function toolSheetOpen(id) {
    if (!toolById(id)) return;
    var pr = S.tab === 'pjd' ? curPj() : null, old = S.toolSheet;
    S.toolSheet = { id: id, prevSub: old ? old.prevSub : S.toolSub, projectId: pr ? pr.id : '', tab: S.tab, snap: TOOL_BIG.indexOf(id) >= 0 ? 'full' : 'half', filled: [] };
    if (pr) S.toolSheet.filled = toolPrefill(id, pr);
    S.toolSub = id;
    toolRecentPush(id);
    toolSheetSync();
  }
  function toolSheetClose() {
    var ts = S.toolSheet; if (!ts) return;
    if (ts.editing && window.Dessin) { window.Dessin.load(S.drStash || null); S.drStash = null; }
    S.toolSheet = null; S.toolSub = ts.prevSub || '';
    toolSheetSync();
    if (S.tab === 'calc') render();
  }
  function toolSheetHeadHtml(ts, t) {
    var fav = toolFavs().indexOf(t[0]) >= 0;
    return '<button type="button" class="dos-tsheet__grip" data-act="toolSnap" aria-label="' + (ts.snap === 'full' ? 'Réduire la feuille' : 'Agrandir la feuille') + '"></button>' +
      '<div class="dos-tsheet__head"><h2 class="dos-h3 dos-grow">' + blissIco(TOOL_ICO[t[0]] || 'flask') + '<span>' + esc(t[1]) + '</span></h2>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="toolFav" data-v="' + t[0] + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Retirer cet outil des favoris' : 'Épingler cet outil en haut de la liste') + '">' + (fav ? '★' : '☆') + '</button>' +
      '<button type="button" class="dos-btn" data-act="toolClose" aria-label="Fermer l’outil et revenir à la page">Fermer ' + blissIco('close') + '</button></div>';
  }
  function toolSheetCtxHtml(ts, pr) {
    var g = toolPjGauge(pr), gt;
    if (g.meSt || g.meR) gt = 'échantillon ' + (g.meSt ? toolFmtN(g.meSt) : '?') + ' m. × ' + (g.meR ? toolFmtN(g.meR) : '?') + ' rgs / 10 cm';
    else if (g.patSt || g.patR) gt = 'gauge du patron ' + (g.patSt ? toolFmtN(g.patSt) : '?') + ' m. × ' + (g.patR ? toolFmtN(g.patR) : '?') + ' rgs / 10 cm (ajoute la tienne dans « Gauge »)';
    else gt = 'pas encore d’échantillon (à saisir dans « Gauge » sur la page du projet)';
    return '<div class="dos-tsheet__ctx"><div><b>' + esc(pr.name) + '</b>' + (pr.size ? ' · taille ' + esc(pr.size) : '') + ' · ' + esc(gt) + '</div>' +
      (ts.filled && ts.filled.length ? '<div class="dos-tsheet__filled">✓ Rempli avec ton projet : ' + esc(ts.filled.join(' · ')) + '</div>' : '') + '</div>';
  }
  function toolSheetBodyHtml(ts, t, pr) {
    return (pr ? toolSheetCtxHtml(ts, pr) : '') + toolBodyFor(t[0]) + (pr || t[0] === 'feed' || t[0] === 'draw' ? '' : toolNoteHtml());
  }
  function toolSheetFootHtml(pr) {
    var ted = S.toolSheet && S.toolSheet.id === 'draw' && S.toolSheet.editing;
    if (ted) return '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="tsDrawUpdate">Mettre à jour le dessin</button>' + (pr && ted.kind === 'entry' ? '<button type="button" class="dos-btn dos-btn--big" data-act="tsDraw">Enregistrer comme nouvelle entrée</button>' : '');
    if (!pr) return '';
    if (S.toolSheet && S.toolSheet.id === 'draw') return '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="tsDraw" title="Ajoute ce dessin au journal de « ' + esc(pr.name) + ' »">Ajouter au journal du projet</button>';
    return '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="tsNote" title="Ajoute le résultat affiché au journal de « ' + esc(pr.name) + ' »">Ajouter aux notes du projet</button>';
  }
  function toolSheetSync() {
    var ts = S.toolSheet, el = document.getElementById('toolSheet');
    if (!ts || !toolById(ts.id)) {
      if (ts) { S.toolSheet = null; S.toolSub = ts.prevSub || ''; }
      if (el) el.remove();
      document.body.classList.remove('dos-tsheet-open');
      return;
    }
    var t = toolById(ts.id), pr = toolSheetProject(), fresh = !el;
    if (fresh) {
      el = document.createElement('div'); el.id = 'toolSheet'; el.className = 'dos-tsheet';
      el.innerHTML = '<div class="dos-tsheet__scrim" data-act="toolClose"></div><section class="dos-tsheet__panel" role="dialog" aria-modal="true" tabindex="-1"><div class="dos-tsheet__top"></div><div class="dos-tsheet__body" id="toolSheetBody"></div><div class="dos-tsheet__foot" id="toolSheetFoot"></div></section>';
      document.body.appendChild(el);
    }
    document.body.classList.add('dos-tsheet-open');
    el.dataset.snap = ts.snap;
    var panel = el.querySelector('.dos-tsheet__panel'), top = el.querySelector('.dos-tsheet__top'), body = el.querySelector('#toolSheetBody'), foot = el.querySelector('#toolSheetFoot');
    var same = el.dataset.tool === ts.id, st = body.scrollTop;
    panel.setAttribute('aria-label', t[1]);
    top.innerHTML = dz(toolSheetHeadHtml(ts, t));
    body.innerHTML = dz(toolSheetBodyHtml(ts, t, pr));
    foot.innerHTML = dz(toolSheetFootHtml(pr)); foot.hidden = !pr && !ts.editing;
    el.dataset.tool = ts.id;
    body.scrollTop = same ? st : 0;
    if (fresh) { try { panel.focus({ preventScroll: true }); } catch (e) {} }
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && S.toolSheet && !DLG && !($('#dlg') && !$('#dlg').hidden)) { e.preventDefault(); toolSheetClose(); }
  });

  /* --- Hub « Outils » : grandes cartes par intention, favoris épinglés en haut --- */
  function toolHubHtml() {
    var tq = gkey(S.toolQ || ''), act = S.pdfToolReturn ? 'toolSub' : 'toolOpen', favs = toolFavs();
    function row(t) {
      var fav = favs.indexOf(t[0]) >= 0;
      return '<div class="dos-toolrow"><button type="button" class="dos-toolrow__open" data-act="' + act + '" data-v="' + t[0] + '">' + blissIco(TOOL_ICO[t[0]] || 'flask') + '<span class="dos-toolrow__txt"><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small></span></button>' +
        '<button type="button" class="dos-toolrow__fav" data-act="toolFav" data-v="' + t[0] + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Retirer « ' + esc(t[1]) + ' » des favoris' : 'Épingler « ' + esc(t[1]) + ' » en haut') + '">' + (fav ? '★' : '☆') + '</button></div>';
    }
    function sec(key, title, sub, ic, rows) {
      return '<section class="dos-intent" data-intent="' + key + '" aria-label="' + esc(title) + '"><header class="dos-intent__head">' + blissIco(ic) + '<div><h2 class="dos-h2">' + esc(title) + '</h2><p>' + esc(sub) + '</p></div></header><div class="dos-intent__list">' + rows + '</div></section>';
    }
    if (tq) {
      var tl = TOOLS.filter(function(t) { return gkey(t[1] + ' ' + t[2]).indexOf(tq) >= 0; });
      return tl.length ? sec('find', 'Résultats', tl.length + (tl.length > 1 ? ' outils correspondent' : ' outil correspond'), 'filter', tl.map(row).join('')) : '<p class="dos-muted">Aucun outil ne correspond.</p>';
    }
    var out = '', fl = favs.map(toolById).filter(Boolean), rec = S.toolRecent.map(toolById).filter(Boolean);
    if (fl.length) out += sec('fav', 'Mes favoris', 'Épinglés ici pour les retrouver d’un appui.', 'pin', fl.map(row).join(''));
    if (rec.length) out += '<div class="dos-intent__recent"><h2 class="dos-h2">Récemment utilisés</h2><div class="dos-chiprow" id="toolRecent">' + rec.map(function(t) { return '<button type="button" class="dos-btn dos-btn--chip" data-act="' + act + '" data-v="' + t[0] + '">' + blissIco(TOOL_ICO[t[0]] || 'flask') + esc(t[1]) + '</button>'; }).join('') + '</div></div>';
    TOOL_GROUPS.forEach(function(g) { out += sec(g[0], g[1], g[2], g[3], g[4].map(toolById).filter(Boolean).map(row).join('')); });
    return out;
  }

  function viewTools() { return ((!S.toolSub) ? '<div class="dos-pagehead"><h1 class="dos-h1">Ma boîte à outils</h1></div>' : '') + dz(viewToolsRaw()).replace(/<h1 class="dos-grow">/g, '<h1 class="dos-h1 dos-grow">'); }
  function viewToolsRaw() {
    if (S.toolSub && !TOOLS.some(function(t) { return t[0] === S.toolSub; })) S.toolSub = '';
    var lock = S.pwHash ? '<button class="icon-btn" data-act="lockNow" title="Verrouiller l\'application">' + ico('lock') + '</button>' : '';
    if (!S.toolSub) {
      return '<input type="search" class="dos-input dos-search" id="toolQ" placeholder="Rechercher un outil…" autocomplete="off" value="' + esc(S.toolQ) + '"><div class="dos-intents" id="toolHub">' + toolHubHtml() + '</div>';
    }
    var cur = toolById(S.toolSub) || TOOLS[0];
    /* Patch 146 : en-tête collant, le retour reste visible quand on fait défiler l'outil */
    return '<div class="top dos-toolbar"><button class="icon-btn" data-act="toolSub" data-v="" aria-label="Retour aux outils">' + ico('back') + '</button><h1 class="grow">' + blissIco(TOOL_ICO[cur[0]] || 'flask') + esc(cur[1]) + '</h1>' + lock + '</div>' +
      toolBodyFor(S.toolSub) + (cur[0] === 'feed' ? '' : toolNoteHtml());
  }

  /* ============ Onglet Documentation (Blog Multimédia) ============ */
  /* dreamOS 3.11 : la logique pure de Documentation (brouillon, publication, types de médias, libellés) est déléguée au module
     Documentation quand il est engagé ; sinon code d'origine. Les données et le rendu restent ici. */
  function docHost() { var h = window.DreamOSDocumentationHost; return h && h.enabled ? h : null; }
  /* Patch 189 : journal façon bullet journal, cartes de tarot, catégories personnelles. */
  function docCats() {
    var l = load('knitos.docCats', null), dcx = docHost();
    return Array.isArray(l) ? l : (dcx ? dcx.engine.CATEGORIES : ['Technique', 'Tutoriel Vidéo', 'Fils & Échantillons', 'Astuce Tricot', 'Autre']).slice();
  }
  function docCatAdd(name) {
    name = String(name || '').trim().slice(0, 30); if (!name) { toast('Écris le nom de la catégorie.'); return; }
    var l = docCats(); if (l.indexOf(name) < 0) { l.push(name); keep('knitos.docCats', l); dbxSoon(); }
    S.docDraft.category = name; if (!S.docEditorOpen) S.docCat = name; render();
  }
  function tarotRoman(n) { var o = ''; [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(function(r) { while (n >= r[0]) { o += r[1]; n -= r[0]; } }); return o; }
  var TAROT_ART = ['<circle cx="60" cy="20" r="9"/><path d="M60 3v5M60 32v5M43 20h5M72 20h5M48 8l4 4M68 28l4 4M72 8l-4 4M52 28l-4 4"/>',
    '<path d="M66 8a13 13 0 1 0 0 24a10 10 0 1 1 0-24Z"/><path d="M40 12v8M36 16h8M84 22v8M80 26h8"/>',
    '<path d="M60 5l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z"/><circle cx="34" cy="20" r="2"/><circle cx="86" cy="20" r="2"/>'];
  function tarotArt(i) { return '<svg class="tarot__art" viewBox="0 0 120 40" aria-hidden="true">' + TAROT_ART[i % 3] + '</svg>'; }
  function bujoMonth() {
    var d = new Date(), y = d.getFullYear(), m = d.getMonth(), has = {};
    S.docs.forEach(function(p) { var x = new Date(p.created); if (x.getFullYear() === y && x.getMonth() === m) has[x.getDate()] = 1; });
    var h = ''; ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach(function(j) { h += '<b>' + j + '</b>'; });
    for (var e = (new Date(y, m, 1).getDay() + 6) % 7; e > 0; e--) h += '<i></i>';
    for (var n = 1, max = new Date(y, m + 1, 0).getDate(); n <= max; n++) h += '<i class="' + (has[n] ? 'is-on' : '') + (n === d.getDate() ? ' is-today' : '') + '">' + n + '</i>';
    return '<section class="tarot bujo-cal" aria-label="Calendrier du mois">' + tarotArt(1) + '<h2 class="tarot__title">' + d.toLocaleDateString('fr-BE', { month: 'long', year: 'numeric' }) + '</h2><div class="bujo-grid">' + h + '</div></section>';
  }
  /* Patch 190 : pages bujo du Journal (Level 10 Life, habitudes, livres, films, séries). */
  var BJ_TABS = [['', '✦ Cartes'], ['mood', 'Mood'], ['level', 'Level 10'], ['habit', 'Habitudes'], ['books', 'Livres'], ['movies', 'Films'], ['series', 'Séries'], ['lune', '🌙 Lune'], ['me', 'Moi & futur moi'], ['hair', 'Routine cheveux'], ['flags', 'Drapeaux'], ['week', 'Semaine diner'], ['maze', 'Labyrinthe']];
  var BJ_PLUS = ['lune', 'me', 'hair', 'flags', 'week', 'maze'], bjPlusBusy = false;
  var BJ_COL = ['#e8679a', '#a88bd0', '#6c7fd8', '#4fa8a0', '#e0705a', '#f0a04b', '#e7c94f', '#c77dca', '#6dbd7a', '#62b6d9'];
  var BJ_AREAS = ['Famille & amis', 'Développement perso', 'Spiritualité', 'Finances', 'Carrière', 'Amour', 'Loisirs', 'Partage', 'Environnement', 'Santé & forme'];
  function bjData() {
    var d = load('knitos.bujo', null) || {};
    d.areas = d.areas || BJ_AREAS.map(function(n) { return { n: n, v: 0, goal: '' }; });
    ['habits', 'books', 'movies', 'series'].forEach(function(k) { d[k] = d[k] || []; });
    d.mood = d.mood || {}; d.moodStyle = d.moodStyle || {};
    return d;
  }
  function bjSave(d) { keep('knitos.bujo', d); dbxSoon(); render(); }
  function bjBackup() { return { pages: load('knitos.bujo', null), cats: load('knitos.docCats', null), defis: load('knitos.defiLog', null) }; }
  /* Restauration : on ajoute ce qui manque, sans écraser ce qui est déjà sur l'appareil. */
  /* Fusion générique : le local gagne sur les valeurs simples ; objets fusionnés clé par clé ; listes complétées (par id, sinon par contenu). */
  function bjMerge(n, o) {
    var isO = function(v) { return v && typeof v === 'object' && !Array.isArray(v); };
    if (isO(n) && isO(o)) { var r = Object.assign({}, n); Object.keys(o).forEach(function(k) { r[k] = k in n ? bjMerge(n[k], o[k]) : o[k]; }); return r; }
    if (Array.isArray(n) && Array.isArray(o)) {
      var out = o.slice(), same = function(a, b) { return (a && b && a.id !== undefined && b.id !== undefined) ? a.id === b.id : JSON.stringify(a) === JSON.stringify(b); };
      n.forEach(function(it) { if (!out.some(function(y) { return same(y, it); })) out.push(it); });
      return out;
    }
    return o === undefined || o === null || o === '' ? n : o;
  }
  function bjRestore(b) {
    if (!b) return;
    if (b.cats) keep('knitos.docCats', docCats().concat(b.cats.filter(function(c) { return docCats().indexOf(c) < 0; })));
    if (b.defis && !load('knitos.defiLog', null)) keep('knitos.defiLog', b.defis);
    var x = b.pages; if (!x) return;
    if (!load('knitos.bujo', null)) { keep('knitos.bujo', x); return; }
    var d = bjData();
    if (x.plus) { d.plus = d.plus || {}; Object.keys(x.plus).forEach(function(k) { var o = d.plus[k], n = x.plus[k]; d.plus[k] = o === undefined ? n : bjMerge(n, o); }); }
    ['mood', 'moodStyle'].forEach(function(k) { d[k] = Object.assign({}, x[k], d[k]); });
    (x.areas || []).forEach(function(a, i) { var c = d.areas[i]; if (c && !c.v && !c.goal) d.areas[i] = a; });
    (x.habits || []).forEach(function(h) { var c = d.habits.filter(function(y) { return y.n === h.n; })[0]; if (c) c.done = Object.assign({}, h.done, c.done); else d.habits.push(h); });
    ['books', 'movies', 'series'].forEach(function(k) { (x[k] || []).forEach(function(it) { if (!d[k].some(function(y) { return y.t === it.t; })) d[k].push(it); }); });
    keep('knitos.bujo', d);
  }
  function bjMonth() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth() + (S.bjOff || 0), 1); }
  function bjKey(m, day) { return m.getFullYear() + '-' + (m.getMonth() + 1) + '-' + day; }
  function bjB(act, v, t, cls, label) { return '<button type="button" class="' + cls + '" data-act="' + act + '" data-v="' + esc(v) + '"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' + t + '</button>'; }
  function bjSwitch(act, cur, opts) { return '<div class="bj-switch" role="group">' + opts.map(function(o) { return bjB(act, o[0], o[1], 'dos-btn dos-btn--sm' + (cur === o[0] ? ' is-active' : '')); }).join('') + '</div>'; }
  /* Level 10 en bocaux : le bocal se remplit d'étoiles (10 tranches cliquables, comme les barres). */
  function bjJars(d) {
    return '<div class="bj-jars">' + d.areas.map(function(a, i) {
      var c = ''; for (var n = 10; n >= 1; n--) c += bjB('kxBjLvl', i + ':' + n, '', n <= a.v ? 'is-on' : '', a.n + ' : ' + n + ' sur 10');
      return '<div class="bj-jar" style="--c:' + BJ_COL[i] + '"><i class="bj-jar__lid"></i><div class="bj-jar__body">' + c + '</div><b class="bj-jar__tag">♥</b><span>' + esc(a.n) + '</span></div>';
    }).join('') + '</div>';
  }
  /* Habitudes en barres (style « besoins ») : jours faits / jours du mois. */
  function bjHabBars(d, m, max) {
    var h = '<div class="bj-needs">';
    d.habits.forEach(function(x, i) { var n = 0; for (var j = 1; j <= max; j++) if (x.done[bjKey(m, j)]) n++; h += '<div class="bj-need"><b>' + bjB('kxBjSel', i, esc(x.n), 'bj-link') + '</b><div class="bj-need__bar" role="img" aria-label="' + n + ' jours sur ' + max + '"><i style="width:' + Math.round(n / max * 100) + '%"></i></div><small>' + n + '/' + max + '</small></div>'; });
    return h + (d.habits.length ? '' : '<p class="dos-muted">Ajoute une habitude ci-dessous.</p>') + '</div>';
  }
  function bjAdd(ph) { return '<div class="dos-row"><input class="dos-input" id="bjNew" maxlength="60" placeholder="' + ph + '" aria-label="' + ph + '">' + bjB('kxBjAdd', '', 'Ajouter', 'dos-btn dos-btn--sm') + '</div>'; }
  function bjTitle(t, sub) { return '<h2 class="bj-title">' + t + '</h2><p class="bj-sub">' + sub + '</p>'; }
  /* Patch 191 : mood tracker, un style au choix par mois. Nouveau style = une entrée dans MOOD_STYLES. */
  var MOODS = ['Super', 'Bien', 'Moyen', 'Bof', 'Mal'];
  function moSvg(box, inner) { return '<svg viewBox="' + box + '" aria-hidden="true">' + inner + '</svg>'; }
  var MOOD_STYLES = {
    orange: { n: '🍊 Agrume', col: ['#fdf3a7', '#ffe14d', '#fcc53a', '#f59a23', '#e8631c'], draw: function(max, day) {
      var pt = function(a, r) { a = (a - 90) * Math.PI / 180; return (150 + r * Math.cos(a)).toFixed(1) + ' ' + (150 + r * Math.sin(a)).toFixed(1); };
      var h = '<circle cx="150" cy="150" r="146" fill="#f5b325" stroke="#222"/><circle cx="150" cy="150" r="133" fill="#fffdf4" stroke="#222"/>';
      for (var i = 0; i < 30; i++) {
        var a = Math.floor(i / 3) * 36 + 3 + (i % 3) * 10, o = day(i + 1);
        var path = '<path d="M' + pt(a + 5, 16) + 'L' + pt(a, 124) + 'A124 124 0 0 1 ' + pt(a + 10, 124) + 'Z" fill="' + (o.c || '#fff') + '" stroke="#222"/><text x="' + pt(a + 5, 110).split(' ')[0] + '" y="' + pt(a + 5, 110).split(' ')[1] + '">' + (i + 1 <= max ? i + 1 : '') + '</text>';
        h += i + 1 <= max ? '<g ' + o.a + '>' + path + '</g>' : path;
      }
      if (max === 31) { var z = day(31); h += '<g ' + z.a + '><circle cx="150" cy="150" r="15" fill="' + (z.c || '#fff') + '" stroke="#222"/><text x="150" y="150">31</text></g>'; }
      return '<svg class="mo-wheel" viewBox="0 0 300 300">' + h + '</svg>';
    } },
    cards: { n: '🃏 Cartes', col: ['#e7a21a', '#d8243c', '#d8243c', '#1c1c1c', '#1c1c1c'], icon: ['★', '♦', '♥', '♠', '♣'], draw: function(max, day) {
      var h = ''; for (var n = 1; n <= max; n++) { var o = day(n); h += '<button type="button" class="mo-card" ' + o.a + ' style="color:' + (o.c || '#222') + '"><small>' + n + '</small><b>' + (o.i >= 0 ? this.icon[o.i] + '︎' : '') + '</b><small>' + n + '</small></button>'; }
      return '<div class="mo-grid mo-grid--5">' + h + '</div>';
    } },
    coffee: { n: '☕ Cafés', col: ['#e9a46a', '#e3a21a', '#8c4a2f', '#4e2230', '#1f1a24'], draw: function(max, day) {
      var cup = ['M8 12h36v30q0 6-6 6H14q-6 0-6-6Z', 'M14 4h26v44H14Z', 'M6 18h40L32 46H20Z', 'M10 22h34v20q0 6-6 6H16q-6 0-6-6Z'], h = '';
      for (var n = 1; n <= max; n++) { var o = day(n), s = (n * 7) % 4; h += '<button type="button" class="mo-cup" ' + o.a + '>' + moSvg('0 0 60 52', '<path d="' + cup[s] + '" fill="#fff"/><path d="' + cup[s] + '" fill="' + (o.c || 'none') + '" transform="translate(5 9) scale(.8)"/><path d="M' + [44, 40, 40, 44][s] + ' 22q14 0 10 9t-13 7"/>') + '<small>' + n + '</small></button>'; }
      return '<div class="mo-grid mo-grid--5">' + h + '</div>';
    } },
    tea: { n: '🫖 Thé', col: ['#e0485a', '#ef8354', '#f7e06a', '#d5e77f', '#a98463'], draw: function(max, day) {
      var h = '';
      for (var n = 1; n <= max; n++) { var o = day(n); h += '<button type="button" class="mo-tea" ' + o.a + ' style="transform:rotate(' + ((n * 37) % 17 - 8) + 'deg)">' + moSvg('0 0 60 92', '<path d="M30 28c-12-8 10-10 0-16s4-12 8-8"/><path d="M12 30l6-7h24l6 7 6 52-10 6H10l-4-6Z" fill="#fff"/>' + (o.c ? '<path d="M8 62q22-7 43 0l3 20-10 6H10l-4-6Z" fill="' + o.c + '"/>' : '') + '<path d="M16 72h1M26 68h1M36 74h1M44 69h1M21 80h1M32 82h1M42 81h1M12 77h1" stroke-width="2.5"/><path d="M12 30h36M48 30l-4 58"/><circle cx="30" cy="28" r="2"/>') + '<small>' + n + '</small></button>'; }
      return '<div class="mo-grid mo-grid--5">' + h + '</div>';
    } },
    chess: { n: '♛︎ Échecs', col: ['#ffffff', '#cfcfcf', '#9a9a9a', '#5f5f5f', '#161616'], draw: function(max, day) {
      var back = '♜♞♝♛♚♝♞♜', h = '';
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
        var cls = 'mo-sq' + ((r + c) % 2 ? ' is-dark' : ''), n = r < 2 ? r * 8 + c + 1 : r > 5 ? (r - 4) * 8 + c + 1 : 0;
        if (!n || n > max) { h += '<i class="' + cls + '"></i>'; continue; }
        var o = day(n), pc = (r === 0 || r === 7) ? back.charAt(c) : '♟';
        h += '<button type="button" class="' + cls + '" ' + o.a + '><span style="background:' + (o.c || 'transparent') + ';color:' + (o.i > 2 ? '#fff' : o.i >= 0 ? '#111' : 'inherit') + '">' + pc + '︎</span><small>' + n + '</small></button>';
      }
      return '<div class="mo-chess">' + h + '</div>';
    } }
  };
  /* Patch 192 : éprouvettes, microbes, clavier, ciel étoilé, plantes. */
  function moBtns(cls, max, day, inner) { var h = ''; for (var n = 1; n <= max; n++) { var o = day(n); h += '<button type="button" class="' + cls + '" ' + o.a + '>' + inner(n, o) + '</button>'; } return h; }
  MOOD_STYLES.tubes = { n: '🧪 Labo', col: ['#b5c92e', '#69b3e7', '#a996e0', '#5560b8', '#2c2f6e'], draw: function(max, day) {
    return '<div class="mo-grid mo-racks">' + moBtns('mo-tube', max, day, function(n, o) { var t = 'M8 8v50a12 12 0 0 0 24 0V8';
      return moSvg('0 0 40 74', (o.c ? '<path d="M8 30q6-5 12 0t12 0v28a12 12 0 0 1-24 0Z" fill="' + o.c + '"/>' : '') + '<path d="' + t + 'M5 8h30"/>' + (n % 4 === 1 ? '<path d="M11 2h18l-2 8H13Z" fill="#c99a5b"/>' : '') + '<circle cx="16" cy="44" r="2"/><circle cx="24" cy="52" r="3"/><circle cx="18" cy="58" r="1.5"/>') + '<small>' + n + '</small>'; }) + '</div>';
  } };
  MOOD_STYLES.microbes = { n: '🦠 Microbes', col: ['#a6d63b', '#4fbf45', '#c3a6dd', '#9b4fc4', '#6d5ccc'], draw: function(max, day) {
    var sh = [['M14 22q16-14 32 0t-32 14q-10-7 0-14Z', ''], ['M30 6l6 9 11-3-2 11 10 6-10 6 2 11-11-3-6 9-6-9-11 3 2-11-10-6 10-6-2-11 11 3Z', ''], ['M10 40Q6 20 26 24t22-14q12 12-4 22T10 40Z', ''], ['M30 10a20 20 0 1 0 .1 0Z', 'M30 4v6M30 50v6M4 30h6M50 30h6M11 11l5 5M44 44l5 5M49 11l-5 5M16 44l-5 5'], ['M12 30a18 12 0 1 0 36 0a18 12 0 1 0-36 0Z', 'M12 24l-7-6M14 40l-8 5M48 24l7-6M46 40l8 5M28 18l-2-9M34 42l2 9']];
    return '<div class="mo-grid mo-grid--5">' + moBtns('mo-bug', max, day, function(n, o) { var s = sh[(n * 3) % 5];
      return moSvg('0 0 60 60', '<g transform="rotate(' + (n * 47) % 90 + ' 30 30)"><path d="' + s[0] + '" fill="' + (o.c || '#fff') + '"/><path d="' + s[1] + '"/><circle cx="24" cy="28" r="3" fill="#fff"/><circle cx="35" cy="33" r="2" fill="#fff"/></g>') + '<small>' + n + '</small>'; }) + '</div>';
  } };
  MOOD_STYLES.keys = { n: '⌨️ Clavier', col: ['#b8418f', '#ab8fdc', '#5ec8e0', '#1c9aa6', '#3b39c4'], draw: function(max, day) {
    var lab = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '⇧', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫', '123', 'space', 'return'];
    return '<div class="mo-keys">' + moBtns('mo-key', max, day, function(n, o) { return '<span style="background:' + (o.c || '#fff') + ';color:' + (o.i > 2 ? '#fff' : '#222') + '">' + lab[n - 1] + '<small>' + n + '</small></span>'; }) + '</div>';
  } };
  MOOD_STYLES.stars = { n: '⭐ Étoiles', col: ['#8ccf4d', '#ffd23f', '#d9b877', '#f7b6c8', '#f06a52'], draw: function(max, day) {
    return '<div class="mo-grid mo-grid--5">' + moBtns('mo-star', max, day, function(n, o) {
      return moSvg('0 0 60 60', '<g transform="rotate(' + ((n * 29) % 40 - 20) + ' 30 30)"><path d="M30 4l8 16 18 3-13 13 3 18-16-8-16 8 3-18L4 23l18-3Z" fill="' + (o.c || '#fff') + '"/>' + (o.i < 0 ? '' : '<path d="M24 29h.1M36 29h.1" stroke-width="3.5"/><path d="' + ['M23 35q7 10 14 0Z', 'M24 36q6 6 12 0', 'M25 37h10', 'M25 39q5-5 10 0', 'M24 40q6-9 12 0Z'][o.i] + '"/>') + '</g>') + '<small>' + n + '</small>'; }) + '</div>';
  } };
  MOOD_STYLES.plants = { n: '🪴 Plantes', col: ['#d8efc4', '#a9d65c', '#6db33f', '#3f8a3a', '#245c2c'], draw: function(max, day) {
    var leaf = ['M30 36C10 34 10 14 14 10c14 4 18 14 16 26ZM30 36c20-2 22-20 18-26-14 4-20 14-18 26Z', 'M23 36V14a7 7 0 0 1 14 0v22ZM23 28q-12 2-11-12h5q0 8 6 7M37 24q11 2 11-10h-5q0 7-6 6', 'M30 36L12 18l14 8-2-22 9 20 11-16-6 24 12-6-16 18Z', 'M30 6c14 0 22 10 16 18 6 8-6 16-16 12-10 4-22-4-16-12C8 16 16 6 30 6Z'];
    return '<div class="mo-grid mo-racks mo-shelves">' + moBtns('mo-plant', max, day, function(n, o) {
      return moSvg('0 0 60 60', '<path d="' + leaf[(n * 5) % 4] + '" fill="' + (o.c || '#fff') + '"/><path d="M17 36h26l-4 22H21Z" fill="#d89a6a"/>') + '<small>' + n + '</small>'; }) + '</div>';
  } };
  /* Patch 195 : jus d'orange, néon diner, boulangerie. */
  MOOD_STYLES.juice = { n: '🍊 Jus d’orange', col: ['#ffe08a', '#ffc04d', '#f58a1f', '#b6d36a', '#4f7f35'], draw: function(max, day) {
    var rows = function(a, b) { var h = ''; for (var n = a; n <= b; n++) { var o = day(n); h += '<button type="button" class="mo-stripe" ' + o.a + '><small>' + (n < 10 ? '0' : '') + n + '</small><i style="background:' + (o.c || 'transparent') + '"></i></button>'; } return h; }, half = Math.ceil(max / 2);
    return '<div class="mo-glasses"><div class="mo-glass">' + rows(1, half) + '</div><div class="mo-glass mo-glass--small">' + rows(half + 1, max) + '</div></div>';
  } };
  MOOD_STYLES.neon = { n: '🛣️ Néon diner', col: ['#ff7aa8', '#55c7ef', '#3a5bd0', '#4b3f8f', '#1a1a1a'], draw: function(max, day) {
    return '<div class="mo-neon"><div class="mo-neon__sign">MOOD</div><div class="mo-bulbs">' + moBtns('mo-bulb', max, day, function(n, o) { return '<span style="background:' + (o.c || '#fff') + ';color:' + (o.i > 2 ? '#fff' : '#222') + '">' + n + '</span>'; }) + '</div><div class="mo-checker"></div></div>';
  } };
  MOOD_STYLES.bakery = { n: '🧁 Boulangerie', col: ['#e6d4fa', '#c3a5ee', '#9a76d8', '#6f4cb5', '#40287f'], draw: function(max, day) {
    var sh = ['M16 30h28l-4 22H20ZM13 30c-4-12 9-16 12-10 3-9 15-9 15 0 8-2 12 7 7 10Z', 'M8 24c0-12 44-12 44 0ZM8 40c0 12 44 12 44 0ZM8 28h44v8H8Z', 'M6 46c0-24 11-36 24-36s24 12 24 36ZM18 22l4 8M30 18v10M42 22l-4 8', 'M8 30h44l-7 22H15ZM12 30c0-14 12-22 18-22s18 8 18 22'];
    return '<div class="mo-grid mo-racks mo-shelves">' + moBtns('mo-plant', max, day, function(n, o) { return moSvg('0 0 60 56', '<path d="' + sh[(n * 5) % 4] + '" fill="' + (o.c || '#fff') + '"/>') + '<small>' + n + '</small>'; }) + '</div>';
  } };
  /* Patch 196 : Sims, sushi, Mario, potions. */
  MOOD_STYLES.plumb = { n: '💎 Plumbob', col: ['#7fd04b', '#8fc8f0', '#f2a24d', '#3f62c8', '#e0463c'], draw: function(max, day) {
    return '<div class="mo-grid mo-grid--5 mo-plumbs">' + moBtns('mo-plumb', max, day, function(n, o) { var s = [1, .7, 1.15, .85][(n * 3) % 4];
      return '<span style="width:' + Math.round(44 * s) + 'px">' + moSvg('0 0 60 100', '<path d="M30 2L52 50L30 98L8 50Z" fill="' + (o.c || '#fff') + '"/><path d="M8 50h44M30 2v96M30 2L20 50l10 48M30 2l10 48-10 48"/>') + '</span><small>' + n + '</small>'; }) + '</div>';
  } };
  MOOD_STYLES.sushi = { n: '🍣 Sushi', col: ['#f58c5a', '#8dc063', '#3a3a3a', '#f2b134', '#d9d9d9'], draw: function(max, day) {
    return '<div class="mo-grid mo-grid--5">' + moBtns('mo-sushi', max, day, function(n, o) {
      return moSvg('0 0 60 60', '<rect x="4" y="8" width="52" height="46" rx="16" fill="' + (o.c || '#fff') + '"/><circle cx="30" cy="31" r="17" fill="#fff"/><circle cx="25" cy="29" r="5" fill="#f58c5a"/><circle cx="35" cy="33" r="4" fill="#8dc063"/>') + '<small>' + n + '</small>'; }) + '</div>';
  } };
  MOOD_STYLES.mario = { n: '🍄 Mario', col: ['#6bbf59', '#f7c52e', '#e85a4f', '#f59a23', '#8a5a44'], icon: ['🍄', '⭐', '🌸', '🪙', '💥'], draw: function(max, day) {
    var self = this;
    return '<div class="mo-grid mo-blocks">' + moBtns('mo-qblock', max, day, function(n, o) { return '<em>' + (o.i >= 0 ? self.icon[o.i] : '') + '</em><b>?</b><small>' + n + '</small>'; }) + '</div>';
  } };
  MOOD_STYLES.potions = { n: '🧪 Potions', col: ['#3f9d4a', '#3b6fd0', '#d9453a', '#e8c53a', '#b58f6a'], draw: function(max, day) {
    return '<div class="mo-grid mo-racks mo-bottles">' + moBtns('mo-bottle', max, day, function(n, o) { var sh = ['M24 4h12v10c10 6 16 14 16 26a14 14 0 0 1-14 14H22A14 14 0 0 1 8 40c0-12 6-20 16-26Z', 'M26 4h8v12l14 14v18a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V30l14-14Z', 'M22 4h16v14c8 4 12 10 12 20a16 16 0 0 1-16 16h-8A16 16 0 0 1 10 38c0-10 4-16 12-20Z'][(n * 7) % 3];
      return moSvg('0 0 60 58', '<clipPath id="pb' + n + '"><path d="' + sh + '"/></clipPath><path d="' + sh + '" fill="#f2f2f2"/>' + (o.c ? '<rect x="0" y="30" width="60" height="30" fill="' + o.c + '" clip-path="url(#pb' + n + ')"/>' : '') + '<path d="' + sh + '"/>') + '<small>' + n + '</small>'; }) + '</div>';
  } };
  function moPage(d) {
    var m = bjMonth(), ym = m.getFullYear() + '-' + (m.getMonth() + 1), id = MOOD_STYLES[d.moodStyle[ym]] ? d.moodStyle[ym] : 'orange', st = MOOD_STYLES[id], pick = S.bjMood;
    var day = function(n) { var v = d.mood[bjKey(m, n)], ok = v !== undefined; return { i: ok ? v : -1, c: ok ? st.col[v] : '', a: 'data-act="kxBjMood" data-v="' + n + '" role="button" aria-label="Jour ' + n + (ok ? ' : ' + MOODS[v] : '') + '"' }; };
    return '<div class="dos-row dos-between">' + bjB('kxBjMonth', -1, '‹', 'dos-btn dos-btn--sm', 'Mois précédent') + bjTitle('mood', '').replace(/<p.*p>/, '') + bjB('kxBjMonth', 1, '›', 'dos-btn dos-btn--sm', 'Mois suivant') + '</div>' +
      '<p class="mo-month">' + m.toLocaleDateString('fr-BE', { month: 'long', year: 'numeric' }) + '</p><label class="mo-pick">Style du mois <select id="moStyle">' + Object.keys(MOOD_STYLES).map(function(k) { return '<option value="' + k + '"' + (k === id ? ' selected' : '') + '>' + MOOD_STYLES[k].n + '</option>'; }).join('') + '</select></label>' +
      '<div class="mo-legend">' + MOODS.map(function(t, i) { return bjB('kxBjPick', i, '<i style="background:' + (id === 'cards' ? '#fff' : st.col[i]) + ';color:' + st.col[i] + '">' + (id === 'cards' ? st.icon[i] + '︎' : '') + '</i>' + t, i === pick ? 'is-sel' : ''); }).join('') + '</div>' +
      st.draw(Math.round(new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()), day);
  }
  function bjStreak(h) {
    var d = new Date(), n = 0, on = function() { return h.done[bjKey(d, d.getDate())]; };
    if (!on()) d.setDate(d.getDate() - 1);
    while (on()) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function bjScroll(ym) {
    var old = document.querySelector('.bj-scroll'), x = old && old.dataset.m === ym ? old.scrollLeft : null;
    setTimeout(function() {
      var el = document.querySelector('.bj-scroll'); if (!el) return;
      var t = el.querySelector('thead .is-today');
      el.scrollLeft = x !== null ? x : t ? t.offsetLeft - el.clientWidth + t.offsetWidth + 60 : 0;
    }, 0);
  }
  function bjPage() {
    var t = S.bj, d = bjData(), h = '';
    if (BJ_PLUS.indexOf(t) >= 0) { if (window.BJ_PLUS) h = window.BJ_PLUS.render(t, bjCtx()); else { bjPlusLoad(); h = '<p class="dos-muted">Chargement…</p>'; } }
    else if (t === 'mood') h = moPage(d);
    else if (t === 'level') {
      h = bjTitle('Level 10 Life', 'be the best version of you') + bjSwitch('kxBjLvlStyle', d.lvlStyle || 'bars', [['bars', 'Barres'], ['jars', 'Bocaux']]) + (d.lvlStyle === 'jars' ? bjJars(d) : '<div class="bj-bars">' + d.areas.map(function(a, i) {
        var c = ''; for (var n = 10; n >= 1; n--) c += bjB('kxBjLvl', i + ':' + n, '', n <= a.v ? 'is-on' : '', a.n + ' : ' + n + ' sur 10');
        return '<div class="bj-bar" style="--c:' + BJ_COL[i] + '"><div class="bj-cells">' + c + '</div><span>' + esc(a.n) + '</span></div>';
      }).join('') + '</div>') + '<h3 class="bj-h">Level 10 goals</h3>' + d.areas.map(function(a, i) {
        return '<label class="bj-goal" style="--c:' + BJ_COL[i] + '"><b>' + esc(a.n) + '</b><textarea rows="2" data-bjgoal="' + i + '" placeholder="Mon objectif…">' + esc(a.goal) + '</textarea></label>';
      }).join('');
    } else if (t === 'habit') {
      var m = bjMonth(), max = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), head = '', rows = '';
      for (var j = 1; j <= max; j++) head += '<th class="' + ([0, 6].indexOf(new Date(m.getFullYear(), m.getMonth(), j).getDay()) >= 0 ? 'is-we' : '') + (new Date(m.getFullYear(), m.getMonth(), j).toDateString() === new Date().toDateString() ? ' is-today' : '') + '">' + j + '</th>';
      d.habits.forEach(function(x, i) {
        rows += '<tr><th scope="row">' + bjB('kxBjSel', i, esc(x.n) + (bjStreak(x) > 1 ? ' <small>🔥' + bjStreak(x) + '</small>' : ''), 'bj-link') + '</th>';
        for (var j = 1; j <= max; j++) { var on = x.done[bjKey(m, j)]; rows += '<td>' + bjB('kxBjDay', i + ':' + j, '', on ? 'is-on' : '', x.n + ', jour ' + j + (on ? ' fait' : '')) + '</td>'; }
        rows += '</tr>';
      });
      h = '<svg class="bj-mount" viewBox="0 0 300 50" aria-hidden="true"><path d="M0 48L45 10l20 20 30-24 40 42 30-30 25 22 35-36 40 34 15-12 20 22M45 10l-5 20M95 6l-6 24M225 4l-8 26"/></svg>' +
        '<div class="dos-row dos-between">' + bjB('kxBjMonth', -1, '‹', 'dos-btn dos-btn--sm', 'Mois précédent') + bjTitle(m.toLocaleDateString('fr-BE', { month: 'long' }), m.getFullYear()).replace(/<p.*p>/, '') + bjB('kxBjMonth', 1, '›', 'dos-btn dos-btn--sm', 'Mois suivant') + '</div>' +
        '<div class="bj-scroll" data-m="' + bjKey(m, 0) + '"><table class="bj-habits"><thead><tr><th>Habits tracker</th>' + head + '</tr></thead><tbody>' + (rows || '<tr><th>…</th><td colspan="' + max + '"></td></tr>') + '</tbody></table></div>';
      bjScroll(bjKey(m, 0));
      if (S.bjHabBars) h = h.replace(/<div class="bj-scroll"[\s\S]*<\/table><\/div>/, bjHabBars(d, m, max));
      h = bjSwitch('kxBjHabView', S.bjHabBars ? 'bars' : 'table', [['table', 'Tableau'], ['bars', 'Barres']]) + h;
      if (d.habits[S.bjSel]) h += '<div class="dos-row dos-wrap">' + bjB('kxBjDel', S.bjSel, 'Retirer « ' + esc(d.habits[S.bjSel].n) + ' »', 'dos-btn dos-btn--sm') + '</div>';
      h += bjAdd('Nouvelle habitude');
    } else {
      var list = d[t], item = function(i, cls, inner) { var x = list[i]; return bjB(x ? 'kxBjSel' : 'kxBjNew', i, inner, cls + (x && x.done ? ' is-done' : '') + (x && S.bjSel === i ? ' is-sel' : ''), x ? x.t : 'Ajouter'); };
      var pic = function(x) { return x && x.img ? '<img alt="" src="' + esc(x.img) + '">' : ''; };
      var name = function(i) { var x = list[i]; return x ? pic(x) + '<span>' + esc(x.t) + (x.r ? ' <small>' + x.r + '★</small>' : '') + '</span>' : ''; };
      var i, k = 0;
      if (t === 'books') {
        h = bjTitle('books', 'to read');
        var total = Math.max(24, Math.ceil(list.length / 8) * 8);
        for (i = 0; i < total; i += 8) { h += '<div class="bj-shelf">'; for (k = i; k < i + 8; k++) h += item(k, 'bj-book bj-book--' + (k % 3), name(k)).replace('<button', '<button style="--c:' + BJ_COL[k % 10] + '"'); h += '</div>'; }
      } else if (t === 'movies') {
        h = bjTitle('movies', 'to watch');
        var nm = Math.max(16, Math.ceil(list.length / 4) * 4);
        for (i = 0; i < nm; i += 4) { h += '<div class="bj-film">'; for (k = i; k < i + 4; k++) h += item(k, 'bj-frame', name(k)); h += '</div>'; }
      } else {
        h = bjTitle('series', 'playlist ♥') + '<div class="bj-polas">';
        var ns = Math.max(6, list.length + (list.length % 2));
        for (i = 0; i < ns; i++) h += item(i, 'bj-pola', '<i>' + (list[i] ? pic(list[i]) || esc(list[i].t.charAt(0).toUpperCase()) : '+') + '</i>' + (list[i] ? '<span>' + esc(list[i].t) + (list[i].r ? ' <small>' + list[i].r + '★</small>' : '') + '</span>' : '') + '<small>' + (list[i] ? 'S' + (list[i].s || 1) + ' · Ép. ' + (list[i].e || 0) : '') + '</small><em>◂◂ ▸ ▸▸</em>').replace('<button', '<button style="--c:' + BJ_COL[i % 10] + '"');
        h += '</div>';
      }
      var x = list[S.bjSel];
      if (x) h += '<div class="bj-panel">' + pic(x) + '<b>' + esc(x.t) + '</b><div class="bj-stars">' + [1, 2, 3, 4, 5].map(function(n) { return bjB('kxBjStar', n, n <= (x.r || 0) ? '★' : '☆', '', n + ' étoile' + (n > 1 ? 's' : '')); }).join('') + '</div>' +
        '<label class="dos-btn dos-btn--sm bj-cover">' + (x.img ? 'Changer la couverture' : '+ Photo de couverture') + '<input type="file" id="bjCover" accept="image/*" hidden></label><div class="dos-row dos-wrap">' + bjB('kxBjDone', S.bjSel, x.done ? '✓ Terminé' : (t === 'books' ? 'Marquer lu' : 'Marquer vu'), 'dos-btn dos-btn--sm dos-btn--primary') +
        (t === 'series' ? bjB('kxBjEp', 'e', '+1 épisode', 'dos-btn dos-btn--sm') + bjB('kxBjEp', 's', '+1 saison', 'dos-btn dos-btn--sm') : '') + bjB('kxBjDel', S.bjSel, 'Retirer', 'dos-btn dos-btn--sm') + '</div></div>';
      h += bjAdd(t === 'books' ? 'Titre du livre' : t === 'movies' ? 'Titre du film' : 'Titre de la série');
    }
    return '<section class="bj-page bujo">' + h + '</section>';
  }
  function bjCtx() { return { S: S, esc: esc, bjB: bjB, bjTitle: bjTitle, bjMonth: bjMonth, bjKey: bjKey, bjData: bjData, toast: toast, persist: function(d) { keep('knitos.bujo', d); dbxSoon(); } }; }
  function bjPlusLoad() {
    if (bjPlusBusy) return; bjPlusBusy = true;
    var sc = document.createElement('script'); sc.src = 'bujo-plus.js'; sc.onload = function() { bjPlusBusy = false; render(); }; sc.onerror = function() { bjPlusBusy = false; toast('Module indisponible, réessaie.'); }; document.head.appendChild(sc);
  }
  function bjAct(a, v) {
    if (a === 'kxBjTab') { S.bj = v; S.bjSel = -1; S.bjOff = 0; S.bjPSel = ''; render(); return; }
    if (a === 'kxBjLvlStyle') { var ld = bjData(); ld.lvlStyle = v; bjSave(ld); return; }
    if (a === 'kxBjHabView') { S.bjHabBars = v === 'bars'; render(); return; }
    if (a === 'kxBjP') { if (!window.BJ_PLUS) return; var pd = bjData(), pr = window.BJ_PLUS.act(v, pd, bjCtx()); if (pr === 'quiet') { keep('knitos.bujo', pd); dbxSoon(); } else if (pr === 'render') render(); else if (pr) bjSave(pd); return; }
    if (a === 'kxBjNew') { var f = $('#bjNew'); if (f) f.focus(); return; }
    if (a === 'kxBjSel') { S.bjSel = +v; render(); return; }
    if (a === 'kxBjMonth') { S.bjOff = (S.bjOff || 0) + +v; render(); return; }
    if (a === 'kxBjPick') { S.bjMood = +v; render(); return; }
    if (a === 'kxBjMood' || a === 'kxBjStyle') { var md = bjData(), mm = bjMonth(); if (a === 'kxBjStyle') md.moodStyle[mm.getFullYear() + '-' + (mm.getMonth() + 1)] = v; else if (S.bjMood === undefined) { toast('Choisis d’abord une humeur.'); return; } else { var mk = bjKey(mm, +v), mv = S.bjMood; if (md.mood[mk] === mv) delete md.mood[mk]; else md.mood[mk] = mv; } bjSave(md); return; }
    var d = bjData(), p = String(v).split(':'), list = S.bj === 'habit' ? d.habits : d[S.bj];
    if (a === 'kxBjLvl') { var ar = d.areas[+p[0]]; ar.v = ar.v === +p[1] ? +p[1] - 1 : +p[1]; }
    else if (a === 'kxBjDay') { var hb = d.habits[+p[0]], k = bjKey(bjMonth(), +p[1]); if (hb.done[k]) delete hb.done[k]; else hb.done[k] = 1; }
    else if (a === 'kxBjAdd') { var n = (($('#bjNew') || {}).value || '').trim(); if (!n) { toast('Écris un nom.'); return; } list.push(S.bj === 'habit' ? { n: n, done: {} } : { t: n }); }
    else if (a === 'kxBjDel') {
      var at = +v, tab = S.bj === 'habit' ? 'habits' : S.bj, gone = list.splice(at, 1)[0]; S.bjSel = -1; bjSave(d);
      if (gone) deferDelete('« ' + (gone.n || gone.t) + ' » retiré.', function() { var z = bjData(); z[tab].splice(at, 0, gone); bjSave(z); }, function() {});
      return;
    }
    else if (a === 'kxBjStar') { var st = list[S.bjSel]; if (!st) return; st.r = st.r === +v ? 0 : +v; }
    else if (a === 'kxBjDone') list[+v].done = !list[+v].done;
    else if (a === 'kxBjEp') { var sr = list[S.bjSel]; if (!sr) return; if (v === 's') { sr.s = (sr.s || 1) + 1; sr.e = 0; } else sr.e = (sr.e || 0) + 1; }
    bjSave(d);
  }
  function bjCover(file) {
    var tab = S.bj, at = S.bjSel, url = URL.createObjectURL(file), im = new Image();
    im.onload = function() {
      var k = Math.min(1, 200 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      var d = bjData(), it = d[tab] && d[tab][at]; if (!it) return;
      it.img = c.toDataURL('image/jpeg', 0.7);
      try { localStorage.setItem('knitos.bujo', JSON.stringify(d)); } catch (err) { toast('Stockage plein : couverture non enregistrée.'); return; }
      bjSave(d);
    };
    im.onerror = function() { URL.revokeObjectURL(url); toast('Image illisible.'); };
    im.src = url;
  }
  document.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'bjCover') { if (e.target.files[0]) bjCover(e.target.files[0]); return; }
    if (e.target && e.target.id === 'moStyle') { var md = bjData(), mm = bjMonth(); md.moodStyle[mm.getFullYear() + '-' + (mm.getMonth() + 1)] = e.target.value; bjSave(md); return; }
    var i = e.target && e.target.dataset ? e.target.dataset.bjgoal : undefined;
    if (i === undefined) return;
    var d = bjData(); d.areas[+i].goal = e.target.value; keep('knitos.bujo', d); dbxSoon();
  });
  function bjIndex() {
    var cur = BJ_TABS.filter(function(x) { return x[0] === (S.bj || ''); })[0] || BJ_TABS[0];
    return '<details class="bj-index"><summary>Sommaire · <b>' + cur[1] + '</b></summary><ol>' + BJ_TABS.map(function(x, i) { return '<li>' + bjB('kxBjTab', x[0], '<span>' + x[1] + '</span><i></i><em>' + (i + 1) + '</em>', x === cur ? 'is-cur' : '') + '</li>'; }).join('') + '</ol></details>';
  }
  function viewDocs() { return '<div class="dos-pagehead"><h1 class="dos-h1">Journal</h1></div>' + bjIndex() + (S.bj ? bjPage() : dzp(viewDocsRaw())); }
  function viewDocsRaw() {
    var draft = S.docDraft, dcx = docHost();
    var dq = gkey(S.docQ || '');
    function docCatOf(post) { return dcx ? dcx.engine.categoryOf(post) : post.category || 'Note'; }
    function docHit(post) { if ((S.docCat) && docCatOf(post) !== S.docCat) return false; var lh = libHost(); if (lh) return lh.search.docMatches(post, S.docQ || ''); return !dq || gkey([post.title, post.content, post.category].join(' ')).indexOf(dq) >= 0; }
    var nHits = S.docs.filter(docHit).length;
    var editor = S.docEditorOpen ?
      '<div class="card stack u-border-color-var-accent">' +
      '<div class="row"><h2 class="grow">' + (S.docEditId ? 'Modifier la carte' : 'Nouvelle carte') + '</h2><button class="btn small" data-act="docToggleEditor">Fermer</button></div>' +
      '<input class="in" id="docTitle" placeholder="Titre de l\'article (ex. : Maîtriser le montage tubulaire)" value="' + esc(draft.title) + '">' +
      '<select class="in" id="docCat">' +
      docCats().map(function(c) {
        return '<option' + (draft.category === c ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('') +
      '</select>' +
      '<div class="row"><input class="in grow" id="docNewCat" maxlength="30" placeholder="Nouvelle catégorie" aria-label="Nouvelle catégorie"><button type="button" class="btn small" data-act="docCatNew">Créer</button></div>' +
      '<textarea class="in" id="docBody" rows="6" placeholder="Rédigez vos explications, notes techniques, liens ou étapes…">' + esc(draft.content) + '</textarea>' +
      '<div class="row">' +
      '<label class="btn small" for="docMediaIn">+ Ajouter photos ou vidéos</label>' +
      '<input id="docMediaIn" type="file" accept="image/*,video/*" multiple>' +
      '<span class="sub">' + draft.media.length + ' média(s) joint(s)</span>' +
      '</div>' +
      (draft.media.length ? '<div class="row">' + draft.media.map(function(m, idx) {
        return '<span class="chip">' + (m.type === 'video' ? '🎬 Vidéo' : '🖼️ Image') + ' ' + (idx + 1) + '</span>';
      }).join('') + '</div>' : '') +
      '<button class="btn primary" data-act="docSave">' + (S.docEditId ? 'Enregistrer' : 'Publier dans ma documentation') + '</button>' +
      '</div>' :
      '<button class="btn primary" data-act="docToggleEditor">+ Écrire un article / ajouter une vidéo</button>';

    var posts = S.docs.length ? S.docs.map(function(post, idx) {
      if (!docHit(post)) return '';
      var mediaHtml = (post.media || []).map(function(m) {
        var u = getBlobUrl(m.id);
        if (m.type === 'video') {
          return u ? '<video controls playsinline src="' + esc(u) + '"></video>' :
            '<video controls playsinline data-blob-id="' + esc(m.id) + '"></video>';
        }
        return u ? '<img loading="lazy" src="' + esc(u) + '" alt="Illustration">' :
          '<img loading="lazy" data-blob-id="' + esc(m.id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Illustration">';
      }).join('');

      var first = (post.media || [])[0], cover = '', rest = mediaHtml;
      if (first) { var cut = mediaHtml.indexOf(first.type === 'video' ? '</video>' : '>'); cut += first.type === 'video' ? 8 : 1; cover = mediaHtml.slice(0, cut); rest = mediaHtml.slice(cut); }
      var txt = post.content || '', long = txt.length > 180;
      return '<article class="tarot blog-post"><span class="tarot__num">' + tarotRoman(S.docs.length - idx) + '</span>' + tarotArt(S.docs.length - idx) +
        (cover ? '<div class="tarot__cover">' + cover + '</div>' : '') +
        '<h2 class="tarot__title">' + esc(post.title) + '</h2>' +
        '<small class="tarot__meta">' + esc(docCatOf(post)) + ' ✦ ' + (dcx ? dcx.engine.dateLabel(post.created) : new Date(post.created).toLocaleDateString('fr-BE')) + '</small>' +
        (txt ? '<div class="blog-content">' + esc(long ? txt.slice(0, 180) + '…' : txt) + '</div>' : '') +
        (long || rest ? '<details class="tarot__more"><summary>Lire la suite</summary>' + (long ? '<div class="blog-content">' + esc(txt) + '</div>' : '') + rest + '</details>' : '') +
        '<div class="row"><button type="button" class="btn small" data-act="docEdit" data-i="' + idx + '">Modifier</button><button type="button" class="btn small" data-act="docDel" data-i="' + idx + '">Supprimer</button></div></article>';
    }).join('') : '<div class="empty"><h2>Votre blog et base de connaissances</h2><p>Archivez ici vos propres tutoriels vidéo, explications de points, astuces de montage et fiches techniques.</p></div>';

    if (S.docs.length && dq && !nHits) posts = '<div class="empty"><p>Aucun résultat pour « ' + esc(S.docQ.trim()) + ' ».</p></div>';
    var searchBar = (S.docSearch || dq) ?
      '<div class="row u-margin-bottom-12px"><input class="search grow u-margin-0" id="docQ" type="search" placeholder="Rechercher dans ma documentation…" autocomplete="off" value="' + esc(S.docQ) + '"><span class="sub num" id="docCount">' + (dq ? nHits + ' / ' + S.docs.length : '') + '</span></div>' : '';
    var docPill = (S.docs.length && !S.docSearch && !dq) ? '<button type="button" class="btn" data-act="docSearch" style="width:100%;justify-content:flex-start;gap:8px;margin-bottom:12px;color:var(--muted)">' + ico('find') + ' Rechercher dans ma documentation</button>' : '';
    var bTools = '';
    {
      var cats = docCats(), cnt = {}; cats.forEach(function(c) { cnt[c] = 0; });
      S.docs.forEach(function(x) { var c = docCatOf(x); if (cats.indexOf(c) < 0) { cnt[c] = 0; cats.push(c); } cnt[c]++; });
      bTools = '<input type="search" class="dos-input dos-search" id="docQ" placeholder="Rechercher un article, un tutoriel…" autocomplete="off" value="' + esc(S.docQ) + '">' +
        '<div class="dos-row dos-wrap" role="group" aria-label="Catégories">' +
        [['', 'Toutes', S.docs.length]].concat(cats.map(function(c) { return [c, c, cnt[c]]; })).map(function(c) {
          return '<button type="button" class="dos-btn dos-btn--chip" data-act="docCat" data-v="' + esc(c[0]) + '" aria-pressed="' + (S.docCat === c[0]) + '">' + esc(c[1]) + ' ' + c[2] + '</button>';
        }).join('') + '</div>' +
        '<div class="dos-row"><input class="dos-input" id="docNewCatF" maxlength="30" placeholder="Nouvelle catégorie" aria-label="Nouvelle catégorie"><button type="button" class="dos-btn dos-btn--sm" data-act="docCatNewF">Créer</button>' +
        (S.docCat && docCats().indexOf(S.docCat) >= 0 && !cnt[S.docCat] ? '<button type="button" class="dos-btn dos-btn--sm" data-act="docCatDel">Retirer « ' + esc(S.docCat) + ' »</button>' : '') + '</div>';
    }
    return '<div class="stack bujo">' + bujoMonth() + '' + editor + bTools + '<div class="stack" id="docList">' + posts + '</div></div>';
  }

  /* ============ Onglet Idées (Tableau Pinterest + Bloc-note rapide) ============ */
  
  function findHtml(q) {
    var k = gkey(q);
    if (k.length < 2) return '<p class="sub">Tapez au moins 2 lettres pour chercher dans vos patrons, projets et épingles.</p>';
    function grp(t, rows) { return rows.length ? '<div class="card stack"><div class="row"><h3 class="grow">' + t + '</h3><span class="chip mute num">' + rows.length + '</span></div>' + rows.join('') + '</div>' : ''; }
    var st = 'justify-content:flex-start;text-align:left';
    var lh = libHost(), sr = lh ? lh.search.run(q, { patterns: S.patterns, projects: S.projects, ideas: S.ideas, boards: S.boards, docs: S.docs }, { yarnNames: pjYarnNames }) : null;
    var pats = (sr ? sr.patterns : S.patterns.filter(function(p) { return gkey(p.title + ' ' + JSON.stringify(p.f || {})).indexOf(k) >= 0; }).slice(0, 20)).map(function(p) {
      return '<button type="button" class="btn" style="' + st + '" data-act="open" data-id="' + esc(p.id) + '">' + esc(p.title) + (p.f && p.f.designer ? ' <span class="sub">· ' + esc(p.f.designer) + '</span>' : '') + '</button>';
    });
    var pjs = (sr ? sr.projects : S.projects.filter(function(x) { return gkey([x.name, (x.log || []).map(function(e) { return e.text || ''; }).join(' '), pjYarnNames(x), x.needles, x.size].join(' ')).indexOf(k) >= 0; }).slice(0, 20)).map(function(x) {
      return '<button type="button" class="btn" style="' + st + '" data-act="openPj" data-id="' + esc(x.id) + '">' + esc(x.name) + ' <span class="sub">· ' + esc(PJ_ONE[pjStageOf(x)]) + '</span></button>';
    });
    var pins = (sr ? sr.pins : S.ideas.filter(function(i) {
      var bn = pinBoardIds(i).map(function(id) { return S.boards.filter(function(b) { return b.id === id; })[0].name; }).join(' ');
      return gkey([i.title, i.note, i.tag, bn].join(' ')).indexOf(k) >= 0;
    }).slice(0, 20)).map(function(i) {
      var lab = esc(i.title || i.note || i.tag || 'Épingle') + ' <span class="sub">· ' + esc(i.tag || 'Idée') + '</span>';
      return (i.mediaId && i.mediaType !== 'video') ? '<button type="button" class="btn" style="' + st + '" data-act="lightbox" data-id="' + esc(i.mediaId) + '">' + lab + '</button>' : '<button type="button" class="btn" style="' + st + '" data-act="tab" data-v="idea">' + lab + '</button>';
    });
    var docsR = (sr ? sr.docs : S.docs.filter(function(x) { return gkey([x.title, x.content, x.category].join(' ')).indexOf(k) >= 0; }).slice(0, 20)).map(function(x) {
      return '<button type="button" class="btn" style="' + st + '" data-act="docFind" data-q="' + esc(q) + '">' + esc(x.title) + ' <span class="sub">· ' + esc(x.category || 'Note') + '</span></button>';
    });
    return (grp('Patrons', pats) + grp('Projets', pjs) + grp('Journal', docsR) + grp('Épingles', pins)) || '<p class="sub">Aucun résultat.</p>';
  }
  function dzp(h) { {} return dz(h).replace(/<h1(?: class="dos-grow")?>/g, function(m) { return m === '<h1>' ? '<h1 class="dos-h1">' : '<h1 class="dos-h1 dos-grow">'; }); }
  function viewFav() { return dzp(viewFavRaw()); }
  function viewFavRaw() {
    var ps = S.patterns.filter(function(p) { return p.fav; });
    {
      return (ps.length ? '<div class="dos-row"><button type="button" class="dos-btn dos-btn--primary" data-act="favToPjAll">Créer des projets depuis mes favoris</button></div><ul class="dos-favgrid">' + ps.map(function(p) {
        return '<li class="dos-favtile"><button type="button" class="dos-favtile__img" data-act="viewPdf" data-id="' + esc(p.id) + '" aria-label="Ouvrir le PDF : ' + esc(p.title) + '">' + coverImgHtml(p, '') + '</button>' +
          '<button type="button" class="dos-favtile__star" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="true" aria-label="Retirer des favoris">★</button>' +
          '<button type="button" class="dos-favtile__t" data-act="open" data-id="' + esc(p.id) + '">' + esc(p.title) + '</button><button type="button" class="dos-btn dos-btn--sm" data-act="favToPj" data-id="' + esc(p.id) + '">＋ Projet</button></li>';
      }).join('') + '</ul><p class="dos-muted dos-favlist__foot">Touche l’image pour ouvrir le PDF, le titre pour ouvrir la fiche.</p>' :
        '<div class="dos-empty"><p>Aucun favori pour l’instant. Appuyez sur l’étoile d’un patron pour le retrouver ici.</p><button type="button" class="dos-btn" data-act="tab" data-v="lib">Voir mes patrons</button></div>');
    }
    return '<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1 class="grow">Mes favoris</h1><span class="chip mute num">' + ps.length + '</span></div>' +
      (ps.length ? '<div class="pgrid">' + ps.map(cardHtml).join('') + '</div>' :
        '<div class="empty"><p>Aucun favori pour l’instant. Appuie sur l’étoile d’un patron pour le retrouver ici.</p><button class="btn small" data-act="tab" data-v="lib">Voir mes patrons</button></div>');
  }
  function viewFind() { return dzp(viewFindRaw()); }
  function viewFindRaw() {
    return '<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1 class="grow">Recherche</h1></div>' +
      '<div class="stack"><input class="in" id="gq" type="search" placeholder="Patrons, projets, épingles…" autocomplete="off" value="' + esc(S.fq) + '"><div id="gRes" class="stack">' + findHtml(S.fq) + '</div></div>';
  }
  /* dreamOS 3.6 : recherche, filtres d'épingles et de documentation délégués aux modules Library / Documentation quand ils sont engagés ; sinon code d'origine. */
  function libHost() { var h = window.DreamOSLibraryHost; return h && h.enabled ? h : null; }
  function ideaTags() {
    var lh = libHost(); if (lh) return lh.pins.tags(S.ideas);
    var t = ['Inspiration', 'Point / Motif', 'Association Fils', 'Coupe / Col', 'Projet Futur'];
    S.ideas.forEach(function(i) { if (i.tag && t.indexOf(i.tag) < 0) t.push(i.tag); });
    return t;
  }
  function pinBoardIds(item) { var lh = libHost(); if (lh) return lh.pins.boardIds(item, S.boards); return (item.boards || []).filter(function(id) { return S.boards.some(function(b) { return b.id === id; }); }); }
  function pinHtml(item, idx) { return dz(pinHtmlRaw(item, idx)); }
  function pinHtmlRaw(item, idx) {
    var u = item.mediaId ? getBlobUrl(item.mediaId) : '', mediaTag = '';
    if (item.mediaId) {
      if (item.mediaType === 'video') mediaTag = u ? '<video controls playsinline src="' + esc(u) + '"></video>' : '<video controls playsinline data-blob-id="' + esc(item.mediaId) + '"></video>';
      else mediaTag = u ? '<img loading="lazy" src="' + esc(u) + '" alt="' + esc(item.title) + '">' : '<img loading="lazy" data-blob-id="' + esc(item.mediaId) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="' + esc(item.title) + '">';
    }
    if (item.mediaId && item.mediaType !== 'video') mediaTag = '<button type="button" data-act="lightbox" data-id="' + esc(item.mediaId) + '" aria-label="Voir en plein écran" style="display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in">' + mediaTag + '</button>';
    var ids = pinBoardIds(item), open = S.pinOpen === item.id, picked = !!(S.pinSel && S.pinSel[item.id]);
    var names = ids.map(function(id) { return S.boards.filter(function(b) { return b.id === id; })[0].name; });
    var tg2 = item.tag || 'Inspiration', hue = ['--blue', '--pink', '--green', '--yellow', '--lilac'], hi = Math.abs(String(tg2).split('').reduce(function(h, c) { return h + c.charCodeAt(0); }, 0)) % hue.length;
    var more = '<details class="dos-pin__more"><summary class="dos-btn dos-btn--sm">Options</summary><div class="dos-col"><div class="dos-row"><select class="in" data-pintag="' + idx + '" aria-label="Catégorie">' +
      ideaTags().map(function(t) { return '<option' + (tg2 === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select><button class="btn small danger" data-act="ideaDel" data-i="' + idx + '" aria-label="Supprimer l\'idée">✕</button></div>' +
      '<div class="chips">' + (names.length ? names.map(function(n) { return '<span class="chip mute">' + esc(n) + '</span>'; }).join('') : '<span class="sub">Sans tableau</span>') + '</div>' + inspoChipsFor(item.id) +
      (item.draw ? '<button class="btn small" data-act="ideaDrawEdit" data-id="' + esc(item.id) + '">✏️ Modifier le dessin</button>' : '') + '<button class="btn small" data-act="pinBoards" data-id="' + esc(item.id) + '">' + (open ? 'Fermer' : 'Classer dans…') + '</button>' +
      (open ? (S.boards.length ? S.boards.map(function(b) { return '<label class="toggle"><input type="checkbox" data-pinboard="' + idx + '" data-bid="' + esc(b.id) + '"' + (ids.indexOf(b.id) >= 0 ? ' checked' : '') + '> ' + esc(b.name) + '</label>'; }).join('') : '<span class="sub">Créez d\'abord un tableau.</span>') : '') + '</div></details>';
    return '<div class="pin' + (picked ? ' picked' : '') + '"><button type="button" class="pin-pick' + (picked ? ' on' : '') + '" data-act="pinPick" data-id="' + esc(item.id) + '" aria-pressed="' + picked + '" aria-label="Sélectionner l\'idée ' + esc(item.title || '') + '"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 32 32" fill="' + (picked ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 29s-9-8-9-15a9 9 0 0 1 18 0c0 7-9 15-9 15z"/><circle cx="16" cy="14" r="3.5" fill="var(--surface)"/></svg></button>' +
      (mediaTag || '<div class="dos-pin__ph" style="background:var(' + hue[hi] + ')"></div>') + '<div class="pin-body">' +
      (item.title ? '<h3>' + esc(item.title) + '</h3>' : '') + '<span class="chip mute">#' + esc(String(tg2).toLowerCase()) + '</span>' +
      (item.note ? '<p class="sub u-color-var-ink">' + esc(item.note) + '</p>' : '') + '<button type="button" class="btn small dos-pin__classer" data-act="kxPinPop" data-id="' + esc(item.id) + '">' + (names.length ? '▦ ' + esc(names.join(', ')) : '+ Classer dans un tableau') + '</button>' + more + '</div></div>';
  }
  function pinsShown() {
    var lh = libHost(); if (lh) return lh.pins.shown(S.ideas, S.boards, S.ideaBoard, S.ideaTag);
    var bd = S.ideaBoard, tg = S.ideaTag, out = [];
    S.ideas.forEach(function(item) {
      var ids = pinBoardIds(item);
      if (bd === 'none' ? ids.length : (bd !== 'all' && ids.indexOf(bd) < 0)) return;
      if (tg !== 'all' && (item.tag || 'Inspiration') !== tg) return;
      out.push(item);
    });
    return out;
  }
  function pinSelBar() { return dz(pinSelBarRaw()); }
  function pinSelBarRaw() {
    var n = Object.keys(S.pinSel).filter(function(id) { return S.ideas.some(function(x) { return x.id === id; }); }).length;
    if (S.inspoTarget) return inspoPickBarHtml(n);
    var dis = n ? '' : ' disabled', cb = S.bulkBoard || (S.boards.some(function(b) { return b.id === S.ideaBoard; }) ? S.ideaBoard : '');
    var bopts = S.boards.map(function(b) { return '<option value="' + esc(b.id) + '"' + (cb === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>'; }).join('') +
      '<option value="none"' + (cb === 'none' ? ' selected' : '') + '>Sans tableau</option><option value="__new__">+ Nouveau tableau…</option>';
    return '<div class="selbar"><div class="row"><b class="grow">' + n + ' sélectionnée' + (n > 1 ? 's' : '') + '</b>' +
      '<button class="btn small" data-act="pinPickAll">Tout</button><button class="btn small" data-act="pinPickNone">Aucune</button><button class="btn small' + (S.pinMore ? ' primary' : '') + '" data-act="pinMore" aria-expanded="' + !!S.pinMore + '">Actions</button></div>' +
      (S.pinMore ? '<div class="dos-col">' +
      '<div class="row u-flex-wrap-nowrap"><select class="in grow" id="bulkBoard" aria-label="Tableau">' + bopts + '</select>' +
      '<button class="btn small primary" data-act="pinBulk" data-v="move"' + dis + '>Déplacer</button><button class="btn small" data-act="pinBulk" data-v="add"' + dis + '>Ajouter</button></div>' +
      '<div class="row u-flex-wrap-nowrap"><select class="in grow" id="bulkTag" aria-label="Catégorie">' + ideaTags().map(function(t) { return '<option' + (S.bulkTag === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<button class="btn small" data-act="pinBulk" data-v="tag"' + dis + '>Catégorie</button><button class="btn small danger" data-act="pinBulk" data-v="del"' + dis + '>Supprimer</button></div>' + inspoSendRowHtml(dis) + '</div>' : '') + '</div>';
  }
  async function pinBulk(kind) {
    var ids = Object.keys(S.pinSel || {}), items = S.ideas.filter(function(x) { return ids.indexOf(x.id) >= 0; });
    if (!items.length) { toast('Sélectionnez d\'abord des épingles.'); return; }
    var n = items.length, pl = n > 1 ? 's' : '';
    if (kind === 'move' || kind === 'add') {
      var bv = ($('#bulkBoard') || {}).value;
      if (bv === '__new__') {
        var nm = await askName('Nouveau tableau', '', 'Créer', boardNameCheck());
        if (!nm) return;
        var nb = { id: uid(), name: nm }; boardsAppend(nb); bv = nb.id;
      }
      if (!bv) { toast('Choisissez un tableau.'); return; }
      if (kind === 'add' && bv === 'none') { toast('Choisissez un tableau pour y ajouter les épingles.'); return; }
      ideasPatch(items, function(it) {
        if (bv === 'none') return { boards: [] };
        if (kind === 'move') return { boards: [bv] };
        var l = pinBoardIds(it).slice(); if (l.indexOf(bv) < 0) l.push(bv); return { boards: l };
      });
      var bn = bv === 'none' ? '' : (S.boards.find(function(x) { return x.id === bv; }) || {}).name;
      toast(bv === 'none' ? n + ' épingle' + pl + ' retirée' + pl + ' des tableaux.' : n + ' épingle' + pl + (kind === 'move' ? ' déplacée' : ' ajoutée') + pl + ' dans « ' + bn + ' ».');
    } else if (kind === 'toproj') {
      var tpId = ($('#bulkProj') || {}).value, tgp = S.projects.find(function(x) { return x.id === tpId && pjStageOf(x) === 'attente'; });
      if (!tgp) { toast('Choisissez un projet en attente.'); return; }
      var addedN = inspoAddIdeas(tgp, items.map(function(x) { return x.id; }));
      saveProjects();
      toast(addedN ? addedN + ' épingle' + (addedN > 1 ? 's' : '') + ' ajoutée' + (addedN > 1 ? 's' : '') + ' à « ' + (tgp.name || 'Sans nom') + ' » (elle' + (addedN > 1 ? 's restent' : ' reste') + ' aussi dans vos idées).' : 'Déjà dans l’inspiration de « ' + (tgp.name || 'Sans nom') + ' ».');
    } else if (kind === 'tag') {
      var tv = ($('#bulkTag') || {}).value;
      if (!tv) return;
      ideasPatch(items, { tag: tv });
      toast('Catégorie « ' + tv + ' » appliquée à ' + n + ' épingle' + pl + '.');
    } else if (kind === 'del') {
      if (!(await askConfirm('Supprimer ' + n + ' épingle' + pl + ' ?', 'Cette action est définitive.', 'Supprimer'))) return;
      items.forEach(function(it) { if (it.mediaId) ideamDiscard(it.mediaId); });
      ideasRemoveByIds(ids);
      toast(n + ' épingle' + pl + ' supprimée' + pl + '.');
    }
    S.pinSel = null; S.bulkBoard = '';
    render();
  }

  /* ===== Plein écran : glisser pour changer de photo, pincer pour zoomer ===== */
  var LB = { ids: [], i: 0, s: 1, x: 0, y: 0, ptrs: new Map(), g: null, lastTap: 0, tok: 0 };
  function lbApply(anim) {
    var im = $('#lightbox img');
    im.style.transition = anim ? 'transform .18s ease-out' : 'none';
    im.style.transform = 'translate(' + LB.x + 'px,' + LB.y + 'px) scale(' + LB.s + ')';
  }
  function lbClamp() {
    var im = $('#lightbox img'), el = $('#lightbox');
    var mx = Math.max(0, (im.offsetWidth * LB.s - el.clientWidth) / 2), my = Math.max(0, (im.offsetHeight * LB.s - el.clientHeight) / 2);
    LB.x = Math.max(-mx, Math.min(mx, LB.x));
    LB.y = Math.max(-my, Math.min(my, LB.y));
  }
  function lbReset() { LB.s = 1; LB.x = 0; LB.y = 0; }
  function lbShow(i) {
    var id = LB.ids[i];
    if (!id) return;
    LB.i = i; lbReset();
    var tok = ++LB.tok;
    loadBlob(id).then(function(bl) {
      if (tok !== LB.tok || !bl) return;
      var el = $('#lightbox');
      $('#lightbox img').src = getBlobUrl(id);
      lbApply(false);
      el.dataset.single = LB.ids.length < 2 ? '1' : '0';
      el.querySelector('.lb-count').textContent = (i + 1) + ' / ' + LB.ids.length;
      el.hidden = false;
      [i - 1, i + 1].forEach(function(j) { if (LB.ids[j]) loadBlob(LB.ids[j]); });
    });
  }
  function lbOpen(btn) {
    var grp = btn.closest('.masonry, .dos-masonry, .pjph, .pjcar'), ids = [];
    (grp ? grp.querySelectorAll('[data-act="lightbox"]') : [btn]).forEach(function(n) { var d = n.dataset.id; if (d && ids.indexOf(d) < 0) ids.push(d); });
    var i = ids.indexOf(btn.dataset.id);
    if (i < 0) { ids = [btn.dataset.id]; i = 0; }
    LB.ids = ids;
    lbShow(i);
  }
  function lbStep(d) { var j = LB.i + d; if (j >= 0 && j < LB.ids.length) lbShow(j); }
  function lbClose() { $('#lightbox').hidden = true; LB.ptrs.clear(); LB.g = null; LB.tok++; }
  (function() {
    var el = $('#lightbox');
    function pts() { return Array.from(LB.ptrs.values()); }
    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    function zoomAt(cx, cy, s1) {
      var r = el.getBoundingClientRect(), fx = cx - r.left - r.width / 2, fy = cy - r.top - r.height / 2, k = s1 / LB.s;
      LB.x = fx - (fx - LB.x) * k; LB.y = fy - (fy - LB.y) * k; LB.s = s1;
      if (s1 <= 1) lbReset(); else lbClamp();
    }
    el.addEventListener('pointerdown', function(e) {
      if (e.target.closest('button')) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      LB.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      var p = pts();
      if (p.length === 1) LB.g = { sx: p[0].x, sy: p[0].y, bx: LB.x, by: LB.y, moved: false, mode: '' };
      else if (p.length === 2) LB.g = { d0: Math.max(1, dist(p[0], p[1])), s0: LB.s, cx: (p[0].x + p[1].x) / 2, cy: (p[0].y + p[1].y) / 2, x0: LB.x, y0: LB.y, moved: true, mode: 'pinch' };
    });
    el.addEventListener('pointermove', function(e) {
      if (!LB.ptrs.has(e.pointerId) || !LB.g) return;
      LB.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      var p = pts(), g = LB.g;
      if (g.mode === 'pinch' && p.length >= 2) {
        var r = el.getBoundingClientRect(), s1 = Math.max(1, Math.min(5, g.s0 * dist(p[0], p[1]) / g.d0));
        var mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
        var fx = g.cx - r.left - r.width / 2, fy = g.cy - r.top - r.height / 2, k = s1 / g.s0;
        LB.s = s1; LB.x = fx + (mx - g.cx) - (fx - g.x0) * k; LB.y = fy + (my - g.cy) - (fy - g.y0) * k;
        if (s1 <= 1) lbReset(); else lbClamp();
        lbApply(false);
        return;
      }
      if (p.length !== 1) return;
      var dx = p[0].x - g.sx, dy = p[0].y - g.sy;
      if (!g.moved && Math.hypot(dx, dy) > 8) { g.moved = true; g.mode = LB.s > 1 ? 'pan' : (Math.abs(dx) > Math.abs(dy) ? 'swipe' : 'down'); }
      if (g.mode === 'pan') { LB.x = g.bx + dx; LB.y = g.by + dy; lbClamp(); lbApply(false); }
      else if (g.mode === 'swipe') { LB.x = dx; LB.y = 0; lbApply(false); }
      else if (g.mode === 'down') { LB.x = 0; LB.y = Math.max(0, dy); lbApply(false); }
    });
    function up(e) {
      if (!LB.ptrs.has(e.pointerId)) return;
      LB.ptrs.delete(e.pointerId);
      var g = LB.g;
      if (!g) return;
      if (g.mode === 'pinch' && LB.ptrs.size === 1) {
        var rest = pts()[0];
        if (LB.s < 1.05) lbReset();
        LB.g = { sx: rest.x, sy: rest.y, bx: LB.x, by: LB.y, moved: true, mode: LB.s > 1 ? 'pan' : 'none' };
        lbApply(true);
        return;
      }
      if (LB.ptrs.size > 0) return;
      LB.g = null;
      if (g.mode === 'pinch' || g.mode === 'pan') { if (LB.s < 1.05) lbReset(); lbClamp(); lbApply(true); return; }
      if (g.mode === 'swipe') {
        var dx = LB.x;
        if (Math.abs(dx) > 70 && ((dx < 0 && LB.i < LB.ids.length - 1) || (dx > 0 && LB.i > 0))) lbStep(dx < 0 ? 1 : -1);
        else { LB.x = 0; lbApply(true); }
        return;
      }
      if (g.mode === 'down') { if (LB.y > 110) lbClose(); else { LB.y = 0; lbApply(true); } return; }
      if (g.moved) return;
      var now = Date.now();
      if (now - LB.lastTap < 300) {
        LB.lastTap = 0;
        if (LB.s > 1) { lbReset(); } else { zoomAt(e.clientX, e.clientY, 2.5); }
        lbApply(true);
      } else {
        LB.lastTap = now;
        setTimeout(function() { if (LB.lastTap === now && LB.s === 1 && !el.hidden) { LB.lastTap = 0; lbClose(); } }, 300);
      }
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function(e) {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, Math.max(1, Math.min(5, LB.s * Math.exp(-e.deltaY * 0.002))));
      lbApply(false);
    }, { passive: false });
    el.addEventListener('touchmove', function(e) { e.preventDefault(); }, { passive: false });
    el.addEventListener('gesturestart', function(e) { e.preventDefault(); });
    document.addEventListener('keydown', function(e) {
      if (el.hidden) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowLeft') lbStep(-1);
      else if (e.key === 'ArrowRight') lbStep(1);
    });
  })();

  function viewIdeas() { if (KX.pinSortOn) return viewPinSortGame(); return (('<header class="dos-pagehead dos-row dos-between dos-ideas-head"><div><h1 class="dos-h1">Mes idées</h1><p class="dos-muted">Épinglez vos inspirations, rangez-les en tableaux, reliez-les à un projet.</p></div><button type="button" class="dos-btn dos-btn--primary dos-ideas-archive" data-act="kxPinStart">' + blissIco('pin') + ' Ranger mes pins →</button></header>')) + dz(viewIdeasRaw()); }
  function viewIdeasRaw() {
    var d = S.ideaDraft, bd = S.ideaBoard, tg = S.ideaTag;
    if (bd !== 'all' && bd !== 'none' && !S.boards.some(function(b) { return b.id === bd; })) bd = S.ideaBoard = 'all';
    var shown = [];
    S.ideas.forEach(function(item, idx) {
      var ids = pinBoardIds(item);
      if (bd === 'none' ? ids.length : (bd !== 'all' && ids.indexOf(bd) < 0)) return;
      if (tg !== 'all' && (item.tag || 'Inspiration') !== tg) return;
      shown.push(pinHtml(item, idx));
    });
    var board = shown.length ? '<div class="masonry">' + shown.join('') + '</div>' :
      '<div class="empty"><p>' + (S.ideas.length ? 'Aucune épingle dans ce filtre.' : 'Aucune épingle pour le moment. Ajoutez des photos d\'inspiration, vidéos ou croquis ci-dessus.') + '</p></div>';
    var bchips = [['all', 'Tous'], ['none', 'Sans tableau']].concat(S.boards.map(function(b) { return [b.id, b.name]; }));
    var boardBar = '<div class="chips">' + bchips.map(function(c) { return '<button type="button" class="chip' + (bd === c[0] ? ' on' : '') + '" data-act="ideaBoard" data-v="' + esc(c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') +
      '<button type="button" class="chip" data-act="boardNew">+ Tableau</button></div>' +
      '<div class="row"><select class="in grow" data-ideafilter="1" aria-label="Filtrer par catégorie"><option value="all">Toutes les catégories</option>' +
      ideaTags().map(function(t) { return '<option' + (tg === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
      (bd !== 'all' && bd !== 'none' ? '<button class="btn small" data-act="boardRen">Renommer</button><button class="btn small danger" data-act="boardDel">Supprimer le tableau</button>' : '') +
      '<button class="btn small' + (S.pinSel ? ' primary' : '') + '" data-act="pinSelMode">' + (S.pinSel ? 'Terminer' : 'Sélectionner') + '</button></div>';

    {
      var cntB = function(id) { return S.ideas.filter(function(it) { var ids = pinBoardIds(it); return id === 'all' ? true : id === 'none' ? !ids.length : ids.indexOf(id) >= 0; }).length; };
      var sideB = '<nav class="dos-boards" aria-label="Tableaux">' + bchips.map(function(c) { return '<button type="button" class="dos-boards__item' + (bd === c[0] ? ' dos-on' : '') + '" data-act="ideaBoard" data-v="' + esc(c[0]) + '"' + (bd === c[0] ? ' aria-current="true"' : '') + '><span>' + esc(c[1]) + '</span><b>' + cntB(c[0]) + '</b></button>'; }).join('') + '<button type="button" class="dos-boards__new" data-act="boardNew">+ Nouveau tableau</button></nav>';
      var filtB = '<div class="dos-row dos-wrap"><select class="dos-input dos-grow" data-ideafilter="1" aria-label="Filtrer par catégorie"><option value="all">Toutes les catégories</option>' + ideaTags().map(function(t) { return '<option' + (tg === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
        (bd !== 'all' && bd !== 'none' ? '<button type="button" class="dos-btn" data-act="boardRen">Renommer</button><button type="button" class="dos-btn dos-btn--danger" data-act="boardDel">Supprimer le tableau</button>' : '') +
        '<button type="button" class="dos-btn' + (S.pinSel ? ' dos-btn--primary' : '') + '" data-act="pinSelMode">' + (S.pinSel ? 'Terminer' : 'Sélectionner') + '</button></div>';
      var formOpen = (d.title || d.note || d.mediaId) ? ' open' : '';
      var formB = '<details class="sec"' + formOpen + '><summary><h3>Épingler une inspiration</h3></summary><div class="body"><div class="row"><input class="in grow" id="ideaTitle" placeholder="Titre de l\'idée (ex. : Pull torsades col camionneur)" value="' + esc(d.title) + '"><select class="in" id="ideaTag">' + ideaTags().map(function(t) { return '<option' + (d.tag === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>' +
        '<textarea class="in" id="ideaNote" rows="2" placeholder="Notes, détails de construction, fil imaginé…">' + esc(d.note) + '</textarea><div class="row"><label class="btn small" for="ideaMediaIn">' + (d.mediaId ? '✓ Média prêt (changer)' : '+ Photo ou Vidéo') + '</label><input id="ideaMediaIn" type="file" accept="image/*,video/*"><label class="btn small" for="ideaMultiIn">+ Plusieurs photos</label><input id="ideaMultiIn" type="file" accept="image/*,video/*" multiple><button class="btn primary small" data-act="ideaAdd">Épingler' + (bd !== 'all' && bd !== 'none' ? ' dans ce tableau' : '') + '</button></div></div></details>';
      var padB = '<details class="sec"><summary><h3>Bloc-note rapide</h3></summary><div class="body"><textarea class="in" id="scratchpad" rows="4" placeholder="Notez vos idées en vrac, échantillons en cours, associations de fils, mesures…">' + esc(S.scratchpad) + '</textarea></div></details>';
      return '<div class="stack">' + inspoBannerHtml() + '<div class="ideas-cols">' + sideB + '<div class="stack">' + formB + filtB + board + (S.pinSel ? pinSelBar() : '') + padB + (S.pinSel ? '<div style="height:' + (S.pinMore ? 260 : 140) + 'px" aria-hidden="true"></div>' : '') + '</div></div></div>';
    }
    
  }

  /* ============ Onglet Réglages (Apparence, Police, Fond d'écran, Sécurité, Multi-IA, Export) ============ */
  var THEMES = [['bliss', 'Rose Pixel'], ['baroque', 'Baroque'], ['aero', 'Frutiger Aero'], ['pearl', 'Ethereal'], ['ethereal', 'Ethereal nuit'], ['circus', 'Circus'], ['backrooms', 'Backrooms'], ['gothic', 'Gothic']];
  function themePanel() {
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
  function viewSettings() { return (('<div class="dos-pagehead"><h1 class="dos-h1">Réglages</h1></div>')) + ((themePanel() + palsPanel() + sprMusicPanel() + a11yPanel())) + dz(viewSettingsRaw()); }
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
        (id === 'gemini' ? '<label class="sub u-display-block-margin-top-6px"><b>Autres clés Gemini</b> (une par ligne) : l’appli passe à la suivante quand une clé atteint sa limite.</label>' +
          '<textarea class="in u-webkit-text-security-disc-font-family-monospace" rows="3" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-aigemextra="1" placeholder="AIza… (clé du compte 2)&#10;AIza… (clé du compte 3)">' + esc(S.ai.geminiExtra || '') + '</textarea>' +
          '<span class="sub">' + gemKeys().length + ' clé' + (gemKeys().length > 1 ? 's' : '') + ' Gemini enregistrée' + (gemKeys().length > 1 ? 's' : '') + '.</span>' : '') +
        '<details><summary class="hint u-cursor-pointer">Modèle & lien clé API</summary>' +
        '<div class="stack u-margin-top-8px">' +
        '<a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" class="u-font-size-13px">↗ ' + esc(p.urlLabel) + '</a>' +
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
      '<label class="fl"><span class="n">Après combien de mois sans activité de tricot ?</span><input class="in u-max-width-120px" type="number" inputmode="numeric" min="1" step="1" data-island="months" value="' + islandCfg().months + '"></label>' +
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

      dbxCardHtml() +
      cpCardHtml() +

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
      '<div class="u-border-top-1px-solid-var-line-padding-top-10px">' +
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
          '<label class="fl"><span class="n">Durée de pause simulée (mois)</span><input class="in u-max-width-120px" type="number" inputmode="numeric" min="1" step="1" data-dev="months" value="' + (islandCfg().months + 1) + '"></label>' +
          '<div class="row"><button class="btn primary small" data-act="devAge">Faire vieillir ce WIP</button><button class="btn small" data-act="devReset">Annuler la simulation</button></div>';
      })() +
      '</div></details>' : '') +

      '</div>';
  }

  /* ============ Composants existants (Patrons, Fiche, Ajout) ============ */
  function storText() {
    var st = S.stor;
    if (!st) return 'Stockage : vérification…';
    var mb = st.usage ? ' · ' + Math.round(st.usage / 1048576) + ' Mo utilisés' + (st.quota ? ' sur ' + Math.round(st.quota / 1048576) + ' Mo (' + Math.round(100 * st.usage / st.quota) + ' %)' : '') : '';
    var proto = location.protocol === 'file:' ? ' Fichier ouvert directement : le navigateur peut vider ces données, surtout sur iPhone. Hébergez le carnet sur une adresse web puis « Ajouter à l\'écran d\'accueil », ou sauvegardez régulièrement.' : '';
    return 'Stockage du navigateur : ' + (st.persisted ? 'protégé (non effacé automatiquement)' : 'non garanti') + mb + '.' + proto;
  }
  function checkStorage() {
    var out = { persisted: false, usage: 0, quota: 0 };
    var p1 = (navigator.storage && navigator.storage.persist) ? navigator.storage.persist().then(function(ok) { out.persisted = !!ok; }).catch(function() {}) : Promise.resolve();
    return p1.then(function() {
      return (navigator.storage && navigator.storage.estimate) ? navigator.storage.estimate().then(function(e) { out.usage = e.usage || 0; out.quota = e.quota || 0; }).catch(function() {}) : null;
    }).then(function() { S.stor = out; if (S.tab === 'set') render(); });
  }
  function statusChip(s) {
    return '<span class="chip ' + (s === 'validé' ? 'ok' : s === 'à vérifier' ? 'warn' : 'mute') + '">' + esc(s) + '</span>';
  }

  /* Aperçu Bliss : fenêtre des maquettes PC (barre de titre colorée). Sur téléphone la barre est masquée. */
  function blissWindow(h) {
    var t = S.tab, title = '', kind = '';
    if (t === 'det') { var cp = cur(); title = 'Fiche patron' + (cp ? ' · ' + cp.title : ''); }
    else if (t === 'add') title = 'Téléchargements · Ajouter un patron';
    else if (t === 'doc') { title = 'Journal'; kind = 'wip'; }
    else if (t === 'home') { title = 'Accueil · knittingOS'; kind = 'done'; }
    else if (t === 'write') title = 'Écrire un patron';
    else if (t === 'wish') { title = 'Ma wishlist'; kind = 'done'; }
    else if (t === 'fav') { title = 'Mes patrons favoris · ' + S.patterns.filter(function(p) { return p.fav; }).length; kind = 'done'; }
    else if (t === 'pjd') { var pj = S.projects.find(function(x) { return x.id === S.curProj; }); if (!pj) return h; var st = pjStageOf(pj); title = (st === 'wip' ? 'Projet WIP' : st === 'termine' ? 'Projet terminé' : 'Projet en attente') + ' · ' + (pj.name || 'Sans nom'); kind = st === 'wip' ? 'wip' : st === 'termine' ? 'done' : 'wait'; }
    else if (t === 'calc') { var ct = S.toolSub && TOOLS.find(function(x) { return x[0] === S.toolSub; }); title = ct ? 'Outils · ' + ct[1] : 'Ma boîte à outils'; }
    else if (t === 'set') title = 'Réglages';
    else return h;
    return '<section class="dos-window' + (kind ? ' dos-window--' + kind : '') + (t === 'fav' ? ' dos-window--narrow' : '') + '" aria-label="' + esc(title) + '"><div class="dos-window__title" aria-hidden="true">' + esc(title) + '</div><div class="dos-window__body">' + h + '</div></section>';
  }
  function blissIco(n) { var t = S.themeId; var f = t && t !== 'bliss' ? 'icones/themes/sprite-' + t + '.svg' : 'icones/icones-sprite.svg'; return '<svg class="dos-icon" aria-hidden="true" focusable="false"><use href="' + f + '#ic-' + n + '"/></svg>'; }
  
  function blissOn(t) { return (t === 'lib' && (S.tab === 'gau' || S.tab === 'lib' || S.tab === 'det' || S.tab === 'add' || S.tab === 'fav' || S.tab === 'write')) || (t === 'pj' && (S.tab === 'pj' || S.tab === 'pjd' || S.tab === 'xls')) || S.tab === t; }
  function blissTopbar() {
    function ib(act, v, label, ic, on) { return '<button type="button" class="dos-btn dos-btn--icon" data-act="' + act + '" data-v="' + v + '" aria-label="' + label + '"' + (on ? ' aria-current="page"' : '') + '>' + blissIco(ic) + '</button>'; }
    function tb(v, label, ic) { return '<button type="button" class="dos-btn dos-topbar__wide" data-act="tab" data-v="' + v + '" aria-label="' + label + '"' + (blissOn(v) ? ' aria-current="page"' : '') + '>' + blissIco(ic) + '<span class="dos-topbar__lbl">' + label + '</span></button>'; }
    var bar = '<div class="dos-topbar"><button type="button" class="dos-logo dos-topbar__home" data-act="tab" data-v="home" aria-label="Accueil knittingOS">knittingOS</button>' +
      '<input type="search" class="dos-input dos-topbar__search dos-topbar__wide" id="tbq" placeholder="Rechercher…" aria-label="Rechercher un patron, un projet ou une épingle" autocomplete="off" value="' + esc(S.tab === 'find' ? (S.fq || '') : '') + '">' +
      ib('tab', 'find', 'Rechercher', 'top-search', S.tab === 'find').replace('class="dos-btn dos-btn--icon"', 'class="dos-btn dos-btn--icon dos-topbar__narrow"') + ib('tab', 'fav', 'Favoris', 'top-fav', S.tab === 'fav') +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="tab" data-v="shop" aria-label="Centre de laine">' + blissIco('yarn') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="tab" data-v="wish" aria-label="Wishlist"' + (S.tab === 'wish' ? ' aria-current="page"' : '') + '>' + blissIco('top-wish') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--primary dos-btn--icon dos-topbar__narrow" data-act="kxAdd" aria-label="Ajouter un patron">' + blissIco('top-add') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--primary dos-topbar__wide" data-act="kxAdd" aria-label="Ajouter un patron">' + blissIco('top-add') + '<span class="dos-topbar__long">Ajouter un patron</span><span class="dos-topbar__short">+ Patron</span></button>' +
      tb('calc', 'Outils', 'top-tools') + tb('set', 'Paramètres', 'top-settings') +
      '<span class="dos-syncbadge dos-topbar__wide" data-state="local">Données locales</span></div>';
    var tabs = '<nav class="dos-topbar__tabs" aria-label="Rubriques"><div class="dos-tabs">' + [['home', 'Accueil'], ['lib', 'Bibliothèque'], ['pj', 'Projets'], ['idea', 'Idées'], ['doc', 'Journal']].map(function(t) {
      return '<button type="button" data-act="tab" data-v="' + t[0] + '"' + (blissOn(t[0]) ? ' aria-current="page"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div></nav>';
    return bar + tabs;
  }
  function atelierSw() {
    return '<div class="dos-seg dos-seg--one dos-atelier" role="group" aria-label="Bibliothèque ou projets">' + [['lib', 'Bibliothèque'], ['pj', 'Projets']].map(function(x) { return '<button type="button" data-act="tab" data-v="' + x[0] + '" aria-pressed="' + (S.tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function blissBottomNav() {
    if (S.tab === 'pj' || S.tab === 'pjd' || S.tab === 'xls') S.atl = 'pj'; else if (blissOn('lib')) S.atl = 'lib';
    var T = [['home', 'Accueil', 'home', 'Accueil'], [S.atl || 'lib', 'Atelier', 'nav-lib', 'Bibliothèque et projets'], ['idea', 'Idées', 'nav-ideas', 'Idées'], ['doc', 'Journal', 'nav-journal', 'Journal'], ['calc', 'Outils', 'nav-tools', 'Outils'], ['set', 'Réglages', 'nav-settings', 'Réglages']];
    return '<nav class="dos-bottomnav" aria-label="Navigation principale">' + T.map(function(t) {
      return '<button type="button" data-act="tab" data-v="' + t[0] + '" aria-label="' + t[3] + '"' + (blissOn(t[0]) ? ' aria-current="page"' : '') + '>' + blissIco(t[2]) + t[1] + '</button>'; }).join('') + '</nav>';
  }
  /* Jalon 5.5a : lecteur PDF en aperçu Bliss. Même éléments (mêmes id, data-act, data-r) ; seules les classes changent. */
  function blissViewerInit() {
    var v = document.getElementById('viewer'); if (!v || v.getAttribute('data-bliss')) return;
    v.setAttribute('data-bliss', '1');
    var hd = v.querySelector('.vhead');
    if (hd) hd.outerHTML = '<div class="dos-vhead"><button type="button" class="dos-btn dos-btn--icon" data-act="vclose" aria-label="Fermer le lecteur">' + blissIco('close') + '</button><span class="dos-vtitle" id="vtitle"></span><span class="dos-muted" id="vpage"></span>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vdownload" aria-label="Télécharger le PDF" title="Télécharger le PDF">↓</button>' +
      '<button type="button" class="dos-btn" data-act="pdfToolsOpen">Mes outils</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" id="vmark" data-act="vmark" aria-label="Poser un repère de rang" title="Repère du rang">' + blissIco('pin') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" id="vhl" data-act="vhl" aria-label="Surligner une ligne" title="Surligner">' + blissIco('pencil') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" id="vsm" data-act="vsm" aria-label="Ajouter un marqueur de rang (stitch marker)" title="Marqueur de rang">' + blissIco('ring') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vrotl" aria-label="Tourner les pages vers la gauche" title="Tourner à gauche">⟲</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vrotr" aria-label="Tourner les pages vers la droite" title="Tourner à droite">⟳</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vzoomout" aria-label="Réduire">' + blissIco('minus') + '</button>' +
      '<button type="button" class="dos-btn dos-btn--icon" data-act="vzoomin" aria-label="Agrandir">' + blissIco('plus') + '</button></div>';
    var rc = document.getElementById('vrc');
    if (rc) {
      rc.classList.add('dos-vrc');
      rc.innerHTML = '<div class="dos-vrc__menu" id="vrcMenu" hidden><span class="dos-vrc__pj dos-muted" id="vrcPj"></span>' +
        '<button type="button" class="dos-vrc__item" data-r="10">+10 rangs</button><button type="button" class="dos-vrc__item" data-r="-10">−10 rangs</button><button type="button" class="dos-vrc__item" data-r="x" id="vrcXb">+5 rangs</button>' +
        '<button type="button" class="dos-vrc__item" data-r="step">Choisir x…</button><button type="button" class="dos-vrc__item" data-r="goal">Objectif de rangs…</button><button type="button" class="dos-vrc__item" data-r="note">Note au journal…</button>' +
        '<button type="button" class="dos-vrc__item" data-r="goalDrop" id="vrcGoalDrop" hidden>Abandonner l’objectif</button><button type="button" class="dos-vrc__item" data-r="total">Rangs au total…</button>' +
        '<button type="button" class="dos-vrc__item" data-r="reset" id="vrcReset">Remettre à 0</button><button type="button" class="dos-vrc__item" data-r="min">Réduire le compteur</button></div>' +
        '<div class="dos-vrc__st" id="vrcSt" hidden></div>' +
        '<div class="dos-rangcounter"><button type="button" data-r="-1" aria-label="Moins un rang">−</button><button type="button" class="dos-rangcounter__value" id="vrcN" aria-label="Rang actuel. Toucher pour les options, glisser pour déplacer."><small>rang</small><b id="vrcV">0</b></button><button type="button" data-r="1" aria-label="Plus un rang">+1</button></div>' +
        '<div class="dos-vrc__sub" id="vrcSub" hidden></div>';
    }
  }
  function tabbar() {
    return blissBottomNav();
  }

  function coverImgHtml(p, alt) {
    var url = p.thumb ? getBlobUrl(p.thumb) : '';
    if (url) return '<img alt="' + esc(alt) + '" src="' + esc(url) + '" loading="lazy" decoding="async">';
    if (p.thumb) return '<img alt="' + esc(alt) + '" loading="lazy" decoding="async" data-blob-id="' + esc(p.thumb) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">';
    var has = !!((p.source && p.source.pdf) || pdfs.has(p.id));
    return '<span class="ph">' + (has ? 'Miniature…' : 'Sans PDF') + '</span>';
  }

  function cardHtml(p) {
    var c = Math.round(completeness(p) * 100);
    var meta = [p.f.designer, p.f.garment].filter(Boolean).map(esc).join(' · ');
    {
      var np = projectsOf(p.id).length;
      return '<article class="dos-panel dos-pcard"><button type="button" class="dos-pcard__cover" data-act="viewPdf" data-id="' + esc(p.id) + '" aria-label="Voir le PDF">' + coverImgHtml(p, 'Première page') + '</button>' +
        '<div class="dos-pcard__info"><button type="button" class="dos-pcard__title" data-act="viewPdf" data-id="' + esc(p.id) + '" title="Ouvrir le PDF">' + esc(p.title) + '</button>' +
        (meta ? '<span class="dos-muted">' + meta + '</span>' : '') +
        '<span class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--chip" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button>' +
        (np ? '<span class="dos-tag">' + np + ' projet' + (np > 1 ? 's' : '') + '</span>' : '') + '<span class="dos-tag">' + esc(p.status) + '</span></span>' +
        '<span class="dos-row"><span class="dos-meter" role="img" aria-label="Fiche complète à ' + c + ' %"><i style="width:' + c + '%"></i></span><span class="dos-muted">' + c + ' %</span></span>' +
        '<span class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="newProjFor" data-id="' + esc(p.id) + '">+ Nouveau projet</button>' +
        '<button type="button" class="dos-btn" data-act="open" data-id="' + esc(p.id) + '">Ouvrir la fiche</button></span></div></article>';
    }
    return '<div class="pcard">' +
      '<button class="cover" data-act="viewPdf" data-id="' + esc(p.id) + '" aria-label="Voir le PDF">' + coverImgHtml(p, 'Première page') + '</button>' +
      '<div class="pinfo">' +
      '<div class="stack u-gap-4px">' +
      '<button type="button" class="ptitle" data-act="viewPdf" data-id="' + esc(p.id) + '" title="Ouvrir le PDF">' + esc(p.title) + '</button>' +
      (meta ? '<span class="sub">' + meta + '</span>' : '') +
      '<span class="chips">' + (function() {
        var fk = p.f.designer ? gkey(normAuthor(p.f.designer)) : '';
        return '<button type="button" class="chip favb' + (p.fav ? ' on' : '') + '" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button>'; 
      })() + (projectsOf(p.id).length ? '<span class="chip ok">' + projectsOf(p.id).length + ' projet' + (projectsOf(p.id).length > 1 ? 's' : '') + '</span>' : '') + statusChip(p.status) + '</span>' +
      '</div>' +
      '<div class="stack u-gap-6px-margin-top-6px">' +
      '<span class="row"><span class="bar grow"><i style="width:' + c + '%"></i></span><span class="sub num">' + c + ' %</span></span>' +
      '<button class="btn small" data-act="newProjFor" data-id="' + esc(p.id) + '">+ Nouveau projet</button>' +
      '<button class="btn small" data-act="open" data-id="' + esc(p.id) + '">Ouvrir la fiche</button>' +
      '</div>' +
      '</div></div>';
  }

  function isFavA(k) { return S.favAuthors.indexOf(k) >= 0; }
  function favFirst(ps) {
    if (!S.favAuthors.length) return ps;
    var f = [], o = [];
    ps.forEach(function(p) { (p.f.designer && isFavA(gkey(normAuthor(p.f.designer))) ? f : o).push(p); });
    return f.concat(o);
  }
  function groupsOf(ps, mode) {
    var map = {}, order = [];
    function add(key, label, fid, p) {
      if (!map[key]) { map[key] = { key: key, label: label, fid: fid, ps: [] }; order.push(key); }
      if (p) map[key].ps.push(p);
    }
    if (mode === 'folder') S.folders.forEach(function(f) { add(f.id, f.name, f.id, null); });
    if (mode === 'garment') {
      /* Ces deux collections restent visibles même avant d'y ranger un patron. */
      add(gkey('Robe'), 'Robe', null, null);
      add(gkey('Pantalon / short'), 'Pantalon / short', null, null);
    }
    ps.forEach(function(p) {
      if (mode === 'folder') {
        var f = S.folders.find(function(x) { return x.id === p.folder; });
        if (f) add(f.id, f.name, f.id, p);
        else add('_none', 'Sans dossier', null, p);
      } else if (mode === 'author') {
        var a = realAuthor(p);
        add(a ? gkey(a) : '_none', a || 'Auteur inconnu', null, p);
      } else {
        var g = p.f.garment;
        add(g ? gkey(g) : '_none', g || 'Pièce non précisée', null, p);
      }
    });
    var arr = order.map(function(k) { return map[k]; });
    if (S.q.trim() || S.fStatus !== 'all' || S.fDiff !== 'all' || S.fStage !== 'all') arr = arr.filter(function(g) { return g.ps.length; });
    arr.forEach(function(g) { g.fav = mode === 'author' && isFavA(g.key); });
    arr.sort(function(a, b) {
      if (a.key === '_none') return 1;
      if (b.key === '_none') return -1;
      if (a.fav !== b.fav) return a.fav ? -1 : 1;
      return String(a.label).localeCompare(String(b.label), 'fr');
    });
    return arr;
  }

  function groupCollapseId(g) {
    return S.group + ':' + g.key;
  }

  function isGroupCollapsed(g) {
    var id = groupCollapseId(g);
    return S.collapsedGroups[id] !== undefined ? !!S.collapsedGroups[id] : true;
  }

  function groupHead(g) {
    var col = isGroupCollapsed(g);
    var cid = groupCollapseId(g);
    var garmentIcons = {
      'pull': 'cat_pull', 'cardigan': 'cat_cardigan', 'gilet sans manches': 'cat_vest',
      'top / debardeur': 'cat_top', 'robe': 'cat_dress', 'jupe': 'cat_skirt',
      'bonnet': 'cat_beanie', 'echarpe / snood': 'cat_scarf', 'chale': 'cat_shawl',
      'chaussettes': 'cat_socks', 'mitaines / gants': 'cat_mittens', 'couverture': 'cat_blanket',
      'sac': 'cat_bag', 'pantalon / short': 'cat_pants', 'autre': 'cat_other'
    };
    var iconKey = S.group === 'folder' ? (garmentIcons[gkey(g.label)] || 'folder_pixel') : S.group === 'author' ? 'pj' :
      S.group === 'garment' ? (garmentIcons[gkey(g.label)] || 'cat_other') : 'lib';
    {
      var bh = '<div class="dos-group__head"><button type="button" class="dos-group__toggle" data-act="toggleGrp" data-gid="' + esc(cid) + '" aria-expanded="' + (!col) + '"><span aria-hidden="true">' + (col ? '▸' : '▾') + '</span>' +
        (S.group === 'author' ? '' : blissIco('folder')) + '<h2 class="dos-group__name">' + esc(g.label) + '</h2><span class="dos-tag">' + g.ps.length + (S.group === 'author' ? ' patron' + (g.ps.length > 1 ? 's' : '') : '') + '</span></button>' +
        (S.group === 'author' && g.key !== '_none' ? '<button type="button" class="dos-btn dos-btn--chip" data-act="favAuth" data-a="' + esc(g.key) + '" aria-pressed="' + !!g.fav + '" title="Auteur favori">' + (g.fav ? '★ Favori' : '☆ Favori') + '</button>' : '');
      if (S.group === 'folder' && g.fid) {
        if (S.renameId === g.fid) bh += '<div class="dos-row dos-wrap" data-stop="1"><input class="dos-input" id="renameIn" aria-label="Nouveau nom du dossier" value="' + esc(g.label) + '"><button type="button" class="dos-btn dos-btn--primary" data-act="renSave" data-id="' + esc(g.fid) + '">Enregistrer</button><button type="button" class="dos-btn" data-act="renCancel">Annuler</button></div>';
        else bh += '<button type="button" class="dos-btn" data-act="renF" data-id="' + esc(g.fid) + '">Renommer</button><button type="button" class="dos-btn dos-btn--danger" data-act="delF" data-id="' + esc(g.fid) + '">Supprimer</button>';
      }
      return bh + '</div>';
    }
    var groupIcon = S.group === 'author' ? '<span class="folder-count">' + g.ps.length + '</span>' : ico(iconKey);
    var h = '<div class="gh" data-act="toggleGrp" data-gid="' + esc(cid) + '" role="button" tabindex="0" aria-expanded="' + (!col) + '">' +
      '<span class="chev" aria-hidden="true">' + (col ? '▸' : '▾') + '</span>' +
      '<span class="library-folder-icon" aria-hidden="true">' + groupIcon + '</span>' +
      '<h2>' + esc(g.label) + '</h2>' +
      (S.group === 'author' ? '' : '<span class="chip mute num">' + g.ps.length + '</span>') +
      (S.group === 'author' && g.key !== '_none' ? '<button type="button" class="chip favb' + (g.fav ? ' on' : '') + '" data-act="favAuth" data-a="' + esc(g.key) + '" aria-pressed="' + !!g.fav + '" title="Auteur favori">' + (g.fav ? '★ Favori' : '☆ Favori') + '</button>' : '');

    if (S.group === 'folder' && g.fid) {
      if (S.renameId === g.fid) {
        h += '<div class="row" style="width:100%" data-stop="1"><input class="in grow" id="renameIn" value="' + esc(g.label) + '"><button class="btn small primary" data-act="renSave" data-id="' + esc(g.fid) + '">Enregistrer</button><button class="btn small" data-act="renCancel">Annuler</button></div>';
      } else {
        h += '<button class="btn small" data-act="renF" data-id="' + esc(g.fid) + '">Renommer</button><button class="btn small danger" data-act="delF" data-id="' + esc(g.fid) + '">Supprimer</button>';
      }
    }
    return h + '</div>';
  }

  var PIDX = {};
  function patIdx(p, body) {
    var k = p.id + '|' + (p._v || 0) + '|' + (p.title || '') + '|' + (p.folder || '') + '|' + (p.raw || '').length, c = PIDX[p.id];
    if (!c || c.k !== k) {
      var fo = p.folder && S.folders.find(function(f) { return f.id === p.folder; });
      c = PIDX[p.id] = { k: k, h: gkey([p.title, p.source && p.source.file, p.f.garment, p.f.designer, p.f.yarn_name, fo && fo.name].join(' ')), b: null };
    }
    if (body && c.b === null) c.b = gkey((p.raw || '').slice(0, 30000));
    return body ? c.h + ' ' + c.b : c.h;
  }
  function chipOn(p) {
    if (S.fFav && !p.fav) return false;
    if (S.fNoFolder && p.folder) return false;
    if (S.fProj && !S.projects.some(function(x) { return x.patternId === p.id; })) return false;
    if (S.fGar && gkey(p.f.garment) !== S.fGar) return false;
    return true;
  }
  function filteredPatterns() {
    var words = gkey(S.q).split(' ').filter(Boolean), deep = words.join('').length >= 3;
    return S.patterns.filter(function(p) {
      if (S.fStatus !== 'all' && p.status !== S.fStatus) return false;
      if (S.fStage !== 'all' && stageOf(p) !== S.fStage) return false;
      if (S.fDiff !== 'all' && p.f.difficulty !== S.fDiff) return false;
      if (!chipOn(p)) return false;
      if (words.length) { var h = patIdx(p, false); if (!words.every(function(w) { return h.indexOf(w) >= 0; })) { if (!deep) return false; var hb = patIdx(p, true); if (!words.every(function(w) { return hb.indexOf(w) >= 0; })) return false; } }
      return true;
    });
  }
  function libChipsHtml() {
    var gc = {}, top;
    S.patterns.forEach(function(p) { var g = gkey(p.f.garment); if (g) gc[g] = (gc[g] || 0) + 1; });
    top = Object.keys(gc).sort(function(a, b) { return gc[b] - gc[a]; }).slice(0, 8);
    var ch = function(act, v, on, label) { return '<button type="button" class="dos-chipbtn' + (on ? ' is-on' : '') + '" data-act="' + act + '" data-v="' + esc(v) + '" aria-pressed="' + !!on + '">' + label + '</button>'; };
    return '<div class="dos-chiprow dos-libchips" role="group" aria-label="Filtres rapides">' + ch('libChip', 'fav', S.fFav, '★ Favoris') + ch('libChip', 'nof', S.fNoFolder, '📂 Sans dossier') + ch('libChip', 'proj', S.fProj, '🧶 En projet') +
      top.map(function(g) { return ch('libChip', 'g:' + g, S.fGar === g, esc(g.charAt(0).toUpperCase() + g.slice(1)) + ' <small>' + gc[g] + '</small>'); }).join('') + '</div>';
  }

  function listHtml() {
    if (hubActive()) return hubHtml();
    if (S.libColl) return collHtml();
    var ps = filteredPatterns();
    if ((!S.patterns.length)) return '<div class="dos-panel dos-panel--dashed dos-empty"><h2 class="dos-h2">Aucun patron pour l\'instant</h2><p class="dos-muted">Importez vos patrons PDF ou collez un texte pour construire votre bibliothèque et entraîner votre futur générateur.</p><div class="dos-row dos-center"><button type="button" class="dos-btn dos-btn--primary" data-act="kxAdd">+ Importer un patron</button><label class="dos-btn" for="restoreIn2">Restaurer une sauvegarde</label><input id="restoreIn2" class="dos-sr-only" type="file" multiple accept=".zip,.jsonl,application/zip,application/json"></div></div>';
    if ((S.patterns.length) && !ps.length) return '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">Aucun patron ne correspond à vos filtres.</p><button type="button" class="dos-btn" data-act="resetFilters">Réinitialiser</button></div>';
    if (S.fOpen === 'inbox') return inboxPageHtml(ps);
    if ((S.group === 'all')) return '<div class="dos-pgrid">' + favFirst(ps).map(cardHtml).join('') + '</div>';
    if (!S.patterns.length) {
      return '<div class="empty"><h2>Aucun patron pour l\'instant</h2><p>Importez vos patrons PDF ou collez un texte pour construire votre bibliothèque et entraîner votre futur générateur.</p><div class="row u-justify-content-center"><button class="btn primary" data-act="kxAdd">+ Importer un patron</button><label class="btn" for="restoreIn2">Restaurer une sauvegarde</label><input id="restoreIn2" type="file" multiple accept=".zip,.jsonl,application/zip,application/json"></div></div>';
    }
    if (!ps.length) {
      return '<div class="empty"><p>Aucun patron ne correspond à vos filtres.</p><button class="btn small" data-act="resetFilters">Réinitialiser</button></div>';
    }
    if (S.group === 'all') return '<div class="pgrid">' + favFirst(ps).map(cardHtml).join('') + '</div>';
    var gs = groupsOf(ps, S.group), nFav = gs.filter(function(g) { return g.fav; }).length, seen = 0, other = false;
    if (S.group === 'folder' || S.group === 'garment' || S.group === 'author') {
      var fg = null;
      gs.forEach(function(g) { if (S.fOpen && groupCollapseId(g) === S.fOpen) fg = g; });
      var nIn = ps.filter(function(p) { return !p.folder; }).length;
      if (!fg) return '<div class="dos-foldergrid">' + (nIn ? inboxTileHtml(nIn) : '') + gs.filter(function(g) { return !(S.group === 'folder' && g.key === '_none'); }).map(function(g) {
        return folderTileHtml(groupCollapseId(g), g.label, g.ps.length);
      }).join('') + '</div>';
      var fh = '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="folderBack">← Retour</button><h2 class="dos-h2 dos-grow">' + esc(fg.label) + '</h2><span class="dos-tag">' + fg.ps.length + ' patron' + (fg.ps.length > 1 ? 's' : '') + '</span></div>';
      if (fg.fid) {
        if (S.renameId === fg.fid) fh += '<div class="dos-row dos-wrap"><input class="dos-input" id="renameIn" aria-label="Nouveau nom du dossier" value="' + esc(fg.label) + '"><button type="button" class="dos-btn dos-btn--primary" data-act="renSave" data-id="' + esc(fg.fid) + '">Enregistrer</button><button type="button" class="dos-btn" data-act="renCancel">Annuler</button></div>';
        else fh += '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="renF" data-id="' + esc(fg.fid) + '">Renommer</button><button type="button" class="dos-btn dos-btn--danger" data-act="delF" data-id="' + esc(fg.fid) + '">Supprimer</button></div>';
      }
      return '<div class="dos-folderpage">' + fh + (fg.ps.length ? '<div class="dos-pgrid">' + favFirst(fg.ps).map(cardHtml).join('') + '</div>' : '<p class="dos-muted">Aucun patron dans ce dossier.</p>') + '</div>';
    }
    return '<div class="dos-groups">' + gs.map(function(g) {
      var col = isGroupCollapsed(g), lab = '';
      if (nFav && g.fav && !seen) lab = '<h2 class="dos-h2">★ Auteurs favoris</h2>';
      else if (nFav && !g.fav && !other) { lab = '<h2 class="dos-h2">Autres auteurs</h2>'; other = true; }
      if (g.fav) seen++;
      return lab + '<section class="dos-panel dos-group">' + groupHead(g) + (col ? '' : (g.ps.length ? '<div class="dos-pgrid">' + favFirst(g.ps).map(cardHtml).join('') + '</div>' : '<p class="dos-muted">Aucun patron.</p>')) + '</section>';
    }).join('') + '</div>';
    
  }

  function folderToolsBliss() {
    return '<div class="dos-panel"><div class="dos-panel__body"><div class="dos-row"><input class="dos-input" id="newFolder" aria-label="Nom du dossier" placeholder="Nom du dossier (ex. Whimsical, Classic…)"><button type="button" class="dos-btn dos-btn--primary" data-act="addF">Créer</button></div></div></div>';
  }


  function storageBanner() {
    var st = S.stor; if (!st || !st.quota || !S.patterns.length || S.stHide) return '';
    var pct = Math.round(100 * st.usage / st.quota);
    if (pct < 80 && st.persisted !== false) return '';
    if (pct < 80 && S.patterns.length < 20) return '';
    return '<div class="note warn" role="status"><div class="grow"><b>' + (pct >= 80 ? 'Stockage presque plein (' + pct + ' %).' : 'Stockage non protégé par l’iPhone.') + '</b> ' + (pct >= 80 ? 'Fais une sauvegarde ZIP maintenant, puis allège les photos ou les PDF inutiles.' : 'Il peut être vidé si l’appareil manque de place : garde une sauvegarde ZIP à jour.') +
      '<div class="row"><button class="btn small primary" data-act="fullBackup">Sauvegarder maintenant</button><button class="btn small" data-act="stHide">Plus tard</button></div></div></div>';
  }
  function backupBanner() {
    if (!S.patterns.length || S.bkHide) return '';
    var last = load('carnet.lastBackup', 0), old = !last || daysSince(last) >= 7;
    var local = location.protocol === 'file:';
    if (!old && !local) return '';
    var msg = local ?
      'Le carnet est ouvert depuis un fichier : le navigateur peut effacer ces données. ' :
      '';
    msg += last ? 'Dernière sauvegarde : il y a ' + daysSince(last) + ' j.' : 'Aucune sauvegarde faite pour le moment.';
    return '<div class="note warn u-margin-bottom-10px"><div class="grow">' + esc(msg) +
      '<div class="row u-margin-top-8px"><button class="btn small primary" data-act="fullBackup">Sauvegarder maintenant</button><button class="btn small" data-act="bkHide">Plus tard</button></div></div></div>';
  }
  function folderTileHtml(gid, label, n) {
    return '<button type="button" class="dos-panel dos-foldertile" data-act="folderOpen" data-gid="' + esc(gid) + '"><svg class="dos-foldertile__bg" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M6 12Q6 5 13 5H106Q112 5 116 10L126 24Q128 27 133 27H287Q294 27 294 34V147Q294 154 287 154H13Q6 154 6 147Z"/></svg><span class="dos-foldertile__txt"><b>' + esc(label) + '</b><small class="dos-muted">' + n + ' patron' + (n > 1 ? 's' : '') + '</small></span></button>';
  }
  /* « À classer » = les patrons sans dossier. Toujours la première tuile ; absente quand tout est rangé. */
  function unfiledPatterns() { return S.patterns.filter(function(p) { return !p.folder; }); }
  function inboxTileHtml(n) {
    return '<button type="button" class="dos-panel dos-foldertile dos-foldertile--inbox" data-act="folderOpen" data-gid="inbox"><svg class="dos-foldertile__bg" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M6 12Q6 5 13 5H106Q112 5 116 10L126 24Q128 27 133 27H287Q294 27 294 34V147Q294 154 287 154H13Q6 154 6 147Z"/></svg><span class="dos-dot" aria-hidden="true"></span><span class="dos-foldertile__txt"><b>À classer</b><small class="dos-muted">' + n + ' patron' + (n > 1 ? 's' : '') + '</small></span></button>';
  }
  function foldersSectionHtml() {
    if (S.group !== 'all' || S.fOpen === 'inbox') return '';
    var nIn = unfiledPatterns().length;
    if (!S.folders.length && !nIn) return '';
    return '<section class="dos-col" aria-labelledby="mesDoss"><h2 class="dos-h2" id="mesDoss">Mes dossiers</h2><div class="dos-foldergrid">' + (nIn ? inboxTileHtml(nIn) : '') + S.folders.map(function(f) {
      var n = S.patterns.filter(function(x) { return x.folder === f.id; }).length;
      return folderTileHtml('folder:' + f.id, f.name, n);
    }).join('') + '</div></section>';
  }
  function inboxPageHtml(ps) {
    var un = ps.filter(function(p) { return !p.folder; });
    return '<div class="dos-folderpage"><div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="folderBack">← Retour</button><h2 class="dos-h2 dos-grow"><span class="dos-dot" aria-hidden="true"></span>À classer</h2><span class="dos-tag">' + un.length + ' patron' + (un.length > 1 ? 's' : '') + '</span></div>' +
      (un.length ? '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortOpen">Ranger en swipant</button><button type="button" class="dos-btn" data-act="kxAiRgOpen">🤖 Laisser Gemini ranger</button></div><div class="dos-pgrid">' + favFirst(un).map(cardHtml).join('') + '</div>' : '<p class="dos-muted">Tout est rangé, bravo !</p>') + '</div>';
  }
  function resumeCardHtml() {
    var w = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; });
    if (!w.length) return '';
    w.sort(function(x, y) { return (lastActivity(y) || 0) - (lastActivity(x) || 0); });
    var pr = w[0];
    return '<div class="dos-panel dos-resume">' + blissIco('wip') + '<div class="dos-resume__txt"><small class="dos-muted">REPRENDRE</small><b>' + esc(pr.name || 'Projet') + '</b>' + (pr.rows ? '<span class="dos-muted">rang ' + esc(pr.rows) + '</span>' : '') + '</div>' +
      '<button type="button" class="dos-btn dos-btn--primary" data-act="openPj" data-id="' + esc(pr.id) + '">Ouvrir</button></div>';
  }
  /* ---- Accueil de la bibliothèque : récents + 4 gros boutons ; collections (plusieurs par patron, contrairement aux dossiers) ---- */
  var RECENT = (function() { try { var r = JSON.parse(localStorage.getItem('knitos.recentOpen') || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } })();
  function recentPush(id) { RECENT = [id].concat(RECENT.filter(function(x) { return x !== id; })).slice(0, 16); try { localStorage.setItem('knitos.recentOpen', JSON.stringify(RECENT)); } catch (e) {} }
  var COLL = (function() { try { var c = JSON.parse(localStorage.getItem('knitos.collections') || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; } })();
  function collSave() { try { localStorage.setItem('knitos.collections', JSON.stringify(COLL)); } catch (e) {} }
  function collPats(c) { return c.ids.map(function(id) { return S.patterns.find(function(p) { return p.id === id; }); }).filter(Boolean); }
  function hubActive() { return S.libHub && !S.libColl && !S.q.trim() && !S.fFav && !S.fNoFolder && !S.fProj && !S.fGar && S.fStatus === 'all'; }
  function patTile(p, extra) {
    return '<li class="dos-favtile"><button type="button" class="dos-favtile__img" data-act="viewPdf" data-id="' + esc(p.id) + '" aria-label="Ouvrir le PDF : ' + esc(p.title) + '">' + coverImgHtml(p, '') + '</button>' + (extra || '') +
      '<button type="button" class="dos-favtile__t" data-act="open" data-id="' + esc(p.id) + '">' + esc(p.title) + '</button><button type="button" class="dos-btn dos-btn--sm" data-act="favToPj" data-id="' + esc(p.id) + '">＋ Projet</button></li>';
  }
  function hubHtml() {
    var ids = RECENT.filter(function(id) { return S.patterns.some(function(p) { return p.id === id; }); }), rl, ttl = 'Derniers ouverts';
    rl = ids.map(function(id) { return S.patterns.find(function(p) { return p.id === id; }); });
    if (rl.length < 4) { ttl = rl.length ? 'Derniers ouverts' : 'Derniers ajoutés'; S.patterns.slice().sort(function(a, b) { return (b.created || 0) - (a.created || 0); }).forEach(function(p) { if (rl.length < 10 && rl.indexOf(p) < 0) rl.push(p); }); }
    var nAu = {}, nGa = {}; S.patterns.forEach(function(p) { if (p.f.designer) nAu[gkey(p.f.designer)] = 1; if (p.f.garment) nGa[gkey(p.f.garment)] = 1; });
    var nFav = S.patterns.filter(function(p) { return p.fav; }).length, nIn = unfiledPatterns().length;
    var big = function(act, ico, t, n) { return '<button type="button" class="lib-big" data-act="' + act + '"><span class="lib-big__ico" aria-hidden="true">' + ico + '</span><b>' + t + '</b><small>' + n + '</small></button>'; };
    return (rl.length ? '<section class="lib-recent"><h2 class="dos-h2">' + ttl + '</h2><ul class="lib-recent__row">' + rl.map(function(p) { return patTile(p); }).join('') + '</ul></section>' : '') +
      '<div class="lib-biggrid">' + big('libGo', '✍️', 'Auteurs', Object.keys(nAu).length) .replace('data-act="libGo"', 'data-act="libGo" data-v="author"') +
      big('libGo', '👗', 'Pièces', Object.keys(nGa).length).replace('data-act="libGo"', 'data-act="libGo" data-v="garment"') +
      big('libGo', '🗂️', 'Collections', COLL.length).replace('data-act="libGo"', 'data-act="libGo" data-v="coll"') +
      big('libGo', '★', 'Favoris', nFav).replace('data-act="libGo"', 'data-act="libGo" data-v="fav"') + '</div>' +
      '<div class="dos-chiprow lib-minirow"><button type="button" class="dos-chipbtn" data-act="libGo" data-v="folder">📂 Dossiers</button><button type="button" class="dos-chipbtn" data-act="libGo" data-v="all">📋 Tous (' + S.patterns.length + ')</button>' + (nIn ? '<button type="button" class="dos-chipbtn" data-act="libGo" data-v="inbox">📥 À classer (' + nIn + ')</button>' : '') + '</div>';
  }
  function collHtml() {
    var c = S.collOpen && COLL.find(function(x) { return x.id === S.collOpen; });
    if (S.collOpen && !c) S.collOpen = '';
    if (c && S.collPick) {
      var ps = filteredPatterns();
      return '<div class="dos-row dos-wrap"><h2 class="dos-h2 dos-grow">Ajouter à « ' + esc(c.name) + ' »</h2><button type="button" class="dos-btn dos-btn--primary" data-act="collPickEnd">Terminé</button></div><p class="dos-muted">Touche les patrons à ajouter ou retirer. Utilise la recherche ci-dessus pour les trouver.</p>' +
        '<ul class="dos-favgrid">' + ps.slice(0, 150).map(function(p) { var on = c.ids.indexOf(p.id) >= 0; return '<li class="dos-favtile"><button type="button" class="dos-favtile__img lib-pick' + (on ? ' is-on' : '') + '" data-act="collTog" data-id="' + esc(p.id) + '" aria-pressed="' + on + '">' + coverImgHtml(p, '') + '<span class="lib-pick__ck">✓</span></button><span class="dos-favtile__t">' + esc(p.title) + '</span></li>'; }).join('') + '</ul>' + (ps.length > 150 ? '<p class="dos-muted">150 premiers résultats : affine la recherche.</p>' : '');
    }
    if (c) {
      var cp = collPats(c);
      return '<div class="dos-row dos-wrap"><h2 class="dos-h2 dos-grow">' + esc(c.name) + ' <small class="dos-muted">' + cp.length + '</small></h2></div><div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="collPick">＋ Ajouter des patrons</button><button type="button" class="dos-btn" data-act="collRen">Renommer</button><button type="button" class="dos-btn dos-btn--danger" data-act="collDel">Supprimer</button></div>' +
        (cp.length ? '<ul class="dos-favgrid" style="margin-top:12px">' + cp.map(function(p) { return patTile(p, '<button type="button" class="dos-favtile__star" data-act="collRm" data-id="' + esc(p.id) + '" aria-label="Retirer de la collection">✕</button>'); }).join('') + '</ul>' : '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">Collection vide. Ajoute des patrons avec le bouton ci-dessus.</p></div>');
    }
    return '<div class="dos-row dos-wrap"><h2 class="dos-h2 dos-grow">Mes collections</h2><button type="button" class="dos-btn dos-btn--primary" data-act="collNew">＋ Nouvelle</button></div><p class="dos-muted">Une collection regroupe ce que tu veux (« Pulls d’hiver », « Cadeaux »…). Un patron peut être dans plusieurs.</p>' +
      (COLL.length ? '<div class="lib-biggrid lib-biggrid--sm">' + COLL.map(function(x) { var cp = collPats(x); return '<button type="button" class="lib-big" data-act="collOpen" data-id="' + esc(x.id) + '"><span class="lib-big__ico" aria-hidden="true">🗂️</span><b>' + esc(x.name) + '</b><small>' + cp.length + ' patron' + (cp.length > 1 ? 's' : '') + '</small></button>'; }).join('') + '</div>' : '');
  }
  function libBackHtml() {
    var t = S.collPick ? '← ' + esc((COLL.find(function(x) { return x.id === S.collOpen; }) || {}).name || '') : S.collOpen ? '← Collections' : '← Accueil';
    return '<div class="dos-row" style="margin:6px 0"><button type="button" class="dos-btn" data-act="libHome">' + t + '</button></div>';
  }
  function libCountUpd() {
    var el = document.getElementById('libCount'); if (!el) return;
    var n = S.patterns.length, f = (S.q.trim() || S.fFav || S.fNoFolder || S.fProj || S.fGar || S.fStatus !== 'all') ? filteredPatterns().length : n;
    el.textContent = f === n ? n + ' patron' + (n > 1 ? 's' : '') : f + ' / ' + n + ' patrons';
  }
  function viewLib() {
    if (KX.arOn) return viewArGame();
    if (KX.matchOn) return viewMatchGame();
    if (KX.sortOn) return viewSortGame();
    var modes = [['garment', 'Pièces'], ['author', 'Auteurs'], ['all', 'Tous'], ['folder', 'Dossiers']];
    var statuses = [['all', 'Tous statuts'], ['brouillon', 'Brouillon'], ['à vérifier', 'À vérifier'], ['validé', 'Validé']];
    var bs = function(v) { return v ? ' aria-pressed="true"' : ' aria-pressed="false"'; };
    var nAct = (S.fStatus !== 'all' ? 1 : 0), nPat = S.patterns.length;
    var fake = fakeFolders().length + fakeAuthorPatterns().length;
    return '<header class="dos-pagehead dos-row dos-between"><div><h1 class="dos-h1">Ma bibliothèque</h1><p class="dos-muted" id="libCount">' + nPat + ' patron' + (nPat > 1 ? 's' : '') + '</p></div></header>' + kxGamesHtml() + arLibCardHtml() + mtLibCardHtml() +
      (nPat || S.folders.length ?
        '<div class="dos-searchrow"' + (S.libColl && !S.collPick ? ' hidden' : '') + '><input class="dos-input dos-search" id="q" type="search" aria-label="Rechercher un patron, auteur, fil" placeholder="Rechercher un patron, auteur, fil…" value="' + esc(S.q) + '">' +
        '<button type="button" class="dos-btn dos-btn--filter" data-act="kxFilt" aria-expanded="' + !!S.filtOpen + '" aria-controls="libFilters">' + blissIco('filter') + 'Filtrer' + (nAct ? '<span class="dos-badge" aria-label="' + nAct + ' filtre actif">' + nAct + '</span>' : '') + '</button></div>' +
        (S.filtOpen ? '<div class="dos-filters" id="libFilters"><div class="dos-seg dos-seg--wrap" role="group" aria-label="Statut du patron">' + statuses.map(function(st) { return '<button type="button" data-act="fStatus" data-v="' + esc(st[0]) + '"' + bs(S.fStatus === st[0]) + '>' + esc(st[1]) + '</button>'; }).join('') + '</div>' +
          '<div class="dos-seg" role="group" aria-label="Regrouper par">' + modes.map(function(m) { return '<button type="button" data-act="grp" data-v="' + m[0] + '"' + bs(S.group === m[0]) + '>' + m[1] + '</button>'; }).join('') + '</div></div>' : '') : '') +
      (nPat && !hubActive() && !S.libColl ? libChipsHtml() : '') +
      (!hubActive() && S.tab === 'lib' ? libBackHtml() : '') +
      (fake ? '<div class="dos-panel dos-notice" role="status"><span>« Copyright » n’est pas une auteure : ' + (fakeFolders().length ? 'un faux dossier existe' : 'des patrons l’ont comme auteur') + '.</span><button type="button" class="dos-btn dos-btn--sm" data-act="kxFixFake">Corriger</button></div>' : '') +
      storageBanner() + backupBanner() +
      (hubActive() || S.libColl ? '' : foldersSectionHtml()) +
      (!hubActive() && !S.libColl && S.group === 'folder' ? folderToolsBliss() : '') +
      '<div id="list">' + listHtml() + '</div>';
  }

  function importProgressHtml() {
    if(!S.importRows) return '';
    var done=S.importRows.filter(function(x){return x.status!=='En attente' && x.status!=='Lecture en cours';}).length;
    return '<section class="card stack"><h2>Import : '+done+' / '+S.importRows.length+'</h2><progress max="'+S.importRows.length+'" value="'+done+'" style="width:100%;height:22px"></progress><ul class="import-files">'+S.importRows.map(function(x){return '<li><span>'+esc(x.name)+'</span><span>'+esc(x.status)+'</span></li>';}).join('')+'</ul>'+(S.importRunning?'<button class="btn" data-act="importStop">Arrêter après ce fichier</button>':'<p>Import terminé. Pensez à créer un ZIP.</p>')+'</section>';
  }
  function safetyControlsHtml() {
    return '<section class="card stack"><h2>Sauvegarde et récupération</h2><button class="btn" data-act="recoverLocal">Récupérer les données perdues sur cet appareil</button><button class="btn primary" data-act="fullBackup">Sauvegarde ZIP complète</button><p class="sub">Un instantané automatique est pris au moins toutes les 6 h (10 conservés) mais reste sur cet appareil. Conservez aussi un ZIP ailleurs. La récupération peut rétablir des éléments supprimés volontairement.</p></section>';
  }
  function viewAdd() { return dzp(viewAddRaw()); }
  function viewAddRaw() {
    var ready = hasAnyAiKey();
    return '<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1>Ajouter un patron</h1></div><div class="stack">' +
      (!ready ? '<div class="note warn"><div><b>Analyse IA non configurée :</b> vous pouvez importer vos PDF dès maintenant, ou <a href="#" data-act="tab" data-v="set">ajouter une clé API dans Réglages</a> pour le remplissage automatique.</div></div>' : '') +
      (('')) + importProgressHtml() + '<div class="card stack"><h2>Importer des PDF</h2>' +
      '<div class="dropzone" id="pdfDrop">' +
      ico('upload') +
      '<p><b>Glissez-déposez vos fichiers PDF ici</b></p>' +
      '<label class="btn primary" for="pdfIn">Choisir des PDF</label>' +
      '<input id="pdfIn" type="file" accept="application/pdf,.pdf" multiple>' +
      '</div>' +
      '<label class="toggle"><input type="checkbox" data-opt="auto"' + (S.opts.auto ? ' checked' : '') + '> Remplir la fiche automatiquement avec l\'IA après l\'import</label>' +
      '<label class="toggle"><input type="checkbox" data-opt="autoProj"' + (S.opts.autoProj ? ' checked' : '') + '> Créer aussi un projet « En attente » pour chaque patron importé</label>' +
      '</div>' +
      '<div class="card stack"><h2>Coller du texte</h2>' +
      '<input class="in" id="pasteTitle" placeholder="Titre du patron">' +
      '<textarea class="in" id="pasteText" rows="5" placeholder="Collez le texte du patron ici"></textarea>' +
      '<button class="btn" data-act="paste">Ajouter ce texte</button>' +
      '</div>' +
      (S.log.length ? '<div class="stack">' + S.log.slice(0, 6).map(function(l) { return '<div class="note ' + (l.ok ? 'ok' : 'bad') + '">' + esc(l.m) + '</div>'; }).join('') + '</div>' : '') +
      ((safetyControlsHtml())) +
      '</div>';
  }

  function fieldHtml(p, f) {
    var v = p.f[f.k], id = 'f_' + f.k, badge = p.ai[f.k] ? '<span class="ai">IA</span>' : '', core = f.core ? '<span class="core"></span>' : '';
    var lab = '<span class="n">' + core + esc(f.l) + (f.u ? ' (' + esc(f.u) + ')' : '') + badge + '</span>';
    var hint = f.h ? '<span class="hint">' + esc(f.h) + '</span>' : '';
    var ev = (p.ai[f.k] && p.ev && p.ev[f.k]) ? '<span class="hint">Dans le patron : « ' + esc(p.ev[f.k]) + ' »</span>' : '';
    if (f.t === 'multi') {
      return '<div class="stack u-gap-6px"><span class="n u-font-size-14px-font-weight-500-display-flex-gap-6px-align-items-center">' + core + esc(f.l) + badge + '</span><div class="chips" data-chips="' + f.k + '">' + f.o.map(function(o) { return '<button type="button" class="chip' + ((v || []).indexOf(o) >= 0 ? ' on' : '') + '" data-act="chip" data-k="' + f.k + '" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' + ev + '</div>';
    }
    if (f.k === 'designer') return authorFieldHtml(p, f, lab, badge, hint, ev);
    var inp;
    if (f.t === 'select') inp = '<select class="in" id="' + id + '" data-k="' + f.k + '"><option value="">—</option>' + f.o.map(function(o) { return '<option' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    else if (f.t === 'long') inp = '<textarea class="in" id="' + id + '" data-k="' + f.k + '" rows="3">' + esc(v || '') + '</textarea>';
    else if (f.t === 'number') inp = '<input class="in" id="' + id + '" data-k="' + f.k + '" type="number" inputmode="decimal" step="any" value="' + esc(v === undefined ? '' : v) + '">';
    else inp = '<input class="in" id="' + id + '" data-k="' + f.k + '" type="text" value="' + esc(v || '') + '">';
    return '<label class="fl" for="' + id + '">' + lab + inp + hint + ev + '</label>';
  }

  function gridHtml(p, kind, rows, title) {
    var sizes = (p.f.sizes && p.f.sizes.length) ? p.f.sizes : SIZES;
    var curSz = (S.activeSize && sizes.indexOf(S.activeSize) >= 0) ? S.activeSize : sizes[0];
    var unit = kind === 'measures' ? ' cm' : '';

    var tabs = '<div class="size-tabs" role="tablist">' + sizes.map(function(s) {
      return '<button type="button" class="size-tab' + (s === curSz ? ' on' : '') + '" data-act="setActiveSize" data-v="' + esc(s) + '">' + esc(s) + '</button>';
    }).join('') + '</div>';

    var visibleRows = S.editMode ? rows : rows.filter(function(r) {
      var v = (p.g[kind][r[0]] || {})[curSz];
      return v !== undefined && v !== '';
    });

    var listBody = visibleRows.length ? '<div class="single-size-list">' + visibleRows.map(function(r) {
      var v = (p.g[kind][r[0]] || {})[curSz];
      if (S.editMode) {
        return '<div class="single-size-row"><span>' + esc(r[1]) + '</span><input type="number" inputmode="decimal" step="any" data-g="' + kind + '" data-r="' + r[0] + '" data-s="' + esc(curSz) + '" value="' + esc(v === undefined ? '' : v) + '"></div>';
      }
      return '<div class="single-size-row"><span>' + esc(r[1]) + '</span><b>' + esc(v) + unit + '</b></div>';
    }).join('') + '</div>' : '<p class="sub">Aucune donnée renseignée pour la taille ' + esc(curSz) + '.</p>';

    return '<div class="stack u-gap-8px"><span class="n u-font-size-14px-font-weight-600">' + esc(title) + '</span>' + tabs + listBody + '</div>';
  }

  /* ============ Rangement des patrons en swipant (patch 96) : le jeu « Papers, Please » vit maintenant dans la Bibliothèque ============ */
  var SORT_DAY = 10;
  function kxSortCur() { var s = KX.sort; return s && s.queue ? S.patterns.find(function(p) { return p.id === s.queue[s.i]; }) : null; }
  function kxSortReset(s) { s.ov = {}; s.sa = false; s.sg = false; s.pk = ''; }
  /* Valeurs affichées sur le dossier : celles du patron, ou celles que la joueuse a choisies pour ce dossier (s.ov). */
  function kxSortVals(p) { var s = KX.sort || {}, o = s.ov || {}; return { a: o.a !== undefined ? o.a : realAuthor(p), g: o.g !== undefined ? o.g : String(p.f.garment || '') }; }
  function kxSortVal(p, mode) { return mode === 'author' ? realAuthor(p) : String(p.f.garment || ''); }
  /* Les patrons d'un même auteur (ou d'une même pièce) se suivent ; ceux sans information passent en dernier. */
  function kxSortQueue(mode) {
    var items = unfiledPatterns().map(function(p) { var v = kxSortVal(p, mode); return { id: p.id, k: v ? gkey(v) : '￿' }; });
    items.sort(function(a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    return items.map(function(x) { return x.id; });
  }
  function kxSortStart() {
    var s = KX.sort || {};
    s.day = (s.day || 0) + 1; s.total = s.total || 0; s.mode = s.mode || 'author';
    s.queue = kxSortQueue(s.mode).slice(0, SORT_DAY); s.i = 0; s.ok = 0; s.aside = 0; s.last = null; s.undo = []; kxSortReset(s);
    s.phase = s.queue.length ? 'card' : 'end'; KX.sort = s;
  }
  function kxSortAdvance() { var s = KX.sort; s.i++; while (s.i < s.queue.length && !kxSortCur()) s.i++; s.phase = s.i >= s.queue.length ? 'end' : 'card'; kxSortReset(s); }
  /* Deux tampons par dossier : AUTEUR et PIÈCE. Le tampon AUTEUR fixe l'auteur du patron, le tampon PIÈCE son type de vêtement.
     Le patron est rangé dans le dossier de l'auteur (ou de la pièce en mode « Par pièce »). Un dossier existant est toujours réutilisé. */
  function kxSortFileCard(p) {
    var s = KX.sort, v = kxSortVals(p), a = s.sa ? v.a : '', g = s.sg ? v.g : '', name = s.mode === 'garment' ? (g || a) : (a || g);
    if (!name) return;
    var k = gkey(name), had = S.folders.find(function(x) { return gkey(x.name) === k; }), f = folderFor(name);
    s.undo.push({ t: 'file', i: s.i, id: p.id, created: had ? '' : f.id, prev: { a: p.f.designer || '', g: p.f.garment || '', folder: p.folder || '' } });
    if (a && a !== realAuthor(p)) patSetFact(p, 'designer', a);
    if (g && g !== String(p.f.garment || '')) patSetFact(p, 'garment', g);
    patSetFolder(p, f.id); persist(); s.ok++; s.total++; s.last = { name: f.name }; kxArchiveHistory('patterns', { action: 'file', itemId: p.id, title: p.title, destination: f.name, mode: s.mode }); kxSortAdvance(); kxArchiveSave('patterns', s, true);
  }
  /* Le dossier est rangé dès que chaque case renseignée est tamponnée. */
  function kxSortTry() {
    var s = KX.sort, p = kxSortCur(); if (!p) return;
    var v = kxSortVals(p);
    if ((v.a || v.g) && (!v.a || s.sa) && (!v.g || s.sg)) kxSortFileCard(p);
  }
  function kxSortStamp(k) {
    var s = KX.sort, p = kxSortCur(); if (!p || (k !== 'a' && k !== 'g')) return;
    if (!kxSortVals(p)[k]) { s.phase = 'pick'; s.pk = k; return; }
    s['s' + k] = !s['s' + k]; kxSortTry();
  }
  /* Droite = ranger : pose les deux tampons d'un coup (les cases vides sont ignorées). */
  function kxSortYes() {
    var s = KX.sort, p = kxSortCur(); if (!p) return;
    var v = kxSortVals(p);
    if (!v.a && !v.g) { s.phase = 'pick'; s.pk = 'a'; return; }
    s.sa = !!v.a; s.sg = !!v.g; kxSortFileCard(p);
  }
  function kxSortNo() { var s = KX.sort, p = kxSortCur(); if (!p) return; s.undo.push({ t: 'aside', i: s.i }); s.aside++; s.last = null; kxArchiveHistory('patterns', { action: 'later', itemId: p.id, title: p.title }); kxSortAdvance(); kxArchiveSave('patterns', s, true); }
  function kxSortOptions(k) {
    var seen = {}, out = [];
    function add(x) { x = String(x || '').trim(); var key = gkey(x); if (x && !seen[key] && !isFakeAuthor(x)) { seen[key] = 1; out.push(x); } }
    if (k === 'g') WR_GARMENTS.forEach(add);
    S.patterns.forEach(function(p) { add(k === 'a' ? realAuthor(p) : p.f.garment); });
    return out.sort(function(x, y) { return x.localeCompare(y, 'fr'); });
  }
  function kxSortSet(val) {
    var s = KX.sort, p = kxSortCur(), k = s ? s.pk : ''; val = String(val || '').trim();
    if (!p || (k !== 'a' && k !== 'g') || !val) return false;
    var key = gkey(val), same = kxSortOptions(k).find(function(x) { return gkey(x) === key; });
    s.ov[k] = same || (k === 'a' ? normAuthor(val) : val); s['s' + k] = true; s.phase = 'card'; s.pk = ''; kxSortTry(); return true;
  }
  function kxSortUndo() {
    var s = KX.sort, u = s.undo.pop(); if (!u) return;
    if (u.t === 'file') {
      var p = S.patterns.find(function(x) { return x.id === u.id; });
      if (p) { patSetFact(p, 'designer', u.prev.a); patSetFact(p, 'garment', u.prev.g); if (u.prev.folder) patSetFolder(p, u.prev.folder); else patSetFolderField(p, ''); }
      if (u.created) { var i = S.folders.findIndex(function(f) { return f.id === u.created; }); if (i >= 0 && !S.patterns.some(function(x) { return x.folder === u.created; })) { foldersRemoveAt(i); saveFolders(); } }
      persist(); s.ok--; s.total--;
    } else s.aside--;
    s.i = u.i; s.phase = 'card'; s.last = null; kxSortReset(s); kxArchiveHistory('patterns', { action: 'undo', itemId: u.id || '' }); kxArchiveSave('patterns', s, true);
  }
  function kxSortAct(a, b, v) {
    var s = KX.sort;
    if ((a === 'kxSortYes' || a === 'kxSortNo') && kxFly(a, b, v, kxSortAct)) return;
    if (a === 'kxSortSound') { keep('carnet.archiveBureau.sound.enabled', !kxArchiveSoundEnabled()); render(); return; }
    if (a === 'kxSortStart') kxSortStart();
    else if (!s) return;
    else if (a === 'kxSortMode') s.mode = v === 'garment' ? 'garment' : 'author';
    else if (a === 'kxSortYes') kxSortYes();
    else if (a === 'kxSortNo') kxSortNo();
    else if (a === 'kxSortStamp') kxSortStamp(v);
    else if (a === 'kxSortOther') { if (kxSortCur()) { s.phase = 'pick'; s.pk = v === 'g' ? 'g' : 'a'; } }
    else if (a === 'kxSortBack') { if (s.phase === 'pick') { s.phase = 'card'; s.pk = ''; } }
    else if (a === 'kxSortFolder') { if (!kxSortSet(v)) return; }
    else if (a === 'kxSortNew') { var el = $('#sortNew'); if (!kxSortSet(el ? el.value : '')) { toast('Écrivez un nom.'); return; } }
    else if (a === 'kxSortUndo') kxSortUndo();
    else if (a === 'kxSortQuit') { KX.sortOn = false; s.phase = 'intro'; }
    else if (a === 'kxSortHistory') { KX.historyView = 'patterns'; KX.sortOn = false; }
    if (a === 'kxSortStart') KX.sortOn = true;
    kxArchiveSave('patterns', KX.sort, KX.sortOn || KX.historyView === 'patterns');
    if (a === 'kxSortYes' || a === 'kxSortNo' || a === 'kxSortUndo') kxArchivePlaySound(a === 'kxSortUndo' ? 'undo' : 'stamp');
    render();
    var f = document.querySelector('.dos-sort [data-focus]'); if (f) f.focus();
  }

  /* ============ Rangement IA avec Gemini (patch 170) ============
     Un « travail » enregistré dans carnet.aiRanger : liste des patrons, état de chaque étape (fiche / rangement), journal, annulation.
     Quand Gemini atteint sa limite, la boucle s'arrête (jamais de bascule vers une IA plus faible), le travail est enregistré
     et peut reprendre exactement où il s'est arrêté, même après fermeture de l'appli. */
  var AR_KEY = 'carnet.aiRanger';
  var AR = { ok: 0, mult: 0.8, live: false, ctl: null, job: null, screen: '', draft: null, cur: '', step: '', wait: 0, wake: null, arm: '' };
  function arDefaults() { return { model: GM.pro, fill: true, file: true, mode: 'author', create: true, grids: false, ocr: false, scope: 'unfiled', helper: false }; }
  function arGet() {
    if (AR.job) return AR.job;
    var j = load(AR_KEY, null);
    if (j && j.v === 1 && Array.isArray(j.ids) && j.st) {
      if (j.status === 'running') { j.status = 'paused'; j.reason = 'interrupted'; j.hint = 'L’appli a été fermée pendant le travail. Rien n’est perdu : l’assistant reprend là où il s’est arrêté.'; }
      AR.job = j;
    }
    return AR.job;
  }
  function arSave(j) { j.updated = Date.now(); AR.job = j; keep(AR_KEY, j); }
  function arLog(j, k, p, msg) { j.log.unshift({ t: Date.now(), k: k, id: p ? p.id : '', title: p ? p.title : '', msg: msg }); if (j.log.length > 150) j.log.length = 150; }
  function arPat(id) { return S.patterns.find(function(p) { return p.id === id; }); }
  function arFixM(m) { return GM.fix(m); }
  function arModelName(o) { return arFixM(o.model || S.ai.models.gemini || GM.flash); }
  function arPace(o) { var m = arModelName(o); return (/pro/i.test(m) ? 13000 : /lite/i.test(m) ? 4500 : 6500) * (AR.mult || 0.8); }
  function arCandidates(o) {
    return S.patterns.filter(function(p) { return o.scope === 'all' || (o.scope === 'incomplete' ? completeness(p) < 0.7 : !p.folder); }).map(function(p) { return p.id; });
  }
  function arSleep(ms) {
    return new Promise(function(res, rej) {
      var sig = AR.ctl && AR.ctl.signal, t = setTimeout(done, ms);
      function done() { if (sig) sig.removeEventListener('abort', ab); res(); }
      function ab() { clearTimeout(t); var e = new Error('Annulé'); e.code = 'cancelled'; rej(e); }
      if (sig) { if (sig.aborted) { clearTimeout(t); ab(); return; } sig.addEventListener('abort', ab, { once: true }); }
    });
  }
  async function arCountdown(sec, label) {
    for (var s = Math.ceil(sec); s > 0; s--) { AR.wait = s; AR.step = label + ' (' + s + ' s)'; arUpd(); await arSleep(1000); }
    AR.wait = 0; AR.step = '';
  }
  function arClassify(e) {
    var m = String((e && e.message) || ''), s = e && e.status;
    if (e && e.code === 'cancelled') return { kind: 'user' };
    if (s === 429 || /quota|RESOURCE_EXHAUSTED|rate.?limit/i.test(m)) {
      var daily = !!(e && e.daily) || /per ?day|daily|par jour/i.test(m), w = (e && e.retry) || 0;
      return daily || w > 90 ? { kind: 'quota' } : { kind: 'rate', wait: w || 30 };
    }
    if (s === 503 || s === 500 || /overloaded|unavailable|surcharg/i.test(m)) return { kind: 'busy' };
    if (s === 404 || /model.*(not found|not supported)|not found.*model/i.test(m)) return { kind: 'model' };
    if (s === 401 || s === 403 || /api key|permission|not have access/i.test(m)) return { kind: 'key' };
    if (e && (e.code === 'network' || (e.name === 'TypeError' && /load failed|network|fetch|internet|connexion/i.test(m)))) return { kind: 'net' };
    if (e && e.name === 'SyntaxError') return { kind: 'parse' };
    return { kind: 'other' };
  }
  /* Un appel IA avec petites attentes automatiques (limite par minute, serveur occupé) ; la limite du jour fait remonter l'erreur. */
  async function arPickModel(o) {
    try {
      var cur = arModelName(o), k = gemKeys()[0]; if (!k) return '';
      var r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(k.key || k)), d = await r.json(), want = /pro/i.test(cur) ? /pro/i : /flash/i;
      var l = (d.models || []).filter(function(m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0 && /^models\/gemini-[\d.]+-/.test(m.name) && want.test(m.name) && !/lite|image|tts|live|audio|preview|exp|thinking|latest/i.test(m.name); })
        .map(function(m) { return m.name.replace('models/', ''); }).filter(function(n) { return n !== cur; });
      l.sort(function(a, b) { return parseFloat(b.split('-')[1]) - parseFloat(a.split('-')[1]); });
      return l[0] || '';
    } catch (e) { return ''; }
  }
  function arOpt(sig, o) { var h = AR.prov && AR.prov !== 'gemini'; return { json: true, signal: sig, only: h ? AR.prov : 'gemini', model: h ? undefined : arModelName(o) }; }
  function arHid() { return ['groq', 'openrouter', 'omniroute'].filter(function(id) { return provReady(id); })[0] || ''; }
  function arHelperOK(j) { return !!(j.opt.helper && arHid() && !AR.hDead); }
  async function arCall(j, fn) {
    var tries = 0;
    for (;;) {
      if (AR.force) { AR.prov = AR.force; AR.force = ''; } else if (arHelperOK(j)) { AR.tog = !AR.tog; AR.prov = AR.tog ? arHid() : 'gemini'; } else AR.prov = 'gemini';
      try { var r = await fn(); j.stats.calls++; if (AR.prov !== 'gemini') { AR.hFails = 0; await arSleep(2500); return r; } if (++AR.ok % 15 === 0) AR.mult = Math.max(0.5, (AR.mult || 0.8) * 0.9); await arSleep(arPace(j.opt)); return r; }
      catch (e) {
        var k = arClassify(e); e.ar = k;
        if (AR.prov !== 'gemini' && k.kind !== 'user') {
          arLog(j, 'warn', null, AI_PROVIDERS[AR.prov].name + ' : ' + String(e.message || e.status || '').slice(0, 120));
          if (++AR.hFails >= 3) { AR.hDead = 1; arLog(j, 'warn', null, AI_PROVIDERS[AR.prov].name + ' mis de côté pour cette session.'); }
          AR.force = 'gemini'; continue;
        }
        if ((k.kind === 'rate' || k.kind === 'busy' || k.kind === 'quota') && AR.prov === 'gemini' && arHelperOK(j)) { AR.force = arHid(); continue; }
        if (k.kind === 'rate') AR.mult = Math.min(2.5, (AR.mult || 0.8) * 1.5);
        if (k.kind === 'net' && tries < 3) { tries++; await arCountdown(10 * tries, 'Connexion perdue, nouvel essai'); continue; }
        if (k.kind === 'rate' && tries < 3) { tries++; await arCountdown(k.wait + 2, 'Petite limite par minute atteinte, pause'); continue; }
        if (k.kind === 'rate') e.ar = { kind: 'quota' };
        if (e.ar.kind === 'quota' && !j.liteFall && !/lite/i.test(arModelName(j.opt))) { j.liteFall = 1; j.opt.model = GM.lite; arLog(j, 'info', null, 'Limite atteinte : passage au modèle Flash-Lite (autre quota).'); arSave(j); tries = 0; continue; }
        if (k.kind === 'busy' && tries < 2) { tries++; arLog(j, 'warn', null, 'Gemini : ' + String(e.message || e.status || '').slice(0, 160)); await arCountdown(15 * tries, 'Gemini est occupé, nouvel essai'); continue; }
        if ((k.kind === 'busy' || k.kind === 'model') && !j.swapped) { j.swapped = 1; var nm = await arPickModel(j.opt); if (nm) { arLog(j, 'info', null, 'Modèle remplacé : ' + nm + ' (erreur : ' + String(e.message || e.status || '').slice(0, 100) + ')'); j.opt.model = nm; arSave(j); tries = 0; continue; } }
        throw e;
      }
    }
  }
  async function arFiche(p, o, sig) {
    var txt = proc(p).clean.slice(0, AR.prov && AR.prov !== 'gemini' ? 16000 : 70000), n = 0, opt = arOpt(sig, o);
    var r1 = await callAI(prompt1(txt), opt);
    n += applyAI(p, r1.data, null, false);
    mergeOptions(p, r1.data && r1.data.options, false);
    persist();
    if (o.grids) {
      var r2 = await callAI(prompt2(txt, p), opt);
      n += applyGrids(p, r2.data, false) + applyOptGrids(p, r2.data && r2.data.options, false);
    }
    patSetAnalysis(p, n, AR.prov && AR.prov !== 'gemini' ? AI_PROVIDERS[AR.prov].name : 'Gemini');
    persist();
    return n;
  }
  async function arOcr(p, o, sig) {
    var d = await getPdf(p); if (!d) return 0;
    var pdf = d.pdf, total = Math.min(pdf.numPages, 12), out = [];
    for (var a = 1; a <= total; a += 3) {
      var imgs = await renderPages(pdf, a, Math.min(total, a + 2));
      var res = await callAI('Transcris fidèlement le texte de ces pages d\'un patron de tricot, sans rien résumer. Réponds uniquement avec la transcription.', { images: imgs, signal: sig, only: 'gemini', model: arModelName(o) });
      out.push(res.data);
    }
    patSetTranscript(p, out.join('\n\f\n')); persist();
    return out.length;
  }
  /* Étape 2 : trouver l'auteur et la pièce (fiche, sinon heuristiques sur le texte), puis ranger dans un dossier ; un dossier existant est toujours réutilisé. */
  function arFile(j, p, it) {
    var o = j.opt, raw = p.raw || '';
    var a = realAuthor(p) || (function() { var g = guessAuthor(raw); return g && !isFakeAuthor(g) ? normAuthor(g) : ''; })();
    var g = (p.f.garment && !(p.ai && p.ai.garment)) ? String(p.f.garment) : (guessGarment(p.title) || String(p.f.garment || '') || guessGarment(raw) || '');
    var name = o.mode === 'garment' ? (g || a) : (a || g);
    if (!name) { it.r = 'skip'; it.note = 'auteur et pièce introuvables : à ranger à la main'; arLog(j, 'warn', p, 'Pas assez d’informations pour la ranger.'); return; }
    var k = gkey(name), had = S.folders.find(function(x) { return gkey(x.name) === k; });
    if (!had && !o.create) { it.r = 'skip'; it.note = 'dossier « ' + name + ' » à créer'; arLog(j, 'warn', p, 'Dossier « ' + name + ' » absent (création désactivée).'); return; }
    var f = had || folderFor(name), prev = { a: p.f.designer || '', g: p.f.garment || '' };
    j.undo.push({ id: p.id, created: had ? '' : f.id }); it.prev = prev;
    if (a && !realAuthor(p)) patSetFact(p, 'designer', a);
    if (g && String(p.f.garment || '') !== g && !(p.f.garment && !(p.ai && p.ai.garment))) patSetFact(p, 'garment', g);
    patSetFolder(p, f.id); persist();
    if (!had) j.created.push(f.id);
    it.r = 'done'; it.folder = f.name; j.stats.filed++;
    arLog(j, 'ok', p, '→ « ' + f.name + ' »' + (had ? '' : ' (nouveau dossier)'));
    kxArchiveHistory('patterns', { action: 'file', itemId: p.id, title: p.title, destination: f.name, mode: 'IA' });
  }
  async function arRefile(p, j, it) {
    var f = fieldDef('garment'), gl = (f && f.o) || [], bad = (j.flags || []).filter(function(x) { return x.id === p.id; }).map(function(x) { return x.wrong; });
    var pr = 'Patron de tricot. Titre : ' + p.title + '\nDébut du texte :\n' + String(p.raw || '').slice(0, 2500) + '\n\nUn classement automatique précédent était FAUX (classé : ' + bad.join(', ') + '). Donne la vraie pièce, exactement une de : ' + gl.join(' | ') + ', et le nom de l’autrice ou auteur. Réponds uniquement en JSON : {"garment":"...","author":"..."}';
    var r = await callAI(pr, arOpt(AR.ctl.signal, j.opt)), d = r.data || {};
    if (d.garment && gl.indexOf(d.garment) >= 0) patSetFact(p, 'garment', d.garment);
    var ra = realAuthor(p);
    if (d.author && (!ra || bad.indexOf(ra) >= 0) && !isFakeAuthor(d.author)) patSetFact(p, 'designer', normAuthor(d.author));
    persist();
  }
  function arFlag(j, id) {
    var it = j && j.st[id], p = arPat(id);
    if (!it || !p || it.r !== 'done') return;
    var wrong = it.folder || '';
    patSetFolderField(p, '');
    if (it.prev) { patSetFact(p, 'garment', it.prev.g); patSetFact(p, 'designer', it.prev.a); }
    j.undo = j.undo.filter(function(u) { return u.id !== id; }); j.stats.filed = Math.max(0, j.stats.filed - 1);
    (j.flags = j.flags || []).push({ id: id, wrong: wrong, t: Date.now() });
    it.r = 'todo'; it.flag = wrong; persist();
    arLog(j, 'warn', p, '🚩 Signalé mal rangé (« ' + wrong + ' »), à reranger.');
    if (j.status === 'done') { j.status = 'paused'; j.reason = 'flag'; j.hint = 'Des patrons signalés attendent un nouveau rangement : appuie sur Reprendre.'; }
    arSave(j); toast('Signalé : il sera rerangé.');
  }
  function arFlaggable(p) { var j = AR.job || load(AR_KEY, null), it = j && j.st && j.st[p.id]; return !!(it && it.r === 'done' && p.folder); }
  async function arFlagNow(id) {
    var j = arGet(); if (!j || AR.live) { if (AR.live) { arFlag(j, id); } return; }
    arFlag(j, id); var it = j.st[id], p = arPat(id); if (!p || it.r !== 'todo') return;
    AR.ctl = new AbortController(); toast('Nouveau rangement en cours…');
    try { await arRefile(p, j, it); it.flag = ''; arFile(j, p, it); arSave(j); toast('Rerangé → « ' + (it.folder || '?') + ' »'); }
    catch (e) { toast('Signalé, mais le re-rangement a échoué : appuie sur Reprendre dans Atelier.'); }
    render();
  }
  function arFatal(k) { return k === 'user' || k === 'quota' || k === 'key' || k === 'model' || k === 'net'; }
  async function arProcess(j, id) {
    var p = arPat(id), o = j.opt, it = j.st[id], sig = AR.ctl.signal;
    if (!p) { it.f = it.r = 'skip'; it.note = 'patron supprimé'; return; }
    if (it.f === 'todo') {
      if (!o.fill) it.f = 'skip';
      else if (p.analysis && completeness(p) >= 0.5) { it.f = 'skip'; it.note = 'fiche déjà bien remplie'; }
      else {
        try {
          if (!(p.raw || '').trim() && o.ocr) { AR.step = 'Lecture du PDF scanné'; arUpd(); await arCall(j, function() { return arOcr(p, o, sig); }); }
          if (!(p.raw || '').trim()) { it.f = 'skip'; it.note = 'pas de texte (PDF scanné ?)'; arLog(j, 'warn', p, 'Pas de texte à lire.'); }
          else {
            AR.step = 'Lecture de la fiche'; arUpd();
            var n = await arCall(j, function() { return arFiche(p, o, sig); });
            it.f = 'done'; it.n = n; j.stats.filled++; arLog(j, 'ok', p, 'Fiche : ' + n + ' valeur' + (n > 1 ? 's' : '') + ' remplie' + (n > 1 ? 's' : ''));
          }
        } catch (e) {
          var k = (e && e.ar && e.ar.kind) || arClassify(e).kind;
          if (arFatal(k)) throw e;
          it.f = 'fail'; it.note = 'fiche non lue : ' + String((e && e.message) || 'erreur').slice(0, 80); j.stats.fails++; arLog(j, 'err', p, it.note);
          if (++AR.fails >= 5) { e.ar = { kind: 'error' }; throw e; }
        }
      }
      arSave(j);
    }
    if (it.r === 'todo') {
      if (!o.file) it.r = 'skip';
      else if (p.folder) { it.r = 'skip'; it.note = (it.note ? it.note + ' · ' : '') + 'déjà dans un dossier'; }
      else {
        try {
          if (it.flag) { AR.step = 'Nouveau rangement'; arUpd(); await arCall(j, function() { return arRefile(p, j, it); }); it.flag = ''; }
          arFile(j, p, it);
        } catch (e) {
          var k2 = (e && e.ar && e.ar.kind) || arClassify(e).kind;
          if (arFatal(k2)) throw e;
          it.r = 'skip'; it.note = 'rangement impossible : ' + String((e && e.message) || 'erreur').slice(0, 60); j.stats.fails++; arLog(j, 'err', p, it.note + ' @ ' + String(e && e.stack || '').split('\n').slice(0, 2).join(' | ').slice(0, 140));
          if (++AR.fails >= 5) { e.ar = { kind: 'error' }; throw e; }
        }
      }
      arSave(j);
    }
  }
  function arNextReset() { var d = new Date(); d.setHours(9, 5, 0, 0); if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1); return d; }
  function arWhen(d) { var t = new Date(), same = d.toDateString() === t.toDateString(); return (same ? 'aujourd’hui' : 'demain') + ' vers ' + d.getHours() + ' h ' + ('0' + d.getMinutes()).slice(-2); }
  function arHint(j, kind, e) {
    var model = arModelName(j.opt);
    if (kind === 'quota') { var d = arNextReset(); j.resumeAfter = d.getTime(); return (gemKeys().length > 1 ? 'Tes ' + gemKeys().length + ' clés Gemini ont toutes atteint leur limite pour « ' + model + ' ». ' : 'Gemini a atteint sa limite d’utilisation pour « ' + model + ' ». ') + 'L’assistant s’est arrêté et a noté ce qui est fait et pas fait. Les limites gratuites se renouvellent en général chaque jour (autour de 9 h, heure belge) : reprends ' + arWhen(d) + ' (indicatif). Rien n’a été confié à une IA plus faible.'; }
    if (kind === 'key') return 'Gemini a refusé la clé ou l’accès au modèle « ' + model + ' ». Vérifie la clé dans Réglages > IA, puis reprends. ' + (e && e.message ? '(' + String(e.message).slice(0, 120) + ')' : '');
    if (kind === 'model') return 'Le modèle « ' + model + ' » est introuvable avec ta clé. Choisis un autre modèle (par exemple « Rapide »), puis reprends.';
    if (kind === 'net') return 'Connexion impossible. Vérifie ta connexion internet, puis reprends.';
    if (kind === 'error') return 'Plusieurs patrons de suite ont échoué. Réessaie un peu plus tard ; la liste des problèmes est dans le journal.';
    if (kind === 'user') return 'Tu as mis le travail en pause.';
    return 'Le travail s’est arrêté.';
  }
  async function arRun(silent) {
    var j = arGet(); if (!j || AR.live) return;
    if (!provReady('gemini')) { toast('Ajoute d’abord ta clé Gemini dans Réglages > IA.'); return; }
    AR.live = true; AR.ctl = new AbortController(); AR.fails = 0; AR.hDead = 0; AR.hFails = 0; if (!silent) AR.screen = 'job'; AR.arm = ''; j.auto = 1;
    j.status = 'running'; j.reason = ''; j.hint = ''; arSave(j); arWake(true); if (!silent) { KX.arOn = true; S.tab = 'lib'; } render();
    try {
      for (var i = 0; i < j.ids.length * 2; i++) {
        var id = j.ids[i % j.ids.length], it = j.st[id];
        if (it.f !== 'todo' && it.r !== 'todo') continue;
        if (i >= j.ids.length && !it.flag) continue;
        if (AR.ctl.signal.aborted) { var ce = new Error('Annulé'); ce.code = 'cancelled'; throw ce; }
        AR.cur = id; AR.step = ''; arUpd();
        await arProcess(j, id);
      }
      j.status = 'done'; j.reason = ''; j.hint = ''; arLog(j, 'info', null, 'Terminé : ' + j.stats.filed + ' rangé(s), ' + j.stats.filled + ' fiche(s) remplie(s).'); arSave(j);
      toast('Rangement IA terminé !');
    } catch (e) {
      var k = (e && e.ar && e.ar.kind) || arClassify(e).kind;
      j.status = 'paused'; j.reason = k; j.hint = arHint(j, k, e); if (k === 'user') j.auto = 0;
      if (k === 'quota') j.stats.quota = (j.stats.quota || 0) + 1;
      arLog(j, k === 'user' ? 'info' : 'err', null, k === 'quota' ? 'Limite Gemini atteinte : arrêt.' : k === 'user' ? 'Pause.' : 'Arrêt : ' + String((e && e.message) || k).slice(0, 100) + (k === 'other' ? ' @ ' + String(e && e.stack || '').split('\n').slice(0, 2).join(' | ').slice(0, 140) : ''));
      arSave(j);
    } finally {
      AR.live = false; AR.cur = ''; AR.step = ''; AR.wait = 0; arWake(false); render();
    }
  }
  function arKeep(on) {
    try {
      if (on) {
        if (!AR.aud) {
          var n = 8000, b = new ArrayBuffer(44 + n), v = new DataView(b), w = function(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
          w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
          v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
          for (var i = 0; i < n; i++) v.setUint8(44 + i, 128);
          AR.aud = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); AR.aud.loop = true; AR.aud.volume = 0.01;
          if (navigator.mediaSession) navigator.mediaSession.metadata = new MediaMetadata({ title: 'Rangement IA en cours…', artist: 'knittingOS' });
        }
        AR.aud.play().catch(function() {});
      } else if (AR.aud) AR.aud.pause();
    } catch (_) { /* facultatif */ }
  }
  AR.autoN = 0;
  function arAuto() { var j = arGet(); if (j && !AR.live && j.status === 'paused' && j.auto && (j.reason === 'net' || j.reason === 'interrupted') && AR.autoN < 40 && provReady('gemini')) { AR.autoN++; arRun(true); } }
  window.addEventListener('online', function() { setTimeout(arAuto, 1500); });
  setTimeout(arAuto, 3000);
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'visible' && !AR.live) setTimeout(arAuto, 1000); });
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'visible' && AR.live) { arWake(true); arKeep(true); } });
  function arWake(on) {
    arKeep(on);
    try {
      if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function(l) { AR.wake = l; }).catch(function() {});
      else if (!on && AR.wake) { AR.wake.release(); AR.wake = null; }
    } catch (_) { /* facultatif */ }
  }
  function arUpd() { var el = document.getElementById('arLive'); if (el && AR.job) el.innerHTML = arLiveHtml(AR.job); }
  function arCounts(j) {
    var c = { total: j.ids.length, filed: 0, filled: 0, todo: 0, skip: [], fail: [], todoList: [], needFolders: {} };
    j.ids.forEach(function(id) {
      var it = j.st[id], p = arPat(id); if (!it) return;
      if (it.r === 'done') c.filed++;
      if (it.f === 'done') c.filled++;
      if (it.f === 'todo' || it.r === 'todo') { c.todo++; if (p) c.todoList.push(p.title); }
      else if (it.f === 'fail') c.fail.push({ t: p ? p.title : '?', n: it.note });
      else if (it.note && (it.r === 'skip' || it.f === 'skip')) c.skip.push({ t: p ? p.title : '?', n: it.note });
    });
    return c;
  }
  function arSummaryText(j) {
    var c = arCounts(j), L = ['Rangement IA : ' + (c.total - c.todo) + '/' + c.total + ' patrons traités.', '✅ Fait : ' + c.filed + ' rangés, ' + c.filled + ' fiches remplies.'];
    if (c.todo) L.push('⏳ Pas encore fait (' + c.todo + ') : ' + c.todoList.slice(0, 30).join(' ; ') + (c.todo > 30 ? '…' : ''));
    if (c.fail.length) L.push('⚠️ Échecs : ' + c.fail.map(function(x) { return x.t + ' (' + x.n + ')'; }).join(' ; '));
    if (c.skip.length) L.push('➖ Laissés de côté : ' + c.skip.map(function(x) { return x.t + ' (' + x.n + ')'; }).join(' ; '));
    if (j.hint) L.push('ℹ️ ' + j.hint);
    return L.join('\n');
  }
  function arFlagBtn(j, l) { var it = l.id && j.st[l.id]; return it && it.r === 'done' && l.k === 'ok' && /^→/.test(l.msg) ? ' <button type="button" class="dos-btn" data-act="kxAiRgFlag" data-v="' + l.id + '">🚩 Mal rangé</button>' : ''; }
  function arLiveHtml(j) {
    var c = arCounts(j), done = c.total - c.todo, pct = Math.round(100 * done / Math.max(1, c.total)), p = AR.cur ? arPat(AR.cur) : null;
    var logs = j.log.slice(0, 6).map(function(l) { return '<li class="ar-log__' + l.k + '">' + (l.title ? '<b>' + esc(l.title) + '</b> ' : '') + esc(l.msg) + arFlagBtn(j, l) + '</li>'; }).join('');
    return '<div class="ar-prog" role="status"><b>' + done + ' / ' + c.total + ' patrons</b><span class="dos-gbar__bar"><i style="width:' + pct + '%"></i></span></div>' +
      '<p class="ar-stats">✅ ' + c.filed + ' rangé' + (c.filed > 1 ? 's' : '') + ' · 📝 ' + c.filled + ' fiche' + (c.filled > 1 ? 's' : '') + (c.fail.length ? ' · ⚠️ ' + c.fail.length : '') + '</p>' +
      (j.status === 'running' ? '<p class="ar-cur">' + (p ? '🤖 <b>' + esc(p.title) + '</b><br><small>' + esc(AR.step || 'Préparation…') + '</small>' : 'Un instant…') + '</p>' : '') +
      (logs ? '<ul class="ar-log">' + logs + '</ul>' : '');
  }
  function arOptBtn(k, label, on) { return '<button type="button" class="dos-chipbtn' + (on ? ' is-on' : '') + '" data-act="kxAiRgOpt" data-v="' + k + '" aria-pressed="' + !!on + '">' + (on ? '✓ ' : '') + label + '</button>'; }
  function arSegBtn(act, v, label, on) { return '<button type="button" data-act="' + act + '" data-v="' + esc(v) + '" aria-pressed="' + !!on + '">' + label + '</button>'; }
  function arSetupHtml() {
    var o = AR.draft || (AR.draft = Object.assign(arDefaults(), (arGet() && arGet().opt) || {}));
    var ids = arCandidates(o), n = ids.length, noTxt = ids.filter(function(id) { var p = arPat(id); return p && !(p.raw || '').trim(); }).length;
    var calls = o.fill ? (n - (o.ocr ? 0 : noTxt)) * (o.grids ? 2 : 1) : 0, min = Math.ceil(calls * arPace(o) / 60000);
    var keyOk = provReady('gemini'), sm = arFixM(S.ai.models.gemini || GM.flash);
    var models = [[GM.pro, 'Le meilleur (Pro)'], [GM.flash, 'Rapide (Flash)']];
    if (sm !== GM.pro && sm !== GM.flash) models.push([sm, 'Mes Réglages (' + sm + ')']);
    return '<div class="dos-sort__bulletin ar-setup"><h2>🤖 Rangement par Gemini</h2>' +
      '<p>Gemini lit chaque patron, <b>remplit sa fiche</b> (sans jamais écraser ce que tu as écrit) puis le <b>range dans un dossier</b> par auteur ou par pièce, en créant les dossiers qui manquent.</p>' +
      '<p class="dos-muted">S’il atteint sa limite d’utilisation, il <b>s’arrête</b> et note ce qui est fait et pas fait : tu reprends plus tard exactement où il en était. Le texte des patrons est envoyé à Google.</p>' +
      (keyOk ? '' : '<div class="note warn"><b>Clé Gemini manquante.</b> <button type="button" class="dos-btn dos-btn--sm" data-act="kxAiRgKey">Ouvrir Réglages > IA</button></div>') +
      '<h3 class="ar-h">Quels patrons ?</h3><div class="dos-seg" role="group" aria-label="Quels patrons">' + arSegBtn('kxAiRgScope', 'unfiled', 'Sans dossier', o.scope === 'unfiled') + arSegBtn('kxAiRgScope', 'incomplete', 'Fiches incomplètes', o.scope === 'incomplete') + arSegBtn('kxAiRgScope', 'all', 'Tous', o.scope === 'all') + '</div>' +
      '<p class="dos-muted">' + n + ' patron' + (n > 1 ? 's' : '') + ' concerné' + (n > 1 ? 's' : '') + (noTxt ? ' · ' + noTxt + ' sans texte' + (o.ocr ? ' (lus par OCR)' : ' (laissés de côté, ou active l’OCR)') : '') + '. Les patrons déjà dans un dossier ne sont jamais déplacés.</p>' +
      '<h3 class="ar-h">Que fait-il ?</h3><div class="dos-row dos-wrap">' + arOptBtn('fill', '📝 Remplir les fiches', o.fill) + arOptBtn('file', '📁 Ranger dans des dossiers', o.file) + arOptBtn('create', '✨ Créer les dossiers manquants', o.create) + arOptBtn('grids', '📏 Tableaux par taille (2e appel)', o.grids) + arOptBtn('ocr', '🔎 Lire les PDF scannés (OCR)', o.ocr) + (arHid() ? arOptBtn('helper', '🤝 Avec ' + AI_PROVIDERS[arHid()].name.split(' (')[0] + ' (aide Gemini)', o.helper) : '') + '</div>' + (arHid() ? '' : '<p class="dos-muted">Pour qu’une 2e IA aide Gemini : ajoute une clé Groq (gratuite) dans Réglages > IA.</p>') +
      '<h3 class="ar-h">Dossier au nom de</h3><div class="dos-seg" role="group" aria-label="Dossier au nom de">' + arSegBtn('kxAiRgMode', 'author', 'L’auteur', o.mode !== 'garment') + arSegBtn('kxAiRgMode', 'garment', 'La pièce', o.mode === 'garment') + '</div>' +
      '<h3 class="ar-h">Modèle Gemini</h3><div class="dos-seg" role="group" aria-label="Modèle">' + models.map(function(m) { return arSegBtn('kxAiRgModel', m[0], m[1], arModelName(o) === m[0]); }).join('') + '</div>' +
      '<p class="dos-muted">' + (calls ? '≈ ' + calls + ' appel' + (calls > 1 ? 's' : '') + ', environ ' + (min > 1 ? min + ' minutes' : '1 minute') + ' avec une pause de ' + Math.round(arPace(o) / 1000) + ' s entre deux appels pour respecter la limite par minute.' : 'Aucun appel IA : seulement du rangement avec ce qui est déjà sur les fiches.') + ' Garde l’écran allumé pendant le travail.</p>' +
      '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="kxAiRgStart" data-focus="1"' + (n && keyOk ? '' : ' disabled') + '>▶ Lancer l’assistant</button></div>';
  }
  function arJobHtml(j) {
    var c = arCounts(j), st = j.status, head = st === 'done' ? '✅ Terminé' : st === 'running' ? '🤖 Au travail…' : '⏸ En pause';
    var h = '<div class="dos-sort__bulletin ar-job"><h2>' + head + '</h2>';
    if (st === 'paused' && j.hint) h += '<div class="ar-hint ar-hint--' + esc(j.reason || '') + '" role="status">' + esc(j.hint) + '</div>';
    h += '<div id="arLive">' + arLiveHtml(j) + '</div>';
    if (st === 'running') h += '<button type="button" class="dos-btn dos-btn--big" data-act="kxAiRgPause">⏸ Mettre en pause</button><p class="dos-muted">Tu peux quitter cet écran : le travail continue tant que l’appli reste ouverte.</p>';
    else {
      var late = st === 'paused' && j.reason === 'quota' && j.resumeAfter && Date.now() < j.resumeAfter;
      if (st === 'paused') h += '<button type="button" class="dos-btn dos-btn--primary dos-btn--big" data-act="kxAiRgResume">' + (late ? '▶ Réessayer quand même' : '▶ Reprendre') + '</button>' + (j.opt.model !== GM.flash && j.reason === 'quota' ? '<button type="button" class="dos-btn" data-act="kxAiRgFlash">↘ Finir avec le modèle rapide (Flash)</button>' : '');
      h += '<h3 class="ar-h">Ce qui est fait</h3><p>✅ ' + c.filed + ' patron' + (c.filed > 1 ? 's' : '') + ' rangé' + (c.filed > 1 ? 's' : '') + ' · 📝 ' + c.filled + ' fiche' + (c.filled > 1 ? 's' : '') + ' remplie' + (c.filled > 1 ? 's' : '') + (j.created.length ? ' · 📁 ' + j.created.length + ' nouveau' + (j.created.length > 1 ? 'x' : '') + ' dossier' + (j.created.length > 1 ? 's' : '') : '') + '</p>';
      var rec = j.log.filter(function(l) { return arFlagBtn(j, l); }).slice(0, 15);
      if (rec.length) h += '<h3 class="ar-h">Derniers rangés : un mauvais ? 🚩</h3><ul class="ar-log">' + rec.map(function(l) { return '<li class="ar-log__ok"><b>' + esc(l.title) + '</b> ' + esc(l.msg) + arFlagBtn(j, l) + '</li>'; }).join('') + '</ul>';
      if (c.todo) h += '<h3 class="ar-h">Pas encore fait (' + c.todo + ')</h3><p class="ar-list">' + c.todoList.slice(0, 12).map(esc).join(' · ') + (c.todo > 12 ? ' … et ' + (c.todo - 12) + ' autres' : '') + '</p>';
      if (c.fail.length) h += '<h3 class="ar-h">À revoir (' + c.fail.length + ')</h3><ul class="ar-log">' + c.fail.slice(0, 8).map(function(x) { return '<li class="ar-log__err"><b>' + esc(x.t) + '</b> ' + esc(x.n) + '</li>'; }).join('') + '</ul>';
      if (c.skip.length) h += '<h3 class="ar-h">Laissés de côté (' + c.skip.length + ')</h3><ul class="ar-log">' + c.skip.slice(0, 8).map(function(x) { return '<li class="ar-log__warn"><b>' + esc(x.t) + '</b> ' + esc(x.n) + '</li>'; }).join('') + (c.skip.length > 8 ? '<li>… et ' + (c.skip.length - 8) + ' autres</li>' : '') + '</ul>';
      h += '<div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="kxAiRgCopy">📋 Copier le compte-rendu</button><button type="button" class="dos-btn" data-act="kxAiRgNew">⚙️ Nouveaux réglages</button>' +
        (j.undo.length ? '<button type="button" class="dos-btn dos-btn--danger" data-act="kxAiRgUndo">' + (AR.arm === 'undo' ? '⚠️ Appuie encore pour annuler les ' + j.undo.length + ' rangements' : '↶ Annuler tout le rangement') + '</button>' : '') + '</div>' +
        (j.undo.length ? '<p class="dos-muted">L’annulation remet chaque patron comme avant (dossier, auteur, pièce) et supprime les dossiers créés s’ils sont vides. Les fiches remplies restent.</p>' : '');
    }
    return h + '</div>';
  }
  function viewArGame() {
    var j = arGet(), scr = AR.screen || (j ? 'job' : 'setup');
    var top = '<div class="dos-gbar"><button type="button" class="dos-btn dos-gbar__btn" data-act="kxAiRgQuit" aria-label="Retour au bureau de rangement" title="Retour">←</button><div class="dos-gbar__prog"><b>Rangement IA</b></div></div>';
    return '<div class="dos-sort ar">' + top + '<h1 class="dos-h1">Ranger avec Gemini</h1>' + (scr === 'job' && j ? arJobHtml(j) : arSetupHtml()) + '</div>';
  }
  function arLibCardHtml() {
    var j = arGet(); if (!j || (j.status === 'done' && Date.now() - (j.updated || 0) > 864e5)) return '';
    var c = arCounts(j);
    if (j.status === 'done') return '<div class="dos-panel ar-banner"><div><b>🤖 Rangement IA terminé</b><br><small class="dos-muted">' + c.filed + ' rangés · ' + c.filled + ' fiches</small></div><button type="button" class="dos-btn" data-act="kxAiRgOpen">Voir</button></div>';
    return '<div class="dos-panel ar-banner"><div><b>🤖 Rangement IA ' + (j.status === 'running' ? 'en cours' : 'en pause') + '</b><br><small class="dos-muted">' + (c.total - c.todo) + '/' + c.total + ' traités' + (j.status === 'paused' && j.reason === 'quota' ? ' · limite Gemini atteinte' : '') + '</small></div><button type="button" class="dos-btn dos-btn--primary" data-act="kxAiRgOpen">' + (j.status === 'running' ? 'Ouvrir' : 'Reprendre') + '</button></div>';
  }
  function arUndoAll() {
    var j = arGet(); if (!j || AR.live) return; var n = 0;
    j.undo.slice().reverse().forEach(function(u) {
      var p = arPat(u.id); if (p) { patSetFolderField(p, ''); n++; }
      var it = j.st[u.id]; if (it) { it.r = 'todo'; delete it.folder; }
    });
    j.created.forEach(function(fid) { var i = S.folders.findIndex(function(f) { return f.id === fid; }); if (i >= 0 && !S.patterns.some(function(x) { return x.folder === fid; })) foldersRemoveAt(i); });
    saveFolders(); persist();
    j.undo = []; j.created = []; j.status = 'paused'; j.reason = 'user'; j.hint = 'Rangement annulé pour ' + n + ' patron' + (n > 1 ? 's' : '') + '. Tu peux relancer l’assistant avec d’autres réglages.'; arLog(j, 'info', null, 'Rangement annulé (' + n + ').'); arSave(j);
    toast('Rangement annulé : ' + n + ' patron' + (n > 1 ? 's' : '') + ' remis « à classer ».');
  }
  function arAct(a, b, v) {
    var j = arGet(), o = AR.draft || (AR.draft = Object.assign(arDefaults(), (j && j.opt) || {}));
    if (a === 'kxAiRgOpen') { KX.arOn = true; KX.sortOn = false; KX.matchOn = false; S.tab = 'lib'; S.fOpen = ''; AR.screen = j ? 'job' : 'setup'; AR.arm = ''; render(); window.scrollTo(0, 0); return; }
    if (a === 'kxAiRgQuit') { KX.arOn = false; KX.sortOn = false; render(); window.scrollTo(0, 0); return; }
    if (a === 'kxAiRgOpt') { if (v in o && typeof o[v] === 'boolean') o[v] = !o[v]; }
    else if (a === 'kxAiRgMode') o.mode = v === 'garment' ? 'garment' : 'author';
    else if (a === 'kxAiRgScope') o.scope = v === 'all' || v === 'incomplete' ? v : 'unfiled';
    else if (a === 'kxAiRgModel') o.model = String(v || '').slice(0, 60);
    else if (a === 'kxAiRgKey') { KX.arOn = false; S.tab = 'set'; render(); window.scrollTo(0, 0); return; }
    else if (a === 'kxAiRgNew') { AR.screen = 'setup'; AR.draft = Object.assign(arDefaults(), (j && j.opt) || {}); }
    else if (a === 'kxAiRgStart') {
      if (AR.live) return;
      var ids = arCandidates(o); if (!ids.length) { toast('Aucun patron à traiter.'); return; }
      var nj = { v: 1, created0: Date.now(), status: 'paused', reason: '', hint: '', opt: Object.assign({}, o), ids: ids, st: {}, log: [], undo: [], created: [], stats: { calls: 0, filled: 0, filed: 0, fails: 0, quota: 0 } };
      ids.forEach(function(id) { nj.st[id] = { f: 'todo', r: 'todo' }; });
      arLog(nj, 'info', null, 'Départ : ' + ids.length + ' patron' + (ids.length > 1 ? 's' : '') + ' avec ' + arModelName(o) + '.');
      arSave(nj); AR.screen = 'job'; arRun(); return;
    }
    else if (a === 'kxAiRgResume') { AR.screen = 'job'; arRun(); return; }
    else if (a === 'kxAiRgFlash') { if (j) { j.opt.model = GM.flash; arLog(j, 'info', null, 'Modèle changé : Flash.'); arSave(j); AR.screen = 'job'; arRun(); } return; }
    else if (a === 'kxAiRgFlag') { arFlag(j, v); }
    else if (a === 'kxAiRgFlagPat') { arFlagNow(v); return; }
    else if (a === 'kxAiRgPause') { if (AR.ctl) AR.ctl.abort(); return; }
    else if (a === 'kxAiRgCopy') { var tx = j ? arSummaryText(j) : ''; try { navigator.clipboard.writeText(tx); toast('Compte-rendu copié.'); } catch (_) { toast('Copie impossible.'); } return; }
    else if (a === 'kxAiRgUndo') { if (AR.arm === 'undo') { AR.arm = ''; arUndoAll(); } else { AR.arm = 'undo'; setTimeout(function() { if (AR.arm === 'undo') { AR.arm = ''; if (KX.arOn) render(); } }, 5000); } }
    render();
  }

  /* ============ Sauvegarde automatique Dropbox (patch 174) ============ */
  var DBX_KEY = 'carnet.dbx', DBXF = { app: '', code: '' }, DBXR = { running: false, again: false, timer: null, msg: '', busy: false };
  function dbxGet() { var d = load(DBX_KEY, null); return (d && typeof d === 'object') ? d : {}; }
  function dbxPut(d) { keep(DBX_KEY, d); }
  function dbxOn() { var d = dbxGet(); return !!(d.refresh && d.app) || !!(d.target === 'pc' && d.pcUrl && d.pcToken); }
  function dbxPc() { return dbxGet().target === 'pc'; }
  async function pcReq(method, path, body) {
    var d = dbxGet(), r;
    try { r = await fetch(String(d.pcUrl || '').replace(/\/+$/, '') + path, { method: method, headers: { 'Authorization': 'Bearer ' + d.pcToken }, body: body }); }
    catch (e) { var er = new Error('PC injoignable (est-il allumé ? Tailscale est-il actif sur l’iPhone ?)'); er.status = 0; throw er; }
    if (r.status === 401) { var e1 = new Error('mot de passe du PC refusé'); e1.status = 401; throw e1; }
    return r;
  }
  async function dbxPcConnect() {
    var url = String(DBXF.pcurl || '').trim(), tok = String(DBXF.pctoken || '').trim();
    if (!/^https:\/\//.test(url)) { toast('L’adresse doit commencer par https://'); return; }
    if (!tok) { toast('Colle le mot de passe affiché par le serveur.'); return; }
    var d = dbxGet(); d.pcUrl = url; d.pcToken = tok; d.target = 'pc'; dbxPut(d); DBXR.busy = true; render();
    try {
      var r = await pcReq('GET', '/ping'); if (!r.ok) throw new Error('Erreur ' + r.status);
      d = dbxGet(); d.up = {}; d.types = {}; d.err = ''; d.auto = true; d.scope = 'all'; dbxPut(d); DBXF.pctoken = ''; DBXR.busy = false;
      toast('Mon PC est connecté ! Première sauvegarde en cours…'); render(); dbxSync(true);
    } catch (e) { d = dbxGet(); delete d.pcToken; d.target = ''; dbxPut(d); DBXR.busy = false; toast('Connexion impossible : ' + (e.message || 'erreur')); render(); }
  }
  function b64url(buf) { var s = ''; new Uint8Array(buf).forEach(function(c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  async function dbxPrepare(app) {
    app = String(app || '').trim(); var d = dbxGet();
    if (!app) { d.app = ''; d.pending = null; dbxPut(d); return; }
    var arr = new Uint8Array(48); crypto.getRandomValues(arr);
    var ver = b64url(arr), ch = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ver)));
    d.app = app; d.pending = { ver: ver, url: 'https://www.dropbox.com/oauth2/authorize?client_id=' + encodeURIComponent(app) + '&response_type=code&token_access_type=offline&code_challenge_method=S256&code_challenge=' + ch };
    dbxPut(d);
  }
  async function dbxTokenReq(params) {
    var r = await fetch('https://api.dropboxapi.com/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params).toString() });
    var j = await r.json().catch(function() { return null; });
    if (!r.ok || !j || !j.access_token) { var e = new Error((j && (j.error_description || j.error)) || ('Erreur ' + r.status)); e.status = r.status; throw e; }
    return j;
  }
  async function dbxConnect() {
    var d = dbxGet(), code = String(DBXF.code || '').trim();
    if (!d.app || !d.pending) { toast('Colle d’abord la clé de ton app Dropbox.'); return; }
    if (!code) { toast('Colle le code donné par Dropbox.'); return; }
    DBXR.busy = true; render();
    try {
      var j = await dbxTokenReq({ grant_type: 'authorization_code', code: code, client_id: d.app, code_verifier: d.pending.ver });
      d.refresh = j.refresh_token; d.access = j.access_token; d.exp = Date.now() + (j.expires_in || 14400) * 1000; d.pending = null; d.up = {}; d.types = {}; d.err = ''; d.auto = true;
      dbxPut(d); DBXF.code = ''; toast('Dropbox connecté ! Première sauvegarde en cours…'); DBXR.busy = false; render(); dbxSync(true);
    } catch (e) { DBXR.busy = false; toast('Code refusé : ' + (e.message || 'réessaie') + '. Refais l’étape 1 pour obtenir un nouveau code.'); render(); }
  }
  async function dbxToken() {
    var d = dbxGet();
    if (d.access && d.exp && d.exp > Date.now() + 60000) return d.access;
    var j = await dbxTokenReq({ grant_type: 'refresh_token', refresh_token: d.refresh, client_id: d.app });
    d = dbxGet(); d.access = j.access_token; d.exp = Date.now() + (j.expires_in || 14400) * 1000; dbxPut(d); return d.access;
  }
  function pcPath(p) { var m = /^\/blobs\/(.+)$/.exec(p); return m ? '/blobs/' + encodeURIComponent(m[1]).replace(/\*/g, '%2A') : p; }
  function dbxArg(o) { return JSON.stringify(o).replace(/[\u007f-￿]/g, function(c) { return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4); }); }
  async function dbxUp(path, body) {
    if (dbxPc()) { var rp = await pcReq('PUT', '/f' + pcPath(path), body); if (!rp.ok) { var ep = new Error('PC ' + rp.status); ep.status = rp.status; throw ep; } return; }
    var r = await fetch('https://content.dropboxapi.com/2/files/upload', { method: 'POST', headers: { 'Authorization': 'Bearer ' + await dbxToken(), 'Content-Type': 'application/octet-stream', 'Dropbox-API-Arg': dbxArg({ path: path, mode: 'overwrite', mute: true }) }, body: body });
    if (!r.ok) { var t = await r.text().catch(function() { return ''; }); var e = new Error('Dropbox ' + r.status + (/insufficient_space/.test(t) ? ' : espace Dropbox plein' : /missing_scope/.test(t) ? ' : permissions manquantes sur l’app' : '')); e.status = r.status; throw e; }
  }
  async function dbxDown(path) {
    if (dbxPc()) { var rd = await pcReq('GET', '/f' + pcPath(path)); if (!rd.ok) { var ed = new Error('PC ' + rd.status); ed.status = rd.status; throw ed; } return rd.blob(); }
    var r = await fetch('https://content.dropboxapi.com/2/files/download', { method: 'POST', headers: { 'Authorization': 'Bearer ' + await dbxToken(), 'Dropbox-API-Arg': dbxArg({ path: path }) } });
    if (!r.ok) { var e = new Error('Dropbox ' + r.status); e.status = r.status; throw e; }
    return r.blob();
  }
  async function dbxList(path) {
    if (dbxPc()) { var rl = await pcReq('GET', '/list'); if (!rl.ok) { var el = new Error('PC ' + rl.status); el.status = rl.status; throw el; } return rl.json(); }
    var out = [], url = 'https://api.dropboxapi.com/2/files/list_folder', body = { path: path, limit: 2000 };
    for (var n = 0; n < 50; n++) {
      var r = await fetch(url, { method: 'POST', headers: { 'Authorization': 'Bearer ' + await dbxToken(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      var j = await r.json().catch(function() { return null; });
      if (!r.ok) { if (r.status === 409) return out; var e = new Error('Dropbox ' + r.status + (j && /missing_scope/.test(JSON.stringify(j)) ? ' : permission « files.metadata.read » manquante' : '')); e.status = r.status; throw e; }
      (j.entries || []).forEach(function(x) { if (x['.tag'] === 'file') out.push(x.name); });
      if (!j.has_more) break;
      url = 'https://api.dropboxapi.com/2/files/list_folder/continue'; body = { cursor: j.cursor };
    }
    return out;
  }
  function dbxCollect() {
    var data = { v: 1, at: Date.now(), patterns: S.patterns.map(lite), folders: S.folders, projects: S.projects, grids: S.grids, docs: S.docs, ideas: S.ideas, wish: S.wish, boards: S.boards, scratchpad: S.scratchpad, bujo: bjBackup(), ui: { wallpaperId: S.ui.wallpaperId || '', stats: S.ui.stats || null, island: S.ui.island || null } };
    data.viewer = {}; try { for (var ki = 0; ki < localStorage.length; ki++) { var kk = localStorage.key(ki); if (/^carnet\.(vhl|vmark|vsm|vpos|archiveBureau)\./.test(kk)) data.viewer[kk] = load(kk, null); } } catch (e) {}
    data.photosIg = load('carnet.photosIg', []);
    return data;
  }
  function dbxSoon(ms) {
    if (!DBXR || !dbxOn() || dbxGet().auto === false) return;
    clearTimeout(DBXR.timer); DBXR.timer = setTimeout(function() { dbxSync(false); }, ms || 25000);
  }
  async function dbxSync(manual) {
    if (!dbxOn()) return;
    if (DBXR.running) { DBXR.again = true; return; }
    if (S.importRunning) { dbxSoon(60000); return; }
    if (!navigator.onLine) { if (manual) toast('Pas de connexion : la sauvegarde se fera plus tard.'); dbxSoon(120000); return; }
    DBXR.running = true; DBXR.msg = 'Sauvegarde en cours…'; if (S.tab === 'set') render();
    try {
      try { await persistNow(); } catch (e) {}
      var d = dbxGet(); d.up = d.up || {}; d.types = d.types || {};
      /* 1) les données d'abord (légères, le plus important) */
      DBXR.msg = 'Envoi des données…'; if (S.tab === 'set') render();
      await dbxUp('/data.json', JSON.stringify(dbxCollect()));
      d = dbxGet(); d.lastData = Date.now(); dbxPut(d);
      var scope = d.scope || 'all';
      var keys = Array.from(new Set((await IDB.keys()).concat(Array.from(blobs.keys())))).filter(function(k) { return !String(k).startsWith('meta_'); });
      var todo = [], sz = { pdf: 0, img: 0 };
      for (var i = 0; i < keys.length; i++) {
        var bl0 = blobs.get(keys[i]) || await IDB.get(keys[i]);
        if (!(bl0 instanceof Blob)) continue;
        var isPdf = /^pdf_/.test(keys[i]); sz[isPdf ? 'pdf' : 'img'] += bl0.size;
        if (scope === 'data' || (scope === 'nopdf' && isPdf)) continue;
        if (d.up[keys[i]] !== bl0.size) todo.push([keys[i], bl0]);
      }
      d = dbxGet(); d.sizes = sz; dbxPut(d);
      for (var j = 0; j < todo.length; j++) {
        DBXR.msg = 'Fichiers : ' + (j + 1) + ' / ' + todo.length; if (S.tab === 'set') render();
        await dbxUp('/blobs/' + todo[j][0], todo[j][1]);
        d = dbxGet(); d.up = d.up || {}; d.types = d.types || {}; d.up[todo[j][0]] = todo[j][1].size; d.types[todo[j][0]] = todo[j][1].type || ''; dbxPut(d);
      }
      d = dbxGet();
      await dbxUp('/types.json', JSON.stringify(d.types || {}));
      d = dbxGet(); d.last = Date.now(); d.err = ''; dbxPut(d); keep('carnet.lastBackup', d.last);
      DBXR.msg = '';
    } catch (e) {
      var d2 = dbxGet(); d2.err = (e && e.message) || 'Erreur'; var full = /espace Dropbox plein/.test(d2.err) && !dbxPc(); if (full) d2.err += ' — choisis « Données seulement » ci-dessous, ou libère de la place dans Dropbox.'; if (e && (e.status === 400 || e.status === 401) && !dbxPc()) d2.err = 'Dropbox refuse l’accès : reconnecte-toi. (' + d2.err + ')'; dbxPut(d2); DBXR.msg = '';
      if (manual) toast('Sauvegarde impossible : ' + d2.err); else dbxSoon(full ? 3600000 : 300000);
    }
    DBXR.running = false;
    if (S.tab === 'set') render();
    if (DBXR.again) { DBXR.again = false; dbxSoon(5000); }
  }
  async function dbxRestore() {
    if (!dbxOn()) return;
    var dataPath = '/data.json', who = dbxPc() ? 'mon PC' : 'Dropbox', vs = null;
    if (dbxPc()) {
      try { var rv = await pcReq('GET', '/versions'); if (rv.ok) vs = await rv.json(); } catch (e) { toast('Restauration impossible : ' + ((e && e.message) || 'PC injoignable')); return; }
    }
    if (vs && vs.length) {
      var fmt = function(t) { return new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
      var LB = [['patterns', 'patron(s)'], ['projects', 'projet(s)'], ['grids', 'grille(s)'], ['docs', 'document(s)'], ['ideas', 'idée(s)'], ['folders', 'dossier(s)']];
      var ch = vs.map(function(v) {
        var p = LB.filter(function(c) { return v[c[0]]; }).map(function(c) { return v[c[0]] + ' ' + c[1]; });
        p.push((v.size / 1048576).toFixed(1) + ' Mo');
        return { label: (v.current ? 'Dernière sauvegarde — ' : '') + fmt(v.savedAt || v.at), sub: p.join(' · ') };
      });
      var pick = await dlgOpen({ title: 'Quelle sauvegarde restaurer ?', text: 'Les éléments sont ajoutés à ceux de cet appareil ; en cas de doublon, la version de la sauvegarde l’emporte.', choices: ch, ok: 'Restaurer' });
      if (pick === null || pick === undefined) return;
      if (!vs[pick].current) dataPath = '/anciennes/' + vs[pick].name;
    } else if (!await askConfirm('Restaurer depuis ' + who + ' ?', 'Les patrons, projets, idées… de ' + who + ' sont ajoutés à ceux de cet appareil. Rien de ce qui est ici n’est supprimé.', 'Restaurer')) return;
    S.busy = 'Lecture de la sauvegarde…'; render();
    try {
      var data = JSON.parse(await (await dbxDown(dataPath)).text()), types = {};
      try { types = JSON.parse(await (await dbxDown('/types.json')).text()); } catch (e) {}
      var names = await dbxList('/blobs'), have = new Set(Array.from(await IDB.keys()).concat(Array.from(blobs.keys()))), miss = names.filter(function(n) { return !have.has(n); });
      for (var i = 0; i < miss.length; i++) {
        S.busy = 'Fichiers : ' + (i + 1) + ' / ' + miss.length; render();
        var raw = await dbxDown('/blobs/' + miss[i]);
        await saveBlob(miss[i], new Blob([raw], { type: types[miss[i]] || (miss[i].indexOf('pdf_') === 0 ? 'application/pdf' : 'image/jpeg') }));
      }
      await restoreData(data);
            S.busy = ''; render(); toast('Restauré depuis ' + who + ' : ' + (data.patterns || []).length + ' patrons, ' + miss.length + ' fichiers.');
    } catch (e) { S.busy = ''; render(); toast(e && e.status === 409 ? 'Aucune sauvegarde trouvée sur Dropbox.' : 'Restauration impossible : ' + ((e && e.message) || 'erreur')); }
  }
  function dbxCardHtml() {
    var d = dbxGet(), on = dbxOn(), h = '<details class="sec"' + ((!on && (d.app || DBXF.app || d.pcUrl)) || DBXR.running || DBXR.busy || d.err ? ' open' : '') + '><summary><h3>Sauvegarde automatique (Dropbox ou mon PC)</h3></summary><div class="body"><div class="stack">';
    if (on) {
      h += '<div class="note ' + (d.err ? 'bad' : 'ok') + '"><div class="grow"><b>' + (DBXR.running ? esc(DBXR.msg || 'Sauvegarde en cours…') : d.err ? 'Problème : ' + esc(d.err) : (dbxPc() ? 'Connecté à ton PC' : 'Connecté à Dropbox')) + '</b><br><span class="sub">' + (d.last ? 'Dernière sauvegarde : ' + new Date(d.last).toLocaleString('fr-BE') : 'Pas encore de sauvegarde.') + '</span></div></div>' +
        '<label class="toggle"><input type="checkbox" data-dbxauto="1"' + (d.auto === false ? '' : ' checked') + '> Sauvegarder automatiquement après chaque modification</label>' +
        '<label class="sub" style="display:block"><b>Que sauvegarder ?</b></label><select class="in" data-dbxscope="1" aria-label="Que sauvegarder sur Dropbox"><option value="all"' + ((d.scope || 'all') === 'all' ? ' selected' : '') + '>Tout : données, photos et PDF</option><option value="nopdf"' + (d.scope === 'nopdf' ? ' selected' : '') + '>Données et photos (sans les PDF)</option><option value="data"' + (d.scope === 'data' ? ' selected' : '') + '>Données seulement (très léger)</option></select>' +
        (d.sizes ? '<p class="sub">Sur cet appareil : PDF ' + Math.round(d.sizes.pdf / 1048576) + ' Mo · photos ' + Math.round(d.sizes.img / 1048576) + ' Mo. ' + (dbxPc() ? '' : 'Dropbox gratuit = 2 Go en tout.') + '</p>' : '') +
        '<button class="btn primary" data-act="dbxNow"' + (DBXR.running ? ' disabled' : '') + '>Sauvegarder maintenant</button>' +
        '<button class="btn" data-act="dbxRestore">Restaurer depuis ' + (dbxPc() ? 'mon PC' : 'Dropbox') + '</button>' +
        '<button class="btn" data-act="dbxOff">Déconnecter ' + (dbxPc() ? 'mon PC' : 'Dropbox') + '</button>' +
        (dbxPc() ? '<p class="sub">Tout est copié sur ton PC (dossier « sauvegarde » du serveur) : patrons, projets, idées, photos et PDF. Le PC garde aussi 40 anciennes versions des données. Il doit être allumé, serveur lancé.</p>' : '<p class="sub">Tout est copié dans le dossier Dropbox « Applications » de ton app : patrons, projets, idées, photos et PDF. Dropbox garde aussi les anciennes versions pendant 30 jours.</p>');
    } else {
      h += '<p class="sub">À faire une seule fois (5 min) :</p><ol class="sub"><li>Sur ordinateur ou iPhone, va sur <b>dropbox.com/developers/apps</b> → « Create app » → <b>Scoped access</b> → <b>App folder</b> → donne un nom.</li><li>Onglet <b>Permissions</b> : coche <b>files.metadata.read</b>, <b>files.content.read</b> et <b>files.content.write</b>, puis « Submit ».</li><li>Onglet <b>Settings</b> : copie l’<b>App key</b> et colle-la ci-dessous.</li></ol>' +
        '<input class="in" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" data-dbx="app" placeholder="App key Dropbox" value="' + esc(d.app || DBXF.app || '') + '" aria-label="App key Dropbox">';
      if (d.app && d.pending) h += '<a class="btn primary" href="' + esc(d.pending.url) + '" target="_blank" rel="noopener noreferrer">1. Autoriser dans Dropbox ↗</a><p class="sub">Dropbox affiche un code : copie-le, reviens ici et colle-le.</p>' +
        '<input class="in" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" data-dbx="code" placeholder="Code donné par Dropbox" value="' + esc(DBXF.code || '') + '" aria-label="Code Dropbox">' +
        '<button class="btn primary" data-act="dbxConnect"' + (DBXR.busy ? ' disabled' : '') + '>2. Connecter</button>';
      h += '<p class="sub">Ta clé de connexion reste sur cet appareil et n’est jamais incluse dans les sauvegardes.</p>' +
        '<hr><b>Ou : sur mon PC (sans limite d’espace)</b><p class="sub">Lance le petit serveur « pcsrv » sur ton PC (voir son LISEZ-MOI), puis colle ici son adresse https et son mot de passe.</p>' +
        '<input class="in" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" data-dbx="pcurl" placeholder="https://mon-pc.xxxx.ts.net" value="' + esc(d.pcUrl || DBXF.pcurl || '') + '" aria-label="Adresse du PC">' +
        '<input class="in" type="password" autocapitalize="off" autocorrect="off" spellcheck="false" data-dbx="pctoken" placeholder="Mot de passe du serveur" value="' + esc(DBXF.pctoken || '') + '" aria-label="Mot de passe du serveur">' +
        '<button class="btn primary" data-act="dbxPcConnect"' + (DBXR.busy ? ' disabled' : '') + '>Connecter mon PC</button>';
    }
    return h + '</div></div></details>';
  }

  /* ============ Pin Papers : rangement des épingles ============ */
  var PIN_SORT_DAY = 10;
  function kxPinSortCur() {
    var s = KX.pinSort;
    return s && s.queue ? S.ideas.find(function(x) { return x.id === s.queue[s.i]; }) : null;
  }
  function kxPinSortSave(active) { kxArchiveSave('pins', KX.pinSort, active); }
  function kxPinSortSuggest(item) {
    var txt = gkey(String(item.title || '') + ' ' + String(item.note || ''));
    var rules = [
      { tag: 'Point / Motif', words: ['point','maille','torsade','motif','jacquard','dentelle','cable','côtes','cote'] },
      { tag: 'Association Fils', words: ['fil','laine','yarn','couleur','coloris','écheveau','echeveau','pelote'] },
      { tag: 'Coupe / Col', words: ['col','manche','coupe','raglan','emmanchure','silhouette','encolure'] },
      { tag: 'Projet Futur', words: ['projet','tricoter','crochet','pull','gilet','bonnet','écharpe','echarpe','cardigan'] }
    ];
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].words.some(function(w) { return txt.indexOf(gkey(w)) >= 0; })) return rules[i].tag;
    }
    return 'Inspiration';
  }
  function kxPinSortStart() {
    var old = KX.pinSort || {}, queue = S.ideas.filter(function(x) { return !x.archiveFiledAt; }).map(function(x) { return x.id; });
    KX.pinSort = {
      day: (old.day || 0) + 1, total: old.total || 0, queue: queue.slice(0, PIN_SORT_DAY),
      i: 0, ok: 0, aside: 0, undo: [], phase: queue.length ? 'card' : 'end',
      selectedTag: '', selectedBoards: [], suggestionAccepted: false
    };
    var first = kxPinSortCur();
    if (first) { KX.pinSort.selectedTag = first.tag || 'Inspiration'; KX.pinSort.selectedBoards = pinBoardIds(first).slice(); }
    kxPinSortSave(true);
  }
  function kxPinSortNext() {
    var s = KX.pinSort;
    s.i++;
    while (s.i < s.queue.length && !kxPinSortCur()) s.i++;
    s.phase = s.i >= s.queue.length ? 'end' : 'card';
    var next = kxPinSortCur();
    s.selectedTag = next ? (next.tag || 'Inspiration') : '';
    s.selectedBoards = next ? pinBoardIds(next).slice() : [];
    s.suggestionAccepted = false;
  }
  function kxPinSortAct(a, b, v) {
    var s = KX.pinSort, item = kxPinSortCur();
    if ((a === 'kxPinFile' || a === 'kxPinLater') && item && kxFly(a, b, v, kxPinSortAct)) return;
    if (a === 'kxPinSound') { keep('carnet.archiveBureau.sound.enabled', !kxArchiveSoundEnabled()); render(); return; }
    if (a === 'kxPinStart') { kxPinSortStart(); KX.pinSortOn = true; }
    else if (a === 'kxPinQuit') { KX.pinSortOn = false; kxPinSortSave(false); }
    else if (a === 'kxPinHistory') { KX.historyView = 'pins'; KX.pinSortOn = false; }
    else if (a === 'kxPinTag' && s) { s.selectedTag = v; }
    else if (a === 'kxPinBoard' && s) {
      var id = v, ix = s.selectedBoards.indexOf(id);
      if (ix >= 0) s.selectedBoards.splice(ix, 1); else s.selectedBoards.push(id);
    }
    else if (a === 'kxPinSuggest' && item && s) { s.selectedTag = kxPinSortSuggest(item); s.suggestionAccepted = true; }
    else if (a === 'kxPinLater' && item && s) {
      s.undo.push({ action: 'later', id: item.id, i: s.i });
      s.aside++; kxArchiveHistory('pins', { action: 'later', itemId: item.id, title: item.title || '' });
      kxPinSortNext();
    }
    else if (a === 'kxPinFile' && item && s) {
      if (!s.selectedTag) { toast('Choisissez une catégorie avant de ranger.'); return; }
      var prev = { tag: item.tag || '', boards: (item.boards || []).slice(), archiveFiledAt: item.archiveFiledAt || null };
      s.undo.push({ action: 'file', id: item.id, i: s.i, prev: prev });
      item.tag = s.selectedTag;
      item.boards = s.selectedBoards.filter(function(id) { return S.boards.some(function(x) { return x.id === id; }); });
      item.archiveFiledAt = Date.now();
      saveIdeas();
      s.ok++; s.total++;
      kxArchiveHistory('pins', { action: 'file', itemId: item.id, title: item.title || '', tag: item.tag, boards: item.boards.slice() });
      kxPinSortNext();
    }
    else if (a === 'kxPinUndo' && s && s.undo.length) {
      var u = s.undo.pop();
      if (u.action === 'file') {
        var p = S.ideas.find(function(x) { return x.id === u.id; });
        if (p) { p.tag = u.prev.tag; p.boards = u.prev.boards.slice(); if (u.prev.archiveFiledAt) p.archiveFiledAt = u.prev.archiveFiledAt; else delete p.archiveFiledAt; saveIdeas(); }
        s.ok = Math.max(0, s.ok - 1); s.total = Math.max(0, s.total - 1);
      } else s.aside = Math.max(0, s.aside - 1);
      s.i = u.i; s.phase = 'card'; s.selectedTag = ''; s.selectedBoards = [];
      kxArchiveHistory('pins', { action: 'undo', itemId: u.id });
    }
    kxPinSortSave(KX.pinSortOn || a !== 'kxPinQuit');
    if (a === 'kxPinFile' || a === 'kxPinLater' || a === 'kxPinUndo') kxArchivePlaySound(a === 'kxPinUndo' ? 'undo' : 'stamp');
    render();
  }

  function viewArchiveHistory(kind) {
    var rows = load('carnet.archiveBureau.' + kind + '.history', []);
    if (!Array.isArray(rows)) rows = [];
    var title = kind === 'pins' ? 'Historique des pins' : 'Historique des patrons';
    return '<div class="dos-sort"><div class="dos-row dos-between"><h1 class="dos-h1">' + title + '</h1><button class="dos-btn" data-act="kxArchiveHistoryBack" data-v="' + kind + '">← Retour au bureau</button></div>' +
      (rows.length ? '<div class="dos-sort__bulletin"><ol class="dos-archive-history">' + rows.map(function(r) {
        var date = new Date(r.at || Date.now()).toLocaleString('fr-BE');
        var action = r.action === 'file' ? 'Classé' : r.action === 'later' ? 'Mis de côté' : 'Annulation';
        return '<li><b>' + esc(action) + '</b> · ' + esc(r.title || r.itemId || 'Dossier') + (r.destination ? ' → ' + esc(r.destination) : '') + (r.tag ? ' · ' + esc(r.tag) : '') + '<small>' + esc(date) + '</small></li>';
      }).join('') + '</ol></div>' : '<div class="dos-sort__bulletin">Aucune opération enregistrée pour le moment.</div>') + '</div>';
  }
  /* Barre du jeu (patch 107) : une seule ligne compacte (retour, progression, score, annuler, historique, son). */
  function kxGameBar(o) {
    var snd = kxArchiveSoundEnabled(), pr = o.prog, n = pr && pr.queue ? pr.queue.length : 0, ib = function(act, lab, glyph, extra) {
      return '<button type="button" class="dos-btn dos-gbar__btn" data-act="' + act + '" aria-label="' + esc(lab) + '" title="' + esc(lab) + '"' + (extra || '') + '>' + glyph + '</button>';
    };
    return '<div class="dos-gbar">' + ib(o.back, o.backLabel, '←') +
      (pr ? '<div class="dos-gbar__prog" role="status"><b>Journée ' + pr.day + ' · ' + (pr.i + 1) + '/' + n + '</b><span class="dos-gbar__bar"><i style="width:' + Math.round(100 * pr.i / Math.max(1, n)) + '%"></i></span></div><span class="dos-gbar__score" aria-label="' + pr.ok + ' rangés, ' + pr.aside + ' mis de côté">✓ ' + pr.ok + ' · ↷ ' + pr.aside + '</span>' : '<span class="dos-gbar__prog"></span>') +
      (o.undo ? ib(o.undo, 'Annuler le dernier', '↶') : '') + (o.ai ? ib(o.ai, 'Laisser Gemini ranger pour moi', '🤖') : '') + ib(o.hist, 'Historique', '🕘') + ib(o.snd, 'Son : ' + (snd ? 'activé' : 'désactivé'), snd ? '🔊' : '🔇', ' aria-pressed="' + snd + '"') + '</div>';
  }
  /* Envol de la carte quand on appuie sur un bouton (comme au glisser) ; rappelle ensuite la même action sans bouton. */
  function kxFly(a, b, v, fn) {
    if (!b || b.nodeType !== 1 || KX.flying) return false;
    var c = document.querySelector('[data-swipe]'); if (!c) return false;
    var dir = /Yes|File/.test(a) ? 1 : -1;
    KX.flying = true; c.classList.add('is-out'); c.style.transform = 'translateX(' + dir * Math.max(window.innerWidth, 400) + 'px) rotate(' + dir * 12 + 'deg)'; c.style.setProperty(dir > 0 ? '--sw-yes' : '--sw-no', 1); c.style.opacity = '0';
    setTimeout(function() { KX.flying = false; fn(a, null, v); }, 200);
    return true;
  }
  function viewPinSortGame() {
    var s = KX.pinSort || { phase: 'intro', day: 0, total: 0 }, item = kxPinSortCur(), body = '';
    var pending = S.ideas.filter(function(x) { return !x.archiveFiledAt; }).length, playing = s.phase === 'card' && !!item;
    var hud = kxGameBar({ back: 'kxPinQuit', backLabel: 'Retour aux idées', hist: 'kxPinHistory', snd: 'kxPinSound', undo: playing && s.undo.length ? 'kxPinUndo' : '', prog: playing ? s : null });
    if (s.phase === 'intro') {
      body = '<div class="dos-sort__bulletin"><h2>Bureau des archives visuelles</h2><p>Chaque inspiration arrive au guichet. Attribuez-lui une catégorie et, si vous le souhaitez, un ou plusieurs tableaux. Rien n’est supprimé : vous pouvez toujours revenir sur vos classements.</p><p class="dos-muted">' + pending + ' pin' + (pending > 1 ? 's' : '') + ' à traiter.</p><button class="dos-btn dos-btn--primary" data-act="kxPinStart"' + (pending ? '' : ' disabled') + '>Ouvrir le guichet</button></div>';
    } else if (s.phase === 'end') {
      body = '<div class="dos-sort__bulletin"><h2>Fin de journée ' + s.day + '</h2><p>' + s.ok + ' rangé(s), ' + s.aside + ' mis de côté.</p><p class="dos-muted">Total traité : ' + s.total + '</p><div class="dos-row dos-wrap"><button class="dos-btn dos-btn--primary" data-act="kxPinStart"' + (pending ? '' : ' disabled') + '>Journée suivante</button> <button class="dos-btn" data-act="kxPinQuit">Fermer le guichet</button>' + (s.undo && s.undo.length ? '<button class="dos-btn dos-btn--sm" data-act="kxPinUndo">↶ Annuler le dernier</button>' : '') + '</div></div>';
    } else if (item) {
      var media = item.mediaId ? (item.mediaType === 'video' ? '<video playsinline muted loop autoplay data-blob-id="' + esc(item.mediaId) + '" class="dos-pinpapers__media"></video>' : '<img data-blob-id="' + esc(item.mediaId) + '" class="dos-pinpapers__media" alt="' + esc(item.title || 'Inspiration') + '">') : '<span class="dos-pincard__txt" aria-hidden="true">📌</span>';
      var tag = s.selectedTag || item.tag || 'Inspiration', sug = kxPinSortSuggest(item);
      var chip = function(act, val, on, label) { return '<button type="button" class="dos-chipbtn' + (on ? ' is-on' : '') + '" data-act="' + act + '" data-v="' + esc(val) + '" aria-pressed="' + on + '">' + label + '</button>'; };
      body = '<div class="dos-desk dos-desk--pin"><div class="dos-swipe"><div class="dos-swipe__card" data-swipe="pin" tabindex="0" role="group" aria-label="' + esc(item.title || 'Inspiration') + '. Flèche droite : ranger. Flèche gauche : plus tard.">' +
        '<span class="dos-swipe__img">' + media + '</span><span class="dos-swipe__tag dos-swipe__tag--yes" aria-hidden="true">RANGER</span><span class="dos-swipe__tag dos-swipe__tag--no" aria-hidden="true">PLUS TARD</span>' +
        '<span class="dos-swipe__cap"><b>' + esc(item.title || 'Inspiration sans titre') + '</b>' + (item.note ? '<small>' + esc(item.note) + '</small>' : '') + '</span></div></div>' +
        '<div class="dos-chips" role="group" aria-label="Catégorie">' + ideaTags().map(function(t) { return chip('kxPinTag', t, tag === t, (t === sug ? '✦ ' : '') + esc(t)); }).join('') + '</div>' +
        (S.boards.length ? '<div class="dos-chips dos-chips--boards" role="group" aria-label="Tableaux (facultatif)"><span class="dos-chips__lab">Tableaux</span>' + S.boards.map(function(board) { return chip('kxPinBoard', board.id, s.selectedBoards.indexOf(board.id) >= 0, esc(board.name)); }).join('') + '</div>' : '') +
        '<div class="dos-sort__actions"><button type="button" class="dos-btn" data-act="kxPinLater">← Plus tard</button><button type="button" class="dos-btn dos-btn--primary" data-act="kxPinFile" data-focus="1">Ranger →</button></div></div>';
    }
    return '<div class="dos-sort dos-pinpapers' + (playing ? ' dos-sort--play' : '') + '">' + hud + (playing ? '' : '<h1 class="dos-h1">Ranger mes pins</h1>') + body + '</div>';
  }

  function viewSortGame() {
    var s = KX.sort || { phase: 'intro', mode: 'author', day: 0, total: 0 }, ph = s.phase || 'intro', unf = unfiledPatterns().length, p = kxSortCur(), body = '';
    var playing = ph === 'card' || ph === 'pick';
    var top = kxGameBar({ back: 'kxSortQuit', backLabel: 'Retour à la bibliothèque', ai: 'kxAiRgOpen', hist: 'kxSortHistory', snd: 'kxSortSound', undo: playing && s.undo && s.undo.length ? 'kxSortUndo' : '', prog: playing ? s : null }) + (playing ? '' : '<h1 class="dos-h1">Ranger mes patrons</h1>');
    var hud = '';
    var undo = s.undo && s.undo.length ? '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSortUndo">↶ Annuler le dernier</button>' : '';
    var last = s.last && s.last.name ? '<p class="dos-sort__last" role="status"><span class="dos-stamp dos-stamp--ok dos-stamp--sm">CLASSÉ</span> dans « ' + esc(s.last.name) + ' »</p>' : '';
    if (ph === 'intro') {
      body = '<div class="dos-sort__bulletin"><h2>Bureau de rangement</h2><p>Chaque patron sans dossier arrive au guichet avec <b>deux tampons</b> : <b>AUTEUR</b> et <b>PIÈCE</b>. Tamponnez les deux, ou <b>glissez l’image vers la droite</b> pour poser les deux d’un coup. <b>Vers la gauche</b> : à plus tard.</p>' +
        '<div class="dos-seg" role="group" aria-label="Dossier au nom de"><button type="button" data-act="kxSortMode" data-v="author"' + (s.mode !== 'garment' ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>Par auteur</button><button type="button" data-act="kxSortMode" data-v="garment"' + (s.mode === 'garment' ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>Par pièce</button></div>' +
        '<p class="dos-muted">Le dossier porte le nom de l’' + (s.mode === 'garment' ? 'pièce' : 'auteur') + '. L’autre information est enregistrée sur le patron.</p>' +
        '<p class="dos-muted">' + (unf ? unf + ' patron' + (unf > 1 ? 's' : '') + ' à classer.' : 'Rien à classer : tout est rangé !') + '</p>' +
        '<button type="button" class="dos-btn dos-btn--primary" data-act="kxSortStart" data-focus="1"' + (unf ? '' : ' disabled') + '>Ouvrir le guichet</button> <button type="button" class="dos-btn" data-act="kxAiRgOpen">🤖 Laisser Gemini ranger pour moi</button></div>';
    } else if (ph === 'end') {
      var done = s.ok + s.aside, pct = done ? s.ok / done : 1, rank = pct === 1 ? 'Archiviste en chef' : pct >= 0.75 ? 'Archiviste' : pct >= 0.4 ? 'Commis' : 'Stagiaire';
      body = '<div class="dos-sort__bulletin"><h2>Fin de journée ' + s.day + '</h2><p>' + (s.queue.length ? s.ok + ' rangé' + (s.ok > 1 ? 's' : '') + ', ' + s.aside + ' mis de côté.' : 'Rien à classer : tout est rangé !') + '</p>' + (s.queue.length ? '<p class="dos-sort__rank">Grade : ' + rank + '</p>' : '') + '<p class="dos-muted">Total de la session : ' + s.total + ' rangés.</p>' + last +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortStart" data-focus="1"' + (unf ? '' : ' disabled') + '>Journée suivante' + (unf ? ' (' + unf + ' restants)' : '') + '</button><button type="button" class="dos-btn" data-act="kxSortQuit">Fermer le guichet</button>' + undo + '</div></div>';
    } else if (p && ph === 'pick') {
      var pk = s.pk === 'g' ? 'g' : 'a', opts = kxSortOptions(pk);
      body = '<div class="dos-sort__bulletin"><h2>' + (pk === 'a' ? 'Quel auteur ?' : 'Quelle pièce ?') + '</h2><p class="dos-muted">« ' + esc(p.title) + ' »</p>' +
        '<input class="dos-input" id="sortQ" type="search" autocomplete="off" aria-label="Chercher" placeholder="Chercher…" data-focus="1">' +
        '<div class="dos-sort__folders" id="sortFolders">' + (opts.length ? opts.map(function(o) {
          return '<button type="button" class="dos-btn dos-sort__folder" data-act="kxSortFolder" data-v="' + esc(o) + '" data-name="' + esc(gkey(o)) + '"><span>' + esc(o) + '</span></button>';
        }).join('') : '<p class="dos-muted">Rien dans la liste : saisissez-le ci-dessous.</p>') + '</div>' +
        '<div class="dos-row"><input class="dos-input dos-grow" id="sortNew" type="text" autocomplete="off" aria-label="' + (pk === 'a' ? 'Nom de l’auteur' : 'Nom de la pièce') + '" placeholder="' + (pk === 'a' ? 'Ou un autre auteur…' : 'Ou une autre pièce…') + '"><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortNew">Valider</button></div>' +
        '<button type="button" class="dos-btn" data-act="kxSortBack">← Retour au patron</button></div>';
    } else if (p) {
      var v = kxSortVals(p), dest = s.mode === 'garment' ? (v.g || v.a) : (v.a || v.g);
      var slot = function(k, label) {
        var val = v[k], on = !!s['s' + k];
        return '<div class="dos-sort__slot' + (on ? ' is-on' : '') + '"><small class="dos-muted">' + label + '</small><b>' + (val ? esc(val) : 'inconnu') + '</b>' +
          '<span class="dos-sort__slotbtns"><button type="button" class="dos-btn dos-sort__stamp" data-act="kxSortStamp" data-v="' + k + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Retirer le tampon ' : 'Tamponner ') + label + '">' + (on ? '<span class="dos-stamp dos-stamp--ok dos-stamp--sm">' + label + ' ✓</span>' : (val ? 'Tamponner' : 'Choisir…')) + '</button>' +
          '<button type="button" class="dos-btn dos-btn--sm dos-sort__chg" data-act="kxSortOther" data-v="' + k + '" aria-label="Changer ' + label + '" title="Changer">✎</button></span></div>';
      };
      body = '<div class="dos-desk"><div class="dos-swipe">' + last + '<div class="dos-swipe__card" data-swipe="1" tabindex="0" role="group" aria-label="' + esc(p.title) + '. Flèche droite : ranger. Flèche gauche : plus tard. Touches 1 et 2 : tampons auteur et pièce.">' +
        '<span class="dos-swipe__img">' + coverImgHtml(p, p.title) + '</span><span class="dos-swipe__tag dos-swipe__tag--yes" aria-hidden="true">RANGER</span><span class="dos-swipe__tag dos-swipe__tag--no" aria-hidden="true">PLUS TARD</span>' +
        '<span class="dos-swipe__cap"><b>' + esc(p.title) + '</b></span></div></div>' +
        '<div class="dos-desk__dest"><span>Dossier : <b>' + (dest ? esc(dest) : 'à choisir') + '</b></span><span class="dos-seg dos-seg--mini" role="group" aria-label="Dossier au nom de"><button type="button" data-act="kxSortMode" data-v="author" aria-pressed="' + (s.mode !== 'garment') + '">Auteur</button><button type="button" data-act="kxSortMode" data-v="garment" aria-pressed="' + (s.mode === 'garment') + '">Pièce</button></span></div>' +
        '<div class="dos-sort__stamps">' + slot('a', 'AUTEUR') + slot('g', 'PIÈCE') + '</div>' +
        '<div class="dos-sort__actions"><button type="button" class="dos-btn" data-act="kxSortNo">← Plus tard</button><button type="button" class="dos-btn dos-btn--primary" data-act="kxSortYes" data-focus="1">Ranger →</button></div></div>';
    }
    return '<div class="dos-sort' + (ph === 'card' ? ' dos-sort--play' : '') + '">' + top + hud + body + '</div>';
  }
  /* Glisser l'image : droite = ranger, gauche = plus tard (souris, doigt, stylet). Écouteurs au niveau du document : l'écran est redessiné à chaque action. */
  (function() {
    var SW = null, THRESH = 90;
    function setPos(c, dx) {
      c.style.transform = dx ? 'translateX(' + dx + 'px) rotate(' + (dx / 24) + 'deg)' : '';
      c.style.setProperty('--sw-yes', Math.max(0, Math.min(1, dx / THRESH)));
      c.style.setProperty('--sw-no', Math.max(0, Math.min(1, -dx / THRESH)));
    }
    document.addEventListener('pointerdown', function(e) {
      var c = e.target.closest && e.target.closest('[data-swipe]');
      if (!c || (e.pointerType === 'mouse' && e.button !== 0)) return;
      SW = { el: c, x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, moved: false, t: Date.now() };
      try { c.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ }
    });
    document.addEventListener('pointermove', function(e) {
      if (!SW || e.pointerId !== SW.id) return;
      var dx = e.clientX - SW.x, dy = e.clientY - SW.y;
      if (!SW.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) SW.moved = true;
      if (SW.moved) { SW.dx = dx; SW.el.classList.add('is-drag'); setPos(SW.el, dx); }
    });
    function end(e) {
      if (!SW || e.pointerId !== SW.id) return;
      var c = SW.el, dx = SW.dx, fast = Math.abs(dx) / Math.max(1, Date.now() - SW.t) > 0.5 && Math.abs(dx) > 40;
      var moved = SW.moved; SW = null; c.classList.remove('is-drag');
      if (e.type !== 'pointercancel' && moved && (Math.abs(dx) > THRESH || fast)) {
        var dir = dx > 0 ? 1 : -1; c.classList.add('is-out'); setPos(c, dir * Math.max(window.innerWidth, 400)); c.style.opacity = '0';
        var pin = c.getAttribute('data-swipe') === 'pin'; setTimeout(function() { if (pin) kxPinSortAct(dir > 0 ? 'kxPinFile' : 'kxPinLater'); else kxSortAct(dir > 0 ? 'kxSortYes' : 'kxSortNo'); }, 180);
      } else setPos(c, 0);
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('keydown', function(e) {
      var s = KX.sort; if (!KX.sortOn || S.tab !== 'lib' || !s || s.phase !== 'card' || DLG || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); kxSortAct('kxSortYes'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); kxSortAct('kxSortNo'); }
    });
    document.addEventListener('keydown', function(e) {
      var s = KX.pinSort; if (!KX.pinSortOn || S.tab !== 'idea' || !s || s.phase !== 'card' || DLG || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); kxPinSortAct('kxPinFile'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); kxPinSortAct('kxPinLater'); }
    });
    document.addEventListener('input', function(e) {
      if (!e.target || e.target.id !== 'sortQ') return;
      var q = gkey(e.target.value); document.querySelectorAll('#sortFolders [data-name]').forEach(function(b) { b.hidden = !!q && b.dataset.name.indexOf(q) < 0; });
    });
  })();
  /* ============ Patron Match (patch 169) : jeu « Tinder » de la Bibliothèque ============
     1) Réglages : dossiers, pièces, filtres, taille du paquet.
     2) Swipe : → oui · ← non · ↑ super like.
     3) Mes matchs : on retire ou on passe en super like.
     4) Duels : insertion dichotomique (≈ log2 n duels par patron au lieu de toutes les paires), les super likes passent devant.
     5) Classement enregistré (carnet.patronMatch.ranking), repris dans la Bibliothèque et utilisable pour créer les projets « En attente ».
     Données : carnet.patronMatch.session (partie en cours), .active, .nopes (patrons refusés, cachés 30 jours), .ranking. Fil en stock : repère par patron dans carnet.patronMatch.stock (à remplacer par le vrai stock de fils). Super likes limités par paquet (3, 5 ou illimités). */
  var MT = 'carnet.patronMatch', MT_NOPE_MS = 30 * 864e5;
  function mtNew(prev) {
    prev = prev || {};
    return { phase: 'setup', folders: prev.folders || [], garments: prev.garments || [], hideDone: prev.hideDone !== false, hideWip: prev.hideWip !== false, favOnly: !!prev.favOnly, yarnOnly: !!prev.yarnOnly, hideNope: prev.hideNope !== false, pack: prev.pack === undefined ? 20 : prev.pack, superMax: prev.superMax === undefined ? 3 : prev.superMax, supBase: 0, fx: null, queue: [], i: 0, likes: [], supers: [], nopes: [], undo: [], d: null, rank: [] };
  }
  /* Fil en stock : pour l'instant un simple repère à toucher sur la carte (clé carnet.patronMatch.stock).
     Quand le vrai stock de fils existera, il suffira de changer mtHasYarn pour qu'elle le consulte (nom du fil, grosseur, métrage…). */
  function mtYarnMap() { var o = load(MT + '.stock', {}); return o && typeof o === 'object' ? o : {}; }
  function mtHasYarn(p) { return !!mtYarnMap()[p.id]; }
  function mtSupLeft(m) { var mx = m.superMax === undefined ? 3 : m.superMax; return mx === 0 ? Infinity : Math.max(0, mx - (m.supers.length - (m.supBase || 0))); }
  function mtM() { if (!KX.match || typeof KX.match !== 'object') KX.match = mtNew(); return KX.match; }
  function mtSave() { keep(MT + '.session', KX.match); keep(MT + '.active', !!KX.matchOn); }
  function mtPat(id) { return S.patterns.find(function(p) { return p.id === id; }); }
  function mtStages(p) { var st = projectsOf(p.id).map(function(x) { return pjStageOf(x); }); return { done: st.indexOf('termine') >= 0, wip: st.indexOf('wip') >= 0, wait: st.indexOf('attente') >= 0 }; }
  function mtShuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mtNopes() { var o = load(MT + '.nopes', {}); return o && typeof o === 'object' ? o : {}; }
  function mtHasPdf(p) { return !!((p.source && p.source.pdf) || pdfs.has(p.id)); }
  function mtMeta(p) { return [realAuthor(p), p.f.garment].filter(Boolean).map(esc).join(' · '); }
  /* Patrons proposés selon les réglages ; « ignore » = ensemble d'identifiants à exclure. */
  function mtPool(m, ignore) {
    var nopes = mtNopes(), now = Date.now();
    return S.patterns.filter(function(p) {
      var st = mtStages(p);
      if (ignore && ignore.indexOf(p.id) >= 0) return false;
      if (m.hideDone && st.done) return false;
      if (m.hideWip && st.wip) return false;
      if (m.favOnly && !p.fav) return false;
      if (m.yarnOnly && !mtHasYarn(p)) return false;
      if (m.hideNope && nopes[p.id] && now - nopes[p.id] < MT_NOPE_MS) return false;
      if (m.folders.length && m.folders.indexOf(p.folder || '_') < 0) return false;
      if (m.garments.length && !m.garments.some(function(g) { return gkey(g) === gkey(p.f.garment); })) return false;
      return true;
    });
  }
  function mtFolderChips() {
    var out = [], n0 = S.patterns.filter(function(p) { return !p.folder; }).length;
    if (n0) out.push({ id: '_', name: 'À classer', n: n0 });
    S.folders.forEach(function(f) { var n = S.patterns.filter(function(p) { return p.folder === f.id; }).length; if (n) out.push({ id: f.id, name: f.name, n: n }); });
    return out;
  }
  function mtGarmentChips() {
    var map = {};
    S.patterns.forEach(function(p) { var g = String(p.f.garment || '').trim(); if (!g) return; var k = gkey(g); (map[k] = map[k] || { name: g, n: 0 }).n++; });
    return Object.keys(map).map(function(k) { return map[k]; }).sort(function(a, b) { return b.n - a.n || a.name.localeCompare(b.name, 'fr'); });
  }
  function mtStart() {
    var m = mtM(), ids = mtShuffle(mtPool(m).map(function(p) { return p.id; }));
    if (m.pack) ids = ids.slice(0, m.pack);
    m.queue = ids; m.i = 0; m.supBase = 0; m.fx = null; m.likes = []; m.supers = []; m.nopes = []; m.undo = []; m.d = null; m.rank = [];
    m.phase = ids.length ? 'swipe' : 'setup';
  }
  function mtMore() {
    var m = mtM(), ids = mtShuffle(mtPool(m, m.queue).map(function(p) { return p.id; }));
    if (m.pack) ids = ids.slice(0, m.pack);
    if (!ids.length) { toast('Plus aucun patron à proposer avec ces réglages.'); return false; }
    m.queue = m.queue.concat(ids); m.supBase = m.supers.length; m.phase = 'swipe'; return true;
  }
  function mtSkipGone(m) { while (m.i < m.queue.length && !mtPat(m.queue[m.i])) m.i++; }
  function mtCur(m, off) {
    var k = m.i, c = 0; off = off || 0;
    while (k < m.queue.length) { var p = mtPat(m.queue[k]); if (p) { if (c === off) return p; c++; } k++; }
    return null;
  }
  function mtMatches(m) { return m.supers.concat(m.likes).filter(function(id) { return !!mtPat(id); }); }
  function mtSfx(kind) {
    if (kind === 'undo' || kind === 'paper') return kxArchivePlaySound(kind);
    if (!kxArchiveSoundEnabled()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ctx = KX.audioContext || (KX.audioContext = new AC()); if (ctx.state === 'suspended') ctx.resume();
      var seq = { like: [[660, 0], [880, .07]], nope: [[300, 0], [220, .08]], maybe: [[520, 0]], super: [[523, 0], [659, .08], [784, .16], [1047, .24]], win: [[523, 0], [659, .1], [784, .2], [1047, .3], [784, .42], [1047, .52]] }[kind] || [[680, 0]];
      var big = kind === 'super' || kind === 'win', t0 = ctx.currentTime;
      seq.forEach(function(n) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + n[1];
        o.type = big ? 'square' : 'triangle'; o.frequency.setValueAtTime(n[0], t);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(big ? .03 : .05, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + .18);
      });
    } catch (_) { /* audio indisponible : le jeu reste utilisable */ }
  }
  function mtBuzz(pat) { try { if (navigator.vibrate) navigator.vibrate(pat); } catch (_) { /* pas de vibration sur cet appareil */ } }
  function mtSeen() { return !!load(MT + '.seen', false); }
  function mtDecide(kind) {
    var m = mtM(); mtSkipGone(m);
    var id = m.queue[m.i]; if (!id) { m.phase = 'review'; return; }
    m.maybe = m.maybe || {};
    if (!mtSeen()) keep(MT + '.seen', true);
    mtBuzz(kind === 'super' ? [12, 40, 12] : 12);
    if (kind === 'maybe' && !m.maybe[id]) {   // « plus tard » : la carte revient en fin de paquet, une seule fois
      m.undo.push({ k: 'maybe', id: id, at: m.i }); m.maybe[id] = 1; m.queue.splice(m.i, 1); m.queue.push(id);
      mtSkipGone(m); if (m.i >= m.queue.length) m.phase = 'review';
      return;
    }
    if (kind === 'maybe') kind = 'skip';        // déjà reporté une fois : on le laisse de côté, sans le compter comme un refus
    m.undo.push({ k: kind, id: id });
    if (kind === 'no') { m.nopes.push(id); var n = mtNopes(); n[id] = Date.now(); keep(MT + '.nopes', n); }
    else if (kind === 'super') m.supers.push(id); else if (kind === 'yes') m.likes.push(id);
    if (kind === 'super') m.fx = { k: 'super' }; else if (kind === 'yes') m.fx = { k: 'yes' };
    var nmNow = m.likes.length + m.supers.length;
    if (kind === 'yes' && [3, 5, 8, 12, 20, 30].indexOf(nmNow) >= 0) m.fx = { k: 'ms', t: nmNow + ' matchs !' };
    m.i++; mtSkipGone(m);
    if (m.i >= m.queue.length) m.phase = 'review';
  }
  function mtUndoSwipe() {
    var m = mtM(), u = m.undo.pop(); if (!u) return false;
    if (u.k === 'maybe') {
      var kq = m.queue.lastIndexOf(u.id); if (kq >= 0) m.queue.splice(kq, 1);
      m.queue.splice(u.at, 0, u.id); m.i = u.at; if (m.maybe) delete m.maybe[u.id];
      m.phase = 'swipe'; return true;
    }
    [m.likes, m.supers, m.nopes].forEach(function(a) { var k = a.lastIndexOf(u.id); if (k >= 0) a.splice(k, 1); });
    if (u.k === 'no') { var n = mtNopes(); delete n[u.id]; keep(MT + '.nopes', n); }
    var k2 = m.queue.indexOf(u.id); if (k2 >= 0) m.i = k2;
    m.phase = 'swipe'; return true;
  }
  /* ---- Duels : insertion dichotomique. Deux étages (super likes, puis matchs) classés chacun de leur côté. ---- */
  function mtEst(ns, nl) { var e = 0; [ns, nl].forEach(function(n) { for (var k = 1; k < n; k++) e += Math.ceil(Math.log(k + 1) / Math.LN2); }); return e; }
  function mtFinish(m) { m.rank = m.d.tiers.s.concat(m.d.tiers.l).filter(function(id) { return !!mtPat(id); }); m.phase = 'result'; m.how = 'duel'; m.fresh = true; mtBuzz([20, 50, 20]); keep(MT + '.ranking', { ids: m.rank.slice(), at: Date.now() }); }
  function mtDuelStart() {
    var m = mtM(), s = m.supers.filter(function(id) { return !!mtPat(id); }), l = m.likes.filter(function(id) { return !!mtPat(id); });
    var items = mtShuffle(s.map(function(id) { return { id: id, t: 's' }; }).concat(l.map(function(id) { return { id: id, t: 'l' }; })));
    m.d = { items: items, pos: 0, lo: 0, hi: 0, act: -1, tiers: { s: [], l: [] }, hist: [], est: mtEst(s.length, l.length) };
    m.phase = 'duel'; mtDuelAdvance();
  }
  function mtDuelAdvance() {
    var m = mtM(), d = m.d;
    while (d.pos < d.items.length) {
      var it = d.items[d.pos];
      if (!mtPat(it.id)) { d.pos++; d.act = -1; continue; }
      if (d.act !== d.pos) { d.tiers[it.t] = d.tiers[it.t].filter(function(x) { return !!mtPat(x); }); d.lo = 0; d.hi = d.tiers[it.t].length; d.act = d.pos; }
      var arr = d.tiers[it.t];
      if (!arr.length) { arr.push(it.id); d.pos++; d.act = -1; continue; }
      if (d.lo >= d.hi) { arr.splice(d.lo, 0, it.id); d.pos++; d.act = -1; continue; }
      return;
    }
    mtFinish(m);
  }
  function mtPair(m) {
    var d = m.d; if (!d || d.pos >= d.items.length) return null;
    var it = d.items[d.pos], arr = d.tiers[it.t], mid = (d.lo + d.hi) >> 1;
    return { cur: mtPat(it.id), piv: mtPat(arr[mid]), tier: it.t };
  }
  function mtDuelPick(choice) {
    var m = mtM(), d = m.d; if (!d || m.phase !== 'duel') return;
    mtBuzz(12);
    var it = d.items[d.pos], arr = d.tiers[it.t], mid = (d.lo + d.hi) >> 1;
    d.hist.push(JSON.stringify({ pos: d.pos, lo: d.lo, hi: d.hi, act: d.act, tiers: d.tiers }));
    if (choice === 'cur') d.hi = mid;
    else if (choice === 'piv') d.lo = mid + 1;
    else { arr.splice(mid + 1, 0, it.id); d.pos++; d.act = -1; }
    mtDuelAdvance();
  }
  function mtDuelUndo() {
    var m = mtM(), d = m.d; if (!d || !d.hist.length) return false;
    var s = JSON.parse(d.hist.pop()); d.pos = s.pos; d.lo = s.lo; d.hi = s.hi; d.act = s.act; d.tiers = s.tiers; m.phase = 'duel'; return true;
  }
  /* ---- Projets « En attente » depuis le classement ---- */
  function mtOpenProj(p) { return projectsOf(p.id).find(function(x) { return pjStageOf(x) !== 'termine'; }); }
  function mtMakeProj(p) { var ex = mtOpenProj(p); if (ex) return ex; return newProject({ name: p.title, patternId: p.id, stage: 'attente' }); }
  /* ---- Actions ---- */
  function kxMtAct(a, b, v) {
    var m = mtM();
    if (a === 'kxMtSuper' && m.phase === 'swipe' && mtSupLeft(m) <= 0) { var sb = document.querySelector('.mt-btn--super'); if (sb) { sb.classList.remove('is-shake'); void sb.offsetWidth; sb.classList.add('is-shake'); } mtBuzz([30, 40, 30]); toast('Plus de super like dans ce paquet : tu en retrouves avec le suivant.'); return; }
    if (/^kxMt(Yes|No|Super|Maybe)$/.test(a) && b && !KX.mtFlying && m.phase === 'swipe' && mtFly(a)) return;
    if (a === 'kxMtPick' && b && !KX.mtFlying && m.phase === 'duel' && mtFlyDuel(v)) return;
    if (a === 'kxMtOpen') {
      var old = load(MT + '.ranking', null);
      if ((v === 'rank' || v === 'gal') && old && old.ids && old.ids.length) { var sup0 = m.supers || []; KX.match = mtNew(m); KX.match.supers = sup0; KX.match.rank = old.ids.filter(function(id) { return !!mtPat(id); }); KX.match.phase = KX.match.rank.length ? (v === 'gal' ? 'gallery' : 'result') : 'setup'; KX.match.galF = 'all'; m = KX.match; }
      S.tab = 'lib'; S.fOpen = ''; KX.sortOn = false; KX.matchOn = true; kxArchiveSave('patterns', KX.sort, false);
      mtSave(); render(); window.scrollTo(0, 0); return;
    }
    if (a === 'kxMtQuit') { KX.matchOn = false; mtSave(); render(); window.scrollTo(0, 0); if (/^(swipe|duel|review)$/.test(m.phase)) toast('Progression gardée : reprends avec « ▶ Reprendre ».'); return; }
    if (a === 'kxMtSound') { keep('carnet.archiveBureau.sound.enabled', !kxArchiveSoundEnabled()); render(); return; }
    if (a === 'kxMtFolder' || a === 'kxMtGarment') { var key = a === 'kxMtFolder' ? 'folders' : 'garments', k = m[key].indexOf(v); if (k >= 0) m[key].splice(k, 1); else m[key].push(v); }
    else if (a === 'kxMtAll') { m.folders = []; m.garments = []; }
    else if (a === 'kxMtOpt') { if (/^(hideDone|hideWip|favOnly|yarnOnly|hideNope)$/.test(v)) m[v] = !m[v]; }
    else if (a === 'kxMtPack') m.pack = parseInt(v, 10) || 0;
    else if (a === 'kxMtStart') { if (!mtPool(m).length) { toast('Aucun patron avec ces réglages.'); return; } mtStart(); window.scrollTo(0, 0); }
    else if (a === 'kxMtFav') { var fp = mtPat(v); if (!fp) return; if (fp.fav) delete fp.fav; else fp.fav = true; persist(); toast(fp.fav ? 'Ajouté aux favoris ♥' : 'Retiré des favoris'); }
    else if (a === 'kxMtFavAll') { var fn = 0; mtMatches(m).forEach(function(id) { var q = mtPat(id); if (q && !q.fav) { q.fav = true; fn++; } }); persist(); toast(fn + ' patron' + (fn > 1 ? 's' : '') + ' ajouté' + (fn > 1 ? 's' : '') + ' aux favoris ♥'); }
    else if (a === 'kxMtDuelCancel') { m.d = null; m.phase = 'review'; window.scrollTo(0, 0); toast('Duels annulés : tes likes et super likes sont gardés.'); }
    else if (a === 'kxMtGallery') { m.phase = 'gallery'; m.galF = 'all'; m.galSelOn = false; m.galSel = []; window.scrollTo(0, 0); }
    else if (a === 'kxMtGalBack') { m.phase = (m.rank || []).length ? 'result' : 'setup'; window.scrollTo(0, 0); }
    else if (a === 'kxMtGalF') { m.galF = v === 'super' ? 'super' : 'all'; }
    else if (a === 'kxMtGalMode') { m.galSelOn = !m.galSelOn; m.galSel = []; }
    else if (a === 'kxMtGalSel') { m.galSel = m.galSel || []; var gk = m.galSel.indexOf(v); if (gk >= 0) m.galSel.splice(gk, 1); else m.galSel.push(v); }
    else if (a === 'kxMtGalAll') { var gi = mtGalIds(m); m.galSel = (m.galSel || []).length === gi.length ? [] : gi.slice(); }
    else if (a === 'kxMtGalFav') {
      var src = v === 'sel' ? (m.galSel || []) : mtGalIds(m), nn = 0;
      src.forEach(function(id) { var gp = mtPat(id); if (gp && !gp.fav) { gp.fav = true; nn++; } });
      persist(); m.galSelOn = false; m.galSel = []; toast(nn ? nn + ' patron' + (nn > 1 ? 's' : '') + ' ajouté' + (nn > 1 ? 's' : '') + ' aux favoris ♥' : 'Déjà tous en favoris ♥');
    }
    else if (a === 'kxMtYes') { mtDecide('yes'); mtSfx('like'); }
    else if (a === 'kxMtNo') { mtDecide('no'); mtSfx('nope'); }
    else if (a === 'kxMtSuper') { mtDecide('super'); mtSfx('super'); }
    else if (a === 'kxMtUndo') { if (m.phase === 'duel') mtDuelUndo(); else mtUndoSwipe(); kxArchivePlaySound('undo'); }
    else if (a === 'kxMtReview') { if (mtMatches(m).length || m.queue.length) m.phase = 'review'; window.scrollTo(0, 0); }
    else if (a === 'kxMtBack') { if (m.i < m.queue.length) m.phase = 'swipe'; else if (!mtMore()) return; }
    else if (a === 'kxMtMore') { if (!mtMore()) return; }
    else if (a === 'kxMtToggleSuper') { var is = m.supers.indexOf(v); if (is < 0 && mtSupLeft(m) <= 0) { toast('Plus de super like dans ce paquet : retire-en un d’abord.'); return; } if (is >= 0) { m.supers.splice(is, 1); m.likes.push(v); } else { var il = m.likes.indexOf(v); if (il >= 0) m.likes.splice(il, 1); m.supers.push(v); } }
    else if (a === 'kxMtDrop') { [m.likes, m.supers].forEach(function(arr) { var k3 = arr.indexOf(v); if (k3 >= 0) arr.splice(k3, 1); }); }
    else if (a === 'kxMtDuel') { mtDuelStart(); window.scrollTo(0, 0); kxArchivePlaySound('stamp'); }
    else if (a === 'kxMtPick') { mtDuelPick(v); mtSfx(m.phase === 'result' ? 'win' : 'paper'); if (m.phase === 'result') window.scrollTo(0, 0); }
    else if (a === 'kxMtMove') {
      var r = m.rank, ix = r.indexOf(v), dir = b && b.dataset ? b.dataset.d : '', jx = dir === 'u' ? ix - 1 : ix + 1;
      if (ix >= 0 && jx >= 0 && jx < r.length) { var tmp = r[ix]; r[ix] = r[jx]; r[jx] = tmp; keep(MT + '.ranking', { ids: r.slice(), at: Date.now() }); }
    }
    else if (a === 'kxMtProj') {
      var pp = mtPat(v); if (!pp) return;
      var ex = mtOpenProj(pp);
      if (ex) { S.curProj = ex.id; S.tab = 'pjd'; S.pjDel = false; mtSave(); render(); window.scrollTo(0, 0); return; }
      mtMakeProj(pp); toast('Projet créé, il est « En attente ».');
    }
    else if (a === 'kxMtTop3') {
      var made = 0; m.rank.slice(0, 3).forEach(function(id) { var q = mtPat(id); if (q && !mtOpenProj(q) && !mtStages(q).done) { mtMakeProj(q); made++; } });
      toast(made ? made + ' projet' + (made > 1 ? 's' : '') + ' « En attente » créé' + (made > 1 ? 's' : '') + '.' : 'Ils ont déjà tous un projet.');
    }
    else if (a === 'kxMtRedo') { var ids = m.rank.slice(); m.supers = m.supers.filter(function(id) { return ids.indexOf(id) >= 0; }); m.likes = m.likes.filter(function(id) { return ids.indexOf(id) >= 0; }); mtDuelStart(); window.scrollTo(0, 0); }
    else if (a === 'kxMtNew') { KX.match = mtNew(m); window.scrollTo(0, 0); }
    else if (a === 'kxMtMaybe') { mtDecide('maybe'); mtSfx('maybe'); }
    else if (a === 'kxMtKeepSupers') { m.likes = []; }
    else if (a === 'kxMtRandom') {
      var sp = m.supers.filter(function(id) { return !!mtPat(id); }), lk = m.likes.filter(function(id) { return !!mtPat(id); }), all = sp.concat(lk);
      if (all.length < 2) return;
      var pick = all[Math.floor(Math.random() * all.length)];
      m.rank = [pick].concat(mtShuffle(sp.filter(function(id) { return id !== pick; })), mtShuffle(lk.filter(function(id) { return id !== pick; })));
      m.phase = 'result'; m.how = 'random'; m.fresh = true; m.d = null; keep(MT + '.ranking', { ids: m.rank.slice(), at: Date.now() }); mtBuzz([20, 50, 20]); mtSfx('win'); window.scrollTo(0, 0);
    }
    else if (a === 'kxMtCopy') {
      var txt = m.rank.map(function(id, k) { var q = mtPat(id); if (!q) return ''; var au = realAuthor(q); return (k + 1) + '. ' + q.title + (au ? ' (' + au + ')' : ''); }).filter(Boolean).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function() { toast('Liste copiée.'); }).catch(function() { toast('Copie impossible ici.'); });
      else toast('Copie impossible ici.');
      return;
    }
    else if (a === 'kxMtSup') m.superMax = v === '0' ? 0 : (parseInt(v, 10) || 3);
    else if (a === 'kxMtInfo') { var cd = document.querySelector('[data-mt]'); if (cd) cd.classList.toggle('is-back'); return; }
    else if (a === 'kxMtYarn') {
      var ym = mtYarnMap(), on = !ym[v]; if (on) ym[v] = 1; else delete ym[v]; keep(MT + '.stock', ym);
      var cd2 = document.querySelector('[data-mt]'); if (cd2) { cd2.classList.toggle('has-yarn', on); var yb = cd2.querySelector('.mt-yarn'); if (yb) yb.setAttribute('aria-pressed', on ? 'true' : 'false'); }
      mtBuzz(10); toast(on ? 'Noté : tu as le fil 🧶' : 'Fil retiré.'); return;
    }
    else return;
    mtSave(); render();
  }
  /* Envol de la carte (boutons et clavier) : même mouvement que le glisser. */
  function mtFly(a) {
    var c = document.querySelector('[data-mt]'); if (!c || KX.mtFlying) return false;
    var kind = a === 'kxMtYes' ? 'yes' : a === 'kxMtNo' ? 'no' : a === 'kxMtMaybe' ? 'maybe' : 'super', W = Math.max(window.innerWidth, 400), H = Math.max(window.innerHeight, 600);
    var tr = { yes: 'translate(' + W + 'px,-20px) rotate(14deg)', no: 'translate(' + -W + 'px,-20px) rotate(-14deg)', super: 'translate(0,' + -H + 'px) scale(1.05)', maybe: 'translate(0,' + H + 'px) scale(.9)' };
    KX.mtFlying = true; c.classList.add('is-out'); c.style.transform = tr[kind];
    c.style.setProperty({ yes: '--sw-yes', no: '--sw-no', super: '--sw-up', maybe: '--sw-down' }[kind], 1); c.style.opacity = '0';
    setTimeout(function() { KX.mtFlying = false; kxMtAct(a, null); }, 200);
    return true;
  }
  function mtFlyDuel(choice) {
    if (choice === 'tie') return false;
    var w = document.querySelector('[data-mtc="' + choice + '"]'), l = document.querySelector('[data-mtc="' + (choice === 'cur' ? 'piv' : 'cur') + '"]');
    if (!w || KX.mtFlying) return false;
    KX.mtFlying = true; w.classList.add('is-win'); if (l) l.classList.add('is-lose');
    setTimeout(function() { KX.mtFlying = false; kxMtAct('kxMtPick', null, choice); }, 240);
    return true;
  }
  /* ---- Vues ---- */
  function mtBar(o) {
    var snd = kxArchiveSoundEnabled();
    var ib = function(act, lab, glyph, extra) { return '<button type="button" class="dos-btn dos-gbar__btn" data-act="' + act + '" aria-label="' + esc(lab) + '" title="' + esc(lab) + '"' + (extra || '') + '>' + glyph + '</button>'; };
    return '<div class="dos-gbar mt-bar">' + ib('kxMtQuit', 'Retour à la bibliothèque', '←') +
      '<div class="dos-gbar__prog" role="status"><b>' + o.title + '</b>' + (o.pct !== undefined ? '<span class="dos-gbar__bar"><i style="width:' + Math.round(o.pct) + '%"></i></span>' : '') + '</div>' +
      (o.score || '') + (o.undo ? ib('kxMtUndo', o.undoLabel || 'Annuler le dernier', '↶') : '') + ib('kxMtSound', 'Son : ' + (snd ? 'activé' : 'désactivé'), snd ? '🔊' : '🔇', ' aria-pressed="' + snd + '"') + '</div>';
  }
  function mtChip(act, v, on, label, n) {
    return '<button type="button" class="dos-chipbtn' + (on ? ' is-on' : '') + '" data-act="' + act + '" data-v="' + esc(v) + '" aria-pressed="' + !!on + '">' + label + (n !== undefined ? ' <small>' + n + '</small>' : '') + '</button>';
  }
  function mtViewSetup(m) {
    var pool = mtPool(m), n = pool.length, shown = m.pack ? Math.min(n, m.pack) : n, fl = mtFolderChips(), gl = mtGarmentChips();
    var hiddenNope = mtPool(Object.assign({}, m, { hideNope: false })).length - n, old = load(MT + '.ranking', null);
    var nYarn = S.patterns.filter(mtHasYarn).length, sm = m.superMax === undefined ? 3 : m.superMax;
    var sec = function(t, body) { return '<section class="mt-sec"><h2 class="mt-h">' + t + '</h2>' + body + '</section>'; };
    var seg = function(act, cur, arr, lab) { return '<div class="dos-seg" role="group" aria-label="' + lab + '">' + arr.map(function(x) { return '<button type="button" data-act="' + act + '" data-v="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
    var anyFilter = m.folders.length || m.garments.length;
    if (!S.patterns.length) return '<div class="mt mt--setup">' + mtBar({ title: 'Patron Match' }) + '<div class="mt-hero"><h1 class="mt-title">Patron Match</h1><p class="dos-muted">Ajoute d’abord quelques patrons à ta bibliothèque, puis reviens swiper.</p></div></div>';
    return '<div class="mt mt--setup">' + mtBar({ title: 'Patron Match' }) +
      '<div class="mt-hero"><span class="mt-hero__ico" aria-hidden="true">💘</span><h1 class="mt-title">Patron Match</h1><p class="mt-lead">Pas d’idée ? Swipe tes patrons, garde ceux qui te font envie, puis classe-les en duels : tu sauras quoi tricoter en premier.</p></div>' +
      (fl.length ? sec('Quels dossiers ?', '<div class="mt-chips">' + mtChip('kxMtAll', '', !anyFilter, 'Tout') + fl.map(function(f) { return mtChip('kxMtFolder', f.id, m.folders.indexOf(f.id) >= 0, esc(f.name), f.n); }).join('') + '</div>') : '') +
      (gl.length ? sec('Quelle pièce ?', '<div class="mt-chips">' + gl.map(function(g) { return mtChip('kxMtGarment', g.name, m.garments.some(function(x) { return gkey(x) === gkey(g.name); }), esc(g.name), g.n); }).join('') + '</div>') : '') +
      sec('Filtres', '<div class="mt-chips">' + mtChip('kxMtOpt', 'hideDone', m.hideDone, 'Pas déjà tricotés') + mtChip('kxMtOpt', 'hideWip', m.hideWip, 'Pas déjà en cours') + mtChip('kxMtOpt', 'favOnly', m.favOnly, '★ Favoris seulement') + mtChip('kxMtOpt', 'yarnOnly', m.yarnOnly, '🧶 J’ai déjà le fil', nYarn) + mtChip('kxMtOpt', 'hideNope', m.hideNope, 'Cacher mes refus récents' + (m.hideNope && hiddenNope ? ' (' + hiddenNope + ')' : '')) + '</div><p class="mt-hint">Sur chaque carte, touche 🧶 quand tu as le fil. Plus tard, ça viendra de ton stock de fils.</p>') +
      sec('Taille du paquet', seg('kxMtPack', m.pack, [[20, '20'], [40, '40'], [0, 'Tous']], 'Taille du paquet')) +
      sec('Super likes ★ par paquet', seg('kxMtSup', sm, [[3, '3'], [5, '5'], [0, '∞']], 'Super likes par paquet') + '<p class="mt-hint">Peu de ★ = ils comptent vraiment : ils passeront devant tous les autres.</p>') +
      (old && old.ids && old.ids.length ? '<div class="mt-cta"><button type="button" class="dos-btn" data-act="kxMtOpen" data-v="rank">Revoir mon dernier classement</button></div>' : '') +
      '<div class="mt-dock"><button type="button" class="dos-btn dos-btn--primary mt-cta__btn" data-act="kxMtStart" data-focus="1"' + (n ? '' : ' disabled') + '>' + (n ? 'Commencer · ' + shown + ' patron' + (shown > 1 ? 's' : '') : 'Aucun patron avec ces réglages') + '</button></div></div>';
  }
  function mtImgHtml(id, alt) {
    var url = getBlobUrl(id);
    if (url) return '<img alt="' + esc(alt) + '" src="' + esc(url) + '" loading="lazy" decoding="async">';
    return '<img alt="' + esc(alt) + '" loading="lazy" decoding="async" data-blob-id="' + esc(id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">';
  }
  /* Couverture + photos du résultat tricoté (5 au plus) : on les feuillette en touchant les bords de la carte. */
  function mtPhotoIds(p) { var ids = []; if (p.thumb) ids.push(p.thumb); (p.photos || []).forEach(function(ph) { if (ph && ph.id && ph.kind === 'fini' && ids.indexOf(ph.id) < 0) ids.push(ph.id); }); return ids.slice(0, 5); }
  function mtPhoto(el, d) {
    var ph = el.querySelectorAll('.mt-ph'), bars = el.querySelectorAll('.mt-bars i'), k = 0;
    ph.forEach(function(x, i) { if (x.classList.contains('is-on')) k = i; });
    var nk = (k + d + ph.length) % ph.length;
    ph.forEach(function(x, i) { x.classList.toggle('is-on', i === nk); }); bars.forEach(function(x, i) { x.classList.toggle('is-on', i === nk); });
  }
  function mtBackHtml(p) {
    var rows = [['yarn_name', 'Fil'], ['yarn_fiber', 'Composition'], ['yarn_weight', 'Grosseur'], ['needle_mm', 'Aiguilles'], ['sizes', 'Tailles'], ['season', 'Saison'], ['construction', 'Construction'], ['neckline', 'Encolure'], ['sleeves', 'Manches'], ['length', 'Longueur']], out = [];
    rows.forEach(function(r) {
      var v = p.f[r[0]]; if (v === undefined || v === null || typeof v === 'object') return;
      v = String(v).trim(); if (!v) return;
      if (r[0] === 'needle_mm' && /^[\d.,\s\/-]+$/.test(v)) v += ' mm';
      out.push('<dt>' + r[1] + '</dt><dd>' + esc(v.length > 70 ? v.slice(0, 68) + '…' : v) + '</dd>');
    });
    return '<span class="mt-card__back" aria-hidden="true"><b>' + esc(p.title) + '</b>' + (out.length ? '<dl>' + out.slice(0, 8).join('') + '</dl>' : '<span class="mt-back__none">Pas encore de détails pour ce patron.' + (mtHasPdf(p) ? ' Ouvre le PDF avec 👁.' : '') + '</span>') + '<small>Touche la carte pour revenir</small></span>';
  }
  function mtCardHtml(p, behind, wiggle) {
    if (behind) return '<div class="mt-card mt-card--behind' + (behind === 2 ? ' mt-card--b2' : '') + '" aria-hidden="true"><span class="mt-card__img">' + coverImgHtml(p, '') + '</span></div>';
    var st = mtStages(p), chips = [], ids = mtPhotoIds(p), yarn = mtHasYarn(p), multi = ids.length > 1;
    if (p.f.difficulty) chips.push(esc(p.f.difficulty));
    if (p.f.yarn_weight) chips.push(esc(p.f.yarn_weight));
    if (st.wait) chips.push('Déjà en attente');
    var img = multi ? '<span class="mt-card__img">' + ids.map(function(id, i) { return '<span class="mt-ph' + (i ? '' : ' is-on') + '">' + mtImgHtml(id, p.title) + '</span>'; }).join('') + '</span><span class="mt-bars" aria-hidden="true">' + ids.map(function(id, i) { return '<i' + (i ? '' : ' class="is-on"') + '></i>'; }).join('') + '</span>' : '<span class="mt-card__img">' + coverImgHtml(p, p.title) + '</span>';
    return '<div class="mt-card' + (wiggle ? ' mt-wiggle' : '') + (yarn ? ' has-yarn' : '') + '" data-mt="1" data-ph="' + (multi ? ids.length : 0) + '" tabindex="0" role="group" aria-label="' + esc(p.title) + '. Flèche droite : oui. Flèche gauche : non. Flèche haut : super like. Flèche bas : plus tard. Entrée : détails.">' + img +
      '<span class="mt-tag mt-tag--yes" aria-hidden="true">OUI !</span><span class="mt-tag mt-tag--no" aria-hidden="true">NON</span><span class="mt-tag mt-tag--up" aria-hidden="true">★ SUPER LIKE</span><span class="mt-tag mt-tag--down" aria-hidden="true">PLUS TARD</span>' +
      (p.fav ? '<span class="mt-fav" title="Dans mes favoris">★</span>' : '') +
      '<span class="mt-tools">' + (mtHasPdf(p) ? '<button type="button" class="mt-peek" data-nodrag="1" data-act="viewPdf" data-id="' + esc(p.id) + '" aria-label="Voir le PDF" title="Voir le PDF">👁</button>' : '') +
      '<button type="button" class="mt-tool mt-info" data-nodrag="1" data-act="kxMtInfo" aria-label="Voir les détails" title="Détails">i</button>' +
      '<button type="button" class="mt-tool mt-yarn" data-nodrag="1" data-act="kxMtYarn" data-v="' + esc(p.id) + '" aria-pressed="' + yarn + '" aria-label="J’ai le fil" title="J’ai le fil">🧶</button></span>' +
      '<span class="mt-card__cap"><b>' + esc(p.title) + '</b>' + (mtMeta(p) ? '<small>' + mtMeta(p) + '</small>' : '') + '<span class="mt-facts">' + chips.map(function(c) { return '<i>' + c + '</i>'; }).join('') + '<i class="mt-yc">🧶 J’ai le fil</i></span></span>' + mtBackHtml(p) + '</div>';
  }
  function mtFxHtml(fx) {
    var h = '', i;
    if (fx.k === 'yes') { for (i = 0; i < 7; i++) h += '<i style="--x:' + (((i * 41 + 13) % 70) - 35) + 'px;--d:' + (i * .06).toFixed(2) + 's">♥</i>'; return '<div class="mt-fx mt-fx--yes" aria-hidden="true">' + h + '</div>'; }
    if (fx.k === 'super') { for (i = 0; i < 10; i++) h += '<i style="--a:' + (i * 36) + 'deg;--d:' + (i * .03).toFixed(2) + 's">✦</i>'; return '<div class="mt-fx mt-fx--super" aria-hidden="true"><span class="mt-fx__rays"></span>' + h + '<b>★</b><em>SUPER LIKE !</em></div>'; }
    if (fx.k === 'ms') return '<div class="mt-fx mt-fx--ms" aria-hidden="true"><em>' + esc(fx.t) + '</em></div>';
    return '';
  }
  function mtViewSwipe(m) {
    var p = mtCur(m), nx = mtCur(m, 1), nx2 = mtCur(m, 2), total = m.queue.length, nm = m.likes.length + m.supers.length, first = !mtSeen(), left = mtSupLeft(m), fx = m.fx, fin = isFinite(left); m.fx = null;
    var score = '<span class="dos-gbar__score" aria-label="' + nm + ' matchs">♥ ' + nm + '</span>', recent = [];
    m.undo.forEach(function(u) { if ((u.k === 'yes' || u.k === 'super') && recent.indexOf(u.id) < 0 && mtPat(u.id)) recent.push(u.id); });
    recent = recent.slice(-5);
    var tray = nm ? '<div class="mt-tray"><span class="mt-tray__th" aria-hidden="true">' + recent.map(function(id) { return '<i class="' + (m.supers.indexOf(id) >= 0 ? 'is-super' : '') + '">' + coverImgHtml(mtPat(id), '') + '</i>'; }).join('') + '</span><button type="button" class="dos-btn dos-btn--sm mt-foot__btn' + (nm >= 6 ? ' is-ready' : '') + '" data-act="kxMtReview">Mes matchs (' + nm + ') →</button></div>' : '<div class="mt-foot"><span class="mt-hint">← non · oui → · ↑ ★ · ↓ plus tard</span></div>';
    return '<div class="mt mt--play">' + mtBar({ title: (m.i + 1) + ' / ' + total, pct: 100 * m.i / Math.max(1, total), score: score }) +
      '<div class="mt-stage"><div class="mt-deck">' + (nx2 ? mtCardHtml(nx2, 2) : '') + (nx ? mtCardHtml(nx, 1) : '') + mtCardHtml(p, false, first) + (first ? '<span class="mt-coach" aria-hidden="true">Glisse la carte · ↑ super like · touche = détails</span>' : '') + '</div>' + (fx ? mtFxHtml(fx) : '') + '</div>' +
      '<div class="mt-actions" role="group" aria-label="Choix">' +
      '<button type="button" class="mt-btn mt-btn--small mt-btn--rewind" data-act="kxMtUndo" aria-label="Revenir en arrière"' + (m.undo.length ? '' : ' disabled') + '>↶</button>' +
      '<button type="button" class="mt-btn mt-btn--no" data-act="kxMtNo" aria-label="Non, pas pour moi">✕</button>' +
      '<button type="button" class="mt-btn mt-btn--super' + (left > 0 ? '' : ' is-empty') + '" data-act="kxMtSuper" aria-label="Super like' + (fin ? ', ' + left + ' restant' + (left > 1 ? 's' : '') : '') + '">★' + (fin ? '<b class="mt-btn__n">' + left + '</b>' : '') + '</button>' +
      '<button type="button" class="mt-btn mt-btn--yes" data-act="kxMtYes" data-focus="1" aria-label="Oui, match !">♥</button>' +
      '<button type="button" class="mt-btn mt-btn--small mt-btn--maybe" data-act="kxMtMaybe" aria-label="Peut-être, plus tard">?</button></div>' + tray + '</div>';
  }
  function mtViewReview(m) {
    var ids = mtMatches(m), nS = m.supers.filter(function(id) { return !!mtPat(id); }).length, nL = ids.length - nS, est = mtEst(nS, nL), more = m.i >= m.queue.length;
    var tiles = ids.map(function(id) {
      var p = mtPat(id), sup = m.supers.indexOf(id) >= 0;
      return '<li class="mt-tile' + (sup ? ' is-super' : '') + '"><button type="button" class="mt-tile__img" data-act="viewPdf" data-id="' + esc(id) + '" aria-label="Ouvrir le PDF : ' + esc(p.title) + '">' + coverImgHtml(p, p.title) + '</button>' + (mtHasYarn(p) ? '<span class="mt-tile__yarn" title="J’ai le fil">🧶</span>' : '') +
        '<button type="button" class="mt-tile__b mt-tile__star" data-act="kxMtToggleSuper" data-v="' + esc(id) + '" aria-pressed="' + sup + '" aria-label="' + (sup ? 'Retirer le super like' : 'Passer en super like') + '">★</button>' +
        '<button type="button" class="mt-tile__b mt-tile__x" data-act="kxMtDrop" data-v="' + esc(id) + '" aria-label="Retirer des matchs">✕</button>' +
        '<button type="button" class="mt-tile__b mt-tile__fav" data-act="kxMtFav" data-v="' + esc(id) + '" aria-pressed="' + !!p.fav + '" aria-label="' + (p.fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' + (p.fav ? '♥' : '♡') + '</button>' +
        '<span class="mt-tile__t">' + esc(p.title) + '</span></li>';
    }).join('');
    return '<div class="mt mt--review">' + mtBar({ title: 'Mes matchs · ' + ids.length, undo: m.undo.length > 0, undoLabel: 'Revenir au dernier patron' }) +
      (ids.length ? '<p class="mt-lead">Touche l’image pour ouvrir le PDF, ★ pour un super like (il passera devant), ✕ pour le retirer.</p><ul class="mt-tiles">' + tiles + '</ul>' : '<p class="mt-lead">Aucun match pour l’instant. Reviens swiper !</p>') +
      '<div class="mt-cta">' + (ids.length > 1 ? '<button type="button" class="dos-btn" data-act="kxMtRandom">🎲 Tirer au sort parmi mes matchs</button>' : '') + (ids.some(function(id) { return !mtPat(id).fav; }) ? '<button type="button" class="dos-btn" data-act="kxMtFavAll">♥ Tout mettre en favoris (' + ids.filter(function(id) { return !mtPat(id).fav; }).length + ')</button>' : '') + (nS >= 2 && nL >= 3 && est > 14 ? '<button type="button" class="dos-btn" data-act="kxMtKeepSupers">Garder seulement mes ' + nS + ' super likes (plus rapide)</button>' : '') + '<button type="button" class="dos-btn" data-act="kxMtBack">' + (more ? 'Encore un paquet' : 'Continuer à swiper') + '</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxMtNew">Nouveau paquet (réglages)</button></div>' +
      (ids.length ? '<div class="mt-dock"><button type="button" class="dos-btn dos-btn--primary mt-cta__btn" data-act="kxMtDuel" data-focus="1">' + (ids.length > 1 ? 'Lancer les duels ⚔ · ≈ ' + est + ' max.' : 'Voir mon résultat') + '</button></div>' : '') + '</div>';
  }
  function mtDuelCard(p, role, side) {
    var meta = mtMeta(p);
    return '<button type="button" class="mt-duel__card" data-act="kxMtPick" data-v="' + role + '" data-mtc="' + role + '" data-side="' + side + '" aria-label="Je tricote en premier : ' + esc(p.title) + '"><span class="mt-duel__img">' + coverImgHtml(p, p.title) + '</span><span class="mt-tag mt-tag--yes" aria-hidden="true">CELUI-LÀ !</span><span class="mt-duel__cap"><b>' + esc(p.title) + '</b>' + (meta ? '<small>' + meta + '</small>' : '') + '</span></button>';
  }
  function mtViewDuel(m) {
    var d = m.d, pr = mtPair(m); if (!pr || !pr.cur || !pr.piv) { mtDuelAdvance(); if (m.phase === 'result') return mtViewResult(m); pr = mtPair(m); if (!pr || !pr.cur || !pr.piv) return '<div class="mt">' + mtBar({ title: 'Duels' }) + '<p class="mt-lead">Un patron a disparu de la bibliothèque.</p><div class="mt-cta"><button type="button" class="dos-btn" data-act="kxMtNew">Nouveau paquet</button></div></div>'; }
    var n = d.hist.length, flip = n % 2 === 1, L = flip ? ['piv', pr.piv] : ['cur', pr.cur], R = flip ? ['cur', pr.cur] : ['piv', pr.piv];
    return '<div class="mt mt--duel">' + mtBar({ title: 'Duel ' + (n + 1) + ' · ' + d.est + ' max.', pct: 100 * n / Math.max(1, d.est), undo: n > 0 }) +
      '<h2 class="mt-q">Lequel tu tricotes en premier ?</h2>' + (pr.tier === 's' ? '<p class="mt-tier">★ Parmi tes super likes</p>' : '') +
      '<div class="mt-arena" data-mtduel="1" data-left="' + L[0] + '" data-right="' + R[0] + '">' + mtDuelCard(L[1], L[0], 'l') + '<span class="mt-vs" aria-hidden="true">VS</span>' + mtDuelCard(R[1], R[0], 'r') + '</div>' +
      '<div class="mt-cta"><button type="button" class="dos-btn" data-act="kxMtPick" data-v="tie">Égalité · je ne sais pas</button><button type="button" class="dos-btn" data-act="kxMtDuelCancel">✕ Annuler les duels (je garde mes matchs)</button><span class="mt-hint">Touche ou glisse vers celui que tu veux · ← →</span></div></div>';
  }
  function mtViewResult(m) {
    var fx = m.fresh; m.fresh = false;
    var ids = m.rank.filter(function(id) { return !!mtPat(id); }), missing = ids.slice(0, 3).some(function(id) { var q = mtPat(id); return !mtOpenProj(q) && !mtStages(q).done; });
    var rows = ids.map(function(id, k) {
      var p = mtPat(id), st = mtStages(p), ex = mtOpenProj(p), meta = mtMeta(p), top = k < 3;
      var tag = (st.done ? '<span class="dos-tag">Terminé</span>' : st.wip ? '<span class="dos-tag">En cours</span>' : '') + (mtHasYarn(p) ? '<span class="dos-tag mt-tag-yarn">🧶 J’ai le fil</span>' : '');
      var pj = st.done ? '' : '<button type="button" class="dos-btn dos-btn--sm mt-rank__pj" data-act="kxMtProj" data-v="' + esc(id) + '">' + (ex ? 'Voir le projet' : '＋ Projet') + '</button>';
      return '<li class="mt-rank mt-rank--' + (top ? k + 1 : 'n') + '" style="--i:' + Math.min(ids.length - 1 - k, 8) + '"><span class="mt-rank__n" aria-label="Rang ' + (k + 1) + '">' + (k === 0 ? '<i aria-hidden="true">👑</i>' : '') + (k + 1) + '</span>' +
        '<span class="mt-rank__img">' + coverImgHtml(p, p.title) + '</span>' +
        '<span class="mt-rank__txt">' + (k === 0 ? '<span class="mt-rank__lab">À tricoter en premier</span>' : '') + '<b>' + esc(p.title) + '</b>' + (meta ? '<small>' + meta + '</small>' : '') + '<span class="mt-rank__acts">' + tag + pj + '</span></span>' +
        '<span class="mt-rank__mv"><button type="button" class="dos-btn dos-btn--sm" data-act="kxMtMove" data-v="' + esc(id) + '" data-d="u"' + (k === 0 ? ' disabled' : '') + ' aria-label="Monter">↑</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxMtMove" data-v="' + esc(id) + '" data-d="d"' + (k === ids.length - 1 ? ' disabled' : '') + ' aria-label="Descendre">↓</button></span></li>';
    }).join('');
    return '<div class="mt mt--result">' + mtBar({ title: 'Mon classement' }) + (fx ? mtConfetti() : '') +
      '<div class="mt-hero mt-hero--sm"><h1 class="mt-title">Mon classement</h1><p class="mt-lead">' + (m.how === 'random' ? 'Le hasard a choisi ton premier patron. Les suivants sont dans le désordre.' : 'Dans l’ordre où tu as envie de les tricoter. Enregistré : tu le retrouves dans ta bibliothèque.') + '</p></div>' +
      (ids.length ? '<ol class="mt-ranks' + (fx ? ' is-reveal' : '') + '">' + rows + '</ol>' : '<p class="mt-lead">Rien à classer.</p>') +
      '<div class="mt-cta">' + (missing ? '<button type="button" class="dos-btn dos-btn--primary mt-cta__btn" data-act="kxMtTop3">Créer les projets « En attente » du top 3</button>' : '') +
      (ids.length > 1 ? '<button type="button" class="dos-btn" data-act="kxMtRedo">Refaire les duels</button>' : '') +
      (ids.length ? '<button type="button" class="dos-btn dos-btn--primary" data-act="kxMtGallery">🖼 Ma galerie</button><button type="button" class="dos-btn" data-act="kxMtCopy">Copier la liste</button>' : '') + '<button type="button" class="dos-btn" data-act="kxMtNew">Nouveau paquet</button></div></div>';
  }
  function mtGalIds(m) { var sup = m.supers || [], ids = (m.rank || []).filter(function(id) { return !!mtPat(id); }); return m.galF === 'super' ? ids.filter(function(id) { return sup.indexOf(id) >= 0; }) : ids; }
  function mtViewGallery(m) {
    var all = (m.rank || []).filter(function(id) { return !!mtPat(id); }), sup = m.supers || [], ids = mtGalIds(m), sel = m.galSel || [], on = !!m.galSelOn;
    var nSup = all.filter(function(id) { return sup.indexOf(id) >= 0; }).length, nFav = ids.filter(function(id) { return !mtPat(id).fav; }).length;
    var cells = ids.map(function(id) {
      var p = mtPat(id), isS = sup.indexOf(id) >= 0, ck = sel.indexOf(id) >= 0, pdf = mtHasPdf(p);
      var act = on ? 'data-act="kxMtGalSel" data-v="' + esc(id) + '"' : pdf ? 'data-act="viewPdf" data-id="' + esc(id) + '"' : 'data-act="open" data-id="' + esc(id) + '"';
      return '<div class="mt-gal__it' + (ck ? ' is-sel' : '') + '"><button type="button" class="mt-gal__img" ' + act + ' aria-label="' + esc(p.title) + '">' + coverImgHtml(p, p.title) +
        (isS ? '<span class="mt-gal__b mt-gal__b--s" aria-label="Super match">⭐</span>' : '') + (p.fav ? '<span class="mt-gal__b mt-gal__b--f" aria-label="Favori">♥</span>' : '') + (on ? '<span class="mt-gal__ck">' + (ck ? '✓' : '') + '</span>' : '') + '</button>' +
        '<div class="mt-gal__cap"><b>' + esc(p.title) + '</b>' + (on ? '' : '<button type="button" class="dos-btn dos-btn--sm" data-act="open" data-id="' + esc(id) + '" aria-label="Ouvrir la fiche">ⓘ</button>') + '</div></div>';
    }).join('');
    var tools = on ? '<button type="button" class="dos-btn" data-act="kxMtGalAll">Tout cocher</button><button type="button" class="dos-btn dos-btn--primary"' + (sel.length ? '' : ' disabled') + ' data-act="kxMtGalFav" data-v="sel">♥ Ajouter ' + sel.length + ' aux favoris</button><button type="button" class="dos-btn" data-act="kxMtGalMode">Annuler</button>'
      : '<button type="button" class="dos-btn" data-act="kxMtGalMode">☑ Choisir</button><button type="button" class="dos-btn dos-btn--primary"' + (nFav ? '' : ' disabled') + ' data-act="kxMtGalFav" data-v="all">♥ Tout ajouter aux favoris' + (nFav ? ' (' + nFav + ')' : ' ✓') + '</button>';
    return '<div class="mt mt--gal">' + mtBar({ title: 'Ma galerie' }) +
      '<div class="mt-hero mt-hero--sm"><h1 class="mt-title">Ma galerie</h1><p class="mt-lead">Touche une image pour ouvrir le PDF' + (on ? ' (en mode « choisir », elle se coche)' : '') + '. ⓘ ouvre la fiche.</p></div>' +
      '<div class="mt-chips">' + mtChip('kxMtGalF', 'all', m.galF !== 'super', 'Tous', all.length) + (nSup ? mtChip('kxMtGalF', 'super', m.galF === 'super', '⭐ Super matchs', nSup) : '') + '</div>' +
      (ids.length ? '<div class="mt-gal">' + cells + '</div>' : '<p class="mt-lead">Rien à afficher.</p>') +
      '<div class="mt-gal__bar">' + tools + '</div><div class="mt-cta"><button type="button" class="dos-btn" data-act="kxMtGalBack">‹ Retour au classement</button></div></div>';
  }
  function mtConfetti() {
    var cols = ['--pink', '--yellow', '--blue', '--green'], h = '';
    for (var i = 0; i < 28; i++) h += '<i style="left:' + ((i * 37 + 11) % 100) + '%;--d:' + ((i % 9) * .11).toFixed(2) + 's;--t:' + (1.8 + (i % 5) * .25).toFixed(2) + 's;--r:' + ((i * 53) % 360) + 'deg;--c:var(' + cols[i % 4] + ')"></i>';
    return '<div class="mt-confetti" aria-hidden="true">' + h + '</div>';
  }
  function viewMatchGame() {
    var m = mtM(), ph = m.phase;
    if (ph === 'swipe') { mtSkipGone(m); if (m.i >= m.queue.length) { m.phase = ph = 'review'; mtSave(); } }
    if (ph !== 'swipe') m.fx = null;
    return ph === 'swipe' ? mtViewSwipe(m) : ph === 'review' ? mtViewReview(m) : ph === 'duel' && m.d ? mtViewDuel(m) : ph === 'result' ? mtViewResult(m) : ph === 'gallery' ? mtViewGallery(m) : mtViewSetup(m);
  }
  /* Petite carte dans la Bibliothèque : le prochain patron du dernier classement (hors terminés et en cours). */
  function mtResumeHtml() { var m = KX.match; if (!m || !/^(swipe|duel|review)$/.test(m.phase) || !(m.queue || []).length) return ''; return '<button type="button" class="dos-btn dos-btn--primary mt-resume" data-act="kxMtOpen">▶ Reprendre mon ' + (m.phase === 'duel' ? 'duel' : 'tri') + ' Patron Match</button>'; }
  function mtLibCardHtml() {
    var rs = mtResumeHtml(), r = load(MT + '.ranking', null); if (!r || !r.ids || !r.ids.length) return rs;
    rs += '<button type="button" class="dos-btn mt-galentry" data-act="kxMtOpen" data-v="gal">🖼 Ma galerie Patron Match</button>';
    var ps = r.ids.map(mtPat).filter(function(p) { if (!p) return false; var st = mtStages(p); return !st.done && !st.wip; }).slice(0, 3);
    if (!ps.length) return rs;
    return rs + '<button type="button" class="dos-panel mt-libcard" data-act="kxMtOpen" data-v="rank"><span class="mt-libcard__thumbs" aria-hidden="true">' + ps.map(function(p) { return '<span>' + coverImgHtml(p, '') + '</span>'; }).join('') + '</span><span class="mt-libcard__txt"><small class="dos-muted">PROCHAIN À TRICOTER</small><b>' + esc(ps[0].title) + '</b></span><span class="mt-libcard__go" aria-hidden="true">›</span></button>';
  }
  /* Glisser la carte (↑ → ← ↓) et glisser entre deux patrons en duel ; toucher la carte = photos (bords) ou détails ; clavier ; capture du pointeur seulement une fois le geste engagé, pour que les simples appuis restent des clics. */
  (function() {
    var D = null, TH = 90, THU = 80;
    function cl(x) { return Math.max(0, Math.min(1, x)); }
    function posCard(c, dx, dy) {
      var vert = Math.abs(dy) > Math.abs(dx) * 1.2, up = dy < 0 && vert, dn = dy > 0 && vert, pr = Math.max(cl(Math.abs(dx) / TH), cl(Math.abs(dy) / THU));
      c.style.transform = dx || dy ? 'translate(' + dx + 'px,' + dy + 'px) rotate(' + dx / 22 + 'deg)' : '';
      c.style.setProperty('--sw-yes', vert ? 0 : cl(dx / TH)); c.style.setProperty('--sw-no', vert ? 0 : cl(-dx / TH));
      c.style.setProperty('--sw-up', up ? cl(-dy / THU) : 0); c.style.setProperty('--sw-down', dn ? cl(dy / THU) : 0);
      var dk = c.parentNode, st = dk && dk.parentNode;
      if (dk) dk.style.setProperty('--mt-p', pr);
      if (st) { st.style.setProperty('--mt-g', pr); st.setAttribute('data-dir', !pr ? '' : up ? 'up' : dn ? 'down' : dx > 0 ? 'yes' : 'no'); }
    }
    function posArena(a, dx) { a.style.setProperty('--mt-l', cl(-dx / TH)); a.style.setProperty('--mt-r', cl(dx / TH)); }
    document.addEventListener('pointerdown', function(e) {
      if (KX.mtFlying || !KX.matchOn || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var t = e.target.closest && e.target.closest('[data-nodrag]'); if (t) return;
      var c = e.target.closest && e.target.closest('[data-mt]'), a = !c && e.target.closest && e.target.closest('[data-mtduel]');
      if (!c && !a) return;
      D = { el: c || a, duel: !!a, x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, dy: 0, moved: false, t: Date.now() };
    });
    document.addEventListener('pointermove', function(e) {
      if (!D || e.pointerId !== D.id) return;
      var dx = e.clientX - D.x, dy = e.clientY - D.y;
      if (!D.moved && Math.hypot(dx, dy) > 8 && (D.duel ? Math.abs(dx) > Math.abs(dy) : true)) { D.moved = true; D.el.classList.add('is-drag'); try { D.el.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ } }
      if (!D.moved) return;
      D.dx = dx; D.dy = D.duel ? 0 : dy;
      if (D.duel) posArena(D.el, dx); else posCard(D.el, dx, D.dy);
    });
    function end(e) {
      if (!D || e.pointerId !== D.id) return;
      var s = D; D = null; s.el.classList.remove('is-drag');
      if (!s.moved) {
        if (!s.duel && e.type === 'pointerup') {
          var el = s.el, n = parseInt(el.getAttribute('data-ph'), 10) || 0, r = el.getBoundingClientRect(), rx = (e.clientX - r.left) / Math.max(1, r.width);
          if (n > 1 && !el.classList.contains('is-back') && (rx < .33 || rx > .67)) mtPhoto(el, rx > .5 ? 1 : -1); else el.classList.toggle('is-back');
        }
        return;
      }
      var dt = Math.max(1, Date.now() - s.t), fast = Math.abs(s.dx) / dt > .5 && Math.abs(s.dx) > 40, ok = e.type !== 'pointercancel';
      if (s.duel) {
        var side = ok && (s.dx > TH || (fast && s.dx > 0)) ? 'right' : ok && (s.dx < -TH || (fast && s.dx < 0)) ? 'left' : '';
        if (side) { var role = s.el.getAttribute('data-' + side); if (!mtFlyDuel(role)) kxMtAct('kxMtPick', null, role); } else posArena(s.el, 0);
        return;
      }
      var vert = Math.abs(s.dy) > Math.abs(s.dx) * 1.2;
      var up = ok && vert && (s.dy < -THU || (s.dy < -40 && -s.dy / dt > .5)), dn = ok && vert && s.dy > THU;
      var act = up ? 'kxMtSuper' : dn ? 'kxMtMaybe' : ok && (s.dx > TH || (fast && s.dx > 0)) ? 'kxMtYes' : ok && (s.dx < -TH || (fast && s.dx < 0)) ? 'kxMtNo' : '';
      if (!act) { posCard(s.el, 0, 0); return; }
      if (act === 'kxMtSuper' && mtSupLeft(mtM()) <= 0) { posCard(s.el, 0, 0); kxMtAct(act, null); return; }
      KX.mtFlying = true; s.el.classList.add('is-out');
      var W = Math.max(window.innerWidth, 400), H = Math.max(window.innerHeight, 600);
      s.el.style.transform = act === 'kxMtSuper' ? 'translate(' + s.dx + 'px,' + -H + 'px) scale(1.05)' : act === 'kxMtMaybe' ? 'translate(' + s.dx + 'px,' + H + 'px) scale(.9)' : 'translate(' + (act === 'kxMtYes' ? W : -W) + 'px,' + s.dy + 'px) rotate(' + (act === 'kxMtYes' ? 14 : -14) + 'deg)';
      s.el.style.opacity = '0';
      setTimeout(function() { KX.mtFlying = false; kxMtAct(act, null); }, 190);
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('keydown', function(e) {
      if (!KX.matchOn || S.tab !== 'lib' || DLG || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
      var m = KX.match; if (!m) return;
      if (m.phase === 'swipe') {
        if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.hasAttribute && e.target.hasAttribute('data-mt')) { e.preventDefault(); e.target.classList.toggle('is-back'); return; }
        var a = e.key === 'ArrowRight' ? 'kxMtYes' : e.key === 'ArrowLeft' ? 'kxMtNo' : e.key === 'ArrowUp' ? 'kxMtSuper' : e.key === 'ArrowDown' ? 'kxMtMaybe' : '';
        if (a) { e.preventDefault(); kxMtAct(a, document.body); return; }
      } else if (m.phase === 'duel') {
        var ar = document.querySelector('[data-mtduel]');
        if (ar && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); var role = ar.getAttribute(e.key === 'ArrowRight' ? 'data-right' : 'data-left'); if (!mtFlyDuel(role)) kxMtAct('kxMtPick', null, role); return; }
        if (e.key === 'ArrowDown' || e.key === '=') { e.preventDefault(); kxMtAct('kxMtPick', null, 'tie'); return; }
      }
      if ((e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') && (m.phase === 'swipe' || m.phase === 'duel' || m.phase === 'review')) { e.preventDefault(); kxMtAct('kxMtUndo', null); }
    });
  })();
  /* ============ Wishlist (patch 97) : cœur à côté des favoris, deux rubriques « Laines » et « Patrons » ============ */
  function wishSeed() {
    var c = []; for (var i = 1; i <= 19; i++) c.push('assets/wish/c' + (i < 10 ? '0' : '') + i + '.jpg');
    return [{ id: 'wy-cwb', brand: 'Lana Grossa', name: 'Cool Wool Baby', price: '6,15 €', desc: 'Lana Grossa Cool Wool Baby est composé de 100 % pure laine mérinos extrafine d’Australie.', comp: '100 % pure laine mérinos extrafine', wl: '50 g · 220 m', needles: '2,50–3,00 mm', gauge: '28 m × 39 rgs', care: '30 °C · séchage à plat', url: 'https://lindehobby.be/', img: 'assets/wish/cwb.jpg', colors: c, more: 43 }];
  }
  function wishSave() { keep('carnet.wish', S.wish); }
  function wishUrl(u) { return /^https?:\/\//i.test(u || '') ? String(u) : ''; }
  function wishYarnHtml(y) {
    var specs = [['Composition', y.comp], ['Poids / métrage', y.wl], ['Aiguilles', y.needles], ['Échantillon', y.gauge], ['Entretien', y.care]].filter(function(r) { return r[1]; });
    var u = wishUrl(y.url), cols = (y.colors || []).map(function(c) { return '<span class="dos-swatch"><img src="' + esc(c) + '" alt="" loading="lazy"></span>'; }).join('');
    var more = y.more > 0 ? (u ? '<a class="dos-swatch dos-swatch--more" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"><b>+' + esc(y.more) + '</b><small>toutes</small></a>' : '<span class="dos-swatch dos-swatch--more"><b>+' + esc(y.more) + '</b><small>toutes</small></span>') : '';
    return '<article class="dos-yarn"><div class="dos-yarn__img">' + (y.img ? '<img src="' + esc(y.img) + '" alt="' + esc((y.brand ? y.brand + ' ' : '') + y.name) + '" loading="lazy">' : '<span class="dos-yarn__ph" aria-hidden="true">' + blissIco('yarn') + '</span>') + '</div>' +
      '<div class="dos-yarn__body">' + (y.brand ? '<small class="dos-yarn__brand">' + esc(y.brand) + '</small>' : '') +
      '<div class="dos-row dos-between"><h2 class="dos-yarn__name">' + esc(y.name) + '</h2>' + (y.price ? '<b class="dos-yarn__price">' + esc(y.price) + '</b>' : '') + '</div>' +
      (y.desc ? '<p class="dos-muted">' + esc(y.desc) + '</p>' : '') +
      (specs.length ? '<dl class="dos-yarn__specs">' + specs.map(function(r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (cols || more ? '<h3 class="dos-yarn__h">Couleurs</h3><div class="dos-yarn__colors">' + cols + more + '</div>' : '') +
      '<div class="dos-row dos-wrap">' + (u ? '<a class="dos-btn" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Voir sur le site</a>' : '') + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxWishDel" data-v="y" data-id="' + esc(y.id) + '" aria-label="Retirer ' + esc(y.name) + ' de la wishlist">Retirer</button></div></div></article>';
  }
  function wishPatHtml(w) {
    var u = wishUrl(w.url);
    return '<article class="dos-panel dos-wishpat"><div class="dos-wishpat__txt"><b>' + esc(w.title) + '</b>' + (w.designer ? '<small class="dos-muted">' + esc(w.designer) + '</small>' : '') + (w.note ? '<p class="dos-muted">' + esc(w.note) + '</p>' : '') + '</div>' +
      '<div class="dos-row dos-wrap">' + (u ? '<a class="dos-btn" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>' : '') + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxWishDel" data-v="p" data-id="' + esc(w.id) + '" aria-label="Retirer ' + esc(w.title) + ' de la wishlist">Retirer</button></div></article>';
  }
  function viewWish() {
    var w = S.wish, t = KX.wishTab === 'patron' ? 'patron' : 'laine', f = KX.wishForm || '';
    var fld = function(id, label, ph, req) { return '<label class="dos-wr__f"><span>' + label + (req ? ' *' : '') + '</span><input class="dos-input" id="' + id + '" type="text" autocomplete="off" placeholder="' + esc(ph || '') + '"></label>'; };
    var form = '';
    if (f === 'y' && t === 'laine') form = '<section class="dos-panel dos-wishform" aria-label="Ajouter une laine"><h2 class="dos-h3">Ajouter une laine</h2>' + fld('wyName', 'Nom', 'Cool Wool Baby', 1) + fld('wyBrand', 'Marque', 'Lana Grossa') + fld('wyPrice', 'Prix', '6,15 €') + fld('wyComp', 'Composition', '100 % laine mérinos') + fld('wyWl', 'Poids / métrage', '50 g · 220 m') + fld('wyNeedles', 'Aiguilles', '2,50–3,00 mm') + fld('wyGauge', 'Échantillon', '28 m × 39 rgs') + fld('wyCare', 'Entretien', '30 °C · séchage à plat') + fld('wyUrl', 'Lien', 'https://lindehobby.be/…') +
      '<div class="dos-row"><button type="button" class="dos-btn dos-btn--primary" data-act="kxWishSave" data-v="y">Ajouter</button><button type="button" class="dos-btn" data-act="kxWishCancel">Annuler</button></div></section>';
    if (f === 'p' && t === 'patron') form = '<section class="dos-panel dos-wishform" aria-label="Ajouter un patron"><h2 class="dos-h3">Ajouter un patron</h2>' + fld('wpTitle', 'Titre', 'Nom du patron', 1) + fld('wpDesigner', 'Créatrice', '') + fld('wpUrl', 'Lien', 'https://…') + fld('wpNote', 'Note', 'Pour quelle laine, quelle taille…') +
      '<div class="dos-row"><button type="button" class="dos-btn dos-btn--primary" data-act="kxWishSave" data-v="p">Ajouter</button><button type="button" class="dos-btn" data-act="kxWishCancel">Annuler</button></div></section>';
    var list = t === 'laine' ? (w.yarns.length ? '<div class="dos-yarns">' + w.yarns.map(wishYarnHtml).join('') + '</div>' : '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">Aucune laine pour l’instant.</p></div>')
      : (w.patterns.length ? '<div class="dos-col">' + w.patterns.map(wishPatHtml).join('') + '</div>' : '<div class="dos-panel dos-panel--dashed dos-empty"><p class="dos-muted">Aucun patron dans la wishlist pour l’instant.</p></div>');
    return '<header class="dos-pagehead dos-row dos-between"><div><h1 class="dos-h1"><span aria-hidden="true">♥</span> Ma wishlist</h1><p class="dos-muted">Ce que je veux tricoter un jour.</p></div>' +
      (form ? '' : '<button type="button" class="dos-btn dos-btn--primary" data-act="kxWishAdd" data-v="' + (t === 'laine' ? 'y' : 'p') + '">+ Ajouter ' + (t === 'laine' ? 'une laine' : 'un patron') + '</button>') + '</header>' +
      '<div class="dos-seg dos-seg--one dos-spaced" role="group" aria-label="Rubrique de la wishlist"><button type="button" data-act="kxWishTab" data-v="laine" aria-pressed="' + (t === 'laine') + '">Laines (' + w.yarns.length + ')</button><button type="button" data-act="kxWishTab" data-v="patron" aria-pressed="' + (t === 'patron') + '">Patrons (' + w.patterns.length + ')</button></div>' + form + list;
  }
  function kxWishAct(a, b, v) {
    var w = S.wish, g = function(id) { var e = $('#' + id); return e ? String(e.value || '').trim() : ''; };
    if (a === 'kxWishTab') { KX.wishTab = v === 'patron' ? 'patron' : 'laine'; KX.wishForm = ''; }
    else if (a === 'kxWishAdd') KX.wishForm = v === 'p' ? 'p' : 'y';
    else if (a === 'kxWishCancel') KX.wishForm = '';
    else if (a === 'kxWishSave') {
      if (v === 'y') {
        if (!g('wyName')) { toast('Donnez un nom à la laine.'); return; }
        w.yarns.push({ id: 'wy' + uid(), brand: g('wyBrand'), name: g('wyName'), price: g('wyPrice'), desc: '', comp: g('wyComp'), wl: g('wyWl'), needles: g('wyNeedles'), gauge: g('wyGauge'), care: g('wyCare'), url: wishUrl(g('wyUrl')), img: '', colors: [], more: 0 });
      } else {
        if (!g('wpTitle')) { toast('Donnez un titre au patron.'); return; }
        w.patterns.push({ id: 'wp' + uid(), title: g('wpTitle'), designer: g('wpDesigner'), url: wishUrl(g('wpUrl')), note: g('wpNote') });
      }
      wishSave(); KX.wishForm = ''; toast('Ajouté à la wishlist ♥');
    } else if (a === 'kxWishDel') {
      var id = b && b.dataset ? b.dataset.id : '';
      if (v === 'y') w.yarns = w.yarns.filter(function(x) { return x.id !== id; }); else w.patterns = w.patterns.filter(function(x) { return x.id !== id; });
      wishSave(); toast('Retiré de la wishlist.');
    }
    render();
  }

  /* ============ Centre de laine + patrons combinés (patch 178) ============ */
  var YARNS = [['Lana Grossa','Cool Wool Baby','50 g · 220 m'],['Lana Grossa','Cool Wool','50 g · 160 m'],['Drops','Baby Merino','50 g · 175 m'],['Drops','Air','50 g · 150 m'],['Sandnes Garn','Tynn Merinoull','50 g · 175 m'],['Sandnes Garn','Double Sunday','50 g · 108 m'],['KFO','Merino','50 g · 250 m'],['KFO','Soft Silk Mohair','25 g · 210 m'],['Isager','Alpaca 2','50 g · 250 m'],['Isager','Silk Mohair','25 g · 212 m'],['Lang Yarns','Merino 120','50 g · 120 m'],['Lang Yarns','Mohair Luxe','25 g · 175 m']];
  function shopCard(y, i, opts) {
    var sw = '';
    if (i === 0) for (var n = 1; n <= 19; n++) sw += '<label class="kx-sw"><input type="radio" name="sc0" value="' + n + '" aria-label="Teinte ' + n + '"><img src="assets/wish/c' + (n < 10 ? '0' : '') + n + '.jpg" alt="" loading="lazy"></label>';
    return '<article class="dos-yarn"><div class="dos-yarn__img"><span class="dos-yarn__ph" aria-hidden="true">' + blissIco('yarn') + '</span></div><div class="dos-yarn__body"><small class="dos-yarn__brand">' + y[0] + '</small><h2 class="dos-yarn__name">' + y[1] + '</h2><p class="dos-muted">' + y[2] + '</p>' +
      '<h3 class="dos-yarn__h">Couleur</h3>' + (sw ? '<div class="dos-yarn__colors">' + sw + '</div>' : '<input class="dos-input" id="scol' + i + '" type="text" placeholder="N° ou nom de la couleur">') +
      '<div class="dos-row dos-wrap"><label>Pelotes <input class="dos-input kx-qty" id="sq' + i + '" type="number" min="1" value="1"></label><select class="dos-input dos-grow" id="sp' + i + '" aria-label="Projet">' + opts + '</select></div>' +
      '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary" data-act="kxShopAdd" data-v="' + i + '">Ajouter au projet</button><a class="dos-btn" href="https://lindehobby.be/" target="_blank" rel="noopener noreferrer">Voir sur Lindehobby</a></div></div></article>';
  }
  function viewShop() {
    var cur = KX.shopBrand || 'Lana Grossa', brands = [];
    YARNS.forEach(function(y) { if (brands.indexOf(y[0]) < 0) brands.push(y[0]); });
    var opts = '<option value="">Choisir un projet…</option>' + S.projects.filter(function(p) { var t = pjStageOf(p); return t === 'attente' || t === 'wip'; }).map(function(p) { return '<option value="' + esc(p.id) + '">' + esc(p.name || 'Projet') + '</option>'; }).join('');
    return '<header class="dos-pagehead"><h1 class="dos-h1">Centre de laine</h1><p class="dos-muted">Choisis ta laine et ajoute-la à un projet.</p></header><div class="dos-chiprow">' +
      brands.map(function(b) { return '<button type="button" class="dos-chipbtn" data-act="kxShopBrand" data-v="' + b + '" aria-pressed="' + (b === cur) + '">' + b + '</button>'; }).join('') + '</div><div class="dos-yarns">' +
      YARNS.map(function(y, i) { return y[0] === cur ? shopCard(y, i, opts) : ''; }).join('') + '</div>';
  }
  /* Patrons combinés : dans la boîte « Patron lié », modifiables avec le bouton Modifier de la boîte */
  function kxXpatHtml(pr) {
    var ex = pr.extraPatterns || [], edit = !!S.pjHeadEdit, open = edit && KX.xpatOpen;
    if (!ex.length && !edit) return '';
    var pats = ex.map(function(id) {
      var p = S.patterns.find(function(x) { return x.id === id; });
      if (!p) return '';
      var nm = '<button type="button" class="dos-xrow__name" data-act="viewPdf" data-id="' + esc(id) + '">' + esc(p.title) + '</button>';
      return '<div class="dos-xrow">' + nm + (edit ? '<button type="button" class="dos-btn dos-btn--sm" data-act="kxShopUnlink" data-id="' + esc(pr.id) + '" data-v="' + esc(id) + '" aria-label="Retirer ce patron">✕</button>' : '') + '</div>';
    }).join('');
    var cands = S.patterns.filter(function(p) { return p.id !== pr.patternId && ex.indexOf(p.id) < 0; });
    var picker = '';
    if (edit) {
      picker = '<div class="dos-xpick"><button type="button" class="dos-btn dos-xpick__btn" data-act="kxShopPickOpen" aria-expanded="' + !!open + '">+ Ajouter un patron <span aria-hidden="true">' + (open ? '▴' : '▾') + '</span></button>' +
        '<div class="dos-xpick__pop"' + (open ? '' : ' hidden') + '><input class="dos-input" type="search" id="xpatQ" placeholder="Rechercher un patron…" autocomplete="off" autocapitalize="none" aria-label="Rechercher un patron à combiner">' +
        '<div class="dos-xpick__list" role="listbox">' + cands.map(function(p) {
          return '<button type="button" class="dos-xpick__opt" role="option" data-act="kxShopPick" data-id="' + esc(pr.id) + '" data-v="' + esc(p.id) + '" data-k="' + esc(gkey((p.title || '') + ' ' + ((p.f && p.f.designer) || ''))) + '">' + esc(p.title) + '</button>';
        }).join('') + '<div class="dos-muted dos-xpick__none" hidden>Aucun patron ne correspond.</div></div></div></div>';
    }
    return '<div class="dos-xblock"><span class="dos-label">Patrons combinés</span>' + pats + picker + '</div>';
  }
  function kxPjExtraHtml(pr) {
    var yarns = (pr.yarnShop || []).map(function(y) { return '<div class="dos-xrow"><span class="dos-xrow__txt">' + esc(y.name) + ' · ' + esc(y.color) + ' · ' + y.qty + ' pelote' + (y.qty > 1 ? 's' : '') + '</span><button type="button" class="dos-btn dos-btn--sm" data-act="kxShopDel" data-id="' + esc(pr.id) + '" data-v="' + esc(y.id) + '" aria-label="Retirer">✕</button></div>'; }).join('');
    return '<section class="dos-panel dos-xpat"><h2 class="dos-h3">Laines choisies</h2>' + yarns + '<button type="button" class="dos-btn" data-act="tab" data-v="shop">+ Centre de laine</button></section>';
  }
  function xpatFilter(q) {
    var k = gkey(q), n = 0, root = document.querySelector('.dos-xpick__list');
    if (!root) return;
    root.querySelectorAll('.dos-xpick__opt').forEach(function(b) { var show = !k || (b.dataset.k || '').indexOf(k) >= 0; b.hidden = !show; if (show) n++; });
    var none = root.querySelector('.dos-xpick__none'); if (none) none.hidden = !(k && !n);
  }
  function kxShopAct(a, b, v) {
    if (a === 'kxShopBrand') KX.shopBrand = v;
    else if (a === 'kxShopEdit') { KX.xpatEdit = KX.xpatEdit === b.dataset.id ? null : b.dataset.id; KX.xpatOpen = false; }
    else if (a === 'kxShopPickOpen') { KX.xpatOpen = !KX.xpatOpen; render(); if (KX.xpatOpen) setTimeout(function() { var q = document.getElementById('xpatQ'); if (q) q.focus(); }, 30); return; }
    else if (a === 'kxShopPick') {
      var xp = S.projects.find(function(x) { return x.id === b.dataset.id; });
      if (xp && v && (xp.extraPatterns || []).indexOf(v) < 0) { (xp.extraPatterns = xp.extraPatterns || []).push(v); saveProjects(); toast('Patron ajouté.'); }
      KX.xpatOpen = true; render(); setTimeout(function() { var q = document.getElementById('xpatQ'); if (q) q.focus(); }, 30); return;
    }
    else if (a === 'kxShopAdd') {
      var y = YARNS[v], sel = $('#sp' + v), pr = S.projects.find(function(p) { return p.id === sel.value; });
      var r = v === '0' ? document.querySelector('input[name="sc0"]:checked') : $('#scol' + v), col = r ? r.value.trim() : '';
      if (!col) { toast('Choisis une couleur.'); return; }
      if (!pr) { toast('Choisis un projet (crées-en un s’il n’y en a pas).'); return; }
      (pr.yarnShop = pr.yarnShop || []).push({ id: 'ys' + uid(), name: y[0] + ' ' + y[1], color: v === '0' ? 'teinte ' + col : col, qty: Math.max(1, parseInt($('#sq' + v).value, 10) || 1) });
      saveProjects(); toast('Laine ajoutée à « ' + (pr.name || 'Projet') + ' ».'); return;
    } else {
      var id = b.dataset.id, p = S.projects.find(function(x) { return x.id === id; });
      if (!p) return;
      if (a === 'kxShopDel') p.yarnShop = (p.yarnShop || []).filter(function(x) { return x.id !== v; });
      else if (a === 'kxShopUnlink') p.extraPatterns = (p.extraPatterns || []).filter(function(x) { return x !== v; });
      else { var s = $('#kxExtra'); if (!s || !s.value) return; (p.extraPatterns = p.extraPatterns || []).push(s.value); }
      saveProjects();
    }
    render();
  }
  /* Patch 187 : Défi tricot (finir un WIP endormi, ou mesurer sa progression sur une durée). */
  var DEFI = load('knitos.defi', null), DEFI_DUR = [['1 h', 36e5], ['1 journée', 864e5], ['3 jours', 2592e5], ['1 semaine', 6048e5]];
  function defiSet(v) { DEFI = v; keep('knitos.defi', v); render(); }
  function defiWips() { return S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; }); }
  function defiAsleep(p) { var m = Math.max(1, parseInt(S.ui && S.ui.island && S.ui.island.months, 10) || 3); return !!(p.islandPin || p.islandSince) || Date.now() - pjLastTouch(p) > m * 30.44 * 864e5; }
  function defiSnap(list) { var o = {}; list.forEach(function(p) { o[p.id] = { rows: p.rows || 0, ms: tmTotal(p) }; }); return o; }
  function defiRecord() {
    var l = load('knitos.defiLog', []), best = 0; l.forEach(function(e) { best = Math.max(best, e.rows); });
    return l.length ? '<span class="sub">🏅 ' + l.length + ' défi' + (l.length > 1 ? 's' : '') + ' réussi' + (l.length > 1 ? 's' : '') + ' · record ' + best + ' rangs</span>' : '';
  }
  function defiHtml() {
    var h = '<div class="card stack"><h3>🏆 Défi tricot</h3>';
    var btn = function(act, v, t, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '" data-v="' + esc(v) + '">' + t + '</button>'; };
    if (!DEFI) {
      var all = defiWips(), sleep = all.filter(defiAsleep), list = sleep.length ? sleep : all;
      if (!all.length) return h + '<p class="sub">Aucun WIP pour l’instant.</p></div>';
      return h + '<b>Finir un WIP' + (sleep.length ? ' de WIP island' : '') + '</b>' + (sleep.length ? '' : '<span class="sub">Aucun WIP endormi : choisis parmi tous tes WIP.</span>') +
        list.map(function(p) { return btn('kxDefiFinish', p.id, esc(p.name || 'Sans nom')); }).join('') +
        '<b>Voir ma progression pendant…</b><input class="in" id="defiGoal" type="number" min="1" inputmode="numeric" placeholder="Objectif de rangs (facultatif)" aria-label="Objectif de rangs"><div class="dos-row dos-wrap">' + DEFI_DUR.map(function(d) { return btn('kxDefiTime', d[1], d[0], 'small'); }).join('') + '</div>' +
        '<div class="row"><input class="in grow" id="defiH" type="number" min="1" inputmode="numeric" placeholder="Nombre d’heures" aria-label="Durée en heures">' + btn('kxDefiCustom', '', 'Lancer', 'small') + '</div>' + defiRecord() + '</div>';
    }
    var rows = 0, ms = 0, lines = '', done = false, over = !!DEFI.end && Date.now() >= DEFI.end;
    Object.keys(DEFI.snap).forEach(function(id) {
      var p = S.projects.find(function(x) { return x.id === id; }); if (!p) return;
      var r = (p.rows || 0) - DEFI.snap[id].rows, t = Math.max(0, tmTotal(p) - DEFI.snap[id].ms);
      rows += r; ms += t; if (DEFI.type === 'finish' && pjStageOf(p) === 'termine') done = true;
      if (r || t >= 60000 || DEFI.type === 'finish') lines += '<li>' + esc(p.name || 'Sans nom') + ' : ' + (r > 0 ? '+' : '') + r + ' rangs · ' + tmShort(t) + (p.rowsTotal > 0 ? ' · ' + Math.min(100, Math.round((p.rows || 0) / p.rowsTotal * 100)) + ' %' : '') + '</li>';
    });
    var nS = 0, rS = 0, ids = [];
    S.projects.forEach(function(p) {
      if (!DEFI.snap[p.id]) return;
      if (pjStageOf(p) === 'wip') ids.push(p);
      (p.sprints || []).forEach(function(e) { if (e.ts >= DEFI.start) { nS++; rS += e.rows; } });
    });
    var goal = DEFI.goal || 0, pct = goal ? Math.max(0, Math.min(100, Math.round(rows / goal * 100))) : 0;
    var win = DEFI.type === 'finish' ? done : goal ? rows >= goal : over && rows > 0;
    if (win && !DEFI.won) {
      DEFI.won = true; keep('knitos.defi', DEFI);
      var log = load('knitos.defiLog', []); log.unshift({ ts: Date.now(), type: DEFI.type, rows: rows, ms: ms }); keep('knitos.defiLog', log.slice(0, 30));
      setTimeout(function() { gameGain(50, 5); }, 0);
    }
    var spr = '';
    if (!done && !over && ids.length) spr = '<b>⏱ Sprint' + (nS ? ' · ' + nS + ' fait' + (nS > 1 ? 's' : '') + ' (+' + rS + ' rangs)' : '') + '</b>' + (SPR ? btn('kxDefiSprShow', '', 'Voir le sprint en cours', 'primary') :
      (ids.length > 1 ? '<select class="in" id="defiPj" aria-label="Projet du sprint">' + ids.map(function(p) { return '<option value="' + esc(p.id) + '">' + esc(p.name || 'Sans nom') + '</option>'; }).join('') + '</select>' : '') +
      '<div class="dos-row dos-wrap">' + [5, 10, 20, 30].map(function(m) { return btn('kxDefiSpr', m, m + ' min', 'small'); }).join('') + '</div>');
    var days = Math.floor((Date.now() - DEFI.start) / 864e5), left = DEFI.end ? Math.max(0, DEFI.end - Date.now()) : 0;
    return h + '<b>' + (DEFI.won || win ? '🎉 Défi réussi ! +50 XP · +5 🧶' : over ? '⏱ Temps écoulé !' : DEFI.type === 'finish' ? 'Jour ' + (days + 1) + ' · finis ce WIP' : 'Encore ' + tmShort(left)) + '</b>' +
      '<div class="timer-big">' + (rows > 0 ? '+' : '') + rows + ' rangs</div>' + (goal ? '<progress max="100" value="' + pct + '" style="width:100%"></progress><span class="sub">' + pct + ' % de l’objectif (' + goal + ' rangs)</span>' : '') + '<span class="sub">' + tmShort(ms) + ' de chrono</span>' + (lines ? '<ul>' + lines + '</ul>' : '') + spr +
      btn('kxDefiStop', '', done || over || DEFI.won ? 'Nouveau défi' : 'Abandonner le défi') + '</div>';
  }
  function kxGamesHtml() {
    var g = function(act, ico, t) { return '<button type="button" class="kx-game" data-act="' + act + '"><span aria-hidden="true">' + ico + '</span><small>' + t + '</small></button>'; };
    return '<section aria-label="Jeux"><h2 class="dos-h2">Jeux</h2><div class="kx-games">' + g('kxMtOpen', '💘', 'Patron Match') + g('kxGoSort', '🗂️', 'Rangement') + g('kxAiRgOpen', '🤖', 'Gemini') + g('kxAddWrite', '✏️', 'Éditeur') + g('kxDefiOpen', '🏆', 'Défi tricot') + '</div></section>';
  }

  /* ============ Sets de WIP (patch 97) : un set = un nom + des WIP (champ « wipSet » du projet) ============ */
  function setGroups(list) {
    var m = {}, ord = [], rest = [];
    list.forEach(function(x) { var n = String(x.wipSet || '').trim(); if (!n) { rest.push(x); return; } var k = gkey(n); if (!m[k]) { m[k] = { name: n, items: [] }; ord.push(k); } m[k].items.push(x); });
    return { sets: ord.map(function(k) { return m[k]; }), rest: rest };
  }
  function setNames() { return setGroups(S.projects.filter(function(x) { return pjStageOf(x) === 'wip'; })).sets.map(function(x) { return x.name; }); }
  /* Patch 107 : en mode « Lier en set », on touche directement les cartes WIP (plus de liste de cases à cocher). */
  function kxSetSel(x, html) {
    if (!KX.setMode) return html;
    var on = (KX.setSel || []).indexOf(x.id) >= 0;
    return '<div class="dos-setsel' + (on ? ' is-on' : '') + '">' + html + '<button type="button" class="dos-setsel__hit" data-act="kxSetTog" data-id="' + esc(x.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Retirer ' : 'Choisir ') + esc(x.name || 'Projet') + '"></button><span class="dos-setsel__tick" aria-hidden="true">' + (on ? '✓' : '') + '</span></div>';
  }
  function setPanelHtml(list) {
    var n = (KX.setSel || []).length, names = setNames();
    return '<section class="dos-selbar dos-setbar" aria-label="Lier des WIP en set"><p class="dos-muted">Touchez les WIP à lier : ' + n + ' choisi' + (n > 1 ? 's' : '') + '</p>' +
      '<div class="dos-row"><input class="dos-input dos-grow" id="setName" list="setNames" type="text" autocomplete="off" aria-label="Nom du set" placeholder="Nom du set" value="' + esc(KX.setName || '') + '"><datalist id="setNames">' + names.map(function(nm) { return '<option value="' + esc(nm) + '">'; }).join('') + '</datalist>' +
      '<button type="button" class="dos-btn dos-btn--primary" data-act="kxSetCreate">Créer</button><button type="button" class="dos-btn" data-act="kxSetMode">Annuler</button></div></section>';
  }
  var SETCOL = (function() { try { return JSON.parse(localStorage.getItem('knitos.setcol') || '{}') || {}; } catch (e) { return {}; } })();
  function setThumbHtml(x) {
    var cv = pjCoverId(x);
    return '<button type="button" class="dos-setthumb" data-act="openPj" data-id="' + esc(x.id) + '" aria-label="Ouvrir ' + esc(x.name || 'le WIP') + '" title="' + esc(x.name || '') + '">' + (cv ? blobImg(cv, x.name || 'WIP') : '<span class="dos-muted">' + esc(String(x.name || '?').charAt(0).toUpperCase()) + '</span>') + '<small>' + esc(x.name || 'WIP') + '</small></button>';
  }
  function setSectionsHtml(groups, ix) {
    return groups.map(function(g) {
      var col = !!SETCOL[gkey(g.name)];
      var head = '<section class="dos-set' + (col ? ' dos-set--col' : '') + '" aria-label="Set ' + esc(g.name) + '"><div class="dos-sethead"><h2>' + esc(g.name) + ' <small>' + g.items.length + ' WIP</small></h2>' +
        (col ? '' : '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSetDissolve" data-v="' + esc(g.name) + '">Délier</button>') +
        '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSetFold" data-v="' + esc(g.name) + '" aria-expanded="' + !col + '" aria-label="' + (col ? 'Déplier' : 'Réduire') + ' le set">' + (col ? '▸' : '▾') + '</button></div>';
      if (col) { g.items.forEach(function() { ix.n++; }); return head + '<div class="dos-setthumbs">' + g.items.map(setThumbHtml).join('') + '</div></section>'; }
      return head + '<div class="' + pjGridCls() + '">' +
        g.items.map(function(x) { return '<div class="dos-setcard">' + kxSetSel(x, pjCardMode(x, ix.n++)) + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxSetOut" data-id="' + esc(x.id) + '">Sortir du set</button></div>'; }).join('') + '</div></section>';
    }).join('');
  }
  function kxSetAct(a, b, v) {
    var id = b && b.dataset ? b.dataset.id : '', pj = S.projects.find(function(x) { return x.id === id; });
    if (a === 'kxSetMode') { KX.setMode = !KX.setMode; KX.setSel = []; KX.setName = ''; }
    else if (a === 'kxSetTog') {
      var nm = $('#setName'); if (nm) KX.setName = nm.value;
      KX.setSel = KX.setSel || []; var k = KX.setSel.indexOf(id); if (k >= 0) KX.setSel.splice(k, 1); else KX.setSel.push(id);
    } else if (a === 'kxSetCreate') {
      var el = $('#setName'), name = el ? String(el.value || '').trim() : '', sel = (KX.setSel || []).filter(function(i) { return S.projects.some(function(x) { return x.id === i; }); });
      var old = setNames().find(function(n) { return gkey(n) === gkey(name); });
      if (!name) { toast('Donnez un nom au set.'); return; }
      if (sel.length < (old ? 1 : 2)) { toast(old ? 'Cochez au moins un WIP.' : 'Cochez au moins deux WIP à lier.'); return; }
      sel.forEach(function(i) { var x = S.projects.find(function(y) { return y.id === i; }); if (x) x.wipSet = old || name; });
      saveProjects(); KX.setMode = false; KX.setSel = []; KX.setName = ''; toast('Set « ' + (old || name) + ' » enregistré.');
    } else if (a === 'kxSetOut') { if (pj) { delete pj.wipSet; saveProjects(); toast('WIP sorti du set.'); } }
    else if (a === 'kxSetFold') { var fk = gkey(v); if (SETCOL[fk]) delete SETCOL[fk]; else SETCOL[fk] = 1; try { localStorage.setItem('knitos.setcol', JSON.stringify(SETCOL)); } catch (e) {} }
    else if (a === 'kxSetDissolve') {
      S.projects.forEach(function(x) { if (x.wipSet && gkey(x.wipSet) === gkey(v)) delete x.wipSet; });
      saveProjects(); toast('Set délié : les WIP sont conservés.');
    }
    render();
  }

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
      cards + '<button class="btn small u-align-self-flex-start" data-act="addOpt">Ajouter une option</button></div></details>';
  }

  function renderReadSection(p, s) {
    var items = [];
    var grids = [];
    s.f.forEach(function(f) {
      if (f.k === '@measures') {
        var hasM = Object.keys(p.g.measures || {}).some(function(r) { return Object.keys(p.g.measures[r] || {}).length > 0; });
        if (hasM) grids.push(gridHtml(p, 'measures', MEASURES, 'Mesures finies (cm)'));
      } else if (f.k === '@counts') {
        var hasC = Object.keys(p.g.counts || {}).some(function(r) { return Object.keys(p.g.counts[r] || {}).length > 0; });
        if (hasC) grids.push(gridHtml(p, 'counts', COUNTS, 'Mailles et rangs'));
      } else if (filled(p.f[f.k])) {
        var val = Array.isArray(p.f[f.k]) ? p.f[f.k].join(', ') : (p.f[f.k] + (f.u ? ' ' + f.u : ''));
        items.push('<div class="summary-item"><span>' + esc(f.l) + '</span><b>' + esc(val) + '</b></div>');
      }
    });
    if (!items.length && !grids.length) return '';
    var isDefaultOpen = false;
    var openAttr = (S.open[s.id] !== undefined ? S.open[s.id] : isDefaultOpen) ? ' open' : '';
    return '<details class="sec" data-sec="' + s.id + '"' + openAttr + '><summary><h3>' + esc(s.t) + '</h3><span class="sub num">' + items.length + ((' info' + (items.length > 1 ? 's' : ''))) + '</span></summary><div class="body">' +
      (items.length ? '<div class="summary-grid">' + items.join('') + '</div>' : '') +
      grids.join('') +
      '</div></details>';
  }

  function tabFiche(p) {
    var hasPdf = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    var ready = hasAnyAiKey();

    if (!S.editMode) {
      var readSecs = SCHEMA.map(function(s) { return renderReadSection(p, s); }).filter(Boolean);
      var optsSummary = (p.opts && p.opts.length) ? '<details class="sec" data-sec="opts"><summary><h3>Variantes et options</h3><span class="sub num">' + p.opts.length + '</span></summary><div class="body">' +
        p.opts.map(function(o) {
          return '<div class="summary-item"><span>' + esc(o.group) + '</span><b>' + esc(o.name || 'Option') + '</b>' + (o.desc ? '<span class="u-margin-top-4px-color-var-ink">' + esc(o.desc) + '</span>' : '') + '</div>';
        }).join('') + '</div></details>' : '';

      var emptyBanner = !readSecs.length ? '<div class="empty"><p>Cette fiche est encore vide.</p><div class="row">' +
        (ready ? '<button class="btn primary small" data-act="aiFill">Remplir avec l\'IA</button>' : '') +
        '<button class="btn small" data-act="toggleEdit">Remplir manuellement</button></div></div>' : '';

      var essential = '';
      if ((readSecs.length)) {
        var g = p.f || {}, es = [];
        function ek(l, v) { if (filled(v)) es.push('<div class="summary-item"><span>' + esc(l) + '</span><b>' + esc(Array.isArray(v) ? v.join(', ') : v) + '</b></div>'); }
        ek('Niveau', g.difficulty); ek('Aiguilles', g.needle_mm ? g.needle_mm + ' mm' : ''); ek('Échantillon', filled(g.gauge_sts) ? g.gauge_sts + ' m.' + (filled(g.gauge_rows) ? ' × ' + g.gauge_rows + ' r.' : '') + ' / 10 cm' : ''); ek('Fil', g.yarn_name); ek('Tailles', g.sizes);
        essential = (es.length ? '<section class="pn pb stack"><h2>L’essentiel</h2><div class="summary-grid">' + es.join('') + '</div></section>' : '') +
          '<div class="row"><button type="button" class="btn small" data-act="secAll" data-v="open">Tout déplier</button><button type="button" class="btn small" data-act="secAll" data-v="close">Tout replier</button></div>';
      }
      return '<div class="stack">' + emptyBanner + essential + readSecs.join('') + optsSummary + '</div>';
    }

    var ai = '<div class="card stack"><div><h3>Extraction automatique IA</h3><p class="sub">' +
      (ready ? 'Analyse le texte ou les images pour pré-remplir les champs.' : 'Configurez une clé API dans Réglages > Clés API.') +
      '</p></div>' +
      '<div class="row">' +
      (ready ?
        '<button class="btn primary small" data-act="aiFill">Tout remplir</button>' +
        (p.analysis ? '<button class="btn small" data-act="aiRe">Relire</button>' : '') +
        (hasPdf ? '<button class="btn small" data-act="aiVisual">Lire schémas PDF</button>' : '') +
        ((p.photos && p.photos.length) ? '<button class="btn small" data-act="aiPhoto">Lire photos</button>' : '') :
        '<button class="btn primary small" data-act="tab" data-v="set">Configurer une IA</button>') +
      '</div></div>';

    var secs = SCHEMA.map(function(s) {
      var n = 0, d = 0;
      s.f.forEach(function(f) { if (f.k[0] !== '@' && f.core) { n++; if (filled(p.f[f.k])) d++; } });
      return '<details class="sec" data-sec="' + s.id + '"' + (S.open[s.id] ? ' open' : '') + '><summary><h3>' + esc(s.t) + '</h3>' + (n ? '<span class="sub num">' + d + '/' + n + '</span>' : '') + '</summary><div class="body">' +
        s.f.map(function(f) {
          return f.k === '@measures' ? gridHtml(p, 'measures', MEASURES, 'Mesures finies (cm)') :
            f.k === '@counts' ? gridHtml(p, 'counts', COUNTS, 'Nombres de mailles et de rangs') :
            fieldHtml(p, f);
        }).join('') + '</div></details>';
    }).join('');
    return '<div class="stack">' + ai + optsHtml(p) + secs + '</div>';
  }

  function tabTexte(p) {
    var c = proc(p), words = c.clean ? c.clean.split(/\s+/).length : 0, o = S.opts;
    var body;
    if (S.tv === 'raw') body = '<textarea class="in" id="rawText" rows="14">' + esc(p.raw || '') + '</textarea>';
    else body = '<div class="card"><pre class="txt">' + esc(c.clean || '(vide)') + '</pre></div>';

    var hasPdf = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    return '<div class="stack">' +
      (p.scanned ? '<div class="note warn"><div>Ce PDF semble scanné.' + (hasPdf ? ' <button class="btn small u-margin-top-8px" data-act="aiRead">Transcrire avec l\'IA</button>' : '') + '</div></div>' : '') +
      '<div class="card stack"><div class="sub num">' + words + ' mots</div>' +
      '<label class="toggle"><input type="checkbox" data-opt="headers"' + (o.headers ? ' checked' : '') + '> Retirer en-têtes et pieds de page répétés</label>' +
      '<label class="toggle"><input type="checkbox" data-opt="expand"' + (o.expand ? ' checked' : '') + '> Développer les abréviations tricot</label>' +
      '</div>' +
      '<div class="seg">' + [['clean', 'Nettoyé'], ['raw', 'Brut']].map(function(t) { return '<button data-act="tv" data-v="' + t[0] + '" class="' + (S.tv === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      body + '</div>';
  }

  function tabPhotos(p) {
    var ph = p.photos || [];
    var add = '<div class="card stack" id="photoDrop"><h3>Ajouter des photos</h3><div class="row">' +
      KINDS.map(function(k) {
        return '<label class="btn small" for="ph_' + k[0] + '">' + esc(k[1]) + '</label><input id="ph_' + k[0] + '" type="file" accept="image/*" multiple data-kind="' + k[0] + '">';
      }).join('') + '</div></div>';

    var grid = ph.length ? '<div class="photos">' + ph.map(function(x, i) {
      var u = getBlobUrl(x.id);
      var imgTag = u ? '<img loading="lazy" alt="' + esc(x.kind) + '" src="' + esc(u) + '">' :
        '<img loading="lazy" alt="' + esc(x.kind) + '" data-blob-id="' + esc(x.id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">';
      return '<div class="photo">' + imgTag + '<div class="pc">' +
        '<select class="in" data-pk="' + i + '">' +
        KINDS.map(function(k) { return '<option value="' + k[0] + '"' + (x.kind === k[0] ? ' selected' : '') + '>' + esc(k[1]) + '</option>'; }).join('') +
        '</select><button class="btn small danger" data-act="delPhoto" data-i="' + i + '">Retirer</button></div></div>';
    }).join('') + '</div>' : '<p class="sub">Aucune photo associée.</p>';

    return '<div class="stack">' + add + grid + '</div>';
  }

  function tabChecks(p) {
    var cs = checks(p), c = Math.round(completeness(p) * 100);
    return '<div class="stack">' +
      '<div class="card stack"><h3>Fiche complète à ' + c + ' %</h3><div class="bar"><i style="width:' + c + '%"></i></div>' +
      '<label class="fl"><span class="n">Statut</span><select class="in" data-status="1">' +
      ['brouillon', 'à vérifier', 'validé'].map(function(s) { return '<option' + (p.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select></label></div>' +
      (cs.length ? cs.map(function(x) { return '<div class="note ' + x[0] + '">' + esc(x[1]) + '</div>'; }).join('') : '<div class="note ok">Aucun problème de cohérence détecté.</div>') +
      '<div class="card stack"><h3>Supprimer</h3>' +
      (S.delAsk ? '<p class="sub">Supprimer définitivement « ' + esc(p.title) + ' » ?</p><div class="row"><button class="btn danger small" data-act="delYes">Oui, supprimer</button><button class="btn small" data-act="delNo">Annuler</button></div>' :
        '<button class="btn danger small u-align-self-flex-start" data-act="delAsk">Supprimer ce patron</button>') +
      '</div></div>';
  }

  function docsBlockHtml(p) {
    var l = docsOf(p), pid = esc(p.id);
    return '<div class="card stack"><h3>Autres documents</h3>' +
      (l.length ? l.map(function(d) {
        var k = 'data-id="' + pid + '" data-doc="' + esc(d.id) + '"';
        return '<div class="row"><b class="grow">' + esc(d.name) + '</b><button type="button" class="btn small primary" data-act="viewDoc" ' + k + '>Ouvrir</button><button type="button" class="btn small" data-act="docRen" ' + k + '>Renommer</button><button type="button" class="btn small danger" data-act="docDel" ' + k + '>Retirer</button></div>';
      }).join('') : '<p class="sub">Schéma, errata… Ajoutez des PDF en plus du patron principal.</p>') +
      '<label class="btn small" for="docIn">Ajouter un document PDF</label><input id="docIn" type="file" accept="application/pdf,.pdf"></div>';
  }

  function tabPdf(p) {
    var has = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    return '<div class="stack"><div class="card row u-gap-12px-align-items-flex-start-flex-wrap-nowrap">' +
      (p.thumb ? '<button class="cover u-width-110px-flex-none-border-radius-8px" data-act="viewPdf" data-id="' + esc(p.id) + '">' + coverImgHtml(p, 'Première page') + '</button>' : '') +
      '<div class="stack grow"><span class="sub">' + esc((p.source && p.source.file) || 'Aucun PDF') + '</span>' +
      (has ? '<button class="btn primary" data-act="viewPdf" data-id="' + esc(p.id) + '">Ouvrir la visionneuse PDF</button>' : '<div class="note warn">Aucun PDF enregistré.</div>') +
      '<label class="btn small" for="attachIn">' + (has ? 'Remplacer le PDF' : 'Associer un PDF') + '</label><input id="attachIn" type="file" accept="application/pdf,.pdf">' +
      '</div></div>' + docsBlockHtml(p) + '</div>';
  }

  
  function viewDet() { return dzp(viewDetRaw()); }
  function viewDetRaw() {
    var p = cur();
    if (!p) { S.tab = 'lib'; return viewLib(); }
    var hasPdf = !!(pdfs.has(p.id) || (p.source && p.source.pdf));
    var c = Math.round(completeness(p) * 100);
    var subs = [['fiche', 'Fiche'], ['photos', 'Photos'], ['texte', hasPdf ? 'PDF' : 'Texte & PDF'], ['ctl', 'Gestion']];
    var titleEl = S.editMode ?
      '<input class="in grow" id="title" value="' + esc(p.title) + '">' :
      '<h1 class="grow">' + esc(p.title) + '</h1>';

    var metaChips = [];
    if (p.f.designer) metaChips.push('<span class="chip mute">' + esc(p.f.designer) + '</span>');
    if (p.f.garment) metaChips.push('<span class="chip mute">' + esc(p.f.garment) + '</span>');
    metaChips.push(statusChip(p.status));

    var editControls = S.editMode ?
      '<div class="card stack u-margin-bottom-12px">' +
      projectsBlock(p) +
      '</div>' :
      (projectsOf(p.id).length ? '<div class="u-margin-bottom-12px">' + projectsBlock(p) + '</div>' : '');

    {
      var bs = function(v) { return v ? ' aria-pressed="true"' : ' aria-pressed="false"'; };
      var bEdit = S.editMode ? '<div class="dos-panel dos-col">' + projectsBlock(p, true) + '</div>' : (projectsOf(p.id).length ? projectsBlock(p, true) : '');
      return '<div class="dos-pagehead dos-row"><button type="button" class="dos-btn dos-btn--icon" data-act="back" aria-label="Retour">' + ico('back') + '</button>' + (S.editMode ? '<input class="dos-input" id="title" value="' + esc(p.title) + '">' : '<h1 class="dos-h1">' + esc(p.title) + '</h1>') + '</div>' +
        '<div class="dos-row dos-wrap dos-detmeta">' + metaChips.join('') + '</div>' +
        '<button type="button" class="dos-btn dos-btn--primary dos-detnew" data-act="newProjFor" data-id="' + esc(p.id) + '">Nouveau projet depuis ce patron</button>' +
        '<div class="dos-row dos-wrap dos-xls-fiche">' + gauBtnHtml(p) + xlsBtnHtml(p, '') + '</div>' + xlsSummaryHtml(p) +
        '<div class="dos-row dos-wrap dos-detacts">' +
        (hasPdf ? '<button type="button" class="dos-btn" data-act="viewPdf" data-id="' + esc(p.id) + '">Ouvrir le PDF</button>' : '') +
        '<button type="button" class="dos-btn' + (S.editMode ? ' dos-btn--primary' : '') + '" data-act="toggleEdit">' + (S.editMode ? 'Terminer l\'édition' : 'Modifier la fiche') + '</button>' +
        (p.source && p.source.written ? '<button type="button" class="dos-btn" data-act="kxWrEdit" data-id="' + esc(p.id) + '">✏️ Rouvrir dans l’éditeur</button>' : '') +
        '<button type="button" class="dos-btn" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button>' + (arFlaggable(p) ? '<button type="button" class="dos-btn" data-act="kxAiRgFlagPat" data-v="' + esc(p.id) + '">🚩 Mal rangé par le robot</button>' : '') + '</div>' +
        bEdit +
        '<div class="dos-seg dos-seg--wrap">' + subs.map(function(s) { return '<button type="button" data-act="sub" data-v="' + s[0] + '"' + bs(S.sub === s[0]) + '>' + s[1] + '</button>'; }).join('') + '</div>' +
        '' + (S.sub === 'fiche' ? tabFiche(p) : S.sub === 'photos' ? tabPhotos(p) : S.sub === 'texte' ? (hasPdf ? tabPdf(p) + (p.scanned ? '<div class="note warn u-margin-top-12px"><div>Ce PDF semble scanné. <button class="btn small u-margin-top-8px" data-act="aiRead">Transcrire avec l\'IA</button></div></div>' : '') : tabPdf(p) + '<div class="u-height-12px"></div>' + tabTexte(p)) : tabChecks(p));
    }
    return '<div class="top"><button class="icon-btn" data-act="back" aria-label="Retour">' + ico('back') + '</button>' + titleEl + '</div>' +
      '<div class="row u-margin-bottom-12px">' +
      (hasPdf ? '<button class="btn primary small" data-act="viewPdf" data-id="' + esc(p.id) + '">Ouvrir le PDF</button>' : '') +
      '<button class="btn small' + (S.editMode ? ' primary' : '') + '" data-act="toggleEdit">' + (S.editMode ? 'Terminer l\'édition' : 'Modifier') + '</button>' +
      '<button type="button" class="btn small" data-act="favPat" data-id="' + esc(p.id) + '" aria-pressed="' + !!p.fav + '">' + (p.fav ? '★ Favori' : '☆ Favori') + '</button>' +
      '<span class="grow"></span>' +
      '<div class="chips">' + metaChips.join('') + '</div>' +
      '</div>' +
      editControls +
      '<div class="seg u-margin-bottom-14px">' + subs.map(function(s) {
        return '<button data-act="sub" data-v="' + s[0] + '" class="' + (S.sub === s[0] ? 'on' : '') + '">' + s[1] + '</button>';
      }).join('') + '</div>' +
      (S.sub === 'fiche' ? tabFiche(p) : S.sub === 'photos' ? tabPhotos(p) : S.sub === 'texte' ? (hasPdf ? tabPdf(p) + (p.scanned ? '<div class="note warn u-margin-top-12px"><div>Ce PDF semble scanné. <button class="btn small u-margin-top-8px" data-act="aiRead">Transcrire avec l\'IA</button></div></div>' : '') : tabPdf(p) + '<div class="u-height-12px"></div>' + tabTexte(p)) : tabChecks(p));
  }

  /* ============ Patch 185 : éditeur de patron v2 (stylet, pages, polices, couleurs, brouillons, dossier « Mes patrons ») ============ */
  var WR_PCOL = [['papier', 'Papier', '#fffdf8'], ['rose', 'Rose', '#fbe3ea'], ['peche', 'Pêche', '#fde7d9'], ['beurre', 'Beurre', '#fdf3cf'], ['menthe', 'Menthe', '#e1f1e6'], ['ciel', 'Ciel', '#e1eef9'], ['lilas', 'Lilas', '#ebe3f5'], ['gris', 'Gris', '#eceae6'], ['nuit', 'Nuit', '#2b2a33']];
  var WR_MODEL = [['uni', 'Uni'], ['ligne', 'Ligné'], ['grille', 'Quadrillé'], ['points', 'Pointillé'], ['mm', 'Millimétré'], ['mailles', 'Mailles']];
  var WR_FONTS = [['douce', 'Douce', "'DM Sans', system-ui, sans-serif"], ['classique', 'Classique', "Georgia, 'Times New Roman', serif"], ['elegante', 'Élégante', "'Palatino Linotype', Palatino, 'Book Antiqua', serif"], ['machine', 'Machine à écrire', "'Courier New', Courier, monospace"], ['manuscrit', 'Manuscrit', "'Bradley Hand', 'Segoe Script', 'Snell Roundhand', 'Comic Sans MS', cursive"], ['ronde', 'Arrondie', "'Trebuchet MS', Verdana, sans-serif"], ['pixel', 'Pixel', "'Pixelify Sans', monospace"]];
  var WR_COLS = ['#2d2a26', '#b3261e', '#d9480f', '#e0a100', '#3f8f4f', '#1f7a8c', '#2f5fb3', '#6f4bb8', '#c2418b', '#8a5a3b', '#8c8c8c', '#ffffff'];
  var WR_LW = 800;
  var WR_HEX = /^#[0-9a-f]{6}$/i;
  var WR_SEC = [
    ['En-tête', 'PATRON : \nNiveau : \nTailles : XS / S / M / L / XL\nTaille de l’échantillon : \n'],
    ['Matériel', 'MATÉRIEL\n- Fil : … (… m / 100 g), … pelotes\n- Aiguilles : … mm (circulaires et double pointes)\n- Marqueurs de mailles\n- Aiguille à laine\n'],
    ['Échantillon', 'ÉCHANTILLON\n10 x 10 cm en jersey = … mailles et … rangs avec des aiguilles de … mm, après blocage.\n'],
    ['Tailles', 'TAILLES (tour de poitrine, en cm)\nXS : 80 · S : 88 · M : 96 · L : 104 · XL : 112\n'],
    ['Abréviations', 'ABRÉVIATIONS\nm = maille · end = endroit · env = envers · jeté = jeté · 2 ens = 2 mailles ensemble · rg = rang\n'],
    ['Montage', 'MONTAGE\nMonter … mailles. Joindre en rond sans torsader. Placer le marqueur de début de tour.\n'],
    ['Corps', 'CORPS\nRang 1 : \nRang 2 : \nRépéter les rangs 1 et 2 jusqu’à … cm.\n'],
    ['Manches', 'MANCHES\nMonter … mailles. Rang 1 : \nAugmenter 1 m de chaque côté tous les … rangs, … fois.\n'],
    ['Diagramme', 'DIAGRAMME (légende)\n□ = endroit · • = envers · ○ = jeté · ∖ = surjet simple · ∕ = 2 mailles ensemble\n'],
    ['Finitions', 'FINITIONS\nRabattre souplement. Rentrer les fils. Bloquer aux dimensions : … cm.\n']
  ];
  var WR_GARMENTS = ['Pull', 'Cardigan', 'Gilet sans manches', 'Top / débardeur', 'Robe', 'Jupe', 'Pantalon / short', 'Bonnet', 'Écharpe / snood', 'Châle', 'Chaussettes', 'Mitaines / gants', 'Couverture', 'Sac', 'Autre'];
  function wrNewDraft() { return { id: 'wd' + uid(), title: '', designer: '', garment: '', folder: 'Mes patrons', pcol: 'papier', pmodel: 'uni', font: 'douce', size: 17, color: '', mode: 'text', tool: 'pen', pen: '', psize: 4, finger: true, h: 1100, text: '', ink: [], updated: Date.now() }; }
  function wrHasContent(d) { return !!(String(d.title || '').trim() || String(d.text || '').trim() || (d.ink || []).length); }
  function wrNorm(d) {
    var n = Object.assign(wrNewDraft(), d || {});
    if (!Array.isArray(n.ink)) n.ink = [];
    if (d && d.bg && !d.pcol) { var m = { papier: ['papier', 'uni'], grille: ['papier', 'grille'], ligne: ['papier', 'ligne'], rose: ['rose', 'uni'], menthe: ['menthe', 'uni'], lilas: ['lilas', 'uni'] }[d.bg]; if (m) { n.pcol = m[0]; n.pmodel = m[1]; } }
    if (!WR_PCOL.some(function(x) { return x[0] === n.pcol; })) n.pcol = 'papier';
    if (!WR_MODEL.some(function(x) { return x[0] === n.pmodel; })) n.pmodel = 'uni';
    if (!WR_FONTS.some(function(x) { return x[0] === n.font; })) n.font = 'douce';
    n.size = Math.max(12, Math.min(28, +n.size || 17)); n.h = Math.max(600, Math.min(8000, +n.h || 1100)); n.psize = Math.max(1, Math.min(12, +n.psize || 4));
    if (n.color && !WR_HEX.test(n.color)) n.color = ''; if (n.pen && !WR_HEX.test(n.pen)) n.pen = '';
    n.mode = n.mode === 'ink' ? 'ink' : 'text'; if (['pen', 'hl', 'eraser', 'hand'].indexOf(n.tool) < 0) n.tool = 'pen';
    return n;
  }
  function wrLoadAll() {
    var l = []; try { l = JSON.parse(localStorage.getItem('knit.wrDrafts') || '[]') || []; } catch (e) {}
    l = (Array.isArray(l) ? l : []).map(wrNorm);
    try { var old = JSON.parse(localStorage.getItem('knit.wrDraft') || 'null'); if (old && typeof old === 'object' && (old.text || old.title)) l.push(wrNorm(old)); localStorage.removeItem('knit.wrDraft'); } catch (e2) {}
    return l;
  }
  function wrFavs() { var f = []; try { f = JSON.parse(localStorage.getItem('knit.wrFavCols') || '[]') || []; } catch (e) {} return f.filter(function(c) { return WR_HEX.test(c) && WR_COLS.indexOf(c) < 0; }).slice(0, 12); }
  function wrAddFav(c) { if (!WR_HEX.test(c) || WR_COLS.indexOf(c) >= 0) return; var f = wrFavs().filter(function(x) { return x !== c; }); f.unshift(c); try { localStorage.setItem('knit.wrFavCols', JSON.stringify(f.slice(0, 12))); } catch (e) {} }
  function wrSaveAll() {
    var w = KX.wr, l = KX.wrL || [];
    if (w) { w.updated = Date.now(); if (l.indexOf(w) < 0) l.unshift(w); }
    KX.wrL = l.filter(function(d) { return d === w || wrHasContent(d); });
    var st = $('#wrSaved');
    try { localStorage.setItem('knit.wrDrafts', JSON.stringify(KX.wrL)); if (st) st.textContent = '✓ Brouillon enregistré'; }
    catch (e) { if (st) st.textContent = '⚠ Mémoire pleine : brouillon non enregistré'; }
  }
  var wrTimer = 0;
  function kxWrDraft() { var st = $('#wrSaved'); if (st) st.textContent = '…'; clearTimeout(wrTimer); wrTimer = setTimeout(wrSaveAll, 350); }
  function kxWrInit() {
    if (KX.wr) return;
    KX.wrL = wrLoadAll().sort(function(a, b) { return (b.updated || 0) - (a.updated || 0); });
    KX.wr = KX.wrL[0] || wrNewDraft(); KX.wrUndo = []; KX.wrRedo = [];
  }
  function kxWords() { var w = KX.wr, t = $('#wrCount'); if (t && w) t.textContent = ((w.text.match(/\S+/g) || []).length) + ' mots'; }
  function wrTextColor(w) { return w.color || (w.pcol === 'nuit' ? '#f4efe6' : '#2d2a26'); }
  function wrPenColor(w) { return w.pen || (w.pcol === 'nuit' ? '#f4efe6' : '#2d2a26'); }
  function wrColsHtml(w) {
    var cur = w.mode === 'ink' ? w.pen : w.color;
    var all = WR_COLS.concat(wrFavs());
    return '<button type="button" class="dos-wrsw dos-wrsw--auto" data-act="kxWrCol" data-v="" aria-label="Couleur automatique" aria-pressed="' + !cur + '">A</button>' +
      all.map(function(c) { return '<button type="button" class="dos-wrsw" data-act="kxWrCol" data-v="' + c + '" style="background:' + c + '" aria-label="Couleur ' + c + '" aria-pressed="' + (cur === c) + '"></button>'; }).join('') +
      '<label class="dos-wrsw dos-wrsw--add" aria-label="Autre couleur">+<input type="color" id="wrColIn" value="#2f5fb3"></label>';
  }
  function viewWrite() {
    kxWrInit(); var w = KX.wr, au = {}, fo = { 'Mes patrons': 1 };
    S.patterns.forEach(function(p) { var n = normAuthor(p.f.designer); if (n) au[n] = 1; });
    S.folders.forEach(function(f) { if (f && f.name) fo[f.name] = 1; });
    var nDr = (KX.wrL || []).filter(wrHasContent).length;
    var fmt = function(d) { return new Date(d.updated || Date.now()).toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' }); };
    var drafts = KX.wrShowDrafts ? '<div class="dos-wrdrafts">' + ((KX.wrL || []).filter(wrHasContent).map(function(d) {
      var wc = (String(d.text || '').match(/\S+/g) || []).length;
      return '<div class="dos-wrd' + (d === w ? ' is-on' : '') + '"><button type="button" class="dos-wrd__open" data-act="kxWrOpen" data-v="' + esc(d.id) + '"><b>' + esc(d.title || 'Sans titre') + '</b><small>' + fmt(d) + ' · ' + wc + ' mots' + ((d.ink || []).length ? ' · ✍️' : '') + (d.edit ? ' · modification' : '') + (d.folder ? ' · ' + esc(d.folder) : '') + '</small></button><button type="button" class="dos-btn dos-btn--sm" data-act="kxWrDel" data-v="' + esc(d.id) + '" aria-label="Supprimer ce brouillon">✕</button></div>';
    }).join('') || '<p class="dos-muted">Aucun brouillon pour l’instant.</p>') + '</div>' : '';
    var pcols = WR_PCOL.map(function(c) { return '<button type="button" class="dos-wrsw" data-act="kxWrPcol" data-v="' + c[0] + '" style="background:' + c[2] + '" title="' + c[1] + '" aria-label="Page ' + c[1] + '" aria-pressed="' + (w.pcol === c[0]) + '"></button>'; }).join('');
    var models = WR_MODEL.map(function(m) { return '<button type="button" class="dos-btn dos-btn--chip" data-act="kxWrModel" data-v="' + m[0] + '" aria-pressed="' + (w.pmodel === m[0]) + '">' + m[1] + '</button>'; }).join('');
    var fonts = WR_FONTS.map(function(f) { return '<option value="' + f[0] + '"' + (w.font === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('');
    var tools = [['pen', '✏️ Stylo'], ['hl', '🖍️ Surligneur'], ['eraser', '🧽 Gomme'], ['hand', '✋ Défiler']].map(function(t) { return '<button type="button" class="dos-btn dos-btn--sm" data-act="kxWrTool" data-v="' + t[0] + '" aria-pressed="' + (w.tool === t[0]) + '">' + t[1] + '</button>'; }).join('');
    return dzp('<div class="top"><button class="icon-btn" data-act="tab" data-v="lib" aria-label="Retour">' + ico('back') + '</button><h1>' + (w.edit ? 'Modifier le patron' : 'Écrire un patron') + '</h1></div>') +
      '<div class="dos-wr">' +
      '<div class="dos-wr__bar"><button type="button" class="dos-btn dos-btn--sm" data-act="kxWrDrafts" aria-pressed="' + !!KX.wrShowDrafts + '">📝 Brouillons (' + nDr + ')</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxWrNew">+ Nouveau</button><span class="dos-muted" id="wrSaved"></span></div>' + drafts +
      '<div class="dos-wr__meta"><label class="dos-wr__f"><span>Titre</span><input class="dos-input" id="wrTitle" type="text" autocomplete="off" value="' + esc(w.title) + '" placeholder="Ex. : Pull raglan, col rond"></label>' +
      '<label class="dos-wr__f"><span>Créateur·rice</span><input class="dos-input" id="wrDesigner" list="wrAuthors" type="text" autocomplete="off" value="' + esc(w.designer) + '" placeholder="Votre nom"><datalist id="wrAuthors">' + Object.keys(au).map(function(n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist></label>' +
      '<label class="dos-wr__f"><span>Pièce</span><select class="dos-input" id="wrGarment"><option value="">—</option>' + WR_GARMENTS.map(function(g) { return '<option' + (w.garment === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select></label>' +
      '<label class="dos-wr__f"><span>Classer dans le dossier</span><input class="dos-input" id="wrFolder" list="wrFolders" type="text" autocomplete="off" value="' + esc(w.folder) + '" placeholder="Mes patrons"><datalist id="wrFolders">' + Object.keys(fo).map(function(n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist></label></div>' +
      '<details class="dos-wrdet" open><summary>Style de la page</summary><div class="dos-wrstyle">' +
      '<div class="dos-wrline"><span class="dos-wrlbl">Page</span><div class="dos-wrrow">' + pcols + '</div></div>' +
      '<div class="dos-wrline"><span class="dos-wrlbl">Modèle</span><div class="dos-wrrow">' + models + '</div></div>' +
      '<div class="dos-wrline"><span class="dos-wrlbl">Police</span><div class="dos-wrrow"><select class="dos-input dos-wrfont" id="wrFont" aria-label="Police">' + fonts + '</select><button type="button" class="dos-btn dos-btn--sm" data-act="kxWrSize" data-v="-1" aria-label="Texte plus petit">A−</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxWrSize" data-v="1" aria-label="Texte plus grand">A+</button></div></div>' +
      '<div class="dos-wrline"><span class="dos-wrlbl" id="wrColLbl">Couleur</span><div class="dos-wrrow" id="wrCols">' + wrColsHtml(w) + '</div></div></div></details>' +
      '<div class="dos-seg dos-wrmode" role="group" aria-label="Mode d’écriture"><button type="button" data-act="kxWrMode" data-v="text" aria-pressed="' + (w.mode === 'text') + '">⌨️ Écrire</button><button type="button" data-act="kxWrMode" data-v="ink" aria-pressed="' + (w.mode === 'ink') + '">✍️ Stylet</button></div>' +
      '<div class="dos-wr__bar" id="wrInkBar"' + (w.mode === 'ink' ? '' : ' hidden') + '>' + tools +
      '<label class="dos-wrsize">Épaisseur <input type="range" id="wrPsize" min="1" max="12" step="0.5" value="' + w.psize + '"></label>' +
      '<button type="button" class="dos-btn dos-btn--sm" data-act="kxWrUndo" aria-label="Annuler">↶</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxWrRedo" aria-label="Rétablir">↷</button>' +
      '<button type="button" class="dos-btn dos-btn--sm" data-act="kxWrFinger" aria-pressed="' + !!w.finger + '">☝️ Doigt</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxWrClearInk">🗑 Effacer le dessin</button></div>' +
      '<div class="dos-wr__bar" id="wrSecBar"' + (w.mode === 'ink' ? ' hidden' : '') + '>' + WR_SEC.map(function(sc, i) { return '<button type="button" class="dos-btn dos-btn--chip" data-act="kxWrSec" data-v="' + i + '">+ ' + esc(sc[0]) + '</button>'; }).join('') + '</div>' +
      '<div class="dos-wrp dos-wrt--' + esc(w.pmodel) + '" id="wrPage"><textarea class="dos-wrp__text" id="wrText" aria-label="Texte du patron" placeholder="Écrivez votre patron ici, ou insérez une section avec les boutons ci-dessus…">' + esc(w.text) + '</textarea><canvas class="dos-wrp__ink" id="wrInk" aria-label="Dessin au stylet"></canvas></div>' +
      '<button type="button" class="dos-btn dos-btn--sm dos-wrgrow" data-act="kxWrGrow">+ Agrandir la page</button>' +
      (w.mode === 'ink' ? '<p class="dos-muted">Écris directement sur la page avec ton stylet. Dès qu’un stylet est détecté, le doigt est ignoré (bouton « Doigt » pour le réactiver). Outil ✋ pour faire défiler la page.</p>' : '') +
      '<div class="dos-row dos-wrap dos-between"><span class="dos-muted" id="wrCount">' + ((w.text.match(/\S+/g) || []).length) + ' mots</span><div class="dos-row dos-wrap"><button type="button" class="dos-btn" data-act="kxWrPng">Image</button><button type="button" class="dos-btn" data-act="kxWrClear">Vider</button><button type="button" class="dos-btn dos-btn--primary" data-act="kxWrSave">' + (w.edit ? 'Enregistrer les modifications' : 'Enregistrer le patron') + '</button></div></div>' +
      '<p class="dos-muted">Les brouillons sont gardés automatiquement sur cet appareil. Le patron enregistré est rangé dans le dossier choisi (par défaut « Mes patrons »).</p></div>';
  }
  function wrMark(act, val) { document.querySelectorAll('[data-act="' + act + '"]').forEach(function(x) { x.setAttribute('aria-pressed', String(x.dataset.v === String(val))); }); }
  function wrApplyStyle() {
    var w = KX.wr, pg = $('#wrPage'); if (!w || !pg) return;
    var pc = WR_PCOL.find(function(x) { return x[0] === w.pcol; }) || WR_PCOL[0], dark = pc[0] === 'nuit';
    pg.style.setProperty('--wr-bg', pc[2]); pg.style.setProperty('--wr-line', dark ? 'rgba(255,255,255,.16)' : 'rgba(110,95,80,.28)'); pg.style.setProperty('--wr-line2', dark ? 'rgba(255,255,255,.07)' : 'rgba(110,95,80,.13)');
    pg.className = 'dos-wrp dos-wrt--' + w.pmodel;
    var f = WR_FONTS.find(function(x) { return x[0] === w.font; }) || WR_FONTS[0], ta = $('#wrText');
    if (ta) { ta.style.fontFamily = f[2]; ta.style.fontSize = w.size + 'px'; ta.style.color = wrTextColor(w); ta.style.caretColor = wrTextColor(w); }
    var ink = $('#wrInk'); if (ink) { var on = w.mode === 'ink' && w.tool !== 'hand'; ink.style.pointerEvents = on ? 'auto' : 'none'; ink.style.touchAction = on ? 'none' : 'auto'; }
    wrMark('kxWrPcol', w.pcol); wrMark('kxWrModel', w.pmodel); wrMark('kxWrMode', w.mode); wrMark('kxWrTool', w.tool); wrMark('kxWrCol', w.mode === 'ink' ? w.pen : w.color);
    var fg = document.querySelector('[data-act="kxWrFinger"]'); if (fg) fg.setAttribute('aria-pressed', String(!!w.finger));
    var ib = $('#wrInkBar'), sb = $('#wrSecBar'), lb = $('#wrColLbl'); if (ib) ib.hidden = w.mode !== 'ink'; if (sb) sb.hidden = w.mode === 'ink'; if (lb) lb.textContent = w.mode === 'ink' ? 'Couleur du stylo' : 'Couleur du texte';
  }
  function wrFit() {
    var w = KX.wr, pg = $('#wrPage'), c = $('#wrInk'); if (!w || !pg || !c) return;
    var cw = pg.clientWidth; if (!cw) return;
    var k = cw / WR_LW, hpx = Math.round(w.h * k), dpr = Math.min(window.devicePixelRatio || 1, 3);
    pg.style.height = hpx + 'px'; c.width = Math.round(cw * dpr); c.height = Math.round(hpx * dpr);
    KX.wrDim = { cw: cw, ch: hpx, k: k, dpr: dpr };
  }
  function wrDrawStroke(ctx, st) {
    var p = st.p, i; if (!p.length) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = st.c; ctx.fillStyle = st.c;
    if (st.t === 'h') {
      ctx.globalAlpha = 0.35; ctx.lineWidth = st.s * 5; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
      if (p.length === 1) ctx.lineTo(p[0][0] + 0.1, p[0][1]);
      for (i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
      ctx.stroke(); ctx.globalAlpha = 1; return;
    }
    if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], st.s * (0.5 + p[0][2]) / 2, 0, 6.2832); ctx.fill(); return; }
    for (i = 1; i < p.length; i++) { ctx.lineWidth = st.s * (0.5 + (p[i][2] + p[i - 1][2]) / 2); ctx.beginPath(); ctx.moveTo(p[i - 1][0], p[i - 1][1]); ctx.lineTo(p[i][0], p[i][1]); ctx.stroke(); }
  }
  function wrRedraw() {
    var w = KX.wr, c = $('#wrInk'), d = KX.wrDim; if (!w || !c || !d) return;
    var ctx = c.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(d.dpr * d.k, 0, 0, d.dpr * d.k, 0, 0);
    w.ink.forEach(function(st) { wrDrawStroke(ctx, st); });
  }
  function wrAfterRender() { if (!KX.wr) return; wrApplyStyle(); wrFit(); wrRedraw(); wrGrow(); }
  function wrGrow() {
    var ta = $('#wrText'), d = KX.wrDim, w = KX.wr; if (!ta || !d || !w) return;
    if (ta.scrollHeight > ta.clientHeight + 2) { w.h = Math.min(8000, Math.ceil((ta.scrollHeight + 60) / d.k)); wrFit(); wrRedraw(); }
  }
  var wrT2 = 0;
  window.addEventListener('resize', function() { if (S.tab !== 'write' || !KX.wr) return; clearTimeout(wrT2); wrT2 = setTimeout(function() { wrFit(); wrRedraw(); }, 150); });

  /* ---- Stylet : saisie ---- */
  var WR_ST = null;
  function wrPt(e) {
    var c = $('#wrInk'), r = c.getBoundingClientRect(), k = WR_LW / r.width;
    return [+((e.clientX - r.left) * k).toFixed(1), +((e.clientY - r.top) * k).toFixed(1), e.pointerType === 'pen' && e.pressure > 0 ? +e.pressure.toFixed(2) : 0.5];
  }
  function wrSegDist(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
    var x = a[0] + t * dx - p[0], y = a[1] + t * dy - p[1]; return Math.sqrt(x * x + y * y);
  }
  function wrHit(st, pt, r) {
    var q = st.p; if (q.length === 1) return Math.hypot(q[0][0] - pt[0], q[0][1] - pt[1]) <= r;
    for (var i = 1; i < q.length; i++) if (wrSegDist(pt, q[i - 1], q[i]) <= r) return true;
    return false;
  }
  function wrErase(pt, st) {
    var w = KX.wr, hit = [];
    w.ink.forEach(function(s2, i) { if (wrHit(s2, pt, 14 + (s2.t === 'h' ? s2.s * 2.5 : s2.s))) hit.push(i); });
    if (!hit.length) return;
    var items = []; for (var j = hit.length - 1; j >= 0; j--) { items.push({ i: hit[j], s: w.ink[hit[j]] }); w.ink.splice(hit[j], 1); }
    st.batches.push(items); wrRedraw();
  }
  document.addEventListener('pointerdown', function(e) {
    var c = e.target, w = KX.wr; if (!c || c.id !== 'wrInk' || !w || w.mode !== 'ink' || w.tool === 'hand') return;
    if (e.pointerType === 'pen' && w.finger) { w.finger = false; wrApplyStyle(); }
    if (e.pointerType === 'touch' && !w.finger) return;
    e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {}
    var pt = wrPt(e);
    if (w.tool === 'eraser') { WR_ST = { id: e.pointerId, erase: true, batches: [] }; wrErase(pt, WR_ST); return; }
    WR_ST = { id: e.pointerId, s: { t: w.tool === 'hl' ? 'h' : 'p', c: wrPenColor(w), s: w.psize, p: [pt] } };
    var ctx = c.getContext('2d'), d = KX.wrDim; ctx.setTransform(d.dpr * d.k, 0, 0, d.dpr * d.k, 0, 0); wrDrawStroke(ctx, WR_ST.s);
  }, { passive: false });
  document.addEventListener('pointermove', function(e) {
    if (!WR_ST || e.pointerId !== WR_ST.id) return; var w = KX.wr, c = $('#wrInk'); if (!w || !c) return;
    e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
    evs.forEach(function(ev) {
      var pt = wrPt(ev);
      if (WR_ST.erase) { wrErase(pt, WR_ST); return; }
      var q = WR_ST.s.p, last = q[q.length - 1];
      if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) < 0.8) return;
      q.push(pt);
      var ctx = c.getContext('2d'), d = KX.wrDim; ctx.setTransform(d.dpr * d.k, 0, 0, d.dpr * d.k, 0, 0);
      wrDrawStroke(ctx, { t: WR_ST.s.t, c: WR_ST.s.c, s: WR_ST.s.s, p: [last, pt] });
    });
  }, { passive: false });
  function wrEnd(e) {
    if (!WR_ST || e.pointerId !== WR_ST.id) return; var w = KX.wr, st = WR_ST; WR_ST = null; if (!w) return;
    if (st.erase) { if (st.batches.length) { KX.wrUndo.push({ t: 'del', batches: st.batches }); KX.wrRedo = []; kxWrDraft(); } return; }
    st.s.p.forEach(function(q) { q[2] = +q[2].toFixed(2); });
    w.ink.push(st.s); KX.wrUndo.push({ t: 'add', s: st.s }); KX.wrRedo = []; wrRedraw(); kxWrDraft();
  }
  document.addEventListener('pointerup', wrEnd); document.addEventListener('pointercancel', wrEnd);
  function wrUndo() {
    var w = KX.wr, a = (KX.wrUndo || []).pop(); if (!w || !a) return;
    if (a.t === 'add') { var i = w.ink.indexOf(a.s); if (i >= 0) w.ink.splice(i, 1); }
    else for (var b = a.batches.length - 1; b >= 0; b--) a.batches[b].slice().sort(function(x, y) { return x.i - y.i; }).forEach(function(it) { w.ink.splice(Math.min(it.i, w.ink.length), 0, it.s); });
    KX.wrRedo.push(a); wrRedraw(); kxWrDraft();
  }
  function wrRedo() {
    var w = KX.wr, a = (KX.wrRedo || []).pop(); if (!w || !a) return;
    if (a.t === 'add') w.ink.push(a.s);
    else a.batches.forEach(function(items) { items.forEach(function(it) { var i = w.ink.indexOf(it.s); if (i >= 0) w.ink.splice(i, 1); }); });
    KX.wrUndo.push(a); wrRedraw(); kxWrDraft();
  }

  /* ---- Export : page en image (modèle + texte + dessin) ---- */
  function wrDrawTpl(ctx, W, H, m, line, line2, cssK) {
    var u = 28 * cssK, x, y; ctx.lineWidth = Math.max(1, cssK);
    function hl(yy, col) { ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(0, yy + 0.5); ctx.lineTo(W, yy + 0.5); ctx.stroke(); }
    function vl(xx, col) { ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(xx + 0.5, 0); ctx.lineTo(xx + 0.5, H); ctx.stroke(); }
    if (m === 'ligne') for (y = 16 * cssK + u; y < H; y += u) hl(y - 1, line);
    else if (m === 'grille') { for (x = 0; x < W; x += u) vl(x, line); for (y = 0; y < H; y += u) hl(y, line); }
    else if (m === 'points') { ctx.fillStyle = line; for (y = u / 2; y < H; y += u) for (x = u / 2; x < W; x += u) { ctx.beginPath(); ctx.arc(x, y, 1.4 * cssK, 0, 6.2832); ctx.fill(); } }
    else if (m === 'mm') { var f = 7 * cssK, g = 35 * cssK; for (x = 0; x < W; x += f) vl(x, line2); for (y = 0; y < H; y += f) hl(y, line2); for (x = 0; x < W; x += g) vl(x, line); for (y = 0; y < H; y += g) hl(y, line); }
    else if (m === 'mailles') { var sx = 18 * cssK, sy = 25 * cssK; for (x = 0; x < W; x += sx) vl(x, line); for (y = 0; y < H; y += sy) hl(y, line); }
  }
  function wrExportCanvas(w, outW) {
    var d = KX.wrDim || { cw: 700 }, k = outW / WR_LW, cssK = outW / d.cw, H = Math.round(w.h * k);
    var c = document.createElement('canvas'); c.width = outW; c.height = H; var ctx = c.getContext('2d');
    var pc = WR_PCOL.find(function(x) { return x[0] === w.pcol; }) || WR_PCOL[0], dark = pc[0] === 'nuit';
    ctx.fillStyle = pc[2]; ctx.fillRect(0, 0, outW, H);
    wrDrawTpl(ctx, outW, H, w.pmodel, dark ? 'rgba(255,255,255,.16)' : 'rgba(110,95,80,.28)', dark ? 'rgba(255,255,255,.07)' : 'rgba(110,95,80,.13)', cssK);
    var f = WR_FONTS.find(function(x) { return x[0] === w.font; }) || WR_FONTS[0], fs = w.size * cssK, lh = 28 * cssK, maxW = outW - 36 * cssK, y = 16 * cssK;
    ctx.font = fs + 'px ' + f[2]; ctx.fillStyle = wrTextColor(w); ctx.textBaseline = 'alphabetic';
    String(w.text || '').split('\n').forEach(function(par) {
      var words = par.split(' '), ln = '';
      function put() { ctx.fillText(ln, 18 * cssK, y + lh / 2 + fs * 0.35); y += lh; }
      words.forEach(function(wd) { var t = ln ? ln + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && ln) { put(); ln = wd; } else ln = t; });
      put();
    });
    ctx.setTransform(k, 0, 0, k, 0, 0); w.ink.forEach(function(st) { wrDrawStroke(ctx, st); });
    return c;
  }
  async function wrEditOpen(pid) {
    var pt = S.patterns.find(function(x) { return x.id === pid; }); if (!pt) return;
    kxWrInit(); wrSaveAll();
    var ex = (KX.wrL || []).find(function(d) { return d.edit === pid; });
    if (!ex) {
      var d = null, raw = String(pt.raw || ''), plain = /^\(Patron écrit au stylet/.test(raw) ? '' : raw;
      try { var bl = await loadBlob('wrsrc_' + pid); if (bl) d = wrNorm(JSON.parse(await bl.text())); } catch (e) {}
      if (!d) d = wrNorm({});
      d.id = 'wd' + uid(); d.edit = pid; d.updated = Date.now();
      d.title = pt.title || ''; d.designer = pt.f.designer || ''; d.garment = pt.f.garment || ''; d.text = plain;
      d.folder = (S.folders.find(function(f) { return f.id === pt.folder; }) || {}).name || '';
      KX.wrL = KX.wrL || []; KX.wrL.unshift(d); ex = d;
    }
    KX.wr = ex; KX.wrUndo = []; KX.wrRedo = []; KX.wrShowDrafts = false; wrSaveAll(); S.tab = 'write'; render(); window.scrollTo(0, 0);
  }
  function kxWrAct(a, b, v) {
    if (a === 'kxWrEdit') { wrEditOpen(b.dataset.id); return; }
    var w = KX.wr; if (!w) return;
    if (a === 'kxWrPcol') { w.pcol = v; wrApplyStyle(); kxWrDraft(); }
    else if (a === 'kxWrModel') { w.pmodel = v; wrApplyStyle(); kxWrDraft(); }
    else if (a === 'kxWrSize') { w.size = Math.max(12, Math.min(28, w.size + (+v))); wrApplyStyle(); wrGrow(); kxWrDraft(); }
    else if (a === 'kxWrCol') { if (v && !WR_HEX.test(v)) return; if (w.mode === 'ink') w.pen = v; else w.color = v; wrApplyStyle(); kxWrDraft(); }
    else if (a === 'kxWrMode') { w.mode = v === 'ink' ? 'ink' : 'text'; if (w.mode === 'ink' && w.tool === 'hand') w.tool = 'pen'; render(); kxWrDraft(); }
    else if (a === 'kxWrTool') { w.tool = v; wrApplyStyle(); kxWrDraft(); }
    else if (a === 'kxWrFinger') { w.finger = !w.finger; wrApplyStyle(); kxWrDraft(); }
    else if (a === 'kxWrUndo') wrUndo();
    else if (a === 'kxWrRedo') wrRedo();
    else if (a === 'kxWrClearInk') {
      if (!w.ink.length) return;
      askConfirm('Effacer le dessin ?', 'Tout ce qui est écrit au stylet sur cette page sera effacé (le texte tapé reste).', 'Effacer').then(function(ok) { if (!ok) return; w.ink = []; KX.wrUndo = []; KX.wrRedo = []; wrRedraw(); kxWrDraft(); });
    }
    else if (a === 'kxWrGrow') { w.h = Math.min(8000, w.h + 500); wrFit(); wrRedraw(); kxWrDraft(); }
    else if (a === 'kxWrDrafts') { KX.wrShowDrafts = !KX.wrShowDrafts; wrSaveAll(); render(); }
    else if (a === 'kxWrNew') { wrSaveAll(); KX.wr = wrNewDraft(); KX.wrUndo = []; KX.wrRedo = []; KX.wrShowDrafts = false; render(); window.scrollTo(0, 0); }
    else if (a === 'kxWrOpen') {
      var o = (KX.wrL || []).find(function(x) { return x.id === v; }); if (!o) return;
      wrSaveAll(); KX.wr = o; KX.wrUndo = []; KX.wrRedo = []; KX.wrShowDrafts = false; render(); window.scrollTo(0, 0);
    }
    else if (a === 'kxWrDel') {
      var dd = (KX.wrL || []).find(function(x) { return x.id === v; }); if (!dd) return;
      askConfirm('Supprimer ce brouillon ?', '« ' + (dd.title || 'Sans titre') + ' » sera supprimé.', 'Supprimer').then(function(ok) {
        if (!ok) return; KX.wrL = KX.wrL.filter(function(x) { return x !== dd; });
        if (KX.wr === dd) { KX.wr = KX.wrL.find(wrHasContent) || wrNewDraft(); KX.wrUndo = []; KX.wrRedo = []; }
        wrSaveAll(); render();
      });
    }
    else if (a === 'kxWrSec') {
      var ta = $('#wrText'), sc = WR_SEC[+v]; if (!ta || !sc) return;
      var pos = ta.selectionEnd == null ? ta.value.length : ta.selectionEnd, before = ta.value.slice(0, pos), after = ta.value.slice(pos);
      var pre = !before ? '' : /\n\n$/.test(before) ? '' : /\n$/.test(before) ? '\n' : '\n\n';
      ta.value = before + pre + sc[1] + '\n' + after; w.text = ta.value; kxWrDraft(); kxWords(); wrGrow();
      ta.focus(); ta.selectionStart = ta.selectionEnd = (before + pre + sc[1]).length;
    } else if (a === 'kxWrClear') {
      askConfirm('Vider ce brouillon ?', 'Le texte, le dessin, le titre et les champs seront effacés.', 'Vider').then(function(ok) {
        if (!ok) return; Object.assign(w, wrNewDraft(), { id: w.id, edit: w.edit, img: w.img }); KX.wrUndo = []; KX.wrRedo = []; wrSaveAll(); render();
      });
    } else if (a === 'kxWrPng') {
      if (!(w.text || '').trim() && !w.ink.length) { toast('La page est vide.'); return; }
      wrExportCanvas(w, 1600).toBlob(function(bl) { if (bl) shareOrDownload(((w.title || 'patron').replace(/[^\w\- ]+/g, '_')) + '.png', bl, 'image/png'); }, 'image/png');
    } else if (a === 'kxWrSave') {
      var title = (w.title || '').trim(), txt = (w.text || '').trim(), hasInk = w.ink.length > 0;
      if (!title) { toast('Donnez un titre au patron.'); var ti = $('#wrTitle'); if (ti) ti.focus(); return; }
      if (!txt && !hasInk) { toast('Écrivez d’abord quelques lignes.'); return; }
      var raw = (txt || '(Patron écrit au stylet : voir les photos du patron.)').slice(0, 90000);
      var tp = w.edit ? S.patterns.find(function(x) { return x.id === w.edit; }) : null, isEdit = !!tp, np;
      var des = (w.designer || '').trim() ? normAuthor(w.designer) : '';
      if (isEdit) {
        np = tp; patSetField(np, 'title', title); patSetRaw(np, raw); patSetFact(np, 'designer', des); patSetFact(np, 'garment', w.garment || '');
      } else {
        np = newPattern(title, raw, { written: 1 });
        if (des) patSetFact(np, 'designer', des);
        if (w.garment) patSetFact(np, 'garment', w.garment);
        patternsPrepend(np);
      }
      var fname = (w.folder || '').trim();
      try { if (fname) patSetFolder(np, folderFor(fname).id); else if (isEdit) patSetFolderField(np, ''); } catch (e) {}
      var finish = function(imgId) {
        w.img = imgId || '';
        var src = Object.assign({}, w); delete src.edit;
        saveBlob('wrsrc_' + np.id, new Blob([JSON.stringify(src)], { type: 'application/json' })).catch(function() {});
        persist(); KX.wrL = (KX.wrL || []).filter(function(x) { return x !== w; }); KX.wr = null; wrSaveAll();
        openP(np.id);
      };
      var oldImg = isEdit && w.img && (np.photos || []).some(function(x) { return x.id === w.img; }) ? w.img : '';
      if (hasInk) {
        wrExportCanvas(w, 1600).toBlob(function(bl) {
          (async function() {
            var id = oldImg;
            try { if (!id) { id = patmNewId('img_'); await patmSave(id, bl); patAddPhoto(np, id, 'modele'); } else await patmSave(id, bl); }
            catch (e) { toast('Le dessin n’a pas pu être enregistré.'); id = oldImg; }
            finish(id);
          })();
        }, 'image/png');
      } else {
        if (oldImg) { var ix = (np.photos || []).findIndex(function(x) { return x.id === oldImg; }); if (ix >= 0) { var rem = np.photos.splice(ix, 1)[0]; if (rem && rem.id) patmDiscard(rem.id); } }
        finish('');
      }
    }
  }
  function kxWrField(e) {
    var t = e.target, w = KX.wr; if (!w || !t.id) return;
    if (t.id === 'wrTitle') w.title = t.value; else if (t.id === 'wrDesigner') w.designer = t.value; else if (t.id === 'wrGarment') w.garment = t.value; else if (t.id === 'wrFolder') w.folder = t.value;
    else if (t.id === 'wrText') { w.text = t.value; kxWords(); wrGrow(); }
    else if (t.id === 'wrFont') { w.font = t.value; wrApplyStyle(); wrGrow(); }
    else if (t.id === 'wrPsize') { w.psize = Math.max(1, Math.min(12, +t.value || 4)); }
    else if (t.id === 'wrColIn') {
      if (!WR_HEX.test(t.value)) return; if (w.mode === 'ink') w.pen = t.value; else w.color = t.value;
      if (e.type === 'change') { wrAddFav(t.value); var cb = $('#wrCols'); if (cb) cb.innerHTML = wrColsHtml(w); }
      wrApplyStyle();
    } else return;
    kxWrDraft();
  }
  document.addEventListener('input', kxWrField); document.addEventListener('change', kxWrField);

  var lastView = '';
  var lastTabs = '';
  function render() {
    if (S.pwHash && !S.unlocked) {
      if (S.toolSheet) { S.toolSub = S.toolSheet.prevSub || ''; S.toolSheet = null; toolSheetSync(); }
      syncLockScreen();
      return;
    }
    /* Patch 146 : la feuille d'outil ne survit pas à un changement de page ni à la disparition de son projet */
    if (S.toolSheet && (S.tab !== S.toolSheet.tab || (S.toolSheet.projectId && !S.projects.some(function(x) { return x.id === S.toolSheet.projectId; })))) { S.toolSub = S.toolSheet.prevSub || ''; S.toolSheet = null; }
    var vk = S.tab + '|' + S.sub + '|' + S.curProj + '|' + S.cur + '|' + (S.toolSheet ? S.toolSheet.prevSub : S.toolSub), sy = vk === lastView ? window.scrollY : 0;
    var a = document.activeElement, keepId = a && a.id && /^(q|title|rawText|pasteText|pasteTitle|newFolder|renameIn|scratchpad|docTitle|docBody|docQ|toolQ|igUrl|igTitle|ideaTitle|ideaNote|pjDraft|pjNotes)$/.test(a.id) ? a.id : null;
    var h = '';
    if (S.tab === 'home') h = viewHome();
    else if (S.tab === 'write') h = viewWrite();
    else if (S.tab === 'lib') h = KX.historyView === 'patterns' ? viewArchiveHistory('patterns') : atelierSw() + viewLib();
    else if (S.tab === 'add') h = viewAdd();
    else if (S.tab === 'det') h = viewDet();
    else if (S.tab === 'pj') h = atelierSw() + viewPj();
    else if (S.tab === 'pjd') h = viewPjd();
    else if (S.tab === 'gau') h = window.knGauge && window.knGauge.view ? window.knGauge.view() : '<p class="dos-muted">Chargement…</p>';
    else if (S.tab === 'xls') h = window.knTableur && window.knTableur.view ? window.knTableur.view() : '<p class="dos-muted">Chargement…</p>';
    else if (S.tab === 'find') h = viewFind();
    else if (S.tab === 'fav') h = viewFav();
    else if (S.tab === 'wish') h = viewWish();
    else if (S.tab === 'shop') h = viewShop();
    else if (S.tab === 'calc') h = S.toolSheet ? toolWithSub(S.toolSheet.prevSub, viewTools) : viewTools();
    else if (S.tab === 'doc') h = viewDocs();
    else if (S.tab === 'idea') h = KX.historyView === 'pins' ? viewArchiveHistory('pins') : viewIdeas();
    else h = viewSettings();

    document.body.dataset.view=S.tab;
    if(S.pdfToolReturn && !V.pdf) h='<button class="btn primary pdf-return" data-act="pdfToolsReturn">Revenir au PDF'+(S.pdfToolReturn.projectId?' de « '+esc((S.projects.find(function(p){return p.id===S.pdfToolReturn.projectId;})||{}).name||'WIP')+' »':'')+'</button>'+h;
    if (S.busy) {
      h += '<div class="note info" style="position:fixed;left:16px;right:16px;bottom:calc(80px + env(safe-area-inset-bottom,0px));z-index:25;max-width:748px;margin:0 auto;box-shadow:0 4px 16px rgba(0,0,0,0.2)">' +
        '<span class="spin"></span><span class="grow">' + esc(S.busy) + '</span><button class="btn small" data-act="cancel">Annuler</button></div>';
    }
    h = blissWindow(h);
    document.body.setAttribute('data-tab', S.tab);
    $('#view').innerHTML = h + tmBar();
    var pdfSheetBody = document.getElementById('pdfToolSheetBody');
    if (pdfSheetBody && S.pdfToolReturn && SHEET.mode !== 'note') { pdfSheetBody.innerHTML = viewTools() + toolNoteHtml(); var phd = document.getElementById('pdfToolHead'); if (phd) phd.innerHTML = sheetHeadHtml(); }
    document.body.classList.toggle('has-sel', !!(S.tab === 'idea' && S.pinSel));
    document.body.classList.toggle('inspo-pick', !!(S.tab === 'idea' && S.inspoTarget));
    { var tpb = $('#topbar'), tpHtml = blissTopbar(); if (tpb.innerHTML !== tpHtml) tpb.innerHTML = tpHtml; tpb.hidden = false; }
    var tbHtml = tabbar();
    if (tbHtml !== lastTabs) { $('#tabs').innerHTML = tbHtml; lastTabs = tbHtml; }
    lastView = vk;
    pjPopSync();
    pinPopSync();
    toolSheetSync();
    if (sy) window.scrollTo(0, sy);
    if (keepId) {
      var e = document.getElementById(keepId);
      if (e) e.focus();
    }
    resolveLazyMedia();
    if (S.tab === 'find' && !S.fq) { var gq0 = $('#gq'); if (gq0) gq0.focus(); }
    if (S.tab === 'lib') queueThumbs();
    if (S.tab === 'write') wrAfterRender();
  }

  /* ============ Événements ============ */
  function refreshMeta(p) {
    var c = Math.round(completeness(p) * 100), b = $('#cbar'), t = $('#cpct');
    if (b) b.style.width = c + '%';
    if (t) t.textContent = c + ' %';
  }

  /* ============ knittingOS (patch 94) : accueil, menu « + », veille des nouveautés ============ */
  var KX = {
    news: null, newsBusy: false, wr: null,
    sort: load('carnet.archiveBureau.patterns.session', null),
    sortOn: !!load('carnet.archiveBureau.patterns.active', false),
    pinSort: load('carnet.archiveBureau.pins.session', null),
    pinSortOn: false,
    match: load('carnet.patronMatch.session', null),
    matchOn: !!load('carnet.patronMatch.active', false)
  };
  function kxArchiveSave(kind, state, active) {
    keep('carnet.archiveBureau.' + kind + '.session', state || null);
    keep('carnet.archiveBureau.' + kind + '.active', !!active);
  }

  function kxArchiveSoundEnabled() { return load('carnet.archiveBureau.sound.enabled', true) !== false; }
  function kxArchivePlaySound(kind) {
    if (!kxArchiveSoundEnabled()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = KX.audioContext || (KX.audioContext = new AC());
      if (ctx.state === 'suspended') ctx.resume();
      var osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
      var f = kind === 'undo' ? 420 : kind === 'paper' ? 560 : 680;
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(180, f * .72), now + .075);
      gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.055, now + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .11);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + .12);
    } catch (_) { /* Audio indisponible : le jeu reste entièrement utilisable. */ }
  }
  function kxArchiveSoundButton(action) {
    return '<button type="button" class="dos-btn dos-btn--sm" data-act="' + action + '" aria-pressed="' + kxArchiveSoundEnabled() + '">Son : ' + (kxArchiveSoundEnabled() ? 'activé' : 'désactivé') + '</button>';
  }
  function kxArchiveHistory(kind, entry) {
    var key = 'carnet.archiveBureau.' + kind + '.history';
    var rows = load(key, []);
    if (!Array.isArray(rows)) rows = [];
    rows.unshift(Object.assign({ at: Date.now() }, entry));
    keep(key, rows.slice(0, 500));
  }
  function kxLoadSources() {
    if (KX.sources || KX.srcBusy) return; KX.srcBusy = true;
    fetch('tools/veille-sources.json', { cache: 'no-cache' }).then(function(r) { if (!r.ok) throw new Error('absent'); return r.json(); })
      .then(function(l) { KX.sources = Array.isArray(l) ? l : []; }).catch(function() { KX.sources = null; })
      .then(function() { KX.srcBusy = false; if (KX.sources && S.tab === 'home') render(); });
  }
  function kxLoadNews(force) {
    kxLoadSources();
    if (KX.newsBusy || (KX.news && !force)) return;
    KX.newsBusy = true;
    fetch('nouveautes.json', { cache: 'no-cache' }).then(function(r) { if (!r.ok) throw new Error('absent'); return r.json(); })
      .then(function(l) { KX.news = Array.isArray(l) ? l : []; KX.newsErr = ''; })
      .catch(function() { KX.news = []; KX.newsErr = 'absent'; })
      .then(function() { KX.newsBusy = false; if (S.tab === 'home') render(); });
  }
  function kxAgo(t) {
    var d = Date.now() - (typeof t === 'number' ? t : Date.parse(t)); if (!isFinite(d) || d < 0) return '';
    var j = Math.floor(d / 864e5);
    return j < 1 ? 'aujourd’hui' : j === 1 ? 'hier' : j < 31 ? 'il y a ' + j + ' j' : j < 365 ? 'il y a ' + Math.floor(j / 30) + ' mois' : '';
  }
  function kxPinImg(it) {
    if (!it.mediaId || it.mediaType === 'video') return '<span class="ph">' + esc((it.title || 'Épingle').slice(0, 24)) + '</span>';
    var u = getBlobUrl(it.mediaId);
    return u ? '<img loading="lazy" src="' + esc(u) + '" alt="' + esc(it.title || 'Épingle') + '">' : '<img loading="lazy" data-blob-id="' + esc(it.mediaId) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="' + esc(it.title || 'Épingle') + '">';
  }
  /* ============ Patch 116 : accueil vivant (pastilles cliquables, Reprendre, Surprends-moi, compagnon) ============ */
  var HM = { until: 0, msg: '', t: 0, surprise: null };
  var HM_NAMES = { ophanim: 'Ophanim', bunny: 'Lemon', cat: 'Fibonacci', turtle: 'Leto', yarn: 'Lovelace', octo: 'Chopard', narwhal: 'Socrate', snail: 'Platon', frog: 'Artemis', sheep: 'Diana', button: 'Avicenne', llama: 'Firnas', starfish: 'Hypatie', giraffe: 'Tesla', dalmatian: 'Newton', koala: 'Galilée', crab: 'Curie', kiwi: 'Kiwi' };
  function hmPalRaw() {
    var own = load('carnet.companion', ''); if (HM_NAMES[own]) return own;
    try { var pf = JSON.parse(localStorage.getItem('wipProfileStudioV3') || '{}'); if (pf && HM_NAMES[pf.pal]) return pf.pal; } catch (e) { /* profil absent : compagnon par défaut */ }
    return 'bunny';
  }
  /* Patch 203 : un seul compagnon gratuit (celui de départ, modifiable dans Réglages) ; les autres s'adoptent contre des pelotes 🧶. Manger et Jouer coûtent des 🧶, Câlin est gratuit. */
  var PALS_KEY = 'knitos.pals', PAL_PRICE = 20, PAL_COST = { manger: 1, jouer: 1 };
  function palsSave(o) { try { localStorage.setItem(PALS_KEY, JSON.stringify(o)); } catch (e) {} }
  function palsGet() {
    var o = null; try { o = JSON.parse(localStorage.getItem(PALS_KEY) || 'null'); } catch (e) {}
    if (!o || !HM_NAMES[o.free]) { o = { free: hmPalRaw(), bought: [] }; palsSave(o); }
    o.bought = (Array.isArray(o.bought) ? o.bought : []).filter(function(k, i, a) { return HM_NAMES[k] && k !== o.free && a.indexOf(k) === i; });
    return o;
  }
  function palOwned(id) { var o = palsGet(); return id === o.free || o.bought.indexOf(id) >= 0; }
  function hmPal() { var r = hmPalRaw(); return palOwned(r) ? r : palsGet().free; }
  function hmSpr() { return typeof SPR !== 'undefined' ? SPR : null; }
  function hmState() {
    if (Date.now() < HM.until) return 'happy';
    if (hmSpr()) return 'action';
    var h = new Date().getHours();
    return h >= 23 || h < 6 ? 'sleep' : 'idle';
  }
  function hmLine() {
    if (Date.now() < HM.until && HM.msg) return HM.msg;
    var s = hmState();
    return s === 'sleep' ? 'Zzz…' : s === 'action' ? 'Sprint en cours, courage !' : S.projects.some(function(p) { return pjStageOf(p) === 'wip'; }) ? 'Coucou ! On reprend un WIP ?' : 'Coucou !';
  }
  function hmPalHtml() {
    var id = hmPal();
    return '<div class="dos-hmpal"><button type="button" class="dos-hmpal__btn" data-act="kxHmPal" aria-label="Caresser ' + esc(HM_NAMES[id]) + '"><img class="dos-hmpal__img" data-hmpal src="' + sprFrameSrc(id, hmState()) + '" alt=""></button>' +
      '<div class="dos-col"><span class="dos-hmpal__bub" data-hmbub aria-live="polite">' + esc(hmLine()) + '</span><button type="button" class="dos-btn dos-btn--sm" data-act="kxHmPalOpen">Changer</button></div></div>';
  }
  function hmPaint(hop) {
    var im = document.querySelector('[data-hmpal]'); if (!im) return;
    im.src = sprFrameSrc(hmPal(), hmState());
    im.classList.toggle('is-happy', !!hop);
    var bu = document.querySelector('[data-hmbub]'); if (bu) bu.textContent = hmLine();
  }
  function hmCheer(msg) {
    HM.until = Date.now() + 2200; HM.msg = msg; hmPaint(true);
    clearTimeout(HM.t); HM.t = setTimeout(function() { HM.msg = ''; HM.until = 0; hmPaint(false); }, 2300);
  }
  function hmImg(id, alt) {
    if (!id) return '<span class="ph">' + esc((alt || 'Projet').slice(0, 24)) + '</span>';
    var u = getBlobUrl(id);
    return u ? '<img loading="lazy" src="' + esc(u) + '" alt="">' : '<img loading="lazy" data-blob-id="' + esc(id) + '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="">';
  }
  function hmResumeHtml() {
    var w = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; });
    if (!w.length) return '';
    w.sort(function(x, y) { return (lastActivity(y) || 0) - (lastActivity(x) || 0); });
    var cards = w.map(function(pr) {
      var id = esc(pr.id), sp = hmSpr(), run = sp && sp.id === pr.id;
      return '<article class="dos-panel dos-hmwip"><button type="button" class="dos-hmwip__img" data-act="openPj" data-id="' + id + '" aria-label="Ouvrir ' + esc(pr.name || 'le projet') + '">' + hmImg(pjCoverId(pr), pr.name) + '</button>' +
        '<b>' + esc(pr.name || 'Projet') + '</b><span class="dos-muted"><span data-hmrow="' + id + '">' + (pr.rows || 0) + '</span> rang' + ((pr.rows || 0) > 1 ? 's' : '') + (pr.rowsTotal > 0 ? ' sur ' + esc(pr.rowsTotal) : '') + '</span>' +
        '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="kxHmRow" data-id="' + id + '">+1 rang</button>' +
        (run ? '<span class="dos-tool__val" data-sprleft>' + sprFmt(sp.end - Date.now()) + '</span><button type="button" class="dos-btn dos-btn--sm" data-act="kxSprStop">Arrêter</button>'
          : '<button type="button" class="dos-btn dos-btn--sm" data-act="kxHmSpr" data-id="' + id + '" data-v="10">Sprint 10 min</button>') + '</div></article>';
    }).join('');
    return '<section class="dos-home__sec" aria-labelledby="hmR"><h2 id="hmR">Reprendre</h2><div class="dos-home__row dos-hmrow">' + cards + '</div></section>';
  }
  function hmSurpriseHtml() {
    var s = HM.surprise; if (!s) return '';
    var more = '<button type="button" class="dos-btn dos-btn--sm" data-act="kxHmRand">Une autre</button><button type="button" class="dos-btn dos-btn--sm" data-act="kxHmRandClose">Fermer</button>';
    if (s.k === 'p') {
      var p = S.patterns.find(function(x) { return x.id === s.id; }); if (!p) { HM.surprise = null; return ''; }
      var meta = [p.f && p.f.designer ? normAuthor(p.f.designer) : '', p.f && p.f.garment || ''].filter(Boolean).join(' · ');
      return '<div class="dos-panel dos-hmsur"><span class="dos-hmsur__img">' + coverImgHtml(p, p.title) + '</span><div class="dos-hmsur__txt"><small class="dos-muted">SURPRISE · PATRON</small><b>' + esc(p.title) + '</b><span class="dos-muted">' + esc(meta) + '</span></div><div class="dos-col"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="open" data-id="' + esc(p.id) + '">Ouvrir</button>' + more + '</div></div>';
    }
    var it = (S.ideas || []).find(function(x) { return x.id === s.id; }); if (!it) { HM.surprise = null; return ''; }
    return '<div class="dos-panel dos-hmsur"><span class="dos-hmsur__img">' + kxPinImg(it) + '</span><div class="dos-hmsur__txt"><small class="dos-muted">SURPRISE · ÉPINGLE</small><b>' + esc(it.title || 'Sans titre') + '</b><span class="dos-muted">' + esc(it.tag || 'Inspiration') + '</span></div><div class="dos-col"><button type="button" class="dos-btn dos-btn--primary dos-btn--sm" data-act="tab" data-v="idea">Voir dans Idées</button>' + more + '</div></div>';
  }
  function hmPalOpen() {
    var el = $('#dlg'), cur = hmPal();
    el.innerHTML = dz('<div class="box" role="dialog" aria-modal="true" aria-labelledby="hmPT"><h2 id="hmPT">Mon compagnon</h2><p class="sub">Qui t’accompagne ? Les autres s’adoptent contre des 🧶 (Réglages ou Soins du sprint).</p><div class="dos-hmpick">' +
      Object.keys(HM_NAMES).filter(palOwned).map(function(id) { return '<button type="button" class="dos-hmpick__b" data-act="kxHmPick" data-v="' + id + '" aria-pressed="' + (id === cur) + '"><img src="assets/companion/' + id + '-idle.png" alt=""><small>' + esc(HM_NAMES[id]) + '</small></button>'; }).join('') +
      '</div><button type="button" class="btn" data-act="kxAddClose">Fermer</button></div>');
    el.hidden = false; var f = el.querySelector('button'); if (f) f.focus();
  }
  function kxHmAct(a, b, v) {
    if (a === 'kxHmGo') {
      if (v === 'sort' && unfiledPatterns().length) { kxAct('kxGoSort', b, v); return; }
      S.tab = v === 'pj' ? 'pj' : 'lib'; S.fOpen = ''; render(); window.scrollTo(0, 0);
    } else if (a === 'kxHmRow') {
      var pr = S.projects.find(function(x) { return x.id === b.dataset.id; }); if (!pr) return;
      rowsApply(pr, 1); saveSoonPj();
      document.querySelectorAll('[data-hmrow]').forEach(function(el) { if (el.dataset.hmrow === pr.id) el.textContent = pr.rows || 0; });
      hmCheer(['Un rang de plus !', 'Bravo !', 'Ça avance !', 'Maille après maille…'][(pr.rows || 0) % 4]);
    } else if (a === 'kxHmSpr') {
      var ps = S.projects.find(function(x) { return x.id === b.dataset.id; }), sm = parseInt(v, 10);
      if (SPR) { toast('Un sprint est déjà en cours.'); return; }
      if (ps && sm > 0) { var sn = Date.now(); sprSet({ id: ps.id, dur: sm * 60000, start: sn, end: sn + sm * 60000, rows0: ps.rows || 0 }); render(); }
    } else if (a === 'kxHmPal') {
      var n = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; }).length;
      hmCheer(SPR ? 'Tu gères !' : ['Coucou ! 💛', 'Un petit rang ?', 'Pause thé ?', n ? 'Tu as ' + n + ' WIP en cours.' : 'On commence un projet ?'][Math.floor(Math.random() * 4)]);
    } else if (a === 'kxHmPalOpen') hmPalOpen();
    else if (a === 'kxHmPick') { if (!palOwned(v)) { toast('Adopte-le d’abord avec des 🧶 (Réglages).'); return; } keep('carnet.companion', v); kxAddClose(); render(); }
    else if (a === 'kxHmRand') {
      var pool = S.patterns.map(function(p) { return { k: 'p', id: p.id }; }).concat((S.ideas || []).filter(function(i) { return i.mediaId && i.mediaType !== 'video'; }).map(function(i) { return { k: 'i', id: i.id }; }));
      if (pool.length > 1 && HM.surprise) pool = pool.filter(function(x) { return x.id !== HM.surprise.id; });
      if (!pool.length) { toast('Ajoute un patron ou une épingle pour être surpris·e.'); return; }
      HM.surprise = pool[Math.floor(Math.random() * pool.length)]; render();
    } else if (a === 'kxHmRandClose') { HM.surprise = null; render(); }
    else if (a === 'kxHmPalFold') { var wy = window.scrollY; keep('carnet.palOpen', !palFoldOn()); render(); window.scrollTo(0, wy); }
    else if (a === 'kxHmCare') palCare(v);
    else if (a === 'kxHmSwitch') palSwitch(v);
    else if (a === 'kxHmSay') palSend(v);
  }
  /* ============ Patch 117 : Nouveautés interactives + compagnon dans le Sprint ============ */
  function kxNewsSeenList() { var s = load('carnet.newsSeen', []); return Array.isArray(s) ? s : []; }
  function kxNewsMark(links) {
    var s = kxNewsSeenList(); links.forEach(function(u) { if (s.indexOf(u) < 0) s.push(u); });
    keep('carnet.newsSeen', s.slice(-300));
  }
  function hmEmpty(inner) { return '<div class="dos-panel dos-panel--dashed dos-hmempty"><img class="dos-hmempty__img" src="assets/companion/' + hmPal() + '-sleep.png" alt=""><div class="dos-col">' + inner + '</div></div>'; }
  function kxNameMatch(k, f) { return !!k && !!f && (k === f || (k.length >= 4 && f.length >= 4 && (k.indexOf(f) >= 0 || f.indexOf(k) >= 0))); }
  function kxNewsFav(n) {
    var names = [n.designer || ''].concat(n.alias || []).map(function(x) { return gkey(normAuthor(x)); }).filter(Boolean);
    return (S.favAuthors || []).some(function(f) { return names.some(function(k) { return kxNameMatch(k, f); }); });
  }
  /* Une boutique publie souvent un produit par langue (« Isa Vest - Dansk », « Isa Vest - English »). On ne garde que l'anglais
     et on retire le nom de la langue du titre quand il le termine, pour que la carte n'affiche plus la langue. */
  var KX_LANG = '(?:english|anglais|norsk|norwegian|norv[ée]gien|dansk|danish|danois|svenska|swedish|su[ée]dois|suomi|finnish|deutsch|german|allemand|fran[çc]ais|french|espa[ñn]ol|spanish|espagnol|italiano|italian|italien|nederlands|dutch|n[ée]erlandais|portugu[êe]s|portuguese|polski|polish|[ií]slenska|icelandic|eesti|estonian|[čc]e[šs]tina|czech|magyar|hungarian|t[üu]rk[çc]e|turkish)';
  var KX_LANGS = KX_LANG + '(?:(?:\\s*(?:[,/&+·|]|\\band\\b|\\bet\\b|\\bog\\b|\\bund\\b)\\s*|\\s+)' + KX_LANG + ')*';
  var KX_LANG_TAIL = new RegExp('(?:\\s*[(\\[\\-–—|/:·,]\\s*|\\s+)(' + KX_LANGS + ')(?:\\s+(?:version|edition|pattern))?\\s*[)\\]]?\\s*$', 'i');
  var KX_LANG_ONE = new RegExp(KX_LANG, 'gi');
  function kxNewsLang(n) {
    var t = String(n.titre || ''), m = KX_LANG_TAIL.exec(t);
    if (!m) return { skip: false, titre: t };
    var w = (m[1].match(KX_LANG_ONE) || []).map(function(x) { return x.toLowerCase(); });
    return { skip: w.indexOf('english') < 0 && w.indexOf('anglais') < 0, titre: t.slice(0, m.index).replace(/[\s(\[\-–—|/:·,]+$/, '') || t };
  }
  function kxNewsEnglish(list) {
    var seen = {};
    return list.map(function(n) { var l = kxNewsLang(n); return l.skip ? null : Object.assign({}, n, { titre: l.titre }); }).filter(function(n) {
      if (!n) return false;
      if (!n.titre) return true;
      var k = gkey(normAuthor(n.designer || '')) + '|' + gkey(n.titre); if (seen[k]) return false; seen[k] = 1; return true;
    });
  }
  function kxNewsUncovered() {
    if (!KX.sources || !S.favAuthors || !S.favAuthors.length) return [];
    var cov = []; KX.sources.forEach(function(x) { [x.nom].concat(x.alias || []).forEach(function(y) { var k = gkey(normAuthor(y)); if (k) cov.push(k); }); });
    return S.favAuthors.filter(function(f) { return !cov.some(function(k) { return kxNameMatch(k, f); }); }).map(function(f) {
      var p = S.patterns.find(function(x) { return x.f && x.f.designer && gkey(normAuthor(x.f.designer)) === f; }); return p ? normAuthor(p.f.designer) : f;
    });
  }
  function hmNewsHtml() {
    var all = kxNewsEnglish((KX.news || []).filter(function(n) { return /^https?:\/\//i.test(n.lien || ''); }));
    var favOn = !!(S.favAuthors && S.favAuthors.length);
    var fav = favOn ? all.filter(kxNewsFav) : all;
    var hidden = all.length - fav.length, list = KX.newsAllCre ? all : fav, seen = kxNewsSeenList();
    var names = []; list.forEach(function(n) { var d = n.designer || 'Autres'; if (names.indexOf(d) < 0) names.push(d); });
    if (KX.newsCre && names.indexOf(KX.newsCre) < 0) KX.newsCre = '';
    var shown = (KX.newsCre ? list.filter(function(n) { return (n.designer || 'Autres') === KX.newsCre; }) : list).slice(0, 24);
    var fresh = function(n) { var t = Date.parse(n.date || ''); return seen.indexOf(n.lien) < 0 && (!isFinite(t) || Date.now() - t < 14 * 864e5); };
    var nNew = list.filter(fresh).length, wp = (S.wish && S.wish.patterns) || [];
    var head = '<div class="dos-row dos-between dos-wrap"><h2 id="hmN">Nouveautés de mes créatrices' + (nNew ? ' <span class="dos-badge" aria-label="' + nNew + ' à découvrir">' + nNew + '</span>' : '') + '</h2><div class="dos-row dos-wrap">' +
      (nNew ? '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsSeen">Tout marquer vu</button>' : '') + '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNews">Actualiser</button></div></div>';
    var body;
    if (KX.newsBusy && !KX.news) body = '<p class="dos-muted">Chargement…</p>';
    else if (KX.newsErr) body = hmEmpty('<p class="dos-muted">La veille est momentanément indisponible. Réessaie avec « Actualiser » après le prochain déploiement.</p>');
    else if (!shown.length) body = hmEmpty(hidden && !KX.newsAllCre
      ? '<p class="dos-muted">Rien de neuf chez tes créatrices favorites.</p><button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsAllCre">Voir les ' + hidden + ' nouveauté' + (hidden > 1 ? 's' : '') + ' des autres créatrices</button>'
      : '<p class="dos-muted">Rien de neuf pour le moment. La veille se met à jour chaque jour.</p>');
    else {
      var chips = names.length > 1 ? '<div class="dos-seg dos-seg--wrap" role="group" aria-label="Filtrer par créatrice"><button type="button" data-act="kxNewsCre" data-v="" aria-pressed="' + !KX.newsCre + '">Toutes</button>' +
        names.map(function(d) { return '<button type="button" data-act="kxNewsCre" data-v="' + esc(d) + '" aria-pressed="' + (KX.newsCre === d) + '">' + esc(d) + '</button>'; }).join('') + '</div>' : '';
      var more = favOn && hidden ? '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsAllCre" aria-pressed="' + !!KX.newsAllCre + '">' + (KX.newsAllCre ? 'Seulement mes favorites' : 'Voir aussi les autres créatrices (' + hidden + ')') + '</button>' : '';
      var cards = shown.map(function(n) {
        var u = n.lien, im = /^https?:\/\//i.test(n.image || '') ? '<img loading="lazy" referrerpolicy="no-referrer" src="' + esc(n.image) + '" alt="">' : '<span class="ph">Patron</span>';
        var inW = wp.some(function(w) { return w.url === u; });
        return '<article class="dos-newscard"><a class="dos-homecard" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" data-act="kxNewsOpen" data-v="' + esc(u) + '"><span class="dos-homecard__img">' + im + (fresh(n) ? '<span class="dos-newscard__new">Nouveau</span>' : '') + '</span><b>' + esc(n.titre || 'Nouveau patron') + '</b><small>' + esc(n.designer || '') + (n.date ? ' · ' + esc(kxAgo(n.date)) : '') + '</small></a>' +
          '<button type="button" class="dos-btn dos-btn--sm" data-act="kxNewsWish" data-v="' + esc(u) + '" aria-pressed="' + inW + '">' + (inW ? '♥ Dans ma wishlist' : '♡ Wishlist') + '</button></article>';
      }).join('');
      body = chips + more + '<div class="dos-home__row">' + cards + '</div>';
    }
    var unc = kxNewsUncovered();
    return '<section class="dos-home__sec dos-col" aria-labelledby="hmN">' + head + body + (unc.length ? '<p class="dos-muted">Pas encore dans la veille : ' + unc.map(esc).join(', ') + '.</p>' : '') + '</section>';
  }
  function kxNewsAct(a, b, v) {
    if (a === 'kxNewsCre') { KX.newsCre = v || ''; render(); }
    else if (a === 'kxNewsAllCre') { KX.newsAllCre = !KX.newsAllCre; render(); }
    else if (a === 'kxNewsSeen') { kxNewsMark((KX.news || []).map(function(n) { return n.lien; }).filter(Boolean)); render(); }
    else if (a === 'kxNewsOpen') { kxNewsMark([v]); var bd = b.querySelector('.dos-newscard__new'); if (bd) bd.remove(); }
    else if (a === 'kxNewsWish') {
      var n = (KX.news || []).find(function(x) { return x.lien === v; }); if (!n || !S.wish) return;
      var i = S.wish.patterns.findIndex(function(w) { return w.url === v; });
      if (i >= 0) { S.wish.patterns.splice(i, 1); toast('Retiré de la wishlist.'); }
      else { S.wish.patterns.push({ id: 'wp' + uid(), title: kxNewsLang(n).titre || 'Patron', designer: n.designer || '', url: v, note: '' }); toast('Ajouté à la wishlist ♥'); }
      wishSave(); render();
    }
  }
  /* Patch 143 : accueil allégé — « Reprendre » juste sous l'en-tête, « Mon compagnon » replié (un appui l'ouvre ; l'état est gardé) */
  /* Patch 162 : « Le Fil manquant » en carte visible sur l'accueil (avant, le bouton était caché dans « Mon compagnon » replié). */
  function storyCardHtml() {
    var id = hmPal(), st = {}; try { st = JSON.parse(localStorage.getItem('knitos.story2') || '{}') || {}; } catch (e) {}
    var sub = st.at && st.at !== 'pa' ? 'Reprendre l’enquête · ' + Object.keys(st.cl || {}).length + ' preuves au dossier' : 'Une enquête à choix, payée en 🧶';
    return '<section class="dos-home__sec"><button type="button" class="dos-palfold__btn" data-act="kxStory" style="width:100%"><img src="assets/companion/' + id + '-happy.png" alt=""><span class="dos-col"><b>📖 Le Fil manquant</b><small class="dos-muted">' + esc(sub) + '</small></span></button></section>';
  }
  function palFoldOn() { return load('carnet.palOpen', false) === true; }
  function palFoldHtml() {
    var id = hmPal(), nm = HM_NAMES[id], on = palFoldOn(), m = palMood(palGet(id));
    return '<section class="dos-home__sec dos-palfold' + (on ? ' is-open' : '') + '"><button type="button" class="dos-palfold__btn" data-act="kxHmPalFold" aria-expanded="' + on + '"><img src="assets/companion/' + id + '-idle.png" alt=""><span class="dos-col"><b>Mon compagnon · ' + esc(nm) + '</b><small class="dos-muted">' + esc(on ? 'Toucher pour replier' : m.txt) + '</small></span><span class="dos-palfold__chev" aria-hidden="true">' + (on ? '▴' : '▾') + '</span></button>' + (on ? palHtml() : '') + '</section>';
  }
  function viewHome() {
    kxLoadNews();
    var pats = S.patterns.slice().sort(function(a, b) { return (b.created || 0) - (a.created || 0); }).slice(0, 8);
    var pins = (S.ideas || []).slice(0, 8);
    var toFile = S.patterns.filter(function(p) { return !p.folder; }).length;
    var wip = S.projects.filter(function(x) { return pjStageOf(x) === 'wip'; }).length;
    var chip = function(n, l, v) { return '<button type="button" class="dos-chip dos-chip--btn" data-act="kxHmGo" data-v="' + v + '"><b>' + n + '</b> ' + l + '</button>'; };
    var pc = pats.map(function(p) {
      var meta = [p.f.designer ? normAuthor(p.f.designer) : '', p.f.garment || ''].filter(Boolean).join(' · ');
      return '<button type="button" class="dos-homecard" data-act="open" data-id="' + esc(p.id) + '"><span class="dos-homecard__img">' + coverImgHtml(p, p.title) + '</span><b>' + esc(p.title) + '</b><small>' + esc(meta || kxAgo(p.created)) + '</small></button>';
    }).join('');
    var ic = pins.map(function(it) {
      return '<button type="button" class="dos-homecard" data-act="tab" data-v="idea" aria-label="Épingle : ' + esc(it.title || 'sans titre') + '"><span class="dos-homecard__img">' + kxPinImg(it) + '</span><b>' + esc(it.title || 'Sans titre') + '</b><small>' + esc(it.tag || 'Inspiration') + '</small></button>';
    }).join('');
    return '<div class="dos-home">' +
      '<header class="dos-home__hello"><div class="dos-home__id">' + hmPalHtml() + '<div><h1 class="dos-h1">Bienvenue dans knittingOS</h1>' + gameBarHtml() + '<div class="dos-home__stats">' + chip(S.patterns.length, 'patrons', 'lib') + chip(wip, 'WIP', 'pj') + chip(toFile, 'à ranger', 'sort') + '<button type="button" class="dos-chip dos-chip--btn dos-chip--dice" data-act="kxHmRand" aria-label="Surprends-moi" title="Surprends-moi">🎲</button></div></div></div></header>' +
      hmSurpriseHtml() + hmResumeHtml() +
      '<section class="dos-home__sec" aria-labelledby="hmP"><h2 id="hmP">Derniers patrons enregistrés</h2>' + (pc ? '<div class="dos-home__row">' + pc + '</div>' : '<p class="dos-muted">Pas encore de patron : ajoutez-en un avec le bouton +.</p>') + '</section>' +
      '<section class="dos-home__sec" aria-labelledby="hmI"><h2 id="hmI">Dernières épingles</h2>' + (ic ? '<div class="dos-home__row">' + ic + '</div>' : '<p class="dos-muted">Aucune épingle pour l’instant.</p>') + '</section>' +
      hmNewsHtml() + '</div>';
  }
  function kxAddOpen() {
    var el = $('#dlg');
    el.innerHTML = dz('<div class="box" role="dialog" aria-modal="true" aria-labelledby="kxAddT"><h2 id="kxAddT">Ajouter un patron</h2><p class="sub">Que souhaitez-vous faire ?</p>' +
      '<div class="dos-col"><button type="button" class="btn primary" data-act="kxAddPdf">' + ico('upload') + ' Importer un PDF</button>' +
      '<button type="button" class="btn" data-act="kxAddWrite">' + blissIco('pencil') + ' Écrire un patron</button>' +
      '<button type="button" class="btn" data-act="kxAddClose">Annuler</button></div></div>');
    el.hidden = false; var f = el.querySelector('button'); if (f) f.focus();
  }
  function kxAddClose() { if (DLG) return; var el = $('#dlg'); el.hidden = true; el.innerHTML = ''; }
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && !DLG && $('#dlg') && !$('#dlg').hidden) kxAddClose(); });
  function kxAct(a, b, v) {
    if (a.indexOf('kxHm') === 0) kxHmAct(a, b, v);
    else if (a.indexOf('kxMt') === 0) kxMtAct(a, b, v);
    else if (a === 'kxStory') palStory();
    else if (a.indexOf('kxNews') === 0 && a !== 'kxNews') kxNewsAct(a, b, v);
    else if (a === 'kxAdd') kxAddOpen();
    else if (a === 'kxAddClose') kxAddClose();
    else if (a === 'kxAddPdf') { kxAddClose(); S.tab = 'add'; render(); window.scrollTo(0, 0); }
    else if (a === 'kxAddWrite') { kxAddClose(); kxWrInit(); S.tab = 'write'; render(); window.scrollTo(0, 0); }
    else if (a === 'kxNews') { KX.news = null; kxLoadNews(true); render(); }
    else if (a === 'kxGoSort' || a === 'kxSortOpen') { S.tab = 'lib'; S.fOpen = ''; KX.arOn = false; KX.sortOn = true; KX.matchOn = false; keep('carnet.patronMatch.active', false); if (!KX.sort || KX.sort.phase === 'end') KX.sort = { day: KX.sort ? KX.sort.day : 0, total: KX.sort ? KX.sort.total : 0, mode: KX.sort ? KX.sort.mode : 'author', phase: 'intro' }; if (KX.sort.phase === 'intro' && unfiledPatterns().length) kxSortStart(); render(); window.scrollTo(0, 0); }
    else if (a === 'kxFilt') { S.filtOpen = !S.filtOpen; render(); }
    else if (a === 'kxPjPop') { S.pjPop = v === 'timer' || v === 'counter' ? v : 'cover'; render(); }
    else if (a === 'kxTmPart' || a === 'kxTmAdd') { var tp = curPj(); if (tp) tmSelect(tp, a === 'kxTmAdd' ? ($('#tmNew') || {}).value : v); }
    else if (a === 'kxDefiOpen') { S.defiOpen = true; render(); }
    else if (a === 'kxDefiClose') { S.defiOpen = false; render(); }
    else if (a === 'kxDefiSpr') { var sid = ($('#defiPj') || {}).value, dp = S.projects.filter(function(x) { return DEFI && DEFI.snap[x.id] && pjStageOf(x) === 'wip' && (!sid || x.id === sid); })[0]; if (dp) { S.defiOpen = false; sprStart(dp, +v); } }
    else if (a === 'kxDefiSprShow') { S.defiOpen = false; sprWin = 'full'; render(); sprPopSync(); }
    else if (a === 'kxDefiStop') defiSet(null);
    else if (a === 'kxDefiFinish') { var fp = S.projects.filter(function(x) { return x.id === v; }); if (fp.length) defiSet({ type: 'finish', start: Date.now(), snap: defiSnap(fp) }); }
    else if (a === 'kxDefiTime' || a === 'kxDefiCustom') { var dms = a === 'kxDefiTime' ? +v : parseFloat(($('#defiH') || {}).value) * 36e5; if (!(dms > 0)) toast('Entre un nombre d’heures.'); else defiSet({ type: 'time', start: Date.now(), end: Date.now() + dms, goal: parseInt(($('#defiGoal') || {}).value, 10) || 0, snap: defiSnap(defiWips()) }); }
    else if (a.indexOf('kxBj') === 0) bjAct(a, v);
    else if (a === 'kxPjPopClose') { S.pjPop = ''; render(); }
    else if (a === 'kxSprGo') { var sp = curPj(), sm = parseInt(v, 10); if (sp && sm > 0 && !SPR) { var sn = Date.now(); sprSet({ id: sp.id, dur: sm * 60000, start: sn, end: sn + sm * 60000, rows0: sp.rows || 0 }); sprWin = 'full'; sprPopSync(); render(); } }
    else if (a === 'kxSprWin') { sprWin = SPR ? 'full' : 'pick'; sprPopSync(); }
    else if (a === 'kxRepWin') { if (!REP) { REP = repNew(''); repSave(); } repWin = 'open'; repSync(); }
    else if (a === 'kxSprStop') sprEnd(true);
    else if (a === 'kxPinPop') { S.pinPop = b.dataset.id; render(); }
    else if (a === 'kxPinPopClose') { S.pinPop = ''; render(); }
    else if (a === 'kxPinBoard') pinBoardTog(b.dataset.id, b.dataset.b);
    else if (a === 'kxHeadEdit') { S.pjHeadEdit = !S.pjHeadEdit; render(); }
    else if (a === 'kxNeedleAdd') { var na = curPj(); if (na) { var nl2 = needleListOf(na).slice(); nl2.push({ size: '', type: '' }); needleSet(na, nl2); render(); } }
    else if (a === 'kxNeedleDel') { var nd = curPj(); if (nd) { var nl3 = needleListOf(nd).slice(); nl3.splice(parseInt(v, 10), 1); needleSet(nd, nl3); render(); } }
    else if (a === 'kxFixFake') fixFakeAuthors();
    else if (a.indexOf('kxWr') === 0) kxWrAct(a, b, v);
    else if (a.indexOf('kxAiRg') === 0) arAct(a, b, v);
    else if (a.indexOf('kxSort') === 0) kxSortAct(a, b, v);
    else if (a.indexOf('kxPin') === 0) kxPinSortAct(a, b, v);
    else if (a === 'kxArchiveHistoryBack') { KX.historyView = ''; if (v === 'pins') KX.pinSortOn = true; else KX.sortOn = true; render(); }
    else if (a.indexOf('kxWish') === 0) kxWishAct(a, b, v);
    else if (a.indexOf('kxShop') === 0) kxShopAct(a, b, v);
    else if (a.indexOf('kxSet') === 0) kxSetAct(a, b, v);
  }

  /* Patch 108 : Sprint tricot (WIP). Durée choisie → compte à rebours ; rangs = différence du compteur, sinon fenêtre « combien de rangs ? ». Historique dans pr.sprints (champ optionnel). */
  var SPR = (function() { try { return JSON.parse(localStorage.getItem('knitos.sprint') || 'null'); } catch (e) { return null; } })();
  var sprSeenRows = null, sprHappyUntil = 0;
  /* Patch 130 : animations des compagnons. Images numérotées assets/companion/<id>-<état>-<n>.png ; SPR_ANIM liste celles qui existent. */
  var SPR_ANIM = { octo: { pret: 2, tricote: 4, encourage: 2, victoire: 2, niveau: 3, fatigue: 2 }, turtle: { pret: 2, tricote: 4, encourage: 2, victoire: 2, niveau: 3, fatigue: 2 } };
  var SPR_FALL = { pret: 'action', encourage: 'action', victoire: 'happy', niveau: 'happy', fatigue: 'sleep', tricote: 'action' };
  function sprAnimKey(st) { return st === 'sleep' ? 'fatigue' : st === 'action' ? 'tricote' : st; }
  function sprHasAnim(id, st) { var m = SPR_ANIM[id]; return !!(m && m[sprAnimKey(st)]); }
  function sprFrameSrc(id, st) {
    var k = sprAnimKey(st);
    if (sprHasAnim(id, st)) { var n = SPR_ANIM[id][k]; return 'assets/companion/' + id + '-' + k + '-' + ((S.a11y && S.a11y.motion) ? 1 : Math.floor(Date.now() / 250) % n + 1) + '.png'; }
    return 'assets/companion/' + id + '-' + (SPR_FALL[st] && !(st === 'tricote') ? SPR_FALL[st] : st === 'tricote' ? 'action' : st) + '.png';
  }
  function sprPopState() {
    if (sprWin === 'done') return 'victoire';
    if (!SPR) return 'idle';
    if (SPR.pauseAt) return 'sleep';
    var el = sprEl(), half = SPR.dur / 2;
    if (Date.now() < sprHappyUntil) return 'happy';
    if (el < 5000) return 'pret';
    if (el >= half && el < half + 6000) return 'encourage';
    return 'action';
  }
  function sprPaint(im, st) {
    if (!im) return; var id = hmPal(), s = sprFrameSrc(id, st);
    if (im.getAttribute('src') !== s) im.setAttribute('src', s);
    im.style.imageRendering = sprHasAnim(id, st) ? 'auto' : '';
  }
  setInterval(function() {
    sprPaint(document.querySelector('[data-hmpal]'), hmState());
    var pp = document.getElementById('sprpop'); if (pp && pp.dataset.mode !== 'pick') sprPaint(pp.querySelector('img'), sprPopState());
    var fx = document.querySelector('.gamefx img'); if (fx) sprPaint(fx, fx.dataset.cst);
    if (document.querySelector('#sprpop [data-pal]')) { try { palPaint(); } catch (e) {} }
    sprPaint(document.querySelector('[data-hmspr]'), Date.now() < sprHappyUntil ? 'happy' : 'action');
  }, 250);
  /* Patch 129 : jeu — XP, niveaux, pelotes 🧶. Gagnés en tricotant (rangs comptés, sprints terminés). */
  var GAME = (function() { var g = null; try { g = JSON.parse(localStorage.getItem('knitos.game') || 'null'); } catch (e) {} return g && typeof g.xp === 'number' ? g : { xp: 0, pel: 0, acc: 0 }; })();
  function gameNeed(l) { return 40 + 10 * l; }
  function gameLvl(xp) { var l = 1, r = xp; while (r >= gameNeed(l)) { r -= gameNeed(l); l++; } return [l, r, gameNeed(l)]; }
  function gameSave() { try { localStorage.setItem('knitos.game', JSON.stringify(GAME)); } catch (e) {} }
  function gameBarHtml() {
    var L = gameLvl(GAME.xp);
    return '<div class="dos-game" role="group" aria-label="Niveau ' + L[0] + ', ' + L[1] + ' sur ' + L[2] + ' XP, ' + GAME.pel + ' pelotes"><b>Niv. ' + L[0] + '</b><progress max="' + L[2] + '" value="' + L[1] + '"></progress><span>🧶 ' + GAME.pel + '</span></div>';
  }
  function gameFx(txt, st) {
    var old = document.querySelector('.gamefx'); if (old) old.remove();
    var el = document.createElement('div'); el.className = 'gamefx' + (S.a11y && S.a11y.motion ? ' gamefx--calm' : ''); el.setAttribute('aria-hidden', 'true');
    if (st && sprHasAnim(hmPal(), st)) { var im = document.createElement('img'); im.alt = ''; im.dataset.cst = st; im.setAttribute('src', sprFrameSrc(hmPal(), st)); im.style.imageRendering = 'auto'; el.appendChild(im); el.style.animationDuration = '2.2s'; }
    var t = document.createElement('div'); t.textContent = txt; el.appendChild(t); document.body.appendChild(el);
    setTimeout(function() { if (el.parentNode) el.remove(); }, st ? 2300 : 1100);
  }
  function gameChime() {
    if (sprMus === 'none') return;
    try { var C = window.AudioContext || window.webkitAudioContext, c = new C(); [523, 659, 784].forEach(function(f, i) { var o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.06, c.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.12 + 0.11); o.connect(g); g.connect(c.destination); o.start(c.currentTime + i * 0.12); o.stop(c.currentTime + i * 0.12 + 0.12); }); setTimeout(function() { c.close(); }, 800); } catch (e) {}
  }
  function gameGain(xp, pel) {
    var before = gameLvl(GAME.xp)[0]; GAME.xp += xp; GAME.pel += pel || 0;
    var now = gameLvl(GAME.xp)[0], up = now > before;
    if (up) GAME.pel += 5 * (now - before);
    gameSave();
    gameFx(up ? 'Niveau ' + now + ' ! 🎉 +' + 5 * (now - before) + ' 🧶' : '+' + xp + ' XP' + (pel ? ' · +' + pel + ' 🧶' : ''), up ? 'niveau' : '');
    if (up) { gameChime(); toast('Niveau ' + now + ' atteint ! +' + 5 * (now - before) + ' pelotes 🧶'); }
    document.querySelectorAll('.dos-game').forEach(function(el) { el.outerHTML = gameBarHtml(); });
  }
  function gameRows(d) { GAME.acc = (GAME.acc || 0) + d; var p = Math.floor(GAME.acc / 10); GAME.acc %= 10; gameGain(d, p); }
  /* Patch 132 : Mon compagnon — console tamagotchi (soins, humeur, village) + dialogue. Personnalités : assets/companion/personnalites.json (repli intégré ci-dessous). */
  var PAL_KEY = 'knitos.pal', PAL_FLOOR = 10, PAL_RATE = { hun: 4, joy: 3, love: 2 }; /* points perdus par heure ; jamais sous PAL_FLOOR : il boude, il ne risque rien */
  var PAL_BASE = {"salutations":["Coucou ! Tu m'as manqué 💛","Te revoilà ! On tricote un peu ?","Hello ! Quoi de neuf côté mailles ?"],"manger":["Miam ! 🍙 Merci !","Délicieux ! J'en reprendrais bien un peu.","Ça fait du bien, merci !"],"jouer":["Youpi, on joue ! 🎾","Encore, encore !","Haha, trop bien !"],"calin":["Oh… des câlins… 💗","Ça fait un bien fou.","Reste encore un peu, s'il te plaît."],"rassasie":["Je n'ai plus faim, merci !","Pas maintenant, je n'ai plus de place… 🍙"],"comble":["Je suis déjà aux anges, merci !","Mon cœur déborde, là. 💗"],"trop_faim":["J'ai trop faim pour jouer… à manger d'abord ?","Mon ventre gargouille, on joue après ?"],"faim":["Mon ventre gargouille… 🍙","Je mangerais bien quelque chose…"],"triste":["Je m'ennuie un peu… un câlin ?","On joue un peu ? J'ai besoin d'attention. 🥺"],"dodo":["Zzz… encore cinq minutes…","Il est tard… on tricote demain ?","Chuut, je rêve de pelotes… 🧶"],"inconnu":["Hmm, raconte-m'en plus !","Je ne comprends pas tout, mais j'aime t'écouter.","Intéressant… et sinon, ça avance, ce tricot ?","Oh ? 💭"],"reponses":[{"mots":["bonjour","coucou","salut","hello","hey"],"dits":["Coucou ! 💛","Salut ! Ça va bien ?"]},{"mots":["ca va","comment vas","la forme"],"dits":["Ça va bien, merci de demander ! Et toi ?","Je suis là, avec toi : ça va ! 💛"]},{"mots":["merci"],"dits":["Avec plaisir !","De rien 💛"]},{"mots":["je t aime","t adore","love"],"dits":["Moi aussi, tu sais… 💗","Je t'aime fort, fort, fort."]},{"mots":["qui es tu","ton nom","t appelles","tu es qui"],"dits":["Moi, c'est {moi}, ton compagnon de tricot !"]},{"mots":["projet","wip"],"dits":["Ton projet « {projet} » avance bien, je crois !","On s'y remet, à « {projet} » ?"]},{"mots":["tricot","maille","rang","laine","pelote","aiguille","crochet"],"dits":["Le tricot, c'est ma passion ! Tu en es où ?","Chaque maille compte. Courage !","Niveau {niveau} déjà ! On est une super équipe."]},{"mots":["bonne nuit","dodo","dormir","fatigue"],"dits":["Fais de beaux rêves 🌙","Repose-toi bien, les mailles attendront."]},{"mots":["triste","nul","decourag","galere","pas envie"],"dits":["Oh… viens, je reste avec toi. Une petite pause thé ? 🍵","Ce n'est pas grave, on défait et on recommence ensemble."]},{"mots":["blague"],"dits":["Que dit une pelote qui a peur ? « Je vais me dérouler ! »"]},{"mots":["village","habites","d ou viens","origine"],"dits":["Mon village, c'est {village}. J'y repense souvent.","{village}, c'est chez moi. Un jour, je t'y emmène."]},{"mots":["raconte","histoire","anecdote","quoi de neuf"],"dits":["Hier, une maille s'est sauvée… je l'ai rattrapée de justesse !","Ce matin j'ai vu un fil faire un nœud tout seul. Magique !"]},{"mots":["manger","faim"],"dits":["Un petit snack ? Le bouton Manger est juste là 😋"]}]};
  var PAL_FX = { id: '', until: 0, st: '' }, PAL_SAY = { id: '', until: 0, text: '' }, PAL_TYPING = '', PAL_DRAFT = '', PAL_PERSO = null, PAL_READY = false, PAL_CACHE = null, PAL_LAST = {};
  var PAL_CHIPS = ['Comment ça va ?', 'Parle-moi de ton village', 'Raconte-moi une histoire', 'On tricote ?'];
  function palReady() {
    PAL_READY = true; try { palWake(hmPal()); } catch (e) {}
    var r = document.querySelector('[data-pal]'); /* les personnalités viennent d'arriver : on redessine la section (couleur, village, titre) sauf si on est en train d'écrire */
    if (r && !(document.activeElement && r.contains(document.activeElement))) { try { r.outerHTML = palHtml(); } catch (e) {} }
    palPaint();
  }
  try {
    fetch('assets/companion/personnalites.json').then(function(r) { return r.ok ? r.json() : null; }).then(function(j) { if (j && typeof j === 'object') PAL_PERSO = j; palReady(); }).catch(palReady);
  } catch (e) { PAL_READY = true; }
  function palAll() {
    if (PAL_CACHE) return PAL_CACHE;
    try { var o = JSON.parse(localStorage.getItem(PAL_KEY) || 'null'); PAL_CACHE = o && typeof o === 'object' ? o : {}; } catch (e) { PAL_CACHE = {}; }
    return PAL_CACHE;
  }
  function palPut(id, p) { var all = palAll(); all[id] = p; try { localStorage.setItem(PAL_KEY, JSON.stringify(all)); } catch (e) { /* stockage plein : le jeu continue en mémoire */ } }
  function palGet(id) {
    var p = palAll()[id], now = Date.now();
    if (!p || typeof p.hun !== 'number') p = { hun: 70, joy: 70, love: 70, t: now, seen: 0, log: [], n: {} };
    var h = Math.min(48, Math.max(0, (now - (p.t || now)) / 3600000));
    if (h > 0) ['hun', 'joy', 'love'].forEach(function(k) { p[k] = Math.max(Math.min(p[k], PAL_FLOOR), p[k] - PAL_RATE[k] * h); });
    p.t = now; if (!Array.isArray(p.log)) p.log = []; if (!p.n) p.n = {};
    return p;
  }
  function palNight() { var h = new Date().getHours(); return h >= 23 || h < 6; }
  function palFxOn(id) { return PAL_FX.id === id && Date.now() < PAL_FX.until; }
  function palMood(p) {
    var m = Math.min(p.hun, p.joy, p.love);
    if (palNight()) return { st: 'sleep', txt: '😴 Dodo' };
    if (m < 25) return { st: 'idle', txt: '🥺 Besoin d’attention' };
    if (m < 50) return { st: 'idle', txt: '😕 Un peu bof' };
    if (m >= 75) return { st: 'happy', txt: '😊 Au top' };
    return { st: 'idle', txt: '🙂 Ça va' };
  }
  function palNorm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function palList(v) { return Array.isArray(v) && v.length ? v : null; }
  function palStr(v) { return typeof v === 'string' ? v : ''; }
  function palPerso(id) {
    var J = PAL_PERSO || {}, me = J[id] || {}, df = J.defaut || {},
      out = { titre: palStr(me.titre), village: palStr(me.village), espece: palStr(me.espece), couleur: /^#[0-9a-f]{6}$/i.test(me.couleur || '') ? me.couleur : '#f8d7e8', propres: palList(me.reponses) ? me.reponses.length : 0 };
    Object.keys(PAL_BASE).forEach(function(k) {
      if (k === 'reponses') out[k] = (palList(me[k]) || []).concat(palList(df[k]) || PAL_BASE[k]);
      else out[k] = palList(me[k]) || palList(df[k]) || PAL_BASE[k];
    });
    return out;
  }
  function palPick(pool, key) {
    var c = pool.length > 1 ? pool.filter(function(x) { return x !== PAL_LAST[key]; }) : pool, r = c[Math.floor(Math.random() * c.length)];
    PAL_LAST[key] = r; return r;
  }
  function palFill(t, id) {
    var w = S.projects.filter(function(p) { return pjStageOf(p) === 'wip'; }).sort(function(x, y) { return (lastActivity(y) || 0) - (lastActivity(x) || 0); }), me = (PAL_PERSO || {})[id] || {};
    return String(t).replace(/\{moi\}/g, HM_NAMES[id]).replace(/\{niveau\}/g, gameLvl(GAME.xp)[0]).replace(/\{village\}/g, palStr(me.village) || 'un coin de WIP Island').replace(/\{projet\}/g, w.length && w[0].name ? w[0].name : 'ton prochain projet');
  }
  function palAdd(p, who, text) { p.log.push([who, text]); if (p.log.length > 40) p.log = p.log.slice(-40); }
  function palSay(id, text) { PAL_SAY = { id: id, until: Date.now() + 5000, text: text }; }
  function palWake(id) {
    var p = palGet(id), now = Date.now();
    if (!p.log.length || now - (p.seen || 0) > 3 * 3600000) {
      var P = palPerso(id), line = palFill(palPick(palNight() ? P.dodo : p.hun < 25 ? P.faim : (p.joy < 25 || p.love < 25) ? P.triste : P.salutations, id + 'g'), id);
      palAdd(p, 'pal', line); palSay(id, line);
    }
    p.seen = now; palPut(id, p); return p;
  }
  function palMatch(t, k) { k = palNorm(k); if (!k) return false; return k.length >= 5 ? t.indexOf(k) >= 0 : t.indexOf(' ' + k + ' ') >= 0; }
  function palReply(id, text, p) {
    var P = palPerso(id), t = ' ' + palNorm(text) + ' ', i, j, r;
    if (Math.random() < 0.34) {
      if (p.hun < 25) return palFill(palPick(P.faim, id + 'f'), id);
      if (p.joy < 25 || p.love < 25) return palFill(palPick(P.triste, id + 't'), id);
    }
    if (palNight() && Math.random() < 0.5) return palFill(palPick(P.dodo, id + 'd'), id);
    var best = null, bs = 0;
    for (i = 0; i < P.reponses.length; i++) { /* la règle au mot le plus long gagne ; celles du compagnon ont un petit bonus */
      r = P.reponses[i]; if (!r || !Array.isArray(r.mots) || !palList(r.dits)) continue;
      for (j = 0; j < r.mots.length; j++) if (palMatch(t, r.mots[j])) { var sc = palNorm(r.mots[j]).length + (i < P.propres ? 3 : 0); if (sc > bs) { bs = sc; best = [r, i]; } }
    }
    if (best) return palFill(palPick(best[0].dits, id + 'r' + best[1]), id);
    return palFill(palPick(P.inconnu, id + 'u'), id);
  }
  function palSend(text) {
    text = String(text || '').trim().slice(0, 200); if (!text) return;
    var id = hmPal(), p = palWake(id); palAdd(p, 'me', text); palPut(id, p); PAL_DRAFT = ''; PAL_TYPING = id; palPaint();
    setTimeout(function() {
      var q = palGet(id), line = palReply(id, text, q); palAdd(q, 'pal', line); palPut(id, q); palSay(id, line);
      if (PAL_TYPING === id) PAL_TYPING = ''; palPaint();
    }, S.a11y && S.a11y.motion ? 150 : 700);
  }
  function palSwitch(id) { if (!HM_NAMES[id] || !palOwned(id)) return; var y = window.scrollY; keep('carnet.companion', id); PAL_TYPING = ''; PAL_DRAFT = ''; render(); window.scrollTo(0, y); }
  var PAL_CARE = {
    manger: { key: 'hun', emo: '🍙', st: 'happy', sys: '🍙 Tu donnes à manger.' },
    jouer: { key: 'joy', emo: '🎾', st: 'niveau', sys: '🎾 Vous jouez ensemble.' },
    calin: { key: 'love', emo: '💗', st: 'victoire', sys: '💗 Tu fais un câlin.' }
  };
  function palCare(kind) {
    var c = PAL_CARE[kind]; if (!c) return;
    var id = hmPal(), P = palPerso(id), p = palWake(id), refuse = '', line;
    if (p[c.key] >= 95) refuse = kind === 'manger' ? 'rassasie' : 'comble';
    else if (kind === 'jouer' && p.hun < 15) refuse = 'trop_faim';
    if (refuse) {
      line = palFill(palPick(P[refuse], id + refuse), id); palAdd(p, 'pal', line); palPut(id, p);
      PAL_FX = { id: id, until: Date.now() + 1500, st: 'idle' };
    } else {
      var cost = PAL_COST[kind] || 0;
      if (cost && GAME.pel < cost) { toast('Il te faut ' + cost + ' 🧶 pour ' + (kind === 'manger' ? 'donner à manger' : 'jouer') + ' (tu en as ' + GAME.pel + '). Tricote : 10 rangs = 1 🧶 !'); return; }
      if (cost) { GAME.pel -= cost; gameSave(); document.querySelectorAll('.dos-game').forEach(function(el) { el.outerHTML = gameBarHtml(); }); sprCareBal(); }
      p[c.key] = Math.min(100, p[c.key] + 30);
      if (kind === 'jouer') { p.hun = Math.max(PAL_FLOOR, p.hun - 6); p.love = Math.min(100, p.love + 3); } else p.joy = Math.min(100, p.joy + 3);
      p.n[kind] = (p.n[kind] || 0) + 1;
      line = palFill(palPick(P[kind], id + kind), id); palAdd(p, 'sys', c.sys); palAdd(p, 'pal', line); palPut(id, p);
      PAL_FX = { id: id, until: Date.now() + 2600, st: c.st };
      var fx = document.querySelector('[data-palfx]');
      if (fx) { fx.classList.remove('is-on'); fx.textContent = c.emo; void fx.offsetWidth; fx.classList.add('is-on'); }
    }
    palSay(id, line); palPaint(); hmCheer(line);
  }
  function palLogHtml(p, id) {
    var h = p.log.map(function(m) { return '<p class="dos-pal__m dos-pal__m--' + (m[0] === 'me' ? 'me' : m[0] === 'sys' ? 'sys' : 'pal') + '">' + esc(m[1]) + '</p>'; }).join('');
    if (PAL_TYPING === id || (!p.log.length && !PAL_READY)) h += '<p class="dos-pal__m dos-pal__m--pal dos-pal__m--typing" aria-label="écrit…"><i></i><i></i><i></i></p>';
    return h;
  }
  function palSegHtml(k, label, v) {
    var on = Math.ceil(v / 10), s = '', i;
    for (i = 0; i < 10; i++) s += '<i' + (i < on ? ' class="on"' : '') + '></i>';
    return '<span class="dos-pal__seg' + (v < 25 ? ' is-low' : '') + '" data-palg="' + k + '" role="img" aria-label="' + label + ' : ' + v + ' sur 100">' + s + '</span>';
  }
  function palClock() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function palHtml() {
    var id = hmPal(), nm = HM_NAMES[id], P = palPerso(id), p = PAL_READY ? palWake(id) : palGet(id), m = palMood(p), L = gameLvl(GAME.xp)[0];
    var gs = [['hun', '🍙', 'Repas'], ['joy', '🎾', 'Joie'], ['love', '💗', 'Tendresse']].map(function(g) {
      var v = Math.round(p[g[0]]);
      return '<div class="dos-pal__g"><span class="dos-pal__gl">' + g[1] + ' ' + g[2] + '</span>' + palSegHtml(g[0], g[2], v) + '<b data-palgv="' + g[0] + '">' + v + '</b></div>';
    }).join('');
    var sw = Object.keys(HM_NAMES).map(function(k) {
      return '<button type="button" class="dos-pal__sw' + (k === id ? ' is-cur' : '') + '" data-act="kxHmSwitch" data-v="' + k + '" aria-pressed="' + (k === id) + '" aria-label="' + esc(HM_NAMES[k]) + '" title="' + esc(HM_NAMES[k]) + '"><img src="assets/companion/' + k + '-idle.png" alt=""></button>';
    }).join('');
    var chips = PAL_CHIPS.map(function(c) { return '<button type="button" class="dos-pal__chip" data-act="kxHmSay" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
    var sub = [P.espece, P.village].filter(Boolean).join(' · ');
    return '<section class="dos-home__sec dos-pal" data-pal style="--pal-c:' + P.couleur + '" aria-labelledby="palT"><h2 id="palT">Mon compagnon</h2><div class="dos-pal__grid">' +
      '<div class="dos-pal__dev">' +
        '<div class="dos-pal__bar"><span class="dos-pal__nm">♥ ' + esc(nm) + '</span><span class="dos-pal__clk" data-palclk>' + palClock() + '</span><span class="dos-pal__lv" data-pallv>Niv. ' + L + '</span></div>' +
        '<div class="dos-pal__screen' + (palNight() ? ' is-night' : '') + '" data-palscreen>' + (P.village ? '<span class="dos-pal__vil">📍 ' + esc(P.village) + '</span>' : '') +
          '<span class="dos-pal__say" data-palsay hidden></span><img class="dos-pal__img" data-palimg src="' + sprFrameSrc(id, m.st) + '" alt="' + esc(nm) + '"><span class="dos-pal__fx" data-palfx aria-hidden="true"></span></div>' +
        '<p class="dos-pal__mood" data-palmood aria-live="polite">' + m.txt + '</p>' + gs +
        '<div class="dos-pal__btns"><button type="button" class="dos-pal__b dos-pal__b--food" data-act="kxHmCare" data-v="manger"><span aria-hidden="true">🍙</span>Manger</button>' +
          '<button type="button" class="dos-pal__b dos-pal__b--play" data-act="kxHmCare" data-v="jouer"><span aria-hidden="true">🎾</span>Jouer</button>' +
          '<button type="button" class="dos-pal__b dos-pal__b--love" data-act="kxHmCare" data-v="calin"><span aria-hidden="true">💗</span>Câlin</button></div>' +
        '<button type="button" class="dos-pal__chip" data-act="kxStory">📖 Le Fil manquant</button>' +
        '<div class="dos-pal__sws" role="group" aria-label="Changer de compagnon">' + sw + '</div></div>' +
      '<div class="dos-pal__win"><div class="dos-pal__title"><span>💬 Discussion avec ' + esc(nm) + '</span><span class="dos-pal__dots" aria-hidden="true"><i></i><i></i><i></i></span></div>' +
        '<div class="dos-pal__who"><span class="dos-pal__av"><img src="assets/companion/' + id + '-idle.png" alt=""></span><span class="dos-col"><b>' + esc(nm) + '</b><small class="dos-muted">' + esc(P.titre || sub) + '</small></span></div>' +
        '<div class="dos-pal__log" data-pallog role="log" aria-live="polite" tabindex="0">' + palLogHtml(p, id) + '</div>' +
        '<div class="dos-pal__chips">' + chips + '</div>' +
        '<form class="dos-pal__form" data-palform autocomplete="off"><input class="dos-input" type="text" maxlength="200" data-palin placeholder="Dis quelque chose à ' + esc(nm) + '…" aria-label="Message pour ' + esc(nm) + '" value="' + esc(PAL_DRAFT) + '"><button type="submit" class="dos-btn dos-btn--primary">Envoyer</button></form></div>' +
      '</div></section>';
  }
  /* Patch 150 : mode histoire (histoire.js), chargé à la première ouverture. */
  var D_WHY = '';
  function dupOpen() {
    var go = function() {
      window.kxDup({
        pats: function() { return S.patterns; },
        load: loadBlob,
        evict: function(id) { blobs.delete(id); if (blobUrls.has(id)) { URL.revokeObjectURL(blobUrls.get(id)); blobUrls.delete(id); } },
        persist: function() { try { persist(); } catch (e) {} },
        projCount: function(p) { return S.projects.filter(function(x) { return x.patternId === p.id; }).length; },
        snapshot: function() { return safetySnapshot(); },
        toast: toast,
        view: function(id) { var vp = S.patterns.find(function(x) { return x.id === id; }); if (vp) openViewer(vp); },
        merge: async function(kid, others) {
          var K = S.patterns.find(function(x) { return x.id === kid; }); if (!K) return;
          others.forEach(function(oid) {
            var o = S.patterns.find(function(x) { return x.id === oid; }); if (!o) return;
            pjRelinkPattern(o.id, K.id);
            if (o.folder && !K.folder) patSetFolder(K, o.folder);
            if (o.fav && !K.fav) K.fav = true;
            pdfs.delete(o.id); removeP(o);
          });
          await persistNow(); render();
        }
      });
    };
    if (window.kxDup) return go();
    var sc = document.createElement('script'); sc.src = 'doublons.js'; sc.onload = go; sc.onerror = function() { toast('Module indisponible, réessaie.'); }; document.head.appendChild(sc);
  }
  async function dupHashFile(f) {
    try { if (!window.kxDupHash) await new Promise(function(r) { var sc = document.createElement('script'); sc.src = 'doublons.js'; sc.onload = r; sc.onerror = r; document.head.appendChild(sc); }); return window.kxDupHash ? await window.kxDupHash.hashBlob(f) : ''; } catch (e) { return ''; }
  }
  /* Patch 198 : l'histoire s'ouvre aussi dans le plein écran du Sprint (palStory(zone)) ; sans zone : fenêtre modale (chat du compagnon). */
  function palStory(mount) {
    var go = function() {
      window.kxStory({ names: HM_NAMES, pal: hmPal, pel: function() { return GAME.pel; },
        spend: function(n) { if (GAME.pel < n) return false; GAME.pel -= n; gameSave(); document.querySelectorAll('.dos-game').forEach(function(el) { el.outerHTML = gameBarHtml(); }); return true; } }, mount);
    };
    if (window.kxStory) return go();
    var sc = document.createElement('script'); sc.src = 'histoire.js'; sc.onload = go;
    sc.onerror = function() { if (mount) { mount.dataset.sl = 'err'; mount.textContent = 'Histoire indisponible. Appuie sur 🐾 puis 📖 pour réessayer.'; } else toast('Histoire indisponible, réessaie.'); };
    document.head.appendChild(sc);
  }
  function palPaint() {
    var root = document.querySelector('[data-pal]'); if (!root) return;
    var id = hmPal(), p = palGet(id), m = palMood(p), st = palFxOn(id) ? PAL_FX.st : m.st, im = root.querySelector('[data-palimg]'), now = Date.now();
    if (im) { var s = sprFrameSrc(id, st); if (im.getAttribute('src') !== s) im.setAttribute('src', s); im.style.imageRendering = sprHasAnim(id, st) ? 'auto' : ''; }
    ['hun', 'joy', 'love'].forEach(function(k) {
      var sg = root.querySelector('[data-palg="' + k + '"]'), v = Math.round(p[k]);
      if (sg && sg.dataset.v !== String(v)) {
        sg.dataset.v = v; var on = Math.ceil(v / 10);
        for (var i = 0; i < sg.children.length; i++) sg.children[i].className = i < on ? 'on' : '';
        sg.classList.toggle('is-low', v < 25); sg.setAttribute('aria-label', sg.getAttribute('aria-label').replace(/\d+ sur/, v + ' sur'));
        var nv = root.querySelector('[data-palgv="' + k + '"]'); if (nv) nv.textContent = v;
      }
    });
    var mo = root.querySelector('[data-palmood]'); if (mo && mo.textContent !== m.txt) mo.textContent = m.txt;
    var ck = root.querySelector('[data-palclk]'), c = palClock(); if (ck && ck.textContent !== c) ck.textContent = c;
    var lv = root.querySelector('[data-pallv]'), L = 'Niv. ' + gameLvl(GAME.xp)[0]; if (lv && lv.textContent !== L) lv.textContent = L;
    var sc = root.querySelector('[data-palscreen]'); if (sc) { sc.classList.toggle('is-night', palNight()); sc.classList.toggle('is-hop', palFxOn(id)); }
    var sy = root.querySelector('[data-palsay]');
    if (sy) { var on2 = PAL_SAY.id === id && now < PAL_SAY.until && !!PAL_SAY.text; if (on2) { if (sy.textContent !== PAL_SAY.text) sy.textContent = PAL_SAY.text; } sy.hidden = !on2; }
    var lg = root.querySelector('[data-pallog]'), sig = id + '|' + p.log.length + '|' + (PAL_TYPING === id) + '|' + PAL_READY;
    if (lg && lg.dataset.sig !== sig) { lg.dataset.sig = sig; lg.innerHTML = palLogHtml(p, id); lg.scrollTop = lg.scrollHeight; }
  }
  setInterval(palPaint, 250);
  document.addEventListener('submit', function(e) {
    var f = e.target && e.target.closest && e.target.closest('[data-palform]'); if (!f) return;
    e.preventDefault(); var inp = f.querySelector('[data-palin]'); if (!inp) return;
    var v = inp.value; inp.value = ''; palSend(v);
  });
  document.addEventListener('input', function(e) { if (e.target && e.target.matches && e.target.matches('[data-palin]')) PAL_DRAFT = e.target.value; });
  var sprAud = null, sprDone = null;
  /* Patch 127 : musique de fin au choix (Réglages) : dreams | chopin | none | custom (fichier importé, gardé dans IndexedDB). */
  var SPR_MUS = { dreams: ['Dreams Beyond Reality', 'assets/sprint-fin.mp3'], chopin: ['Prélude en mi mineur (Chopin)', 'assets/sprint-chopin.mp3'] };
  var sprMus = (function() { try { return localStorage.getItem('knitos.sprMusic') || 'dreams'; } catch (e) { return 'dreams'; } })();
  var sprCustomUrl = '', sprCustomName = (function() { try { return localStorage.getItem('knitos.sprMusicName') || ''; } catch (e) { return ''; } })();
  function sprIdb() { return new Promise(function(res, rej) { var r = indexedDB.open('knitos-sprmus', 1); r.onupgradeneeded = function() { r.result.createObjectStore('f'); }; r.onsuccess = function() { res(r.result); }; r.onerror = function() { rej(r.error); }; }); }
  function sprIdbPut(b) { return sprIdb().then(function(db) { return new Promise(function(res, rej) { var t = db.transaction('f', 'readwrite'); t.objectStore('f').put(b, 'custom'); t.oncomplete = res; t.onerror = function() { rej(t.error); }; }); }); }
  function sprIdbGet() { return sprIdb().then(function(db) { return new Promise(function(res) { var q = db.transaction('f').objectStore('f').get('custom'); q.onsuccess = function() { res(q.result || null); }; q.onerror = function() { res(null); }; }); }); }
  function sprUseBlob(b, name) { if (sprCustomUrl) URL.revokeObjectURL(sprCustomUrl); sprCustomUrl = URL.createObjectURL(b); sprCustomName = name || ''; sprAud = null; try { localStorage.setItem('knitos.sprMusicName', sprCustomName); } catch (e) {} }
  function sprMusSet(v) { sprAudStop(); sprMus = v; sprAud = null; try { localStorage.setItem('knitos.sprMusic', v); } catch (e) {} }
  function sprAudUrl() { return sprMus === 'none' ? '' : sprMus === 'custom' ? sprCustomUrl : (SPR_MUS[sprMus] || SPR_MUS.dreams)[1]; }
  function sprAudMake() { var u = sprAudUrl(); if (!u) { sprAud = null; return null; } if (!sprAud || sprAud._u !== u) { sprAud = new Audio(u); sprAud._u = u; sprAud.preload = 'auto'; } return sprAud; }
  sprIdbGet().then(function(b) { if (b) sprUseBlob(b, sprCustomName); else if (sprMus === 'custom') sprMusSet('dreams'); }).catch(function() {});
  /* Patch 203 : Réglages > Mon compagnon (départ gratuit, compagnons adoptés, boutique en 🧶) */
  function palsPanel() {
    var o = palsGet(), cur = hmPal(), owned = [o.free].concat(o.bought);
    function b(id, act, on, extra) { return '<button type="button" class="dos-hmpick__b" data-pals="' + act + '" data-v="' + id + '" aria-pressed="' + on + '"><img src="assets/companion/' + id + '-idle.png" alt=""><small>' + esc(HM_NAMES[id]) + (extra || '') + '</small></button>'; }
    var ids = Object.keys(HM_NAMES);
    return '<section class="dos-panel" aria-labelledby="palsT"><div class="dos-panel__body dos-col"><h2 class="dos-h2" id="palsT">Mon compagnon</h2>' +
      '<p class="dos-muted">Un compagnon gratuit au départ. Les autres s’adoptent contre des 🧶 (' + PAL_PRICE + ' 🧶 chacun) gagnées en comptant tes rangs. Tu as <b>' + GAME.pel + ' 🧶</b>.</p>' +
      '<h3 class="dos-h3">Mes compagnons</h3><div class="dos-hmpick">' + owned.map(function(k) { return b(k, 'use', k === cur, k === o.free ? ' ♥' : ''); }).join('') + '</div>' +
      '<details><summary>Changer mon compagnon de départ (gratuit)</summary><p class="dos-muted">Remplace seulement ton compagnon gratuit : ceux que tu as adoptés restent à toi.</p><div class="dos-hmpick">' + ids.filter(function(k) { return o.bought.indexOf(k) < 0; }).map(function(k) { return b(k, 'free', k === o.free); }).join('') + '</div></details>' +
      (owned.length < ids.length ? '<h3 class="dos-h3">Adopter un compagnon</h3><div class="dos-hmpick">' + ids.filter(function(k) { return owned.indexOf(k) < 0; }).map(function(k) { return b(k, 'buy', false, ' · 🧶 ' + PAL_PRICE); }).join('') + '</div>' : '') +
      '</div></section>';
  }
  function palBuy(id) {
    if (!HM_NAMES[id]) return;
    if (palOwned(id)) { palsAct('use', id); return; }
    if (GAME.pel < PAL_PRICE) { toast('Il te faut ' + PAL_PRICE + ' 🧶 pour adopter ' + HM_NAMES[id] + ' (tu en as ' + GAME.pel + '). Tricote pour en gagner !'); return; }
    askConfirm('Adopter ' + HM_NAMES[id] + ' ?', 'Cela coûte ' + PAL_PRICE + ' 🧶 (tu en as ' + GAME.pel + ').', 'Adopter').then(function(ok) {
      if (!ok || GAME.pel < PAL_PRICE || palOwned(id)) return;
      GAME.pel -= PAL_PRICE; gameSave(); var o = palsGet(); o.bought.push(id); palsSave(o); keep('carnet.companion', id);
      document.querySelectorAll('.dos-game').forEach(function(el) { el.outerHTML = gameBarHtml(); });
      render(); sprCareRefresh(); toast(HM_NAMES[id] + ' rejoint ton équipe ! 🎉');
    });
  }
  function palsAct(k, id) {
    if (!HM_NAMES[id]) return; var o = palsGet();
    if (k === 'use') { if (!palOwned(id)) return; keep('carnet.companion', id); PAL_TYPING = ''; PAL_DRAFT = ''; render(); sprCareRefresh(); }
    else if (k === 'free') { if (o.bought.indexOf(id) >= 0) return; var wasCur = hmPal() === o.free; o.free = id; palsSave(o); if (wasCur) keep('carnet.companion', id); render(); sprCareRefresh(); toast(HM_NAMES[id] + ' est ton compagnon de départ ♥'); }
    else if (k === 'buy') palBuy(id);
  }
  document.addEventListener('click', function(ev) { var b = ev.target.closest && ev.target.closest('[data-pals]'); if (b) palsAct(b.dataset.pals, b.dataset.v); });
  function sprMusicPanel() {
    function chip(v, label) { return '<button type="button" class="dos-btn dos-btn--chip" data-sprmus="' + v + '" aria-pressed="' + (sprMus === v) + '">' + label + '</button>'; }
    return '<section class="dos-panel" aria-labelledby="sprMusT"><div class="dos-panel__body dos-col"><h2 class="dos-h2" id="sprMusT">Musique de fin de sprint</h2>' +
      '<div class="dos-row dos-wrap">' + chip('dreams', SPR_MUS.dreams[0]) + chip('chopin', SPR_MUS.chopin[0]) + chip('custom', 'Ma musique' + (sprCustomName ? ' : ' + esc(sprCustomName) : '')) + chip('none', 'Aucune') + '</div>' +
      '<div class="dos-row dos-wrap"><button type="button" class="dos-btn dos-btn--chip" data-sprmus="play">▶ Écouter / ⏹ Stop</button>' +
      '<label class="dos-btn dos-btn--chip">Importer un fichier audio…<input type="file" accept="audio/*" data-sprmusfile hidden></label></div></div></section>';
  }
  document.addEventListener('click', function(ev) {
    var b = ev.target.closest && ev.target.closest('[data-sprmus]'); if (!b) return;
    var v = b.dataset.sprmus;
    if (v === 'play') { if (sprAud && !sprAud.paused) { sprAudStop(); return; } var a = sprAudMake(); if (a) { a.muted = false; a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function() {}); } else toast(sprMus === 'none' ? 'Aucune musique choisie.' : 'Importe d\'abord un fichier audio.'); return; }
    if (v === 'custom' && !sprCustomUrl) { toast('Importe d\'abord un fichier audio.'); return; }
    sprMusSet(v); render();
  });
  document.addEventListener('change', function(ev) {
    var t = ev.target; if (!t.matches || !t.matches('[data-sprmusfile]')) return;
    var f = t.files && t.files[0]; if (!f) return;
    if (f.size > 15e6) { toast('Fichier trop gros (15 Mo max).'); return; }
    sprIdbPut(f).then(function() { sprUseBlob(f, f.name); sprMusSet('custom'); render(); toast('Musique importée.'); }).catch(function() { toast('Impossible d\'enregistrer ce fichier.'); });
  });
  function sprAudStop() { try { if (sprAud) { sprAud.pause(); sprAud.currentTime = 0; } } catch (e) {} }
  function sprAudUnlock() { try { var a = sprAudMake(); if (!a) return; a.muted = true; var p = a.play(); if (p && p.then) p.then(function() { a.pause(); a.currentTime = 0; a.muted = false; }).catch(function() { a.muted = false; }); } catch (e) {} }
  function sprAudPlay() { try { var a = sprAudMake(); if (!a) return; a.muted = false; a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function() {}); } catch (e) {} }
  function sprSet(v) { if (v) sprAudUnlock(); SPR = v; sprSeenRows = null; try { if (v) localStorage.setItem('knitos.sprint', JSON.stringify(v)); else localStorage.removeItem('knitos.sprint'); } catch (e) {} }
  function sprFmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function sprLeft() { return SPR.pauseAt ? SPR.end - SPR.pauseAt : SPR.end - Date.now(); }
  function sprEl() { return SPR.dur - sprLeft(); }
  /* Patch 202 : − / + autour du temps (plein écran) : retire ou ajoute 1 min au temps restant, même en pause. Le sprint garde sa durée réelle (dur) pour le récap. */
  function sprAdjust(m) {
    if (!SPR) return;
    var d = m * 60000;
    if (m < 0 && sprLeft() <= 61000) { toast('Il reste moins d’une minute.'); return; }
    if (m > 0 && SPR.dur + d > 600 * 60000) { toast('10 heures au maximum.'); return; }
    SPR.dur += d; SPR.end += d; sprPersist(); try { navigator.vibrate && navigator.vibrate(10); } catch (e) {}
  }
  function sprPersist() { try { localStorage.setItem('knitos.sprint', JSON.stringify(SPR)); } catch (e) {} }
  function sprHms(ms) { var t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60); t %= 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (t < 10 ? '0' : '') + t; }
  function sprClock(ts) { var d = new Date(ts), p = function(x) { return (x < 10 ? '0' : '') + x; }; return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); }
  function sprPauseToggle() { if (!SPR) return; var n = Date.now(); if (SPR.pauseAt) { var g = n - SPR.pauseAt; SPR.start += g; SPR.end += g; SPR.pauseAt = 0; } else SPR.pauseAt = n; sprPersist(); }
  function sprDur(ms) { var t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), q = t % 60; return h ? h + ':' + (m < 10 ? '0' : '') + m + ':' + (q < 10 ? '0' : '') + q : m + ':' + (q < 10 ? '0' : '') + q; }
  /* Patch 196 : chaque appui affiche aussi le temps mis pour ce(s) rang(s) = écoulé − écoulé de l'appui précédent (pauses exclues) */
  function sprLogLi(log, max) {
    var l = log || [], from = Math.max(0, l.length - max);
    return l.slice(from).map(function(x, i) {
      var prev = from + i > 0 ? l[from + i - 1].e : 0, d = x.e - prev, per = x.n > 1 ? ' (' + sprDur(d / x.n) + '/rang)' : '';
      return '<li>' + sprClock(x.t) + ' · +' + x.n + ' · ' + sprHms(x.e) + ' · <b class="sprpop__dur">⏱ ' + sprDur(d) + '</b>' + per + '</li>';
    }).reverse().join('');
  }
  var sprWL = null, sprWLp = false;
  function sprWake(on) { try { if (on && !sprWL && !sprWLp && navigator.wakeLock) { sprWLp = true; navigator.wakeLock.request('screen').then(function(l) { sprWL = l; sprWLp = false; l.addEventListener('release', function() { sprWL = null; }); }).catch(function() { sprWLp = false; }); } else if (!on && sprWL) { sprWL.release(); sprWL = null; } } catch (e) { sprWLp = false; } }
  function sprNum(x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); }
  function sprPhrase(e) { var mn = e.ms / 60000, r = e.rows / mn; return e.rows + ' rang' + (e.rows > 1 ? 's' : '') + ' en ' + sprNum(mn) + ' min · ' + sprNum(r) + ' rang/min · ' + sprNum(r * 60) + ' rangs/h'; }
  function sprHtml(pr) {
    var run = SPR && SPR.id === pr.id;
    return '<section class="dos-pj-sprint" aria-label="Sprint tricot"><button type="button" class="dos-btn dos-sprbtn" data-act="kxSprWin" data-tip="Chrono de tricot : choisis une durée, compte tes rangs, mets en pause, plein écran possible." title="Sprint tricot">⏱ Sprint' + (run ? ' · <span data-sprleft>' + sprFmt(sprLeft()) + '</span>' : '') + '</button><button type="button" class="dos-btn dos-sprbtn" data-act="kxRepWin" data-tip="Suivi de répétitions (câbles, diminutions, dentelle) : touche chaque rang fait, le tableau se colore et compte tes répétitions." title="Répétitions">🧶 Répét.' + (REP ? ' ×' + REP.reps : '') + '</button></section>';
  }
  function sprStart(pr, mn) {
    if (!pr || SPR || SPE || !(mn > 0 && mn <= 600)) return false;
    sprDone = null; sprAudStop();
    var now = Date.now(), rf = sprRepFind(pr); sprSet({ id: pr.id, dur: mn * 60000, start: now, end: now + mn * 60000, rows0: pr.rows || 0, rep0: rf ? rf.rep.row : 0, repKey: rf ? rf.key : null }); sprWin = 'full'; render(); sprPopSync(); return true;
  }
  /* Choix de la durée, dans la fenêtre flottante */
  function sprPickHtml(pr) {
    var l = pr.sprints || [], best = 0; l.forEach(function(e) { best = Math.max(best, e.rows / (e.ms / 60000)); });
    return '<div class="sprpop__head"><span>Sprint tricot</span><button type="button" data-sp="close" aria-label="Fermer">✕</button></div><img alt="" src="assets/companion/' + hmPal() + '-idle.png">' +
      '<div class="sprpop__btns sprpop__grid">' + [5, 10, 20, 30].map(function(m) { return '<button type="button" data-sp="go" data-m="' + m + '">' + m + ' min</button>'; }).join('') + '</div>' +
      '<div class="sprpop__btns"><input type="number" inputmode="numeric" min="1" max="600" placeholder="min" aria-label="Durée en minutes"><button type="button" data-sp="custom">Lancer</button></div>' +
      (l.length ? '<small>Record : ' + sprNum(best) + ' rang/min</small><details class="dos-sprhist"><summary>Historique (' + l.length + ')</summary><ul>' + l.slice(0, 15).map(function(e) { var d = new Date(e.ts); return '<li>' + d.getDate() + '/' + (d.getMonth() + 1) + ' · ' + (e.name ? '<b>' + esc(e.name) + '</b> · ' : '') + esc(sprPhrase(e)) + '</li>'; }).join('') + '</ul></details>' : '');
  }
  function sprSave(pr, n, ms, log, name) {
    if (!(n > 0) || ms < 1000) return;
    (pr.sprints = pr.sprints || []).unshift({ ts: Date.now(), ms: ms, rows: n, name: name || undefined, log: (log && log.length) ? log.slice(-200) : undefined }); if (pr.sprints.length > 50) pr.sprints.length = 50;
    pjEnsureTimer(pr); if (!pr.timer.start) pr.timer.acc = (pr.timer.acc || 0) + ms;
    pr.workAt = Date.now(); saveProjects(); toast(sprPhrase(pr.sprints[0])); render();
  }
  function sprEnd(early) {
    var s = SPR; if (!s) return; sprSet(null); sprWin = early ? '' : 'done'; sprDone = early ? null : { id: s.id, rows: 0, log: s.log || [], ms: s.dur }; if (!early) sprAudPlay(); sprPopSync();
    var pr = S.projects.find(function(x) { return x.id === s.id; }); if (!pr) { sprWin = ''; sprDone = null; sprPopSync(); return; }
    var ms = early ? (s.pauseAt || Date.now()) - s.start : s.dur, d = Math.max(0, (pr.rows || 0) - s.rows0);
    if (sprDone) sprDone.rows = d; if (!early && ms >= 30000) gameGain(25, 3);
    render(); sprPopSync();
    if (ms < 30000 && d <= 0) return;
    sprEndOpen({ pid: pr.id, ms: ms, d: d, n: d, name: 'Sprint ' + ((pr.sprSeq || 0) + 1), dest: '', early: !!early, log: s.log || [], rep0: s.rep0, repKey: s.repKey });
  }
  /* Patch 195 : récap de fin de sprint (arrêté ou terminé) : corriger les rangs, nommer le sprint, le ranger dans le compteur de rangs (nouvelle étape, étape en cours, fusion) ou non. En attente jusqu'à validation (knitos.sprend). */
  var SPE = null;
  function sprEndSave() { try { if (SPE) localStorage.setItem('knitos.sprend', JSON.stringify(SPE)); else localStorage.removeItem('knitos.sprend'); } catch (e) {} }
  /* Compteur de rangs (Répétitions) qui correspond au projet : sa clé = id du projet, sinon celui qui y est lié. */
  function sprRepFind(pr) {
    var all = repAll(), cur = REP ? repKey() : null;
    if (REP && cur === pr.id) return { rep: REP, key: cur, live: true };
    if (all[pr.id]) return { rep: all[pr.id], key: pr.id, live: false };
    if (REP && REP.pj === pr.id) return { rep: REP, key: cur, live: true };
    var ks = Object.keys(all);
    for (var i = 0; i < ks.length; i++) if (all[ks[i]] && all[ks[i]].pj === pr.id) return { rep: all[ks[i]], key: ks[i], live: !!REP && cur === ks[i] };
    return null;
  }
  function sprRepStart(f, E) { return f && E.repKey != null && f.key === E.repKey && typeof E.rep0 === 'number' && f.rep.row >= E.rep0 ? E.rep0 : (f ? f.rep.row : 0); }
  function sprEndCtx(pr, E) {
    var f = sprRepFind(pr), R = f && f.rep, st = sprRepStart(f, E), cs = -1;
    if (R && R.sec) Object.keys(R.sec).forEach(function(k) { if (+k <= st && +k > cs) cs = +k; });
    return { has: !!R, free: !R || !!R.free, row: R ? R.row : 0, start: st, already: R ? R.row - st : 0, cs: cs, csName: cs >= 0 ? R.sec[cs] : '', csSpr: cs >= 0 && !!(R.spr && R.spr[cs]), here: cs === st && cs >= 0 };
  }
  function sprEndOpen(E) {
    var pr = S.projects.find(function(x) { return x.id === E.pid; }); if (!pr) { SPE = null; sprEndSave(); return; }
    var c = sprEndCtx(pr, E);
    if (E.dest !== 'none' && E.dest !== 'cur' && E.dest !== 'new') E.dest = '';
    if (!E.dest || (E.dest === 'new' && (!c.free || c.here))) E.dest = (!c.free || c.here) ? 'cur' : 'new';
    SPE = E; sprEndSave(); sprEndRender();
  }
  function sprEndInfo(pr) {
    var E = SPE, c = sprEndCtx(pr, E), add = Math.max(0, E.n - c.already), diff = E.n - E.d;
    var hint = diff > 0 ? '+' + diff + ' rang' + (diff > 1 ? 's' : '') + ' oublié' + (diff > 1 ? 's' : '') + ' : ' + (diff > 1 ? 'ils seront ajoutés' : 'il sera ajouté') + ' au projet'
      : diff < 0 ? Math.abs(diff) + ' rang' + (Math.abs(diff) > 1 ? 's' : '') + ' en moins : ' + (diff < -1 ? 'ils seront retirés' : 'il sera retiré') + ' du projet'
      : 'Compté pendant le sprint : ' + E.d;
    var sum = E.dest === 'none' || E.n <= 0 ? 'Le compteur de rangs ne change pas.'
      : !c.has ? 'Un compteur de rangs sera créé pour ce projet (rang 1 → ' + add + ').'
      : 'Compteur de rangs : rang ' + (c.row + 1) + ' → rang ' + (c.row + 1 + add) + '.';
    return { hint: hint, sum: sum };
  }
  function sprEndRender() {
    var el = document.getElementById('sprend'), E = SPE, pr = E && S.projects.find(function(x) { return x.id === E.pid; });
    if (!E || !pr) { if (el) el.remove(); if (E) { SPE = null; sprEndSave(); } return; }
    var c = sprEndCtx(pr, E), info = sprEndInfo(pr), bx = el && el.querySelector('.sprend__box'), top0 = bx ? bx.scrollTop : 0;
    if (!el) { el = document.createElement('div'); el.id = 'sprend'; document.body.appendChild(el); el.addEventListener('click', sprEndClick); el.addEventListener('input', sprEndInput); }
    var opt = function(d, t, sub) { return '<button type="button" class="sprend__opt" data-se="dest" data-d="' + d + '" aria-pressed="' + (E.dest === d) + '"><b>' + t + '</b><small>' + sub + '</small></button>'; };
    var o = '';
    if (c.free && !c.here) o += opt('new', 'Nouvelle étape « <span data-se-nm>' + esc(E.name) + '</span> »', 'Ces rangs restent regroupés sous ce titre, que tu peux renommer.');
    if (!c.free) o += opt('cur', 'Ajouter au compteur', 'Le compteur avance de ces rangs.');
    else if (c.csSpr) o += opt('cur', 'Fusionner avec « ' + esc(c.csName) + ' »', 'Les deux sprints ne font plus qu’une seule étape.');
    else if (c.csName) o += opt('cur', 'Ranger dans l’étape « ' + esc(c.csName) + ' »', 'Sans nouveau titre.');
    else o += opt('cur', 'Ajouter à la suite', 'Sans titre d’étape.');
    o += opt('none', 'Pas dans le compteur de rangs', 'Les rangs restent comptés dans le projet seulement.');
    el.innerHTML = '<div class="sprend__box" role="dialog" aria-modal="true" aria-label="Récap du sprint"><h2>' + (E.early ? 'Sprint arrêté' : 'Sprint terminé ⏱') + '</h2><p class="sprend__sub">' + sprHms(E.ms) + ' · ' + esc(pr.name || pr.title || 'Projet') + '</p>' +
      '<label class="sprend__lab">Nom du sprint<input type="text" data-se="name" maxlength="30" autocomplete="off" value="' + esc(E.name) + '"></label>' +
      '<div class="sprend__rows"><button type="button" data-se="m" aria-label="Un rang de moins">−</button><label><input type="number" inputmode="numeric" min="0" max="9999" data-se="n" aria-label="Rangs tricotés" value="' + E.n + '"><small>rangs tricotés</small></label><button type="button" data-se="p" aria-label="Un rang de plus">+</button></div>' +
      '<small class="sprend__hint" data-se-hint>' + esc(info.hint) + '</small>' +
      '<div class="sprend__q">Où ranger ces rangs ?</div><div class="sprend__opts">' + o + '</div><small class="sprend__sum" data-se-sum>' + esc(info.sum) + '</small>' +
      '<div class="sprend__btns"><button type="button" class="sprend__ok" data-se="ok">✓ Enregistrer</button><button type="button" data-se="skip">Ne pas enregistrer</button></div></div>';
    var nb = el.querySelector('.sprend__box'); if (nb) nb.scrollTop = top0;
  }
  function sprEndInput(ev) {
    var t = ev.target, E = SPE; if (!E || !t.dataset) return;
    var pr = S.projects.find(function(x) { return x.id === E.pid; }); if (!pr) return;
    if (t.dataset.se === 'name') { E.name = t.value; document.querySelectorAll('#sprend [data-se-nm]').forEach(function(n) { n.textContent = E.name; }); }
    else if (t.dataset.se === 'n') { var v = parseInt(t.value, 10); E.n = isFinite(v) ? Math.max(0, Math.min(9999, v)) : 0; var i2 = sprEndInfo(pr), h = document.querySelector('#sprend [data-se-hint]'), m = document.querySelector('#sprend [data-se-sum]'); if (h) h.textContent = i2.hint; if (m) m.textContent = i2.sum; }
    sprEndSave();
  }
  function sprEndClick(ev) {
    ev.stopPropagation();
    var b = ev.target.closest('[data-se]'), E = SPE; if (!b || !E) return;
    var a = b.dataset.se;
    if (a === 'm') E.n = Math.max(0, E.n - 1);
    else if (a === 'p') E.n = Math.min(9999, E.n + 1);
    else if (a === 'dest') E.dest = b.dataset.d;
    else if (a === 'ok') { sprEndConfirm(); return; }
    else if (a === 'skip') { SPE = null; sprEndSave(); sprEndRender(); toast('Sprint non enregistré (les rangs restent dans le projet).'); return; }
    else return;
    sprEndSave(); sprEndRender();
  }
  function sprRepAdvance(R, k) {
    if (k <= 0) return;
    R.row += k;
    if (R.free) { if (R.row >= R.n) R.n = (R.sec && Object.keys(R.sec).length) ? R.row + 1 : R.row + 7; }
    else while (R.row >= R.n) { R.row -= R.n; R.reps = (R.reps || 0) + 1; }
  }
  function sprRepCommit(pr, E, name) {
    var f = sprRepFind(pr), R = f ? f.rep : repNew(pr.id), key = f ? f.key : pr.id, live = !!(f && f.live);
    R.spr = R.spr || {}; R.sec = R.sec || {};
    var st = sprRepStart(f, E), add = Math.max(0, E.n - (f ? R.row - st : 0));
    if (R.free) {
      if (E.dest === 'new' && !R.sec[st]) { R.sec[st] = name; R.spr[st] = { name: name, ms: E.ms, rows: E.n }; }
      else { var cs = -1; Object.keys(R.sec).forEach(function(k) { if (+k <= st && +k > cs) cs = +k; }); var m = cs >= 0 && R.spr[cs]; if (m) { m.ms += E.ms; m.rows += E.n; } }
    }
    sprRepAdvance(R, add);
    if (live) { repSave(); repSync(); }
    else { var all = repAll(); all[key] = R; try { localStorage.setItem('knitos.reps', JSON.stringify(all)); } catch (e) {} }
  }
  function sprEndConfirm() {
    var E = SPE, pr = E && S.projects.find(function(x) { return x.id === E.pid; }); if (!E || !pr) { SPE = null; sprEndSave(); sprEndRender(); return; }
    var name = (E.name || '').trim() || 'Sprint ' + ((pr.sprSeq || 0) + 1), diff = E.n - E.d;
    if (diff !== 0) rowsApply(pr, diff);
    SPE = null; sprEndSave(); sprEndRender();
    if (E.n > 0) {
      pr.sprSeq = (pr.sprSeq || 0) + 1;
      try { if (E.dest !== 'none') sprRepCommit(pr, E, name); } catch (e) { toast('Le sprint est enregistré, mais le compteur de rangs n’a pas pu être mis à jour.'); }
      sprSave(pr, E.n, E.ms, E.log, name);
      if (sprDone && sprDone.id === pr.id) sprDone.rows = E.n;
    } else { saveProjects(); render(); }
    sprPopSync();
  }
  setTimeout(function() { try { var r = JSON.parse(localStorage.getItem('knitos.sprend') || 'null'); if (r && !SPR) sprEndOpen(r); } catch (e) {} }, 1800);
  /* Patch 121 : fenêtre flottante du Sprint (compagnon + chrono), réductible en bulle pour lire le PDF. */
  var sprWin = SPR ? 'mini' : '', sprXY = null, sprDragged = false;
  /* Patch 198 : dans le plein écran du Sprint, choix entre le compagnon (minuteur + historique) et l'histoire « Le Fil manquant ». Choix gardé dans knitos.sprview. */
  var SPR_VIEWS = ['pal', 'care', 'yarn', 'story'];
  var sprView = (function() { try { var v = localStorage.getItem('knitos.sprview'); return SPR_VIEWS.indexOf(v) >= 0 ? v : 'pal'; } catch (e) { return 'pal'; } })();
  function sprViewApply(el) {
    var v = SPR_VIEWS.indexOf(sprView) >= 0 ? sprView : 'pal', z = el.querySelector('[data-story]');
    if (el.dataset.view !== v) {
      el.dataset.view = v;
      el.querySelectorAll('[data-sp="view"]').forEach(function(b) { var on = b.dataset.v === v; b.setAttribute('aria-pressed', String(on)); if (on) { try { b.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) {} } });
      if (v === 'pal') el.removeAttribute('data-compact'); else el.setAttribute('data-compact', '1');
      if (v === 'care') sprCareRefresh();
      if (v === 'yarn') sprYarnRefresh();
    }
    if (v === 'story' && z && !z.dataset.sl) { z.dataset.sl = '1'; palStory(z); }
  }
  /* Patch 203 : onglet Soins (Manger/Jouer contre des 🧶, Câlin gratuit) et onglet Pelotes (fils du projet) dans le plein écran du Sprint */
  function sprCareBal() { document.querySelectorAll('[data-palbal]').forEach(function(e) { e.textContent = GAME.pel; }); }
  function palCareHtml() {
    var id = hmPal(), nm = HM_NAMES[id], P = palPerso(id), p = PAL_READY ? palWake(id) : palGet(id), m = palMood(p), L = gameLvl(GAME.xp)[0], o = palsGet(), owned = [o.free].concat(o.bought);
    var gs = [['hun', '🍙', 'Repas'], ['joy', '🎾', 'Joie'], ['love', '💗', 'Tendresse']].map(function(g) {
      var v = Math.round(p[g[0]]);
      return '<div class="dos-pal__g"><span class="dos-pal__gl">' + g[1] + ' ' + g[2] + '</span>' + palSegHtml(g[0], g[2], v) + '<b data-palgv="' + g[0] + '">' + v + '</b></div>';
    }).join('');
    function cb(kind, cls, emo, label) { var c = PAL_COST[kind]; return '<button type="button" class="dos-pal__b dos-pal__b--' + cls + '" data-sp="care" data-v="' + kind + '"><span aria-hidden="true">' + emo + '</span>' + label + '<small class="sprcare__cost">' + (c ? '🧶 ' + c : 'gratuit') + '</small></button>'; }
    var sw = owned.map(function(k) { return '<button type="button" class="dos-pal__sw' + (k === id ? ' is-cur' : '') + '" data-sp="palsw" data-v="' + k + '" aria-pressed="' + (k === id) + '" aria-label="' + esc(HM_NAMES[k]) + '" title="' + esc(HM_NAMES[k]) + '"><img src="assets/companion/' + k + '-idle.png" alt=""></button>'; }).join('');
    var shop = Object.keys(HM_NAMES).filter(function(k) { return owned.indexOf(k) < 0; }).map(function(k) { return '<button type="button" class="sprcare__shop" data-sp="palbuy" data-v="' + k + '"><img src="assets/companion/' + k + '-idle.png" alt=""><small>' + esc(HM_NAMES[k]) + '</small><b>🧶 ' + PAL_PRICE + '</b></button>'; }).join('');
    return '<section class="dos-pal sprcare" data-pal style="--pal-c:' + P.couleur + '"><div class="dos-pal__dev">' +
      '<div class="dos-pal__bar"><span class="dos-pal__nm">♥ ' + esc(nm) + '</span><span class="dos-pal__clk" data-palclk>' + palClock() + '</span><span class="dos-pal__lv" data-pallv>Niv. ' + L + '</span></div>' +
      '<div class="dos-pal__screen' + (palNight() ? ' is-night' : '') + '" data-palscreen>' + (P.village ? '<span class="dos-pal__vil">📍 ' + esc(P.village) + '</span>' : '') +
        '<span class="dos-pal__say" data-palsay hidden></span><img class="dos-pal__img" data-palimg src="' + sprFrameSrc(id, m.st) + '" alt="' + esc(nm) + '"><span class="dos-pal__fx" data-palfx aria-hidden="true"></span></div>' +
      '<p class="dos-pal__mood" data-palmood aria-live="polite">' + m.txt + '</p>' + gs +
      '<p class="sprcare__bal">Tu as <b data-palbal>' + GAME.pel + '</b> 🧶 · 10 rangs = 1 🧶</p>' +
      '<div class="dos-pal__btns">' + cb('manger', 'food', '🍙', 'Manger') + cb('jouer', 'play', '🎾', 'Jouer') + cb('calin', 'love', '💗', 'Câlin') + '</div>' +
      '<p class="sprcare__lab">Mes compagnons</p><div class="dos-pal__sws" role="group" aria-label="Changer de compagnon">' + sw + '</div>' +
      (shop ? '<details class="sprcare__det"><summary>🛍️ Adopter un autre compagnon · ' + PAL_PRICE + ' 🧶</summary><div class="sprcare__shopg">' + shop + '</div></details>' : '') +
      '</div></section>';
  }
  function sprCareRefresh() { var z = document.querySelector('#sprpop [data-pane="care"]'); if (z) { z.innerHTML = palCareHtml(); try { palPaint(); } catch (e) {} } }
  function sprYarnHtml() {
    var pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; }); if (!pr) return '';
    var ys = pjYarns(pr);
    return '<div class="sprym"><h3>🧶 Pelotes utilisées</h3><p class="sprym__tot">' + esc(pr.name || pr.title || 'Projet') + ' · ' + esc(pjSkeinSum(pr)) + '</p>' +
      (ys.length ? ys.map(function(y) {
        var hex = /^#[0-9a-f]{6}$/i.test(y.hex || '') ? y.hex : '', det = [y.brand, y.color].filter(Boolean).join(' · ');
        return '<div class="sprym__row">' + (hex ? '<i class="sprym__dot" style="background:' + hex + '"></i>' : '') + '<span class="sprym__nm">' + esc(y.name || 'Fil sans nom') + (det ? '<small>' + esc(det) + '</small>' : '') + '</span>' +
          '<button type="button" data-sp="yinc" data-id="' + esc(y.id) + '" data-d="-1" aria-label="Une pelote de moins">−</button><span class="sprym__n"><span aria-hidden="true">🧶</span> ' + esc(yarnCountTxt(y)) + '</span><button type="button" data-sp="yinc" data-id="' + esc(y.id) + '" data-d="1" aria-label="Une pelote de plus">+</button></div>';
      }).join('') : '<p class="sprym__empty">Aucun fil dans ce projet pour l’instant.</p>') +
      '<button type="button" class="sprym__add" data-sp="yadd">＋ Ajouter un fil</button></div>';
  }
  function sprYarnRefresh() { var z = document.querySelector('#sprpop [data-pane="yarn"]'); if (z) z.innerHTML = sprYarnHtml(); }
  function sprYarnInc(id, d) {
    var pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; }), y = pr && pjYarns(pr).find(function(x) { return x.id === id; }); if (!y) return;
    y.used = Math.max(0, (y.used || 0) + d);
    document.querySelectorAll('[data-yused="' + y.id + '"]').forEach(function(el) { el.textContent = yarnCountTxt(y); });
    var sk = document.querySelector('[data-skeins]'); if (sk) sk.textContent = pjSkeinsTxt(pr);
    saveSoonPj(); try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} sprYarnRefresh();
  }
  function sprYarnAdd() {
    var pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; }); if (!pr) return;
    dlgOpen({ title: 'Nouveau fil', text: 'Nom du fil (ex. Double sunday, bleu marine) :', input: true, value: '', ok: 'Ajouter', placeholder: 'Nom du fil', check: function(v) { return String(v).trim() ? '' : 'Écris un nom.'; } }).then(function(v) {
      if (v == null) return; var y = pjAddYarn(pr); y.name = String(v).trim().slice(0, 60); saveProjects(); sprYarnRefresh();
    });
  }
  /* Retirer un rang compté par erreur pendant le sprint : on annule aussi son gain de jeu (pas de pelotes gagnées en ajoutant puis retirant). */
  function gameUndoRow() {
    GAME.xp = Math.max(0, GAME.xp - 1); GAME.acc = (GAME.acc || 0) - 1;
    if (GAME.acc < 0) { GAME.acc += 10; GAME.pel = Math.max(0, GAME.pel - 1); }
    gameSave(); document.querySelectorAll('.dos-game').forEach(function(el) { el.outerHTML = gameBarHtml(); }); sprCareBal();
  }
  function sprUndoRow() {
    var pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; });
    if (!pr || (pr.rows || 0) - SPR.rows0 <= 0) { toast('Aucun rang à retirer pendant ce sprint.'); return; }
    if (VRC.pr && VRC.pr.id === pr.id) vrcAdd(-1); else { rowsApply(pr, -1); saveSoonPj(); if (!V.pdf) render(); }
    var l = SPR.log || []; if (l.length) { if (l[l.length - 1].n > 1) l[l.length - 1].n--; else l.pop(); sprPersist(); }
    gameUndoRow(); try { navigator.vibrate && navigator.vibrate(10); } catch (e) {} toast('Dernier rang retiré ↩');
  }
  function sprPopSync() {
    var el = document.getElementById('sprpop'), pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; });
    if (sprWin === 'pick') { pr = (sprDone && S.projects.find(function(x) { return x.id === sprDone.id; })) || curPj(); if (!pr || SPR) sprWin = SPR ? 'open' : ''; if (SPR) pr = S.projects.find(function(x) { return x.id === SPR.id; }); }
    if (sprWin === 'done') { pr = sprDone && S.projects.find(function(x) { return x.id === sprDone.id; }); if (!pr || SPR) { sprWin = SPR ? 'open' : ''; sprDone = null; } }
    if (!pr || !sprWin) { sprWake(repWin === 'full'); if (el) el.remove(); if (!sprWin) sprAudStop(); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'sprpop'; document.body.appendChild(el);
      el.addEventListener('click', sprPopClick); el.addEventListener('pointerdown', sprPopDrag);
    }
    if (sprWin === 'pick') {
      if (el.dataset.mode !== 'pick' || el.dataset.pj !== pr.id) { el.dataset.mode = 'pick'; el.dataset.pj = pr.id; el.innerHTML = sprPickHtml(pr); sprPopPlace(el); }
      return;
    }
    if (sprWin === 'done') {
      var dh = '<div class="sprpop__head"><span>Sprint terminé 🎉</span><button type="button" data-sp="close" aria-label="Fermer">✕</button></div><img alt="" src="assets/companion/' + hmPal() + '-happy.png"><small>' + (sprDone.rows > 0 ? sprDone.rows + ' rang(s) tricoté(s)' : 'Bravo, bien joué !') + '</small>' + (sprDone.log && sprDone.log.length ? '<small>⏱ ' + sprHms(sprDone.ms) + ' · ' + sprDone.log.length + ' appui(s) sur +1</small><ul class="sprpop__log">' + sprLogLi(sprDone.log, 30) + '</ul>' : '') + '<small>Recommencer un sprint ?</small><div class="sprpop__btns"><button type="button" data-sp="again">Recommencer</button><button type="button" data-sp="close">Non merci</button></div>';
      if (el.dataset.mode !== 'done' || el.dataset.h !== dh) { el.dataset.mode = 'done'; el.dataset.h = dh; el.innerHTML = dh; sprPopPlace(el); }
      return;
    }
    var mini = sprWin === 'mini', full = sprWin === 'full', left = sprLeft(), pz = !!SPR.pauseAt;
    sprWake(full || repWin === 'full');
    if (el.dataset.mode !== sprWin) {
      el.dataset.mode = sprWin; el.dataset.ln = ''; el.dataset.view = '';
      var img = '<img alt="" draggable="false">', time = '<b data-t></b>';
      if (mini) el.innerHTML = '<button type="button" data-sp="open" aria-label="Agrandir la fenêtre du Sprint">' + img + time + '</button>';
      else if (full) el.innerHTML = '<div class="sprfull__top"><span data-name></span><button type="button" data-sp="open" aria-label="Quitter le plein écran">✕</button></div>' +
        '<div class="sprfull__tabs" role="group" aria-label="Affichage du sprint">' + [['pal', '🐾 Compagnon'], ['care', '🍙 Soins'], ['yarn', '🧶 Pelotes'], ['story', '📖 Histoire']].map(function(t) { return '<button type="button" data-sp="view" data-v="' + t[0] + '" aria-pressed="' + (t[0] === 'pal') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<div class="sprfull__clk">' + img + '<div class="sprfull__tm"><button type="button" data-sp="tm" aria-label="Retirer une minute">−</button>' + time + '<button type="button" data-sp="tp" aria-label="Ajouter une minute">+</button></div></div><small data-el></small><small data-r></small><ul class="sprpop__log" data-log></ul>' +
        '<div class="sprfull__zone"><div class="sprfull__pane" data-pane="care"></div><div class="sprfull__pane" data-pane="yarn"></div><div class="sprfull__pane" data-pane="story" data-story></div></div>' +
        '<div class="sprfull__btns"><button type="button" class="sprfull__row" data-sp="row">+1 rang</button><button type="button" data-sp="undo" aria-label="Retirer le dernier rang compté">↩ −1 rang</button><button type="button" data-sp="pause" data-pz></button><button type="button" data-sp="stop">Arrêter</button></div>';
      else el.innerHTML = '<div class="sprpop__head"><span data-name></span><button type="button" data-sp="full" aria-label="Plein écran">⛶</button><button type="button" data-sp="mini" aria-label="Réduire">—</button></div>' + img + time + '<small data-r></small><div class="sprpop__btns"><button type="button" data-sp="row">+1 rang</button><button type="button" data-sp="undo" aria-label="Retirer le dernier rang compté">↩</button><button type="button" data-sp="pause" data-pz></button><button type="button" data-sp="stop">Arrêter</button></div>';
    }
    var src = sprFrameSrc(hmPal(), sprPopState()), im = el.querySelector('img');
    if (im.getAttribute('src') !== src) im.setAttribute('src', src);
    el.querySelector('[data-t]').textContent = (full ? sprHms(Math.ceil(left / 1000) * 1000) : sprFmt(left)) + (pz && mini ? ' ⏸' : '');
    var pb = el.querySelector('[data-pz]'); if (pb) { pb.textContent = pz ? (full ? '▶ Reprendre' : '▶') : (full ? '⏸ Pause' : '⏸'); pb.setAttribute('aria-label', pz ? 'Reprendre' : 'Pause'); }
    if (!mini) { el.querySelector('[data-name]').textContent = pr.name || pr.title || 'Sprint tricot'; el.querySelector('[data-r]').textContent = Math.max(0, (pr.rows || 0) - SPR.rows0) + ' rang(s) pendant ce sprint' + (pz && !full ? ' · en pause' : ''); }
    if (full) {
      var tmb = el.querySelector('[data-sp="tm"]'); if (tmb) tmb.disabled = left <= 61000;
      el.querySelector('[data-el]').textContent = 'Écoulé ' + sprHms(sprEl()) + (pz ? ' · en pause' : '');
      var lg = el.querySelector('[data-log]'), k = (SPR.log || []).length + ':' + SPR.start;
      if (el.dataset.ln !== k) { el.dataset.ln = k; lg.innerHTML = sprLogLi(SPR.log, 40) || '<li>Chaque appui sur +1 est daté ici (heure · rangs · temps écoulé · durée du rang).</li>'; }
      sprViewApply(el);
    }
    sprPopPlace(el);
  }
  function sprPickPj() { return (sprDone && S.projects.find(function(x) { return x.id === sprDone.id; })) || curPj(); }
  function sprPopPlace(el) {
    if (el.dataset.mode === 'full') { el.style.left = el.style.top = el.style.right = el.style.bottom = ''; return; }
    if (!sprXY) return;
    el.style.left = Math.max(4, Math.min(sprXY[0], innerWidth - el.offsetWidth - 4)) + 'px';
    el.style.top = Math.max(4, Math.min(sprXY[1], innerHeight - el.offsetHeight - 4)) + 'px';
    el.style.right = el.style.bottom = 'auto';
  }
  function sprPopDrag(ev) {
    var el = ev.currentTarget; sprDragged = false;
    if (!ev.target.closest('.sprpop__head, [data-sp="open"]') || ev.target.closest('[data-sp="mini"]')) return;
    var r = el.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY;
    function move(e) {
      if (!sprDragged && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 8) return;
      sprDragged = true; sprXY = [r.left + e.clientX - x0, r.top + e.clientY - y0]; sprPopPlace(el);
    }
    function up() { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function sprPopClick(ev) {
    ev.stopPropagation();
    var b = ev.target.closest('[data-sp]'); if (!b || sprDragged) { sprDragged = false; return; }
    var a = b.dataset.sp, pr = SPR && S.projects.find(function(x) { return x.id === SPR.id; });
    if (a === 'open' || a === 'mini' || a === 'full') sprWin = a;
    else if (a === 'pause') sprPauseToggle();
    else if (a === 'tm' || a === 'tp') sprAdjust(a === 'tp' ? 1 : -1);
    else if (a === 'undo') sprUndoRow();
    else if (a === 'care') { palCare(b.dataset.v); }
    else if (a === 'palsw') { if (palOwned(b.dataset.v)) { keep('carnet.companion', b.dataset.v); PAL_TYPING = ''; PAL_DRAFT = ''; render(); sprCareRefresh(); } }
    else if (a === 'palbuy') { palBuy(b.dataset.v); return; }
    else if (a === 'yinc') { sprYarnInc(b.dataset.id, parseInt(b.dataset.d, 10) || 0); return; }
    else if (a === 'yadd') { sprYarnAdd(); return; }
    else if (a === 'view') { sprView = SPR_VIEWS.indexOf(b.dataset.v) >= 0 ? b.dataset.v : 'pal'; try { localStorage.setItem('knitos.sprview', sprView); } catch (e) {} var sz = document.querySelector('#sprpop [data-story]'); if (sz && sz.dataset.sl === 'err') { delete sz.dataset.sl; sz.textContent = ''; } }
    else if (a === 'close') { sprWin = ''; sprDone = null; sprAudStop(); }
    else if (a === 'again') { sprAudStop(); sprWin = 'pick'; }
    else if (a === 'go') { sprStart(sprPickPj(), parseInt(b.dataset.m, 10)); return; }
    else if (a === 'custom') { var v = parseInt(b.parentNode.querySelector('input').value, 10); if (!sprStart(sprPickPj(), v)) toast('Entre une durée entre 1 et 600 minutes.'); return; }
    else if (a === 'stop') { sprEnd(true); return; }
    else if (a === 'row' && pr) {
      if (VRC.pr && VRC.pr.id === pr.id) vrcAdd(1);
      else { rowsApply(pr, 1); saveSoonPj(); if (!V.pdf) render(); }
      sprHappyUntil = Date.now() + 2000; try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
    }
    sprPopSync();
  }
  setTimeout(sprPopSync, 1500);

  /* Patch 136/138 : jeu « Répétitions » (câbles, diminutions/augmentations, dentelle). Fenêtre flottante comme le Sprint ; données dans localStorage 'knitos.rep' (aucun champ projet).
     Patch 138 : rangs spéciaux placés où l'on veut (✕ câble / ↘ dim. / ↗ aug.), objectif de répétitions + barre de progression, alerte « prochain rang spécial », total de rangs. Anciennes données (n + cable) migrées automatiquement.
     Patch 139 : un rang peut cumuler plusieurs choses (câble + aug., dim. + dentelle…) et porter une note libre. */
  var REP = (function() { try { var r = JSON.parse(localStorage.getItem('knitos.rep') || 'null'); if (r && !r.marks) { r.marks = {}; if (r.cable) r.marks[r.n - 1] = 'c'; } if (r) { Object.keys(r.marks).forEach(function(k) { if (!Array.isArray(r.marks[k])) r.marks[k] = r.marks[k] ? [r.marks[k]] : []; }); if (!r.notes) r.notes = {}; if (!r.goal) r.goal = 0; } return r; } catch (e) { return null; } })();
  var repWin = REP ? 'mini' : '', repXY = null, repDragged = false, repAnim = -1, repPopI = -1, repMsg = 0, repMsgTxt = '', repDraft = null, repSel = -1, repEdView = false, repQ = -1, repRp = false, repPlus = false, repEd = -1;
  /* Patch 139 : un rang peut cumuler plusieurs choses (câble + aug., dim. + dentelle…) et avoir une note libre. marks[i] = tableau de codes, notes[i] = texte. */
  var REP_MK = { c: ['câble', '✕'], d: ['dim.', '↘'], a: ['aug.', '↗'], l: ['dentelle', '❀'], k: ['changer d’aiguilles', '🪡'], o: ['couleur', '🎨'], r: ['rangs raccourcis', '↻'], m: ['mesurer', '📏'], n: ['montage (cast on)', '🧵'], f: ['rabattage (cast off)', '🏁'], w: ['double knit', '⧉'] }, REP_ORD = ['c', 'd', 'a', 'l', 'k', 'o', 'r', 'm', 'n', 'f', 'w'], REP_COL = { c: '#222', d: '#2a7fd4', a: '#2fa66a', l: '#8e44ad', k: '#d4a017', o: '#e0607e', r: '#00838f', m: '#795548', n: '#3949ab', f: '#c62828', w: '#607d8b' };
  function repArr(o, i) { var v = o && o[i]; return !v ? [] : Array.isArray(v) ? v : [v]; }
  var REP_LG = { n: ['Note', '📝'], e: ['Faute', '⚠'], m: ['Marqueur posé', '🔖'], k: ['Changement d’aiguilles', '🪡'] };
  function repLogOf(i) { return ((REP && REP.log) || []).filter(function(e) { return e.row === i; }); }
  function repSpec(i) { return repArr(REP.marks, i).length > 0 || !!(REP.notes && REP.notes[i]) || repLogOf(i).length > 0; }
  function repIco(a) { return a.map(function(k) { return REP_MK[k][1]; }).join(' '); }
  function repNom(a, nt) { var s = a.map(function(k) { return REP_MK[k][0]; }).join(' + '); return s && nt ? s + ' · ' + nt : (s || nt || ''); }
  function repStripe(a) { var p = 100 / a.length; return 'background:linear-gradient(to bottom,' + a.map(function(k, j) { return REP_COL[k] + ' ' + (j * p) + '% ' + ((j + 1) * p) + '%'; }).join(',') + ')'; }
  function repAll() { try { var o = JSON.parse(localStorage.getItem('knitos.reps') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  /* Un compteur par projet : REP.key = id du projet ('' = compteur libre). knitos.rep = le compteur affiché, knitos.reps = tous. */
  function repKey() { if (REP && REP.key === undefined) { var pr = repPj(); REP.key = pr ? pr.id : ''; REP.pj = REP.key; } return REP ? REP.key : ''; }
  function repSave() { try { if (REP) { var all = repAll(); all[repKey()] = REP; localStorage.setItem('knitos.reps', JSON.stringify(all)); localStorage.setItem('knitos.rep', JSON.stringify(REP)); } else localStorage.removeItem('knitos.rep'); } catch (e) {} }
  function repNew(k) { return { free: true, n: 14, marks: {}, notes: {}, label: '', goal: 0, pj: k, key: k, row: 0, reps: 0 }; }
  function repSwitch(ev) {
    if (!ev.target.dataset || ev.target.dataset.f !== 'sw' || !REP) return;
    var k = ev.target.value; if (k === repKey()) return;
    repSave(); REP = repAll()[k] || repNew(k);
    repQ = -1; repMsg = 0; repSave(); repSync();
  }
  function repSwitcher() {
    var all = repAll(), cur = repKey(), list = (S.projects || []).filter(function(x) { return pjStageOf(x) !== 'termine' || all[x.id]; });
    var o = function(v, t) { return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(t) + (all[v] ? ' · rang ' + (all[v].row + 1) : '') + '</option>'; };
    var lost = Object.keys(all).filter(function(k) { return k && !list.some(function(x) { return x.id === k; }); });
    return '<select class="rep__sw" data-f="sw" aria-label="Compteur du projet">' + o('', 'Compteur libre') + list.map(function(x) { return o(x.id, x.name || 'Projet'); }).join('') + lost.map(function(k) { return o(k, all[k].label || 'Ancien projet'); }).join('') + '</select>';
  }
  function repVib(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }
  /* Patch 144 : « ✓ Rang fait » compte aussi dans le projet. REP.pj : absent = automatique (projet ouvert, sinon le seul WIP), '' = aucun, sinon l'id du projet choisi dans ⚙ */
  function repPj() {
    if (!REP || REP.pj === '') return null;
    var all = S.projects || [];
    if (REP.pj) { var f = all.find(function(x) { return x.id === REP.pj; }); return f && pjStageOf(f) !== 'termine' ? f : null; }
    var op = S.tab === 'pjd' ? curPj() : null;
    if (op && pjStageOf(op) !== 'termine') return op;
    var w = all.filter(function(x) { return pjStageOf(x) === 'wip'; });
    return w.length === 1 ? w[0] : null;
  }
  function repPjAdd(n) {
    var pr = repPj(); if (!pr) return;
    try {
      rowsApply(pr, n); saveSoonPj();
      document.querySelectorAll('[data-hmrow]').forEach(function(el) { if (el.dataset.hmrow === pr.id) el.textContent = pr.rows || 0; });
      if (S.tab === 'pjd' || S.tab === 'pj') render();
    } catch (e) { /* le jeu continue même si le projet ne peut pas être mis à jour */ }
  }
  function repLinkTxt() { var pr = repPj(); return pr ? '🔗 Compte aussi dans « ' + esc(pr.name || 'Projet') + ' »' : 'Rangs non comptés dans un projet (⚙ pour en lier un)'; }
  function repPjSel(d) {
    var cur = d.pj || '', list = (S.projects || []).filter(function(x) { return pjStageOf(x) !== 'termine'; });
    list.sort(function(a, b) { return (pjStageOf(a) === 'wip' ? 0 : 1) - (pjStageOf(b) === 'wip' ? 0 : 1); });
    var o = function(v, t) { return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(t) + '</option>'; };
    return '<label>Projet de ce compteur<select data-f="pj" aria-label="Projet lié">' + o('', 'Aucun projet') + list.map(function(x) { return o(x.id, x.name || 'Projet'); }).join('') + '</select></label>';
  }
  function repTap() {
    repPjAdd(1);
    REP.row++; repPopI = REP.row - 1; repAnim = Math.min(REP.n - 1, REP.row + 1);
    if (REP.free && REP.row >= REP.n) {
      var staged = REP.sec && Object.keys(REP.sec).length;
      if (!staged) REP.n += 7;
      else { REP.n += 1; if (REP.endAsked !== REP.n) { REP.endAsked = REP.n; repEd = -1; repRp = true; repQ = -1; toast('Étape terminée ✨ Ajoute la suivante.'); } }
    }
    if (REP.row >= REP.n) {
      REP.reps++; REP.row = 0; repPopI = -1; repAnim = 0;
      var win = REP.goal > 0 && REP.reps === REP.goal;
      repMsg = Date.now() + (win ? 3500 : 1800);
      repMsgTxt = win ? '🎉 Objectif atteint : ' + REP.reps + ' répétitions !' : 'Répétition ' + REP.reps + ' terminée ✨';
      repVib(win ? [30, 60, 30, 60, 60] : [20, 40, 20]); setTimeout(repSync, win ? 3600 : 1900);
    } else repVib(repSpec(REP.row) ? [10, 40, 10] : 15);
    repSave();
  }
  function repUndo() { if (REP.row > 0) REP.row--; else if (REP.reps > 0) { REP.reps--; REP.row = REP.n - 1; } else return; repPjAdd(-1); repMsg = 0; repAnim = repPopI = -1; repSave(); }
  /* Prochain rang spécial (skip = 1 : on ne regarde pas le rang en cours) */
  function repNext(skip) {
    var n = REP.n, r = REP.row, st = skip ? 1 : 0, k, j;
    for (k = st; k < (REP.free ? n - r : n + st); k++) { j = (r + k) % n; if (repSpec(j)) break; }
    if (k >= (REP.free ? n - r : n + st)) return '';
    var a = repArr(REP.marks, j), t = repNom(a, REP.notes[j]), ic = a.length ? repIco(a) + ' ' : '✎ ', lg = repLogOf(j);
    if (lg.length) { var l0 = lg[lg.length - 1]; t = (t ? t + ' · ' : '') + REP_LG[l0.t][1] + ' ' + (l0.txt || REP_LG[l0.t][0]) + ' (rép. ' + l0.rep + ')'; }
    return k === 0 ? '⚠ Rang ' + t + ' maintenant !' : 'Ensuite : ' + ic + t + ' ' + (k === 1 ? 'au prochain rang' : 'dans ' + k + ' rangs');
  }
  /* Ce qu'il faut faire sur un rang : pastilles lisibles (câble, aug., dim., dentelle, note) */
  function repTags(a, nt) {
    var h = a.map(function(k) { return '<span class="rep__tag rep__tag--' + k + '">' + REP_MK[k][1] + ' ' + REP_MK[k][0] + '</span>'; }).join('');
    if (nt) h += '<span class="rep__tag rep__tag--n">✎ ' + esc(nt) + '</span>';
    return h || '<span class="rep__tag rep__tag--0">Rang normal</span>';
  }
  /* Vue d'ensemble de la répétition : une case par rang (faits, en cours, à venir) avec une pastille de couleur pour les rangs spéciaux */
  function repCells() {
    var h = '';
    for (var i = 0; i < REP.n; i++) {
      var st = i < REP.row ? 'done' : i === REP.row ? 'cur' : 'next', a = repArr(REP.marks, i), nt = REP.notes[i] || '';
      if (REP.sec && REP.sec[i]) h += '<button type="button" class="rep__sec" data-rp="step" data-i="' + i + '">' + esc(REP.sec[i]) + ' ✎</button>';
      h += '<button type="button" data-rp="cell" data-i="' + i + '" aria-pressed="' + (i === repQ) + '" class="rep__c rep__c--' + st + (i === repPopI ? ' rep__pop' : '') + '" aria-label="Rang ' + (i + 1) + (a.length || nt ? ' : ' + esc(repNom(a, nt)) : '') + '">' + repNo(i) + (REP.st && REP.st[i] ? '<em>' + REP.st[i] + ' m.</em>' : '') +
        (a.length ? '<u style="' + repStripe(a).replace('to bottom', 'to right') + '"></u>' : (nt || repLogOf(i).length) ? '<u class="rep__un"></u>' : '') + '</button>';
    }
    repAnim = repPopI = -1; return h;
  }
  /* Modification directe d'un rang : on touche sa case, tout est enregistré aussitôt. */
  /* Section en cours et dernier compte de mailles noté jusqu'au rang actuel. */
  function repWhere() {
    var sec = '', st = '';
    for (var i = 0; i <= REP.row; i++) { if (REP.sec && REP.sec[i]) sec = REP.sec[i]; if (REP.st && REP.st[i]) st = REP.st[i] + ' mailles' + (i < REP.row ? ' (rang ' + repNo(i) + ')' : ''); }
    return [sec, st].filter(Boolean).join(' · ');
  }
  /* Numéro affiché : repart à 1 après une étape « rs » ; REP.row reste le compte global. */
  function repNo(i) { var from = 0; Object.keys(REP.rs || {}).forEach(function(k) { if (+k <= i && +k > from) from = +k; }); return i - from + 1; }
  function repQuick() {
    var i = repQ; if (repRp) return repRpHtml(); if (i < 0 || i >= REP.n) return '';
    var a = repArr(REP.marks, i);
    var b = function(act, txt, v) { return '<button type="button" data-rp="' + act + '"' + (v ? ' data-k="' + v + '"' : '') + '>' + txt + '</button>'; };
    return '<div class="rep__veil" data-rp="qx"></div><div class="rep__q" role="dialog" aria-label="Modifier le rang"><div class="rep__qh"><b>Rang ' + repNo(i) + (repNo(i) !== i + 1 ? ' <small>(total ' + (i + 1) + ')</small>' : '') + '</b>' + b('qx', '✓ Fermer') + '</div><input data-f="st" type="number" inputmode="numeric" min="0" max="9999" aria-label="Nombre de mailles à la fin de ce rang" placeholder="Nombre de mailles à la fin du rang" value="' + ((REP.st || {})[i] || '') + '"><div class="rep__qg">' +
      REP_ORD.map(function(k) { var on = a.indexOf(k) >= 0; return '<button type="button" data-rp="qtg" data-k="' + k + '" aria-pressed="' + on + '"' + (on ? ' style="background:' + REP_COL[k] + ';color:#fff"' : '') + '>' + REP_MK[k][1] + ' ' + REP_MK[k][0] + '</button>'; }).join('') + '</div>' +
      '<input data-f="qn" type="text" maxlength="24" aria-label="Note du rang" placeholder="Note (ex. C6F, 2 jetés)" value="' + esc(REP.notes[i] || '') + '">' +
      '<input data-f="sec" type="text" maxlength="30" aria-label="Titre de section au-dessus de ce rang" placeholder="Ligne au-dessus (ex. Corps, Manches)" value="' + esc((REP.sec || {})[i] || '') + '">' +
      '<div class="rep__qr">' + b('qins', '+ rang après') + b('qdel', '− ce rang') + b('qclr', 'Vider') + '</div></div>';
  }
  /* Étape de patron : « un motif de L rangs, T fois », avec action par rang et mailles calculées. */
  function repFree1() {
    var last = -1; [REP.marks, REP.notes, REP.sec || {}, REP.st || {}].forEach(function(o) { Object.keys(o).forEach(function(k) { last = Math.max(last, +k); }); });
    Object.keys(REP.steps || {}).forEach(function(k) { last = Math.max(last, +k + REP.steps[k].len * REP.steps[k].times - 1); });
    return last < 0 || REP.row > last ? REP.row + 1 : last + 2;
  }
  /* Étape sans motif enregistré : on le retrouve d'après les rangs déjà remplis. */
  function repGuess(from) {
    var nx = Object.keys(REP.sec || {}).map(Number).filter(function(k) { return k > from; }).sort(function(a, b) { return a - b; })[0];
    var end = nx; if (end === undefined) { end = from; Object.keys(REP.marks).forEach(function(k) { end = Math.max(end, +k + 1); }); }
    var L = end - from; if (L < 1) return null;
    var sig = []; for (var i = 0; i < L; i++) sig.push(repArr(REP.marks, from + i).join(''));
    var best = 1, bad = Infinity;
    for (var n = 1; n <= Math.min(8, L); n++) {
      var x = 0; for (i = n; i < L; i++) if (sig[i] !== sig[i % n]) x++;
      if (x < bad) { bad = x; best = n; } if (x <= L / 10) { best = n; break; }
    }
    var m = [];
    for (var j = 0; j < best; j++) {
      var c = {}, top = '', tn = 0, tot = 0;
      for (i = j; i < L; i += best) { tot++; repArr(REP.marks, from + i).forEach(function(k) { c[k] = (c[k] || 0) + 1; if (c[k] > tn) { tn = c[k]; top = k; } }); }
      m.push(tn * 2 > tot ? top : '');
    }
    var times = nx === undefined ? Math.ceil(L / best) : Math.floor(L / best);
    return times ? { len: best, times: times, st0: 0, dlt: 0, m: m } : null;
  }
  function repRpHtml() {
    var num = function(f, t, v) { return '<label>' + t + '<input data-f="' + f + '" type="number" inputmode="numeric" value="' + v + '"></label>'; };
    var opts = '<option value="">rang normal</option>' + REP_ORD.map(function(k) { return '<option value="' + k + '">' + REP_MK[k][1] + ' ' + REP_MK[k][0] + '</option>'; }).join('');
    var ed = repEd >= 0, spx = ed && REP.spr && REP.spr[repEd], p = ed && !spx ? (REP.steps || {})[repEd] || repGuess(repEd) : null, m = p ? p.m : [];
    var lines = ''; for (var j = 0; j < 8; j++) lines += '<label class="rep__ln"' + (j >= (p ? p.len : 2) ? ' hidden' : '') + '>Rang ' + (j + 1) + ' du motif<select data-f="m' + j + '">' + (m[j] ? opts.replace('value="' + m[j] + '"', 'value="' + m[j] + '" selected') : opts) + '</select></label>';
    var head = '<div class="rep__veil" data-rp="qx"></div><div class="rep__q rep__step" role="dialog" aria-label="Étape"><div class="rep__qh"><b>' + (ed ? '✎ Modifier l’étape' : '➕ Étape du patron') + '</b><button type="button" data-rp="qx">✕</button></div>' +
      '<label>Titre' + (ed ? '' : ' (facultatif)') + '<input data-f="pt" type="text" maxlength="30" placeholder="ex. Yoke" value="' + esc(ed ? (REP.sec || {})[repEd] || '' : '') + '"></label>' +
      '<label class="rep__chk"><input data-f="pr" type="checkbox"' + (ed && (REP.rs || {})[repEd] ? ' checked' : '') + '> Recommencer à « rang 1 » ici</label>';
    var motif = '<div class="rep__qr">' + num('pl', 'Rangs du motif (1 à 8)', p ? p.len : 2) + num('pf', 'Combien de fois', p ? p.times : 2) + '</div>' + lines +
      '<div class="rep__qr">' + num('ps', 'Mailles au départ', p && p.st0 > 0 ? p.st0 : '') + num('pd', '+ ou − par motif', p && p.dlt ? p.dlt : '') + '</div>';
    var ok = '<button type="button" class="rep__okb" data-rp="qblk">' + (ed ? 'Enregistrer' : 'Ajouter') + '</button>';
    if (!ed) return head + motif + '<div class="rep__qr">' + num('pa', 'Commencer au rang (total)', repFree1()) + '</div>' + ok + '</div>';
    var pvK = -1; if (spx) Object.keys(REP.sec || {}).forEach(function(k) { if (+k < repEd && +k > pvK) pvK = +k; });
    var sprInfo = spx ? '<small class="rep__tot">⏱ ' + sprHms(spx.ms) + ' · ' + spx.rows + ' rang' + (spx.rows > 1 ? 's' : '') + '</small>' + (pvK >= 0 ? '<div class="rep__qr"><button type="button" data-rp="qmerge">⤴ Fusionner avec « ' + esc(REP.sec[pvK]) + ' »</button></div>' : '') : '';
    return head + (p ? motif : '') + sprInfo + ok + '<div class="rep__qr"><button type="button" data-rp="qnot">Retirer ce titre (les rangs restent)</button></div></div>';
  }
  function repSize() { return '<div class="rep__qr"><button type="button" data-rp="less" aria-label="Un rang de moins">−</button><span>' + REP.n + (REP.free ? ' rangs affichés' : ' rangs par répétition') + '</span><button type="button" data-rp="more" aria-label="Un rang de plus">+</button></div>'; }
  /* Insère (d = 1) ou retire (d = -1) le rang à l'index « at » en décalant marques et notes. */
  function repShift(at, d) {
    if (REP.n + d < 1 || REP.n + d > 999) { toast('Entre 1 et 999 rangs.'); return false; }
    ['marks', 'notes'].forEach(function(f) {
      var o = {}; Object.keys(REP[f]).forEach(function(k) { var i = +k; if (d < 0 && i === at) return; o[i >= at ? i + d : i] = REP[f][k]; }); REP[f] = o;
    });
    var sc = {}; Object.keys(REP.sec || {}).forEach(function(k) { var i = +k; sc[i > at || (d > 0 && i === at) ? i + d : i] = REP.sec[k]; }); REP.sec = sc;
    var mc = {}; Object.keys(REP.st || {}).forEach(function(k) { var i = +k; if (d < 0 && i === at) return; mc[i >= at ? i + d : i] = REP.st[k]; }); REP.st = mc;
    ['rs', 'steps', 'spr'].forEach(function(f) { var o = {}; Object.keys(REP[f] || {}).forEach(function(k) { var i = +k; o[i > at || (d > 0 && i === at) ? i + d : i] = REP[f][k]; }); REP[f] = o; });
    if (at < REP.row) REP.row += d;
    REP.n += d; REP.row = Math.min(REP.row, REP.n - 1); return true;
  }
  function repQuickAct(a, k) {
    var i = repQ;
    if (a === 'more') repShift(REP.n, 1);
    else if (a === 'less') { repShift(REP.n - 1, -1); if (repQ >= REP.n) repQ = -1; }
    else if (a === 'qnot') { delete REP.sec[repEd]; if (REP.rs) delete REP.rs[repEd]; if (REP.steps) delete REP.steps[repEd]; if (REP.spr) delete REP.spr[repEd]; repRp = false; repEd = -1; }
    else if (a === 'qblk') {
      var el2 = function(f) { return document.querySelector('#reppop [data-f="' + f + '"]'); }, val = function(f) { return parseInt((el2(f) || {}).value, 10); };
      var ed = repEd >= 0, old = ed && !(REP.spr && REP.spr[repEd]) && ((REP.steps || {})[repEd] || repGuess(repEd)), title = el2('pt').value.trim(), reset = el2('pr').checked, from = ed ? repEd : val('pa') - 1;
      if (!ed || old) {
        var len = val('pl'), times = val('pf'), st0 = val('ps'), dlt = val('pd') || 0, mm = [];
        if (!(len >= 1 && len <= 8 && times >= 1 && from >= 0)) { toast('Vérifie le motif (1 à 8 rangs), le nombre de fois et le rang de départ.'); return; }
        var size = len * times, was = old ? old.len * old.times : size;
        if (from + size > 999 || REP.n + size - was > 999) { toast('Maximum 999 rangs.'); return; }
        if (old && size < was && REP.row >= from + size && REP.row < from + was) { toast('Tu as déjà tricoté plus loin : garde assez de répétitions.'); return; }
        for (var g = was; g < size; g++) repShift(from + g, 1);
        for (var h = was; h > size; h--) repShift(from + size, -1);
        if (from + size > REP.n) REP.n = from + size;
        for (var j = 0; j < len; j++) mm.push(el2('m' + j).value);
        for (var q = 0; q < size; q++) {
          var at = from + q;
          var was1 = old && q < was ? old.m[q % old.len] : '';
          var keep = repArr(REP.marks, at).filter(function(k) { return old ? k !== was1 && k !== mm[q % len] : false; });
          if (mm[q % len]) keep.unshift(mm[q % len]);
          if (keep.length) REP.marks[at] = keep; else delete REP.marks[at];
          if (REP.st && old && old.st0 > 0 && q % old.len === old.len - 1) delete REP.st[at];
          if (st0 > 0 && q % len === len - 1) { REP.st = REP.st || {}; REP.st[at] = st0 + dlt * ((q + 1) / len); }
        }
        REP.steps = REP.steps || {}; REP.steps[from] = { len: len, times: times, st0: st0 || 0, dlt: dlt, m: mm };
      }
      REP.sec = REP.sec || {}; REP.rs = REP.rs || {};
      if (title || reset || old || !ed) REP.sec[from] = title || 'Étape'; else delete REP.sec[from];
      if (reset) REP.rs[from] = 1; else delete REP.rs[from];
      if (REP.spr && REP.spr[from]) { if (REP.sec[from]) REP.spr[from].name = REP.sec[from]; else delete REP.spr[from]; }
      repRp = false; repEd = -1; toast(ed ? 'Étape modifiée ✨' : 'Étape ajoutée ✨');
    }
    else if (a === 'qmerge') {
      var mgAt = repEd, mgPv = -1; Object.keys(REP.sec || {}).forEach(function(k) { if (+k < mgAt && +k > mgPv) mgPv = +k; });
      if (mgPv < 0) { toast('Aucune étape avant celle-ci.'); return; }
      var mgC = REP.spr && REP.spr[mgAt], mgP = REP.spr && REP.spr[mgPv];
      if (mgC && mgP) { mgP.ms += mgC.ms; mgP.rows += mgC.rows; }
      delete REP.sec[mgAt]; if (REP.rs) delete REP.rs[mgAt]; if (REP.steps) delete REP.steps[mgAt]; if (REP.spr) delete REP.spr[mgAt];
      repRp = false; repEd = -1; toast('Étapes fusionnées ✨');
    }
    else if (i < 0) return;
    else if (a === 'qtg') {
      var c = repArr(REP.marks, i).slice(), p = c.indexOf(k); if (p >= 0) c.splice(p, 1); else c.push(k);
      c.sort(function(x, y) { return REP_ORD.indexOf(x) - REP_ORD.indexOf(y); });
      if (c.length) REP.marks[i] = c; else delete REP.marks[i];
    }
    else if (a === 'qins') { if (repShift(i + 1, 1)) repQ = i + 1; }
    else if (a === 'qdel') { if (repShift(i, -1)) repQ = -1; }
    else if (a === 'qclr') { delete REP.marks[i]; delete REP.notes[i]; if (REP.st) delete REP.st[i]; }
    else if (a === 'qev') {
      var src = repArr(REP.marks, i), nt = REP.notes[i];
      if (!src.length && !nt) { toast('Coche d’abord ce qui se passe sur ce rang.'); return; }
      for (var j = i + +k; j < REP.n; j += +k) {
        if (src.length) REP.marks[j] = repArr(REP.marks, j).concat(src).filter(function(x, n, l) { return l.indexOf(x) === n; });
        if (nt && !REP.notes[j]) REP.notes[j] = nt;
      }
      toast('Copié tous les ' + k + ' rangs.');
    }
    repSave();
  }
  function repHist() {
    var lg = repLogOf(REP.row); if (!lg.length) return '';
    return '<div class="rep__hist" role="status"><b>Déjà noté sur ce rang :</b>' + lg.slice(-3).reverse().map(function(e) { return '<div>' + REP_LG[e.t][1] + ' rép. ' + e.rep + ' · ' + esc(e.txt || REP_LG[e.t][0]) + '</div>'; }).join('') + '</div>';
  }
  function repLgBtns() { return '<div class="rep__lgb"><button type="button" data-rp="lg" data-k="n">📝 Note</button><button type="button" data-rp="lg" data-k="e">⚠ Faute</button><button type="button" data-rp="lg" data-k="m">🔖</button><button type="button" data-rp="lg" data-k="k">🪡 Aiguilles</button></div>'; }
  (function() { var st = document.createElement('style'); st.textContent = '.rep__lgb{display:flex;gap:6px;margin:8px 0}.rep__lgb button{flex:1;padding:8px 4px;border-radius:12px;border:1px solid rgba(0,0,0,.25);background:rgba(255,255,255,.7);font:inherit;font-size:.85em}.rep__hist{margin:6px 0;padding:6px 10px;border-radius:12px;background:rgba(185,83,76,.1);font-size:.9em;text-align:left}.rep__ttl{background:none;border:0;font:inherit;font-weight:700;color:inherit;padding:0}.rep__tag--k{background:#d4a017;color:#fff}.rep__chip--k{background:#d4a017;color:#fff}.rep__t--k.rep__t--on{background:#d4a017;color:#fff}'; document.head.appendChild(st); })();
  /* ajoute une note / faute / marqueur sur le rang en cours ; copié dans le journal du projet lié, et rappelé aux prochaines répétitions */
  async function repAddLog(k) {
    if (!REP) return;
    var T = REP_LG[k], row = REP.row, rep = REP.reps + 1;
    var txt = await dlgOpen({ title: T[1] + ' ' + T[0] + ' · rang ' + (row + 1) + ' (rép. ' + rep + ')', input: true, ok: 'Ajouter', placeholder: k === 'e' ? 'ex. aug. oubliée, à refaire' : k === 'm' ? 'ex. marqueur rouge à gauche' : k === 'k' ? 'ex. passer en 4 mm (facultatif)' : 'ex. changer d’aiguille' });
    if (txt === null || txt === undefined) return;
    txt = String(txt).trim().slice(0, 80);
    if (!txt && k !== 'm' && k !== 'k') { toast('Écris une courte note.'); return; }
    (REP.log = REP.log || []).push({ rep: rep, row: row, t: k, txt: txt, ts: Date.now() });
    var pr = repPj();
    if (pr) {
      try {
        if (REP.jr !== 'off') {
          var line = '· rép. ' + rep + ' · rang ' + (row + 1) + ' — ' + T[1] + ' ' + (txt || T[0]);
          var en = REP.jrId && (pr.log || []).find(function(x) { return x.id === REP.jrId && x.repLog; });
          if (en && Date.now() - en.ts < 12 * 3600000) en.text += '\n' + line;
          else { var ne = pjAddEntry(pr, '🧶 ' + (REP.label || 'Répétitions') + ' — notes de session\n' + line, []); if (ne) { ne.repLog = 1; REP.jrId = ne.id; } }
        }
        if (k === 'm') (pr.stitchMarkers = pr.stitchMarkers || []).push({ id: 'sm' + uid(), row: Math.max(1, pr.rows || 1), label: (REP.label ? REP.label + ' · ' : '') + (txt || 'Marqueur posé'), created: Date.now() });
        saveProjectsQuiet(); if (S.tab === 'pjd') render();
      } catch (e) {}
    }
    repSave(); repSync(); toast(T[1] + ' ajouté au rang ' + (row + 1) + (pr && REP.jr !== 'off' ? ' et au journal' : ''));
  }
  function repLegend() {
    var used = {}, any = false, nts = false;
    Object.keys(REP.marks).forEach(function(k) { if (+k < REP.n) repArr(REP.marks, k).forEach(function(c) { used[c] = 1; any = true; }); });
    Object.keys(REP.notes).forEach(function(k) { if (+k < REP.n && REP.notes[k]) nts = true; });
    if (!any && !nts) return '';
    return '<div class="rep__leg">' + REP_ORD.filter(function(k) { return used[k]; }).map(function(k) { return '<span><i style="background:' + REP_COL[k] + '"></i>' + REP_MK[k][1] + ' ' + REP_MK[k][0] + '</span>'; }).join('') + (nts ? '<span><i style="background:#e0a100"></i>✎ note</span>' : '') + '</div>';
  }
  function repChips() {
    var h = '', d = repDraft;
    for (var i = 0; i < d.n; i++) {
      var a = repArr(d.marks, i), nt = d.notes[i] || '', on = i === repSel;
      h += '<button type="button" class="rep__chip' + (a.length === 1 ? ' rep__chip--' + a[0] : a.length > 1 ? ' rep__chip--multi' : nt ? ' rep__chip--note' : '') + (on ? ' rep__chip--sel' : '') + '" data-rp="chip" data-i="' + i + '"' + (a.length > 1 ? ' style="' + repStripe(a).replace('to bottom', '135deg') + '"' : '') + ' aria-pressed="' + on + '" aria-label="Rang ' + (i + 1) + ' : ' + esc(repNom(a, nt) || 'normal') + '">' + (i + 1) + (a.length || nt ? '<span>' + (a.length ? repIco(a).replace(/ /g, '') : '✎') + '</span>' : '') + '</button>';
    }
    return h;
  }
  /* Éditeur du rang sélectionné : on peut cocher plusieurs choses + une note */
  function repEdit() {
    var d = repDraft, i = repSel; if (i < 0 || i >= d.n) return '';
    var a = repArr(d.marks, i);
    return '<div class="rep__ed"><b>Rang ' + repNo(i) + (repNo(i) !== i + 1 ? ' <small>(total ' + (i + 1) + ')</small>' : '') + '</b><div class="rep__tg">' + REP_ORD.map(function(k) { var on = a.indexOf(k) >= 0; return '<button type="button" class="rep__t rep__t--' + k + (on ? ' rep__t--on' : '') + '" data-rp="tg" data-k="' + k + '" aria-pressed="' + on + '">' + REP_MK[k][1] + ' ' + REP_MK[k][0] + '</button>'; }).join('') + '</div>' +
      '<label>Note pour ce rang (facultatif)<input data-f="note" type="text" maxlength="24" value="' + esc(d.notes[i] || '') + '" placeholder="ex. C6F, 2 jetés, 1 jeté sur 2…"></label>' +
      '<button type="button" data-rp="clr">Rang normal</button></div>';
  }
  function repPickBlock() { return '<div class="rep__chips">' + repChips() + '</div>' + repEdit(); }
  function repPickHtml() {
    if (!repDraft) repDraft = REP ? { n: REP.n, marks: JSON.parse(JSON.stringify(REP.marks)), notes: JSON.parse(JSON.stringify(REP.notes || {})), label: REP.label || '', goal: REP.goal || 0, pj: REP.pj, jr: REP.jr } : { n: 8, marks: { 7: ['c'] }, notes: {}, label: '', goal: 0 };
    var d = repDraft;
    return '<div class="sprpop__head"><span>Répétitions</span><button type="button" data-rp="' + (REP ? 'open' : 'x') + '" aria-label="Fermer">✕</button></div>' +
      '<label>Nom (facultatif)<input data-f="label" type="text" maxlength="30" value="' + esc(d.label) + '" placeholder="ex. Câble 6/6"></label>' +
      '<label>Nombre de rangs de la répétition<input data-f="n" type="number" inputmode="numeric" min="1" max="999" value="' + d.n + '" placeholder="ex. 8"></label>' +
      '<div class="rep__pick" data-chips>' + repPickBlock() + '</div>' +
      '<small>Touche un rang, puis coche ce qui s’y passe : tu peux tout cumuler (câble + aug., dim. + dentelle…) et ajouter une note. Un rang sans rien = rang normal.</small>' +
      '<label>Objectif de répétitions (facultatif)<input data-f="goal" type="number" inputmode="numeric" min="0" max="999" value="' + (d.goal || '') + '" placeholder="ex. 12"></label>' + '<label>Notes de session dans le journal<select data-f="jr" aria-label="Journal"><option value="grp"' + (d.jr !== 'off' ? ' selected' : '') + '>Une seule entrée regroupée</option><option value="off"' + (d.jr === 'off' ? ' selected' : '') + '>Ne pas copier dans le journal</option></select></label>' + repPjSel(d) +
      '<div class="sprpop__btns"><button type="button" data-rp="ok">Valider</button></div>' + (REP && REP.log && REP.log.length ? '<div class="sprpop__btns"><button type="button" data-rp="clrlog">Effacer les ' + REP.log.length + ' notes de session</button></div>' : '') +
      (REP ? '<div class="sprpop__btns"><button type="button" data-rp="zero">Remettre à 0</button><button type="button" data-rp="del">Supprimer</button></div>' : '');
  }
  function repReadDraft(el) {
    var d = repDraft; if (!d) return;
    var q = function(f) { return el.querySelector('[data-f="' + f + '"]'); }, jrs = q('jr'), l = q('label'), n = q('n'), g = q('goal'), nt = q('note'), pjs = q('pj');
    if (nt && repSel >= 0 && repSel < d.n) { if (nt.value) d.notes[repSel] = nt.value.slice(0, 24); else delete d.notes[repSel]; }
    if (jrs) d.jr = jrs.value;
    if (l) d.label = l.value.slice(0, 30);
    if (pjs) { if (pjs.value === 'auto') delete d.pj; else d.pj = pjs.value; }
    if (g) d.goal = Math.max(0, Math.min(999, parseInt(g.value, 10) || 0));
    if (n) { var nb = parseInt(n.value, 10); if (nb >= 1 && nb <= 999 && nb !== d.n) { d.n = nb; Object.keys(d.marks).forEach(function(k) { if (+k >= nb) delete d.marks[k]; }); Object.keys(d.notes).forEach(function(k) { if (+k >= nb) delete d.notes[k]; }); if (repSel >= nb) repSel = -1; } }
  }
  function repInput(ev) {
    if (ev.target.dataset && ev.target.dataset.f === 'pl') { var L = +ev.target.value || 1; document.querySelectorAll('#reppop .rep__ln').forEach(function(x, j) { x.hidden = j >= L; }); return; }
    if (ev.target.dataset && ev.target.dataset.f === 'st' && REP && repQ >= 0) { REP.st = REP.st || {}; var m = parseInt(ev.target.value, 10); if (m > 0) REP.st[repQ] = Math.min(9999, m); else delete REP.st[repQ]; repSave(); return; }
    if (ev.target.dataset && ev.target.dataset.f === 'sec' && REP && repQ >= 0) { REP.sec = REP.sec || {}; var s = ev.target.value; if (s.trim()) REP.sec[repQ] = s; else delete REP.sec[repQ]; repSave(); return; }
    if (ev.target.dataset && ev.target.dataset.f === 'qn' && REP && repQ >= 0) { var v = ev.target.value; if (v) REP.notes[repQ] = v; else delete REP.notes[repQ]; repSave(); return; }
    if (repWin !== 'pick' || !repDraft || !ev.target.dataset || ev.target.dataset.f !== 'n') return;
    repReadDraft(ev.currentTarget); var c = ev.currentTarget.querySelector('[data-chips]'); if (c) c.innerHTML = repPickBlock();
  }
  /* Ouvrir un autre projet = afficher SON compteur (créé au besoin). */
  var repSeen = '';
  function repAutoSwitch() {
    var pr = S.tab === 'pjd' ? curPj() : null;
    if (!pr || !REP || repSeen === pr.id) return;
    repSeen = pr.id; if (repKey() === pr.id) return;
    repSave(); REP = repAll()[pr.id] || repNew(pr.id); repQ = -1; repRp = false; repEd = -1; repMsg = 0; repSave();
  }
  function repSync() {
    repAutoSwitch();
    var el = document.getElementById('reppop');
    if (repWin !== 'pick') { repDraft = null; repSel = -1; }
    if (repWin !== 'open' && repWin !== 'full') { repQ = -1; repRp = false; repEd = -1; }
    var top0 = el ? el.scrollTop : 0;
    if (!repWin || (!REP && repWin !== 'pick')) { if (el) el.remove(); sprWake(false); return; }
    if (!el) { el = document.createElement('div'); el.id = 'reppop'; document.body.appendChild(el); el.addEventListener('click', repClick); el.addEventListener('pointerdown', repDrag); el.addEventListener('input', repInput); el.addEventListener('change', repSwitch); }
    if (REP && !REP.free && Object.keys(REP.steps || {}).concat(Object.keys(REP.sec || {})).length) { REP.free = true; repSave(); }
    el.dataset.mode = repWin; el.dataset.free = REP && REP.free ? '1' : '';
    var a1 = REP && repWin !== 'pick' ? repArr(REP.marks, REP.row) : [];
    el.dataset.mk = a1.length ? a1[0] : (REP && repWin !== 'pick' && REP.notes[REP.row] ? 'n' : '');
    if (repWin === 'pick') {
      var sc = el.scrollTop; el.innerHTML = repPickHtml(); el.scrollTop = sc;
      if (repEdView) { repEdView = false; var ed = el.querySelector('.rep__ed'); if (ed && ed.scrollIntoView) ed.scrollIntoView({ block: 'nearest' }); }
    }
    else if (repWin === 'mini') {
      var nt0 = REP.notes[REP.row] || '', dn = Date.now() < repMsg;
      el.innerHTML = '<div class="rep__mini"><button type="button" class="rep__mmain" data-rp="open" aria-label="Agrandir les répétitions"><span class="rep__mring" style="--p:' + Math.round(REP.row / REP.n * 100) + '"><b>' + (REP.row + 1) + '</b></span><span class="rep__mtxt"><b>' + (dn ? '✨ Terminé !' : 'Rang ' + (REP.row + 1) + '/' + REP.n) + '</b><small>× ' + REP.reps + (REP.goal ? ' / ' + REP.goal : '') + '</small>' +
        (!dn && (a1.length || nt0) ? '<small class="rep__mkm">' + (a1.length ? repIco(a1) : '✎') + (nt0 ? ' ' + esc(nt0) : '') + '</small>' : '') + '</span></button><button type="button" class="rep__mgo" data-rp="tap" aria-label="Rang fait">✓</button><button type="button" class="rep__mdot" data-rp="dot" aria-label="Réduire en bulle">–</button></div>';
    }
    else if (repWin === 'dot') {
      el.innerHTML = '<button type="button" class="rep__dotb" data-rp="undot" aria-label="Rouvrir le compteur"><span class="rep__mring" style="--p:' + Math.round(REP.row / REP.n * 100) + '"><b>' + (REP.row + 1) + '</b></span></button>';
    }
    else {
      var full = repWin === 'full', ok = Date.now() < repMsg, nt1 = REP.notes[REP.row] || '', sp = repSpec(REP.row), nx = repNext(1), goal = REP.goal > 0, tot = REP.reps * REP.n + REP.row;
      el.innerHTML = '<div class="' + (full ? 'sprfull__top' : 'sprpop__head') + '"><button type="button" data-rp="set" class="rep__ttl" aria-label="Nommer cette partie">' + esc(REP.label || 'Rangs') + ' ✎</button>' + (full ? '<button type="button" data-rp="open" aria-label="Quitter le plein écran">✕</button>' : '<button type="button" data-rp="full" aria-label="Plein écran">⛶</button><button type="button" data-rp="mini" aria-label="Réduire">—</button>') + '</div>' +
        repSwitcher() + '<div class="rep__hero"><div class="rep__ring" style="--p:' + Math.round(REP.row / REP.n * 100) + '" role="img" aria-label="Rang ' + (REP.row + 1) + ' sur ' + REP.n + '"><span>rang</span><b>' + repNo(REP.row) + '</b><span>sur ' + REP.n + '</span></div>' +
        '<div class="rep__now"><small class="rep__rep">Répétition ' + (REP.reps + 1) + (goal ? (REP.reps >= REP.goal ? ' · objectif ✔' : ' sur ' + REP.goal) : '') + '</small>' + (repNo(REP.row) !== REP.row + 1 ? '<small class="rep__glob">Total : rang ' + (REP.row + 1) + '</small>' : '') + (repWhere() ? '<b class="rep__where">' + esc(repWhere()) + '</b>' : '') + '<div class="rep__todo' + (sp ? ' is-special' : '') + '">' + repTags(a1, nt1) + '</div>' + (nx ? '<small class="rep__next">' + esc(nx) + '</small>' : '') + '</div></div>' +
        (goal ? '<div class="rep__bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + REP.goal + '" aria-valuenow="' + Math.min(REP.reps, REP.goal) + '"><i style="width:' + Math.min(100, Math.round((REP.reps + REP.row / REP.n) / REP.goal * 100)) + '%"></i></div>' : '') +
        (ok ? '<div class="rep__ok' + (REP.goal > 0 && REP.reps === REP.goal ? ' rep__ok--goal' : '') + '" role="status">' + esc(repMsgTxt) + '</div>' : '') +
        '<div class="rep__cells">' + repCells() + '</div>' + repLegend() + repQuick() +
        '<div class="rep__acts"><button type="button" data-rp="cell" data-i="' + REP.row + '">✏️ Rang ' + repNo(REP.row) + '</button><button type="button" data-rp="rpt">➕ Étape</button><button type="button" data-rp="plus" aria-expanded="' + repPlus + '">⋯ Plus</button></div>' +
        '<div class="rep__btns"><button type="button" class="rep__go" data-rp="tap">✓ Rang fait</button><button type="button" data-rp="undo" aria-label="Annuler le dernier rang">↩</button></div>' + (!repPlus ? '' : repLgBtns() + repHist() + repSize() +
        '<div class="rep__acts"><button type="button" data-rp="free">' + (REP.free ? '🔁 Activer la répétition' : '∞ Sans répétition') + '</button><button type="button" data-rp="set">⚙ Réglages</button></div>' +
        '<small class="rep__lk">' + repLinkTxt() + '</small>' +
        '<small class="rep__tot">' + REP.reps + ' répétition' + (REP.reps > 1 ? 's' : '') + ' faite' + (REP.reps > 1 ? 's' : '') + ' · ' + tot + ' rang' + (tot > 1 ? 's' : '') + ' tricoté' + (tot > 1 ? 's' : '') + '</small>');
      el.scrollTop = top0;
      var cw = el.querySelector('.rep__cells'), cc = cw && cw.querySelector('[data-i="' + REP.row + '"]');
      if (cc) cw.scrollTop += cc.getBoundingClientRect().top - cw.getBoundingClientRect().top - 50;
    }
    sprWake(repWin === 'full' || sprWin === 'full'); repPlace(el);
  }
  function repPlace(el) {
    if (el.dataset.mode === 'full') { el.style.left = el.style.top = el.style.right = el.style.bottom = ''; return; }
    if (!repXY) return;
    el.style.left = Math.max(4, Math.min(repXY[0], innerWidth - el.offsetWidth - 4)) + 'px';
    el.style.top = Math.max(4, Math.min(repXY[1], innerHeight - el.offsetHeight - 4)) + 'px';
    el.style.right = el.style.bottom = 'auto';
  }
  function repDrag(ev) {
    var el = ev.currentTarget; repDragged = false;
    if (repWin !== 'mini' && repWin !== 'dot' && (!ev.target.closest('.sprpop__head, [data-rp="open"]') || ev.target.closest('[data-rp="mini"], [data-rp="full"]'))) return;
    var r = el.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY;
    function move(e) { if (!repDragged && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 8) return; repDragged = true; repXY = [r.left + e.clientX - x0, r.top + e.clientY - y0]; repPlace(el); }
    function up() { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function repClick(ev) {
    ev.stopPropagation();
    var b = ev.target.closest('[data-rp]'); if (!b || repDragged) { repDragged = false; return; }
    var a = b.dataset.rp, el = ev.currentTarget;
    if (repWin === 'pick') repReadDraft(el);
    if (a === 'tap') repTap();
    else if (a === 'lg') { repAddLog(b.dataset.k); return; }
    else if (a === 'clrlog') { if (REP) { REP.log = []; repSave(); toast('Notes de session effacées.'); } }
    else if (a === 'undo') repUndo();
    else if (a === 'cell') repQ = repQ === +b.dataset.i ? -1 : +b.dataset.i;
    else if (a === 'qx') { repQ = -1; repRp = false; repEd = -1; }
    else if (a === 'step') { repEd = +b.dataset.i; repRp = true; repQ = -1; }
    else if (a === 'rpt') { repEd = -1; repRp = true; repQ = -1; }
    else if (a === 'plus') repPlus = !repPlus;
    else if (a === 'free') { REP.free = !REP.free; repSave(); }
    else if (a === 'more' || a === 'less' || a.charAt(0) === 'q') repQuickAct(a, b.dataset.k);
    else if (a === 'chip') { var ci = +b.dataset.i; repSel = repSel === ci ? -1 : ci; repEdView = repSel >= 0; repVib(8); }
    else if (a === 'tg') {
      if (repSel >= 0) {
        var cur = repArr(repDraft.marks, repSel), k = b.dataset.k, p = cur.indexOf(k);
        if (p >= 0) cur.splice(p, 1); else cur.push(k);
        cur.sort(function(x, y) { return REP_ORD.indexOf(x) - REP_ORD.indexOf(y); });
        if (cur.length) repDraft.marks[repSel] = cur; else delete repDraft.marks[repSel];
        repVib(8);
      }
    }
    else if (a === 'clr') { if (repSel >= 0) { delete repDraft.marks[repSel]; delete repDraft.notes[repSel]; } }
    else if (a === 'open' || a === 'mini' || a === 'full' || a === 'dot') repWin = a;
    else if (a === 'undot') repWin = 'mini';
    else if (a === 'set') repWin = 'pick';
    else if (a === 'x') repWin = '';
    else if (a === 'zero') { REP.row = 0; REP.reps = 0; repMsg = 0; repSave(); repWin = 'open'; }
    else if (a === 'del') {
      var rest = repAll(); delete rest[repKey()]; try { localStorage.setItem('knitos.reps', JSON.stringify(rest)); } catch (e) {}
      var nx0 = Object.keys(rest)[0]; REP = nx0 === undefined ? null : rest[nx0]; repSave(); repWin = REP ? 'open' : '';
    }
    else if (a === 'ok') {
      var nb = parseInt(el.querySelector('[data-f="n"]').value, 10);
      if (!(nb >= 1 && nb <= 999)) { toast('Entre un nombre de rangs entre 1 et 999.'); return; }
      var dr = repDraft, nts = {};
      Object.keys(dr.notes).forEach(function(k) { var t = (dr.notes[k] || '').trim(); if (t && +k < dr.n) nts[k] = t; });
      if (REP) { if (REP.n !== dr.n) REP.row = 0; REP.n = dr.n; REP.marks = dr.marks; REP.notes = nts; REP.label = dr.label.trim(); REP.goal = dr.goal; delete REP.cable; if (dr.jr === 'off') REP.jr = 'off'; else delete REP.jr; var nk = dr.pj || '', ok0 = repKey(), all = repAll();
        if (nk !== ok0 && all[nk]) toast('Ce projet a déjà son compteur : choisis-le dans la liste.');
        else { if (nk !== ok0) { delete all[ok0]; try { localStorage.setItem('knitos.reps', JSON.stringify(all)); } catch (e) {} } REP.pj = REP.key = nk; } }
      else REP = { n: dr.n, marks: dr.marks, notes: nts, label: dr.label.trim(), goal: dr.goal, pj: dr.pj, row: 0, reps: 0 };
      repSave(); repWin = 'open';
    }
    repSync();
  }
  setTimeout(repSync, 1500);
  /* Appui long (iPhone) ou survol : bulle d'aide des boutons [data-tip] */
  (function() {
    var t = 0, on = null, swallow = 0;
    function hide() { clearTimeout(t); if (on) { on.classList.remove('tip-on'); on = null; } }
    document.addEventListener('pointerdown', function(e) {
      var b = e.target.closest && e.target.closest('[data-tip]'); if (!b || e.pointerType === 'mouse') return;
      hide(); t = setTimeout(function() { on = b; b.classList.add('tip-on'); swallow = Date.now() + 1500; try { navigator.vibrate && navigator.vibrate(10); } catch (x) {} setTimeout(hide, 2600); }, 450);
    }, true);
    ['pointerup', 'pointercancel', 'pointermove'].forEach(function(n) { document.addEventListener(n, function() { clearTimeout(t); }, true); });
    document.addEventListener('click', function(e) { if (Date.now() < swallow && e.target.closest && e.target.closest('[data-tip]')) { e.stopPropagation(); e.preventDefault(); swallow = 0; } }, true);
    document.addEventListener('contextmenu', function(e) { if (e.target.closest && e.target.closest('[data-tip]')) e.preventDefault(); });
  })();

  setInterval(function() {
    sprPopSync();
    if (!SPR) return;
    var left = sprLeft();
    if (left <= 0 && !SPR.pauseAt) { sprEnd(false); return; }
    var a = document.querySelector('[data-sprleft]'); if (a) a.textContent = sprFmt(left);
    var pr = S.projects.find(function(x) { return x.id === SPR.id; }), b = document.querySelector('[data-sprrows]');
    if (pr && b) b.textContent = Math.max(0, (pr.rows || 0) - SPR.rows0) + ' rang(s) comptés';
    var bar = document.querySelector('[data-sprbar]'); if (bar) bar.value = Math.min(SPR.dur, sprEl());
    if (pr) { var cr = pr.rows || 0; if (sprSeenRows !== null && cr > sprSeenRows) sprHappyUntil = Date.now() + 2000; sprSeenRows = cr; }
    var im = document.querySelector('[data-hmspr]');
    if (im) { var want = sprFrameSrc(hmPal(), Date.now() < sprHappyUntil ? 'happy' : 'action'); if (im.getAttribute('src') !== want) im.setAttribute('src', want); }
  }, 1000);

  /* Patch 114 : fenêtre « Classer l'épingle » (choisir directement le ou les tableaux) */
  function pinPopSync() {
    var el = $('#dlg'); if (!el) return;
    var it = S.pinPop && S.tab === 'idea' ? S.ideas.find(function(x) { return x.id === S.pinPop; }) : null;
    if (!it) { S.pinPop = ''; if (el.dataset.pin) { delete el.dataset.pin; el.hidden = true; el.innerHTML = ''; } return; }
    if (DLG) return;
    var ids = pinBoardIds(it);
    el.dataset.pin = '1';
    el.innerHTML = dz('<div class="box dos-pinpop" role="dialog" aria-modal="true" aria-label="Classer l\'épingle"><h2>Classer dans…</h2>' + (it.title ? '<p class="sub">' + esc(it.title) + '</p>' : '') +
      '<div class="dos-pinpop__list">' + S.boards.map(function(b) { var on = ids.indexOf(b.id) >= 0; return '<button type="button" class="dos-btn dos-pinpop__b" data-act="kxPinBoard" data-id="' + esc(it.id) + '" data-b="' + esc(b.id) + '" aria-pressed="' + on + '">' + (on ? '✓ ' : '') + esc(b.name) + '</button>'; }).join('') +
      '<button type="button" class="dos-btn dos-pinpop__b" data-act="kxPinBoard" data-id="' + esc(it.id) + '" data-b="none" aria-pressed="' + !ids.length + '">' + (!ids.length ? '✓ ' : '') + 'Sans tableau</button>' +
      '<button type="button" class="dos-btn dos-pinpop__b" data-act="kxPinBoard" data-id="' + esc(it.id) + '" data-b="__new__">+ Nouveau tableau…</button></div>' +
      '<button type="button" class="btn primary" data-act="kxPinPopClose">Terminé</button></div>');
    el.hidden = false;
  }
  async function pinBoardTog(id, bv) {
    var it = S.ideas.find(function(x) { return x.id === id; }); if (!it) return;
    var l = pinBoardIds(it).slice();
    if (bv === 'none') l = [];
    else if (bv === '__new__') {
      var nm = await askName('Nouveau tableau', '', 'Créer', boardNameCheck());
      if (!nm) { render(); return; }
      var nb = { id: uid(), name: nm }; boardsAppend(nb); l.push(nb.id);
    } else { var i = l.indexOf(bv); if (i < 0) l.push(bv); else l.splice(i, 1); }
    ideasPatch([it], { boards: l }); render();
  }


  document.addEventListener('click', function(e) {
    var root = document.getElementById('patPick');
    if (root && !root.contains(e.target)) patPickClose();
  });
  document.addEventListener('input', function(e) {
    var t = e.target, p = cur();
    if (t.dataset.cc !== undefined) return;
    if (t.id === 'pjSearch') { S.pjQ = t.value; pjFilter(); return; }
    if (t.id === 'gq') { S.fq = t.value; patchFrom(viewFind(), 'gRes'); return; }
    if (t.id === 'gridName') { S.gridName = t.value; return; }
    if (t.id === 'pjDraft') { S.pjDraft = t.value; return; }
    if (t.dataset.gg) { var pg0 = curPj(); if (pg0) { var kk = t.dataset.gg.split('.'); pg0.gauge = pg0.gauge || {}; pg0.gauge[kk[0]] = pg0.gauge[kk[0]] || {}; pg0.gauge[kk[0]][kk[1]] = t.value; saveSoonPj(); var gs = $('#ggsum'); if (gs) gs.textContent = pjGaugeSum(pg0, patternOf(pg0)); } return; }
    if (t.id === 'pdfNoteText') { S.pdfNote = t.value; return; }
    if (t.id === 'toolJournalDescription') { S.toolJournalDescription = t.value; return; }
    if (t.id === 'patPickQ') { patPickFilter(t.value); return; }
    if (t.id === 'xpatQ') { xpatFilter(t.value); return; }
    if (t.dataset.pcplan) {
      var pq = curPj(), pc1 = pq && (pq.plannedColors || []).find(function(x) { return x.id === t.dataset.pcplan; });
      if (pc1) { pjSetPlannedCount(pc1, t.value); var ptt = document.querySelector('[data-pjplantotal]'); if (ptt) ptt.textContent = pjPlannedTotal(pq); saveSoonPj(); }
      return;
    }
    if (t.dataset.pjplan) { var pq2 = curPj(); if (pq2) { pjSetPlannedSkeins(pq2, t.value); saveSoonPj(); } return; }
    if (t.dataset.yf) {
      var yq = curPj(), yy1 = yq && pjYarns(yq).find(function(x) { return x.id === t.dataset.id; });
      if (yy1) {
        pjSetYarnField(yy1, t.dataset.yf, t.value);
        if (t.dataset.yf === 'planned') {
          document.querySelectorAll('[data-yused="' + yy1.id + '"]').forEach(function(el) { el.textContent = yarnCountTxt(yy1); });
          var sk1 = document.querySelector('[data-skeins]'); if (sk1) sk1.textContent = pjSkeinsTxt(yq);
          var ysk2 = t.closest('.yrow') && t.closest('.yrow').querySelector('.yskein'); if (ysk2) ysk2.hidden = !((yy1.name || '').trim() || yy1.planned > 0);
        }
        saveSoonPj();
      }
      return;
    }
    if (t.dataset.yn) {
      var ypr = curPj(), yy0 = ypr && pjYarns(ypr).find(function(x) { return x.id === t.dataset.yn; });
      if (yy0) {
        pjSetYarnName(yy0, t.value); saveSoonPj();
        var ysk = t.closest('.yrow') && t.closest('.yrow').querySelector('.yskein');
        if (ysk) ysk.hidden = !t.value.trim() && !(yy0.planned > 0);
      }
      return;
    }
    if (t.dataset.island) {
      stIsland(t.dataset.island, t.value, t.checked); setKeep('carnet.ui', S.ui); if (t.dataset.island === 'animal') render();
      return;
    }
    if (t.dataset.again) { var agp = curPj(); if (agp) { pjSetAgain(agp, t.checked); saveSoonPj(); } return; }
    if (t.dataset.colorpick) { colorSet(t.dataset.colorpick, t.value, colorNameFromHex(t.value)); return; }
    if (t.dataset.islandReason) {
      var irp = curPj();
      if (irp) {
        pjToggleIslandReason(irp, t.dataset.islandReason, t.checked);
        saveProjectsQuiet();
        var itg = t.closest('.itag'); if (itg) itg.classList.toggle('on', t.checked);
        var ich = document.getElementById('islandChosen'); if (ich) ich.innerHTML = islandChosenHtml(irp);
      }
      return;
    }
    if (t.dataset.stat) {
      stStat(t.dataset.stat, t.checked);
      setKeep('carnet.ui', S.ui);
      return;
    }
    if (t.dataset.pj && t.tagName !== 'SELECT') { var pj0 = curPj(); if (pj0) { pjSetField(pj0, t.dataset.pj, t.value); saveSoonPj(); } return; }
    if (t.id === 'dupOld') { if (D) D.oldName = t.value; return; }
    if (t.id === 'dupNew') { if (D) D.newName = t.value; return; }
    if (t.id === 'q') { var wasHub = hubActive(); S.q = t.value; if (wasHub !== hubActive()) { render(); var qi = $('#q'); if (qi) { qi.focus(); try { qi.setSelectionRange(qi.value.length, qi.value.length); } catch (er) {} } return; } $('#list').innerHTML = listHtml(); libCountUpd(); resolveLazyMedia(); return; }
    if (t.id === 'scratchpad') { S.scratchpad = t.value; toolsSave('carnet.scratchpad', S.scratchpad); return; }
    if (t.id === 'igUrl') { S.ig.url = t.value; return; }
    if (t.id === 'igTitle') { S.ig.title = t.value; return; }
    if (t.dataset.ig) { igCfgSet(t.dataset.ig, t.value); return; }
    if (t.id === 'docQ') {
      S.docQ = t.value; patchFrom(viewDocs(), 'docList');
      var dcn = $('#docCount'), dqk = gkey(S.docQ);
      if (dcn) dcn.textContent = dqk ? S.docs.filter(function(x) { return gkey([x.title, x.content, x.category].join(' ')).indexOf(dqk) >= 0; }).length + ' / ' + S.docs.length : '';
      resolveLazyMedia(); return;
    }
    if (t.id === 'docTitle') { S.docDraft.title = t.value; return; }
    if (t.id === 'toolQ') { S.toolQ = t.value; patchFrom(viewTools(), 'toolHub'); return; }
    if (t.id === 'docCat') { S.docDraft.category = t.value; return; }
    if (t.id === 'docBody') { S.docDraft.content = t.value; return; }
    if (t.id === 'ideaTitle') { S.ideaDraft.title = t.value; return; }
    if (t.id === 'ideaTag') { S.ideaDraft.tag = t.value; return; }
    if (t.id === 'ideaNote') { S.ideaDraft.note = t.value; return; }

    if (t.dataset.rg) { S.rg[t.dataset.rg] = t.value; return; }
    if (t.dataset.chartcfg && (t.dataset.chartcfg === 'w' || t.dataset.chartcfg === 'h')) { S.chart[t.dataset.chartcfg] = t.value; return; }

    /* Calculateur rangs raccourcis */
    if (t.dataset.sr) {
      S.sr[t.dataset.sr] = t.value;
      if (t.dataset.sr === 'turns') S.srAdvNote = '';
      if (t.tagName === 'SELECT') render(); else patchFrom(viewToolShortRows(), 'srRes');
      return;
    }

    if (t.dataset.tn !== undefined) { S.tnPj = t.value; return; }

    /* Échantillon & règle de 3 */
    if (t.dataset.r3 !== undefined) {
      S.r3[t.dataset.r3] = t.value; toolsSave('carnet.r3', S.r3);
      var gv = viewToolGauge(); patchFrom(gv, 'gaRes'); patchFrom(gv, 'gaUnit');
      return;
    }

    /* Apparence & Personnalisation */
    if (t.dataset.ui) {
      var uk = t.dataset.ui;
      stUiField(uk, t.value);
      if (uk === 'theme' || uk === 'font') { saveUiCfg(); render(); } else saveUiSoon();
      return;
    }
    if (t.dataset.dream) {
      stDreamColor(t.dataset.dream, t.value);
      saveUiSoon();
      return;
    }

    if (t.dataset.dbx) { DBXF[t.dataset.dbx] = t.value.trim(); return; }
    /* Réglages Multi-IA */
    if (t.dataset.aikey || t.dataset.aiurl) {
      var pid = t.dataset.aikey || t.dataset.aiurl;
      if (t.dataset.aiurl) stAiUrl(pid, t.value);
      else stAiKey(pid, t.value);
      delete S.aiTestStatus[pid];
      if (provReady(pid)) {
        stAiDefaults(pid, provVision(pid));
      }
      saveAiCfg();
      return;
    }
    if (t.dataset.aiomnivision) { stAiOmni(t.checked); saveAiCfg(); render(); return; }
    if (t.dataset.aimodel) { stAiModel(t.dataset.aimodel, t.value); saveAiCfg(); return; }
    if (t.dataset.aipref) { stAiPref(t.dataset.aipref, t.value); saveAiCfg(); return; }
    if (t.dataset.aifailover) { stAiFailover(t.checked); saveAiCfg(); return; }

    if (t.dataset.opt) {
      var k = t.dataset.opt;
      stOpt(k, t.type === 'checkbox', t.checked, t.value);
      setKeep('carnet.opts', S.opts);
      if (t.type === 'checkbox') render();
      return;
    }
    if (t.dataset.exp) { S.exp[t.dataset.exp] = t.checked; render(); return; }
    if (!p) return;

    if (t.id === 'title') { patSetField(p, 'title', t.value); saveSoon(p); return; }
    if (t.id === 'rawText') { patSetRaw(p, t.value); saveSoon(p); return; }
    if (t.dataset.status) { patSetField(p, 'status', t.value); persist(); render(); return; }
    if (t.dataset.folder) { patSetFolderField(p, t.value); persist(); return; }
    if (t.dataset.pk !== undefined) { patSetPhotoKind(p, t.dataset.pk, t.value); persist(); return; }

    if (t.dataset.oi !== undefined) {
      var o = (p.opts || [])[+t.dataset.oi];
      if (!o) return;
      if (t.dataset.og) {
        patSetOptionGrid(o, t.dataset.og, t.dataset.r, t.dataset.s, t.value);
      } else {
        var key = t.dataset.of;
        if (key.indexOf('f:') === 0) {
          var fk = key.slice(2), ff = fieldDef(fk), vv = t.value;
          if (ff && ff.t === 'number') vv = vv === '' ? '' : parseFloat(vv);
          patSetOptionFact(o, fk, vv);
        } else patSetOptionProp(o, key, t.value);
        if (key === 'group') { persist(); render(); return; }
      }
      saveSoon(p);
      return;
    }

    if (t.dataset.k) {
      var f = ALLF.find(function(x) { return x.k === t.dataset.k; });
      var v = t.value;
      if (f && f.t === 'number') v = v === '' ? '' : parseFloat(v);
      patSetFact(p, t.dataset.k, v);
      saveSoon(p);
      refreshMeta(p);
      return;
    }

    if (t.dataset.g) {
      var g = p.g[t.dataset.g], r = t.dataset.r, s = t.dataset.s;
      g[r] = g[r] || {};
      if (t.value === '') delete g[r][s];
      else g[r][s] = parseFloat(t.value);
      saveSoon(p);
      refreshMeta(p);
    }
  });

  document.addEventListener('change', async function(e) {
    var t = e.target;
    if (t.dataset.cc !== undefined) {
      var ci = +t.dataset.cc, pl = S.chart.palette, oldC = String(pl[ci]).toLowerCase(), newC = t.value;
      if (oldC !== newC) {
        (S.chart.cells.color || []).forEach(function(r) { r.forEach(function(v, x) { if (v && String(v).toLowerCase() === oldC) r[x] = newC; }); });
        pl[ci] = newC; toolsSave('carnet.chart', S.chart);
      }
      render(); return;
    }
    if (t.dataset.pintag !== undefined) { var it = S.ideas[+t.dataset.pintag]; if (it) { ideasPatch([it], { tag: t.value }); render(); } return; }
    if (t.dataset.pinboard !== undefined) {
      var ib = S.ideas[+t.dataset.pinboard];
      if (ib) { var bl = (ib.boards || []).filter(function(x) { return x !== t.dataset.bid; }); if (t.checked) bl.push(t.dataset.bid); ideasPatch([ib], { boards: bl }); render(); }
      return;
    }
    if (t.id === 'bulkBoard') { S.bulkBoard = t.value; return; }
    if (t.dataset.aigemextra) { S.ai.geminiExtra = t.value; GEM_DEAD = {}; delete S.aiTestStatus.gemini; saveAiCfg(); return; }
    if (t.id === 'bulkTag') { S.bulkTag = t.value; return; }
    if (t.dataset.ideafilter) { S.ideaTag = t.value; render(); return; }
    if (t.dataset.dbx === 'app') { dbxPrepare(t.value).then(function() { render(); }); return; }
    if (t.dataset.dbxscope) { var ds = dbxGet(); ds.scope = t.value; ds.err = ''; dbxPut(ds); dbxSoon(2000); render(); return; }
    if (t.dataset.dbxauto) { var dd = dbxGet(); dd.auto = !!t.checked; dbxPut(dd); if (t.checked) dbxSoon(3000); return; }
    if (t.dataset.aikey || t.dataset.aiurl || t.dataset.aigemextra) { render(); return; }
    if (t.id === 'pdfIn' && t.files && t.files.length) {
      var fs = Array.from(t.files); t.value = ''; handleFiles(fs); return;
    }
    if (t.id === 'docIn' && t.files && t.files.length) {
      var df = t.files[0], dp0 = cur(); t.value = ''; if (dp0) addExtraDoc(dp0, df); return;
    }
    if (t.id === 'attachIn' && t.files && t.files.length) {
      var af = t.files[0], ap = cur(); t.value = ''; if (ap) attachPdf(ap, af); return;
    }
    if (t.dataset.needle) { var nq = curPj(), ns = t.dataset.needle.split(':'); if (nq) { var nl = needleListOf(nq).map(function(e) { return { size: e.size, type: e.type }; }); if (nl[+ns[0]]) { nl[+ns[0]][ns[1]] = t.value; needleSet(nq, nl); render(); } } return; }
    if (t.dataset.pj && t.tagName === 'SELECT') {
      var pj1 = curPj();
      if (pj1) { pjSetField(pj1, t.dataset.pj, t.value); if (t.dataset.pj === 'patternId' && t.value && isAutoPjName(pj1.name)) { var lp = S.patterns.find(function(x) { return x.id === t.value; }); if (lp) pjSetField(pj1, 'name', lp.title); } saveProjects(); render(); }
      return;
    }
    if (t.id === 'pjCover' && t.files && t.files[0]) {
      var pj2 = curPj(), cf = t.files[0]; t.value = '';
      if (pj2) {
        S.busy = 'Enregistrement de la photo…'; render();
        try {
          var cb = await shrink(cf, 1200), cid2 = pjmNewId('pjc_');
          await pjmSave(cid2, cb);
          pjAddCoverPhoto(pj2, cid2); saveProjects();
        } catch (er) { toast('Photo impossible à enregistrer.'); }
        S.busy = ''; render();
      }
      return;
    }
    if (t.id === 'inspoAddPh' && t.files && t.files.length) {
      var inspoP = curPj(), inspoF = Array.from(t.files); t.value = '';
      if (inspoP) {
        S.busy = 'Enregistrement des photos…'; render();
        pjEnsureInspo(inspoP);
        var inspoN = 0;
        for (var inspoK = 0; inspoK < inspoF.length; inspoK++) {
          try { var inspoB = await shrink(inspoF[inspoK], 1400), inspoI = pjmNewId('pji_'); await pjmSave(inspoI, inspoB); pjAddInspoPhoto(inspoP, inspoI); inspoN++; } catch (eI) {}
        }
        if (inspoN) { saveProjects(); toast(inspoN + ' photo(s) ajoutée(s) à l’inspiration.'); } else toast('Photo impossible à enregistrer.');
        S.busy = ''; render();
      }
      return;
    }
    if (t.id === 'pjAddPh' && t.files && t.files.length) {
      var pj4 = curPj(), pf4 = Array.from(t.files); t.value = '';
      if (pj4) {
        S.busy = 'Enregistrement des photos…'; render();
        var nid = 0;
        pjEnsurePhotos(pj4);
        for (var q4 = 0; q4 < pf4.length; q4++) {
          try { var b4 = await shrink(pf4[q4], 1400), i4 = pjmNewId('pjc_'); await pjmSave(i4, b4); pjAddPhoto(pj4, i4); nid++; } catch (e4) {}
        }
        if (nid) { saveProjects(); toast(nid + ' photo(s) ajoutée(s).'); } else toast('Photo impossible à enregistrer.');
        S.busy = ''; render();
      }
      return;
    }
    if (t.id === 'pjEditPhotos' && t.files && t.files.length) {
      var efs = Array.from(t.files), eTx = $('#pjEditText') && $('#pjEditText').value, eTs = $('#pjEditTs') && $('#pjEditTs').value, eBad = 0; t.value = '';
      S.pjEditAdd = S.pjEditAdd || [];
      for (var ei = 0; ei < efs.length; ei++) { try { var eb = await shrink(efs[ei], 1600), eid = pjmNewId('pjp_'); await pjmSave(eid, eb); S.pjEditAdd.push(eid); } catch (ee) { eBad++; } }
      render();
      if ($('#pjEditText') && eTx !== null) { $('#pjEditText').value = eTx; if ($('#pjEditTs') && eTs) $('#pjEditTs').value = eTs; }
      if (eBad) toast(eBad + ' photo(s) impossible(s) à enregistrer.');
      return;
    }
    if (t.id === 'pjPhotos' && t.files && t.files.length) {
      var pj3 = curPj(), pfs = Array.from(t.files); t.value = '';
      if (pj3) {
        S.busy = 'Enregistrement des photos…'; render();
        var ids = [];
        for (var pi = 0; pi < pfs.length; pi++) {
          try { var pb = await shrink(pfs[pi], 1600), pid = pjmNewId('pjp_'); await pjmSave(pid, pb); ids.push(pid); } catch (er2) {}
        }
        if (ids.length) {
          var hadAud = !!(pjAud && pjAud.st === 'ready' && !pjAud.forEdit), audOk = await pjAudAttach(pjAddEntry(pj3, S.pjDraft.trim(), ids));
          S.pjDraft = ''; saveProjects();
          var lost = pfs.length - ids.length;
          toast(!audOk ? ids.length + ' photo(s) ajoutée(s), mais la note vocale n’a PAS été enregistrée (elle reste prête : réessayez ou réenregistrez).' : ids.length + ' photo(s) ajoutée(s)' + (hadAud ? ' avec la note vocale' : '') + (lost > 0 ? ' — ' + lost + ' photo(s) non enregistrée(s)' : '') + '.');
        } else toast('Photos impossibles à enregistrer.');
        S.busy = ''; render();
      }
      return;
    }
    if (t.id === 'rgPhoto' && t.files && t.files[0]) {
      if (S.rg.photoUrl) URL.revokeObjectURL(S.rg.photoUrl);
      S.rg.photoUrl = URL.createObjectURL(t.files[0]); t.value = ''; render(); return;
    }
    if (t.dataset.chartcfg) {
      var cc = t.dataset.chartcfg;
      if (cc === 'mode') { S.chart.mode = t.value; S.chart.tool = 0; }
      else S.chart[cc] = Math.max(5, Math.min(40, parseInt(t.value, 10) || 15));
      toolsSave('carnet.chart', S.chart); render(); return;
    }
    if (t.dataset.authsel) {
      var ap2 = cur();
      if (ap2) {
        if (t.value === '__new__') { S.newAuth = ap2.id; render(); var ni = $('#f_designer'); if (ni) ni.focus(); }
        else { S.newAuth = null; if (t.value) ap2.f.designer = t.value; else delete ap2.f.designer; delete ap2.ai.designer; persist(); render(); }
      }
      return;
    }
    if (t.dataset.k === 'designer') {
      var dp = cur();
      if (dp) {
        var cv = t.value.trim();
        if (cv) { dp.f.designer = canonAuthor(cv); delete dp.ai.designer; }
        else delete dp.f.designer;
        S.newAuth = null; persist(); render();
      }
      return;
    }
    if ((t.id === 'restoreIn' || t.id === 'restoreIn2') && t.files && t.files.length) {
      var rfs = Array.from(t.files); t.value = ''; restoreBackup(rfs.length > 1 ? rfs : rfs[0]); return;
    }
    if (t.dataset.kind && t.files && t.files.length) {
      var p = cur(), fs2 = Array.from(t.files), k = t.dataset.kind; t.value = ''; if (p) addPhotos(p, fs2, k); return;
    }

    /* Fond d'écran personnalisé */
    if (t.id === 'wallpaperIn' && t.files && t.files[0]) {
      var wf = t.files[0]; t.value = '';
      S.busy = 'Chargement du fond d\'écran…'; render();
      var wb = await shrink(wf, 1920);
      var wid = setWpNewId();
      if (S.ui.wallpaperId) setWpDiscard(S.ui.wallpaperId);
      await setWpPut(wid, wb);
      stUiValue('wallpaperId', wid);
      saveUiCfg();
      S.busy = ''; render();
      toast('Fond d\'écran appliqué !');
      return;
    }

    /* Médias Documentation (Blog) */
    if (t.id === 'docMediaIn' && t.files && t.files.length) {
      var mfiles = Array.from(t.files); t.value = '';
      S.busy = 'Ajout des médias…'; render();
      for (var i = 0; i < mfiles.length; i++) {
        var mf = mfiles[i];
        var dcx = docHost();
        var isVid = dcx ? dcx.engine.isVideoFile(mf) : mf.type.indexOf('video/') === 0;
        var mid = docmNewId();
        var blobToStore = isVid ? mf : await shrink(mf, 1600);
        await docmSave(mid, blobToStore);
        S.docDraft.media.push(dcx ? dcx.engine.mediaEntry(mid, isVid) : { id: mid, type: isVid ? 'video' : 'image' });
      }
      S.busy = ''; render();
      return;
    }

    /* Plusieurs photos d'un coup */
    if (t.id === 'ideaMultiIn' && t.files && t.files.length) {
      var mfs = Array.from(t.files); t.value = '';
      var started = false, made = [], tagM = (S.ideaTag !== 'all' ? S.ideaTag : (S.ideaDraft.tag || 'Inspiration')), brd = (S.ideaBoard !== 'all' && S.ideaBoard !== 'none') ? [S.ideaBoard] : [];
      try {
        for (var mi = 0; mi < mfs.length; mi++) {
          var mf = mfs[mi];
          if (!/^(image|video)\//.test(mf.type)) continue;
          if (started && !S.busy) break;
          started = true;
          S.busy = 'Import ' + (mi + 1) + ' / ' + mfs.length + '…'; render();
          var mVid = mf.type.indexOf('video/') === 0, mid2 = ideamNewId();
          await ideamSave(mid2, mVid ? mf : await shrink(mf, 1400));
          made.push({ id: uid(), title: '', tag: tagM, note: '', mediaId: mid2, mediaType: mVid ? 'video' : 'image', boards: brd.slice(), created: Date.now() });
        }
      } catch (e2) { toast('Import interrompu après ' + made.length + ' fichier(s).'); }
      if (made.length) {
        ideasAddMany(made);
        S.pinSel = {}; made.forEach(function(x) { S.pinSel[x.id] = 1; });
      }
      S.busy = ''; render();
      if (made.length) toast(made.length + ' épingle' + (made.length > 1 ? 's ajoutées' : ' ajoutée') + '. Choisissez un tableau en bas pour les ranger.');
      return;
    }

    /* Média Idée (Pinterest) */
    if (t.id === 'ideaMediaIn' && t.files && t.files[0]) {
      var imf = t.files[0]; t.value = '';
      S.busy = 'Préparation du média…'; render();
      var isVid2 = imf.type.indexOf('video/') === 0;
      var imid = ideamNewId();
      var b2 = isVid2 ? imf : await shrink(imf, 1400);
      await ideamSave(imid, b2);
      if (S.ideaDraft.mediaId) ideamDiscard(S.ideaDraft.mediaId);
      S.ideaDraft.mediaId = imid;
      S.ideaDraft.mediaType = isVid2 ? 'video' : 'image';
      S.busy = ''; render();
      toast('Média prêt à être épinglé.');
      return;
    }
  });

  document.addEventListener('toggle', function(e) {
    var d = e.target;
    if (d.classList && (d.classList.contains('sec') || d.classList.contains('dos-disclosure')) && d.dataset.sec) S.open[d.dataset.sec] = d.open ? 1 : 0;
  }, true);

  document.addEventListener('click', async function(e) {
    if (e.target.closest('[data-stop]')) return;
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var a = b.dataset.act, v = b.dataset.v, p = cur();

    if(a==='backupDownload'){backupDownload();return;}
    if(a==='backupShare'){backupShare();return;}
    if(a==='backupNext'){backupNext();return;}
    if(a==='backupClose'){if(!backupRunning){var bp=document.getElementById('backupPanel');if(bp)bp.remove();backupArtifact=null;}return;}
    if(a==='pdfToolsOpen'){openPdfTools();return;}
    if(a==='pdfToolsReturn'){returnToPdf();return;}
    if(a==='stitchAdd'){
      var sp=S.projects.find(function(x){return x.id===b.dataset.id;});
      var srEl=document.getElementById('stitchRow'), slEl=document.getElementById('stitchLabel');
      var sr=srEl?parseInt(srEl.value,10):0, sl=slEl?(slEl.value||'').trim():'';
      if(!sp||!Number.isFinite(sr)||sr<1){toast('Indique un numéro de rang valide.');return;}
      sp.stitchMarkers=sp.stitchMarkers||[];
      sp.stitchMarkers.push({id:'sm'+uid(),row:sr,label:sl,created:Date.now()});
      saveProjectsQuiet();render();toast('Stitch marker ajouté au rang '+sr+' ✓');return;
    }
    if(a==='stitchDel'){
      var dp=S.projects.find(function(x){return x.id===b.dataset.id;});
      if(dp){dp.stitchMarkers=(dp.stitchMarkers||[]).filter(function(m){return m.id!==b.dataset.mid;});saveProjectsQuiet();render();}
      return;
    }
    if(a==='recoverLocal'){recoverLocalPatterns();return;}
    if(a==='importStop'){S.importStop=true;toast('Arrêt demandé après le fichier actuel.');return;}
    if(a==='sendIsland'){var ip=S.projects.find(function(p){return p.id===b.dataset.id;});if(ip){stEnableIsland();saveUiCfg();pjPinToIsland(ip);saveProjectsQuiet();render();}return;}
    if (a === 'dlgYes') { dlgSubmit(); return; }
    if (a === 'dlgNo') { dlgClose(null); return; }
    if (a.indexOf('kx') === 0) { kxAct(a, b, v, e); return; }
    if (a === 'tab') {
      if (b.tagName === 'A') e.preventDefault();
      if (v !== 'idea' && S.inspoTarget) { S.inspoTarget = null; S.pinSel = null; }
      if (S.toolSheet) { S.toolSub = S.toolSheet.prevSub || ''; S.toolSheet = null; toolSheetSync(); }
      var fromDet = S.tab === 'det'; S.tab = v; if (v === 'lib' && !fromDet) { S.libHub = true; S.libColl = false; S.collOpen = ''; S.collPick = ''; S.q = ''; S.fFav = S.fNoFolder = S.fProj = false; S.fGar = ''; S.fOpen = ''; } S.delAsk = false; KX.historyView = ''; if (v === 'calc') S.toolSub = ''; KX.arOn = false; if (v === 'lib') { KX.matchOn = !!load('carnet.patronMatch.active', false); KX.sortOn = !KX.matchOn && !!load('carnet.archiveBureau.patterns.active', false); } if (v === 'idea') KX.pinSortOn = !!load('carnet.archiveBureau.pins.active', false); render(); window.scrollTo(0, 0);
    }
    else if (a === 'stepNum') {
      var sw = b.closest('.dos-stepper'), si = sw && sw.querySelector('input');
      if (si) {
        var sd = parseFloat(b.dataset.d) || 0, sc = parseFloat(String(si.value).replace(',', '.')); if (!isFinite(sc)) sc = 0;
        var ss = parseFloat(si.getAttribute('step')); if (!isFinite(ss) || ss <= 0) ss = 1;
        var smin = parseFloat(si.getAttribute('min')), smax = parseFloat(si.getAttribute('max'));
        var sn = Math.round((sc + sd * ss) * 1000) / 1000; sn = Math.max(isFinite(smin) ? smin : 0, sn); if (isFinite(smax)) sn = Math.min(smax, sn);
        si.value = si.type === 'number' ? String(sn) : String(sn).replace('.', ',');
        si.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    else if (a === 'gaTab') { S.r3.tab = v; toolsSave('carnet.r3', S.r3); render(); }
    else if (a === 'gaSet' || a === 'gaAdd') {
      var gk = b.dataset.k; S.r3[gk] = a === 'gaSet' ? v : String(Math.max(0, Math.round((r3Num(S.r3[gk]) + (parseFloat(b.dataset.d) || 0)) * 100) / 100)).replace('.', ','); toolsSave('carnet.r3', S.r3);
      var gin = document.querySelector('[data-r3="' + gk + '"]'); if (gin) gin.value = S.r3[gk]; var gvv = viewToolGauge(); patchFrom(gvv, 'gaRes'); patchFrom(gvv, 'gaUnit');
    }
    else if (a === 'gaSwap') { var tmp = S.r3.ra; S.r3.ra = S.r3.rb; S.r3.rb = tmp; toolsSave('carnet.r3', S.r3); render(); }
    else if (a === 'gaEven') { S.r3.even = b.dataset.v !== undefined ? b.dataset.v === '1' : !S.r3.even; toolsSave('carnet.r3', S.r3); render(); }
    else if (a === 'gaClear') { ['cm', 'nSts', 'nRows', 'aSts', 'aRows', 'ra', 'rb', 'rc'].forEach(function(k) { S.r3[k] = ''; }); toolsSave('carnet.r3', S.r3); render(); }
    else if (a === 'gaCopy') { var gr = document.getElementById('gaRes'), gt = gr ? gr.innerText.replace(/\s*\n\s*/g, ' ').trim() : ''; if (gt && navigator.clipboard) navigator.clipboard.writeText(gt).then(function() { toast('Résultat copié !'); }); }
    else if (a === 'toolOpen') { if (TOOL_PAGE.indexOf(v) >= 0 && !S.toolSheet && S.tab === 'calc') { S.toolSub = v; toolRecentPush(v); render(); window.scrollTo(0, 0); } else toolSheetOpen(v === 'r3' ? 'gauge' : v); }
    else if (a === 'toolClose') { toolSheetClose(); }
    else if (a === 'toolSnap') { if (S.toolSheet) { S.toolSheet.snap = S.toolSheet.snap === 'full' ? 'half' : 'full'; toolSheetSync(); } }
    else if (a === 'toolFav') { toolFavToggle(v); render(); }
    else if (a === 'pjDrawEdit' || a === 'ideaDrawEdit') {
      var isIdea = a === 'ideaDrawEdit', ePr = isIdea ? null : curPj();
      var eEn = isIdea ? S.ideas.find(function(x) { return x.id === b.dataset.id; }) : ePr && (ePr.log || []).find(function(x) { return x.id === b.dataset.id; });
      if (!eEn || !eEn.draw) { toast('Ce dessin n’a pas de traits enregistrés : seul l’image existe.'); }
      else {
        try {
          var jb = await IDB.get(eEn.draw); if (!jb) throw new Error('données du dessin introuvables');
          var jt = typeof jb === 'string' ? jb : await jb.text();
          if (!window.Dessin) await new Promise(function(ok, ko) { var sc = document.createElement('script'); sc.src = 'tool-dessin.js'; sc.onload = ok; sc.onerror = function() { ko(new Error('outil indisponible')); }; document.head.appendChild(sc); });
          var stash = window.Dessin.hasInk() ? window.Dessin.snapshot() : null;
          if (S.toolSheet && S.toolSheet.editing) stash = S.drStash;
          toolSheetOpen('draw'); S.toolSheet.editing = { kind: isIdea ? 'idea' : 'entry', id: eEn.id }; S.drStash = stash;
          window.Dessin.load(jt); toolSheetSync();
        } catch (ee) { toast('Impossible de rouvrir le dessin : ' + ((ee && ee.message) || 'erreur')); }
      }
    }
    else if (a === 'tsDrawUpdate') {
      var ed = S.toolSheet && S.toolSheet.editing;
      if (!ed || !window.Dessin) return;
      if (!window.Dessin.hasInk()) { toast('Le dessin est vide.'); return; }
      try {
        var nBlob = await window.Dessin.exportBlob(), nJson = new Blob([window.Dessin.snapshot()], { type: 'application/json' }), old = [];
        if (ed.kind === 'entry') {
          var uPr = toolSheetProject(), uEn = uPr && (uPr.log || []).find(function(x) { return x.id === ed.id; });
          if (!uEn) throw new Error('entrée introuvable');
          var ni = pjmNewId('pjp_'), nj = pjmNewId('pjp_'); await pjmSave(ni, nBlob); await pjmSave(nj, nJson);
          var oi = uEn.drawImg, oj = uEn.draw, swap = function(id) { return id === oi ? ni : id; };
          uEn.photos = (uEn.photos || []).map(swap); if (oi && uEn.photos.indexOf(ni) < 0) uEn.photos.push(ni);
          if (uPr.cover === oi) uPr.cover = ni; if (uPr.photos) uPr.photos = uPr.photos.map(swap);
          uEn.draw = nj; uEn.drawImg = ni; saveProjectsQuiet(); old = [oi, oj].filter(Boolean).map(function(id) { return function() { pjmDiscard(id); }; });
        } else {
          var uId = S.ideas.find(function(x) { return x.id === ed.id; }); if (!uId) throw new Error('idée introuvable');
          var ni2 = ideamNewId(), nj2 = ideamNewId(); await ideamSave(ni2, nBlob); await ideamSave(nj2, nJson);
          var oi2 = uId.mediaId, oj2 = uId.draw; uId.mediaId = ni2; uId.draw = nj2; saveIdeas();
          old = [oi2, oj2].filter(Boolean).map(function(id) { return function() { ideamDiscard(id); }; });
        }
        toast('Dessin mis à jour ✓'); toolSheetClose(); old.forEach(function(f) { f(); }); render();
      } catch (eu) { toast('Mise à jour impossible : ' + ((eu && eu.message) || 'erreur')); }
    }
    else if (a === 'tmFix') {
      var fPr = S.projects.find(function(x) { return x.id === b.dataset.id; });
      if (!fPr) return;
      pjEnsureTimer(fPr);
      var ft = fPr.timer, fNow = Date.now();
      if (ft.start) {
        var fs = ft.start, la = tmLastAct(fPr), ch = [], act = [];
        if (la) { ch.push({ label: 'Arrêter à ' + tmWhen(la), sub: 'Dernier rang compté ou dernière entrée du journal · session gardée : ' + tmShort(la - fs) }); act.push('last'); }
        ch.push({ label: 'Arrêter maintenant', sub: 'Session de ' + tmShort(fNow - fs) + ' (démarrée ' + tmWhen(fs) + ')' }); act.push('now');
        ch.push({ label: 'Choisir l’heure de fin…', sub: 'Tu saisis l’heure, par exemple 01:20' }); act.push('custom');
        ch.push({ label: 'Ne pas compter cette session', sub: 'Retire les ' + tmShort(fNow - fs) + ' écoulés depuis ' + tmWhen(fs) }); act.push('drop');
        var fi = await dlgOpen({ title: 'Corriger le chrono en cours', text: 'Le chrono tourne depuis ' + tmWhen(fs) + '. ' + (la ? 'Dernière activité détectée : ' + tmWhen(la) + '.' : 'Aucune activité détectée depuis.'), choices: ch, ok: 'Appliquer' });
        if (fi === null || fi === undefined) return;
        var kind = act[fi], end = fNow;
        if (kind === 'last') end = la;
        else if (kind === 'custom') {
          var hv = await dlgOpen({ title: 'Heure de fin (HH:MM)', input: true, placeholder: 'ex. 01:20', ok: 'Valider' });
          if (hv === null || hv === undefined) return;
          var hm = /^(\d{1,2})\s*[:h]\s*(\d{2})$/i.exec(String(hv).trim());
          if (!hm) { toast('Heure non reconnue : écris par exemple 01:20.'); return; }
          var dd = new Date(); dd.setHours(+hm[1], +hm[2], 0, 0); if (dd.getTime() > fNow) dd.setDate(dd.getDate() - 1);
          end = dd.getTime(); if (end <= fs) { toast('Cette heure est avant le démarrage du chrono.'); return; }
        }
        if (kind === 'drop') ft.start = 0; else { ft.acc = (ft.acc || 0) + (end - fs); ft.start = 0; fPr.workAt = end; }
        saveProjects(); render(); toast(kind === 'drop' ? 'Session ignorée ✓' : 'Chrono arrêté à ' + tmWhen(end) + ' ✓');
      } else {
        var fj = await dlgOpen({ title: 'Corriger le temps', text: 'Temps actuel : ' + tmFmt(ft.acc || 0) + '. Indique les minutes à retirer (négatif pour en ajouter).', input: true, placeholder: 'ex. 45', ok: 'Appliquer' });
        if (fj === null || fj === undefined) return;
        var mins = parseFloat(String(fj).replace(',', '.'));
        if (!isFinite(mins)) { toast('Entre un nombre de minutes.'); return; }
        ft.acc = Math.max(0, (ft.acc || 0) - Math.round(mins * 60000)); saveProjects(); render(); toast('Temps corrigé : ' + tmFmt(ft.acc) + ' ✓');
      }
    }
    else if (a === 'favToPj') {
      var fp2 = S.patterns.find(function(x) { return x.id === b.dataset.id; });
      if (fp2) { var np2 = newProject({ name: fp2.title || 'Nouveau projet', patternId: fp2.id, stage: 'attente' }); toast('Projet « ' + np2.name + ' » créé (en attente) ✓'); render(); }
    }
    else if (a === 'favToPjAll') {
      var favs = S.patterns.filter(function(p) { return p.fav; });
      if (!favs.length) return;
      var fch = favs.map(function(p) { var ex = projectsOf(p.id).length; return { label: p.title || 'Sans titre', sub: ex ? ex + ' projet(s) déjà lié(s) à ce patron' : 'Aucun projet pour l’instant', off: ex > 0 }; });
      var picked = await dlgOpen({ title: 'Créer des projets depuis mes favoris', text: 'Coche les patrons dont tu veux faire un projet. Ils seront créés « en attente ».', choices: fch, multi: true, ok: 'Créer' });
      if (picked && picked.length) {
        picked.forEach(function(i) { var p = favs[i]; newProject({ name: p.title || 'Nouveau projet', patternId: p.id, stage: 'attente' }); });
        toast(picked.length + ' projet' + (picked.length > 1 ? 's' : '') + ' créé' + (picked.length > 1 ? 's' : '') + ' (en attente) ✓'); render();
      }
    }
    else if (a === 'tsDraw') {
      var dPr = toolSheetProject();
      if (!dPr) toast('Ce projet n’est plus disponible.');
      else if (!window.Dessin || !window.Dessin.hasInk()) toast('Dessine quelque chose d’abord.');
      else {
        try {
          var dBlob = await window.Dessin.exportBlob(), dId = pjmNewId('pjp_'), dJid = pjmNewId('pjp_');
          await pjmSave(dId, dBlob); await pjmSave(dJid, new Blob([window.Dessin.snapshot()], { type: 'application/json' }));
          if (!Array.isArray(dPr.log)) dPr.log = [];
          var dEn = pjAddEntry(dPr, window.Dessin.title() + (dPr.size ? ' · taille ' + dPr.size : ''), [dId]);
          if (dEn) { dEn.draw = dJid; dEn.drawImg = dId; }
          saveProjectsQuiet(); toast('Dessin ajouté au journal de « ' + dPr.name + ' » ✓'); render();
        } catch (ed) { toast('Enregistrement impossible : ' + ((ed && ed.message) || 'erreur')); }
      }
    }
    else if (a === 'tsNote') {
      var tsPr = toolSheetProject(), tsTxt = toolNoteText();
      if (!tsPr) toast('Ce projet n’est plus disponible.');
      else if (!tsTxt) toast('Rien à ajouter : calcule d’abord un résultat avec l’outil.');
      else {
        if (!Array.isArray(tsPr.log)) tsPr.log = [];
        if (tsPr.size) tsTxt = tsTxt.replace(/^— (.*?) —/, function(m, n) { return '— ' + n + ' · taille ' + tsPr.size + ' —'; });
        pjAddEntry(tsPr, tsTxt, []);
        saveProjectsQuiet();
        toast('Ajouté aux notes de « ' + tsPr.name + ' » ✓');
        render();
      }
    }
    else if ((a === 'toolOpen' || a === 'toolSub') && v === 'dup') dupOpen();
    else if (a === 'toolSub') { if (v === 'r3') v = 'gauge'; S.toolSub = v; if (v && TOOLS.some(function(t) { return t[0] === v; })) { S.toolRecent = [v].concat(S.toolRecent.filter(function(x) { return x !== v; })).slice(0, 3); setKeep('carnet.toolRecent', S.toolRecent); } render(); }
    else if (a === 'kcKey') kcKey(v);
    else if (a === 'igGo') igGo();
    else if (a === 'igNew') { igReset(false); render(); }
    else if (a === 'igDevice') {
      if (S.ig.blob) {
        var dlOk=downloadBlob(igFileName(),S.ig.blob);
        if(!dlOk && S.ig.objUrl){
          var dlLink=document.createElement('a');dlLink.href=S.ig.objUrl;dlLink.target='_blank';dlLink.rel='noopener';dlLink.click();
          toast('Le téléchargement automatique a été bloqué : la vidéo a été ouverte dans un nouvel onglet.');
        }
      }
    }
    else if (a === 'igDoc') igToDoc();
    else if (a === 'igPick') { var ipu = S.ig.picker && S.ig.picker[+v]; if (ipu) { S.ig.busy = true; S.ig.picker = null; render(); igUseFile(ipu, S.ig.url).then(function() { S.ig.busy = false; render(); }); } }
    else if (a === 'gridSave') gridSave(false);
    else if (a === 'gridSaveNew') gridSave(true);
    else if (a === 'gridNew') { S.chart.cells[S.chart.mode] = []; S.curGrid = null; S.gridName = ''; toolsSave('carnet.chart', S.chart); render(); }
    else if (a === 'gridOpen') {
      var og = S.grids.find(function(x) { return x.id === b.dataset.id; });
      if (og) { S.chart.mode = og.mode; S.chart.w = og.w; S.chart.h = og.h; S.chart.tool = 0; S.chart.cells[og.mode] = JSON.parse(JSON.stringify(og.cells)); S.curGrid = og.id; S.gridName = og.name; toolsSave('carnet.chart', S.chart); render(); window.scrollTo(0, 0); }
    }
    else if (a === 'gridDel') { removeGridSoft(b.dataset.id); }
    else if (a === 'gridPng') {
      var gc = S.chart.cells[S.chart.mode];
      if (gc && gc.length) drawGrid(gc, S.chart.mode, 32).toBlob(function(bl) { shareOrDownload(((S.gridName || 'grille').replace(/[^\w\- ]+/g, '_')) + '.png', bl, 'image/png'); }, 'image/png');
    }
    else if (a === 'goPj') { S.pjIsland = false; S.pjStage = v; pjSettingSave('carnet.pjStage', v); S.tab = 'pj'; render(); window.scrollTo(0, 0); }
    else if (a === 'pjView') { S.pjView = v; pjSettingSave('carnet.pjView', v); Object.keys(SETCOL).forEach(function(k) { delete SETCOL[k]; }); try { localStorage.setItem('knitos.setcol', '{}'); } catch (e) {} render(); }
    else if (a === 'pjStage') { S.pjIsland = false; S.pjStage = v; pjSettingSave('carnet.pjStage', v); render(); }
    else if (a === 'tmToggle') { var tmp = S.projects.find(function(x) { return x.id === (b.dataset.id || S.curProj); }); if (tmp) tmToggle(tmp); }
    else if (a === 'tmReset') { var tmr = curPj(); if (tmr) { pjResetTimer(tmr); saveProjects(); render(); } }
    else if (a === 'tmLog') {
      var tml = curPj();
      if (tml) { var tms2 = tmMs(tml); if (tms2 < 1000) toast('Le chronomètre est à zéro.'); else { pjAddTimeEntry(tml, tms2, 'Temps tricoté : ' + tmFmt(tms2) + (tml.part && tml.part !== TM_MAIN ? ' (' + tml.part + ')' : '')); saveProjects(); render(); toast('Temps ajouté au journal.'); } }
    }
    else if (a === 'islandBack') {
      var ibk = S.projects.find(function(x) { return x.id === b.dataset.id; });
      if (ibk) {
        if (!islandCfg().on) toast('Activez d’abord WIP island dans les réglages.');
        else { pjPinToIsland(ibk); saveProjectsQuiet(); $('#toast').style.display = 'none'; render(); toast('Remis sur WIP island 🏝️'); }
      }
    }
    else if (a === 'rate') {
      var rtp = curPj();
      if (rtp && pjStageOf(rtp) === 'termine') {
        if (!rtp.rating) rtp.rating = {};
        var rk = b.dataset.k, rv = +v; rtp.rating[rk] = rtp.rating[rk] === rv ? 0 : rv;
        saveProjects();
        var rbox = document.querySelector('[data-stars="' + rk + '"]'); if (rbox) rbox.innerHTML = starBtns(rk, rtp.rating[rk]);
        var rav = document.getElementById('ratingAvg'); if (rav) rav.textContent = ratingAvg(rtp) ? '★ ' + ratingAvg(rtp) : '';
      }
    }
    else if (a === 'islandReasonsToggle') { S.islandOpen = S.islandOpen === b.dataset.id ? null : b.dataset.id; render(); }
    else if (a === 'colorOpen') {
      var cpk = b.dataset.key, cpr = curPj(), ctg = cpr && colorTarget(cpr, cpk);
      if (ctg) {
        var cWas = false;
        document.querySelectorAll('.cpal, .dos-cpal').forEach(function(el) { if (el.dataset.cpal === cpk && !el.hidden) cWas = true; });
        colorPalClose();
        if (!cWas) { var cpe = document.querySelector('[data-cpal="' + cpk + '"]'); if (cpe) { cpe.innerHTML = colorPalHtml(cpk, ctg.hex || ''); cpe.hidden = false; } }
      }
    }
    else if (a === 'colorSet') { colorSet(b.dataset.key, b.dataset.hex, b.dataset.name); colorPalClose(); }
    else if (a === 'inspoFromIdeas') {
      var ifp = curPj();
      if (ifp) { S.inspoTarget = ifp.id; S.pinSel = {}; S.ideaBoard = 'all'; S.ideaTag = 'all'; S.tab = 'idea'; render(); window.scrollTo(0, 0); }
    }
    else if (a === 'inspoPickDone' || a === 'inspoPickCancel') {
      var ipt = S.projects.find(function(x) { return x.id === S.inspoTarget; }), ipN = 0;
      if (ipt && a === 'inspoPickDone') { ipN = inspoAddIdeas(ipt, Object.keys(S.pinSel || {})); saveProjects(); }
      S.inspoTarget = null; S.pinSel = null;
      if (ipt) { S.curProj = ipt.id; S.tab = 'pjd'; }
      render(); window.scrollTo(0, 0);
      if (a === 'inspoPickDone') toast(ipN ? ipN + ' épingle' + (ipN > 1 ? 's' : '') + ' ajoutée' + (ipN > 1 ? 's' : '') + ' à l’inspiration.' : 'Ces épingles étaient déjà dans le projet.');
    }
    else if (a === 'inspoDel') {
      var idp = curPj(), ide = idp && (idp.inspo || []).find(function(x) { return x.id === b.dataset.id; });
      if (ide) {
        if (ide.mediaId && !ide.ideaId) { if (!(await askConfirm('Supprimer cette photo ?', 'Elle sera retirée de l’inspiration de ce projet.', 'Supprimer'))) return; pjmDiscard(ide.mediaId); pjClearCoverIf(idp, ide.mediaId); }
        pjRemoveInspo(idp, ide.id);
        saveProjects(); render();
        if (ide.ideaId) toast('Retirée du projet (elle reste dans vos idées).');
      }
    }
    else if (a === 'ideaBoard') { S.ideaBoard = v; render(); }
    else if (a === 'pinMore') { S.pinMore = !S.pinMore; render(); }
    else if (a === 'pinSelMode') { S.pinImplicit = false; S.pinSel = S.pinSel ? null : {}; S.bulkBoard = ''; render(); }
    else if (a === 'pinPick') { var pk = b.dataset.id; if (!S.pinSel) { S.pinSel = {}; S.pinImplicit = true; } if (S.pinSel[pk]) delete S.pinSel[pk]; else S.pinSel[pk] = 1; if (S.pinImplicit && !Object.keys(S.pinSel).length) { S.pinSel = null; S.pinImplicit = false; } render(); }
    else if (a === 'pinPickAll') { if (S.pinSel) { pinsShown().forEach(function(x) { S.pinSel[x.id] = 1; }); render(); } }
    else if (a === 'pinPickNone') { if (S.pinSel) { S.pinSel = {}; render(); } }
    else if (a === 'pinBulk') { pinBulk(v); }
    else if (a === 'igTest') { igTest(); }
    else if (a === 'pinBoards') { S.pinOpen = S.pinOpen === b.dataset.id ? null : b.dataset.id; render(); }
    else if (a === 'boardNew') {
      var bn = await askName('Nouveau tableau', '', 'Créer', boardNameCheck());
      if (bn) { var nb = { id: uid(), name: bn }; boardsAppend(nb); S.ideaBoard = nb.id; render(); }
    }
    else if (a === 'boardRen') {
      var rb = S.boards.find(function(x) { return x.id === S.ideaBoard; });
      if (rb) { var rn = await askName('Renommer le tableau', rb.name, 'Renommer', boardNameCheck(rb.id)); if (rn) { boardsRename(rb, rn); render(); } }
    }
    else if (a === 'boardDel') {
      var db = S.boards.find(function(x) { return x.id === S.ideaBoard; });
      var dbn = db ? S.ideas.filter(function(i) { return (i.boards || []).indexOf(db.id) >= 0; }).length : 0;
      if (db && await askConfirm('Supprimer le tableau « ' + db.name + ' » ?', dbn ? (dbn + ' épingle' + (dbn > 1 ? 's sont rangées' : ' est rangée') + ' dans ce tableau. Elles sont conservées, mais ne seront plus classées dans aucun tableau.') : 'Ce tableau est vide. Les épingles ne sont pas concernées.', 'Supprimer')) {
        boardsRemove(db.id);
        ideasPatch(S.ideas, function(i) { return i.boards ? { boards: i.boards.filter(function(x) { return x !== db.id; }) } : null; });
        S.ideaBoard = 'all'; render();
      }
    }
    else if (a === 'newPj') {
      var np = newProject({ stage: S.pjStage === 'island' ? 'wip' : S.pjStage });
      S.curProj = np.id; S.tab = 'pjd'; S.pjDel = false; render(); window.scrollTo(0, 0);
      var nin = $('#pjName'); if (nin) { nin.focus(); nin.select(); }
    }
    else if (a === 'newProjFor') {
      var sp = S.patterns.find(function(x) { return x.id === b.dataset.id; });
      if (sp) { var np2 = newProject({ name: sp.title, patternId: sp.id, stage: 'attente' }); S.curProj = np2.id; S.tab = 'pjd'; S.pjDel = false; render(); window.scrollTo(0, 0); toast('Projet créé, il est « En attente ».'); }
    }
    else if (a === 'cpAll') { var allOn = S.patterns.every(function(p) { return S.cpSel && S.cpSel[p.id]; }); S.cpSel = {}; S.patterns.forEach(function(p) { S.cpSel[p.id] = !allOn; }); document.querySelectorAll('input[data-cp]').forEach(function(x) { x.checked = !allOn; }); var inf = document.querySelector('[data-cpinfo]'); if (inf) inf.textContent = cpInfoText(); }
    else if (a === 'cpMake') { cpMake(); }
    else if (a === 'gauOpen') { gauOpen(b.dataset.id); }
    else if (a === 'xlsOpen') { xlsOpen(b.dataset.id, b.dataset.pj || ''); }
    else if (a === 'openPj') { S.pjTab = 'suivi'; S.pjCoverOpen = false; S.curProj = b.dataset.id; S.tab = 'pjd'; S.pjDel = false; S.pjDelEntry = null; S.pjEdit = null; render(); window.scrollTo(0, 0); }
    else if (a === 'pjCInc') { var pc = curPj(), cc = pc && (pc.counters || []).find(function(x) { return x.id === b.dataset.id; }); if (cc) { cc.v = Math.max(0, (cc.v || 0) + parseInt(v, 10)); saveProjects(); render(); } }
    else if (a === 'pjCDel') { var pd = curPj(); if (pd && pd.counters) { pd.counters = pd.counters.filter(function(x) { return x.id !== b.dataset.id; }); saveProjects(); render(); } }
    else if (a === 'pjCAdd') { var pa = curPj(), nm = ($('#pjCn') || {}).value || '', ev = parseInt(($('#pjCe') || {}).value, 10); nm = nm.trim(); if (pa && nm) { pa.counters = pa.counters || []; pa.counters.push({ id: 'c' + uid(), n: nm, v: 0, ev: ev > 1 ? ev : 0 }); saveProjects(); render(); } }
    else if (a === 'pjExtra') { var pe = curPj(); if (pe && pjStageOf(pe) !== 'termine') { pe.extras = pe.extras || {}; pe.extras[v] = !pe.extras[v]; saveProjects(); render(); } }
    else if (a === 'pjFinTog') { S.pjFinOpen = !S.pjFinOpen; render(); }
    else if (a === 'pjFin') { var pf = curPj(); if (pf) { pf.fin = pf.fin || {}; pf.fin[v] = b.dataset.n === '1'; saveProjects(); render(); } }
    else if (a === 'pjRateTog') { S.pjRateOpen = !S.pjRateOpen; render(); }
    else if (a === 'pjTag') { var pt = curPj(); if (pt) { pt.rtags = pt.rtags || {}; pt.rtags[v] = !pt.rtags[v]; saveProjects(); render(); } }
    else if (a === 'pjCoverTog') { S.pjTab = 'suivi'; S.pjPop = 'cover'; render(); }
    else if (a === 'pjFold') { S.pjFold = S.pjFold || {}; var fo = b.closest('[data-fold]'), cl = fo && fo.classList.contains('is-closed'); S.pjFold[b.dataset.id] = !!cl; render(); }
    else if (a === 'pjTabSet') { S.pjGaugeOpen = !!(document.querySelector('[data-gd]') && document.querySelector('[data-gd]').open); S.pjTab = v; render(); }
    else if (a === 'pjSize') { var pz = curPj(); if (pz && pjStageOf(pz) !== 'termine') { pjSetField(pz, 'size', szNorm(pz.size) === szNorm(v) ? '' : v); saveProjects(); render(); } }
    else if (a === 'pjSzGrp') { var pq = curPj(); if (pq) { S.pjSzGrp = S.pjSzGrp || {}; S.pjSzGrp[pq.id] = v; render(); } }
    else if (a === 'pjSizeFree') { var pf = curPj(), fi = document.getElementById('pjSzFree'), fv = fi ? fi.value.trim().slice(0, 16) : ''; if (pf && fv && pjStageOf(pf) !== 'termine') { pjSetField(pf, 'size', fv); saveProjects(); render(); } }
    else if (a === 'pjRedo') { var pd0 = curPj(); if (pd0) { var nr = newProject({ name: pd0.name, patternId: pd0.patternId, stage: 'attente' }); if (pd0.size) nr.size = pd0.size; if (pd0.needleList) nr.needleList = JSON.parse(JSON.stringify(pd0.needleList)); if (pd0.needles) nr.needles = pd0.needles; S.curProj = nr.id; S.pjTab = 'suivi'; saveProjects(); render(); window.scrollTo(0, 0); toast('Nouveau projet créé, il est « En attente ».'); } }
    else if (a === 'pjRank') { S.pjRank = !S.pjRank; render(); }
    else if (a === 'pjMove') { pjMove(b.dataset.id, parseInt(v, 10)); }
    else if (a === 'pjQuick') { var pq = S.projects.find(function(x) { return x.id === b.dataset.id; }); if (pq) { rowsApply(pq, 1); saveSoonPj(); render(); } }
    else if (a === 'pjStep') { var ps = S.projects.find(function(x) { return x.id === (b.dataset.id || S.curProj); }); if (ps) setPjStage(ps, v); }
    else if (a === 'undoPj') { var up = S.projects.find(function(x) { return x.id === b.dataset.id; }); if (up) { setPjStage(up, up.stagePrev || 'attente', true); $('#toast').style.display = 'none'; } }
    else if (a === 'pjRows') {
      var pr9 = curPj();
      if (pr9) {
        rowsApply(pr9, v === '0' ? 0 : (v === 'x' ? rowStepX() : parseInt(v, 10)));
        saveSoonPj();
        document.querySelectorAll('.counter .big, [data-rowcount]').forEach(function(el) { el.textContent = pr9.rows; });
        pjSubRefresh(pr9);
      }
    }
    else if (a === 'pjGoal') { var pg = curPj(); if (pg) askGoal(pg).then(function(ok) { if (ok) { saveSoonPj(); pjSubRefresh(pg); toast('Objectif de ' + pg.sub.target + ' rangs enregistré.'); } }); }
    else if (a === 'pjXSet') { var pg2 = curPj(); askStepX().then(function(ok) { if (ok && pg2) pjSubRefresh(pg2); }); }
    else if (a === 'pjGoalDrop') { var pg3 = curPj(); if (pg3) askConfirm('Abandonner l’objectif ?', 'Ce compteur précis sera supprimé. Vos rangs restent comptés.', 'Abandonner').then(function(y) { if (y) { pjDropGoal(pg3); saveSoonPj(); pjSubRefresh(pg3); } }); }
    else if (a === 'devAge' || a === 'devReset') {
      var dsel = document.querySelector('[data-dev="pj"]'), dmo = document.querySelector('[data-dev="months"]');
      var dpr = dsel && S.projects.find(function(x) { return x.id === dsel.value; });
      if (!dpr) toast('Choisissez un WIP.');
      else if (a === 'devReset') { pjDevReset(dpr); saveProjects(); toast('Simulation annulée pour « ' + dpr.name + ' ».'); }
      else {
        var dm = Math.max(1, parseInt(dmo && dmo.value, 10) || 1);
        pjDevPause(dpr, dm);
        saveProjects();
        toast('« ' + dpr.name + ' » : pause simulée depuis ' + dm + ' mois.' + (islandCfg().on ? '' : ' Activez WIP island pour le voir.'));
      }
    }
    else if (a === 'islandOpen') {
      pjAckIsland();
      saveProjects(); S.pjIsland = true; render(); window.scrollTo(0, 0);
    }
    else if (a === 'islandClose') { S.pjIsland = false; render(); window.scrollTo(0, 0); }
    else if (a === 'islandAck') { pjAckIsland(); saveProjects(); render(); }
    else if (a === 'pjEditEntry') { pjEditReset(true); S.pjEdit = b.dataset.id; S.pjDelEntry = null; render(); }
    else if (a === 'pjEditCancel') { pjEditReset(true); S.pjEdit = null; render(); }
    else if (a === 'pjEditRmPh') {
      var rid = b.dataset.id, ai = (S.pjEditAdd || []).indexOf(rid);
      if (ai >= 0) { S.pjEditAdd.splice(ai, 1); pjmDiscard(rid); } else { S.pjEditDrop = S.pjEditDrop || {}; if (S.pjEditDrop[rid]) delete S.pjEditDrop[rid]; else S.pjEditDrop[rid] = 1; }
      var tx0 = $('#pjEditText'), ts0 = $('#pjEditTs'), keepTx = tx0 && tx0.value, keepTs = ts0 && ts0.value; render();
      if ($('#pjEditText') && keepTx !== null) { $('#pjEditText').value = keepTx; if ($('#pjEditTs') && keepTs) $('#pjEditTs').value = keepTs; }
    }
    else if (a === 'pjEditRmAud') {
      var tx1 = $('#pjEditText'), ts1 = $('#pjEditTs'), kTx = tx1 && tx1.value, kTs = ts1 && ts1.value;
      S.pjEditAudDrop = !S.pjEditAudDrop; render();
      if ($('#pjEditText') && kTx !== null) { $('#pjEditText').value = kTx; if ($('#pjEditTs') && kTs) $('#pjEditTs').value = kTs; }
    }
    else if (a === 'pjEditSave') {
      var epr = curPj(), een = epr && (epr.log || []).find(function(x) { return x.id === b.dataset.id; });
      if (een) {
        var etx = ($('#pjEditText') ? $('#pjEditText').value : '').trim(), ets = new Date($('#pjEditTs') ? $('#pjEditTs').value : '').getTime();
        var edrop = S.pjEditDrop || {}, ekeep = (een.photos || []).filter(function(id) { return !edrop[id]; }).concat(S.pjEditAdd || []), ekeepAud = (!!(een.audio && een.audio.id) && !S.pjEditAudDrop) || !!(pjAud && pjAud.st === 'ready' && pjAud.forEdit === een.id);
        if (!etx && !ekeep.length && !ekeepAud) toast('Écrivez un texte, gardez un média, ou supprimez l\'entrée.');
        else {
          var newAudRec = null;
          if (pjAud && pjAud.st === 'ready' && pjAud.forEdit === een.id) {
            try { var nid = pjmNewId('pja_'); await pjmSave(nid, pjAud.blob); newAudRec = { id: nid, ms: pjAud.ms }; }
            catch (ea) { toast('Note vocale impossible à enregistrer : rien n’a été modifié.'); return; }
          }
          var egone = (een.photos || []).filter(function(id) { return edrop[id]; });
          if ((S.pjEditAudDrop || newAudRec) && een.audio && een.audio.id) { egone.push(een.audio.id); delete een.audio; }
          if (newAudRec) { een.audio = newAudRec; pjAudClear(); }
          if (egone.length) { if (epr.cover && egone.indexOf(epr.cover) >= 0) epr.cover = ''; if (epr.photos) epr.photos = epr.photos.filter(function(id) { return egone.indexOf(id) < 0; }); }
          een.photos = ekeep;
          een.text = etx;
          if (!isNaN(ets)) een.ts = ets;
          epr.log.sort(function(x, y) { return (y.ts || 0) - (x.ts || 0); });
          S.pjEdit = null; pjEditReset(false); saveProjects(); egone.forEach(function(id) { pjmDiscard(id); }); render(); toast('Entrée modifiée ✓');
        }
      }
    }
    else if (a === 'yarnInc') {
      var ypc = curPj(), yyc = ypc && pjYarns(ypc).find(function(x) { return x.id === b.dataset.id; });
      if (yyc) {
        yyc.used = Math.max(0, (yyc.used || 0) + (parseInt(v, 10) || 0));
        document.querySelectorAll('[data-yused="' + yyc.id + '"]').forEach(function(el) { el.textContent = yarnCountTxt(yyc); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
        var skc = document.querySelector('[data-skeins]');
        if (skc) { skc.textContent = pjSkeinsTxt(ypc); skc.classList.remove('pop'); void skc.offsetWidth; skc.classList.add('pop'); }
        saveSoonPj();
      }
    }
    else if (a === 'yarnAdd') {
      var ypa = curPj();
      if (ypa) {
        var nyy = pjAddYarn(ypa); saveProjects();
        var yla = document.getElementById('yarnList');
        if (yla) { yla.insertAdjacentHTML('beforeend', yarnRowHtml(nyy)); var nin = yla.querySelector('[data-yn="' + nyy.id + '"]'); if (nin) nin.focus(); }
      }
    }
    else if (a === 'yarnDel') {
      var ypd = curPj(), yfd = ypd && pjYarns(ypd).find(function(x) { return x.id === b.dataset.id; });
      if (yfd) {
        var yok = true;
        if (yfd.name || yfd.used || yfd.brand || yfd.color) yok = await askConfirm('Retirer ce fil ?', '« ' + (yfd.name || 'Fil sans nom') + ' »' + (yfd.used ? ' et son compteur (' + yfd.used + ' pelote' + (yfd.used > 1 ? 's' : '') + ')' : '') + ' seront supprimés du projet.', 'Retirer');
        if (yok) {
          pjRemoveYarn(ypd, yfd.id);
          var yrw = document.querySelector('[data-yrow="' + yfd.id + '"]'); if (yrw) yrw.remove();
          var skd = document.querySelector('[data-skeins]'); if (skd) skd.textContent = pjSkeinsTxt(ypd);
          saveProjects();
        }
      }
    }
    else if (a === 'plannedColorAdd') {
      var pca = curPj();
      if (pca) { var npc = pjAddPlannedColor(pca); S.colorOpen = 'p:' + npc.id; saveProjects(); render(); }
    }
    else if (a === 'plannedColorDel') {
      var pcd = curPj();
      if (pcd) { pjRemovePlannedColor(pcd, b.dataset.id); saveProjects(); render(); }
    }
    else if (a === 'pjAddNote') {
      var pr8 = curPj();
      if (pr8) pjAudCommit(pr8);
    }
    else if (a === 'pjAudRedo' || a === 'pjAudDel') { pjAudClear(); render(); }
    else if (a === 'pjDelEntry') { S.pjDelEntry = b.dataset.id; render(); }
    else if (a === 'pjDelEntryNo') { S.pjDelEntry = null; render(); }
    else if (a === 'pjDelEntryYes') {
      var pr7 = curPj();
      if (pr7) { var en = pr7.log.find(function(x) { return x.id === b.dataset.id; }); pjRemoveEntry(pr7, b.dataset.id).forEach(function(id) { pjmDiscard(id); }); saveProjects(); }
      S.pjDelEntry = null; render();
    }
    else if (a === 'pjCar') {
      var cw = b.closest('.pjcw'), car = cw && cw.querySelector('.pjcar');
      if (car) car.scrollBy({ left: (+v) * car.clientWidth * 0.75, behavior: 'smooth' });
    }
    else if (a === 'pjPhotoDel') {
      var pr9 = curPj(), pid9 = b.dataset.id;
      if (pr9 && confirm('Supprimer cette photo ?')) {
        pjRemovePhoto(pr9, pid9);
        pjmDiscard(pid9); saveProjects(); render();
      }
    }
    else if (a === 'pjCoverDel') { var pr6 = curPj(); if (pr6 && pr6.cover) { pjClearCover(pr6); saveProjects(); render(); } }
    else if (a === 'patPickOpen') {
      var ppRoot = document.getElementById('patPick');
      if (ppRoot) {
        var ppPop = ppRoot.querySelector('.patpick-pop, .dos-patpick__pop'), ppOpen = ppPop.hidden;
        ppPop.hidden = !ppOpen; b.setAttribute('aria-expanded', ppOpen ? 'true' : 'false');
        if (ppOpen) { var ppq = document.getElementById('patPickQ'); ppq.value = ''; patPickFilter(''); ppq.focus(); }
      }
    }
    else if (a === 'patPickSet') { var ppj = curPj(); if (ppj) pjSetPattern(ppj, b.dataset.id); }
    else if (a === 'coverPick') {
      var cpj = curPj(), cpk = b.dataset.id;
      if (cpj) {
        pjPickCover(cpj, cpk);
        S.pjPop = ''; saveProjects(); render();
      }
    }
    else if (a === 'pjDel') { S.pjDel = true; render(); }
    else if (a === 'pjDelNo') { S.pjDel = false; render(); }
    else if (a === 'pjDelYes') {
      var pr5 = curPj();
      if (pr5) {
        var pi5 = S.projects.indexOf(pr5);
        projectsRemoveAt(pi5);
        S.curProj = null; S.pjDel = false; S.tab = 'pj'; render();
        deferDelete('Projet supprimé.', function() { projectsInsertAt(Math.min(pi5, S.projects.length), pr5); }, function() {
          if (pr5.cover && String(pr5.cover).indexOf('pjc_') === 0) pjmDiscard(pr5.cover);
          (pr5.photos || []).forEach(function(id) { pjmDiscard(id); });
          (pr5.inspo || []).forEach(function(e) { if (e.mediaId && !e.ideaId) pjmDiscard(e.mediaId); });
          (pr5.log || []).forEach(function(en2) { (en2.photos || []).forEach(function(id) { pjmDiscard(id); }); });
        });
      }
    }
    else if (a === 'lightbox') { lbOpen(b); }
    else if (a === 'lbClose') { lbClose(); }
    else if (a === 'lbPrev') { lbStep(-1); }
    else if (a === 'lbNext') { lbStep(1); }
    else if (a === 'rgRun') {
      var g0 = S.rg, st = parseFloat(g0.sts) || 20, rw = parseFloat(g0.rows) || 28, wd = parseFloat(g0.width) || 48, ht = parseFloat(g0.height) || 38;
      g0.res = { sts: st, rws: rw, width: wd, height: ht, cast: even(wd * st / 10), rows: Math.round(ht * rw / 10), garment: g0.garment };
      render();
    }
    else if (a === 'ctool') { S.chart.tool = parseInt(v, 10) || 0; toolsSave('carnet.chart', S.chart); render(); }
    else if (a === 'cell') {
      var cr = +b.dataset.r, cx = +b.dataset.c, tl = chartTools(S.chart.mode)[S.chart.tool], val = tl[1];
      S.chart.cells[S.chart.mode][cr][cx] = val;
      if (S.chart.mode === 'color') b.style.background = val; else b.textContent = val;
      toolsSave('carnet.chart', S.chart);
    }
    else if (a === 'cclear') { S.chart.cells[S.chart.mode] = []; toolsSave('carnet.chart', S.chart); render(); }
    else if (a === 'toggleGrp') {
      var gid = b.dataset.gid;
      if (gid) {
        // Les groupes sont repliés par défaut : undefined signifie donc
        // « replié ». Il faut enregistrer explicitement 0 pour les ouvrir.
        patToggleGroup(gid);
        render();
      }
    }
    else if (a === 'collapseAll') {
      patCollapseGroups(groupsOf(filteredPatterns(), S.group).map(groupCollapseId));
      render();
    }
    else if (a === 'expandAll') {
      patExpandGroups(groupsOf(filteredPatterns(), S.group).map(groupCollapseId));
      render();
    }
    else if (a === 'testAi') testProviderKey(v);
    else if (a === 'dreamPal') { var dpl = DREAM_PALETTES[+v]; if (dpl) { stDreamPalette(dpl[1]); saveUiCfg(); render(); } }
    else if (a === 'setAccent') { stAccent(v); saveUiCfg(); render(); }
    else if (a === 'resetColors') { stResetColors(); saveUiCfg(); render(); toast('Couleurs réinitialisées.'); }
    else if (a === 'clearWallpaper') {
      if (S.ui.wallpaperId) setWpDiscard(S.ui.wallpaperId);
      stUiValue('wallpaperId', ''); saveUiCfg(); render(); toast('Fond d\'écran retiré.');
    }
    else if (a === 'setPw') {
      var pw = ($('#newPwIn').value || '').trim();
      if (!pw) { toast('Saisissez un mot de passe.'); return; }
      if (pw.length < PW_MIN) { toast('Le mot de passe doit faire au moins ' + PW_MIN + ' caractères.'); return; }
      if (!pwSupported()) { toast('Le verrou nécessite une connexion HTTPS : ce navigateur ne le permet pas ici.'); return; }
      stPwHash(await hashPw(pw));
      pwFailSet(null);
      S.unlocked = true;
      render();
      toast('Mot de passe enregistré !');
    }
    else if (a === 'removePw') {
      stPwHash(''); pwFailSet(null); S.unlocked = true; render(); toast('Verrou désactivé.');
    }
    else if (a === 'lockNow') {
      S.unlocked = false; syncLockScreen();
    }
    else if (a === 'srAdv' || a === 'srCm' || a === 'srReset' || a === 'srRg' || a === 'srEc') {
      var sra = srAdvState(), srd = parseFloat(v);
      if (a === 'srAdv') { var srk = b.dataset.k; if (srk === 'lv') sra.lv = parseInt(v, 10); else sra[srk] = v; sra.cm = null; }
      else if (a === 'srCm') sra.cm = srClamp(Math.round((srAdvCalc().cm + srd) * 2) / 2, 0.5, 15);
      else if (a === 'srReset') sra.cm = null;
      else if (a === 'srRg') sra.r10 = srClamp(sra.r10 + srd, 10, 80);
      else if (a === 'srEc') { sra.ec = srClamp(sra.ec + srd, 2, 30); sra.cm = srClamp(sra.ec / 2, 0.5, 15); }
      keep('carnet.srAdv', sra); srAdvState(); patchFrom(viewToolShortRows(), 'srAdv');
    }
    else if (a === 'srApply') {
      var src = srAdvCalc(), sry = window.scrollY; S.sr.turns = src.turns; S.sr.dir = src.z.dir;
      S.srAdvNote = 'Assistant : ' + SR_PIECES[src.a.p][0] + ' · ' + src.z.l + ' · ' + src.L[0] + ' → +' + srN(src.cm) + ' cm ≈ ' + src.rows + ' rangs (' + src.a.r10 + ' rgs pour 10 cm) → ' + src.turns + ' aller' + (src.turns > 1 ? 's' : '') + '-retour' + (src.turns > 1 ? 's' : '') + ' par côté';
      render(); window.scrollTo(0, sry);
      var srr = document.getElementById('srRes'); if (srr && srr.scrollIntoView) srr.scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast(src.turns + ' aller' + (src.turns > 1 ? 's' : '') + '-retour' + (src.turns > 1 ? 's' : '') + ' appliqué' + (src.turns > 1 ? 's' : '') + ' au calculateur.');
    }
    else if (a === 'copySr') {
      var res = computeShortRows();
      if (!res.error) {
        var txt = res.steps.join('\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function() { toast('Instructions copiées !'); }).catch(function() {
            var ta = document.createElement('textarea');
            ta.value = txt;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            toast('Instructions copiées !');
          });
        } else {
          var ta2 = document.createElement('textarea');
          ta2.value = txt;
          document.body.appendChild(ta2);
          ta2.select();
          document.execCommand('copy');
          document.body.removeChild(ta2);
          toast('Instructions copiées !');
        }
      }
    }
    else if (a === 'docFind') { S.docQ = b.dataset.q || ''; S.docSearch = true; S.tab = 'doc'; render(); window.scrollTo(0, 0); }
    else if (a === 'folderOpen') { S.fOpen = b.dataset.gid || ''; if (S.group === 'all' && S.fOpen !== 'inbox') patSetGroup('folder'); render(); window.scrollTo(0, 0); }
    else if (a === 'folderBack') { S.fOpen = ''; render(); }
    else if (a === 'themePick' && THEMES.some(function(t) { return t[0] === v; })) { S.themeId = v; setKeep('carnet.themeId', v); applyAppearance(); render(); }
    else if (a === 'a11ySize' && (v === 's' || v === 'm' || v === 'l')) { S.a11y.size = v; setKeep('carnet.a11y', S.a11y); applyA11y(); render(); }
    else if (a === 'a11yTog' && (v === 'motion' || v === 'contrast' || v === 'shadows')) { S.a11y[v] = !S.a11y[v]; setKeep('carnet.a11y', S.a11y); applyA11y(); render(); }
    else if (a === 'secAll' && (v === 'open' || v === 'close')) { SCHEMA.map(function(x) { return x.id; }).concat(['opts']).forEach(function(id) { S.open[id] = v === 'open' ? 1 : 0; }); render(); }
    else if (a === 'docCat') { S.docCat = v || ''; render(); }
    else if (a === 'docCatNew') docCatAdd(($('#docNewCat') || {}).value);
    else if (a === 'docCatNewF') docCatAdd(($('#docNewCatF') || {}).value);
    else if (a === 'docCatDel') { keep('knitos.docCats', docCats().filter(function(c) { return c !== S.docCat; })); S.docCat = ''; render(); }
    else if (a === 'docSearch') {
      S.docSearch = !S.docSearch; if (!S.docSearch) S.docQ = '';
      render();
      if (S.docSearch) { var dqi = $('#docQ'); if (dqi) dqi.focus(); }
    }
    else if (a === 'docToggleEditor') { S.docEditorOpen = !S.docEditorOpen; if (S.docEditId) { S.docEditId = ''; S.docDraft = { title: '', category: 'Technique', content: '', media: [] }; } render(); }
    else if (a === 'docEdit') { var ep = S.docs[+b.dataset.i]; if (ep) { S.docEditId = ep.id; S.docDraft = { title: ep.title, category: ep.category, content: ep.content || '', media: (ep.media || []).slice() }; S.docEditorOpen = true; render(); var et = $('#docTitle'); if (et) et.scrollIntoView({ block: 'center' }); } }
    else if (a === 'docSave') {
      var d = S.docDraft, dcx = docHost();
      if (dcx ? dcx.engine.draftIsEmpty(d) : (!d.title.trim() && !d.content.trim() && !d.media.length)) { toast('Ajoutez un titre, du texte ou une vidéo.'); return; }
      var np = dcx ? dcx.engine.buildPost(d, uid(), Date.now()) : { id: uid(), title: d.title.trim() || 'Article sans titre', content: d.content, media: d.media, created: Date.now() };
      np.category = docCats().indexOf(d.category) >= 0 ? d.category : docCats()[0] || 'Note';
      var ei = S.docEditId ? S.docs.findIndex(function(x) { return x.id === S.docEditId; }) : -1;
      if (ei >= 0) { var old = docsRemoveAt(ei); np.id = old.id; np.created = old.created; docsInsertAt(ei, np); } else docsAdd(np);
      S.docEditId = ''; S.docCat = '';
      S.docDraft = dcx ? dcx.engine.emptyDraft() : { title: '', category: 'Technique', content: '', media: [] };
      S.docEditorOpen = false;
      render();
      toast('Carte enregistrée !');
    }
    else if (a === 'docDel') {
      var rdd = +b.dataset.i, remDoc = docsRemoveAt(rdd), dcx = docHost();
      render();
      if (remDoc) deferDelete('Article supprimé.', function() { docsInsertAt(dcx ? dcx.engine.reinsertIndex(rdd, S.docs.length) : Math.min(rdd, S.docs.length), remDoc); }, function() { docmDiscard(remDoc.media); });
    }
    else if (a === 'ideaAdd') {
      var idr = S.ideaDraft;
      if (!idr.title.trim() && !idr.note.trim() && !idr.mediaId) { toast('Ajoutez une photo, un titre ou une note.'); return; }
      ideasAdd({ id: uid(), title: idr.title.trim(), tag: idr.tag, note: idr.note.trim(), mediaId: idr.mediaId, mediaType: idr.mediaType, boards: (S.ideaBoard !== 'all' && S.ideaBoard !== 'none') ? [S.ideaBoard] : [], created: Date.now() });
      S.ideaDraft = { title: '', note: '', tag: 'Inspiration', mediaId: '', mediaType: '' };
      render();
      toast('Idée épinglée !');
    }
    else if (a === 'ideaDel') {
      var rdi = +b.dataset.i, remIdea = ideasRemoveAt(rdi);
      render();
      if (remIdea) deferDelete('Épingle supprimée.', function() { ideasInsertAt(Math.min(rdi, S.ideas.length), remIdea); }, function() { if (remIdea.mediaId) ideamDiscard(remIdea.mediaId); });
    }
    else if (a === 'libChip') { S.libHub = false; S.libColl = false; if (v === 'fav') S.fFav = !S.fFav; else if (v === 'nof') S.fNoFolder = !S.fNoFolder; else if (v === 'proj') S.fProj = !S.fProj; else if (v.indexOf('g:') === 0) S.fGar = S.fGar === v.slice(2) ? '' : v.slice(2); if (S.group !== 'all') { S.group = 'all'; S.fOpen = ''; } render(); }
    else if (a === 'libGo') {
      S.libHub = false; S.libColl = false; S.collOpen = ''; S.collPick = ''; S.fOpen = '';
      if (v === 'author' || v === 'garment' || v === 'folder' || v === 'all') patSetGroup(v);
      else if (v === 'coll') S.libColl = true;
      else if (v === 'fav') { S.fFav = true; patSetGroup('all'); }
      else if (v === 'inbox') { patSetGroup('folder'); S.fOpen = 'inbox'; }
      render(); window.scrollTo(0, 0);
    }
    else if (a === 'libHome') {
      if (S.collPick) { S.collPick = ''; S.q = ''; } else if (S.collOpen) S.collOpen = ''; else { S.libHub = true; S.libColl = false; S.q = ''; S.fFav = S.fNoFolder = S.fProj = false; S.fGar = ''; S.fOpen = ''; }
      render(); window.scrollTo(0, 0);
    }
    else if (a === 'collNew') { var nn = (prompt('Nom de la collection :') || '').trim(); if (nn) { var nc = { id: 'c' + Date.now().toString(36), name: nn.slice(0, 60), ids: [] }; COLL.push(nc); collSave(); S.collOpen = nc.id; S.collPick = nc.id; S.q = ''; render(); } }
    else if (a === 'collOpen') { S.collOpen = b.dataset.id; render(); window.scrollTo(0, 0); }
    else if (a === 'collPick') { S.collPick = S.collOpen; S.q = ''; render(); }
    else if (a === 'collPickEnd') { S.collPick = ''; S.q = ''; render(); }
    else if (a === 'collTog') { var cc = COLL.find(function(x) { return x.id === S.collOpen; }); if (cc) { var ix = cc.ids.indexOf(b.dataset.id); if (ix >= 0) cc.ids.splice(ix, 1); else cc.ids.push(b.dataset.id); collSave(); b.classList.toggle('is-on', ix < 0); b.setAttribute('aria-pressed', ix < 0); } }
    else if (a === 'collRm') { var c2 = COLL.find(function(x) { return x.id === S.collOpen; }); if (c2) { c2.ids = c2.ids.filter(function(x) { return x !== b.dataset.id; }); collSave(); render(); } }
    else if (a === 'collRen') { var c3 = COLL.find(function(x) { return x.id === S.collOpen; }); if (c3) { var n3 = (prompt('Nouveau nom :', c3.name) || '').trim(); if (n3) { c3.name = n3.slice(0, 60); collSave(); render(); } } }
    else if (a === 'collDel') { var c4 = COLL.find(function(x) { return x.id === S.collOpen; }); if (c4 && confirm('Supprimer la collection « ' + c4.name + ' » ? (les patrons ne sont pas supprimés)')) { COLL = COLL.filter(function(x) { return x !== c4; }); collSave(); S.collOpen = ''; render(); } }
    else if (a === 'fStatus') { S.fStatus = v; render(); }
    else if (a === 'fStage') { S.fStage = (S.fStage === v ? 'all' : v); render(); }
    else if (a === 'stage') { var sp0 = S.patterns.find(function(x) { return x.id === b.dataset.id; }); if (sp0) setStage(sp0, v); }
    else if (a === 'undoDel') { undoPend(); }
    else if (a === 'undoStage') {
      var up0 = S.patterns.find(function(x) { return x.id === b.dataset.id; });
      if (up0) { var pv = up0.stagePrev || 'attente'; setStage(up0, pv, true); $('#toast').style.display = 'none'; }
    }
    else if (a === 'resultPhoto') { openP(b.dataset.id); S.sub = 'photos'; render(); }
    else if (a === 'fileAuthor') {
      var fp = S.patterns.find(function(x) { return x.id === b.dataset.id; });
      if (fp && fp.f.designer) { fp.folder = folderFor(normAuthor(fp.f.designer)).id; persist(); render(); toast('Patron rangé.'); }
    }
    else if (a === 'bkHide') { S.bkHide = true; render(); }
    else if (a === 'stHide') { S.stHide = true; render(); }
    else if (a === 'favView') { keep('carnet.favView', v === 'list' ? 'list' : 'grid'); render(); }
    else if (a === 'dbxConnect') dbxConnect();
    else if (a === 'dbxPcConnect') dbxPcConnect();
    else if (a === 'dbxNow') dbxSync(true);
    else if (a === 'dbxRestore') dbxRestore();
    else if (a === 'dbxOff') { askConfirm('Déconnecter Dropbox ?', 'Les sauvegardes déjà dans Dropbox restent là. L’appli n’en fera plus de nouvelles.', 'Déconnecter').then(function(ok) { if (ok) { var d = dbxGet(); dbxPut({ app: d.app || '', pcUrl: d.pcUrl || '' }); render(); } }); }
    else if (a === 'fullBackup') fullBackup();
    else if (a === 'dupBoth' && D) { D.step = 2; renderDupe(); }
    else if (a === 'dupNo' && D) { D.step = 3; renderDupe(); }
    else if (a === 'dupBack' && D) { D.step = 1; D.err = ''; renderDupe(); }
    else if (a === 'dupAllBoth' && D) closeDupe({ action: 'bothAuto', all: true });
    else if (a === 'dupAllNew' && D) closeDupe({ action: 'new', all: true });
    else if (a === 'dupAllOld' && D) closeDupe({ action: 'old', all: true });
    else if (a === 'dupKeepOld' && D) closeDupe({ action: 'old' });
    else if (a === 'dupKeepNew' && D) closeDupe({ action: 'new' });
    else if (a === 'dupOk' && D) {
      var on = (D.oldName || '').trim().replace(/\.pdf$/i, ''), nn = (D.newName || '').trim().replace(/\.pdf$/i, '');
      if (!on || !nn) D.err = 'Les deux noms sont obligatoires.';
      else if (dupKey(on) === dupKey(nn)) D.err = 'Les deux noms doivent être différents.';
      else if (nameTaken(on, D.old.id)) D.err = 'Le nom de l\'ancien PDF est déjà utilisé par un autre patron.';
      else if (nameTaken(nn, D.old.id)) D.err = 'Le nom du nouveau PDF est déjà utilisé par un autre patron.';
      else { closeDupe({ action: 'both', oldName: on, newName: nn }); return; }
      renderDupe();
    }
    else if (a === 'fDiff') { S.fDiff = (S.fDiff === v ? 'all' : v); render(); }
    else if (a === 'resetFilters') { S.fFav = S.fNoFolder = S.fProj = false; S.fGar = ''; S.q = ''; S.fStatus = 'all'; S.fDiff = 'all'; S.fStage = 'all'; render(); }
    else if (a === 'open') openP(b.dataset.id);
    else if (a === 'back') { if (p) persist(); S.tab = 'lib'; render(); window.scrollTo(0, 0); }
    else if (a === 'sub') { S.sub = v; render(); }
    else if (a === 'toggleEdit') { S.editMode = !S.editMode; if (S.editMode) S.sub = 'fiche'; render(); }
    else if (a === 'setActiveSize') { S.activeSize = v; render(); }
    else if (a === 'tv') { S.tv = v; render(); }
    else if (a === 'chip' && p) {
      var f = ALLF.find(function(x) { return x.k === b.dataset.k; }), arr = (p.f[f.k] || []).slice(), i = arr.indexOf(v);
      if (i >= 0) arr.splice(i, 1);
      else arr.push(v);
      if (f.k === 'sizes') arr.sort(function(x, y) { return SIZES_ALL.indexOf(x) - SIZES_ALL.indexOf(y); });
      patSetChipFact(p, f.k, arr);
      persist();
      if (f.k === 'sizes') render();
      else { b.classList.toggle('on'); refreshMeta(p); }
    }
    else if (a === 'paste') {
      var tx = ($('#pasteText').value || '').trim();
      if (!tx) { toast('Collez d\'abord du texte.'); return; }
      var np = newPattern(($('#pasteTitle').value || '').trim() || 'Patron collé', tx.slice(0, 90000), { pasted: 1 });
      patternsPrepend(np);
      persist();
      openP(np.id);
    }
    else if (a === 'favAuth') {
      patToggleFavAuthor(b.dataset.a); render();
    }
    else if (a === 'tnSave') {
      var tnPr = journalToolProject(), tnTxt = toolNoteText();
      if (!tnPr) toast('Choisissez d’abord un WIP.');
      else if (!tnTxt) toast('Rien à enregistrer : générez d’abord un résultat avec l’outil.');
      else {
        if (!Array.isArray(tnPr.log)) tnPr.log = [];
        var tnDesc=(S.toolJournalDescription||'').trim();
        pjAddEntry(tnPr, tnTxt+(tnDesc?'\n\nNotes : '+tnDesc:''), []);
        S.toolJournalDescription='';
        saveProjectsQuiet();
        toast('Ajouté au journal de « ' + tnPr.name + ' » ✓');
        render();
      }
    }
    else if (a === 'favPat') {
      var fpp = S.patterns.find(function(x) { return x.id === b.dataset.id; });
      if (fpp) {
        if (fpp.fav) delete fpp.fav; else fpp.fav = true;
        persist(); render();
        toast(fpp.fav ? 'Ajouté aux favoris ★' : 'Retiré des favoris');
      }
    }
    else if (a === 'grp') { patSetGroup(v); S.fOpen = ''; render(); }
    else if (a === 'addF') {
      var nm = ($('#newFolder').value || '').trim();
      if (nm) { foldersAppend(patNewFolder(nm)); saveFolders(); render(); }
    }
    else if (a === 'renF') { S.renameId = b.dataset.id; S.delF = null; render(); }
    else if (a === 'renCancel') { S.renameId = null; render(); }
    else if (a === 'renSave') {
      var rn = ($('#renameIn').value || '').trim(), rf = S.folders.find(function(f) { return f.id === b.dataset.id; });
      if (rf && rn) { patRenameFolder(rf, rn); saveFolders(); }
      S.renameId = null; render();
    }
    else if (a === 'delF') { removeFolderSoft(b.dataset.id); }
    else if (a === 'autoAuthor') { autoFileAll('author'); render(); }
    else if (a === 'autoGarment') { autoFileAll('garment'); render(); }
    else if (a === 'viewPdf') {
      var vp = S.patterns.find(function(x) { return x.id === b.dataset.id; });
      if (vp) {
        if (pdfs.has(vp.id) || (vp.source && vp.source.pdf)) openViewer(vp, b.dataset.pj);
        else { openP(vp.id); S.sub = 'texte'; render(); }
      }
    }
    else if (a === 'viewDoc') {
      var dp = S.patterns.find(function(x) { return x.id === b.dataset.id; });
      if (dp && docsOf(dp).some(function(d) { return d.id === b.dataset.doc; })) openViewer(dp, b.dataset.pj || '', b.dataset.doc);
    }
    else if (a === 'docRen') {
      var rp = S.patterns.find(function(x) { return x.id === b.dataset.id; }), rd = rp && docsOf(rp).find(function(d) { return d.id === b.dataset.doc; });
      if (rd) askName('Renommer le document', rd.name, 'Renommer').then(function(n) { n = (n || '').trim(); if (n) { patRenameDoc(rp, rd.id, n.slice(0, 80)); persist(); render(); } });
    }
    else if (a === 'docDel') {
      var xp = S.patterns.find(function(x) { return x.id === b.dataset.id; }), xd = xp && docsOf(xp).find(function(d) { return d.id === b.dataset.doc; });
      if (xd) askConfirm('Retirer ce document ?', '« ' + xd.name + ' » sera supprimé de ce patron. Le patron principal et vos notes ne sont pas touchés.', 'Retirer').then(function(ok) { if (ok) { patRemoveDoc(xp, xd.id); patmDiscard(xd.id); pdfs.delete(xp.id + '@' + xd.id); persist(); render(); } });
    }
    else if (a === 'vdocs') {
      var cp = S.patterns.find(function(x) { return x.id === (V.pid || V.id); });
      if (cp && docsOf(cp).length) {
        var old = document.getElementById('docPick'); if (old) old.remove();
        var pk = document.createElement('div'); pk.id = 'docPick'; pk.className = ('dos-pdfsheet');
        function pkb(id, label) { return '<button type="button" class="' + (('dos-btn')) + '" data-act="vdoc" data-doc="' + esc(id) + '"' + ((V.docId || '') === id ? ' aria-current="true"' : '') + '>' + esc(label) + '</button>'; }
        pk.innerHTML = '<section class="' + (('dos-pdfsheet__panel')) + '" role="dialog" aria-label="Quel document ouvrir"><h2 class="' + (('dos-h2')) + '">Quel document ouvrir ?</h2><div class="' + (('dos-col')) + '">' + pkb('', 'Patron principal') + docsOf(cp).map(function(d) { return pkb(d.id, d.name); }).join('') + '<button type="button" class="' + (('dos-btn')) + '" data-act="vdocClose">Fermer</button></div></section>';
        $('#viewer').appendChild(pk);
      }
    }
    else if (a === 'vdocClose') { var pk0 = document.getElementById('docPick'); if (pk0) pk0.remove(); }
    else if (a === 'vdoc') {
      var pk1 = document.getElementById('docPick'); if (pk1) pk1.remove();
      var np = S.patterns.find(function(x) { return x.id === (V.pid || V.id); }), nd = b.dataset.doc || '', npj = V.pjId;
      if (np && nd !== (V.docId || '')) { closeViewer(); openViewer(np, npj, nd); }
    }
    else if (a === 'vclose') closeViewer();
    else if (a === 'vdownload') { downloadCurrentPdf(); }
    else if (a === 'vrotl') vRotate(-90);
    else if (a === 'vrotr') vRotate(90);
    else if (a === 'vzoomin') setZoom(V.zoom * 1.25);
    else if (a === 'vzoomout') setZoom(V.zoom / 1.25);
    else if (a === 'vmark') vToolSet('mark');
    else if (a === 'vhl') vToolSet('hl');
    else if (a === 'vsm') vToolSet('sm');
    else if (a === 'pdfNoteClear') { S.pdfNote = ''; var pnt = $('#pdfNoteText'); if (pnt) { pnt.value = ''; pnt.focus(); } }
    else if (a === 'pdfNoteSave') {
      var npr = VRC.pr, ntx = (S.pdfNote || '').trim();
      if (!npr) toast('Ouvrez le PDF depuis un projet en cours pour écrire dans son journal.');
      else if (!ntx) toast('Écrivez une note d’abord.');
      else {
        pjEnsureLog(npr);
        var nctx = noteCtx(npr);
        pjAddEntry(npr, (nctx ? nctx + ' — ' : '') + ntx, []);
        pjTouch(npr); S.pdfNote = ''; saveProjectsQuiet();
        toast('Note ajoutée au journal de « ' + (npr.name || 'ce projet') + ' » ✓');
        returnToPdf();
      }
    }
    else if (a === 'cancel') { if(S.importRunning){S.importStop=true;toast('Arrêt demandé après le fichier actuel.');return;} if (S.ctl) S.ctl.abort(); S.busy = ''; render(); }
    else if (a === 'aiFill' && p) analyze(p);
    else if (a === 'aiRe' && p) analyze(p, { over: true });
    else if (a === 'aiVisual' && p) aiVisual(p);
    else if (a === 'addOpt' && p) {
      patAddOption(p);
      S.open.opts = 1; persist(); render();
    }
    else if (a === 'delOpt' && p) { patRemoveOption(p, b.dataset.i); persist(); render(); }
    else if (a === 'aiPhoto' && p) aiPhoto(p);
    else if (a === 'aiRead' && p) readAndAnalyze(p);
    else if (a === 'delPhoto' && p) {
      var rem = p.photos.splice(+b.dataset.i, 1)[0];
      if (rem && rem.id) patmDiscard(rem.id);
      persist(); render();
    }
    else if (a === 'delAsk') { S.delAsk = true; render(); }
    else if (a === 'delNo') { S.delAsk = false; render(); }
    else if (a === 'delYes' && p) { removePSoft(p); S.tab = 'lib'; S.cur = null; S.delAsk = false; render(); }
    else if (a === 'zip') exportZip();
    else if (a === 'file') {
      var fl = buildFiles();
      downloadBlob(v, fl[v]);
    }
  });

  /* Support clavier Entrée/Espace sur les en-têtes de dossiers pliables */
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && !$('#viewer').hidden) { if(S.pdfToolReturn) returnToPdf(); else closeViewer(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('gh')) {
      e.preventDefault();
      e.target.click();
    }
  });

  /* Glisser-déposer PDF & Photos */
  document.addEventListener('dragover', function(e) {
    var dz = e.target.closest('#pdfDrop, #photoDrop');
    if (dz) { e.preventDefault(); dz.classList.add('dragover'); }
  });
  document.addEventListener('dragleave', function(e) {
    var dz = e.target.closest('#pdfDrop, #photoDrop');
    if (dz && !dz.contains(e.relatedTarget)) dz.classList.remove('dragover');
  });
  document.addEventListener('drop', function(e) {
    var pdfDz = e.target.closest('#pdfDrop');
    if (pdfDz) {
      e.preventDefault(); pdfDz.classList.remove('dragover');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) handleFiles(Array.from(e.dataTransfer.files));
      return;
    }
    var photoDz = e.target.closest('#photoDrop');
    if (photoDz && cur()) {
      e.preventDefault(); photoDz.classList.remove('dragover');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        var imgs = Array.from(e.dataTransfer.files).filter(function(f) { return f.type.indexOf('image/') === 0; });
        if (imgs.length) addPhotos(cur(), imgs, 'modele');
      }
    }
  });

  (function() {
    var sc = $('#vscroll'), ticking = false;
    sc.addEventListener('scroll', function() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function() { ticking = false; pageLabel(); renderVisible(); vposSave(); });
      var rc = $('#vrc'); rc.classList.add('scrolling');
      clearTimeout(rc._t); rc._t = setTimeout(function() { rc.classList.remove('scrolling'); }, 450);
    }, { passive: true });
  })();

  /* préchauffe pdf.js quand le navigateur est au repos (ouverture du PDF plus rapide) */
  window.addEventListener('load', function() {
    setTimeout(function() {
      (window.requestIdleCallback || function(f) { f(); })(function() {
        if (S.patterns.some(function(p) { return p.source && p.source.pdf; })) pdfLib().catch(function() {});
      });
    }, 2500);
  });

  async function restoreAuxiliary() {
    for(var k of ['projects','folders','docs','ideas','boards','grids','scratchpad','ui']) {
      try { var raw=await IDB.get('meta_kv_carnet.'+k); if(raw) { if(k==='docs') docsReplace(JSON.parse(raw)); else if(k==='ideas') ideasReplace(JSON.parse(raw)); else if(k==='boards') boardsReplace(JSON.parse(raw)); else if(k==='grids') gridsReplace(JSON.parse(raw)); else if(k==='projects') projectsReplace(JSON.parse(raw)); else S[k]=JSON.parse(raw); } } catch(e) {console.warn(e);}
    }
  }
  setInterval(function() {if(booted && !S.importRunning && S.patterns.length && document.visibilityState==='visible') safetySnapshot().catch(storageFailure);},300000);
  var booted = false;
  var legacyStatus = 'loading';
  var resolveLegacyReady;
  var legacyReady = new Promise(function(resolve) { resolveLegacyReady = resolve; });

  function legacyClone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function getLegacyStateSnapshot() {
    if (!booted) throw new Error('Le moteur historique n’a pas encore terminé sa restauration.');
    return legacyClone({
      patterns: S.patterns,
      projects: S.projects,
      folders: S.folders,
      docs: S.docs,
      ideas: S.ideas,
      boards: S.boards,
      grids: S.grids,
      scratchpad: S.scratchpad,
      ui: S.ui,
      view: { tab: S.tab, sub: S.sub, toolSub: S.toolSub },
      readyAt: Date.now()
    });
  }
  var legacyBridge = Object.freeze({
    ready: legacyReady,
    get status() { return legacyStatus; },
    getStateSnapshot: getLegacyStateSnapshot,
    refresh: function() {
      if (!booted) throw new Error('Le moteur historique n’est pas encore prêt.');
      render();
      return true;
    },
    notify: function(message) {
      toast(String(message == null ? '' : message));
      return true;
    },
    /* dreamOS 3.4 : demande de ré-appliquer l'apparence (utilisé quand le Theme Manager prend ou rend la main). */
    reapplyAppearance: function() {
      applyAppearance();
      return true;
    }
  });
  Object.defineProperty(window, 'DreamOSLegacy', {
    configurable: false,
    enumerable: true,
    writable: false,
    value: legacyBridge
  });
  document.dispatchEvent(new CustomEvent('dreamos:legacy-script-loaded', {
    detail: { status: legacyStatus }
  }));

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
  IDB.open().catch(function() {}).then(restoreFromMirror).then(function() {
    migrateStages();
    migratePjV32();
    if (S.patterns.length) persist();
    checkStorage();
    setTimeout(function() { var d = dbxGet(); if (dbxOn() && d.auto !== false && (!d.last || Date.now() - d.last > 20 * 3600000)) dbxSoon(8000); }, 3000);
  }).catch(function(error) {
    legacyStatus = 'degraded';
    console.warn('[dreamOS] Restauration legacy partiellement dégradée', error);
  }).finally(function() {
    booted = true;
    if (legacyStatus !== 'degraded') legacyStatus = 'ready';
    applyAppearance();
    syncLockScreen();
    render();
    resolveLegacyReady(Object.freeze({ status: legacyStatus }));
    document.dispatchEvent(new CustomEvent('dreamos:legacy-ready', {
      detail: { status: legacyStatus }
    }));
  });
  setTimeout(function() {
    if (booted) return;
    applyAppearance();
    syncLockScreen();
    render();
  }, 2500);
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener('load', function() { navigator.serviceWorker.register('sw.js').catch(function() {}); });
  }
})();
