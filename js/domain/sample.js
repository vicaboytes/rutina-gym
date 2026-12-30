// Registros simulados para mostrar el tablero sin datos reales. Nunca se guardan.
import { createRecord } from './records.js';

const BASE_KG = {
  'Bíceps': 14, 'Trapecio': 24, 'Espalda': 45, 'Cuádriceps': 50, 'Isquiotibiales': 35, 'Glúteo': 50,
  'Glúteo e isquiotibiales': 60, 'Pecho': 50, 'Hombro': 12, 'Tríceps': 20,
};
const PACE = [0.7, 0.45, 0, 0.9, 0.3, -0.2, 0.6]; // aumentos por semana; se reparten entre ejercicios
const ATTENDANCE = [0.6, 0.75, 0.86, 0.94, 0.7, 0.9, 0.96, 0.88, 1]; // parte de la rutina hecha cada semana
const CARDIO_DAYS = [2, 2, 3, 4, 2, 3, 4, 4, 4];
const TESTS = [[60, 80], [6, 10], [18, 29]]; // resultado inicial y final de cada evaluación

/** weeks: semanas de una sola rutina, en orden. Siempre devuelve lo mismo. */
export function sampleRecords(weeks) {
  return weeks.flatMap((week, w) => {
    const { program } = week;
    const at = (list) => list[w % list.length];
    const make = (type, day, order, exercise, value = '', unit = '') =>
      ({ ...createRecord(week, { type, day, order, exercise }), value: String(value), unit, done: true });
    let n = 0;
    const attended = () => ((n++ * 29 + w * 13) % 50) / 50 < at(ATTENDANCE);

    const training = Object.entries(program.days).flatMap(([day, plan], d) => [
      ...plan.exercises.map((e, i) => {
        const base = (BASE_KG[e.muscle] ?? 20) + (i % 3) * 2;
        const step = base < 30 ? 1 : 2.5;
        return attended() && make('ejercicio', day, i + 1, e.exercise, base + step * Math.trunc(w * PACE[(i + d * 2) % PACE.length]), 'kg');
      }),
      ...(plan.core ?? []).map((e, i) => attended() && make('core', day, i + 1, e.exercise)),
    ]);
    const cardio = program.cardio.days.slice(0, at(CARDIO_DAYS)).map((day) => make('cardio', day, 1, program.cardio.exercise, 35, 'min'));
    const stretching = program.stretching.days.slice(0, 1 + (w % 2)).flatMap((day) =>
      program.stretching.muscles.map((m, i) => make('estiramiento', day, i + 1, m.id, 1 + ((w + i) % 3), 'opcion')));
    const session = program.evaluation.weeks.indexOf(week.number);
    const tests = session < 0 ? [] : program.evaluation.tests.map((t, i) => make('evaluacion', t.day, 1, t.exercise, TESTS[i % 3][Math.min(session, 1)], t.units[0]));
    return [...training, ...cardio, ...stretching, ...tests].filter(Boolean);
  });
}
