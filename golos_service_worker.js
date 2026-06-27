'use strict';

// Увеличивайте версию при обновлении приложения или аудиофайлов.
const CACHE_VERSION = '4';
const CACHE_NAME = 'golos-offline-v' + CACHE_VERSION;

function assetUrl(relativePath) {
  return new URL(relativePath, self.location).href;
}

const CORE_ASSETS = [
  'index.html',
  '404.html',
  'manifest.json',
  'flutter_bootstrap.js',
  'flutter.js',
  'main.dart.js',
  'favicon.png',
  'icons/Icon-192.png',
  'icons/Icon-512.png',
  'icons/Icon-maskable-192.png',
  'icons/Icon-maskable-512.png',
  'assets/AssetManifest.bin',
  'assets/AssetManifest.bin.json',
  'assets/FontManifest.json',
  'assets/fonts/MaterialIcons-Regular.otf',
  'assets/assets/fonts/Roboto-Regular.ttf',
  'assets/assets/fonts/Roboto-Bold.ttf',
  'assets/shaders/ink_sparkle.frag',
  'assets/shaders/stretch_effect.frag',
  'canvaskit/canvaskit.js',
  'canvaskit/canvaskit.wasm',
];

const AUDIO_ASSETS = [
  'assets/assets/audio/i_want_to_drink.wav',
  'assets/assets/audio/i_want_to_eat.wav',
  'assets/assets/audio/i_want_to_wc.wav',
  'assets/assets/audio/im_tired_want_sleep.wav',
  'assets/assets/audio/i_have_pain.wav',
  'assets/assets/audio/call_doctor.wav',
  'assets/assets/audio/call_relatives.wav',
  'assets/assets/audio/help_sit.wav',
  'assets/assets/audio/help_stand.wav',
  'assets/assets/audio/cucumber_tomates.wav',
  'assets/assets/audio/did_cut_grass.wav',
  'assets/assets/audio/when_back_from_work.wav',
  'assets/assets/audio/when_go_to_village.wav',
  'assets/assets/audio/thanks.wav',
  'assets/assets/audio/yes.wav',
  'assets/assets/audio/no.wav',
];

async function precacheAssets(cache) {
  const allAssets = CORE_ASSETS.concat(AUDIO_ASSETS);
  await Promise.allSettled(
    allAssets.map(function (path) {
      return cache.add(new Request(assetUrl(path), { cache: 'reload' }));
    })
  );
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return precacheAssets(cache); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) { return key !== CACHE_NAME; })
            .map(function (key) { return caches.delete(key); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') {
    return;
  }

  var requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  // Cache-first: надёжнее для офлайн (шрифты, звуки, JS).
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) {
        return cached;
      }
      return fetch(event.request).then(function (response) {
        if (response && response.status === 200) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, copy);
          });
        }
        return response;
      });
    })
  );
});
