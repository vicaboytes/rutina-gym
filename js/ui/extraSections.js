// Secciones que acompañan a un día: evaluación de fuerza, cardio y estiramiento.
import { STRETCH_POSES } from '../data/poses.js';
import { doneToggle, figurePair, noteField, previousValue, valueField } from './cards.js';
import { esc } from './html.js';
import { renderFigure } from './figure.js';

const OPTIONS = ['1', '2', '3'];

/** Casillas extra que tocan en un día de cierta semana. */
export function extraSlots({ evaluation, cardio, stretching }, day, weekNumber) {
  const tests = evaluation.weeks.includes(weekNumber) ? evaluation.tests.filter((t) => t.day === day) : [];
  const muscles = stretching.days.includes(day) ? stretching.muscles : [];
  return [
    ...tests.map((item, i) => ({ id: `evaluacion-${i + 1}`, type: 'evaluacion', day, order: i + 1, exercise: item.exercise, item, units: item.units })),
    ...(cardio.days.includes(day) ? [{ id: 'cardio-1', type: 'cardio', day, order: 1, exercise: cardio.exercise, units: ['min'] }] : []),
    ...muscles.map((item, i) => ({ id: `estiramiento-${i + 1}`, type: 'estiramiento', day, order: i + 1, exercise: item.id, item, units: ['opcion'] })),
  ];
}

const testCard = (slot, { record, previous }) => `<li class="card${record?.done ? ' is-done' : ''}" data-card="${slot.id}">
    <h3>${slot.item.name}</h3>
    <p class="hint">${slot.item.text}</p>${figurePair(slot.exercise)}
    <div class="entry">${previousValue(previous)}${valueField(slot.id, record, { units: slot.units, unit: record?.unit || previous?.unit || slot.units[0], label: 'Resultado' })}</div>
    <div class="foot">${noteField(slot.id, record)}${doneToggle(slot.id, record)}</div></li>`;

const stretchCard = (slot, { record }) => `<li class="card" data-card="${slot.id}">
    <fieldset><legend>${slot.order}. ${slot.item.name}</legend>${slot.item.note ? `<p class="hint">${slot.item.note}</p>` : ''}
    <div class="options">${OPTIONS.map((n) => {
      const figure = STRETCH_POSES[`${slot.exercise}-${n}`];
      return `<label class="option"><input type="radio" name="${slot.id}" value="${n}" data-slot="${slot.id}" data-field="value"${record?.value === n ? ' checked' : ''}>
        <span class="figure">${renderFigure(figure, figure.pose, esc(`${slot.item.name}, opción ${n}`))}<b>Opción ${n}</b></span></label>`;
    }).join('')}</div></fieldset></li>`;

const section = (title, texts, cards) =>
  `<section class="intro"><h2>${title}</h2>${texts.map((t) => `<p>${t}</p>`).join('')}</section><ol class="cards">${cards.join('')}</ol>`;

export const evaluationSection = ({ evaluation }, slots, lookup) =>
  slots.length ? section('Evaluación de fuerza', [evaluation.text], slots.map((s) => testCard(s, lookup(s)))) : '';

export const stretchingSection = ({ stretching }, slots, lookup) =>
  slots.length ? section('Estiramiento', [stretching.text], slots.map((s) => stretchCard(s, lookup(s)))) : '';

export function cardioSection({ cardio }, slots, lookup) {
  return slots.length ? section('Cardio', [cardio.text], slots.map((slot) => {
    const { record } = lookup(slot);
    return `<li class="card${record?.done ? ' is-done' : ''}" data-card="${slot.id}">
      <p class="cardio-week"></p><p class="hint">${cardio.frequency}</p>
      <details><summary>Intensidad</summary><p>${cardio.intensity}</p></details>
      ${figurePair(slot.exercise)}${valueField(slot.id, record, { units: slot.units, unit: 'min', label: 'Minutos de hoy' })}
      <div class="foot">${noteField(slot.id, record)}${doneToggle(slot.id, record)}</div></li>`;
  })) : '';
}
