import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { EXERCISES } from '../js/data/exercises.js';
import { COLORS } from '../js/data/legend.js';
import { PHOTOS } from '../js/data/photos.js';
import { POSES, STRETCH_POSES } from '../js/data/poses.js';
import { PROGRAMS } from '../js/data/programs/index.js';
import { DAYS, currentDay, currentWeek, listWeeks } from '../js/domain/calendar.js';
import { buildInsights, compare, toKg } from '../js/domain/insights.js';
import { createRecord, parseValue, previousRecord, weeklyCount } from '../js/domain/records.js';
import { repOptions, repsFromNote } from '../js/domain/reps.js';
import { sampleRecords } from '../js/domain/sample.js';
import { runMigrations } from '../js/storage/migrations.js';
import { createRecordRepository } from '../js/storage/recordRepository.js';
import { fromTxt, toTxt } from '../js/storage/txt.js';
import { previousValue } from '../js/ui/cards.js';
import { daySlots } from '../js/ui/dayView.js';
import { renderFigure } from '../js/ui/figure.js';
import { renderProgress } from '../js/ui/progressView.js';

const allWeeks = listWeeks(PROGRAMS);
const weeks = allWeeks.slice(1); // semanas 1 a 8 de 2027
const [january] = PROGRAMS;
const memory = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
};
const slot = (over = {}) => ({ type: 'ejercicio', day: 'lunes', order: 7, exercise: 'jalon-frente-abierto', ...over });
const rec = (week, over = {}, s = slot()) => ({ ...createRecord(week, s), value: '40', unit: 'kg', ...over });

test('la rutina va del 28 de diciembre al 28 de febrero y la semana 1 empieza el 4 de enero', () => {
  assert.equal(allWeeks.length, 9);
  assert.deepEqual([allWeeks[0].start, allWeeks[0].number, allWeeks[0].year], ['2026-12-28', 0, 2026]);
  assert.deepEqual([weeks[0].start, weeks[0].number, weeks[0].year], ['2027-01-04', 1, 2027]);
  assert.equal(allWeeks[8].end, '2027-02-28');
});

test('semana y día actuales, también fuera del periodo', () => {
  const only = listWeeks([january]);
  assert.equal(currentWeek(only, '2026-12-28').number, 0);
  assert.equal(currentWeek(only, '2027-01-10').number, 1);
  assert.equal(currentWeek(only, '2027-01-11').number, 2);
  assert.equal(currentWeek(only, '2027-03-01').number, 8);
  assert.equal(currentDay('2027-01-06'), 'miercoles');
  assert.equal(currentDay('2027-01-09'), 'sabado');
});

test('la rutina tiene 49 ejercicios y todo lo que referencia existe', () => {
  const counts = DAYS.map((d) => january.days[d]?.exercises.length ?? 0);
  assert.deepEqual(counts, [10, 9, 9, 12, 9, 0, 0]);
  for (const program of PROGRAMS) {
    assert.equal(currentDay(program.start), 'lunes');
    for (const day of Object.values(program.days)) {
      for (const e of [...day.exercises, ...(day.core ?? [])]) {
        assert.ok(POSES[EXERCISES[e.exercise]?.figure], e.exercise);
        for (const c of [e.color, e.nameColor]) if (c) assert.ok(COLORS[c], c);
      }
    }
    for (const m of program.stretching.muscles) for (const n of [1, 2, 3]) assert.ok(STRETCH_POSES[`${m.id}-${n}`]);
  }
});

test('cada foto pertenece a un ejercicio del catálogo', () => {
  for (const id of Object.keys(PHOTOS)) assert.ok(EXERCISES[id], id);
});

test('las figuras se dibujan sin valores inválidos', () => {
  for (const [id, f] of Object.entries(POSES)) for (const k of ['start', 'end']) assert.doesNotMatch(renderFigure(f, f[k], id), /NaN|undefined/, id);
  for (const [id, f] of Object.entries(STRETCH_POSES)) assert.doesNotMatch(renderFigure(f, f.pose, id), /NaN|undefined/, id);
});

test('peso anterior: el más reciente de la misma casilla', () => {
  const records = [rec(weeks[0], { value: '40' }), rec(weeks[1], { value: '45' }), rec(weeks[1], { value: '80' }, slot({ order: 8 }))];
  assert.equal(previousRecord(records, createRecord(weeks[2], slot())).value, '45');
  assert.equal(previousRecord(records, createRecord(weeks[2], slot({ order: 8 }))).value, '80');
  assert.equal(previousRecord(records, createRecord(weeks[0], slot())), null);
});

test('una rutina nueva recupera el historial del mismo ejercicio', () => {
  const march = { ...january, id: '2027-03-04', start: '2027-03-01', firstWeek: 9 };
  const all = listWeeks([january, march]);
  assert.equal(currentWeek(all, '2027-03-01').number, 9);
  assert.equal(previousRecord([rec(all[8])], createRecord(all[9], slot({ day: 'martes', order: 2 }))).value, '40');
});

test('los extras aparecen en su día', () => {
  const types = (day, week) => [...new Set(daySlots(january, day, week).map((s) => s.type))];
  assert.deepEqual(types('lunes', 0), ['ejercicio', 'core', 'evaluacion', 'cardio']);
  assert.deepEqual(types('martes', 8), ['ejercicio', 'evaluacion', 'cardio']);
  assert.deepEqual(types('jueves', 1), ['ejercicio', 'cardio']);
  assert.deepEqual(types('viernes', 2), ['ejercicio', 'core', 'cardio']);
  for (const d of ['sabado', 'domingo']) assert.deepEqual(types(d, 1), ['estiramiento']);
  const evaluated = DAYS.flatMap((d) => daySlots(january, d, 0).filter((s) => s.type === 'evaluacion'));
  assert.equal(evaluated.length, 3);
});

test('el cardio se cuenta por semana', () => {
  const walk = (week, day) => ({ ...createRecord(week, { type: 'cardio', day, order: 1, exercise: 'caminata' }), done: true });
  assert.equal(weeklyCount([walk(weeks[0], 'lunes'), walk(weeks[0], 'jueves'), walk(weeks[1], 'lunes')], weeks[0], 'cardio'), 2);
});

test('validación de pesos', () => {
  assert.equal(parseValue('22,5'), '22.5');
  assert.equal(parseValue('20.'), '20');
  assert.equal(parseValue(''), '');
  for (const bad of ['abc', '-5', '1.234', '1e3']) assert.equal(parseValue(bad), null);
});

test('guardar, volver a abrir y borrar', () => {
  const store = memory();
  createRecordRepository(store).save(rec(weeks[0]));
  const reopened = createRecordRepository(store);
  assert.equal(reopened.get(createRecord(weeks[0], slot())).value, '40');
  reopened.save(rec(weeks[0], { value: '' }));
  assert.equal(reopened.all().length, 0);
});

test('exportar e importar no pierde información', () => {
  const records = [rec(weeks[0], { note: 'subió\tbien\nñ', done: true }), rec(weeks[1], { value: '22.5', unit: 'lb' })];
  const back = fromTxt(toTxt(records));
  assert.deepEqual(back, [{ ...records[0], note: 'subió bien ñ' }, records[1]]);
  assert.throws(() => fromTxt('hola'), /no es una exportación/);
  assert.throws(() => fromTxt(toTxt(records).replace('22.5', '<b>')), /línea 3/);
});

test('sw.js incluye todos los archivos de la página', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const dir of ['js', 'css', 'icons']) {
    for (const f of readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true })) {
      if (/\.\w+$/.test(f)) assert.ok(sw.includes(`'${dir}/${f}'`), `${dir}/${f}`);
    }
  }
});

const press = (week, value, over = {}) => rec(weeks[week - 1], { value: String(value), ...over }, slot({ day: 'lunes', order: 1, exercise: 'curl-mancuernas-banco' }));

test('tablero: compara contra el primer registro y detecta máximos', () => {
  const i = buildInsights(january, [press(1, 10), press(2, 12), rec(weeks[0]), rec(weeks[1], { value: '35' })], 2);
  assert.deepEqual([i.strength.total, i.strength.up, i.strength.same, i.strength.down], [2, 1, 0, 1]);
  assert.deepEqual(i.bests.map((e) => e.key), ['lunes-1']);
  assert.equal(i.current.exercises.done, 2);
  assert.equal(i.current.exercises.total, 49);
  assert.equal(i.muscles[0].name, 'Bíceps');
});

test('tablero: no usa semanas posteriores a la elegida', () => {
  const i = buildInsights(january, [press(1, 10), press(2, 12)], 1);
  assert.equal(i.strength.total, 0);
  assert.equal(i.weights, 1);
});

test('tablero: cambiar de kg a lb no cuenta como avance', () => {
  const p = (value, unit) => ({ kg: toKg(value, unit), unit });
  assert.equal(compare(p(20, 'kg'), p(45, 'lb')).trend, 'same');
  assert.equal(compare(p(20, 'kg'), p(55, 'lb')).trend, 'up');
  assert.equal(compare(p(20, 'kg'), p(20.25, 'kg')).trend, 'up');
  assert.deepEqual(compare(p(0, 'kg'), p(5, 'kg')), { trend: 'up', pct: null });
});

test('tablero: sugiere subir solo en ejercicios verdes estancados', () => {
  const red = (w) => rec(weeks[w - 1], { value: '30' }, slot({ order: 3, exercise: 'curl-maquina' }));
  const i = buildInsights(january, [1, 2, 3].flatMap((w) => [press(w, 10), red(w)]), 3);
  assert.deepEqual(i.stalled.map((e) => [e.key, e.weeks]), [['lunes-1', 3]]);
});

test('tablero: se dibuja en todos los estados', () => {
  const cases = [[], [press(1, 10)], [press(1, 0), press(2, 0)], [press(1, 10), press(2, 10), press(3, 8)], [{ ...press(1, ''), value: '', done: true }]];
  for (const records of cases) for (const week of [1, 3, 8]) {
    assert.doesNotMatch(renderProgress(buildInsights(january, records, week), { isPast: false, exerciseKey: null }), /NaN|undefined|Infinity|null/);
  }
});

test('datos de ejemplo: válidos, estables y con tablero completo', () => {
  const own = allWeeks.filter((w) => w.program === january);
  const sample = sampleRecords(own);
  assert.deepEqual(sample, sampleRecords(own));
  assert.deepEqual(fromTxt(toTxt(sample)).length, sample.length);
  for (const w of own) {
    const i = buildInsights(january, sample, w.number);
    assert.doesNotMatch(renderProgress(i, { isPast: false, exerciseKey: null, isSample: true }), /NaN|undefined|Infinity|null/);
    assert.ok(i.weekly.every((x) => x.done <= x.total));
  }
  const end = buildInsights(january, sample, 8);
  assert.ok(end.strength.up > end.strength.down && end.bests.length && end.stalled.length);
});

test('repeticiones: opciones según las series de la rutina', () => {
  assert.deepEqual(repOptions('4 series de 8 a 10 rep'), ['8', '9', '10']);
  assert.deepEqual(repOptions('4 series, peso máximo, 6 rep'), ['6']);
  assert.equal(repOptions('3 series al fallo').length, 30);
  const without = Object.values(january.days).flatMap((d) => d.exercises).filter((e) => !repOptions(e.sets).length);
  assert.deepEqual([...new Set(without.map((e) => e.exercise))], ['trapecio-isometrico', 'nordico']);
});

test('repeticiones: se leen de las notas solo si no hay duda', () => {
  const range = ['8', '9', '10'];
  for (const note of ['10', '10 reps', '10, 10, 10', '4x10', '4 series de 10', '10 rep con 20 kg', 'Hice 10 repeticiones']) assert.equal(repsFromNote(note, range), '10', note);
  for (const note of ['', 'pesado', '10, 9, 8', '8-10', '22.5', '0', '100']) assert.equal(repsFromNote(note, range), '', note);
});

test('el lunes 4 de enero pasa al 28 de diciembre una sola vez', () => {
  const store = memory();
  const repo = createRecordRepository(store);
  const old = (week, over, s) => { const { reps, ...r } = rec(week, over, s); return r; }; // sin repeticiones, como se guardaba antes
  const monday = slot({ order: 1, exercise: 'curl-mancuernas-banco' });
  const test = { type: 'evaluacion', day: 'lunes', order: 1, exercise: 'dominada-libre' };
  const tuesday = old(weeks[0], { note: '9' }, slot({ day: 'martes', order: 2, exercise: 'sentadilla-frontal' }));
  repo.importAll([old(weeks[0], { note: '10 reps', done: true }, monday), old(weeks[0], { note: '10, 9 y 8' }), old(weeks[0], { value: '7', unit: 'reps' }, test), tuesday]);

  runMigrations(repo, allWeeks, '2027-01-04');
  assert.ok(repo.get(createRecord(weeks[0], monday)), 'desde el 4 de enero no se mueve nada');

  runMigrations(repo, allWeeks, '2026-12-29');
  assert.equal(repo.all().length, 4);
  assert.deepEqual(repo.get(createRecord(allWeeks[0], monday)), rec(allWeeks[0], { reps: '10', done: true }, monday));
  assert.deepEqual([repo.get(createRecord(allWeeks[0], slot()))].map((r) => [r.reps, r.note]), [['', '10, 9 y 8']]);
  assert.equal(repo.get(createRecord(allWeeks[0], test)).value, '7');
  assert.deepEqual(repo.get(tuesday), tuesday);
  assert.equal(previousRecord(repo.all(), createRecord(weeks[0], monday)).week, 0);

  repo.save(rec(weeks[0], {}, monday));
  runMigrations(repo, allWeeks, '2026-12-30');
  assert.ok(repo.get(createRecord(weeks[0], monday)), 'no se repite');
});

test('importa archivos exportados antes de anotar repeticiones', () => {
  const record = rec(weeks[0], { reps: '9' });
  const drop = (line) => line.split('\t').filter((_, i) => i !== 10).join('\t');
  assert.deepEqual(fromTxt(toTxt([record])), [record]);
  assert.deepEqual(fromTxt(toTxt([record]).split('\n').map(drop).join('\n')), [{ ...record, reps: '' }]);
});

test('anterior: muestra peso y repeticiones, o solo lo que haya', () => {
  const shown = (r) => [...previousValue(r).matchAll(/<b>(.*?)<\/b>/g)].map((m) => m[1]);
  assert.deepEqual(shown(rec(weeks[0], { reps: '9' })), ['40 kg', '9 rep']);
  assert.deepEqual(shown(rec(weeks[0])), ['40 kg']);
  assert.deepEqual(shown(null), ['Sin registro']);

  const onlyReps = rec(weeks[1], { value: '', unit: '', reps: '12' });
  assert.deepEqual(shown(previousRecord([onlyReps], createRecord(weeks[2], slot()))), ['12 rep']);
  assert.equal(previousRecord([rec(weeks[0]), onlyReps], createRecord(weeks[2], slot())).value, '40', 'prefiere el último peso');
});
