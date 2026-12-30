// Registros de entrenamiento: identidad, creación y consultas. Sin DOM.
import { dateOf } from './calendar.js';

/**
 * Un registro es una casilla de la rutina en una semana.
 * type: ejercicio | core | cardio | estiramiento | evaluacion
 */
export function createRecord(week, { type, day, order, exercise }) {
  return {
    program: week.program.id, type, year: week.year, week: week.number, date: dateOf(week, day),
    day, order, exercise, value: '', unit: '', reps: '', done: false, note: '',
  };
}

export const recordId = (r) => [r.program, r.week, r.type, r.day, r.order, r.exercise].join('|');

export const isEmpty = (r) => r.value === '' && !r.reps && !r.done && r.note === '';

/** Cuenta como realizado si se marcó "Hecho" o se anotó su valor. */
export const isCompleted = (r) => r.done || r.value !== '';

const sameSlot = (a, b) =>
  a.program === b.program && a.type === b.type && a.day === b.day && a.order === b.order && a.exercise === b.exercise;

/**
 * Último valor anotado antes de esta semana. Prefiere la misma casilla de la
 * misma rutina; si no hay, busca el mismo ejercicio en una rutina anterior.
 * Sin ningún peso anotado (dominadas, por ejemplo), usa las últimas repeticiones.
 */
export function previousRecord(records, current) {
  const earlier = records
    .filter((r) => r.type === current.type && r.exercise === current.exercise)
    .filter((r) => r.year < current.year || (r.year === current.year && r.week < current.week))
    .sort((a, b) => b.year - a.year || b.week - a.week || b.date.localeCompare(a.date));
  const latest = (hasData) => earlier.find((r) => hasData(r) && sameSlot(r, current)) ?? earlier.find((r) => hasData(r) && r.program !== current.program);
  return latest((r) => r.value !== '') ?? latest((r) => r.reps) ?? null;
}

/** Normaliza un peso escrito: acepta coma decimal; null si no es válido. */
export function parseValue(text) {
  const clean = String(text).trim().replace(',', '.');
  if (clean === '') return '';
  return /^\d{1,4}(\.\d{0,2})?$/.test(clean) ? String(Number(clean)) : null;
}

/** Sesiones registradas de un tipo en una semana. */
export const weeklyCount = (records, week, type) =>
  records.filter((r) => r.program === week.program.id && r.week === week.number && r.type === type && isCompleted(r)).length;

export function progress(slots, find) {
  const completed = (record) => record !== null && isCompleted(record);
  return { done: slots.filter((s) => completed(find(s))).length, total: slots.length };
}
