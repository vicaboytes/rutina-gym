// Repeticiones de un ejercicio: opciones según la rutina y lectura desde notas. Sin DOM.
import { isCompleted } from './records.js';

const FAILURE_MAX = 30; // al fallo no hay meta: se ofrece de 1 a 30
const between = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

/** Opciones según el texto de las series: "8 a 10 rep", "6 rep" o "al fallo". Vacío si no se cuentan (isométricos). */
export function repOptions(sets) {
  const [, from, to = from] = sets.match(/(\d+)(?: a (\d+))? rep/) ?? [];
  if (from) return between(Number(from), Number(to));
  return /al fallo/.test(sets) ? between(1, FAILURE_MAX) : [];
}

/** Si solo hay una opción, se anota sola al registrar el ejercicio y se quita al vaciarlo. */
export function fillFixedReps(record, options) {
  if (options.length !== 1) return;
  if (isCompleted(record)) record.reps ||= options[0];
  else if (record.reps === options[0]) record.reps = '';
}

/**
 * Repeticiones escritas en una nota: "10", "10 reps", "10, 10, 10", "4x10", "4 series de 10".
 * Devuelve '' si es ambigua (por ejemplo "10, 9, 8"), para no inventar datos.
 */
export function repsFromNote(note, options) {
  const text = note.toLowerCase()
    .replace(/\d+([.,]\d+)?\s*(kg|kilos?|lbs?|libras?|min\w*|seg\w*|s\b|%)/g, ' ')
    .replace(/\d+\s*(series?|sets?)\b/g, ' ');
  let found = [...new Set(text.match(/\d+/g) ?? [])];
  if (/\d\s*[x×]\s*\d/.test(text)) found = found.filter((n) => options.includes(n)); // series x repeticiones
  return found.length === 1 && /^[1-9]\d?$/.test(found[0]) ? found[0] : '';
}
