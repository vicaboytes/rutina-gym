// Ajustes únicos a los datos ya guardados en el dispositivo.
import { createRecord } from '../domain/records.js';
import { repOptions, repsFromNote } from '../domain/reps.js';

const FROM = '2027-01-04';
const TO = '2026-12-28';
const ONLY_REPS = /^\s*\d+\s*(r|reps?|repeticiones)?\.?\s*$/i;

/**
 * El primer lunes se anotó en el 4 de enero porque la semana del 28 de diciembre no existía.
 * Lo pasa a su fecha y saca las repeticiones de las notas.
 */
export function moveFirstMonday(records, weeks) {
  const target = weeks.find((w) => w.start === TO);
  return records.map((r) => {
    if (r.date !== FROM || r.program !== target.program.id) return r;
    const { year, week, date } = createRecord(target, r);
    const moved = { ...r, year, week, date };
    const item = r.type === 'ejercicio' ? target.program.days[r.day].exercises[r.order - 1] : null;
    const options = item ? repOptions(item.sets) : [];
    if (!options.length || r.reps) return moved;
    const reps = repsFromNote(r.note, options);
    return { ...moved, reps, note: reps && ONLY_REPS.test(r.note) ? '' : r.note };
  });
}

/** Desde el 4 de enero ya no se ejecuta: esos registros serían de verdad de ese día. */
export function runMigrations(repository, weeks, today) {
  if (today < FROM) repository.migrateOnce('mover-lunes', (records) => moveFirstMonday(records, weeks));
}
