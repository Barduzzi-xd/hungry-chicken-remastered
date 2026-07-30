const CACHE = 'hungry-chicken-v9';
const ASSETS = [
  './', './index.html', './css/style.css',
  './js/constants.js', './js/audio.js', './js/input.js',
  './js/storage.js', './js/sprites.js', './js/entities.js',
  './js/renderer.js', './js/scenes.js', './js/game.js', './js/main.js',
  './manifest.json',
  './res/drawable-anydpi/bg.png', './res/drawable-anydpi/egg.png',
  './res/drawable-anydpi/axe.png', './res/drawable-anydpi/turbo.png',
  './res/drawable-anydpi/chicken1.png', './res/drawable-anydpi/chicken2.png', './res/drawable-anydpi/chicken3.png',
  './res/misc/title.png', './res/misc/splash.png',
  './res/misc/lolz.png', './res/misc/putrefaction.png', './res/misc/icon.png',
  './raw/bgm.ogg', './raw/pain.ogg', './raw/positive.ogg', './raw/egg.ogg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(clients.claim());
});
self.addEventListener('fetch', e => {
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && r.url.startsWith('http')) {
        const clone = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
