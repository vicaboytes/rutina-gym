// Guarda los registros en un almacén tipo localStorage.
// Para usar un servidor más adelante basta otro objeto con all, get, save e importAll.
import { isEmpty, recordId } from '../domain/records.js';

const KEY = 'rutina-gym.registros.v1';

export function createRecordRepository(store) {
  // Se lee en cada operación para no pisar cambios hechos en otra pestaña.
  function read() {
    const raw = store.getItem(KEY);
    if (!raw) return {};
    try {
      return JSON.parse(raw);
    } catch {
      store.setItem(`${KEY}.danado`, raw); // no perder datos ilegibles
      return {};
    }
  }
  const write = (data) => store.setItem(KEY, JSON.stringify(data));

  return {
    all: () => Object.values(read()),
    get: (record) => read()[recordId(record)] ?? null,
    save(record) {
      const data = read();
      if (isEmpty(record)) delete data[recordId(record)];
      else data[recordId(record)] = record;
      write(data);
    },
    /** Aplica un cambio una sola vez por dispositivo. Guarda antes una copia, que también marca que ya se hizo. */
    migrateOnce(name, change) {
      const backup = `${KEY}.antes-de-${name}`;
      if (store.getItem(backup)) return;
      const data = read();
      store.setItem(backup, JSON.stringify(data));
      write(Object.fromEntries(change(Object.values(data)).map((r) => [recordId(r), r])));
    },
    /** Combina registros importados; los importados ganan. */
    importAll(records) {
      const data = read();
      for (const r of records) data[recordId(r)] = r;
      write(data);
    },
  };
}
