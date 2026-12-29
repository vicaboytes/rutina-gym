// Descarga las fotos que falten para usarlas sin internet. sw.js las sirve después.
const PHOTO_CACHE = 'rutina-fotos'; // mismo nombre que en sw.js
const PARALLEL = 6;

export async function savePhotosOffline(urls) {
  if (!globalThis.caches || navigator.connection?.saveData) return;
  const cache = await caches.open(PHOTO_CACHE);
  const queue = [...urls];
  const worker = async () => {
    while (queue.length && navigator.onLine) {
      const url = queue.shift();
      try {
        if (!(await cache.match(url))) await cache.add(url);
      } catch {
        // Una foto que falla se intenta de nuevo la próxima vez que se abra la página.
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
}
