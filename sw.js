// Permite abrir la página sin internet.
// Sube VERSION cada vez que cambie cualquier archivo; si no, el celular sigue con la copia anterior.
const VERSION = '7';
const CACHE = `rutina-gym-${VERSION}`;
const PHOTO_CACHE = 'rutina-fotos'; // sobrevive a los cambios de versión
const PHOTO_HOST = 'cdn.jsdelivr.net';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/styles.css', 'css/figures.css', 'css/progress.css',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js',
  'js/data/exercises.js', 'js/data/legend.js', 'js/data/photos.js', 'js/data/poses.js',
  'js/data/programs/index.js', 'js/data/programs/2027-01-02.js',
  'js/domain/calendar.js', 'js/domain/insights.js', 'js/domain/records.js', 'js/domain/reps.js', 'js/domain/sample.js',
  'js/storage/files.js', 'js/storage/migrations.js', 'js/storage/offlinePhotos.js', 'js/storage/recordRepository.js', 'js/storage/txt.js',
  'js/ui/cards.js', 'js/ui/charts.js', 'js/ui/dayView.js', 'js/ui/extraSections.js', 'js/ui/figure.js', 'js/ui/html.js', 'js/ui/progressView.js', 'js/ui/screen.js',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' evita guardar copias viejas del caché HTTP.
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rutina-gym-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function photo(request) {
  const cache = await caches.open(PHOTO_CACHE);
  const hit = await cache.match(request.url);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) await cache.put(request.url, response.clone());
  return response;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (new URL(event.request.url).hostname === PHOTO_HOST) return event.respondWith(photo(event.request));
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(event.request, { ignoreSearch: true }))
    .then((hit) => hit ?? fetch(event.request)));
});
