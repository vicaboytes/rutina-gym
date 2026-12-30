// Punto de entrada: arma las piezas y arranca.
import { PROGRAMS } from './data/programs/index.js';
import { currentDay, currentWeek, listWeeks, localISO } from './domain/calendar.js';
import { PHOTO_URLS } from './data/photos.js';
import { shareOrDownload } from './storage/files.js';
import { savePhotosOffline } from './storage/offlinePhotos.js';
import { runMigrations } from './storage/migrations.js';
import { createRecordRepository } from './storage/recordRepository.js';
import { fromTxt, toTxt } from './storage/txt.js';
import { createScreen } from './ui/screen.js';

const today = localISO(new Date());
const weeks = listWeeks(PROGRAMS);
const repository = createRecordRepository(localStorage);
runMigrations(repository, weeks, today);

const screen = createScreen({
  weeks,
  today,
  initialWeek: currentWeek(weeks, today),
  initialDay: currentDay(today),
  repository,
  exportTxt: () => shareOrDownload(`rutina-gym-${localISO(new Date())}.txt`, toTxt(repository.all())),
  async importTxt(file, confirmImport) {
    const records = fromTxt(await file.text());
    if (!confirmImport(records.length)) return null;
    repository.importAll(records);
    return records.length;
  },
});

screen.start({ sample: location.hash === '#ejemplo' });
addEventListener('storage', screen.render); // cambios hechos en otra pestaña
navigator.storage?.persist?.(); // pide al navegador no borrar los datos
navigator.serviceWorker?.register('./sw.js');
savePhotosOffline(PHOTO_URLS);
