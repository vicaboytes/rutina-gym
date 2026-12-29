// Pantalla de extras: evaluación de fuerza, cardio y estiramiento.
import { STRETCH_POSES } from '../data/poses.js';
import { doneToggle, figurePair, noteField, previousValue, valueField } from './cards.js';
import { esc } from './html.js';
import { renderFigure } from './figure.js';

const OPTIONS = ['1', '2', '3'];
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

export function extrasSlots(program, weekNumber) {
  const { evaluation, cardio, stretching } = program;
  const tests = evaluation.weeks.includes(weekNumber)
    ? evaluation.tests.map((test, i) => ({ id: `evaluacion-${i + 1}`, type: 'evaluacion', day: 'sesion-1', order: i + 1, exercise: test.exercise, item: test, units: test.units }))
    : [];
  const walks = range(cardio.sessions).map((n) => ({ id: `cardio-${n}`, type: 'cardio', day: `sesion-${n}`, order: 1, exercise: cardio.exercise, units: ['min'], session: n }));
  const stretches = range(stretching.sessions).flatMap((n) =>
    stretching.muscles.map((m, i) => ({ id: `estiramiento-${n}-${i + 1}`, type: 'estiramiento', day: `sesion-${n}`, order: i + 1, exercise: m.id, item: m, units: ['opcion'], session: n })));
  return [...tests, ...walks, ...stretches];
}

const testCard = (slot, { record, previous }) => `<li class="card${record?.done ? ' is-done' : ''}" data-card="${slot.id}">
    <header><span class="number">${slot.order}</span><div><h3>${slot.item.name}</h3></div></header>
    <p class="hint">${slot.item.text}</p>${figurePair(slot.exercise)}
    <div class="entry">${previousValue(previous)}${valueField(slot.id, record, { units: slot.units, unit: record?.unit || previous?.unit || slot.units[0], label: 'Resultado' })}</div>
    <div class="foot">${noteField(slot.id, record)}${doneToggle(slot.id, record)}</div></li>`;

const walkRow = (slot, { record }) => `<li class="row${record?.done ? ' is-done' : ''}" data-card="${slot.id}">
    ${valueField(slot.id, record, { units: slot.units, unit: 'min', label: `Sesión ${slot.session}` })}${doneToggle(slot.id, record)}</li>`;

const stretchCard = (slot, { record }) => `<li class="card" data-card="${slot.id}">
    <fieldset><legend>${slot.order}. ${slot.item.name}</legend>${slot.item.note ? `<p class="hint">${slot.item.note}</p>` : ''}
    <div class="options">${OPTIONS.map((n) => {
      const figure = STRETCH_POSES[`${slot.exercise}-${n}`];
      return `<label class="option"><input type="radio" name="${slot.id}" value="${n}" data-slot="${slot.id}" data-field="value"${record?.value === n ? ' checked' : ''}>
        <span class="figure">${renderFigure(figure, figure.pose, esc(`${slot.item.name}, opción ${n}`))}<b>Opción ${n}</b></span></label>`;
    }).join('')}</div></fieldset></li>`;

export function renderExtras(program, weekNumber, slots, lookup) {
  const { evaluation, cardio, stretching } = program;
  const of = (type) => slots.filter((s) => s.type === type);
  const tests = of('evaluacion');
  return `${tests.length ? `<section class="intro"><h2>Evaluación de fuerza</h2><p>${evaluation.text}</p></section>
      <ol class="cards">${tests.map((s) => testCard(s, lookup(s))).join('')}</ol>` : ''}
    <section class="intro"><h2>Cardio</h2><p>${cardio.text}</p><p>${cardio.frequency}</p><p>${cardio.intensity}</p>${figurePair(cardio.exercise)}
      <ol class="rows">${of('cardio').map((s) => walkRow(s, lookup(s))).join('')}</ol></section>
    <section class="intro"><h2>Estiramiento</h2><p>${stretching.text}</p></section>
    ${range(stretching.sessions).map((n) => `<details class="session"${n === 1 ? ' open' : ''}><summary>Sesión ${n}</summary>
      <ol class="cards">${of('estiramiento').filter((s) => s.session === n).map((s) => stretchCard(s, lookup(s))).join('')}</ol></details>`).join('')}
    ${tests.length ? '' : `<p class="hint">La evaluación de fuerza aparece aquí en las semanas ${evaluation.weeks.join(' y ')}.</p>`}`;
}
