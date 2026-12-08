(function() {
  'use strict';

  /* ---- Jalon 8.2 : le thème Bliss est le seul rendu (le repli ?bliss=0 est retiré). ---- */
  try { localStorage.removeItem('wp_bliss_preview'); } catch (e) {}
  { ['theme/tokens.css', 'theme/fonts.css', 'theme/components.css'].forEach(function(h) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); }); document.body.classList.add('bliss-preview'); document.documentElement.setAttribute('data-theme', 'bliss'); }
  var DZ_MAP = { btn: 'dos-btn', primary: 'dos-btn--primary', danger: 'dos-btn--danger', small: '', grow: 'dos-grow', 'in': 'dos-input', sub: 'dos-muted', n: 'dos-muted', fl: 'dos-stack', stack: 'dos-col', chip: 'dos-tag', mute: '', num: '',
    'timer-big': 'dos-timer', ro: 'dos-readonly', toggle: 'dos-check', star: 'dos-star', stars: 'dos-stars', rrow: 'dos-ratingrow', rl: 'dos-ratinglabel', pjst: 'dos-statgrid', cvtile: 'dos-cvtile', cvck: 'dos-cvck', cvrow: 'dos-cvrow', cvgrp: 'dos-cvgrp', on: 'dos-on', 'icon-btn': 'dos-btn dos-btn--icon', ccbtn: 'dos-btn dos-colorbtn', cdot: 'dos-cdot', none: 'dos-none', cgrid: 'dos-cgrid', cswatch: 'dos-swatch', cmore: 'dos-swatch--more', yrow: 'dos-yrow', yl: 'dos-yline', yplan: 'dos-yplan', yskein: 'dos-yskein', yinc: 'dos-yinc',
    'pc-top': 'dos-row', 'planned-color': 'dos-plannedcolor', 'planned-colors': 'dos-col', cpal: 'dos-cpal', masonry: 'dos-masonry', 'masonry-sm': 'dos-masonry--sm', pin: 'dos-pin', 'inspo-pin': 'dos-pin--inspo', 'pin-body': 'dos-pin__body', 'pin-x': 'dos-pin__x', 'pj-lk': 'dos-linkbtn', sec: 'dos-disclosure', selbar: 'dos-selbar', 'pin-pick': 'dos-pin__pick', picked: 'dos-pin--picked', empty: 'dos-empty', chips: 'dos-row dos-wrap', note: 'dos-note', info: '', hub: 'dos-toolhub', hubt: 'dos-tooltile', 'prov-card': 'dos-provcard', hint: 'dos-muted', 'ideas-cols': 'dos-ideas', dropzone: 'dos-dropzone', 'import-files': 'dos-col', ai: 'dos-aibadge', core: 'dos-coredot', seg: 'dos-seg dos-seg--wrap', 'blog-post': 'dos-post', 'blog-content': 'dos-postbody', search: 'dos-search', top: 'dos-pagehead dos-row', kc: 'dos-kc', 'kc-disp': 'dos-kc__disp', 'kc-expr': 'dos-kc__expr', 'kc-big': 'dos-kc__big', 'kc-pad': 'dos-kc__pad', 'kc-k': 'dos-kc__key', fn: 'dos-kc__key--fn', op: 'dos-kc__key--op', eq: 'dos-kc__key--eq', 'calc-res': 'dos-result', 'scroll-x': 'dos-scrollbox', ccell: 'dos-gridcell', chunk: 'dos-chunk', pcol: 'dos-colorpick', 'ig-prev': 'dos-igprev',
    patpick: 'dos-patpick', 'patpick-btn': 'dos-patpick__btn', 'patpick-cur': 'dos-patpick__cur', 'patpick-pop': 'dos-patpick__pop', 'patpick-list': 'dos-patpick__list', 'patpick-opt': 'dos-patpick__opt', 'patpick-none': 'dos-patpick__none' };/* @include app-src/theme.js#1 */
  /* Bibliothèques lourdes chargées seulement au premier usage */
  var LIB_PDF = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var LIB_ZIP = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
  var LIB_SRI = {};
  LIB_SRI[LIB_PDF] = 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e';
  LIB_SRI[LIB_ZIP] = 'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG';
  var libP = {};/* @include app-src/storage.js#1 *//* @include app-src/pdf-reader.js#1 */
  /* Polices standard + CMaps : sans eux, le texte de nombreux PDF reste invisible */
  var PDFJS_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';/* @include app-src/pdf-reader.js#2 *//* @include app-src/settings.js#1 */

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
      model: 'gemini-2.5-flash',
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
  var blobUrls = new Map();/* @include app-src/storage.js#2 */

  /* Les médias stockés en IndexedDB ne sont lus qu'à l'approche de l'écran.
     Cela évite de charger toutes les photos d'une longue bibliothèque à chaque rendu. */
  var observedBlobImages = new WeakSet();/* @include app-src/storage.js#3 */
  var blobImageObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      blobImageObserver.unobserve(entry.target);
      hydrateBlobImage(entry.target);
    });
  }, { rootMargin: '360px 0px' }) : null;/* @include app-src/storage.js#4 */

  /* ============ Schéma des données Patrons ============ */
  var SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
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
        { k: 'sizes', l: 'Tailles proposées', t: 'multi', o: SIZES, core: 1 },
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
      gemini: 'gemini-2.5-flash',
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
    docSearch: false,
    ig: { url: '', title: '', busy: false, err: '', blob: null, objUrl: '', src: '', picker: null, direct: '', saved: false },
    igCfg: Object.assign({ endpoint: '', key: '' }, load('carnet.igApi', {})),
    collapsedGroups: load('carnet.collapsed', {}),
    fStatus: 'all',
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
    r3: Object.assign({ sts: '', rows: '', per: '10', cm: '', nSts: '', nRows: '' }, load('carnet.r3', {})),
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

  if (!S.pwHash) S.unlocked = true;

  /* Réglages (Jalon 4.9a) : module engagé → il écrit lui-même les réglages et le fond d'écran wp_* ; sinon code d'origine. */
  function setHost() { var h = window.DreamOSSettingsHost; return h && h.enabled ? h : null; }
  function setKeep(key, value) { var h = setHost(); if (h && h.store) h.store.persist(key, value, keep); else keep(key, value); }
  function setWpNewId() { var h = setHost(); if (h && h.media) return h.media.newId(uid); return 'wp_' + uid(); }
  function setWpPut(id, blob) { var h = setHost(); if (h && h.media) return h.media.put(id, blob, saveBlob); return saveBlob(id, blob); }
  function setWpDiscard(id) { var h = setHost(); if (h && h.media) h.media.discard(id, function(x) { IDB.del(x); }); else IDB.del(id); }/* @include app-src/security.js#1 *//* @include app-src/settings.js#2 *//* @include app-src/storage.js#5 */
  var uiT = null;/* @include app-src/storage.js#6 *//* @include app-src/docs.js#1 *//* @include app-src/storage.js#7 *//* @include app-src/docs.js#2 *//* @include app-src/ideas.js#1 *//* @include app-src/storage.js#8 *//* @include app-src/ideas.js#2 *//* @include app-src/downloads.js#1 *//* @include app-src/tools.js#1 *//* @include app-src/storage.js#9 *//* @include app-src/tools.js#2 *//* @include app-src/ai.js#1 */

  var thumbTried = {}, thumbQ = false;
  var V = { id: null, pdf: null, zoom: 1, pages: [], running: false, again: false };
  var pdfs = new Map(), procCache = new Map(), saveTimers = {};/* @include app-src/theme.js#2 */
  applyAppearance();

  /* ============ Verrou de l'application (PBKDF2 + sel) ============
     C'est un verrou d'affichage : il masque l'application, il ne chiffre pas les données. */
  var PW_ITER = 600000, PW_MIN = 4, PW_FAIL_KEY = 'carnet.pwFail';/* @include app-src/security.js#2 *//* @include app-src/settings.js#3 *//* @include app-src/security.js#3 *//* @include app-src/storage.js#10 *//* @include app-src/security.js#4 */

  var unlockBusy = false;/* @include app-src/security.js#5 */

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

  var tt;/* @include app-src/ui.js#1 */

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
  };/* @include app-src/theme.js#3 */
  var patJson = {}, allDirty = true, mirrorT = null, mirrorStr = null;/* @include app-src/storage.js#11 */
  var persistTimer = null;/* @include app-src/storage.js#12 */
  window.addEventListener('pagehide', persistFlush);
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') persistFlush(); });
  var durableQueue = Promise.resolve(), storageAlertAt = 0;/* @include app-src/storage.js#13 *//* @include app-src/settings.js#4 *//* @include app-src/storage.js#14 */
  /* ===== Fenêtres intégrées (remplacent prompt / confirm du navigateur) ===== */
  var DLG = null;/* @include app-src/ui.js#2 */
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
  }, true);/* @include app-src/ideas.js#3 */

  /* ===== Suppressions annulables ===== */
  var pend = null, pendT = null;/* @include app-src/storage.js#15 *//* @include app-src/tools.js#3 *//* @include app-src/patterns.js#1 *//* @include app-src/storage.js#16 */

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
  ];/* @include app-src/patterns.js#2 *//* @include app-src/storage.js#17 *//* @include app-src/patterns.js#3 *//* @include app-src/docs.js#3 *//* @include app-src/patterns.js#4 */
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
  }/* @include app-src/pdf-reader.js#3 *//* @include app-src/storage.js#18 *//* @include app-src/patterns.js#5 *//* @include app-src/settings.js#5 *//* @include app-src/ai.js#2 *//* @include app-src/patterns.js#6 */

  var GARMENT_RE = [
    [/cardigan|gilet\b/i, 'Cardigan'], [/sweater|pullover|jumper|\bpull\b/i, 'Pull'],
    [/\b(?:hat|beanie|bonnet)\b/i, 'Bonnet'], [/scarf|snood|[eé]charpe|cowl/i, 'Écharpe / snood'],
    [/shawl|ch[aâ]le/i, 'Châle'], [/\bsocks?\b|chaussettes/i, 'Chaussettes'],
    [/mittens?|gloves?|mitaines|gants/i, 'Mitaines / gants'], [/blanket|couverture|plaid/i, 'Couverture'],
    [/\bdress\b|\brobe\b/i, 'Robe'], [/\bskirt\b|\bjupe\b/i, 'Jupe'],
    [/\b(?:trousers?|pants?|shorts?)\b|\bpantalon(?:s)?\b|\bshort\b/i, 'Pantalon / short'],
    [/\b(?:tank|top|d[eé]bardeur)\b/i, 'Top / débardeur'], [/\bvest\b/i, 'Gilet sans manches'],
    [/\bbag\b|\bsac\b/i, 'Sac']
  ];/* @include app-src/patterns.js#7 */

  /* ============ Projets ============ */
  var PJ_STAGES = [['attente', 'En attente'], ['wip', 'WIP'], ['termine', 'Terminés']];
  var PJ_ONE = { attente: 'En attente', wip: 'WIP', termine: 'Terminé' };
  var pjTimer = null;/* @include app-src/projects.js#1 *//* @include app-src/storage.js#19 *//* @include app-src/projects.js#2 *//* @include app-src/storage.js#20 */
  window.addEventListener('pagehide', function() { if (pjTimer) { clearTimeout(pjTimer); pjTimer = null; saveProjects(); } });/* @include app-src/projects.js#3 *//* @include app-src/patterns.js#8 *//* @include app-src/projects.js#4 *//* @include app-src/storage.js#21 *//* @include app-src/projects.js#5 */
  var pjListLen = 0;/* @include app-src/projects.js#6 */
  /* ===== v32 : journal daté, fils multiples, statistiques configurables ===== */
  var PJ_STATS = [
    ['days', 'Jours depuis le début (ou date de fin)'],
    ['time', 'Temps tricoté au total'],
    ['rows', 'Rangs comptés'],
    ['skeins', 'Pelotes utilisées (bouton 🧶 à côté de chaque fil)']
  ];/* @include app-src/projects.js#7 */
  function fmtEntryDate(ts) {
    var pjx = projHost(); if (pjx) return pjx.engine.fmtEntryDate(ts);
    var d = new Date(ts);
    return d.toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' });
  }/* @include app-src/projects.js#8 *//* @include app-src/storage.js#22 */
  var SIZES_STD = [
    ['Adulte', ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL']],
    ['Enfant / bébé', ['Naissance', '1 mois', '3 mois', '6 mois', '12 mois', '18 mois', '2 ans', '3 ans', '4 ans', '6 ans', '8 ans', '10 ans', '12 ans', '14 ans']],
    ['Autre', ['Taille unique', 'Sur mesure']]
  ];/* @include app-src/projects.js#9 */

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
  function islandAnimal() { var id = islandCfg().animal; return ISLAND_ANIMALS.find(function(x) { return x.id === id; }) || ISLAND_ANIMALS[0]; }/* @include app-src/projects.js#10 */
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
  }/* @include app-src/projects.js#11 */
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
    return '<div class="card stack" style="gap:8px"><div class="row"><h3 class="grow">Pourquoi sur l’île ?</h3>' +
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
    return '<div class="note info" style="margin-bottom:12px"><div class="grow">' + t + ' Retrouve-' + (fresh.length === 1 ? 'le' : 'les') + ' dans le dossier « WIP island ».</div><button class="btn small" data-act="islandAck">OK</button></div>';
  }
  function localInput(ts) {
    var d = new Date(ts), p = function(n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }/* @include app-src/projects.js#12 *//* @include app-src/tools.js#4 *//* @include app-src/projects.js#13 */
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
  var NEEDLES = ['2 mm', '2.25 mm', '2.5 mm', '2.75 mm', '3 mm', '3.25 mm', '3.5 mm', '3.75 mm', '4 mm', '4.5 mm', '5 mm', '5.5 mm', '6 mm', '6.5 mm', '7 mm', '8 mm', '9 mm', '10 mm', '12 mm', '15 mm'];/* @include app-src/projects.js#14 */
  /* ===== Projets terminés : infos figées + notes en étoiles ===== */
  var RATING_KEYS = [
    ['pattern', 'Le patron', 'Clair, agréable à suivre'],
    ['yarn', 'Le fil', 'Toucher, rendu, tenue'],
    ['result', 'Le résultat final', 'Est-ce que j’adore le tricot fini ?'],
    ['fit', 'La coupe / la taille', 'Va-t-il bien ?'],
    ['comfort', 'Le confort au porté', 'Je le mets souvent ?'],
    ['difficulty', 'La difficulté ressentie', '1 = facile, 5 = très difficile']
  ];/* @include app-src/projects.js#15 */

  /* ===== Couleurs de fil : on choisit au lieu d'écrire ===== */
  var YARN_COLORS = [
    ['Blanc', '#ffffff'], ['Écru', '#f1e9d8'], ['Crème', '#f7ecc9'], ['Beige', '#d9c3a0'], ['Camel', '#b98a55'], ['Marron', '#7b5233'], ['Chocolat', '#4b3022'],
    ['Gris perle', '#cfd3d6'], ['Gris', '#8c9096'], ['Anthracite', '#3d4147'], ['Noir', '#1a1a1a'],
    ['Rose pâle', '#f5d3dc'], ['Rose poudré', '#e3a9b8'], ['Rose vif', '#e0507f'], ['Fuchsia', '#b8236b'], ['Corail', '#ee7d6b'], ['Rouge', '#c62d2d'], ['Bordeaux', '#7a1f2e'],
    ['Orange', '#ec8a2d'], ['Moutarde', '#d6a21f'], ['Jaune', '#f2d43c'],
    ['Vert menthe', '#b9e0c4'], ['Vert sauge', '#9fb59a'], ['Vert', '#4f9a5a'], ['Vert sapin', '#25523b'], ['Kaki', '#7a7a45'],
    ['Turquoise', '#3fb5b0'], ['Bleu ciel', '#a9d2ee'], ['Bleu', '#3d78c4'], ['Bleu marine', '#1f2f5c'],
    ['Lavande', '#c4b2e0'], ['Violet', '#7a4fa8'], ['Prune', '#52284f']
  ];/* @include app-src/theme.js#4 *//* @include app-src/ideas.js#4 *//* @include app-src/projects.js#16 *//* @include app-src/patterns.js#9 *//* @include app-src/projects.js#17 *//* @include app-src/storage.js#23 */

  var STAGES = [['attente', 'En attente'], ['wip', 'WIP'], ['termine', 'Terminés']];
  var STAGE_ONE = { attente: 'En attente', wip: 'WIP', termine: 'Terminé' };/* @include app-src/projects.js#18 *//* @include app-src/ai.js#3 *//* @include app-src/projects.js#19 *//* @include app-src/patterns.js#10 */

  /* ============ Doublons ============ */
  var D = null;/* @include app-src/patterns.js#11 */

  function gkey(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }/* @include app-src/patterns.js#12 *//* @include app-src/theme.js#5 *//* @include app-src/tools.js#5 *//* @include app-src/theme.js#6 *//* @include app-src/patterns.js#13 *//* @include app-src/theme.js#7 *//* @include app-src/patterns.js#14 *//* @include app-src/projects.js#20 *//* @include app-src/settings.js#6 *//* @include app-src/patterns.js#15 *//* @include app-src/ai.js#4 */

  function sig() {
    if (!S.ctl || S.ctl.signal.aborted) S.ctl = new AbortController();
    return S.ctl.signal;
  }/* @include app-src/patterns.js#16 *//* @include app-src/pdf-reader.js#4 *//* @include app-src/ai.js#5 *//* @include app-src/patterns.js#17 *//* @include app-src/pdf-reader.js#5 *//* @include app-src/patterns.js#18 *//* @include app-src/pdf-reader.js#6 *//* @include app-src/projects.js#21 *//* @include app-src/pdf-reader.js#7 */

  /* ===== Compteur de rangs sur le PDF ===== */
  var VRC = { pr: null, t: null, x: 0, y: 0, drag: false, arm: 0, st: null };/* @include app-src/pdf-reader.js#8 *//* @include app-src/security.js#6 *//* @include app-src/settings.js#7 */
  var SHEET = { mode: '', snap: 'half', page: 1 };/* @include app-src/pdf-reader.js#9 *//* @include app-src/ui.js#3 *//* @include app-src/pdf-reader.js#10 *//* @include app-src/ui.js#4 */
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', sheetKeyboard); window.visualViewport.addEventListener('scroll', sheetKeyboard); }/* @include app-src/pdf-reader.js#11 *//* @include app-src/projects.js#22 *//* @include app-src/pdf-reader.js#12 */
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
  })();/* @include app-src/pdf-reader.js#13 */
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
  }/* @include app-src/pdf-reader.js#14 */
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
  var WL = null;/* @include app-src/pdf-reader.js#15 */
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'visible' && V.pdf) vWake(true); });/* @include app-src/pdf-reader.js#16 */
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
  });/* @include app-src/pdf-reader.js#17 */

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
  function selected() { return S.patterns.filter(function(p) { return !S.exp.valid || p.status === 'validé'; }); }/* @include app-src/settings.js#8 *//* @include app-src/patterns.js#19 *//* @include app-src/settings.js#9 */
  var backupRunning=false, backupArtifact=null;
  var ZIP_CRC_TABLE=(function(){var a=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;a[n]=c>>>0;}return a;})();/* @include app-src/settings.js#10 */
  var BACKUP_PART_BYTES = 200 * 1048576; /* taille max d'une partie du ZIP (200 Mo) */
  var BACKUP_LABELS = {pdf_:'PDF',img_:'photos',th_:'miniatures',docm_:'médias doc',pjc_:'photos projets',pjp_:'photos projets',pja_:'notes vocales',wall_:'fonds',idea_:'idées',inspo_:'inspiration'};/* @include app-src/pdf-reader.js#18 *//* @include app-src/settings.js#11 *//* @include app-src/tools.js#6 *//* @include app-src/patterns.js#20 *//* @include app-src/tools.js#7 */

  /* ---- Outil : patron sur mesure depuis une photo ---- */
  function even(n) { return Math.round(n / 2) * 2; }/* @include app-src/tools.js#8 */

  /* ---- Outil : grilles de points ---- */
  var CHART_TOOLS = {
    color: [['Fond', '#ffffff'], ['Principal', '#b45309'], ['Contraste', '#1c1917'], ['Accent', '#d97706']],
    lace: [['Endroit', '|'], ['Envers', '-'], ['Jeté', '○'], ['2 m. ens.', '/'], ['Surjet', '\\']],
    cables: [['Endroit', '|'], ['Envers', '-'], ['Torsade G', '⋔'], ['Torsade D', '⋍']]
  };/* @include app-src/tools.js#9 */
  var MODE_NAMES = { color: 'Couleurs', lace: 'Dentelle', cables: 'Torsades' };/* @include app-src/tools.js#10 */

  var TOOLS = [
    ['eb', 'À partir d\'une ébauche', 'Composez votre pull (construction, col, côtes, laine) et obtenez le patron.'],
    ['sr', 'Rangs raccourcis', 'Calculez les rangs raccourcis pour les épaules, le dos ou le col.'],
    ['gauge', 'Convertisseur d\'échantillon', 'Adaptez un patron à votre échantillon.'],
    ['rag', 'Depuis une photo', 'Montage et rangs sur mesure à partir d\'une photo d\'inspiration.'],
    ['r3', 'Règle de 3', 'Entrez une gauge : convertissez des cm en mailles ou rangs, et inversement.'],
    ['chart', 'Grilles de points', 'Dessinez des diagrammes : jacquard, dentelle, torsades.'],
    ['ig', 'Télécharger une vidéo (Cobalt)', 'Liens des plateformes prises en charge par votre serveur ; enregistrement sur l’appareil ou dans le Journal.'],
    ['calc', 'Calculatrice', 'Additions, pourcentages et calculs rapides, aux couleurs de votre thème.']
  ];/* @include app-src/downloads.js#2 *//* @include app-src/tools.js#11 */
  document.addEventListener('keydown', function(e) {
    if (S.toolSub !== 'calc' || !document.getElementById('kcRes') || DLG) return;
    var t = e.target; if (t && /^(input|textarea|select)$/i.test(t.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var map = { '*': '×', '/': '÷', '-': '−', ',': '.', 'Enter': '=', Backspace: 'DEL', Escape: 'AC', Delete: 'AC' };
    var k = map[e.key] || e.key;
    if (/^[0-9.+%=]$|^[×÷−]$|^(DEL|AC)$/.test(k)) { e.preventDefault(); kcKey(k); }
  });

  var TOOL_ICO = { eb: 'image', sr: 'triangle', gauge: 'ruler', rag: 'image', r3: 'divide', chart: 'grid', ig: 'video', calc: 'calc' };/* @include app-src/tools.js#12 *//* @include app-src/docs.js#4 *//* @include app-src/patterns.js#21 *//* @include app-src/theme.js#8 *//* @include app-src/patterns.js#22 *//* @include app-src/ideas.js#5 */

  /* ===== Plein écran : glisser pour changer de photo, pincer pour zoomer ===== */
  var LB = { ids: [], i: 0, s: 1, x: 0, y: 0, ptrs: new Map(), g: null, lastTap: 0, tok: 0 };/* @include app-src/pdf-reader.js#19 */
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
  })();/* @include app-src/ideas.js#6 */

  /* ============ Onglet Réglages (Apparence, Police, Fond d'écran, Sécurité, Multi-IA, Export) ============ */
  var THEMES = [['bliss', 'Rose Pixel'], ['baroque', 'Baroque'], ['aero', 'Frutiger Aero'], ['pearl', 'Ethereal'], ['ethereal', 'Ethereal nuit'], ['circus', 'Circus'], ['backrooms', 'Backrooms'], ['gothic', 'Gothic']];
/* @include app-src/settings.js#12 *//* @include app-src/storage.js#24 *//* @include app-src/patterns.js#23 *//* @include app-src/theme.js#9 *//* @include app-src/ui.js#5 *//* @include app-src/patterns.js#24 *//* @include app-src/settings.js#13 *//* @include app-src/patterns.js#25 *//* @include app-src/settings.js#14 *//* @include app-src/patterns.js#26 *//* @include app-src/tools.js#13 *//* @include app-src/settings.js#15 *//* @include app-src/pdf-reader.js#20 *//* @include app-src/docs.js#5 *//* @include app-src/pdf-reader.js#21 *//* @include app-src/patterns.js#27 */

  var lastView = '';
  var lastTabs = '';
  function render() {
    if (S.pwHash && !S.unlocked) {
      syncLockScreen();
      return;
    }
    var vk = S.tab + '|' + S.sub + '|' + S.curProj + '|' + S.cur + '|' + S.toolSub, sy = vk === lastView ? window.scrollY : 0;
    var a = document.activeElement, keepId = a && a.id && /^(q|title|rawText|pasteText|pasteTitle|newFolder|renameIn|scratchpad|docTitle|docBody|docQ|toolQ|igUrl|igTitle|ideaTitle|ideaNote|pjDraft|pjNotes)$/.test(a.id) ? a.id : null;
    var h = '';
    if (S.tab === 'home') h = viewHome();
    else if (S.tab === 'write') h = viewWrite();
    else if (S.tab === 'lib') h = KX.historyView === 'patterns' ? viewArchiveHistory('patterns') : atelierSw() + viewLib();
    else if (S.tab === 'add') h = viewAdd();
    else if (S.tab === 'det') h = viewDet();
    else if (S.tab === 'pj') h = atelierSw() + viewPj();
    else if (S.tab === 'pjd') h = viewPjd();
    else if (S.tab === 'find') h = viewFind();
    else if (S.tab === 'fav') h = viewFav();
    else if (S.tab === 'wish') h = viewWish();
    else if (S.tab === 'calc') h = viewTools();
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
    if (sy) window.scrollTo(0, sy);
    if (keepId) {
      var e = document.getElementById(keepId);
      if (e) e.focus();
    }
    resolveLazyMedia();
    if (S.tab === 'find' && !S.fq) { var gq0 = $('#gq'); if (gq0) gq0.focus(); }
    if (S.tab === 'lib') queueThumbs();
  }/* @include app-src/ui.js#6 */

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
    if (t.id === 'q') { S.q = t.value; $('#list').innerHTML = listHtml(); resolveLazyMedia(); return; }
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
      if (t.tagName === 'SELECT') render(); else patchFrom(viewToolShortRows(), 'srRes');
      return;
    }

    if (t.dataset.tn !== undefined) { S.tnPj = t.value; return; }

    /* Règle de 3 */
    if (t.dataset.r3 !== undefined) {
      S.r3[t.dataset.r3] = t.value; toolsSave('carnet.r3', S.r3);
      var r3v = viewToolR3(); patchFrom(r3v, 'r3A'); patchFrom(r3v, 'r3B');
      return;
    }

    /* Convertisseur d'échantillon */
    if (t.dataset.gc) {
      S.gaugeCalc[t.dataset.gc] = t.value;
      if (t.tagName === 'SELECT') render(); else patchFrom(viewToolGauge(), 'gcRes');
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
    if (t.id === 'bulkTag') { S.bulkTag = t.value; return; }
    if (t.dataset.ideafilter) { S.ideaTag = t.value; render(); return; }
    if (t.dataset.aikey || t.dataset.aiurl) { render(); return; }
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
    if (t.id === 'pjPhotos' && t.files && t.files.length) {
      var pj3 = curPj(), pfs = Array.from(t.files); t.value = '';
      if (pj3) {
        S.busy = 'Enregistrement des photos…'; render();
        var ids = [];
        for (var pi = 0; pi < pfs.length; pi++) {
          try { var pb = await shrink(pfs[pi], 1600), pid = pjmNewId('pjp_'); await pjmSave(pid, pb); ids.push(pid); } catch (er2) {}
        }
        if (ids.length) {
          await pjAudAttach(pjAddEntry(pj3, S.pjDraft.trim(), ids));
          S.pjDraft = ''; saveProjects();
          toast(ids.length + ' photo(s) ajoutée(s).');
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
      S.tab = v; S.delAsk = false; KX.historyView = ''; if (v === 'calc') S.toolSub = ''; if (v === 'lib') KX.sortOn = !!load('carnet.archiveBureau.patterns.active', false); if (v === 'idea') KX.pinSortOn = !!load('carnet.archiveBureau.pins.active', false); render(); window.scrollTo(0, 0);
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
    else if (a === 'toolSub') { S.toolSub = v; if (v && TOOLS.some(function(t) { return t[0] === v; })) { S.toolRecent = [v].concat(S.toolRecent.filter(function(x) { return x !== v; })).slice(0, 3); setKeep('carnet.toolRecent', S.toolRecent); } render(); }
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
    else if (a === 'pjStage') { S.pjIsland = false; S.pjStage = v; pjSettingSave('carnet.pjStage', v); render(); }
    else if (a === 'tmToggle') { var tmp = S.projects.find(function(x) { return x.id === (b.dataset.id || S.curProj); }); if (tmp) tmToggle(tmp); }
    else if (a === 'tmReset') { var tmr = curPj(); if (tmr) { pjResetTimer(tmr); saveProjects(); render(); } }
    else if (a === 'tmLog') {
      var tml = curPj();
      if (tml) { var tms2 = tmMs(tml); if (tms2 < 1000) toast('Le chronomètre est à zéro.'); else { pjAddTimeEntry(tml, tms2, 'Temps tricoté : ' + tmFmt(tms2)); saveProjects(); render(); toast('Temps ajouté au journal.'); } }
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
    else if (a === 'pjSize') { var pz = curPj(); if (pz && pjStageOf(pz) !== 'termine') { pjSetField(pz, 'size', pz.size === v ? '' : v); saveProjects(); render(); } }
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
    else if (a === 'pjEditEntry') { S.pjEdit = b.dataset.id; S.pjDelEntry = null; render(); }
    else if (a === 'pjEditCancel') { S.pjEdit = null; render(); }
    else if (a === 'pjEditSave') {
      var epr = curPj(), een = epr && (epr.log || []).find(function(x) { return x.id === b.dataset.id; });
      if (een) {
        var etx = ($('#pjEditText') ? $('#pjEditText').value : '').trim(), ets = new Date($('#pjEditTs') ? $('#pjEditTs').value : '').getTime();
        if (!etx && !(een.photos || []).length) toast('Écrivez un texte, ou supprimez l\'entrée.');
        else {
          een.text = etx;
          if (!isNaN(ets)) een.ts = ets;
          epr.log.sort(function(x, y) { return (y.ts || 0) - (x.ts || 0); });
          S.pjEdit = null; saveProjects(); render(); toast('Entrée modifiée ✓');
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
    else if (a === 'docSearch') {
      S.docSearch = !S.docSearch; if (!S.docSearch) S.docQ = '';
      render();
      if (S.docSearch) { var dqi = $('#docQ'); if (dqi) dqi.focus(); }
    }
    else if (a === 'docToggleEditor') { S.docEditorOpen = !S.docEditorOpen; render(); }
    else if (a === 'docSave') {
      var d = S.docDraft, dcx = docHost();
      if (dcx ? dcx.engine.draftIsEmpty(d) : (!d.title.trim() && !d.content.trim() && !d.media.length)) { toast('Ajoutez un titre, du texte ou une vidéo.'); return; }
      docsAdd(dcx ? dcx.engine.buildPost(d, uid(), Date.now()) : { id: uid(), title: d.title.trim() || 'Article sans titre', category: d.category, content: d.content, media: d.media, created: Date.now() });
      S.docDraft = dcx ? dcx.engine.emptyDraft() : { title: '', category: 'Technique', content: '', media: [] };
      S.docEditorOpen = false;
      render();
      toast('Article publié !');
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
    else if (a === 'resetFilters') { S.q = ''; S.fStatus = 'all'; S.fDiff = 'all'; S.fStage = 'all'; render(); }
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
      if (f.k === 'sizes') arr.sort(function(x, y) { return SIZES.indexOf(x) - SIZES.indexOf(y); });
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
  });/* @include app-src/settings.js#16 */
  setInterval(function() {if(booted && !S.importRunning && S.patterns.length && document.visibilityState==='visible') safetySnapshot().catch(storageFailure);},300000);
  var booted = false;
  var legacyStatus = 'loading';
  var resolveLegacyReady;
  var legacyReady = new Promise(function(resolve) { resolveLegacyReady = resolve; });/* @include app-src/storage.js#25 */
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
  }));/* @include app-src/settings.js#17 */
  IDB.open().catch(function() {}).then(restoreFromMirror).then(function() {
    migrateStages();
    migratePjV32();
    if (S.patterns.length) persist();
    checkStorage();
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
