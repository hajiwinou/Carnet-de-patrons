/* Service worker : permet d'ouvrir l'atelier sans connexion */
var CACHE = 'atelier-tricot-v140';
var CDN = [
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
];
/* Fichiers du site, mis en cache dès l'installation pour le mode hors-ligne */
var LOCAL = [
  './',
  'index.html',
  'styles.css',
  'styles-late.css',
  'app.js',
  'tool-ebauche.js',
  'nouveautes.json',
  'app-late.js',
  'dreamOS/bootstrap.js',
  'dreamOS/event-bus.js',
  'dreamOS/service-registry.js',
  'dreamOS/storage-manager.js',
  'dreamOS/media-manager.js',
  'dreamOS/backup-manager.js',
  'dreamOS/ai/ai-manager.js',
  'dreamOS/ai/providers.js',
  'dreamOS/ai/ai-errors.js',
  'dreamOS/ai/index.js',
  'dreamOS/ai/adapters/gemini.js',
  'dreamOS/ai/adapters/openai-compatible.js',
  'dreamOS/notifications/notification-manager.js',
  'dreamOS/dialogs/dialog-manager.js',
  'dreamOS/legacy-adapter.js',
  'dreamOS/core/stable-ids.js',
  'dreamOS/modules/module-registry.js',
  'dreamOS/modules/manifest.js',
  'dreamOS/theme/theme-engine.js',
  'dreamOS/theme/theme-manager.js',
  'dreamOS/theme/theme-host.js',
  'dreamOS/patterns/patterns-engine.js',
  'dreamOS/patterns/patterns-host.js',
  'dreamOS/patterns/patterns-store.js',
  'dreamOS/patterns/patterns-media.js',
  'dreamOS/patterns/patterns-commands.js',
  'dreamOS/projects/projects-engine.js',
  'dreamOS/projects/projects-host.js',
  'dreamOS/projects/projects-store.js',
  'dreamOS/projects/projects-media.js',
  'dreamOS/projects/projects-commands.js',
  'dreamOS/pdf-reader/pdf-reader-engine.js',
  'dreamOS/pdf-reader/pdf-reader-host.js',
  'dreamOS/settings/settings-host.js',
  'dreamOS/settings/settings-store.js',
  'dreamOS/settings/settings-media.js',
  'dreamOS/settings/settings-commands.js',
  'dreamOS/pdf-reader/pdf-reader-store.js',
  'dreamOS/pdf-reader/pdf-reader-commands.js',
  'dreamOS/documentation/documentation-engine.js',
  'dreamOS/documentation/documentation-host.js',
  'dreamOS/documentation/documentation-store.js',
  'dreamOS/documentation/documentation-media.js',
  'dreamOS/library/library-store.js',
  'dreamOS/library/library-media.js',
  'dreamOS/tools/tools-store.js',
  'dreamOS/downloads/downloads-store.js',
  'dreamOS/downloads/cobalt-client.js',
  'dreamOS/downloads/downloads-host.js',
  'dreamOS/search/search-manager.js',
  'dreamOS/library/pins.js',
  'dreamOS/library/library-host.js',
  'dreamOS/tools/stopwatch.js',
  'dreamOS/tools/row-counter.js',
  'dreamOS/tools/tools-host.js',
  'dreamOS/modules/action-map.js',
  'dreamOS/modules/action-router.js',
  'theme/tokens.css',
  'theme/components.css',
  'theme/fonts.css',
  'fonts/PixelifySans-Medium.ttf',
  'fonts/PixelifySans-SemiBold.ttf',
  'fonts/DMSans-Variable.ttf',
  'icones/icones-sprite.svg',
  'icones/themes/sprite-baroque.svg',
  'icones/themes/sprite-aero.svg',
  'icones/themes/sprite-ethereal.svg',
  'icones/themes/sprite-circus.svg',
  'icones/themes/sprite-pearl.svg',
  'icones/themes/sprite-backrooms.svg',
  'icones/themes/sprite-gothic.svg',
  'assets/wish/c01.jpg',
  'assets/wish/c02.jpg',
  'assets/wish/c03.jpg',
  'assets/wish/c04.jpg',
  'assets/wish/c05.jpg',
  'assets/wish/c06.jpg',
  'assets/wish/c07.jpg',
  'assets/wish/c08.jpg',
  'assets/wish/c09.jpg',
  'assets/wish/c10.jpg',
  'assets/wish/c11.jpg',
  'assets/wish/c12.jpg',
  'assets/wish/c13.jpg',
  'assets/wish/c14.jpg',
  'assets/wish/c15.jpg',
  'assets/wish/c16.jpg',
  'assets/wish/c17.jpg',
  'assets/wish/c18.jpg',
  'assets/wish/c19.jpg',
  'assets/wish/cwb.jpg',
  'assets/icons/bookmark.png',
  'assets/icons/calculator.png',
  'assets/icons/camera.png',
  'assets/icons/cat_bag.png',
  'assets/icons/cat_beanie.png',
  'assets/icons/cat_blanket.png',
  'assets/icons/cat_cardigan.png',
  'assets/icons/cat_dress.png',
  'assets/icons/cat_mittens.png',
  'assets/icons/cat_other.png',
  'assets/icons/cat_pants.png',
  'assets/icons/cat_pull.png',
  'assets/icons/cat_scarf.png',
  'assets/icons/cat_shawl.png',
  'assets/icons/cat_skirt.png',
  'assets/icons/cat_socks.png',
  'assets/icons/cat_top.png',
  'assets/icons/cat_vest.png',
  'assets/icons/chart.png',
  'assets/icons/cloud.png',
  'assets/icons/computer.png',
  'assets/icons/folder.png',
  'assets/icons/folder_pixel.png',
  'assets/icons/notebook.png',
  'assets/icons/palette.png',
  'assets/icons/pdf.png',
  'assets/icons/photo.png',
  'assets/icons/recycle.png',
  'assets/icons/search.png',
  'assets/icons/settings.png',
  'assets/icons/sweater.png',
  'assets/icons/yarn.png',
  'assets/island/chat.webp',
  'assets/island/chenille.webp',
  'assets/island/chien.webp',
  'assets/island/etoile.webp',
  'assets/island/mouton.webp',
  'assets/island/narval.webp',
  'assets/island/poulpe.webp',
  'assets/island/tortue.webp',
  'assets/island/tortue2.webp'
];
self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c) {
    return Promise.all(CDN.concat(LOCAL).map(function(u) { return c.add(u).catch(function() {}); }));
  }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(ks) {
    return Promise.all(ks.filter(function(k) { return k !== CACHE; }).map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  var isCdn = CDN.indexOf(r.url) >= 0;
  if (u.origin !== location.origin && !isCdn) return;
  if (isCdn) {
    e.respondWith(caches.match(r.url).then(function(m) { return m || fetch(r); }));
    return;
  }
  e.respondWith(fetch(r).then(function(res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function(c) { c.put(r, cp); }); }
    return res;
  }).catch(function() { return caches.match(r, { ignoreSearch: true }); }));
});
