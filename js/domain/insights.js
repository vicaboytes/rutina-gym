// Interpreta los registros de una rutina hasta cierta semana. Sin DOM.
import { isCompleted } from './records.js';

const KG_PER_LB = 0.45359237;
const UNIT_NOISE = 3; // % que se ignora al cambiar entre kg y lb (los discos no equivalen exacto)
const STALL_WEEKS = 3;

export const toKg = (value, unit) => (unit === 'lb' ? value * KG_PER_LB : value);
export const convert = (value, from, to) => (from === to ? value : to === 'kg' ? value * KG_PER_LB : value / KG_PER_LB);

export function median(numbers) {
  if (!numbers.length) return null;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Compara dos pesos: tendencia y cambio en % (null si se partió de 0). */
export function compare(from, to) {
  if (from.kg === 0) return { trend: to.kg > 0 ? 'up' : 'same', pct: to.kg > 0 ? null : 0 };
  const pct = ((to.kg - from.kg) / from.kg) * 100;
  if (Math.abs(pct) < (from.unit === to.unit ? 1e-9 : UNIT_NOISE)) return { trend: 'same', pct: 0 };
  return { trend: pct > 0 ? 'up' : 'down', pct };
}

/** Una entrada por casilla de peso de la rutina, con su historial. */
function exerciseHistories(program, records) {
  return Object.entries(program.days).flatMap(([day, plan]) => plan.exercises.map((item, i) => {
    const order = i + 1;
    const points = records
      .filter((r) => r.type === 'ejercicio' && r.day === day && r.order === order && r.exercise === item.exercise && r.value !== '')
      .map((r) => ({ week: r.week, value: Number(r.value), unit: r.unit, kg: toKg(Number(r.value), r.unit) }))
      .sort((a, b) => a.week - b.week);
    const first = points[0];
    const last = points.at(-1);
    return { key: `${day}-${order}`, day, order, item, points, first, last, ...(points.length > 1 ? compare(first, last) : { trend: null, pct: null }) };
  }));
}

function weekTotals({ days, cardio, stretching }, records, week) {
  const done = (type) => records.filter((r) => r.week === week && r.type === type && isCompleted(r)).length;
  const count = (pick) => Object.values(days).reduce((sum, d) => sum + (pick(d)?.length ?? 0), 0);
  return {
    exercises: { done: done('ejercicio'), total: count((d) => d.exercises) },
    cardio: { done: done('cardio'), total: cardio.weeklyGoal },
    core: { done: done('core'), total: count((d) => d.core) },
    stretching: { done: done('estiramiento'), total: stretching.days.length * stretching.muscles.length },
  };
}

function stalledWeeks({ points }) {
  let run = 1;
  for (let i = points.length - 1; i > 0 && compare(points[i - 1], points[i]).trend === 'same'; i--) run++;
  return run;
}

export function buildInsights(program, allRecords, week) {
  const records = allRecords.filter((r) => r.program === program.id && r.week <= week);
  const exercises = exerciseHistories(program, records);
  const compared = exercises.filter((e) => e.trend);
  const countTrend = (trend) => compared.filter((e) => e.trend === trend).length;

  const muscles = [...new Set(exercises.map((e) => e.item.muscle))]
    .map((name) => {
      const changes = compared.filter((e) => e.item.muscle === name && e.pct !== null).map((e) => e.pct);
      return { name, pct: median(changes), count: changes.length };
    })
    .filter((m) => m.pct !== null)
    .sort((a, b) => b.pct - a.pct);

  // Nuevo máximo: el peso de esta semana supera a todos los anteriores.
  const bests = compared
    .filter((e) => e.last.week === week)
    .map((e) => ({ ...e, best: e.points.slice(0, -1).reduce((a, b) => (b.kg > a.kg ? b : a)) }))
    .filter((e) => compare(e.best, e.last).trend === 'up')
    .sort((a, b) => (compare(b.best, b.last).pct ?? 0) - (compare(a.best, a.last).pct ?? 0));

  // Solo los verdes ("todo el peso posible") piden subir; en rojo y amarillo el peso no es la meta.
  const stalled = compared
    .map((e) => ({ ...e, weeks: stalledWeeks(e) }))
    .filter((e) => e.item.color === 'verde' && e.weeks >= STALL_WEEKS)
    .sort((a, b) => b.weeks - a.weeks);

  const weekly = Array.from({ length: program.weeks }, (_, i) => {
    const number = program.firstWeek + i;
    const { done, total } = weekTotals(program, records, number).exercises;
    return { number, done, total, pct: Math.round((done / total) * 100), future: number > week };
  });

  const tests = program.evaluation.tests.map((test) => ({
    test,
    results: program.evaluation.weeks.map((number) => ({
      week: number,
      record: records.find((r) => r.type === 'evaluacion' && r.week === number && r.exercise === test.exercise && r.value !== '') ?? null,
    })),
  }));

  return {
    week, weekly, muscles, bests, stalled, tests, exercises,
    hasData: records.some(isCompleted),
    weights: exercises.filter((e) => e.points.length).length,
    strength: { total: compared.length, up: countTrend('up'), same: countTrend('same'), down: countTrend('down'), typical: median(compared.filter((e) => e.pct !== null).map((e) => e.pct)) },
    current: weekTotals(program, records, week),
  };
}
