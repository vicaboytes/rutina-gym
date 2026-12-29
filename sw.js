// Permite abrir la página sin internet.
// Sube VERSION cada vez que cambie cualquier archivo; si no, el celular sigue con la copia anterior.
const VERSION = '2';
const CACHE = `rutina-gym-${VERSION}`;
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/styles.css', 'css/figures.css',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js',
  'js/data/exercises.js', 'js/data/legend.js', 'js/data/poses.js',
  'js/data/programs/index.js', 'js/data/programs/2027-01-02.js',
  'js/domain/calendar.js', 'js/domain/records.js',
  'js/storage/files.js', 'js/storage/recordRepository.js', 'js/storage/txt.js',
  'js/ui/cards.js', 'js/ui/dayView.js', 'js/ui/extraSections.js', 'js/ui/figure.js', 'js/ui/html.js', 'js/ui/screen.js',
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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(event.request, { ignoreSearch: true }))
    .then((hit) => hit ?? fetch(event.request)));
});
