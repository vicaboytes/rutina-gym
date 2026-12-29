// Pantalla de un día de entrenamiento.
import { EXERCISES } from '../data/exercises.js';
import { RULES } from '../data/legend.js';
import { colorStrip, doneToggle, figurePair, noteField, previousValue, valueField } from './cards.js';

const UNITS = ['kg', 'lb'];

export function daySlots(program, day) {
  const plan = program.days[day];
  const slot = (type) => (item, i) => ({ id: `${type}-${i + 1}`, type, day, order: i + 1, exercise: item.exercise, item, units: type === 'ejercicio' ? UNITS : [] });
  return [...plan.exercises.map(slot('ejercicio')), ...(plan.core ?? []).map(slot('core'))];
}

function exerciseCard(slot, program, { record, previous }) {
  const { item } = slot;
  const unit = record?.unit || previous?.unit || UNITS[0];
  return `<li class="card${record?.done ? ' is-done' : ''}" data-card="${slot.id}">
    <header><span class="number">${slot.order}</span><div><p class="muscle">${item.muscle}${item.extra ? ' <span class="tag">Extra</span>' : ''}</p>
      <h3>${EXERCISES[item.exercise].name}</h3></div></header>
    <p class="sets">${item.sets}</p>
    <p class="time"><strong>${program.setSeconds} s por serie</strong>${item.time ? ` · ${item.time} en total` : ''}</p>
    ${item.nameColor ? colorStrip(item.nameColor, 'Ejercicio en ') + colorStrip(item.color, 'Series en ') : colorStrip(item.color)}
    ${item.note ? `<p class="hint">${item.note}</p>` : ''}
    ${figurePair(item.exercise)}
    <div class="entry">${previousValue(previous)}${valueField(slot.id, record, { units: UNITS, unit, label: 'Peso de hoy' })}</div>
    <div class="foot">${noteField(slot.id, record)}${doneToggle(slot.id, record)}</div>
  </li>`;
}

function coreCard(slot, { record }) {
  const { item } = slot;
  return `<li class="card${record?.done ? ' is-done' : ''}" data-card="${slot.id}">
    <header><span class="number">${slot.order}</span><div><p class="muscle">Core${item.extra ? ' <span class="tag">Extra</span>' : ''}</p>
      <h3>${EXERCISES[item.exercise].name}</h3></div></header>
    <p class="time"><strong>${item.time}</strong></p>
    ${figurePair(item.exercise)}
    <div class="foot">${noteField(slot.id, record)}${doneToggle(slot.id, record)}</div>
  </li>`;
}

export function renderDay(program, day, slots, lookup) {
  const plan = program.days[day];
  const exercises = slots.filter((s) => s.type === 'ejercicio');
  const core = slots.filter((s) => s.type === 'core');
  return `<section class="intro"><h2>${plan.title}</h2>
      <p class="progress" aria-live="polite"></p><progress max="${exercises.length}" value="0"></progress>
      <p><strong>Calentamiento.</strong> ${plan.warmup}</p>
      <details><summary>Cómo elegir el peso</summary><p>${RULES.weight}</p><p>${RULES.failure}</p></details></section>
    <ol class="cards">${exercises.map((s) => exerciseCard(s, program, lookup(s))).join('')}</ol>
    ${core.length ? `<section class="intro"><h2>Core</h2><p>${program.coreNote}</p></section><ol class="cards">${core.map((s) => coreCard(s, lookup(s))).join('')}</ol>` : ''}`;
}
